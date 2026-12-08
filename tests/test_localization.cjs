const {demoPassword, submitDemoPassword}=require('./demo_login.js');
/* Run against an isolated seeded app: FROSTFLOW_TEST_PORT=8381 node tests/test_localization.cjs
   Requires Playwright and Chromium; optional CHROMIUM_PATH for a system binary.
   This writes test orders exclusively to a loopback port. Never run against real data. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const port = Number(process.env.FROSTFLOW_TEST_PORT);
if (!Number.isInteger(port) || port < 1024 || port > 65535) {
  throw new Error('Set FROSTFLOW_TEST_PORT to an isolated seeded test app on loopback');
}
const base = 'http://127.0.0.1:' + port;

const expectByLanguage = {
  ko: ['교차 오염', '예: 메가 마켓', '호주산 냉동 소고기', '선반', '유통기한', '서명 단계로 이동', '일치하지 않습니다', '창고 직원 휴대 단말기'],
  en: ['cross-contamination', 'E.g. Mega Market', 'Frozen Australian beef', 'Rack', 'Expiry', 'Continue to signature', "doesn't match", 'Warehouse staff handheld'],
  ja: ['交差汚染', '例：メガマーケット', 'オーストラリア産冷凍牛肉', '棚', '使用期限', '署名に進む', '一致しません', '倉庫作業者用端末'],
  'zh-Hans': ['交叉污染', '例如：Mega Market', '澳大利亚冷冻牛肉', '货架', '有效期', '继续签字', '不符', '仓库员工手持终端'],
  vi: ['chống lây nhiễm chéo', 'VD: Siêu thị Mega Market', 'Thịt bò Úc đông lạnh', 'Kệ', 'HSD', 'Tiếp tục ký', 'không khớp', 'Thiết bị cầm tay Nhân viên kho'],
};

(async () => {
  const opts = process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'] }
    : {};
  const browser = await chromium.launch(opts);
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(base);
    await submitDemoPassword(page);
    await page.locator('[data-tab="outbound"]').click();
    const token = await page.evaluate(() => localStorage.getItem('frostflow_token'));
    const customer = 'Khách thử giữ nguyên';
    const contact = 'localization@example.test';
    const api = async (path, data) => {
      const res = await page.request.post(base + path, { headers: { Authorization: 'Bearer ' + token }, data });
      assert.equal(res.status(), 200, await res.text());
      return res.json();
    };
    const fixture = (await api('/api/order/create', {
      customer_name: customer, customer_contact: contact, sku_code: 'SKU-BO-01', requested_weight_kg: 10,
    })).order;
    for (const line of fixture.assigned_lots) {
      await api('/api/order/pick', { order_id: fixture.id, scanned_lot: line.lot_code });
    }
    await api('/api/order/pack', { order_id: fixture.id });

    for (const [lang, expected] of Object.entries(expectByLanguage)) {
      const [subtitle, example, sku, rack, expiry, signatureLabel, mismatch, staffTitle] = expected;
      await page.goto(base + (lang === 'ko' ? '/mobile' : '/'));
      await Promise.all([page.waitForEvent('load'), page.locator('[data-language-picker]').selectOption(lang)]);
      assert.equal(await page.locator('html').getAttribute('lang'), lang);
      await page.locator('[data-tab="outbound"]').click();
      const row = page.locator('#orders-tbody tr').filter({ hasText: fixture.order_code });
      await row.waitFor();
      assert.ok((await page.locator('#page-subtitle').innerText()).includes(subtitle));
      assert.ok((await page.locator('#ord-cust').getAttribute('placeholder')).includes(example));
      assert.ok((await page.locator('#ord-sku option[value="SKU-BO-01"]').textContent()).includes(sku));
      const rowText = await row.innerText();
      for (const expectedText of [sku, rack, expiry, customer, contact, fixture.order_code, fixture.assigned_lots[0].lot_code]) {
        assert.ok(rowText.includes(expectedText), lang + ' missing ' + expectedText);
      }
      assert.equal(await page.evaluate(() => skuDisplayName('SKU-BO-01', 'Tên do người dùng đặt')), 'Tên do người dùng đặt');
      if (lang !== 'vi') assert.doesNotMatch(await page.locator('#live-clock').innerText(), /^(?:CN|T[2-7]),/);
      await row.locator('button[onclick^="handoverOrder"]').click();
      await page.locator('#handover-driver').fill('Tài xế thử');
      await page.locator('#handover-weight').fill('11');
      assert.equal(await page.locator('#handover-next').innerText(), signatureLabel);
      await page.locator('#handover-next').click();
      assert.ok((await page.locator('#handover-error').innerText()).includes(mismatch));
      assert.equal(await page.locator('#handover-sign-stage').isVisible(), false);
      await page.locator('#handover-weight').fill('10');
      await page.locator('#handover-next').click();
      assert.equal(await page.locator('#handover-sign-stage').isVisible(), true);
      await page.goto(base + '/mobile/staff');
      await page.locator('#m-role-info').waitFor();
      assert.ok((await page.title()).includes(staffTitle));
      assert.equal(await page.locator('html').getAttribute('lang'), lang);
    }
    assert.deepEqual(errors, []);
    console.log('5 locales passed: dashboard/responsive/staff, outbound labels, preserved customer data, handover retry');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

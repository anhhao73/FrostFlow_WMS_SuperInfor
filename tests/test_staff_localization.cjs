/* Requires Playwright and Chromium. Use an isolated, seeded app on loopback.
   FROSTFLOW_TEST_PORT=8386 node tests/test_staff_localization.cjs
   Optional CHROMIUM_PATH points to an existing Chromium binary. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
// Seed codes carry the warehouse month (UTC+7).
const ym = new Date(Date.now() + 7 * 36e5).toISOString().slice(2, 7).replace('-', '');

const port = Number(process.env.FROSTFLOW_TEST_PORT);
if (!Number.isInteger(port) || port < 1024 || port > 65535) {
  throw new Error('Set FROSTFLOW_TEST_PORT to an isolated seeded app on loopback');
}
const base = 'http://127.0.0.1:' + port;

const expected = {
  ko: ['사용률', 'A 냉동 구역', '이동 확인', '출발 보관 칸', '일치하지 않습니다', '잘못된 FEFO 로트', '찾을 수 없습니다', '오프라인', '동기화 대기 중', '창고 관리자'],
  en: ['Utilization', 'Zone A — Frozen', 'Confirm transfer', 'source bin', "doesn't match", 'Wrong FEFO lot', 'not found', 'Offline', 'scans awaiting sync', 'Warehouse manager'],
  ja: ['使用率', 'A 冷凍区', '移動を確認', '移動元の棚枠', '一致しません', 'FEFOロット違い', '見つかりません', 'オフライン', '同期待ち', '倉庫管理者'],
  'zh-Hans': ['占用率', 'A 区 — 冷冻', '确认调拨', '来源库位', '不匹配', 'FEFO 批次错误', '未找到', '离线', '待同步', '仓库管理员'],
  vi: ['Lấp đầy', 'Khu A — Đông lạnh', 'Xác nhận chuyển', 'mã ô nguồn', 'không khớp', 'SAI LÔ FEFO', 'Không tìm thấy mã lô/ASN', 'Ngoại tuyến', 'lượt quét chờ đồng bộ', 'Quản lý kho'],
};

async function answerDialogs(page, actions, click) {
  const seen = [];
  let resolve;
  const done = new Promise(r => { resolve = r; });
  const handler = async dialog => {
    const answer = actions[seen.length];
    seen.push(dialog.message());
    if (answer === null || answer === undefined) await dialog.dismiss();
    else await dialog.accept(answer);
    if (seen.length >= actions.length) resolve();
  };
  page.on('dialog', handler);
  let timer;
  try {
    await click();
    await Promise.race([done, new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('Missing prompt(s): ' + seen.join(' | '))), 5000);
    })]);
    return seen;
  } finally {
    clearTimeout(timer);
    page.off('dialog', handler);
  }
}

(async () => {
  const opts = process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'] }
    : {};
  const browser = await chromium.launch(opts);
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(base + '/mobile/staff');
    await page.locator('#m-demo-pills [onclick*="quanly"]').click();
    await page.locator('#m-role-info').waitFor();
    const token = await page.evaluate(() => localStorage.getItem('frostflow_token'));
    const headers = { Authorization: 'Bearer ' + token };
    const getSnapshot = async () => (await page.request.get(base + '/api/dashboard', { headers })).json();
    const api = async (path, data) => {
      const res = await page.request.post(base + path, { headers, data });
      assert.equal(res.status(), 200, await res.text());
      return res.json();
    };
    const sample = (await getSnapshot()).inventory.find(record => record.lot_code === `LOT-${ym}-01`);
    const transfer = (await api('/api/transfer/create', { lot_id: sample.id, to_bin: 'A1-T2-01' })).transfer;
    const order = (await api('/api/order/create', {
      customer_name: 'Khách thử staff', customer_contact: 'staff@example.test', sku_code: 'SKU-BO-01', requested_weight_kg: 10,
    })).order;
    let transferRequests = 0;
    page.on('request', req => { if (req.url().endsWith('/api/transfer/complete')) transferRequests++; });

    for (const [lang, terms] of Object.entries(expected)) {
      const [kpi, zone, transferAction, sourceTerm, mismatch, wrongLot, notFound, offline, queued, role] = terms;
      await Promise.all([page.waitForEvent('load'), page.locator('#m-app [data-language-picker]').selectOption(lang)]);
      assert.equal(await page.locator('html').getAttribute('lang'), lang);
      const transferCard = page.locator('#m-transfer-list .suggestion-card').filter({ hasText: transfer.lot_code });
      const transferButton = transferCard.locator('button');
      await transferButton.waitFor();
      assert.equal(await transferButton.innerText(), transferAction);
      assert.equal(await page.locator('#m-kpi-grid .kpi-label').first().textContent(), kpi, lang + ' KPI');
      assert.ok((await page.locator('#m-zone-summary').innerText()).includes(zone));
      assert.ok((await page.locator('#m-role-info').innerText()).includes(role));
      assert.ok((await page.locator('#m-role-info').innerText()).includes('Trần Quản Lý Kho'));
      const transferDialogs = await answerDialogs(page, ['INVALID', null], () => transferButton.click());
      assert.ok(transferDialogs[0].includes(sourceTerm));
      assert.ok(transferDialogs[1].includes(mismatch));
      assert.ok(transferDialogs[1].includes(transfer.from_bin));
      assert.equal(transferRequests, 0);

      await page.locator('[data-mtab="picking"]').click();
      const pickCard = page.locator('#m-pick-list .suggestion-card').filter({ hasText: order.order_code });
      assert.ok((await pickCard.innerText()).includes(order.assigned_lots[0].lot_code));
      const pickDialogs = await answerDialogs(page, ['LOT-WRONG', null], () => pickCard.locator('button').click());
      assert.ok(pickDialogs[1].includes(wrongLot), pickDialogs[1]);
      assert.ok(pickDialogs[1].includes(order.assigned_lots[0].lot_code));

      await page.locator('[data-mtab="receive"]').click();
      await page.locator('#m-match-ref').fill('UNKNOWN-ASN');
      await page.locator('#m-match-w').fill('10');
      await page.locator('#m-match-form button[type="submit"]').click();
      await page.waitForFunction(text => document.querySelector('#m-match-error').textContent.includes(text), notFound);
      await page.locator('#m-offline-toggle').click();
      assert.equal(await page.locator('#m-offline-toggle').innerText(), offline);
      await page.locator('#m-match-form button[type="submit"]').click();
      assert.ok((await page.locator('#m-offline-queue-box').innerText()).includes(queued));
      await page.evaluate(() => localStorage.removeItem('frostflow_offline_queue'));
    }

    // The locale changes and cancelled retries must not mutate the assigned order or transfer.
    const after = await getSnapshot();
    assert.equal(after.orders.find(o => o.id === order.id).status, 'fefo_assigned');
    assert.equal(after.transfers.find(t => t.id === transfer.id).status, 'pending');
    assert.deepEqual(errors, []);
    console.log('5 staff locales passed: role and KPI, zone, transfer retry, FEFO server retry, ASN server error, offline queue');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

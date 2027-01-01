const {demoPassword, submitDemoPassword}=require('./demo_login.js');
/* FROSTFLOW_TEST_PORT=8383 CHROMIUM_PATH=... node tests/test_heatmap_localization.cjs
   Run only against an isolated, seeded app on loopback. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
// Seed codes carry the warehouse month (UTC+7).
const ym = new Date(Date.now() + 7 * 36e5).toISOString().slice(2, 7).replace('-', '');
const port = Number(process.env.FROSTFLOW_TEST_PORT);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Set isolated FROSTFLOW_TEST_PORT');
const base = 'http://127.0.0.1:' + port;
const locales = {
  zh: ['zh-Hans', '图例', '冷冻', '叶菜', '库位详情', '显示条件', '温度正常', '层'],
  ko: ['ko', '범례', '냉동 구역', '잎채소', '보관 위치 상세', '표시 조건', '온도 정상', '층'],
  ja: ['ja', '凡例', '冷凍区', '葉物野菜', '棚位置の詳細', '表示条件', '温度正常', '段'],
  en: ['en', 'Legend', 'Frozen', 'Leafy greens', 'Bin details', 'Display condition', 'Temperature in range', 'Level'],
  vi: ['vi', 'Chú thích', 'Đông lạnh', 'Rau lá', 'Chi tiết Vị trí', 'Điều kiện hiển thị', 'Đạt chuẩn nhiệt độ', 'T1'],
};
const workflow = {
  'zh-Hans': ['澳大利亚冷冻牛肉', '层', '温度异常', '库位', '库存批次', '运输标签'],
  ko: ['호주산 냉동 소고기', '층', '온도 범위 초과', '보관 위치', '재고 로트', '운송 라벨'],
  ja: ['オーストラリア産冷凍牛肉', '段', 'で温度異常', '棚位置', '在庫ロット', '配送ラベル'],
  en: ['Frozen Australian beef', 'Level', 'Temperature out of range', 'Bin location', 'Inventory lot', 'Shipping label'],
  vi: ['Thịt bò Úc đông lạnh', 'Tầng', 'Bất thường nhiệt độ', 'Vị trí Ô kệ', 'Lô hàng', 'Tem Vận chuyển'],
};

(async () => {
  const options = process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'] } : {};
  const browser = await chromium.launch(options);
  try {
    for (const mobile of [false, true]) {
      const context = await browser.newContext({
        viewport: mobile ? {width:390,height:844} : {width:1280,height:900},
        isMobile: mobile, hasTouch: mobile,
      });
      const p = await context.newPage();
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      const route = mobile ? '/mobile' : '/';
      await p.goto(base + route);
      await submitDemoPassword(p);
      await p.locator('#heatmap-zones .rack-cell').first().waitFor();
      // Create the warning on the isolated server instead of relying on demo seed temperatures.
      const token = await p.evaluate(() => localStorage.getItem('frostflow_token'));
      const simulated = await p.request.post(base + '/api/mis/temp-sim', {
        headers: {Authorization: 'Bearer ' + token},
        data: {zone_id: 'B', temp_c: 4.8},
      });
      assert.ok(simulated.ok(), await simulated.text());
      await p.reload();
      await p.locator('#heatmap-zones .rack-cell').first().waitFor();
      for (const [lang, legend, zone, aisle, bin, condition, temp, level] of Object.values(locales)) {
        if (await p.locator('html').getAttribute('lang') !== lang) {
          await Promise.all([p.waitForEvent('load'), p.locator('[data-language-picker]').selectOption(lang)]);
        }
        const racks = p.locator('#heatmap-zones .rack-cell');
        await racks.first().waitFor();
        assert.equal(await p.locator('html').getAttribute('lang'), lang);
        const legendEl = p.locator('#heatmap-legend');
        if (process.env.HEATMAP_BASELINE === '1') {
          assert.ok((await legendEl.innerText()).includes('Chú thích'));
          console.log('Baseline confirmed:', lang, 'still shows Vietnamese legend');
          return;
        }
        assert.ok((await legendEl.innerText()).includes(legend), lang + ' legend');
        const zones = await p.locator('#heatmap-zones').innerText();
        for (const expected of [zone, aisle, 'A1-T1-01', level]) assert.ok(zones.includes(expected), lang + ' ' + expected);
        await legendEl.locator('.rack-empty').click();
        const modalText = await p.locator('#modal-body').innerText();
        assert.ok(modalText.toLocaleLowerCase().includes(condition.toLocaleLowerCase()), JSON.stringify({lang,modalText,errors}));
        await p.locator('#modal-close').click();
        await racks.filter({ hasText:'A1-T1-01' }).click();
        const title = await p.locator('#modal-title').innerText();
        assert.ok(title.includes(bin) && title.includes('A1-T1-01'));
        await p.locator('#modal-close').click();
        await p.locator('#heatmap-mode-toggle [data-mode=temp]').click();
        assert.ok((await legendEl.innerText()).includes(temp));
        await p.locator('#heatmap-mode-toggle [data-mode=load]').click();
        const [sku, floor, alert, qrBin, qrLot, qrOrder] = workflow[lang];
        const alerts = p.locator('#overview-alerts-list');
        assert.ok((await alerts.innerText()).includes(alert), lang + ' alert');
        await p.locator('[data-tab="inbound"]').click();
        assert.ok((await p.locator('#asn-sku option[value="SKU-BO-01"]').textContent()).includes(sku), lang + ' inbound');
        await p.locator('[data-tab="inventory"]').click();
        const inventory = p.locator('#inventory-tbody tr').filter({hasText:`LOT-${ym}-01`});
        await inventory.waitFor();
        const stock = await inventory.innerText();
        assert.ok(stock.includes(sku) && stock.includes(floor) && stock.includes('A1-T1-01'), lang + ' inventory');
        if (!mobile) {
          for (const [kind, code, title] of [
            ['bin','A1-T1-01',qrBin],['lot',`LOT-${ym}-01`,qrLot],['order',`SO-${ym}-01`,qrOrder],
          ]) {
            const page = await p.goto(base + '/qr?type=' + kind + '&code=' + code);
            assert.equal(page.status(),200);
            assert.ok((await p.title()).includes(title), lang + ' QR ' + kind);
            assert.ok((await p.locator('main, .card').first().innerText()).includes(code), lang + ' QR code identity');
          }
          await p.goto(base + route);
        } else {
          await p.locator('[data-tab="overview"]').click();
        }
      }
      assert.deepEqual(errors, []);
      await context.close();
    }
    console.log('Five locales passed across overview/heatmap, alerts, inbound, inventory and QR; desktop and touch mobile');
  } finally {
    await browser.close();
  }
})().catch(e => {console.error(e);process.exitCode=1});

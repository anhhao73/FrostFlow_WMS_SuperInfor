/* Cần Playwright và Chromium; chạy với một máy chủ mới khởi động, dữ liệu mẫu.
   FROSTFLOW_TEST_PORT=8386 node tests/test_fr_nfr_ui.cjs
   CHROMIUM_PATH (tùy chọn) trỏ tới Chromium có sẵn. Mô tả từng mã: docs/FR_NFR.md. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const base = 'http://127.0.0.1:' + Number(process.env.FROSTFLOW_TEST_PORT);
const check = (code, text) => console.log(`ĐẠT ${code}: ${text}`);

(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] } : {});
  const errors = [];
  const open = async (path, user, options) => {
    const page = await (await browser.newContext(options)).newPage();
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(base + path);
    await page.locator(`[onclick*="'${user}'"]`).first().click();
    await page.waitForFunction(() => localStorage.getItem('frostflow_token'));
    const headers = {};
    page.call = async (url, data, as) => {
      if (as) {
        const other = await page.request.post(base + '/api/demo-login', { data: { username: as } });
        headers.Authorization = 'Bearer ' + (await other.json()).token;
      } else headers.Authorization = 'Bearer ' + await page.evaluate(() => localStorage.getItem('frostflow_token'));
      const r = await page.request[data ? 'post' : 'get'](base + url, { headers, data });
      assert.equal(r.status(), 200, await r.text());
      return r.json();
    };
    return page;
  };
  const answer = (page, ...replies) => {
    const handler = d => { const r = replies.shift(); if (!replies.length) page.off('dialog', handler); return d.accept(r); };
    page.on('dialog', handler);
  };
  const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
  try {
    const manager = await open('/desktop', 'quanly', { viewport: { width: 1440, height: 900 } });
    const makeAsn = async () => (await manager.call('/api/asn/create', {
      supplier: '<img src=x onerror="throw Error(1)">', sku_code: 'SKU-BO-01', expected_weight_kg: 50, expected_pallets: 1,
      pallet_volume_m3: 0.2, expiry_date: new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10),
    })).asn;
    const makeOrder = async kg => (await manager.call('/api/order/create', {
      customer_name: 'QA', customer_contact: 'qa@example.vn', sku_code: 'SKU-BO-01', requested_weight_kg: kg })).order;

// NFR-OUT-02
    {
      const order = await makeOrder(10);
      const page = await open('/mobile/staff', 'layhang', phone);
      await page.locator('[data-mtab="picking"]').click();
      const button = page.locator(`#m-pick-list button[onclick*="${order.id}"]`);
      await button.waitFor();
      assert.ok((await button.boundingBox()).height >= 48);
      let taps = 1;                                   // chạm "Quét Lấy", sau đó quét mã và bấm OK
      page.on('dialog', d => { taps += 1; d.accept(order.assigned_lots[0].lot_code); });
      await button.click();
      await button.waitFor({ state: 'detached' });
      assert.ok(taps <= 3, `${taps} lần chạm`);
      check('NFR-OUT-02', `nút cao từ 48 px, ${taps} lần chạm cho một dòng hàng`);
      await page.context().close();
    }

// NFR-MIS-07
    {
      const asn = await makeAsn();
      await manager.call('/api/asn/match', { asn_ref: asn.lot_code, actual_weight: 50 }, 'nhanhang');
      await manager.call('/api/asn/qc', { asn_id: asn.id, core_temp: -20, packaging_ok: true }, 'qc');
      const held = (await manager.call('/api/putaway/suggest', { asn_id: asn.id }, 'cathang')).reserved.bin_id;
      const watcher = await open('/desktop', 'giamdoc', { viewport: { width: 1440, height: 900 } });
      await watcher.waitForFunction(() => document.querySelector('#heatmap-zones').innerText);
      const shown = await watcher.locator('#heatmap-zones').innerText();
      const start = Date.now();
      await manager.call('/api/putaway/confirm', { asn_id: asn.id, scanned_bin: held }, 'cathang');
      await watcher.waitForFunction(old => document.querySelector('#heatmap-zones').innerText !== old, shown, { timeout: 5000 });
      const ms = Date.now() - start;
      check('NFR-MIS-07', `phiên khác thấy heatmap mới sau ${ms} ms`);
      await watcher.context().close();
    }

// NFR-MIS-09
    {
      const asn = await makeAsn();
      const page = await open('/mobile/staff', 'nhanhang', phone);
      await page.locator('[data-mtab="receive"]').click();
      await page.context().setOffline(true);
      await page.locator('#m-offline-banner').waitFor();
      await page.fill('#m-match-ref', asn.lot_code);
      await page.fill('#m-match-w', '50');
      await page.locator('#m-match-form button[type=submit]').click();
      assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('frostflow_offline_queue')).length), 1);
      const synced = page.waitForResponse(r => r.url().endsWith('/api/asn/match'));
      await page.context().setOffline(false);
      assert.equal((await synced).status(), 200);
      const saved = (await manager.call('/api/dashboard')).asns.find(a => a.id === asn.id);
      assert.equal(saved.status, 'matched_wait_qc');
      check('NFR-MIS-09', 'mất mạng thì giữ lượt quét, có mạng thì tự đồng bộ');
      await page.context().close();
    }

    // Các chỗ trên dashboard được hoàn thiện theo đặc tả.
    const tab = async (name, sub) => {
      await manager.locator(`.nav-btn[data-tab=${name}]`).click();
      if (sub) await manager.locator(`.subtab-btn[data-sub=${sub}]`).click();
    };
    const toast = text => manager.getByText(text).first().waitFor();

    const data = await manager.call('/api/dashboard');
    const lot = data.inventory.find(l => l.id === 'L04');
    await manager.call('/api/transfer/create', { lot_id: lot.id, to_bin: 'A2-T2-01' });
    await tab('inventory', 'inv-disposal');
    answer(manager, 'A1-T2-01', 'A2-T2-01');
    await manager.getByRole('button', { name: 'Xác nhận chuyển' }).first().click();
    await toast('Hoàn tất luân chuyển!');
    assert.equal((await manager.call('/api/dashboard')).inventory.find(l => l.id === 'L04').bin_id, 'A2-T2-01');
    check('FR-INV-09', 'lệnh chuyển chờ, quét ô nguồn và ô đích mới cập nhật');

    await tab('inventory', 'inv-sku');
    await manager.fill('#sku-code', 'SKU-BO-01');
    await manager.press('#sku-code', 'Tab');
    assert.equal(await manager.inputValue('#sku-freq'), '42');
    const box = manager.locator('input[name="incompat"][value="rau_cu_qua"]');
    const was = await box.isChecked();
    await box.setChecked(!was);
    await manager.waitForTimeout(4000);                // qua ít nhất một lần tự làm mới 3 giây
    assert.equal(await box.isChecked(), !was);
    check('FR-MIS-03', 'lựa chọn nhóm kỵ không bị tự làm mới xóa');

    await manager.call('/api/cycle/generate', {});
    await tab('inventory', 'inv-cycle');
    const row = manager.locator('#cycle-tbody tr').filter({ has: manager.locator('[id^="cc-b-"]') }).first();
    await manager.waitForFunction(() => document.querySelector('#cycle-tbody [id^="cc-b-"]'));
    await row.locator('input[type=number]').fill('1');
    await row.getByRole('button').first().click();
    await toast('Mã không được để trống');
    check('FR-INV-10', 'gửi đếm bắt buộc quét mã ô');

    const a = await makeOrder(1), b = await makeOrder(1);
    await tab('outbound');
    await manager.locator(`input[type=checkbox][value="${a.id}"]`).check();
    await manager.locator(`input[type=checkbox][value="${b.id}"]`).check();
    await manager.selectOption('#wave-criteria', 'zone');
    const wave = manager.waitForResponse(r => r.url().endsWith('/api/order/wave'));
    await manager.click('#btn-create-wave');
    assert.equal((await wave).status(), 200);
    check('FR-OUT-03', 'gom Wave theo khu từ giao diện');

    const admin = await open('/desktop', 'admin', { viewport: { width: 1440, height: 900 } });
    await admin.locator('.nav-btn[data-tab=reports]').click();
    await admin.locator('.subtab-btn[data-sub=rep-sub-admin]').click();
    await admin.fill('#session-minutes', '20');
    await admin.locator('#session-timeout-form button').click();
    await admin.getByText('Đã lưu thời gian tự đăng xuất.').first().waitFor();
    assert.equal((await admin.call('/api/dashboard')).session_timeout_minutes, 20);
    check('NFR-MIS-04', 'đổi thời gian tự đăng xuất trên web');

    await admin.fill('#usr-name', 'nhanvienmoi');
    await admin.fill('#usr-full', 'Nhân viên mới');
    await admin.fill('#usr-pass', 'matkhau-moi');
    await admin.selectOption('#usr-role', 'picker');
    const made = admin.waitForResponse(r => r.url().endsWith('/api/admin/users'));
    await admin.locator('#user-create-form button').click();
    assert.equal((await made).status(), 200);
    const login = await admin.request.post(base + '/api/login', { data: { username: 'nhanvienmoi', password: 'matkhau-moi' } });
    assert.equal(login.status(), 200);
    check('FR-MIS-17', 'tài khoản tạo trên web đăng nhập được');

    assert.deepEqual(errors, []);                      // tên NCC chứa HTML không được chạy thành mã
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });

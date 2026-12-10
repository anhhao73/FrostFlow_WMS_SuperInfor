// Run against a disposable loopback FrostFlow instance with demo login enabled.
const assert = require('node:assert/strict');
const { chromium, devices } = require('playwright');
const port = Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port) && port >= 1024 && port <= 65535);
const base = 'http://127.0.0.1:' + port;
const messages = {
  vi: /tối đa một chữ số thập phân/,
  en: /at most one decimal place/,
  ko: /소수점 첫째 자리/,
  ja: /小数第1位/,
  'zh-Hans': /一位小数/,
};
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] });
  try {
    for (const mobile of [false, true]) for (const [locale, message] of Object.entries(messages)) {
      const { defaultBrowserType, ...device } = devices['Pixel 7'];
      const ctx = await browser.newContext(mobile ? device : { viewport: { width: 1360, height: 900 } });
      await ctx.addInitScript(lang => localStorage.setItem('frostflow-language', lang), locale);
      const page = await ctx.newPage();
      const errors = [];
      let creates = 0;
      page.on('pageerror', err => errors.push(err.message));
      page.on('request', req => {
        if (req.method() === 'POST' && req.url().endsWith('/api/order/create')) creates++;
      });
      await page.goto(base + (mobile ? '/mobile' : '/'));
      await page.locator('#demo-role-pills button[onclick*="xuatkho"]').click();
      await page.locator('[data-tab="outbound"]').click();
      const token = await page.evaluate(() => localStorage.getItem('frostflow_token'));
      const headers = { Authorization: 'Bearer ' + token };
      const post = async (path, data, auth = headers, expected = 200) => {
        const res = await page.request.post(base + '/api/' + path, { headers: auth, data });
        assert.equal(res.status(), expected, await res.text());
        return res.json();
      };
      const dash = async () => {
        const r = await page.request.get(base + '/api/dashboard', { headers });
        assert.equal(r.status(), 200);
        return r.json();
      };
      const roles = async username => ({ Authorization: 'Bearer ' + (await post('demo-login', { username }, {})).token });
      const snapshot = await dash();
      const weight = page.locator('#ord-qty');
      assert.equal(await weight.getAttribute('inputmode'), 'decimal');
      await page.locator('#ord-cust').fill('QA Outbound Decimal');
      await page.locator('#ord-sku').selectOption('SKU-BO-01');
      const submit = page.locator('#order-form button[type="submit"]');
      const signal = endpoint => page.waitForResponse(r => r.request().method() === 'POST' && r.url().endsWith('/api/order/' + endpoint));
      for (const bad of ['', '0', '-1', '0.55', 'abc']) {
        await weight.fill(bad);
        await submit.click();
        await page.locator('#ord-qty-error').filter({ hasText: message }).waitFor();
        assert.equal(await weight.evaluate(el => el === document.activeElement), true);
        assert.equal(creates, 0);
      }
      assert.equal((await dash()).orders.length, snapshot.orders.length);
      const amount = mobile ? 10.5 : 0.5;
      await weight.fill(mobile ? '10,5' : '0.5');
      const response = signal('create');
      await submit.click();
      const created = await response;
      assert.equal(created.status(), 200, await created.text());
      const o = (await created.json()).order;
      assert.equal(o.requested_weight_kg, amount);
      assert.equal(o.assigned_lots.reduce((sum, line) => sum + line.take_kg, 0), amount);
      assert.equal((await dash()).kpi.total_weight_kg, snapshot.kpi.total_weight_kg);
      assert.equal(creates, 1);
      await page.reload();
      await page.locator('[data-tab="outbound"]').click();
      const row = page.locator('#orders-tbody tr').filter({ hasText: o.order_code });
      await row.waitFor();
      assert.ok((await row.innerText()).includes(amount + ' kg'));
      if (locale === 'vi') {
        const order_id = o.id;
        const picker = await roles('layhang'), packer = await roles('donggoi');
        await post('order/pack', { order_id }, packer, 400);
        for (const l of o.assigned_lots) {
          const { pick_token } = await post('order/pick/start', { order_id }, picker);
          await post('order/pick', { order_id, scanned_lot: l.lot_code, pick_token }, picker);
        }
        const packed = (await post('order/pack', { order_id }, packer)).order;
        assert.ok(packed.tracking_code.startsWith('AWB-'));
        await page.reload();
        await page.locator('[data-tab="outbound"]').click();
        await row.locator('button[onclick^="handoverOrder"]').click();
        await page.locator('#handover-driver').fill('Tài xế mẫu');
        await page.locator('#handover-weight').fill(String(amount + 1));
        await page.locator('#handover-next').click();
        assert.equal(await page.locator('#handover-sign-stage').isVisible(), false);
        await page.locator('#handover-weight').fill(String(amount).replace('.', ','));
        await page.locator('#handover-next').click();
        await page.locator('#handover-signature').fill('Chữ ký mẫu');
        const handed = signal('handover');
        await page.locator('#handover-save').click();
        assert.equal((await handed).status(), 200);
        const pdf = await page.request.get(base + '/api/export?kind=handover&fmt=pdf&id=' + order_id, { headers });
        assert.equal(pdf.status(), 200, await pdf.statusText());
        assert.ok((await pdf.body()).subarray(0, 5).equals(Buffer.from('%PDF-')));
        assert.equal((await dash()).kpi.total_weight_kg, snapshot.kpi.total_weight_kg);
        await post('order/ship', { order_id }, headers, 400);
        page.once('dialog', dialog => dialog.accept());
        const printed = signal('handover/confirm-print');
        await row.locator('button[onclick^="confirmHandoverPrint"]').click();
        assert.equal((await printed).status(), 200);
        const shipment = signal('ship');
        await row.locator('button[onclick^="shipOrder"]').click();
        assert.equal((await shipment).status(), 200);
        await post('order/ship', { order_id }); // normal repeated confirmation is idempotent.
        const final = await dash();
        const saved = final.orders.find(x => x.id === order_id);
        assert.equal(saved.status, 'shipped');
        assert.equal(saved.handover_actual_kg, amount);
        assert.equal(final.kpi.total_weight_kg, snapshot.kpi.total_weight_kg - amount);
        assert.equal(final.notifications_log.length, snapshot.notifications_log.length + 1);
      }
      assert.deepEqual(errors, []);
      console.log(mobile ? 'mobile' : 'desktop', locale, amount, 'kg, inline retry and refresh OK' + (locale === 'vi' ? ', full handover and exact deduction OK' : ''));
      await ctx.close();
    }
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });

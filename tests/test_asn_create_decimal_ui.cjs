const assert = require('node:assert/strict');
const { chromium, devices } = require('playwright');
const port = Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port) && port > 1023 && port <= 65535);
const base = 'http://127.0.0.1:' + port;

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  try {
    for (const [path, device] of [['/desktop', {viewport:{width:1440,height:900}}], ['/mobile', devices['Pixel 7']]]) {
      const ctx = await browser.newContext(device);
      const page = await ctx.newPage();
      await page.goto(base + path);
      await page.locator('#demo-role-pills button[onclick*="nhanhang"]').click();
      await page.locator('.nav-btn[data-tab="inbound"]').click();
      await page.locator('#asn-sku').selectOption('SKU-TAO-08');
      await page.locator('#asn-supplier').fill('QA decimal ASN');
      await page.locator('#asn-pallets').fill('1');
      await page.locator('#asn-vol').fill('0.1');
      await page.locator('#asn-exp').fill('2099-01-01');
      const weight = page.locator('#asn-weight');
      const submit = page.locator('#asn-form button[type=submit]');
      let count = 0;
      page.on('request', r => { if (r.method()==='POST' && r.url().endsWith('/api/asn/create')) count++; });
      for (const invalid of ['-0.5','']) {
        await weight.fill(invalid);
        assert.equal(await weight.evaluate(el=>el.checkValidity()), false);
        await submit.click();
        assert.equal(count, 0);
      }
      await weight.fill('0.5');
      const actual = await weight.evaluate(el=>({valid:el.validity.valid, under:el.validity.rangeUnderflow, step:el.validity.stepMismatch}));
      assert.equal(actual.valid, true, path + ' 0.5 kg ' + JSON.stringify(actual));
      const wait = page.waitForResponse(r=>r.url().endsWith('/api/asn/create') && r.request().method()==='POST');
      await submit.click();
      const created = await wait;
      assert.equal(created.status(), 200);
      const {asn} = await created.json();
      assert.equal(asn.expected_weight_kg, 0.5);
      assert.equal(asn.sku_code, 'SKU-TAO-08');
      assert.equal(asn.status, 'pending_receive');
      assert.match(asn.lot_code, /^LOT-/);
      assert.match(asn.qr_svg, /<svg/);
      assert.equal(count, 1);
      await weight.fill('0');
      const blocked = page.waitForResponse(r=>r.url().endsWith('/api/asn/create') && r.request().method()==='POST');
      await submit.click();
      const rejection = await blocked;
      assert.equal(rejection.status(), 400);
      assert.match((await rejection.json()).message, /lớn hơn 0 \(NFR-IN-04\)/);
      await page.locator('#toast.error').filter({hasText:'lớn hơn 0'}).waitFor();
      assert.equal(await weight.inputValue(), '0');
      console.log(path, 'created 0.5 kg once with QR; blank/negative blocked and zero rejected without advancing');
      await ctx.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });

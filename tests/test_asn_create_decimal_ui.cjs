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
      await submit.click();
      await page.locator('#asn-error').filter({hasText:'Nhập khối lượng dự kiến lớn hơn 0.'}).waitFor();
      assert.equal(await weight.inputValue(), '0');
      assert.equal(await weight.evaluate(el=>el===document.activeElement), true);
      assert.equal(count, 1);
      console.log(path, 'created 0.5 kg once with QR; blank/negative blocked and zero rejected without advancing');
      await weight.fill('50');
      await page.locator('#asn-pallets').fill('2');
      await page.locator('#asn-form summary').click();
      await page.locator('#asn-length').fill('80');
      await page.locator('#asn-width').fill('50');
      await submit.click();
      await page.locator('#asn-error').filter({hasText:/Nhập đủ dài/}).waitFor();
      assert.equal(count, 1);
      await page.locator('#asn-height').fill('50');
      assert.equal(await page.locator('#asn-vol').inputValue(), '0.4');
      const [dimResponse] = await Promise.all([
        page.waitForResponse(r => r.url().endsWith('/api/asn/create')),
        submit.click(),
      ]);
      assert.equal(dimResponse.status(),200);
      const dim = (await dimResponse.json()).asn;
      assert.deepEqual(dim.pallet_dimensions_cm,[80,50,50]);
      assert.ok(Math.abs(dim.pallet_volume_m3 - .4) < 1e-9);
      await page.locator('#asn-tbody tr').filter({hasText:dim.lot_code}).getByText('80 × 50 × 50 cm').waitFor();
      console.log(path, 'partial dimensions blocked; 2 pallets × 80×50×50 cm = 0.4 m³');
      await ctx.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });

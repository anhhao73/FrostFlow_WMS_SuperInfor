// Isolated demo only. The seeded server must be disposable: this test creates ASNs.
const assert = require('node:assert/strict');
const { chromium, request } = require('playwright');
const port = Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port) && port > 1023 && port <= 65535);
const base = 'http://127.0.0.1:' + port;

(async () => {
  const http = await request.newContext({baseURL:base});
  async function post(url, data, token) {
    const res = await http.post('/api/' + url, {data, headers:token ? {Authorization:'Bearer ' + token} : {}});
    assert.equal(res.status(), 200, url + ' ' + await res.text());
    return res.json();
  }
  const login = async name => (await post('demo-login', {username:name})).token;
  const receiver = await login('nhanhang');
  const qc = await login('qc');
  const putaway = await login('cathang');
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  try {
    for (const path of ['/', '/mobile', '/mobile/staff']) {
      const staff = path.endsWith('/staff');
      const mobile = path !== '/';
      const ctx = await browser.newContext({viewport:mobile ? {width:390,height:844} : {width:1440,height:900},isMobile:mobile,hasTouch:mobile});
      const p = await ctx.newPage();
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      await p.goto(base + path);
      await p.locator((staff ? '#m-demo-pills' : '#demo-role-pills') + ' button[onclick*="nhanhang"]').click();
      await p.locator(staff ? '[data-mtab="receive"]' : '.nav-btn[data-tab="inbound"]').click();
      const form = p.locator(staff ? '#m-match-form' : '#match-form');
      const code = p.locator(staff ? '#m-match-ref' : '#match-ref');
      const weight = p.locator(staff ? '#m-match-w' : '#match-weight');
      const error = p.locator(staff ? '#m-match-error' : '#match-error');
      const submit = form.locator('button[type=submit]');
      let posted = 0;
      p.on('request', r => { if (r.method() === 'POST' && r.url().endsWith('/api/asn/match')) posted++; });
      for (const [expected, actual, outcome] of [[0.5,0.5,'matched_wait_qc'],[20,19.5,'discrepancy_wait_qc'],[20,20,'matched_wait_qc']]) {
        const a = (await post('asn/create',{supplier:'QA decimal fixture',sku_code:'SKU-SUA-05',expected_weight_kg:expected,expected_pallets:1,pallet_volume_m3:0.1,expiry_date:'2099-01-01'},receiver)).asn;
        assert.equal(a.expected_weight_kg, expected);
        await code.fill(a.lot_code);
        if (process.env.BASELINE) {
          await weight.fill(String(actual));
          const validity = await weight.evaluate(e => ({under:e.validity.rangeUnderflow, step:e.validity.stepMismatch, valid:e.validity.valid}));
          assert.equal(validity.valid, false);
          await submit.click();
          assert.equal(posted, 0);
          console.log(path, actual, validity, 'no request sent');
          if (expected === 20) break;
          continue;
        }
        for (const invalid of ['0','-1','']) {
          const before = posted;
          await weight.fill(invalid);
          await submit.click();
          await error.filter({hasText:/lớn hơn 0/}).waitFor();
          assert.equal(await weight.evaluate(e => e === document.activeElement), true);
          assert.equal(posted, before);
        }
        await weight.fill(staff ? String(actual).replace('.', ',') : String(actual));
        const match = p.waitForResponse(r => r.url().endsWith('/api/asn/match') && r.request().method() === 'POST');
        await submit.click();
        const result = await match;
        assert.equal(result.status(), 200);
        const asn = (await result.json()).asn;
        assert.equal(asn.received_weight_kg, actual);
        assert.equal(asn.status, outcome);
        assert.match(asn.discrepancy_note, outcome === 'matched_wait_qc' ? /Khớp 100%/ : /19\.5kg.*20/);
        await p.reload();
        const dashboard = await http.get('/api/dashboard',{headers:{Authorization:'Bearer '+receiver}});
        const saved = (await dashboard.json()).asns.find(x => x.id === asn.id);
        assert.equal(saved.received_weight_kg, actual);
        assert.equal(saved.status, outcome);
        if (expected === 0.5) {
          const pass = await post('asn/qc',{asn_id:asn.id,core_temp:2,packaging_ok:true},qc);
          assert.equal(pass.asn.received_weight_kg, 0.5);
          const hold = await post('putaway/suggest',{asn_id:asn.id},putaway);
          const placed = await post('putaway/confirm',{asn_id:asn.id,scanned_bin:hold.reserved.bin_id},putaway);
          assert.equal(placed.lot.weight_kg, 0.5);
        }
        await p.locator(staff ? '[data-mtab="receive"]' : '.nav-btn[data-tab="inbound"]').click();
        console.log(path, actual, outcome);
      }
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  } finally {
    await browser.close();
    await http.dispose();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });

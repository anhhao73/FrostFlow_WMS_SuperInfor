const assert = require('node:assert/strict');
const { chromium, devices } = require('playwright');
const port = Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port) && port > 1023 && port <= 65535);
const base = 'http://127.0.0.1:' + port;

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  try {
    const cases = [
      ['/desktop', {viewport:{width:1440,height:900}}, 'vi', 'Nhập khối lượng dự kiến lớn hơn 0.', 'Hạn sử dụng không được nhỏ hơn ngày hiện tại (NFR-IN-04).'],
      ['/mobile', devices['Pixel 7'], 'ko', '예상 중량에 0보다 큰 값을 입력하세요.', '유통기한은 오늘 이전일 수 없습니다 (NFR-IN-04).'],
    ];
    for (const [path, view, locale, weightError, expiryError] of cases) {
      const ctx = await browser.newContext({...view, serviceWorkers:'block'});
      await ctx.addInitScript(lang=>localStorage.setItem('frostflow-language',lang),locale);
      const p = await ctx.newPage();
      p.setDefaultTimeout(12000);
      await p.goto(base+path);
      const loaded=p.waitForResponse(r=>r.url().endsWith('/api/dashboard')&&r.ok());
      await p.locator('#demo-role-pills button[onclick*="quanly"]').click();
      await loaded;
      await p.locator('.nav-btn[data-tab="inbound"]').click();
      await p.locator('#asn-sku').selectOption('__OTHER__');
      const name = p.locator('#asn-new-sku-name');
      const code = p.locator('#asn-new-sku-code');
      const sku = 'QA-ASN-'+locale.toUpperCase();
      const weight = p.locator('#asn-weight');
      const expiry = p.locator('#asn-exp');
      const error = p.locator('#asn-error');
      const submit = p.locator('#asn-form button[type=submit]');
      await name.fill('Demo kiểm thử');
      await code.fill(sku);
      await p.locator('#asn-supplier').fill('NCC Demo');
      await p.locator('#asn-pallets').fill('1');
      await p.locator('#asn-vol').fill('0.1');
      await expiry.fill('2099-01-01');
      const token = await p.evaluate(()=>localStorage.getItem('frostflow_token'));
      const app = async () => (await p.request.get(base+'/api/dashboard',{headers:{Authorization:'Bearer '+token}})).json();
      const baseline = await app();
      const writes = [];
      p.on('request',r=>{if(r.method()==='POST'&&/\/(?:sku\/upsert|asn\/create)$/.test(r.url())) writes.push(r.url().split('/api/')[1]);});
      if (process.env.BASELINE) {
        await weight.fill(process.env.BASELINE === 'DATE' ? '0.5' : '0');
        if (process.env.BASELINE === 'DATE') await expiry.fill('2000-01-01');
        const rejected=p.waitForResponse(r=>r.url().endsWith('/api/asn/create')&&r.status()===400);
        await submit.click();
        const res=await (await rejected).json();
        const state=await app();
        assert.deepEqual(writes,['sku/upsert','asn/create']);
        assert.equal(state.asns.length,baseline.asns.length);
        assert.ok(state.skus.some(s=>s.sku_code===sku));
        assert.ok(state.audit_logs.some(a=>a.target_id===sku));
        assert.equal(await code.inputValue(),'');
        console.log('Baseline:',path,process.env.BASELINE,res.message,'yet SKU and audit were committed');
        await ctx.close();
        continue;
      }
      for (const [control,val,msg] of [[weight,'0',weightError],[expiry,'2000-01-01',expiryError]]) {
        await weight.fill('0.5');
        await control.fill(val);
        await submit.click();
        await error.filter({hasText:msg}).waitFor();
        assert.equal(await control.evaluate(e=>e===document.activeElement),true);
        assert.equal(await code.inputValue(),sku);
        assert.equal(await name.inputValue(),'Demo kiểm thử');
        assert.deepEqual(writes,[]);
        const state=await app();
        assert.equal(state.asns.length,baseline.asns.length);
        assert.equal(state.skus.length,baseline.skus.length);
        assert.deepEqual(state.audit_logs,baseline.audit_logs);
      }
      const today = await p.evaluate(()=>warehouseDateAfter(0));
      await expiry.fill(today);
      const ok=p.waitForResponse(r=>r.url().endsWith('/api/asn/create')&&r.ok());
      await submit.click();
      const {asn}=await (await ok).json();
      assert.equal(asn.sku_code,sku);
      assert.equal(asn.expected_weight_kg,0.5);
      assert.equal(asn.expiry_date,today);
      assert.match(asn.qr_svg,/<svg/);
      assert.deepEqual(writes,['sku/upsert','asn/create']);
      const state=await app();
      assert.equal(state.skus.filter(s=>s.sku_code===sku).length,1);
      assert.equal(state.asns.filter(x=>x.sku_code===sku).length,1);
      assert.equal(state.kpi.total_weight_kg,baseline.kpi.total_weight_kg);
      console.log(path,locale,'rejects zero and yesterday before any write, today and 0.5 kg accepted');
      await ctx.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});

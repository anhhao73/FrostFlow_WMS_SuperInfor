const assert = require('node:assert/strict');
const { chromium, request, devices } = require('playwright');
const base = 'http://127.0.0.1:' + process.env.FROSTFLOW_TEST_PORT;
const origin = process.env.FROSTFLOW_FRONTEND_ORIGIN || base;

(async () => {
  const http = await request.newContext({baseURL:base});
  const post = async (path, data, token) => {
    const r = await http.post('/api/' + path, {data,headers:token ? {Authorization:'Bearer '+token} : {}});
    assert.equal(r.status(),200,await r.text());
    return r.json();
  };
  const login = async username => (await post('demo-login',{username})).token;
  const receiver = await login('nhanhang'), qc = await login('qc');
  const prepare = async kg => {
    const {asn} = await post('asn/create',{supplier:'QA exception',sku_code:'SKU-TAO-08',expected_weight_kg:kg,
      expected_pallets:1,pallet_volume_m3:.2,expiry_date:'2099-01-01'},receiver);
    await post('asn/match',{asn_ref:asn.lot_code,actual_weight:kg,actual_sku:'SKU-TAO-08'},receiver);
    await post('asn/qc',{asn_id:asn.id,core_temp:10,packaging_ok:true},qc);
    return asn;
  };
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  try {
    for (const [path,username] of [['/desktop','quanly'],['/mobile','cathang'],['/mobile','quanly']]) {
      // 5,000 kg is larger than a single slot in seed data, regardless of capacity fixture.
      const overflow = await prepare(5000);
      const near = process.env.FROSTFLOW_QA_NEAR_FULL ? await prepare(10) : null;
      const {defaultBrowserType,...phone}=devices['Pixel 7'];
      const ctx=await browser.newContext({...((path==='/mobile') ? phone : {viewport:{width:1360,height:900}}),serviceWorkers:'block'});
      try {
        if (origin !== base) {
          const assets=JSON.parse(require('node:fs').readFileSync(process.env.FROSTFLOW_FRONTEND_ASSETS,'utf8'));
          await ctx.route('**/*', async route => {
            const req=route.request(), url=new URL(req.url());
            try {
              if(url.origin!==origin) return await route.abort();
              if(url.pathname.startsWith('/api/')){
                const headers=Object.fromEntries(Object.entries(req.headers()).filter(([h])=>
                  !['host','origin','referer','cookie','content-length'].includes(h)));
                const response=await http.fetch(url.pathname+url.search,{method:req.method(),headers,data:req.postDataBuffer()||undefined});
                return await route.fulfill({response});
              }
              const asset=Object.hasOwn(assets,url.pathname)?assets[url.pathname]:null;
              return req.method()==='GET'&&asset ?
                await route.fulfill({status:200,path:asset.file,contentType:asset.type}) : await route.abort();
            } catch (_) { await route.abort().catch(()=>{}); }
          });
        }
        const p=await ctx.newPage();
        p.setDefaultTimeout(8500);
        await p.goto(origin+path);
        await p.locator('#demo-role-pills button[onclick*="'+username+'"]').click();
        await p.locator("#main-app").waitFor();
        await p.locator('#asn-tbody tr').filter({hasText:overflow.lot_code}).waitFor({state:'attached'});
        await p.locator('[data-tab="inbound"]').click();
        const modal=p.locator('#modal-body');
        const open=async asn=>p.locator('button[onclick*="'+asn.id+'"]').filter({hasText:/Gợi ý & Cất/}).click();
        await open(overflow);
        await modal.getByText('Không còn vị trí phù hợp (FR-IN-13)!',{exact:true}).waitFor();
        assert.equal(await modal.getByRole('button',{name:'Giữ ở khu chờ'}).count(),Number(username==='quanly'));
        if(username==='quanly'){
          await modal.getByRole('button',{name:'Giữ ở khu chờ'}).click();
          await p.locator('#asn-tbody tr').filter({hasText:overflow.lot_code}).getByText('Giữ ở khu chờ',{exact:true}).waitFor();
        } else {
          await p.locator('#modal-close').click();
        }
        if(near){
          await open(near);
          await modal.getByText('Khu vực đang đạt ≥ 80% sức chứa (FR-IN-13)',{exact:true}).waitFor();
          assert.equal(await modal.getByRole('button',{name:'Từ chối nhận'}).count(),Number(username==='quanly'));
          if(username==='quanly'){
            const done=p.waitForResponse(r=>r.url().endsWith('/api/putaway/exception') && r.ok());
            await modal.getByRole('button',{name:'Từ chối nhận'}).click();
            assert.equal((await (await done).json()).status,'rejected');
            await p.locator('#asn-tbody tr').filter({hasText:near.lot_code}).getByText('Từ chối',{exact:false}).waitFor();
          } else {
            // Ordinary staff can see the warning but cannot decide. Free the test hold.
            await p.locator('#modal-close').click();
          }
        }
        console.log(path,username,'no-space decisions match role',near?'and 80% warning/decisions':'');
      } finally { await ctx.close(); }
    }
  } finally { await browser.close(); await http.dispose(); }
})().catch(e=>{console.error(e);process.exitCode=1;});

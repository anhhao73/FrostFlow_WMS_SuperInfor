const assert = require('node:assert/strict');
const { chromium, request, devices } = require('playwright');

const port = Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port) && port > 1023 && port <= 65535);
const base = 'http://127.0.0.1:' + port;
const origin = process.env.FROSTFLOW_FRONTEND_ORIGIN || base;

(async () => {
  const http = await request.newContext({baseURL:base});
  async function post(path, data, token) {
    const r = await http.post('/api/' + path, {data, headers:token ? {Authorization:'Bearer '+token} : {}});
    assert.equal(r.status(), 200, await r.text());
    return r.json();
  }
  const login = async username => (await post('demo-login', {username})).token;
  const receiving = await login('nhanhang'), qc = await login('qc');
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  try {
    for (const path of ['/desktop','/mobile','/mobile/staff']) {
      const staff = path.endsWith('/staff');
      const a = (await post('asn/create',{supplier:'QA hold retry',sku_code:'SKU-TAO-08',
        expected_weight_kg:50,expected_pallets:1,pallet_volume_m3:.5,expiry_date:'2099-01-01'},receiving)).asn;
      await post('asn/match',{asn_ref:a.lot_code,actual_weight:50,actual_sku:'SKU-TAO-08'},receiving);
      await post('asn/qc',{asn_id:a.id,core_temp:10,packaging_ok:true},qc);
      const {defaultBrowserType,...device}=devices['Pixel 7'];
      const context = await browser.newContext({
        ...(path === '/desktop' ? {viewport:{width:1360,height:900}} : device),
        serviceWorkers:'block',
      });
      try {
        // Optional preloaded public frontend; all test actions stay on the isolated API.
        if (origin !== base) {
          const fs=require('node:fs'), assets=JSON.parse(fs.readFileSync(process.env.FROSTFLOW_FRONTEND_ASSETS,'utf8'));
          await context.route('**/*', async route => {
            const req=route.request(), u=new URL(req.url());
            try {
              if (u.origin!==origin) return await route.abort();
              if (u.pathname.startsWith('/api/')) {
                const headers=Object.fromEntries(Object.entries(req.headers()).filter(([h])=>
                  !['host','origin','referer','cookie','content-length'].includes(h)));
                const response=await http.fetch(u.pathname+u.search,{method:req.method(),headers,data:req.postDataBuffer()||undefined});
                return await route.fulfill({response});
              }
              const asset=Object.hasOwn(assets,u.pathname)?assets[u.pathname]:null;
              return req.method()==='GET'&&asset ?
                await route.fulfill({status:200,path:asset.file,contentType:asset.type}) : await route.abort();
            } catch (_) { await route.abort().catch(()=>{}); }
          });
        }
        const p=await context.newPage();
        await p.goto(origin+path);
        await p.locator((staff ? '#m-demo-pills' : '#demo-role-pills')+' button[onclick*="cathang"]').click();
        await p.locator(staff ? '[data-mtab="putaway"]' : '[data-tab="inbound"]').click();
        const button=p.locator('button[onclick*="'+a.id+'"]').filter({hasText:/Gợi ý & Cất/});
        const trigger=() => p.waitForResponse(r=>r.url().endsWith('/api/putaway/suggest') && r.ok());
        const first=trigger();
        let firstDialog;
        if(staff) firstDialog=p.waitForEvent('dialog');
        const click1=button.click();
        if(staff) await (await firstDialog).dismiss();
        await click1;
        const hold=(await (await first).json()).reserved;
        if(!staff) await p.locator('#modal-close').click();
        const next=trigger();
        const reopen = staff ? p.waitForEvent('dialog') : null;
        const click2=button.click();
        let wrong;
        if(staff) {
          wrong = 'C1-T1-01'; // Same temperature zone; different from the unoccupied seeded slots.
          assert.notEqual(wrong,hold.bin_id);
          const prompt=await reopen;
          try {
            assert.ok(prompt.message().includes(hold.bin_id));
          } catch(e) { await prompt.dismiss(); throw e; }
          const errorPrompt=p.waitForEvent('dialog');
          await prompt.accept(wrong);
          const error=await errorPrompt;
          assert.match(error.message(),/Sai vị trí gợi ý/);
          const confirm=p.waitForResponse(r=>r.url().endsWith('/api/putaway/confirm') && r.ok());
          await error.accept(hold.bin_id);
          assert.equal((await (await confirm).json()).lot.weight_kg,50);
        } else {
          const fresh=await (await next).json();
          wrong=fresh.suggestions.find(x=>x.bin_id!==hold.bin_id).bin_id;
          assert.deepEqual(fresh.reserved,hold);
          await p.locator('#modal-body').filter({hasText:hold.bin_id}).waitFor();
          const field=p.locator('#putaway-scan-bin'), submit=p.locator('#putaway-confirm-form button');
          await field.fill(wrong);
          await submit.click();
          await p.locator('#putaway-error').filter({hasText:/Sai vị trí gợi ý/}).waitFor();
          await field.fill(hold.bin_id);
          const confirm=p.waitForResponse(r=>r.url().endsWith('/api/putaway/confirm') && r.ok());
          await submit.click();
          assert.equal((await (await confirm).json()).lot.weight_kg,50);
        }
        await click2;
        assert.deepEqual((await (await next).json()).reserved,hold);
        console.log(path,hold.bin_id,hold.expires_at,'stable on reopen; wrong',wrong,'blocked; correct +50 kg');
      } finally { await context.close(); }
    }
  } finally { await browser.close(); await http.dispose(); }
})().catch(e=>{console.error(e);process.exitCode=1;});

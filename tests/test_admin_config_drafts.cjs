const assert = require('node:assert/strict');
const { chromium, devices } = require('playwright');
const port = Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port) && port > 1023 && port <= 65535);
const base = 'http://127.0.0.1:' + port;

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  try {
    for (const [path, view] of [['/desktop', {viewport:{width:1440,height:900}}], ['/mobile', devices['Pixel 7']]]) {
      const ctx = await browser.newContext({...view, serviceWorkers:'block'});
      const p = await ctx.newPage();
      p.setDefaultTimeout(12000);
      const read = (...ids) => Promise.all(ids.map(id=>p.locator(id).inputValue()));
      const reportAdmin = async () => {
        await p.locator("#adm-bin-id option").first().waitFor({state:"attached"});
        await p.locator('.nav-btn[data-tab="reports"]').click();
        await p.locator('[data-sub="rep-sub-admin"]').click();
      };
      const submit = async (form, endpoint, status) => {
        const wait = p.waitForResponse(r=>r.url().endsWith(endpoint) && r.request().method()==='POST');
        const refresh = status === 200 ? p.waitForResponse(r=>r.url().endsWith('/api/dashboard') && r.ok()) : null;
        await p.locator(form+' button[type=submit]').click();
        const res = await wait;
        assert.equal(res.status(), status, await res.text());
        if (refresh) await refresh;
        return res.json();
      };
      await p.goto(base+path);
      await p.locator('#demo-role-pills button[onclick*="admin"]').click();
      await reportAdmin();

      // Separate test fixtures for desktop and mobile, same app process.
      const [zone, bin] = path === '/desktop' ? ['B','A1-T1-01'] : ['C','C1-T1-01'];
      const token = await p.evaluate(()=>localStorage.getItem('frostflow_token'));
      const state = async () => (await p.request.get(base+'/api/dashboard',{headers:{Authorization:'Bearer '+token}})).json();
      const snap = await state();
      const referenceZone = snap.zones.find(z=>z.id===zone);
      const referenceBin = snap.zones.flatMap(z=>z.bins).find(b=>b.id===bin);
      await p.locator('#rng-zone').selectOption(zone);
      await p.locator('#adm-bin-id').selectOption(bin);
      assert.deepEqual(await read('#rng-min','#rng-max'),[referenceZone.temp_min,referenceZone.temp_max].map(String),'zone form must reflect selected zone, not Khu A defaults');
      assert.deepEqual(await read('#adm-bin-w','#adm-bin-v'),[referenceBin.max_weight_kg,referenceBin.max_volume_m3].map(String));
      const updated = [referenceZone.temp_min,referenceZone.temp_max+0.5];
      await p.locator('#rng-max').fill(String(updated[1]));
      await p.locator('#adm-bin-w').fill(String(referenceBin.max_weight_kg+100));
      const poll=p.waitForResponse(r=>r.url().includes('/api/dashboard?bg=1')&&r.ok());
      await poll;
      await p.waitForTimeout(150);
      assert.deepEqual(await read('#rng-min','#rng-max'),updated.map(String),'poll must preserve range draft');
      assert.equal(await p.locator('#adm-bin-w').inputValue(), String(referenceBin.max_weight_kg+100),'poll must preserve capacity draft');
      const cfg = await submit('#zone-range-form','/api/admin/zone-temp',200);
      assert.deepEqual([cfg.zone.temp_min,cfg.zone.temp_max],updated);
      const savedBin = (await submit('#bin-cap-form','/api/admin/bin-capacity',200)).bin;
      assert.equal(savedBin.max_weight_kg,referenceBin.max_weight_kg+100);
      assert.equal(savedBin.used_weight_kg,referenceBin.used_weight_kg);
      assert.match(await p.locator('#sim-zone option[value="'+zone+'"]').textContent(),new RegExp(String(updated[1]).replace('.','\\.')+'°C'));
      await p.locator('#rng-max').fill(String(updated[0]));
      assert.match((await submit('#zone-range-form','/api/admin/zone-temp',400)).message,/Dải nhiệt độ không hợp lệ/);
      assert.equal(await p.locator('#rng-max').inputValue(),String(updated[0]));
      await p.locator('#adm-bin-w').fill('1');
      assert.match((await submit('#bin-cap-form','/api/admin/bin-capacity',400)).message,/thấp hơn lượng hàng đang lưu/);
      assert.equal(await p.locator('#adm-bin-w').inputValue(),'1');
      await p.reload();
      await reportAdmin();
      await p.locator('#rng-zone').selectOption(zone);
      await p.locator('#adm-bin-id').selectOption(bin);
      assert.deepEqual(await read('#rng-min','#rng-max'),updated.map(String));
      assert.deepEqual(await read('#adm-bin-w','#adm-bin-v'),[savedBin.max_weight_kg,savedBin.max_volume_m3].map(String));
      const audit = (await state()).audit_logs;
      assert.ok(audit.some(x=>x.target_id===zone&&x.action.includes('FR-MIS-08')&&x.user_id==='U01'));
      assert.ok(audit.some(x=>x.target_id===bin&&x.action.includes('FR-MIS-07')&&x.user_id==='U01'));
      console.log(path,zone,bin,'loads saved config; drafts survive polling; invalid changes rejected; saves audited');
      await ctx.close();
    }
    const p=await browser.newPage();
    await p.goto(base+'/desktop');
    await p.locator('#demo-role-pills button[onclick*="quanly"]').click();
    await p.locator('.nav-btn[data-tab="reports"]').click();
    assert.equal(await p.locator('[data-sub="rep-sub-admin"]').isVisible(),false);
    console.log('Warehouse manager cannot open the core configuration tab');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});

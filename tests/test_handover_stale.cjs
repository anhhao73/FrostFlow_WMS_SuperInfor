const {demoPassword}=require('./demo_login.js');
// Isolated seeded app only: FROSTFLOW_TEST_PORT and CHROMIUM_PATH.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const port = Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port) && port > 1023 && port <= 65535);
const base = 'http://127.0.0.1:' + port;
const words = {
  vi: 'Đơn đã ký bàn giao',
  en: 'handover was already signed',
  ko: '이미 인계 서명이 완료',
  ja: '引渡しは署名済み',
  'zh-Hans': '交接已签字',
};
(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  try {
    for (const mobile of [false,true]) for (const [locale,msg] of Object.entries(words)) {
      const ctx = await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:900},isMobile:mobile,hasTouch:mobile});
      await ctx.addInitScript(language=>localStorage.setItem('frostflow-language',language),locale);
      const p = await ctx.newPage();
      const exceptions=[];
      p.on('pageerror',e=>exceptions.push(e.message));
      await p.goto(base + (mobile?'/mobile':'/'));
      await p.locator('#demo-role-pills button[onclick="quickLogin(\'xuatkho\')"]').click();
      await p.locator('[data-tab="outbound"]').click();
      const token=await p.evaluate(()=>localStorage.getItem('frostflow_token'));
      const headers={Authorization:'Bearer '+token};
      const post=async(path,data,auth=headers)=>{
        const r=await p.request.post(base+'/api/order/'+path,{headers:auth,data});
        assert.ok(r.ok(),await r.text());
        return r.json();
      };
      const remote=await p.request.post(base+'/api/login',{data:{username:'quanly',password:demoPassword}});
      assert.ok(remote.ok());
      const remoteHeaders={Authorization:'Bearer '+(await remote.json()).token};
      const o=(await post('create',{customer_name:'QA handover',sku_code:'SKU-BO-01',requested_weight_kg:10})).order;
      const order_id=o.id;
      for(const l of o.assigned_lots) await post('pick',{order_id,scanned_lot:l.lot_code});
      await post('pack',{order_id});
      await p.reload();
      await p.locator('[data-tab="outbound"]').click();
      const row=p.locator('#orders-tbody tr').filter({hasText:o.order_code});
      await row.locator('button[onclick^="handoverOrder"]').click();
      let count=0;
      p.on('request',req=>{if(req.method()==='POST'&&req.url().endsWith('/api/order/handover')) count++;});
      await p.locator('#handover-driver').fill('Tài xế thứ hai');
      for(const wrong of ['11','6']){
        await p.locator('#handover-weight').fill(wrong);
        await p.locator('#handover-next').click();
        assert.equal(await p.locator('#handover-sign-stage').isVisible(),false);
      }
      assert.equal(count,0);
      await p.locator('#handover-weight').fill('10');
      await p.locator('#handover-next').click();
      await p.locator('#handover-signature').fill('Chữ ký thứ hai');
      await post('handover',{order_id,driver_name:'Tài xế thứ nhất',signature:'Chữ ký gốc',actual_kg:10},remoteHeaders);
      const receiving=p.waitForResponse(r=>r.url().endsWith('/api/order/handover')&&r.request().method()==='POST');
      await p.locator('#handover-save').click();
      const rejected=await receiving;
      assert.equal(rejected.status(),409);
      assert.equal((await rejected.json()).code,'handover_order_state');
      await p.locator('#handover-error').filter({hasText:msg}).waitFor();
      assert.equal(await p.locator('#handover-sign-stage').isVisible(),false);
      assert.equal(await p.locator('#handover-driver').isDisabled(),true);
      assert.equal(await p.locator('#handover-signature').inputValue(),'');
      await p.locator('#handover-return').click();
      await row.locator('button[onclick^="confirmHandoverPrint"]').waitFor();
      assert.equal(count,1);
      const snapshot=await (await p.request.get(base+'/api/dashboard',{headers})).json();
      const saved=snapshot.orders.find(x=>x.id===order_id);
      assert.equal(saved.status,'handed_over');
      assert.equal(saved.driver_signature,'Chữ ký gốc');
      assert.equal(saved.handover_actual_kg,10);
      assert.deepEqual(exceptions,[]);
      await ctx.close();
    }
    console.log('Two sessions, wrong weights and stale handover: 5 locales × desktop/mobile; original signature retained');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

const {demoPassword}=require('./demo_login.js');
// Browser regression on a seeded isolated loopback app.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const port=Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port) && port>=1024 && port<=65535);
const base='http://127.0.0.1:'+port;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  try {
    for (const path of ['/','/mobile','/mobile/staff']) {
      const touch=path!=='/';
      const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1280,height:900},isMobile:touch,hasTouch:touch});
      const errors=[]; p.on('pageerror',error=>errors.push(error.message));
      const signIn=await p.request.post(base+'/api/login',{data:{username:'xuatkho',password:demoPassword}});
      assert.equal(signIn.status(),200);
      const headers={Authorization:'Bearer '+(await signIn.json()).token};
      const get=async()=> (await p.request.get(base+'/api/dashboard',{headers})).json();
      const created=await p.request.post(base+'/api/order/create',{headers,data:{customer_name:'Demo đo lấy hàng',sku_code:'SKU-BO-01',requested_weight_kg:1}});
      assert.equal(created.status(),200);
      const order=(await created.json()).order, line=order.assigned_lots[0];
      const readZone=async ()=> (await get()).bottlenecks.zones.find(z=>z.zone_id===line.zone_id);
      const before=await readZone();
      await p.goto(base+path);
      const staff=path.endsWith('/staff');
      await p.locator(staff?'#m-demo-pills [onclick*="layhang"]':'#demo-role-pills [onclick*="layhang"]').click();
      await p.locator(staff?'[data-mtab="picking"]':'[data-tab="outbound"]').click();
      if(staff) p.once('dialog',d=>d.accept(line.lot_code));
      const begun=p.waitForResponse(r=>r.url().endsWith('/api/order/pick/start')&&r.ok());
      const completed=p.waitForResponse(r=>r.url().endsWith('/api/order/pick')&&r.ok());
      const row=p.locator(staff?'#m-pick-list .suggestion-card':'#orders-tbody tr').filter({hasText:order.order_code});
      await row.locator(staff?'button[onclick*="mPick"]':'button[onclick*="openPickModal"]').click();
      const started=await (await begun).json(); assert.equal(started.line.lot_code,line.lot_code);
      if(!staff){
        await p.locator('#pick-scan-code').fill(line.lot_code);
        await p.locator('#pick-scan-form button').click();
      }
      const finish=await completed;
      assert.equal(finish.request().postDataJSON().pick_token,started.pick_token);
      assert.equal((await finish.json()).order.status,'picked');
      const after=await readZone();
      assert.equal(after.ops_sample_count,before.ops_sample_count+1);
      assert.ok(after.avg_pick_sec<30);
      assert.deepEqual(errors,[]);
      await p.close();
    }
    console.log('All 3 views start and finish a measured FEFO scan, preserving order state.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

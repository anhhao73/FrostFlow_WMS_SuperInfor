// Uses only a disposable FrostFlow instance. Writes test data to localhost.
const {chromium, devices, request}=require('playwright');
const assert=require('node:assert/strict');
const port=Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port)&&port>=1024&&port<=65535);
const base='http://127.0.0.1:'+port;
(async()=>{
 const api=await request.newContext({baseURL:base});
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 async function post(path,data,token){
  const res=await api.post('/api/'+path,{data,headers:token?{Authorization:'Bearer '+token}:{}});
  assert.equal(res.status(),200,path+' '+await res.text());
  return res.json();
 }
 const receiver=(await post('demo-login',{username:'nhanhang'})).token;
 try {
  for (const [device,path,staff,useQr,decimal] of [[null,'/',false,false,'0.5'],['iPhone 13','/',false,true,'0.5'],['Pixel 7','/mobile/staff',true,true,'0,5']]){
   const cfg=device?devices[device]:{viewport:{width:1440,height:900}};
   const {defaultBrowserType,...options}=cfg;
   const ctx=await browser.newContext({...options,serviceWorkers:'block'});
   const page=await ctx.newPage();
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   let writes=0;
   page.on('request',r=>{if(r.method()==='POST'&&r.url().endsWith('/api/asn/match')) writes++;});
   const newLot=async()=> (await post('asn/create',{supplier:'Scanner QA fixture',sku_code:'SKU-SUA-05',expected_weight_kg:0.5,expected_pallets:1,pallet_volume_m3:0.1,expiry_date:'2099-01-01'},receiver)).asn;
   const a=await newLot();
   const read=async(id=a.id)=>{
    const r=await api.get('/api/dashboard',{headers:{Authorization:'Bearer '+receiver}});
    assert.equal(r.status(),200);
    return (await r.json()).asns.find(row=>row.id===id);
   };
   await page.goto(base+path);
   assert.equal(new URL(page.url()).pathname,staff?'/mobile/staff':device?'/mobile':'/');
   await page.locator((staff?'#m-demo-pills':'#demo-role-pills')+' button[onclick*="nhanhang"]').click();
   await page.locator(staff?'[data-mtab="receive"]':'.nav-btn[data-tab="inbound"]').click();
   const form=page.locator(staff?'#m-match-form':'#match-form');
   const code=page.locator(staff?'#m-match-ref':'#match-ref');
   const kg=page.locator(staff?'#m-match-w':'#match-weight');
   const error=page.locator(staff?'#m-match-error':'#match-error');
   const submit=form.locator('button[type=submit]');
   const payload=useQr?a.qr_url:a.lot_code;
   assert.ok(payload);
   if (!process.env.BASELINE && !staff) {
    await kg.fill('42');
    await page.locator('#asn-tbody button[onclick*="' + a.lot_code + '"]').click();
    assert.equal(await code.inputValue(),a.lot_code);
    assert.equal(await kg.inputValue(),'');
    await code.clear();
   }
   await code.pressSequentially(payload);
   if(process.env.BASELINE){
    assert.equal(await kg.inputValue(),'600');
    const posted=page.waitForResponse(r=>r.request().method()==='POST'&&r.url().endsWith('/api/asn/match'));
    await code.press('Enter');
    const result=(await (await posted).json()).asn;
    assert.equal(result.received_weight_kg,600);
    assert.equal(result.status,'discrepancy_wait_qc');
    console.log(device??'desktop',path,'reproduced auto-submit 600 kg');
    await ctx.close();
    continue;
   }
   assert.equal(await kg.inputValue(),'');
   await code.press('Enter'); await code.press('Enter');
   assert.equal(await code.inputValue(),payload);
   assert.equal((await read()).status,'pending_receive');
   assert.equal(writes,0);
   await submit.click();
   await error.filter({hasText:/lớn hơn 0/}).waitFor();
   assert.equal(writes,0);
   assert.equal(await kg.evaluate(el=>el===document.activeElement),true);
   await kg.fill(decimal);
   await code.press('Enter');
   assert.equal((await read()).status,'pending_receive');
   assert.equal(writes,0);
   const posted=page.waitForResponse(r=>r.request().method()==='POST'&&r.url().endsWith('/api/asn/match'));
   await submit.click();
   assert.equal((await posted).status(),200);
   const saved=await read();
   assert.equal(saved.status,'matched_wait_qc');
   assert.equal(saved.received_weight_kg,0.5);
   assert.equal(writes,1);
   await kg.evaluate(el => { if (el.value !== '') throw Error('received weight remained populated'); });
   await page.reload();
   assert.equal((await read()).received_weight_kg,0.5);
   if (staff) {
    await page.locator('[data-mtab="receive"]').click();
    const next=await newLot();
    const toggle=page.locator('#m-offline-toggle');
    await toggle.click();
    await code.pressSequentially(next.lot_code);
    await kg.fill(decimal);
    await code.press('Enter');
    const queue=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('frostflow_offline_queue') || '[]'));
    assert.equal((await queue()).length,0);
    await submit.click();
    assert.deepEqual(await queue(),[{asn_ref:next.lot_code,actual_sku:'',actual_weight:0.5}]);
    assert.equal((await read(next.id)).status,'pending_receive');
    const sync=page.waitForResponse(r=>r.request().method()==='POST'&&r.url().endsWith('/api/asn/match'));
    await toggle.click();
    assert.equal((await sync).status(),200);
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('frostflow_offline_queue') || '[]').length===0);
    assert.equal((await read(next.id)).received_weight_kg,0.5);
    assert.equal(writes,2);
    console.log('staff offline: scan did not queue; explicit confirmation queued once and synced once');
   }
   assert.deepEqual(errors,[]);
   console.log(device??'desktop',path,'scan Enter did not submit; explicit confirmation stored 0.5 kg');
   await ctx.close();
  }
 } finally {await browser.close();await api.dispose();}
})().catch(e=>{console.error(e);process.exitCode=1;});

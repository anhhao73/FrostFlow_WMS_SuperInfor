const assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const port=Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port)&&port>1023&&port<65536);
const base='http://127.0.0.1:'+port;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
  for(const mobile of [false,true]){
   const {defaultBrowserType,...device}=devices['Pixel 7'];
   const p=await browser.newPage(mobile?device:{viewport:{width:1360,height:900}});
   const post=async (ep,body,h={},expect=200)=>{
    const r=await p.request.post(base+'/api/'+ep,{headers:h,data:body});
    assert.equal(r.status(),expect,await r.text());return r.json();
   };
   const login=async username=>({Authorization:'Bearer '+(await post('demo-login',{username})).token});
   const m=await login('quanly'), out=await login('xuatkho');
   const sku=mobile?'SKU-SUA-05':'SKU-BO-01';
   const lot=mobile?'L09':'L04', held=mobile?2150:1100, total=mobile?2150:2350;
   await p.goto(base+(mobile?'/mobile':'/'));
   const loading=p.waitForResponse(r=>r.ok()&&r.url().endsWith('/api/dashboard'));
   await p.locator('#demo-role-pills button[onclick*="xuatkho"]').click();await loading;
   await p.locator('[data-tab="outbound"]').click();
   const option=p.locator(`#ord-sku option[value="${sku}"]`);
   await option.filter({hasText:`Khả dụng: ${total} kg`}).waitFor({state:'attached'});
   const skuSelect=p.locator('#ord-sku');
   const selectedSku=mobile?'SKU-TAO-08':'SKU-SUA-05';
   await skuSelect.selectOption(selectedSku);
   const changed=await post('lot/allocation',{lot_id:lot,disabled:true},m);
   assert.equal(changed.lot.weight_kg,held);
   await option.filter({hasText:`Khả dụng: ${total-held} kg`}).waitFor({state:'attached'});
   assert.equal(await skuSelect.inputValue(),selectedSku,'Refresh must keep the chosen SKU');
   const reject=await post('order/create',{customer_name:'QA',sku_code:sku,requested_weight_kg:total-held+1},out,400);
   assert.match(reject.message,/Không đủ tồn kho khả dụng FEFO/);
   await post('lot/allocation',{lot_id:lot,disabled:false},m);
   await option.filter({hasText:`Khả dụng: ${total} kg`}).waitFor({state:'attached'});
   await post('sku/toggle',{sku_code:selectedSku},m);
   await skuSelect.locator(`option[value="${selectedSku}"]`).waitFor({state:'detached'});
   assert.equal(await skuSelect.inputValue(),'','An inactive SKU must not silently become a different SKU');
   assert.equal(await skuSelect.evaluate(el=>el.validity.valueMissing),true);
   await post('sku/toggle',{sku_code:selectedSku},m);
   await skuSelect.locator(`option[value="${selectedSku}"]`).waitFor({state:'attached'});
   assert.equal(await skuSelect.inputValue(),'','User must explicitly choose a SKU after losing the selection');
   console.log(mobile?'Pixel 7':'Desktop',sku,total,'→',total-held,'→',total,'kg; physical unchanged');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

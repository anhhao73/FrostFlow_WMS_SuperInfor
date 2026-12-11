const assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const port=Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port)&&port>1023&&port<65536);
const base='http://127.0.0.1:'+port;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
  for (const mobile of [false,true]) {
   const {defaultBrowserType,...device}=devices['iPhone 13'];
   const p=await browser.newPage(mobile?device:{viewport:{width:1360,height:900}});
   if(mobile)await p.addInitScript(()=>localStorage.setItem('frostflow-language','ko'));
   let pageErrors=[];p.on('pageerror',e=>pageErrors.push(e.message));
   const enter=async username=>{
    const dash=p.waitForResponse(r=>r.ok()&&r.url().endsWith('/api/dashboard'));
    await p.locator(`#demo-role-pills button[onclick*="${username}"]`).click();return(await dash).json();
   };
   await p.goto(base+(mobile?'/mobile':'/'));
   const dashboard=await enter('quanly');
   const sample=dashboard.inventory.find(row=>row.id==='L04');
   await p.locator('[data-tab="inventory"]').click();
   const row=p.locator('#inventory-tbody tr').filter({hasText:sample.lot_code});
   const edit=row.locator('button[onclick^="openLotMaster"]');
   await edit.click();
   const supplier=p.locator('#lot-master-supplier');
   const form=p.locator('#lot-master-form');
   const error=p.locator('#lot-master-error');
   const send=(endpoint,status)=>p.waitForResponse(r=>r.url().endsWith(endpoint)&&r.status()===status);
   await supplier.fill('');
   const invalid=send('/api/lot/update',400);await form.locator('button[type="submit"]').click();await invalid;
   assert.match(await error.innerText(),mobile?/공급업체를 비워/:/Nhà cung cấp không được để trống/);
   assert.equal(await form.isVisible(),true);
   await supplier.fill(mobile?'QA mobile Warehouse':'QA desktop Warehouse');
   const saved=send('/api/lot/update',200);await form.locator('button[type="submit"]').click();
   const {lot}=await (await saved).json();
   assert.equal(lot.weight_kg,sample.weight_kg);
   assert.match(lot.supplier,/QA (mobile|desktop) Warehouse/);
   await form.waitFor({state:'hidden'});
   await edit.click();
   const set=p.locator('#lot-master-allocation');
   p.once('dialog',d=>d.accept());
   const off=send('/api/lot/allocation',200);
   await set.click();
   const disabled=(await (await off).json()).lot;
   assert.equal(disabled.allocation_disabled,true);
   assert.equal(disabled.weight_kg,sample.weight_kg);
   await row.filter({hasText:mobile?/할당 중지됨/:/Đang ngừng cấp phát/}).waitFor();
   assert.ok((await row.innerText()).includes(String(sample.weight_kg)+' kg'));
   await edit.click();
   p.once('dialog',d=>d.accept());
   const on=send('/api/lot/allocation',200);
   await set.click();
   assert.equal((await (await on).json()).lot.allocation_disabled,false);
   await form.waitFor({state:'hidden'});
   await p.locator('#logout-btn').click();
   await enter('nhanhang');
   await p.locator('[data-tab="inventory"]').click();
   await row.waitFor();
   assert.equal(await edit.count(),0);
   assert.deepEqual(pageErrors,[]);
   console.log(mobile?'iPhone13 KO':'Desktop VI','lot edit validation, stock unchanged, disable/enable, receiver readonly');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

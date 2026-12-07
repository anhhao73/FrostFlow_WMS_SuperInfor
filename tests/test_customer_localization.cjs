/* FROSTFLOW_TEST_PORT=8389 node tests/test_customer_localization.cjs
   Browser regression; creates one test order only on a seeded loopback app. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const port=Number(process.env.FROSTFLOW_TEST_PORT);
if (!Number.isInteger(port)||port<1024||port>65535) throw new Error('Set isolated FROSTFLOW_TEST_PORT');
const base='http://127.0.0.1:'+port;
const original='Nhà hàng Hải Sản Biển Đông';
const names={vi:original,en:'Biển Đông seafood restaurant',ko:'Biển Đông 해산물 식당',ja:'Biển Đông 海鮮料理店','zh-Hans':'Biển Đông 海鲜餐厅'};
(async()=>{
 const opts=process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']} : {};
 const browser=await chromium.launch(opts);
 try {
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await p.goto(base+'/mobile');
  await p.locator('#demo-role-pills [onclick*="xuatkho"]').click();
  await p.locator('#orders-tbody tr').first().waitFor({state:'attached'});
  const token=await p.evaluate(()=>localStorage.getItem('frostflow_token'));
  const response=await p.request.post(base+'/api/order/create',{headers:{Authorization:'Bearer '+token},data:{
   customer_name:original,customer_contact:'qa-only@example.test',sku_code:'SKU-BO-01',requested_weight_kg:10,
  }});
  assert.equal(response.status(),200,await response.text());
  for (const [locale,name] of Object.entries(names)) {
   if (await p.locator('html').getAttribute('lang')!==locale)
    await Promise.all([p.waitForEvent('load'),p.locator('[data-language-picker]').selectOption(locale)]);
   await p.locator('#orders-tbody tr').first().waitFor({state:'attached'});
   await p.locator('[data-tab="outbound"]').click();
   const seed=p.locator('#orders-tbody tr').filter({hasText:'biendong@example.vn'}).first();
   const test=p.locator('#orders-tbody tr').filter({hasText:'qa-only@example.test'}).first();
   assert.ok((await seed.innerText()).includes(name), locale);
   assert.ok((await seed.innerText()).includes(original), locale);
   assert.ok((await test.innerText()).includes(original), locale);
   if(locale!=='vi') assert.ok(!(await test.innerText()).includes(name), locale);
  }
  console.log('Customer aliases: five locales; original names, emails, and user-created order are unchanged');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

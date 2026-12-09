const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const port=Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port)&&port>=1024&&port<=65535);
const base='http://127.0.0.1:'+port;
const completed=(p,q)=>p.waitForResponse(r=>r.url().includes('/api/inventory/search')&&new URL(r.url()).searchParams.get('q')?.trim()===q&&r.ok());
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
   for(const path of ['/','/mobile']){
     const mobile=path==='/mobile';
     const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:900},isMobile:mobile,hasTouch:mobile});
     await p.goto(base+path);
     await p.locator('#demo-role-pills [onclick*="quanly"]').click();
     const rows=p.locator('#inventory-tbody tr');
     await rows.locator('td:nth-child(2) strong').first().waitFor({state:'attached'});
     await p.locator('[data-tab="inventory"]').click();
     const identities=await rows.locator('td:nth-child(2) strong').allTextContents();
     const first=identities.find(s=>/^LOT-\d{4}-01$/.test(s));
     const second=identities.find(s=>/^LOT-\d{4}-04$/.test(s));
     assert.ok(first&&second);
     const search=p.locator('#inv-search'), zone=p.locator('#inv-zone-filter');
     const result=()=>rows.locator('td:nth-child(2) strong').allTextContents();
     const check=async(q,wanted)=>{
       const response=completed(p,q.trim());
       await search.fill(q);
       const body=await (await response).json();
       assert.ok(body.rows.some(x=>x.lot_code===wanted));
       await p.waitForTimeout(50);
       return result();
     };
     const spaces=await check(' '+first.toLowerCase()+' ',first);
     if(process.env.INVENTORY_BASELINE==='1') assert.deepEqual(spaces,[]);
     else assert.deepEqual(spaces,[first]);

     let unblock,started;
     const begun=new Promise(r=>{started=r;});
     const release=new Promise(r=>{unblock=r;});
     let holdNext=true;
     await p.route('**/api/inventory/search?*',async route=>{
       const q=new URL(route.request().url()).searchParams.get('q');
       if(q===second&&holdNext){
         holdNext=false;
         const response=await route.fetch();
         started();
         await release;
         await route.fulfill({response});
       } else await route.continue();
     });
     await search.fill(second);
     await begun;
     assert.deepEqual(await check(first,first),[first]);
     const stale=completed(p,second);
     unblock();
     await stale;
     await p.waitForTimeout(50);
     if(process.env.INVENTORY_BASELINE==='1') assert.deepEqual(await result(),[]);
     else assert.deepEqual(await result(),[first]);
     await zone.selectOption('C');
     assert.deepEqual(await result(),[]);
     await zone.selectOption('A');
     assert.deepEqual(await result(),[first]);
     assert.match(await rows.first().innerText(),/A1-T1-01/);
     assert.match(await rows.first().innerText(),/1250 kg/);
     await p.close();
   }
   console.log(process.env.INVENTORY_BASELINE==='1'?'Reproduced: whitespace and superseded search response hide existing inventory on both views.':'Both views trim pasted codes and ignore late results; correct bin, kg, and zone filter retained.');
 } finally{await b.close();}
})().catch(e=>{console.error(String(e));process.exitCode=1});

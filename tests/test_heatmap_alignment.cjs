const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const port=Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port)&&port>=1024&&port<=65535);
const base='http://127.0.0.1:'+port;
const same=(a,b,label)=>assert.ok(Math.abs(a-b)<=1,label+': '+a+' vs '+b);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
   const page=await browser.newPage({viewport:{width:1280,height:900}});
   await page.goto(base);
   await page.locator('#demo-role-pills [onclick*="quanly"]').click();
   await page.locator('#heatmap-zones .zone-card').nth(2).waitFor({state:'attached'});
   const geometry=()=>page.locator('#heatmap-zones').evaluate(el=>{
     const rect=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.bottom];};
     return [...el.querySelectorAll(':scope > .zone-card')].map(zone=>({
       card:rect(zone),head:rect(zone.querySelector('.zone-head')),
       aisles:[...zone.querySelectorAll('.aisle-col')].map(a=>rect(a)),
       tiles:[...zone.querySelectorAll('.rack-cell')].map(a=>rect(a)),
     }));
   });
   if(process.env.HEAT_ALIGNMENT_BASELINE==='1'){
     let largest=0;
     for(const width of [1100,1160,1280,1440]){
       await page.setViewportSize({width,height:900});
       const [a,c]=await geometry();const gap=Math.abs(a.tiles[0][1]-c.tiles[0][1]);
       largest=Math.max(largest,gap);console.log(width,'first row Y difference',gap);
     }
     assert.ok(largest>5,'expected reproduced offset');
     return;
   }
   for(const lang of ['vi','en','ko','ja','zh-Hans']){
     await page.evaluate(lang=>localStorage.setItem('frostflow-language',lang),lang);
     await page.reload();
     await page.locator('#heatmap-zones .zone-card').nth(2).waitFor({state:'attached'});
     for(const width of [1100,1160,1280,1440]){
       await page.setViewportSize({width,height:900});
       await page.evaluate(()=>document.fonts.ready);
       const [a,c,b]=await geometry();
       assert.ok(a.card[0]<c.card[0]);
       same(a.card[1],c.card[1],lang+' '+width+' card top');
       same(a.card[2],c.card[2],lang+' '+width+' card bottom');
       a.aisles.forEach((row,i)=>same(row[1],c.aisles[i][1],lang+' '+width+' aisle '+i));
       a.tiles.forEach((row,i)=>same(row[1],c.tiles[i][1],lang+' '+width+' bin '+i));
       assert.ok(b.card[1]>c.card[2],'zone B still below A/C');
     }
   }
   const filter=page.locator('#hm-zone-filter');
   await filter.selectOption('A');
   assert.equal((await geometry()).length,1);
   await filter.selectOption('');
   await page.setViewportSize({width:390,height:844});
   await page.goto(base+'/mobile');
   await page.locator('#heatmap-zones .zone-card').nth(2).waitFor({state:'attached'});
   const [a,c,b]=await geometry();
   same(a.card[0],c.card[0],'mobile single column');
   assert.ok(c.card[1]>a.card[2]&&b.card[1]>c.card[2]);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
   console.log('A/C aligned through all aisle and bin rows in 5 languages × 4 desktop widths; B, filters and mobile stack preserved.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

const assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const base='http://127.0.0.1:'+process.env.FROSTFLOW_TEST_PORT;
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  try {
    for(const [path,role] of [['/desktop','quanly'],['/mobile','quanly'],['/mobile','cathang']]){
      const {defaultBrowserType,...mobile}=devices['Pixel 7'];
      const ctx=await b.newContext({...(path==='/mobile'?mobile:{viewport:{width:1360,height:900}}),serviceWorkers:'block'});
      try{
        const p=await ctx.newPage();
        p.setDefaultTimeout(10000);
        await p.goto(base+path);
        await p.locator('#demo-role-pills button[onclick*="'+role+'"]').click();
        await p.locator('#asn-tbody tr').first().waitFor({state:'attached'});
        await p.locator('[data-tab="inbound"]').click();
        const f=p.locator('#weights-form');
        if(role==='cathang'){
          assert.equal(await f.isVisible(),false);
          console.log(path,role,'cannot edit weights');
          continue;
        }
        const selectors=['#w-bal','#w-door','#w-lvl','#w-grp'];
        const read=()=>Promise.all(selectors.map(id=>f.locator(id).inputValue()));
        const original=await read();
        const next=original[0]==='60'?['40','25','20','15']:['60','20','10','10'];
        for(const [i,v] of ['60','20','10','9'].entries()) await f.locator(selectors[i]).fill(v);
        const poll=p.waitForResponse(r=>r.url().includes('/api/dashboard?bg=1')&&r.ok());
        await poll;
        await p.waitForTimeout(200);
        assert.deepEqual(await read(),['60','20','10','9'],'refresh must preserve an unfinished change');
        let posts=0;
        p.on('request',r=>{if(r.url().endsWith('/api/mis/weights')&&r.method()==='POST')posts++;});
        await f.locator('button[type="submit"]').click();
        await f.getByText('Tổng 4 trọng số phải bằng 100% (FR-IN-10).',{exact:true}).waitFor();
        assert.equal(posts,0);
        for(const [i,v] of next.entries()) await f.locator(selectors[i]).fill(v);
        const saved=p.waitForResponse(r=>r.url().endsWith('/api/mis/weights')&&r.ok());
        await f.locator('button[type="submit"]').click();
        assert.deepEqual(Object.values((await (await saved).json()).weights),next.map(Number));
        await p.reload();
        await p.locator('#asn-tbody tr').first().waitFor({state:'attached'});
        await p.locator('[data-tab="inbound"]').click();
        assert.deepEqual(await read(),next);
        console.log(path,role,'draft survived polling, 99 blocked, 100 saved and persisted across refresh');
      } finally { await ctx.close(); }
    }
  } finally { await b.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});

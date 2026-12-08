// Run against an isolated seeded loopback app only.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const port = Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port) && port > 1023 && port <= 65535);
const base = 'http://127.0.0.1:' + port;
const locales = {
  vi:'Đang xuất tệp', en:'Exporting', ko:'파일을 내보내는 중', ja:'ファイルを出力中', 'zh-Hans':'正在导出'
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try {
  for(const mobile of [false,true]) for(const [locale,toast] of Object.entries(locales)){
   const ctx=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:900},isMobile:mobile,hasTouch:mobile});
   await ctx.addInitScript(lang=>localStorage.setItem('frostflow-language',lang),locale);
   const p=await ctx.newPage();
   await p.goto(base+(mobile?'/mobile':'/'));
   await p.locator('#demo-role-pills button[onclick="quickLogin(\'quanly\')"]').click();
   await p.waitForFunction(() => document.querySelector('#user-display').textContent.includes('Trần Quản Lý Kho'));
   await p.locator('[data-tab="reports"]').click();
   const response=ctx.waitForEvent('response',{predicate:r=>new URL(r.url()).pathname==='/api/export'});
   await p.locator('button[onclick="downloadReport(\'inventory\',\'xlsx\')"]').click();
   const r=await response;
   assert.ok(r.ok(), String(r.status()));
   assert.equal(new URL(r.url()).searchParams.get('lang'),locale);
   assert.match(r.headers()['content-disposition'],/frostflow_inventory\.xlsx/);
   assert.match(await p.locator('#toast').innerText(),new RegExp(toast));
   await ctx.close();
  }
  console.log('Real inventory XLSX download requests honor five locales on desktop and mobile.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

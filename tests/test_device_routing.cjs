const assert = require('node:assert/strict');
const {chromium,devices}=require('playwright');
const port=Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port)&&port>=1024&&port<=65535);
const base='http://127.0.0.1:'+port;
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  try {
    const desktop=await b.newPage({viewport:{width:1440,height:900},hasTouch:true});
    await desktop.goto(base);
    assert.equal(new URL(desktop.url()).pathname,'/');
    await desktop.locator('#demo-role-pills [onclick*="admin"]').click();
    await desktop.locator('#main-app').waitFor();
    await desktop.locator('[data-tab="inventory"]').click();
    const session=await desktop.evaluate(()=>localStorage.getItem('frostflow_token'));
    assert.ok(session);
    const dir=()=>desktop.locator('#main-app').evaluate(el=>getComputedStyle(el).flexDirection);
    assert.equal(await dir(),'row');
    if(process.env.DEVICE_LAYOUT_BASELINE==='1') {
      const opened=desktop.waitForEvent('popup');
      await desktop.locator('.topbar-mobile').click();
      const mobile=await opened;
      await mobile.locator('#main-app').waitFor();
      assert.equal(new URL(mobile.url()).pathname,'/mobile');
      assert.equal(await mobile.locator('#main-app').evaluate(el=>getComputedStyle(el).flexDirection),'row');
      const phone=await b.newPage(devices['iPhone 13']);
      await phone.goto(base);
      assert.equal(new URL(phone.url()).pathname,'/');
      console.log('Baseline: mobile button opens a new tab in desktop layout; phone link never routes to /mobile.');
      return;
    }
    const switcher=desktop.locator('.topbar-mobile');
    await Promise.all([desktop.waitForURL('**/mobile'),switcher.click()]);
    await desktop.locator('#main-app').waitFor();
    assert.equal(await dir(),'column');
    assert.equal(desktop.context().pages().length,1);
    assert.ok(await desktop.locator('#main-app').evaluate(el=>el.getBoundingClientRect().width<=760));
    assert.equal(await switcher.getAttribute('aria-label'),'Mở giao diện máy tính');
    assert.equal(await desktop.evaluate(()=>localStorage.getItem('frostflow_token')),session);
    await desktop.locator('[data-tab="inventory"]').click();
    await desktop.locator('#tab-inventory').waitFor();
    await Promise.all([desktop.waitForURL('**/desktop'),switcher.click()]);
    await desktop.locator('#main-app').waitFor();
    assert.equal(await dir(),'row');
    assert.equal(await desktop.evaluate(()=>localStorage.getItem('frostflow_token')),session);

    for(const device of [devices['iPhone 13'],devices['Pixel 7'],{
      viewport:{width:820,height:1180},hasTouch:true,isMobile:true,
      userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
    }]) {
      assert.ok(device);
      const phone=await b.newPage(device);
      await phone.goto(base+'/?example=1#demo');
      await phone.waitForURL('**/mobile?example=1#demo');
      assert.equal(await phone.locator('body').getAttribute('data-layout'),'mobile');
      assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
      await phone.goto(base+'/desktop');
      assert.equal(new URL(phone.url()).pathname,'/desktop');
      assert.equal(await phone.locator('body').getAttribute('data-layout'),'desktop');
      await phone.goto(base+'/mobile/staff');
      assert.equal(new URL(phone.url()).pathname,'/mobile/staff');
      await phone.locator('#m-login-form').waitFor();
      await phone.close();
    }
    console.log('Single-tab desktop/mobile toggle preserves login; iPhone, Android and iPad route automatically; explicit links stay put.');
  } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

// Isolated demo server with FROSTFLOW_PUBLIC_DEMO_LOGIN=1 and a test password.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const port = Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port) && port >= 1024 && port <= 65535);
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  try {
    for (const path of ['/','/mobile','/mobile/staff']) {
      const page=await browser.newPage({viewport:{width:path==='/'?1300:390,height:844}});
      const staff=path.endsWith('/staff');
      await page.goto('http://127.0.0.1:'+port+path);
      const pass=page.locator(staff?'#m-pass':'#login-pass');
      assert.equal(await pass.inputValue(),'');
      assert.doesNotMatch(await page.locator('body').innerText(),/123456|Mật khẩu demo:/);
      const response=page.waitForResponse(r=>r.url().endsWith('/api/demo-login')&&r.ok());
      await page.locator(staff?'#m-demo-pills button[onclick*="admin"]':'#demo-role-pills button[onclick*="admin"]').click();
      const result=await response;
      assert.deepEqual(result.request().postDataJSON(),{username:'admin'});
      assert.equal((await result.json()).user.role,'admin');
      await page.locator(staff?'#m-app':'#main-app').waitFor();
      assert.equal(await pass.inputValue(),'');
      await page.close();
    }
    console.log('3 views: no shown or prefilled demo password, admin one-click sends username only.');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});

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
      const user=staff?'#m-user':'#login-user';
      const submit=staff?'#m-login-form button[type=submit]':'#login-form button[type=submit]';
      const roleButton=staff?'#m-demo-pills button[onclick*="admin"]':'#demo-role-pills button[onclick*="admin"]';
      await page.locator(roleButton).waitFor();
      const passSelector=staff?'#m-pass':'#login-pass';
      const pass=page.locator(passSelector);
      assert.equal(await pass.inputValue(),'');
      assert.equal(await pass.getAttribute('placeholder'),'••••••••');
      assert.doesNotMatch(await page.locator('body').innerText(),/123456|Mật khẩu demo:/);
      const response=page.waitForResponse(r=>r.url().endsWith('/api/demo-login')&&r.ok());
      await page.locator(staff?'#m-demo-pills button[onclick*="admin"]':'#demo-role-pills button[onclick*="admin"]').click();
      const result=await response;
      assert.deepEqual(result.request().postDataJSON(),{username:'admin'});
      assert.equal((await result.json()).user.role,'admin');
      await page.locator(staff?'#m-app':'#main-app').waitFor();
      assert.equal(await pass.inputValue(),'');
      await page.close();

      const formPage=await browser.newPage({viewport:{width:path==='/'?1300:390,height:844}});
      await formPage.goto('http://127.0.0.1:'+port+path);
      const formUser=formPage.locator(user);
      const formPass=formPage.locator(passSelector);
      const formSubmit=formPage.locator(submit);
      await formPage.locator(roleButton).waitFor();
      await formUser.fill('not-a-demo-account');
      assert.equal(await formPass.getAttribute('required'),'');
      assert.equal(await formPass.getAttribute('placeholder'),null);
      await formUser.fill('quanly');
      assert.equal(await formPass.getAttribute('required'),null);
      assert.equal(await formPass.inputValue(),'');
      assert.equal(await formPass.getAttribute('placeholder'),'••••••••');
      await formPass.fill('wrong-isolated-test-password');
      const rejected=formPage.waitForResponse(r=>r.url().endsWith('/api/login')&&!r.ok());
      await formSubmit.click();
      await rejected;
      await formPass.fill('');
      const formResult=formPage.waitForResponse(r=>r.url().endsWith('/api/demo-login')&&r.ok());
      await formSubmit.click();
      assert.deepEqual((await formResult).request().postDataJSON(),{username:'quanly'});
      const theme=formPage.locator(staff?'#m-theme-toggle':'#theme-toggle');
      await theme.waitFor();
      assert.match(await theme.textContent(),/Tối$/);
      assert.doesNotMatch(await theme.textContent(),/Nền/);
      await theme.click();
      assert.match(await theme.textContent(),/Sáng$/);
      assert.doesNotMatch(await theme.textContent(),/Nền/);
      const config=await (await formPage.request.get('http://127.0.0.1:'+port+'/api/demo-accounts')).json();
      assert.equal(config.accounts.length,11);
      for (const account of config.accounts) {
        await formPage.evaluate(()=>localStorage.removeItem('frostflow_token'));
        await formPage.reload();
        await formPage.locator(roleButton).waitFor();
        await formUser.fill(account.username);
        assert.equal(await formPass.getAttribute('placeholder'),'••••••••');
        assert.equal(await formPass.inputValue(),'');
        const signed=formPage.waitForResponse(r=>r.url().endsWith('/api/demo-login')&&r.ok());
        await formSubmit.click();
        const response=await signed;
        assert.deepEqual(response.request().postDataJSON(),{username:account.username});
        assert.equal((await response.json()).user.role,account.role);
        await formPage.locator(staff?'#m-app':'#main-app').waitFor();
      }
      await formPage.close();

      const privatePage=await browser.newPage();
      await privatePage.route('**/api/demo-accounts',async route=>{
        const original=await route.fetch();
        const data=await original.json();
        await route.fulfill({response:original,json:{...data,one_click_enabled:false}});
      });
      await privatePage.goto('http://127.0.0.1:'+port+path);
      await privatePage.locator(roleButton).waitFor();
      await privatePage.locator(user).fill('admin');
      assert.equal(await privatePage.locator(passSelector).getAttribute('required'),'');
      assert.equal(await privatePage.locator(passSelector).getAttribute('placeholder'),null);
      await privatePage.close();
    }
    console.log('3 views × 11 roles: visible demo mask, sign-in sends only username; manual/off and Sáng/Tối pass.');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});

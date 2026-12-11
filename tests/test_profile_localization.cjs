const {demoPassword}=require('./demo_login.js');
// Run against an isolated demo on loopback, never against the public host.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const port = Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port) && port > 1023 && port <= 65535);
const base = 'http://127.0.0.1:' + port;
const cases = {
  ko: ['활성', '권한 미리보기', '품질 검사', '비밀번호', '일치하지 않습니다'],
  'zh-Hans': ['启用', '权限预览', '质检', '密码', '不匹配'],
  en: ['Active', 'Permissions preview', 'QC', 'password', 'does not match'],
  ja: ['有効', '権限のプレビュー', '品質検査', 'パスワード', '一致しません'],
  vi: ['hoạt động', 'Quyền dự kiến', 'Kiểm tra QC', 'mật khẩu', 'không khớp'],
};

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH, args:['--no-sandbox']});
  const newPage = async (lang, mobile, account) => {
    const ctx = await browser.newContext({viewport:mobile ? {width:390,height:844}:{width:1300,height:900}, isMobile:mobile, hasTouch:mobile});
    await ctx.addInitScript(lang => localStorage.setItem('frostflow-language',lang),lang);
    const p = await ctx.newPage();
    if (account === 'quanly' && !mobile && lang === 'ko') {
      // A realistic slow first dashboard, while the profile API returns promptly.
      await p.route(url => url.pathname === '/api/dashboard' && !url.search,
        async route => {
          const response = await route.fetch();
          await new Promise(resolve => setTimeout(resolve, 650));
          await route.fulfill({response}).catch(error => {
            if (!/closed|already handled/.test(error.message)) throw error;
          });
        }, {times:1});
    }
    await p.goto(base + (mobile ? '/mobile' : '/'));
    await p.locator(`#demo-role-pills button[onclick="quickLogin('${account}')"]`).click();
    const profileResponse = p.waitForResponse(r => r.url().endsWith('/api/profile') && r.ok());
    await p.locator('#profile-btn').click();
    return {ctx,p,profile:await (await profileResponse).json()};
  };
  try {
    for (const mobile of [false,true]) {
      for (const [lang,[active,preview,qc,pw,mismatch]] of Object.entries(cases)) {
        const {ctx,p,profile} = await newPage(lang,mobile,'quanly');
        await p.locator('#profile-drawer').waitFor();
        assert.equal(await p.locator('#dp-username').textContent(),profile.username);
        assert.equal(await p.locator('#dp-fullname').textContent(),profile.full_name);
        assert.equal(await p.locator('#dp-email').textContent(),profile.email);
        if (process.env.BASELINE) {
          assert.match(await p.locator('#dp-status').innerText(),/Hoạt động/);
          await p.locator('[data-dtab="rbac"]').click();
          const values = await p.locator('#rbac-role-select option').evaluateAll(opts=>opts.map(o=>o.value));
          assert.ok(values.includes('inbound') && values.includes('warehouse') && !values.includes('qc'));
          console.log('Baseline confirms Vietnamese status in Korean profile and invalid legacy role options');
          return;
        }
        assert.match(await p.locator('#dp-status').innerText(),new RegExp(active));
        await p.locator('[data-dtab="rbac"]').click();
        const selector = p.locator('#rbac-role-select');
        const keys = await selector.locator('option').evaluateAll(opts=>opts.map(o=>o.value).filter(Boolean));
        assert.deepEqual(keys.sort(),['accountant','auditor','director','manager','outbound','packer','picker','putaway','qc','receiver']);
        assert.equal(await p.locator('#rbac-user-select option[value="U01"]').count(),0);
        await selector.selectOption('qc');
        const previewText = await p.locator('#rbac-perm-preview').innerText();
        assert.ok(previewText.includes(preview) && previewText.includes(qc),previewText);
        assert.ok(await p.locator('#assign-role-form').evaluate(el=>el.scrollWidth<=el.clientWidth+1),lang+' role form overflow');
        await p.locator('[data-dtab="edit"]').click();
        const edit = p.locator('#change-pw-form');
        assert.ok((await edit.innerText()).toLowerCase().includes(pw.toLowerCase()));
        let requests=0;
        p.on('request', r => {if(r.method()==='POST' && r.url().endsWith('/api/profile/change-password')) requests++;});
        await p.locator('#old-pw').fill('demo-old');
        await p.locator('#new-pw').fill('demo-new');
        await p.locator('#confirm-pw').fill('other-value');
        await edit.locator('button').click();
        assert.match(await p.locator('#toast').innerText(),new RegExp(mismatch));
        assert.equal(requests,0);
        await ctx.close();
        const staff = await newPage(lang,mobile,'qc');
        await staff.p.locator('[data-dtab="perms"]').click();
        const perms = staff.p.locator('#dp-perms-list li');
        assert.equal(await perms.count(),staff.profile.permissions.length);
        assert.match(await perms.first().innerText(),new RegExp(qc));
        assert.equal(await staff.p.locator('#drawer-tab-rbac').isVisible(),false);
        await staff.ctx.close();
      }
    }
    const admin = await newPage('en',false,'admin');
    await admin.p.locator('[data-dtab="rbac"]').click();
    assert.equal(await admin.p.locator('#rbac-role-select option[value="admin"]').count(),1);
    assert.equal(await admin.p.locator('#rbac-user-select option[value="U01"]').count(),1);
    await admin.p.locator('#rbac-user-select').selectOption('U03');
    await admin.p.locator('#rbac-role-select').selectOption('qc');
    const changed = admin.p.waitForResponse(r => r.url().endsWith('/api/admin/assign-role') && r.ok());
    await admin.p.locator('#assign-role-form button').click();
    await changed;
    assert.match(await admin.p.locator('#toast').innerText(), /Account role updated/);
    const sessions = await Promise.all([1,2].map(async () => {
      const result = await admin.p.request.post(base + '/api/login', {data:{username:'nhanhang',password:demoPassword}});
      assert.ok(result.ok());
      const data = await result.json();
      assert.equal(data.user.role,'qc');
      return {Authorization:'Bearer '+data.token};
    }));
    await admin.p.locator('#profile-drawer button[onclick="closeProfile()"]').click();
    await admin.p.locator('[data-tab="reports"]').click();
    await admin.p.locator('[data-sub="rep-sub-admin"]').click();
    const account = admin.p.locator('#users-tbody tr').filter({hasText:'nhanhang'});
    await account.getByRole('button',{name:'Lock and sign out'}).click();
    await account.getByRole('button',{name:'Unlock',exact:true}).waitFor();
    assert.match(await admin.p.locator('#toast').innerText(), /sessions revoked/);
    for(const headers of sessions) assert.equal((await admin.p.request.get(base + '/api/profile',{headers})).status(),401);
    await account.getByRole('button',{name:'Unlock',exact:true}).click();
    await account.getByRole('button',{name:'Lock and sign out'}).waitFor();
    assert.match(await admin.p.locator('#toast').innerText(), /Account unlocked/);
    for(const headers of sessions) assert.equal((await admin.p.request.get(base + '/api/profile',{headers})).status(),401);
    await admin.ctx.close();
    console.log('Profile, RBAC roles/preview, password mismatch and QC permissions: 5 locales × desktop/mobile; admin changed a demo role and verified lock/unlock revokes both existing sessions');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});

// Run against an isolated seeded server with one-touch demo enabled.
const assert = require('node:assert/strict');
const { chromium, devices } = require('playwright');
const root = 'http://127.0.0.1:' + Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number(process.env.FROSTFLOW_TEST_PORT) >= 1024);

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox']});
  try {
    for (const path of ['/desktop', '/mobile', '/mobile/staff']) {
      const staff = path.endsWith('/staff');
      const page = await browser.newPage(path === '/desktop' ? {viewport:{width:1360,height:900}} : devices['Pixel 7']);
      // Count oscillator starts, not browser/system sounds.
      await page.addInitScript(() => {
        window.alertBeeps = 0;
        window.AudioContext = class {
          currentTime = 0;
          destination = {};
          createOscillator() {
            return { frequency: {setValueAtTime() {}}, connect() {}, start() { window.alertBeeps += 1; }, stop() {} };
          }
          close() { return Promise.resolve(); }
        };
      });
      const count = () => page.evaluate(() => window.alertBeeps);
      await page.goto(root + path);
      const quick = page.locator(staff ? '#m-demo-pills button[onclick*="admin"]' : '#demo-role-pills button[onclick*="admin"]');
      await quick.waitFor();
      await quick.click();
      await page.locator(staff ? '#m-app' : '#main-app').waitFor();
      await page.waitForFunction(() => document.querySelector('#main-app, #m-app').style.display !== 'none');
      assert.equal(await count(), 0, path + ' login should be silent');

      if (!staff) {
        await page.locator('#logout-btn').click();
        await page.waitForFunction(() => document.getElementById('toast').classList.contains('show'));
        assert.match(await page.locator('#toast').textContent(), /đăng xuất/i);
        assert.equal(await count(), 0, path + ' logout should be silent');
        await quick.click();
        await page.locator('#logout-btn').waitFor();
        await page.evaluate(() => showToast('Đã quét hạn sử dụng toàn kho.'));
        assert.equal(await count(), 0, path + ' success should be silent');

        await page.route('**/api/dashboard?bg=1', route => route.fulfill({status: 503, json: {message:'Tạm thời không thể làm mới.'}}));
        await page.evaluate(async () => { try { await fetchDashboard(true); } catch {} });
        assert.equal(await count(), 0, path + ' background refresh should be silent');
        await page.unroute('**/api/dashboard?bg=1');

        // Trigger the inline handover-style rejection and assert no duplicate beep.
        await page.evaluate(() => {
          const html = document.createElement('div');
          html.innerHTML = '<input><span></span>';
          document.body.append(html);
          fieldRetry(html.lastElementChild, html.firstElementChild, 'Khối lượng thực giao không khớp.');
          showToast('Khối lượng thực giao không khớp.', true);
        });
        assert.equal(await count(), 1, path + ' inline + toast rejects with one beep');
      } else {
        await page.evaluate(() => mToast('Đối chiếu ASN thành công!'));
        assert.equal(await count(), 0, path + ' success should be silent');
      }
      await page.waitForTimeout(400);
      const before = await count();
      await page.route('**/api/putaway/suggest', route => route.fulfill({status: 200, json: {status:'no_space', rejected_sample:[]}}));
      await page.evaluate(staff => staff ? mSuggestAndPut('fixture') : openPutawayModal('fixture'), staff);
      assert.match(await page.locator(staff?'#m-toast':'#modal-body').textContent(), /Không còn vị trí phù hợp/);
      assert.equal(await count(), before + 1, path + ' no-space warning should beep once');
      await page.close();
    }
    console.log('Desktop, full mobile and staff: silent success and audible actionable warnings; desktop/mobile logout and background refresh silent.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

// Read-only UI search on a disposable FrostFlow server.
const assert = require('node:assert/strict');
const { chromium, devices } = require('playwright');
const port = Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port) && port >= 1024 && port <= 65535);
const base = 'http://127.0.0.1:' + port;
const baseline = process.env.AUDIT_FILTER_BASELINE === '1';

async function run() {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  try {
    for (const mobile of [false, true]) {
      const {defaultBrowserType, ...device} = devices['iPhone 13'];
      const context = await browser.newContext(mobile ? device : {viewport:{width:1360,height:900}});
      const page = await context.newPage();
      page.setDefaultTimeout(12000);
      if (mobile) await page.addInitScript(() => localStorage.setItem('frostflow-language','ko'));
      const errors=[];
      page.on('pageerror', err=>errors.push(err.message));
      await page.goto(base+(mobile?'/mobile':'/'));
      const login = async role => {
        await page.locator(`#demo-role-pills button[onclick*="${role}"]`).click();
        await page.locator("#audit-tbody tr").first().waitFor({state:"attached"});
        await page.locator('[data-tab="reports"]').click();
        await page.locator('#audit-tbody tr').first().waitFor({state:'visible'});
      };
      await login('quanly');
      const lot = (await page.locator('#audit-tbody').innerText()).match(/LOT-\d{4}-903/)[0];
      const target = page.locator('#audit-q'), employee = page.locator('#audit-user');
      const rows = page.locator('#audit-tbody tr'), search = page.locator('#btn-audit-search');
      const filtered = async (code=lot, who='') => {
        const tr = await rows.allTextContents();
        return !!tr.length && tr.every(s=>s.includes(code)&&s.includes(who));
      };
      const by = async (code, who='', enter=false) => {
        await target.fill(code);
        await employee.fill(who);
        const result = page.waitForResponse(r=>r.ok()&&r.url().includes('/api/audit/trace'));
        if (enter) await target.press('Enter'); else await search.click();
        await result;
      };
      await by('  '+lot.toLowerCase()+'  ');
      await page.waitForFunction(code => [...document.querySelectorAll('#audit-tbody tr')].every(r=>r.innerText.includes(code)),lot);
      assert.equal(await filtered(), true);
      const firstFilteredRow = await rows.first().elementHandle();
      await page.waitForResponse(r=>r.ok()&&r.url().includes('/api/dashboard?bg=1'));
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      assert.equal(await filtered(), !baseline, 'changed by the 4s background dashboard refresh');
      if (!baseline) {
        assert.equal(await firstFilteredRow.evaluate(row=>row.isConnected),true,'automatic refresh did not rebuild selected rows');
        await by(lot,'qc',true);
        assert.equal(await filtered(lot,'qc'),true);
        assert.equal(await rows.first().locator('.audit-actor-id').innerText(),'U04');
        assert.equal(await employee.getAttribute('placeholder'),mobile
          ? '사용자 이름 또는 직원 ID…' : 'Tên tài khoản hoặc mã NV...');
        await by(lot,' u04 ',true);
        assert.equal(await filtered(lot,'qc'),true);
        assert.equal(await rows.first().locator('.audit-actor-id').innerText(),'U04');
        await by(lot,'U03');
        await page.locator('#audit-tbody td[colspan="6"]').waitFor();
        await by(lot,'U04');
        await page.locator('#audit-tbody .audit-actor-id').filter({hasText:'U04'}).waitFor();
        // Delay an older ordinary trace; it must not replace the newer query.
        let release, started;
        const begin = new Promise(resolve=>{started=resolve;});
        const unblock = new Promise(resolve=>{release=resolve;});
        const predicate = u=>u.pathname==='/api/audit/trace'&&u.searchParams.get('q')==='DOES-NOT-EXIST';
        await page.route(predicate, async route=>{
          started();
          await unblock;
          await route.continue().catch(()=>{});
        });
        await target.fill('DOES-NOT-EXIST');
        await search.click();
        await begin;
        await by(lot,'qc');
        release();
        await page.unroute(predicate);
        await page.waitForResponse(r=>r.ok()&&r.url().includes('/api/dashboard?bg=1'));
        assert.equal(await filtered(lot,'qc'),true);
        await by('NO-SUCH-LOT');
        await page.locator('#audit-tbody td[colspan="6"]').waitFor();
        const empty = await page.locator('#audit-tbody').innerText();
        assert.match(empty,mobile?/일치하는 기록이 없습니다/:/Không có bản ghi phù hợp/);
        await page.waitForResponse(r=>r.ok()&&r.url().includes('/api/dashboard?bg=1'));
        assert.equal(await page.locator('#audit-tbody').innerText(),empty);
        await target.fill(''); await employee.fill(''); await search.click();
        await page.waitForFunction(code=>[...document.querySelectorAll('#audit-tbody tr')].some(r=>!r.innerText.includes(code)),lot);
        await by(lot,'qc');
        await page.locator('#logout-btn').click();
        await login('ketoan');
        assert.equal(await target.inputValue(),'');
        assert.equal(await employee.inputValue(),'');
        assert.equal(await filtered(lot,'qc'),false);
        assert.deepEqual(errors,[]);
      }
      console.log(`${mobile?'iPhone 13 KO':'desktop VI'}: ${baseline?'filter overwritten after real background re-render (reproduced)':'filtered, employee/Enter, stale result, empty, clear and account switch OK'}`);
      await context.close();
    }
  } finally {await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});

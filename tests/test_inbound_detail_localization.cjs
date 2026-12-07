// Isolated demo only. Run with FROSTFLOW_TEST_PORT and CHROMIUM_PATH.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const port = Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port) && port > 1023 && port <= 65535);
const base = 'http://127.0.0.1:' + port;
const cases = {
  ko: ['품질 검사', '측정한 중심 온도', '다시 입력', '적치 위치 추천', '찾을 수 없습니다'],
  'zh-Hans': ['质检', '测得的中心温度', '重新输入', '推荐上架库位', '未找到'],
  en: ['Quality check', 'Measured core temperature', 'Re-enter', 'Suggested putaway bins', 'was not found'],
  ja: ['品質検査', '測定した中心温度', '再入力', '棚入れ候補', '見つかりません'],
  vi: ['Kiểm tra QC', 'Nhiệt độ lõi đo được', 'Nhập lại', 'Gợi ý vị trí cất hàng', 'không tồn tại'],
};
(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox']});
  try {
    for (const surface of ['/', '/mobile']) {
      for (const [lang, [qc, temp, retry, putaway, notFound]] of Object.entries(cases)) {
        const mobile = surface !== '/';
        const ctx = await browser.newContext({viewport: mobile ? {width:390,height:844} : {width:1280,height:900}, isMobile:mobile, hasTouch:mobile});
        await ctx.addInitScript(lang => localStorage.setItem('frostflow-language', lang), lang);
        const p = await ctx.newPage();
        const problems = [];
        p.on('pageerror', e => problems.push(e.message));
        await p.goto(base + surface);
        await p.locator('#demo-role-pills button[onclick*="qc"]').click();
        await p.locator('button[onclick*="openQcModal"]').first().click();
        const title = await p.locator('#modal-title').textContent();
        if (process.env.BASELINE) {
          assert.ok(title.includes('Kiểm tra QC') && !title.includes(qc), title);
          assert.match(await p.locator('#modal-body').innerText(), /Ngoại quan bao bì/);
          console.log('Reproduced: Korean dashboard QC modal has Vietnamese title and form');
          return;
        }
        assert.ok(title.includes(qc) && title.includes('SKU-SUA-05'), title);
        assert.ok((await p.locator('#modal-body').innerText()).includes(temp), lang);
        let qcRequests = 0;
        p.on('request', req => { if (req.method() === 'POST' && req.url().endsWith('/api/asn/qc')) qcRequests++; });
        await p.locator('#qc-temp').fill('51');
        await p.locator('#qc-modal-form button').click();
        assert.ok((await p.locator('#qc-error').innerText()).includes(retry), lang);
        assert.equal(qcRequests, 0);
        assert.equal(await p.locator('#qc-temp').evaluate(el => el === document.activeElement), true);
        await ctx.close();

        const ctx2 = await browser.newContext({viewport: mobile ? {width:390,height:844} : {width:1280,height:900}, isMobile:mobile, hasTouch:mobile});
        await ctx2.addInitScript(lang => localStorage.setItem('frostflow-language', lang), lang);
        const put = await ctx2.newPage();
        put.on('pageerror', e => problems.push(e.message));
        await put.goto(base + surface);
        await put.locator('#demo-role-pills button[onclick*="cathang"]').click();
        const response = put.waitForResponse(r => r.url().endsWith('/api/putaway/suggest') && r.ok());
        await put.locator('button[onclick*="openPutawayModal"]').first().click();
        const result = await (await response).json();
        const bin = result.reserved.bin_id;
        assert.ok((await put.locator('#modal-title').innerText()).includes(putaway), lang);
        assert.ok((await put.locator('#modal-body').innerText()).includes(bin), bin);
        assert.ok(await put.locator('#putaway-confirm-form').evaluate(form => form.scrollWidth <= form.clientWidth + 1), lang + ' form overflow');
        const bad = put.waitForResponse(r => r.url().endsWith('/api/putaway/confirm') && r.status() === 400);
        await put.locator('#putaway-scan-bin').fill('BIN-QA-NOT-FOUND');
        await put.locator('#putaway-confirm-form button').click();
        await bad;
        await put.locator('#putaway-error').filter({hasText:notFound}).waitFor();
        assert.match(await put.locator('#putaway-error').textContent(), /BIN-QA-NOT-FOUND/);
        assert.equal(await put.locator('#putaway-scan-bin').evaluate(el => el === document.activeElement), true);
        assert.deepEqual(problems, []);
        await ctx2.close();
      }
    }
    for (const [lang, [, , retry]] of Object.entries(cases)) {
      const ctx = await browser.newContext({viewport:{width:390,height:844}, isMobile:true, hasTouch:true});
      await ctx.addInitScript(lang => localStorage.setItem('frostflow-language', lang), lang);
      const p = await ctx.newPage();
      await p.goto(base + '/mobile/staff');
      await p.locator('#m-demo-pills button[onclick*="qc"]').click();
      await p.locator('[data-mtab="receive"]').click();
      let qcRequests = 0;
      p.on('request', req => { if (req.method() === 'POST' && req.url().endsWith('/api/asn/qc')) qcRequests++; });
      const dialogs = [];
      let settle;
      const observed = new Promise(resolve => { settle = resolve; });
      p.on('dialog', async d => {
        dialogs.push(d.message());
        if (dialogs.length === 1) return d.accept('51');
        await d.dismiss();
        if (dialogs.length === 2) settle();
      });
      await p.locator('#m-qc-list button').first().click();
      let timer;
      try {
        await Promise.race([observed, new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error(lang + ' staff QC retry not shown')), 3000);
        })]);
      } finally { clearTimeout(timer); }
      assert.ok(dialogs[1].toLowerCase().includes(retry.toLowerCase()), dialogs[1]);
      assert.equal(qcRequests, 0);
      await ctx.close();
    }
    console.log('QC and putaway details/retry in five locales on dashboard and touch mobile; QC invalid input/cancel in five locales on staff');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });

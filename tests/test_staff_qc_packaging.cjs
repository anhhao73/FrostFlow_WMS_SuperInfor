const {demoPassword}=require('./demo_login.js');
// Isolated demo only. Give each suite its own seeded loopback instance.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const port = Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port) && port >= 1024 && port <= 65535);
const base = 'http://127.0.0.1:' + port;
const labels = {
  vi: ['Ngoại quan bao bì', 'Không đạt', 'Đang cách ly', 'cách ly cả lô'],
  en: ['Packaging condition', 'Fail', 'Quarantined', 'entire lot'],
  ko: ['포장 외관 상태', '불합격', '격리 중', '로트 전체'],
  ja: ['包装の外観状態', '不合格', '隔離中', 'ロット全体'],
  'zh-Hans': ['包装外观状况', '不合格', '隔离中', '隔离整批'],
};
(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox']});
  try {
    const managerLogin = await browser.newPage();
    const login = await managerLogin.request.post(base + '/api/login', {data: {username:'quanly', password:demoPassword}});
    assert.equal(login.status(), 200);
    const headers = {Authorization: 'Bearer ' + (await login.json()).token};
    const getData = async () => (await managerLogin.request.get(base + '/api/dashboard', {headers})).json();
    const retest = async () => {
      const r = await managerLogin.request.post(base + '/api/asn/quarantine-decide', {headers, data:{asn_id:'ASN02',decision:'tai_kiem'}});
      assert.equal(r.status(), 200, await r.text());
    };
    const seed = (await getData()).asns.find(a => a.id === 'ASN02');
    assert.equal(seed.sku_code, 'SKU-SUA-05');
    assert.equal(seed.received_weight_kg, 450);
    const initialInventory = (await getData()).inventory;
    for (const [lang, [title, fail, quarantine, warning]] of Object.entries(labels)) {
      const ctx = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
      await ctx.addInitScript(lang => localStorage.setItem('frostflow-language',lang),lang);
      const p = await ctx.newPage();
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      const qcPosts = [];
      p.on('request', r => { if (r.method()==='POST' && r.url().endsWith('/api/asn/qc')) qcPosts.push(r.postDataJSON()); });
      await p.goto(base + '/mobile/staff');
      await p.locator('#m-demo-pills button[onclick*="qc"]').click();
      await p.locator('[data-mtab="receive"]').click();
      const measure = p.locator('#m-qc-list .suggestion-card').filter({hasText:seed.lot_code}).locator('button');
      const dialog = p.locator('#m-qc-packaging');
      const openPackaging = async (temp='2') => {
        p.once('dialog', async d => { await d.accept(temp); });
        await measure.click();
        await dialog.waitFor();
        assert.equal(await dialog.locator('h2').innerText(), title);
        assert.ok((await dialog.locator('p').innerText()).includes(warning));
        assert.ok((await dialog.locator('[value="fail"]').innerText()).includes(fail));
        assert.equal(await dialog.locator('[value="cancel"]').evaluate(el => el === document.activeElement), true);
        assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
        assert.equal(qcPosts.length, 0);
      };
      await openPackaging();
      await dialog.locator('[value="cancel"]').click();
      await dialog.waitFor({state:'hidden'});
      const before = (await getData()).asns.find(a => a.id === seed.id);
      assert.equal(before.status, 'matched_wait_qc');
      assert.equal(qcPosts.length, 0);
      await openPackaging();
      const qcResp = p.waitForResponse(r => r.url().endsWith('/api/asn/qc') && r.ok());
      await dialog.locator('[value="fail"]').click();
      const result = await (await qcResp).json();
      assert.deepEqual(qcPosts, [{asn_id:'ASN02', core_temp:2, packaging_ok:false}]);
      assert.equal(result.status,'quarantined');
      assert.equal(result.asn.defect_type,'Hư hỏng bao bì');
      assert.equal(result.asn.defect_weight_kg,450);
      assert.equal(result.asn.received_weight_kg,450);
      await p.locator('#m-toast').filter({hasText:quarantine}).waitFor();
      await measure.waitFor({state:'hidden'});
      await p.reload();
      await p.locator('[data-mtab="receive"]').click();
      await measure.waitFor({state:'hidden'});
      assert.equal((await getData()).asns.find(a=>a.id===seed.id).status,'quarantined');
      assert.deepEqual((await getData()).inventory, initialInventory);
      assert.deepEqual(errors, []);
      await ctx.close();
      await retest();
    }
    const p = await browser.newPage();
    await p.goto(base+'/mobile/staff');
    await p.locator('#m-demo-pills button[onclick*="qc"]').click();
    await p.locator('[data-mtab="receive"]').click();
    const measure = p.locator('#m-qc-list .suggestion-card').filter({hasText:seed.lot_code}).locator('button');
    const qc = async temp=>{
      p.once('dialog', d=>d.accept(temp));
      await measure.click();
      const response=p.waitForResponse(r=>r.url().endsWith('/api/asn/qc')&&r.ok());
      await p.locator('#m-qc-packaging [value="pass"]').click();
      return (await response).json();
    };
    assert.equal((await qc('4,1')).status,'quarantined');
    await retest();
    await p.reload();
    await p.locator('[data-mtab="receive"]').click();
    assert.equal((await qc('2')).status,'qc_passed');
    assert.deepEqual((await getData()).inventory, initialInventory);
    console.log('5 touch locales: cancel no write, failed packaging at 2°C quarantines all 450 kg; out-of-range 4.1°C still quarantines intact packaging; intact at 2°C passes without writing stock');
  } finally { await browser.close(); }
})().catch(error=>{ console.error(error); process.exitCode=1; });

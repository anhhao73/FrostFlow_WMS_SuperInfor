const {demoPassword}=require('./demo_login.js');
/* Browser regression. Run only on an isolated seeded loopback server. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const port = Number(process.env.FROSTFLOW_TEST_PORT);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Set isolated FROSTFLOW_TEST_PORT');
const base = 'http://127.0.0.1:' + port;
const locales = {
 'zh-Hans':['身份验证','登录','登录成功','仓库会计','退出登录','质检','核心温度','入库'],
 ko:['인증','로그인','로그인 성공','창고 회계 담당자','로그아웃','품질 검사','중심 온도','입고'],
 ja:['認証','ログイン','ログイン成功','倉庫会計担当','ログアウト','品質検査','中心温度','入荷'],
 en:['Authentication','Sign in','Signed in successfully','Warehouse accountant','Sign out','Quality check','Core temperature','Inbound'],
 vi:['Xác thực','Đăng nhập','Đăng nhập thành công','Kế toán kho','Đăng xuất','Kiểm tra QC','Đo nhiệt độ lõi','Nhập hàng'],
};
(async () => {
 const browser = await chromium.launch(process.env.CHROMIUM_PATH ? {
   executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage'],
 } : {});
 try {
   for (const mobile of [false,true]) {
     const p = await browser.newPage({
       viewport:mobile ? {width:390,height:844} : {width:1280,height:900}, isMobile:mobile,hasTouch:mobile,
     });
     const errors=[];
     p.on('pageerror',e=>errors.push(e.message));
     await p.goto(base+(mobile?'/mobile':'/'));
     const login=async () => {
       await p.locator('#demo-role-pills [onclick*="ketoan"]').click();
       await p.locator('#role-display').waitFor();
       await p.locator('#audit-tbody tr').first().waitFor({state:'attached'});
     };
     await login();
     const session=await p.request.post(base+'/api/login',{data:{username:'admin',password:demoPassword}});
     assert.equal(session.status(),200);
     const adminAuth={Authorization:'Bearer '+(await session.json()).token};
     const dashboard=await p.request.get(base+'/api/dashboard',{headers:adminAuth});
     assert.equal(dashboard.status(),200);
     const sampleQc=(await dashboard.json()).asns.find(a=>a.id==='ASN03');
     assert.ok(sampleQc && Number.isFinite(sampleQc.qc_temp));
     await p.request.post(base+'/api/logout',{headers:adminAuth});
     if (process.env.AUDIT_BASELINE==='1') {
       await Promise.all([p.waitForEvent('load'),p.locator('[data-language-picker]').selectOption('zh-Hans')]);
       await p.locator('[data-tab=reports]').click();
       const audit=p.locator('#audit-tbody tr').filter({hasText:'ketoan'}).first();
       await audit.waitFor();
       assert.match(await audit.innerText(),/Đăng nhập thành công với vai trò Kế toán kho/);
       console.log('Baseline reproduced: Chinese locale but Vietnamese audit details');
       return;
     }
     for (const [lang,expect] of Object.entries(locales)) {
       if (await p.locator('html').getAttribute('lang')!==lang)
         await Promise.all([p.waitForEvent('load'),p.locator('[data-language-picker]').selectOption(lang)]);
       await p.locator('[data-tab=reports]').click();
       const rows=p.locator('#audit-tbody tr');
       const loginRow=rows.filter({hasText:'ketoan'}).first();
       await loginRow.waitFor();
       const li=await loginRow.innerText();
       for (const t of expect.slice(0,4)) assert.ok(li.includes(t), lang+' login '+t+' '+li);
       const out=rows.filter({hasText:expect[4]}).filter({hasText:'U01'}).first();
       assert.match(await out.innerText(),/U01/);
       const qc=rows.filter({hasText:sampleQc.lot_code}).first();
       const qcText=await qc.innerText();
       for (const t of [expect[5],expect[6],expect[7],String(sampleQc.qc_temp)])
         assert.ok(qcText.includes(t),lang+' QC '+t+' '+qcText);
       const from=await rows.filter({hasText:/LOT-\d{4}-901/}).first().innerText();
       assert.match(from,/ASN-\d{4}-101/);
       assert.ok(from.includes("MeatMaster VN"));
       if (lang === 'vi') {
         assert.match(li,/ketoan \(Kế toán kho\)/);
         const all=await p.evaluate(()=>['Auth','Inbound','Outbound','Inventory','MIS','Admin','MasterData','Hệ thống'].map(key=>auditT(key)));
         assert.deepEqual(all,['Xác thực','Nhập hàng','Xuất hàng','Tồn kho','Báo cáo và phân tích','Quản trị','Dữ liệu danh mục','Hệ thống']);
         assert.match(await p.locator('#theme-toggle').innerText(),/ (Sáng|Tối)$/);
         const labels=await p.locator('h3, th, label').allTextContents();
         for (const phrase of ['Sơ đồ nhiệt trực tiếp','Tồn kho an toàn (kg)','Lô FEFO và danh sách lấy hàng','Nhật ký thao tác bất biến'])
           assert.ok(labels.some(label=>label.includes(phrase)),phrase);

         const lot=qcText.match(/LOT-\d{4}-903/)[0];
         await p.locator('#audit-q').fill(lot);
         const searched=p.waitForResponse(r=>r.url().includes('/api/audit/trace')&&r.ok());
         await p.locator('#btn-audit-search').click();
         await searched;
         await p.waitForFunction(code=> {
           const trs=[...document.querySelectorAll('#audit-tbody tr')];
           return trs.length && trs.every(row=>row.textContent.includes(code));
         },lot);
         assert.equal(await rows.first().locator('td').nth(2).innerText(),'Nhập hàng');
         const raw=await p.evaluate(()=>localizedAuditDetail({action:'Cấu hình sức chứa ô kệ (FR-MIS-07)',detail:'Max 1000kg / 2.5m³'}));
         assert.equal(raw,'Tối đa 1000kg / 2.5m³');
       }
       const raw=await p.evaluate(()=>localizedAuditDetail({action:'Lập đề nghị hủy hàng (FR-INV-14)',detail:'Lý do: Nhà kho A xác nhận'}));
       assert.match(raw,/Nhà kho A xác nhận/);
     }
     assert.deepEqual(errors,[]);
     await p.close();
   }
   console.log('Audit localization: all five locales × desktop and mobile, preserved audit identifiers and entered details');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

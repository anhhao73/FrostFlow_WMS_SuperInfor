const assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const port=Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port) && port>1023 && port<65536);
const base='http://127.0.0.1:'+port;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try {
  for(const [path,staff,mobile,ko] of [['/',false,false,false],['/mobile',false,true,true],['/mobile/staff',true,true,false]]){
   const {defaultBrowserType,...device}=devices['Pixel 7'];
   const p=await browser.newPage(mobile?device:{viewport:{width:1360,height:900}});
   const errs=[];p.on('pageerror',e=>errs.push(e.message));
   if(ko)await p.addInitScript(()=>localStorage.setItem('frostflow-language','ko'));
   const post=async (endpoint,data,h={},expected=200)=>{
    const res=await p.request.post(base+'/api/'+endpoint,{data,headers:h});
    assert.equal(res.status(),expected,await res.text());
    return res.json();
   };
   const sign=async username=>({Authorization:'Bearer '+(await post('demo-login',{username})).token});
   const [receiver,qc,manager]=await Promise.all(['nhanhang','qc','quanly'].map(sign));
   const create=async()=> (await post('asn/create',{supplier:'QA MIS',sku_code:'SKU-TAO-08',expected_weight_kg:10,
    expected_pallets:1,pallet_volume_m3:0.1,expiry_date:'2027-02-01'},receiver)).asn;
   const report=async ()=>(await p.request.get(base+'/api/dashboard',{headers:manager})).json();
   const a=await create();
   await p.goto(base+path);
   await p.locator((staff?'#m-demo-pills':'#demo-role-pills')+' button[onclick*="nhanhang"]').click();
   if(staff)await p.locator('[data-mtab="receive"]').click();
   else await p.locator('[data-tab="inbound"]').click();
   const id=x=>p.locator('#'+(staff?'m-':'')+x);
   const ref=id('match-ref'), form=id('match-form');
   const first=p.waitForResponse(r=>r.ok()&&r.url().endsWith('/api/asn/scan'));
   let confirmations=0;
   p.on('request',r=>{if(r.method()==='POST'&&r.url().endsWith('/api/asn/match'))confirmations++;});
   await ref.fill(a.lot_code);await ref.press('Enter');
   const marked=await (await first).json();
   assert.equal(marked.lot_code,a.lot_code); assert.ok(marked.first_scan_at);
   assert.equal(confirmations,0);
   const current=(await report()).asns.find(x=>x.id===a.id);
   assert.equal(current.status,'pending_receive');assert.equal(current.received_weight_kg,0);
   const done=p.waitForResponse(r=>r.ok()&&r.url().endsWith('/api/asn/match'));
   await id(staff?'match-w':'match-weight').fill('10');
   await form.locator('button[type="submit"]').click();
   assert.equal((await (await done).json()).asn.status,'matched_wait_qc');
   assert.equal(confirmations,1);
   const qcResult=await post('asn/qc',{asn_id:a.id,core_temp:18,packaging_ok:true},qc);
   assert.equal(qcResult.status,'quarantined');
   const stats=(await report()).bottlenecks;
   assert.ok(Number.isFinite(stats.dock_avg_receiving_sec));
   const zone=stats.zones.find(z=>z.zone_id==='C');
   assert.ok(zone.qc_temp_anomaly_count>=1);
   assert.ok(stats.zones.filter(z=>z.zone_id!=='C').every(z=>z.qc_temp_anomaly_count===0));
   if(!staff){
    for(let i=0;i<2;i++){
     const extra=await create();
     await post('asn/match',{asn_ref:extra.id,actual_weight:10},receiver);
     await post('asn/qc',{asn_id:extra.id,core_temp:18,packaging_ok:true},qc);
    }
    await p.locator('#logout-btn').click();
    await p.locator('#demo-role-pills button[onclick*="quanly"]').click();
    const time=p.locator('#dock-time-label');
    await time.filter({hasText:ko?/스캔 → 대조/:/quét → đối chiếu/}).waitFor({state:'attached'});
    const c=p.locator('#overview-bottleneck-list .alert-item').filter({hasText:ko?/QC 온도 이탈/:/QC tại cửa lệch nhiệt/})
       .filter({hasText:ko?/온도 이상/:/Bất thường nhiệt độ/}).filter({hasText:ko?/3건|6건/:/: [36]/});
    await c.first().waitFor({state:'attached'});
    await p.locator('#logout-btn').click();
    await p.locator('#demo-role-pills button[onclick*="admin"]').click();
    await p.locator('#role-display').waitFor();
    await p.locator('#users-tbody tr').first().waitFor({state:'attached'});
    await p.locator('[data-tab="reports"]').click();
    await p.locator('[data-sub="rep-sub-admin"]').click();
    await p.locator('#adm-new-z').selectOption('C');
    const row=mobile?6:5;
    await p.locator('#adm-new-r').fill(String(row));await p.locator('#adm-new-c').fill('10');
    const created=p.waitForResponse(r=>r.ok()&&r.url().endsWith('/api/admin/bin-create'));
    await p.locator('#bin-create-form button').click();
    const bin=(await (await created).json()).bin;
    assert.equal(bin.id,`C${row}-T1-10`);assert.equal(bin.qr_code,`QR-BIN-C${row}-T1-10`);
   }
   assert.deepEqual(errs,[]);
   console.log(path,ko?'KO':'VI','scan only then match; QC counted by source; full views check bottleneck and new-bin QR');
   await p.close();
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

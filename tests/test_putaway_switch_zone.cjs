const assert = require("node:assert/strict");
const { chromium, request, devices } = require("playwright");
const base = "http://127.0.0.1:" + process.env.FROSTFLOW_TEST_PORT;

(async () => {
  const http = await request.newContext({baseURL:base});
  const post = async (url,data,token) => {
    const res = await http.post("/api/"+url,{data,headers:token ? {Authorization:"Bearer "+token} : {}});
    assert.equal(res.status(),200,await res.text());
    return res.json();
  };
  const sign = async username => (await post("demo-login",{username})).token;
  const receiver = await sign("nhanhang"), qc = await sign("qc"), admin = await sign("admin");
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]});
  try {
    for (const [path,zone,lang] of [["/desktop","D","vi"],["/mobile","E","ko"]]) {
      const ctx = await browser.newContext(path === "/desktop" ? {viewport:{width:1360,height:900}} : devices["Pixel 7"]);
      const login = async (who, context = ctx) => {
        const p = await context.newPage();
        p.setDefaultTimeout(10000);
        p.on("pageerror", e=>console.log("PAGE ERROR", e.message));
        await p.goto(base+path);
        await p.locator('#demo-role-pills button[onclick*="'+who+'"]').click();
        await p.locator("#main-app").waitFor();
        await p.locator("#role-display").filter({hasText:who === "quanly" ? "Quản lý kho" : "Quản trị viên"}).waitFor();
        return p;
      };
      const {asn} = await post("asn/create",{supplier:"QA switch",sku_code:"SKU-TAO-08",expected_weight_kg:10,
        expected_pallets:1,pallet_volume_m3:.2,expiry_date:"2099-01-01"},receiver);
      await post("asn/match",{asn_ref:asn.lot_code,actual_weight:10,actual_sku:"SKU-TAO-08"},receiver);
      assert.equal((await post("asn/qc",{asn_id:asn.id,core_temp:10,packaging_ok:true},qc)).status,"qc_passed");
      const manager = await login("quanly");
      await manager.locator('[data-tab="inbound"]').click();
      const open = async () => {
        await manager.locator("#asn-tbody tr").filter({hasText:asn.lot_code}).waitFor({state:"attached"});
        const button = manager.locator('button[onclick^="openPutawayModal"][onclick*="'+asn.id+'"]');
        console.log("ASN row", await manager.locator("#asn-tbody tr").filter({hasText:asn.lot_code}).innerText(),await button.count());
        const [response] = await Promise.all([
          manager.waitForResponse(r => r.url().endsWith("/api/putaway/suggest")),
          button.click(),
        ]);
        assert.ok(response.ok(), await response.text());
        return response.json();
      };
      const initial = await open();
      assert.match(initial.reserved.bin_id,/^C/);
      assert.ok(initial.zone_near_full_warning);
      assert.equal(initial.alternative_zones.length,0);
      await manager.getByText("Không có khu thay thế còn ô phù hợp.",{exact:true}).waitFor();
      await manager.locator("#modal-close").click();

      const adminCtx = await browser.newContext(path === "/desktop" ? {viewport:{width:1360,height:900}} : devices["Pixel 7"]);
      const cfg = await login("admin",adminCtx);
      await cfg.locator('[data-tab="reports"]').click();
      await cfg.locator('[data-sub="rep-sub-admin"]').click();
      for(const [id,v] of Object.entries({"adm-zone-code":zone,"adm-zone-name":"QA Mát "+zone,"adm-zone-min":"8","adm-zone-max":"12"})) await cfg.locator("#"+id).fill(v);
      await cfg.locator('#zone-create-form button[type="submit"]').click();
      await cfg.locator('#adm-new-z option[value="'+zone+'"]').waitFor({state:"attached"});
      await cfg.locator('#adm-new-z').selectOption(zone);
      await cfg.locator("#adm-new-r").fill("1");
      const requiredBin = zone+"1-T1-01";
      const binCreated = cfg.waitForResponse(r=>r.url().endsWith("/api/admin/bin-create") && r.ok());
      await cfg.locator('#bin-create-form button[type="submit"]').click();
      assert.equal((await (await binCreated).json()).bin.id,requiredBin);
      await cfg.locator('[data-tab="overview"]').click();
      await cfg.locator("#hm-zone-filter").selectOption(zone);
      await cfg.locator(".rack-cell").filter({hasText:requiredBin}).waitFor();
      const qr = await http.get("/api/qr-svg?type=bin&code="+requiredBin);
      assert.equal(qr.status(),200); assert.match(await qr.text(),/<svg/);
      const card = await http.get("/qr?type=bin&code="+requiredBin);
      assert.match(await card.text(),new RegExp(requiredBin));

      const alt = await open();
      assert.deepEqual(alt.alternative_zones.map(z=>z.id),[zone]);
      assert.equal(alt.reserved.bin_id,initial.reserved.bin_id);
      const control = manager.locator('#putaway-exception-actions button[onclick*="chuyen_khu"]');
      if(lang === "ko"){
        await manager.locator("#modal-close").click();
        await Promise.all([
          manager.waitForEvent("load"),
          manager.locator('[data-language-picker]').selectOption("ko"),
        ]);
        await manager.locator("#role-display").filter({hasText:/창고/}).waitFor();
        await manager.locator('[data-tab="inbound"]').click();
        await open();
        assert.match(await control.textContent(),/구역/);
      }
      const result = manager.waitForResponse(r=>r.url().endsWith("/api/putaway/exception") && r.ok());
      await control.click();
      assert.equal((await (await result).json()).reserved.bin_id,requiredBin);
      await manager.locator("#putaway-scan-bin").fill(initial.reserved.bin_id);
      await manager.locator('#putaway-confirm-form button').click();
      await manager.locator("#putaway-error").filter({hasText:lang==="vi" ? /Sai vị trí gợi ý/ : /잘못된 보관 칸/}).waitFor();
      await manager.locator("#putaway-scan-bin").fill(requiredBin);
      const done = manager.waitForResponse(r=>r.url().endsWith("/api/putaway/confirm") && r.ok());
      await manager.locator('#putaway-confirm-form button').click();
      assert.equal((await (await done).json()).lot.weight_kg,10);
      await post("mis/temp-sim",{zone_id:zone,temp_c:20},admin);
      await post("admin/zone-temp",{zone_id:zone,temp_min:18,temp_max:22},admin);
      await adminCtx.close();
      await ctx.close();
      console.log(path,lang,"created",zone,"held",requiredBin,"wrong slot blocked, 10 kg added once");
    }
  } finally {await browser.close();await http.dispose();}
})().catch(e=>{console.error(e);process.exitCode=1;});

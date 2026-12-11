const assert=require('node:assert/strict');
const {chromium,devices,request}=require('playwright');
const port=Number(process.env.FROSTFLOW_TEST_PORT);
assert.ok(Number.isInteger(port)&&port>=1024&&port<=65535);
const base='http://127.0.0.1:'+port;

(async()=>{
  const http=await request.newContext({baseURL:base});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  try {
    let auth={};
    const post=async(path,data)=>{
      const r=await http.post('/api/'+path,{headers:auth,data});
      assert.equal(r.status(),200,await r.text());
      return r.json();
    };
    auth={Authorization:'Bearer '+(await post('demo-login',{username:'xuatkho'})).token};
    const create=async(weight)=>(await post('order/create',{
      customer_name:'QA isolated residual stock',sku_code:'SKU-BO-01',requested_weight_kg:weight,
    })).order;
    async function ship(order) {
      const order_id=order.id;
      for(const l of order.assigned_lots){
        const pick=await post('order/pick/start',{order_id});
        await post('order/pick',{order_id,scanned_lot:l.lot_code,pick_token:pick.pick_token});
      }
      await post('order/pack',{order_id});
      await post('order/handover',{order_id,driver_name:'QA',signature:'QA',actual_kg:order.requested_weight_kg});
      await post('order/handover/confirm-print',{order_id});
      await post('order/ship',{order_id});
    }
    const first=await create(1099.9), lot=first.assigned_lots[0].lot_code;
    assert.equal(first.assigned_lots[0].take_kg,1099.9);
    await ship(first);
    const views=[];
    for (const path of ['/desktop','/mobile']) {
      const {defaultBrowserType,...phone}=devices['Pixel 7'];
      const p=await browser.newPage(path==='/mobile'?phone:{viewport:{width:1360,height:900}});
      await p.goto(base+path);
      await p.locator('#demo-role-pills button[onclick*="xuatkho"]').click();
      await p.locator('[data-tab="outbound"]').click();
      const option=p.locator('#ord-sku option[value="SKU-BO-01"]');
      await option.filter({hasText:'Khả dụng: 1250.1 kg'}).waitFor({state:'attached'});
      views.push(option);
      console.log(path,lot,'still included in available stock at 0.1 kg');
    }
    const last=await create(.1);
    assert.deepEqual(last.assigned_lots.map(l=>[l.lot_code,l.take_kg]),[[lot,.1]]);
    await ship(last);
    for(const option of views) {
      await option.filter({hasText:'Khả dụng: 1250 kg'}).waitFor({state:'attached'});
    }
    console.log(lot,'allocated the last 0.1 kg correctly; both views refreshed to 1250 kg');
  }finally{
    await browser.close();
    await http.dispose();
  }
})().catch(e=>{console.error(e);process.exitCode=1;});

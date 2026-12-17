const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 fs.mkdirSync('artifacts/production-smoke',{recursive:true});
 const report=[];
 try{
  for(const [width,height] of [[1440,900],[390,844]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   const site=await p.goto('https://bramiqai.com/',{waitUntil:'domcontentloaded',timeout:90000});
   assert.equal(site.status(),200);
   assert.match(await p.locator('h1').first().innerText(),/Intelligence for the infrastructure powering AI/i,'V3 headline not published');
   const logo=p.locator('.frontier-brand-img').first();
   await logo.waitFor({state:'visible'});
   assert.ok(await logo.evaluate(i=>i.complete&&i.naturalWidth>0),'Original brand not loaded');
   const product=p.locator('img[src="assets/v3-product-capture.svg"]');
   await product.scrollIntoViewIfNeeded();await p.waitForFunction(()=>{const i=document.querySelector('img[src="assets/v3-product-capture.svg"]');return i?.complete&&i.naturalWidth>0});
   assert.ok(await p.locator('a[href="https://app.bramiqai.com/login"]').count(),'Production login link missing');
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true,'Site overflow');
   await p.screenshot({path:'artifacts/production-smoke/site-'+width+'.png',fullPage:true});
   const app='https://app.bramiqai.com';
   const health=await p.request.get(app+'/health',{timeout:90000});
   assert.equal(health.status(),200,'Production app health');
   const login=await p.goto(app+'/login',{waitUntil:'domcontentloaded',timeout:90000});
   assert.equal(login.status(),200);
   assert.ok(await p.locator('#email').isVisible());
   for(const asset of ['/assets/frontier.css','/assets/frontier.js','/assets/bramiqai-logo.svg','/assets/infrastructure-systems.svg']){
    const r=await p.request.get(app+asset,{timeout:30000});
    assert.equal(r.status(),200,'Login asset '+asset);
   }
   assert.ok(await p.locator('.frontier-brand-img').evaluate(i=>i.complete&&i.naturalWidth>0),'Login logo not loaded');
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true,'Login overflow');
   const guarded=await p.request.get(app+'/data',{maxRedirects:0,timeout:30000});
   assert.ok([303,401,403].includes(guarded.status()),'Private data must not be public');
   assert.deepEqual(errors,[],'Browser exceptions');
   await p.screenshot({path:'artifacts/production-smoke/login-'+width+'.png',fullPage:true});
   report.push({width,height,site:site.status(),health:health.status(),login:login.status(),privateData:guarded.status(),errors:0});
   await p.close();
  }
  fs.writeFileSync('artifacts/production-smoke/results.json',JSON.stringify(report,null,2));
  console.log('PRODUCTION SMOKE PASS',JSON.stringify(report));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

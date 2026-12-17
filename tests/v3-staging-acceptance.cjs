const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const results=[];fs.mkdirSync('artifacts/staging-acceptance',{recursive:true});
 try{
  for(const [width,height] of [[1440,900],[390,844]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const failures=[];page.on('pageerror',e=>failures.push(e.message));
   const site='https://bramiqai-v3-site-staging.onrender.com';
   const app='https://bramiqai-v3-app-staging.onrender.com';
   const landing=await page.goto(site,{waitUntil:'domcontentloaded',timeout:90000});
   assert.equal(landing.status(),200,'landing status');
   await page.locator('.frontier-brand-img').first().waitFor();
   await page.waitForFunction(()=>{const i=document.querySelector('img[src="assets/v3-product-capture.svg"]');return i&&i.complete&&i.naturalWidth>0},{timeout:30000});
   assert.equal(await page.locator('a[href*="app.bramiqai.com"]').count(),0,'no production app links in staging');
   assert.ok(await page.locator('a[href*="bramiqai-v3-app-staging.onrender.com"]').count()>0,'staging app navigation');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true,'landing no overflow');
   await page.screenshot({path:'artifacts/staging-acceptance/landing-'+width+'.png',fullPage:true});
   const health=await page.request.get(app+'/health',{timeout:60000});assert.equal(health.status(),200);
   const login=await page.goto(app+'/login',{waitUntil:'domcontentloaded',timeout:90000});assert.equal(login.status(),200);
   assert.ok(await page.locator('#email').isVisible());for(const file of ['/assets/frontier.css','/assets/frontier.js','/assets/infrastructure-systems.svg','/assets/bramiqai-logo.svg']){const asset=await page.request.get(app+file);assert.equal(asset.status(),200,'public login asset '+file)}assert.ok(await page.locator('.frontier-brand-img').evaluate(x=>x.complete&&x.naturalWidth>0),'login original logo loads');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true,'login no overflow');
   await page.screenshot({path:'artifacts/staging-acceptance/login-'+width+'.png',fullPage:true});
   const admin=await page.request.get(app+'/admin');assert.ok([401,403].includes(admin.status()),'admin must deny unauthenticated');
   const data=await page.request.get(app+'/data');assert.ok([401,403].includes(data.status())||data.url().includes('/login'),'data must require auth');
   assert.deepEqual(failures,[]);
   results.push({viewport:width+'x'+height,landing:landing.status(),login:login.status(),health:health.status(),admin:admin.status(),data:data.status(),errors:failures.length});
   await page.close();
  }
  fs.writeFileSync('artifacts/staging-acceptance/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

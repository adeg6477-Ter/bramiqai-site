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
  // Hosted security/data acceptance uses only synthetic transient test data.
  // Each organization has a separate cookie context and unique CI account.
  const app='https://bramiqai-v3-app-staging.onrender.com';
  const serial=Date.now().toString(36);
  const owner=await browser.newContext({viewport:{width:1440,height:900}});
  const stranger=await browser.newContext();
  let uploadedKey=null;
  try {
    const page=await owner.newPage();
    await page.goto(app+'/login',{timeout:90000});
    await page.locator('#t-up').click();
    await page.locator('#org').fill('V3 synthetic acceptance owner');
    await page.locator('#email').fill('v3-stage-owner-'+serial+'@example.com');
    await page.locator('#password').fill('Synthetic-Only-Password-2026');
    await page.locator('#submit').click();
    await page.waitForURL('**/data',{timeout:45000});
    const csv='timestamp,power_kw\\n'+Array.from({length:120},(_,i)=>new Date(Date.UTC(2026,0,1,0,i)).toISOString()+','+(100+i%4)).join('\\n');
    const upload=await owner.request.post(app+'/uploads/site-power?name=synthetic-stage-'+serial,{data:csv,headers:{'content-type':'text/csv'},timeout:60000});
    assert.equal(upload.status(),201,'hosted CSV upload');
    uploadedKey=(await upload.json()).dataset;
    assert.ok(uploadedKey,'uploaded dataset key');
    assert.equal((await owner.request.get(app+'/datasets/'+encodeURIComponent(uploadedKey))).status(),200);
    const secondary=await stranger.request.post(app+'/auth/signup',{data:{email:'v3-stage-other-'+serial+'@example.com',password:'Synthetic-Only-Password-2026',organization:'V3 synthetic acceptance other'},timeout:60000});
    assert.equal(secondary.status(),201,'hosted second organization');
    assert.equal((await stranger.request.get(app+'/datasets/'+encodeURIComponent(uploadedKey))).status(),404,'other tenant cannot read');
    assert.equal((await stranger.request.delete(app+'/uploads/'+encodeURIComponent(uploadedKey))).status(),404,'other tenant cannot delete');
    const csvDownload=await owner.request.get(app+'/report/daily.csv',{timeout:60000});
    assert.equal(csvDownload.status(),200,'hosted report export');
    assert.match(csvDownload.headers()['content-type']||'',/csv/i,'CSV response type');
    assert.equal((await owner.request.delete(app+'/uploads/'+encodeURIComponent(uploadedKey))).status(),200,'owner cleanup');
    uploadedKey=null;
    results.push({test:'hosted-auth-and-tenant-isolation',signup:201,upload:201,ownerRead:200,foreignRead:404,foreignDelete:404,export:200,cleanup:200});
  } finally {
    if(uploadedKey)await owner.request.delete(app+'/uploads/'+encodeURIComponent(uploadedKey)).catch(()=>{});
    await owner.close();await stranger.close();
  }
  fs.writeFileSync('artifacts/staging-acceptance/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

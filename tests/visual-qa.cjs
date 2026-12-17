/* Real Chromium screenshots and interaction checks of the committed landing page.
   Run: npm install && npx playwright install chromium && npm run qa:visual */
const { chromium } = require('playwright');
const AxeBuilder = require('@axe-core/playwright').default;
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
const out = path.join(root,'artifacts','visual-qa');
fs.mkdirSync(out,{recursive:true});
const viewports=[[1920,1080],[1440,900],[1280,800],[1024,768],[768,1024],[390,844],[375,812]];
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png'};
const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost');const relative=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname);const file=path.resolve(root,'.'+relative);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end('Not found');return}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res)});
(async()=>{await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const port=server.address().port;let browser;const report=[];const accessibility=[];
try{browser=await chromium.launch({headless:true,args:['--no-sandbox']});
for(const [width,height] of viewports){const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
const response=await page.goto('http://127.0.0.1:'+port+'/',{waitUntil:'domcontentloaded'});assert.equal(response.status(),200);
await page.locator('.frontier-brand-img').first().waitFor({state:'visible'});await page.waitForTimeout(250);
const state=await page.evaluate(()=>{const brand=document.querySelector('.nav .frontier-brand-img');const art=document.querySelector('.frontier-topology img');const canvas=document.getElementById('fxHero');return{scrollWidth:document.documentElement.scrollWidth,innerWidth:window.innerWidth,brandLoaded:!!brand&&brand.complete&&brand.naturalWidth>0,artLoaded:!!art&&art.complete&&art.naturalWidth>0,canvasWidth:canvas&&canvas.width,typography:getComputedStyle(document.querySelector('h1')).fontFamily}});
assert.ok(state.brandLoaded,'Original logo failed to load at '+width);
assert.ok(state.artLoaded,'Technical artwork failed to load at '+width);
assert.ok(state.canvasWidth>0,'Hero canvas did not initialize at '+width);
assert.ok(state.scrollWidth<=state.innerWidth+2,'Horizontal overflow at '+width+': '+state.scrollWidth+' > '+state.innerWidth);
if(width<=860){const menu=page.locator('.frontier-menu-toggle');assert.ok(await menu.isVisible(),'Mobile navigation absent');await menu.click();assert.equal(await menu.getAttribute('aria-expanded'),'true');await page.locator('.nav nav a[href="#reports"]').click();assert.equal(await menu.getAttribute('aria-expanded'),'false')}
assert.equal(await page.locator('#stage').innerText(),'Independent evidence','Reduced motion must show complete model');
if(width===1440){await page.locator('#timeline').evaluate(x=>{x.value=6.5;x.dispatchEvent(new Event('input'))});assert.equal(await page.locator('#stage').innerText(),'Compute and cooling systems');await page.locator('#timeline').evaluate(x=>{x.value=16;x.dispatchEvent(new Event('input'))});const pause=page.locator('#tkPause');const beforePause=await pause.getAttribute('aria-pressed');await pause.click();assert.notEqual(await pause.getAttribute('aria-pressed'),beforePause,'Ticker pause control did not respond');const tabs=page.locator('button.tab');if(await tabs.count()>1){await tabs.nth(1).click();assert.equal(await tabs.nth(1).getAttribute('aria-selected'),'true')}}
// Trigger off-screen IntersectionObserver charts and lazy infrastructure photography before the full-page capture.
for(const selector of ['#fxCells','#fxYear','#fxEvent','.frontier-photography img']){const element=page.locator(selector);if(await element.count()){await element.scrollIntoViewIfNeeded();await page.waitForTimeout(160)}}
const capture=page.locator('img[src="assets/v3-product-capture.svg"]');await capture.scrollIntoViewIfNeeded();await page.waitForFunction(()=>{const i=document.querySelector('img[src="assets/v3-product-capture.svg"]');return i&&i.complete&&i.naturalWidth===1440});
const photoLoaded=await page.evaluate(()=>{const img=document.querySelector('.frontier-photography img');return !!img&&img.complete&&img.naturalWidth>0});
await page.evaluate(()=>window.scrollTo(0,0));
await page.screenshot({path:path.join(out,'landing-'+width+'x'+height+'.png'),fullPage:true,animations:'disabled'});
if(width===1440||width===390){const scan=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();accessibility.push({viewport:width+'x'+height,violations:scan.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodeCount:v.nodes.length,helpUrl:v.helpUrl,affected:v.nodes.slice(0,12).map(n=>({target:n.target,html:n.html.slice(0,180),failureSummary:n.failureSummary}))}))})}
assert.deepEqual(errors,[],'JavaScript runtime exceptions at '+width);assert.ok(photoLoaded,'Infrastructure photo failed at '+width);
report.push({viewport:width+'x'+height,logo:'loaded',topology:'loaded',canvas:'initialized',overflow:false,photoLoaded,errors:0});await context.close()}
assert.ok(accessibility.every(a=>a.violations.length===0),'Accessibility violations detected');
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({scope:'landing visual and browser interactions; not a Lighthouse or API test',results:report,accessibility},null,2));
console.log(JSON.stringify({status:'PASS',results:report,accessibility},null,2));
}catch(error){console.error(error);process.exitCode=1}
finally{if(browser)await browser.close();server.close()}
})();

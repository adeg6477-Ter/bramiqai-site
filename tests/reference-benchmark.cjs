/* Original benchmarking screenshots of publicly accessible reference homepages.
   No CSS, source artwork, private content, or logos are copied into BramiqAI.
   Every inaccessible site is logged honestly. */
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const out=path.resolve(__dirname,'..','artifacts','reference-benchmark');fs.mkdirSync(out,{recursive:true});
const sources=[
 ['linear','https://linear.app/'],['vercel','https://vercel.com/'],
 ['stripe','https://stripe.com/'],['palantir','https://www.palantir.com/'],
 ['electricity-maps','https://www.electricitymaps.com/'],
 ['anduril','https://www.anduril.com/'],['anthropic','https://www.anthropic.com/']
];
const viewports=[[1440,900],[390,844]];const result=[];
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});try{
for(const [slug,url] of sources){for(const [width,height] of viewports){const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',deviceScaleFactor:1});const page=await context.newPage();let rec={site:slug,url,viewport:width+'x'+height,loaded:false};try{
const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:24000});await page.waitForTimeout(800);
const data=await page.evaluate(()=>{const head=document.querySelector('h1'),nav=document.querySelector('header, nav'),cta=document.querySelector('main a, main button');const props=e=>{if(!e)return null;const s=getComputedStyle(e);return{text:(e.textContent||'').trim().replace(/\\s+/g,' ').slice(0,180),fontFamily:s.fontFamily,fontSize:s.fontSize,fontWeight:s.fontWeight,lineHeight:s.lineHeight,letterSpacing:s.letterSpacing,color:s.color,background:s.backgroundColor}};return{title:document.title,body:props(document.body),heading:props(head),nav:props(nav),cta:props(cta),sectionCount:document.querySelectorAll('section').length,mainImageCount:document.querySelectorAll('main img').length,overflow:document.documentElement.scrollWidth>window.innerWidth+2}});
rec={...rec,httpStatus:response&&response.status(),loaded:!!(response&&response.ok()),...data};if(rec.loaded){await page.screenshot({path:path.join(out,slug+'-'+width+'x'+height+'.png'),fullPage:false,animations:'disabled'});rec.screenshot=slug+'-'+width+'x'+height+'.png'}else rec.error='Site responded without an OK status; screenshot not used for design analysis';
}catch(e){rec.error=String(e.message||e).slice(0,300)}result.push(rec);await context.close();console.log(slug,width,rec.loaded?'rendered':rec.error||rec.httpStatus)}}
fs.writeFileSync(path.join(out,'benchmark.json'),JSON.stringify({purpose:'Visual inspiration research only; original BramiqAI visual assets are independently created',results:result},null,2));console.log('Reference pages rendered successfully:',result.filter(x=>x.loaded).length,'of',result.length)}
finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});

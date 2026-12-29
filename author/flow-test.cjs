const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-extensions','--disable-background-networking','--no-first-run']});
try{
const p=await b.newPage({viewport:{width:1400,height:865},locale:'ru-RU'}),errors=[];p.setDefaultTimeout(4700);
await p.context().setOffline(true);p.on('pageerror',e=>{console.log('ERR',e.message);errors.push(e.stack.slice(0,230))});p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))});
const url=pathToFileURL(path.resolve('Диффуры.html')).href;
const click=s=>p.locator(s).first().click(),snap=async name=>{await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.screenshot({path:'author/flow-'+name+'.png'})};
const go=async h=>{await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(200)};
await p.goto(url);await p.evaluate(()=>document.fonts.ready);
if(!process.env.QUICK)await snap('cover');
await click('.chapters [href="#map"]');await p.waitForSelector('.a0-paper');await snap('map');
async function sizes(){console.log(await p.evaluate(()=>{
 const out=[];const boxes=Array.from(document.querySelectorAll('.a0-cell,.a0-note'));
 for(let i=0;i<boxes.length;i++){
  let a=boxes[i],r=a.getBoundingClientRect();
  const name=e=>e.innerText.slice(0,22).replaceAll('\n',' ');
  for(let j=i+1;j<boxes.length;j++){
   let b=boxes[j],s=b.getBoundingClientRect();
   if(Math.min(r.right,s.right)>Math.max(r.left,s.left)&&Math.min(r.bottom,s.bottom)>Math.max(r.top,s.top))out.push([name(a),name(b)])
  }
  for(let part of a.querySelectorAll('.a0-name,.a0-eq,.a0-caption')){
   if(part.scrollWidth>part.clientWidth+1)out.push([name(a),part.className,part.scrollWidth-part.clientWidth]);
  }
 }
 return out
}))}
await sizes();
assert.equal(await p.locator('.a0print').evaluate(async b=>(await fetch(b.href)).headers.get('Content-Type')),'application/pdf');
assert.equal(await p.locator('.a0-cell').count(),36);assert.equal(await p.locator('.a0-note').count(),51);
await click('.a0-toggle-labels');await snap('labels');await click('.a0-toggle-labels');
await click('[data-scale-sheet=in]');await click('[data-scale-sheet=in]');await snap('center');await sizes();
await click('[data-scale-sheet=fit]');
await click('.a0-index [data-region="0"]');await snap('first');
await click('.a0-list [data-jump="4"]');await snap('focus');
if(process.env.QUICK)return;
await click('.a0-reader [href="#topic/linear"]');await snap('linear');
await click('.lessonSources [href^="#map/a0"]');await p.waitForSelector('.a0-cell.a0-chosen');
assert.equal(await p.locator('.a0-cell.a0-chosen').getAttribute('data-cell'),'4');
await click('.a0-reader [data-pdf]');await p.waitForSelector('#ode-reader canvas');await p.keyboard.press('Escape');
await click('.a0-reader [data-pack]');await p.frameLocator('#board').locator('.fb-card').first().waitFor();
await click('.modes a[href="#map"]');await p.waitForSelector('.a0-paper');
await click('.a0-note[data-edge="5"]');await p.waitForSelector('.a0-path');
await click('.a0-reader .a0-path button');await p.waitForSelector('.a0-cell.a0-chosen');
await click('.netnav a[href="#map/node"]');await p.waitForSelector('#network');
await click('.netnav a[href="#map/routes"]');await p.waitForSelector('#routes');
await p.mouse.move(2,2);await go('topic/phase');await snap('phase');
await click('#top [data-act=settings]');assert.equal(await p.locator('button[data-palette],button[data-accent]').count(),0);await snap('settings');await p.keyboard.press('Escape');
await click('.modes a[href="#map"]');await p.waitForSelector('.a0-paper');
await p.setViewportSize({width:390,height:844});await p.reload();await snap('mobile');await click('.a0-index [data-region="4"]');await click('.a0-list [data-jump="24"]');await snap('m-card');
await click('.a0-reader a[href="#topic/phase"]');await snap('m-phase');
console.log('errors',errors);assert.equal(errors.length,0);console.log('PASS')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

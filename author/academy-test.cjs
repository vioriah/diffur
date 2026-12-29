const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
process.chdir(path.join(__dirname,'..'));
const http=process.argv.includes('--http'),quick=process.argv.includes('--quick');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-extensions','--disable-background-networking','--no-first-run']});
 try{
 const p=await b.newPage({viewport:{width:1366,height:825},deviceScaleFactor:1,locale:'ru-RU'});
 const failures=[];p.setDefaultTimeout(10000);
 p.on('pageerror',e=>{failures.push(e.message);console.error(e.stack.slice(0,650))});p.on('console',m=>{if(m.type()==='error')failures.push(m.text().slice(0,145))});
 const root=path.resolve('dist'),base='http://127.0.0.1:8937/';
 if(http)await p.route('**/*',r=>{
  let file=path.resolve(root,decodeURIComponent(new URL(r.request().url()).pathname.slice(1))||'index.html');
  return r.request().url().startsWith(base)&&file.startsWith(root+path.sep)&&fs.existsSync(file)?r.fulfill({path:file}):r.abort();
 });else await p.context().setOffline(true);
 const url=http?base:pathToFileURL(path.resolve('Диффуры.html')).href;
 await p.goto(url,{timeout:45000});
 const settle=async()=>{await p.evaluate(()=>document.fonts.ready);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))};
 const shot=async name=>{await settle(); await p.screenshot({path:'author/ac-'+name+'.png'})};
 const go=async hash=>{await p.evaluate(hash=>{location.hash=hash},hash);await p.waitForFunction(h=>path.join('/')===h,hash);await settle()};
 await p.locator('.ac-entry').click();await p.waitForSelector('.ac-kicker');await shot('lesson');
 await p.setViewportSize({width:390,height:844});await shot('mobile');
 await go('academy/tasks/2301');await shot('task');
 await go('home');await shot('start');
 await p.setViewportSize({width:1366,height:825});
 await go('academy/examples/fifth');await shot('read');
 if(quick)return;
 await go('academy/lecture/5'); await p.locator('[data-pdf="academy/class/20"]').click(); await p.waitForSelector('#ode-reader canvas'); assert.equal(await p.locator('#ode-reader input').inputValue(),'20'); await p.keyboard.press('Escape');
 const list=await p.evaluate(()=>[...document.querySelectorAll('.ac-tabs a')].map(a=>a.hash.slice(1)));
 for(let tab of list){
  await go(tab);
  const links=await p.locator('.ac-list a').evaluateAll(els=>els.map(a=>a.hash.slice(1)));
  for(let key of links){
   await go(key);
   let result=await p.evaluate(()=>{
    document.querySelectorAll('.ac-frame details').forEach(x=>x.open=true);
    return [document.querySelectorAll('.ac-frame .katex').length,Array.from(document.querySelectorAll('.katex-error')).map(x=>[x.innerText,x.title]).slice(0,3),document.querySelector('.ac-paper').innerText.match(/.{0,24}(?:[ёЁ]|sandbox:|undefined|\$|\*\*|§\d+§).{0,28}/g)?.slice(0,4),document.querySelector('.ac-paper').scrollWidth-document.querySelector('.ac-paper').clientWidth];
   });
   if(result[1].length||result[2]||result[3]>1)failures.push([key,result]);
   if(key.includes('/tasks/23')){
    await p.locator('[data-photo-open]').click();await p.waitForFunction(()=>document.querySelector('.ac-original')?.naturalWidth>0);
    await p.keyboard.press('Escape');
   }
   if(key.includes('/books/')){
    await p.locator('button.ac-mark').click();
    await p.waitForSelector('#ode-reader[open] .odr-scroll canvas',{timeout:22000});await settle();
    console.log('PDF loaded',key);
    await p.keyboard.press('Escape');
   }
  }
  console.log('Verified',tab,links.length)
 }
 await go('academy/guide/memo');await p.pdf({path:'author/ac-memo.pdf',format:'A4',margin:{left:'13mm',right:'13mm',top:'12mm',bottom:'12mm'}});
 await go('academy/guide/2');await p.locator('.ac-page a[href="#academy/tasks/2305/2"]').click();await p.waitForSelector('#ac-q2');
 await p.locator('#ac-q2 .ac-mark').click();await p.reload();await p.waitForSelector('#ac-q2 .ac-mark[aria-pressed=true]');
 await p.locator('#ac-q2 .ac-solution summary').click();await shot('solved');
 await p.locator('#ac-find').click();await p.locator('#ac-query').fill('Вронскиан');assert.ok(await p.locator('#ac-results a').count());await p.keyboard.press('Escape');
 await p.locator('#ac-q2 [data-board-given]').click();await p.waitForSelector('#board:not([hidden])');await p.frameLocator('#board').locator('#formula-board').waitFor({state:'visible'});
 await go('topic/ode');await p.waitForSelector('.lessonHead');await go('map');await settle();await p.waitForSelector('#main.map');
 console.log('failures',JSON.stringify(failures).slice(0,1800));assert.equal(failures.length,0);
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,1700));process.exitCode=1});

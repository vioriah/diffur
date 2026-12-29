const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
process.chdir(path.join(__dirname,'..'));
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-extensions','--disable-background-networking','--no-first-run']});
 try{
 const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,locale:'ru-RU'});
 p.setDefaultTimeout(6000);await p.context().setOffline(true);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e)});p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,230))});
 const url=pathToFileURL(path.resolve('Диффуры.html')).href;
 const wait=async()=>{await p.evaluate(()=>document.fonts.ready);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))};
 const snap=async name=>{await wait();await p.screenshot({path:'author/'+name+'.png'})};
 await p.goto(url);await p.waitForSelector('.chapters .flare');await snap('home');
 console.log(await p.evaluate(()=>[document.querySelectorAll('.chapters .flare').length,document.querySelector('#butterfly').width,document.querySelector('.lead').getBoundingClientRect().height,document.querySelector('.cover').clientHeight]));
 await p.locator('[data-act=settings]').first().click();
 await snap('type');
 assert.equal(await p.locator('.typeStyle, [data-lettering]').count(),0);
 await p.locator('#inkReset').click();
 await p.locator('.inkFooter [data-act=close]').click();
 for(let width of [390,320]){
  await p.setViewportSize({width,height:width===390?844:640});await snap('m'+width);console.log('mobile',width,await p.locator('.cover').evaluate(e=>[e.clientHeight,e.clientWidth]));
 }
 await p.setViewportSize({width:1440,height:900});await p.locator('a[href="#map"]').click();await p.waitForSelector('.a0-cell');console.log('A0 cells',await p.locator('.a0-cell').count());
 await p.goto(url+'#topic/phase');await p.waitForSelector('.lessonStep');await snap('phase');
 await p.locator('#expandSteps').click();assert.equal(await p.locator('.lessonStep[open] .flare').count(),3);
 await p.goto(url+'#bank');await p.waitForSelector('.pr-item i .flare');console.log('bank',await p.locator('.pr-item i .flare').count());
 await p.locator('.pr-item').first().click();await p.waitForSelector('.pr-details .flare');
 await p.goto(url+'#bank/s1/1');await p.waitForSelector('.pr-side .flare');await snap('seminar');
 await p.goto(url+'#board');await p.frameLocator('iframe#board').locator('#formula-board').waitFor({state:'visible'}); console.log('board ready');
 assert.equal(errors.length,0);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

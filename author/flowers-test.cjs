const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
process.chdir(path.join(__dirname,'..'));
const http=process.argv.includes('--http'),quick=process.argv.includes('--quick');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-extensions','--disable-background-networking','--no-first-run']});
 try{
 const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,locale:'ru-RU'});
 const failures=[];p.setDefaultTimeout(8000);
 p.on('pageerror',e=>failures.push(e.message));p.on('console',m=>{if(m.type()==='error')failures.push(m.text().slice(0,145))});
 const root=path.resolve('dist'),base='http://127.0.0.1:8845/';
 if(http)await p.route('**/*',r=>{
  let file=path.resolve(root,decodeURIComponent(new URL(r.request().url()).pathname.slice(1))||'index.html');
  return r.request().url().startsWith(base)&&file.startsWith(root+path.sep)&&fs.existsSync(file)?r.fulfill({path:file}):r.abort();
 });else await p.context().setOffline(true);
 const url=http?base:pathToFileURL(path.resolve('Диффуры.html')).href;
 await p.goto(url+'#topic/phase');
 const settle=async()=>{await p.evaluate(()=>document.fonts.ready);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))};
 const ids=await p.evaluate(()=>ODE.map(t=>t.id));
 async function topic(id,check=false){
  await p.evaluate(id=>location.hash='topic/'+id,id);
  await p.waitForFunction(id=>document.querySelector('.topics [aria-current]')?.getAttribute('href')==='#topic/'+id,id);
  await settle();
  let err=await p.evaluate(async({id,check})=>{
   const find=q=>document.querySelector(q),rect=q=>find(q).getBoundingClientRect();
   const img=find('.petalPhoto'),graphic=rect('.lessonPrint'),lecture=find('.lecture');
   const head=rect('.lessonHead h1'),lead=rect('.lessonHead p'),canvas=find('.lessonArt');
   const errors=[];
   if(!canvas.width||!graphic.width)errors.push('zero width');
   if(Math.min(head.right,graphic.right)>Math.max(head.left,graphic.left)+1&&head.bottom>graphic.top+.5)errors.push('heading overlap');
   if(Math.min(lead.right,graphic.right)>Math.max(lead.left,graphic.left)+1&&lead.bottom>graphic.top+.5&&lead.top<graphic.bottom-.5)errors.push('lead overlap');
   if(lecture.scrollWidth>lecture.clientWidth+1)errors.push('scroll '+lecture.scrollWidth+'/'+lecture.clientWidth);
   if(check){
    const image=new Image();image.src=getComputedStyle(img).backgroundImage.slice(5,-2);
    await image.decode(); if(!image.naturalWidth)errors.push('image missing');
    if(!getComputedStyle(img).filter.includes('flower-ink'))errors.push('missing ink');
   }
   return errors.map(x=>innerWidth+' '+id+' '+x);
  },{id,check});failures.push(...err)
 }
 for(let id of ['phase','ode','cauchy','exact','linear','homogeneous','separate','bernoulli','cycle']){
  await topic(id,true);
  if(id==='phase')await p.screenshot({path:'author/floral-page.png'});
  await p.locator('.lessonPrint').screenshot({path:'author/floral-'+id+'.png'});
 }
 for(let [width,height] of [[390,844],[320,640],[820,980],[1050,820],[1440,900]]){
  await p.setViewportSize({width,height});
  await topic('phase',true);
  if(width===390||width===320||width===1050)await p.screenshot({path:'author/floral-'+width+'.png'});
  if(quick)continue;
  for(let id of width===390||width===1440?ids:['ode','separate','exact','gronwall','variation','system','classify','phase','param','quasi','data'])await topic(id);
  console.log('checked',width);
 }
 if(!quick){
  for(let width of [320,720,821,1080,1920]){
   await p.setViewportSize({width,height:850});
   await p.evaluate(()=>document.documentElement.style.fontSize='124%');
   for(let id of ['ode','variation','phase','param','data'])await topic(id);
  }
  await p.evaluate(()=>document.documentElement.style.fontSize='100%');
  await p.setViewportSize({width:1440,height:900});
  await topic('phase',true);
  const plot=()=>p.locator('.lessonArt').evaluate(e=>e.toDataURL());
  const before=await plot();
  await p.locator('#experience input[type=range]').first().press('ArrowRight');await settle();
  assert.notEqual((await plot())===before,true,'ASCII redraw');
  for(const theme of ['dark','light','acid']){
   await p.locator('#top [data-act=theme]').click();await settle();
   assert.equal(await p.locator('html').getAttribute('data-lily'),theme);
   await topic('phase',true);
  }
  await p.locator('.lessonSources button').click({trial:true});
  await p.locator('.lessonSources a').click();await p.waitForSelector('.a0-cell.a0-chosen');
 }
 console.log(http?'static':'offline',failures.slice(0,24),failures.length);
 assert.equal(failures.length,0);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
process.chdir(path.join(__dirname,'..'));
const http=true;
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
 const sheets=[];
 await p.evaluate(()=>document.documentElement.dataset.lily='light');
 await go('academy/guide/memo');
 await p.pdf({path:'dist/academy/memo.pdf',format:'A4',margin:{left:'13mm',right:'13mm',top:'12mm',bottom:'12mm'}});
 for(let n=1;n<=4;n++){
  await go('academy/guide/'+n);
  sheets.push(await p.evaluate(()=>[document.querySelector('.ac-kicker').innerText,document.querySelector('h1').innerText,document.querySelector('.ac-intro').outerHTML+[...document.querySelectorAll('.ac-section')].map(d=>'<h3>'+d.querySelector('summary').innerText+'</h3>'+d.querySelector('.ac-content').outerHTML).join('')]));
 }
 const ids=await p.evaluate(()=>ACADEMY_VARIANTS.map(v=>v.id));
 for (let id of ids){
  await go('academy/tasks/'+id); 
  const q=await p.evaluate(()=>[...document.querySelectorAll('.ac-problem')].map(d=>{
   const part=key=>d.querySelector(key).innerHTML;
   return '<h3>'+d.querySelector('h2').innerText+'</h3><div class="given">'+part('.ac-given')+'</div>'+part('.ac-solution')+'<div class="final"><b>Ответ</b> '+part('.ac-answer .ac-content')+'</div>';
  }));
  for(let i=0;i<2;i++)sheets.push(['Контрольная    /    Задания '+(i*2+1)+' и '+(i*2+2),'Вариант '+id,q[i*2]+q[i*2+1]]);
 }
 await p.evaluate(s=>{
  document.title='Академка · Алгоритмы и решения по диффурам';
  document.body.innerHTML=s.map(([section,h,content],i)=>'<div class="sheet"><header>✶ &nbsp; АКАДЕМКА &nbsp; / &nbsp; ДИФФУРЫ <span>'+section+'</span></header><h1>'+h+'</h1><div class="printbody">'+content+'</div><footer>НЕЙРОКАРТА &nbsp; / &nbsp; ОСЕНЬ 2026 <span>'+ (i+1)+' &nbsp; / &nbsp; '+s.length+'</span></footer></div>').join('');
  document.querySelectorAll('summary,button').forEach(x=>x.remove());
 },sheets);
 await p.addStyleTag({content:`
 @page{margin:0;size:A4}
 html,body{height:auto;overflow:visible;margin:0;background:white;display:block;color:#101933;--ink:#101933;--dim:#445079;--accent:#b14303;--green:#114db0;--line:#c0cee0;print-color-adjust:exact;-webkit-print-color-adjust:exact}
 .sheet{width:210mm;height:296mm;position:relative;break-after:page;padding:12mm 15mm 15mm;}
 header,footer{display:flex;justify-content:space-between;border-bottom:1pt solid #254592;color:#18419f;font:600 9pt/1.5 var(--mono);letter-spacing:.05em;text-transform:uppercase;padding:0 0 2mm}
 footer{position:absolute;left:15mm;right:15mm;bottom:9mm;border-top:.6pt solid #b6bfda;border-bottom:0;padding:2mm 0 0;color:#4b5875}
 h1{margin:4mm 0 3.5mm;font:760 22pt/1.13 Inter;letter-spacing:-.04em}
 h3{font:bold 1.19em/1.3 Inter;margin:1.02em 0 .55em;color:#18419f;letter-spacing:-.02em}
 .printbody{font:11.2pt/1.43 Inter}
 .sheet .ac-content,.sheet .ac-intro{max-width:none;font:inherit;padding:0;line-height:inherit;color:inherit}
 .ac-content p,p{margin:.45em 0}
 .given,.final{padding:.5em 1em;margin:.5em 0;background:#eff4ff;border-left:2pt solid #254592}
 .final{background:#fff2e6;border-color:#c85514}.final b{color:#9a3a0c}
 .ac-step{margin-top:.62em;grid-template-columns:1.2em 1fr;gap:.48em}
 .ac-step>b{font:600 1em/1.6 var(--mono)}
 .ac-display{border:0;background:transparent;margin:.27em 0;overflow:visible}
 .ac-display .katex-display{padding:.15em 0 .15em 1.5em;color:#101933;font-size:1em}
 .sheet .katex{font-size:1.1em}
 .sheet .katex:not(.katex-display .katex){display:inline;overflow:visible;vertical-align:baseline;padding:0}
 .sheet figure{margin:.7em auto!important;max-width:29em!important}
 .sheet figure svg{max-height:18em}
 .sheet figcaption{font:inherit!important;font-size:.91em!important;text-align:center}
 .final p:first-of-type{display:inline}
 `});
 await settle();
 const metrics=await p.evaluate(()=>Array.from(document.querySelectorAll('.sheet'),s=>{
  const body=s.querySelector('.printbody'),end=s.querySelector('footer').getBoundingClientRect().top-10;
  let pt=11.5;
  do{body.style.fontSize=pt+'pt';pt-=.15}while(body.getBoundingClientRect().bottom>end&&pt>7.5);
  return [body.style.fontSize,Math.floor(end-body.getBoundingClientRect().bottom),body.scrollWidth-body.clientWidth]
 }));
 console.log(metrics);assert(metrics.every(t=>t[1]>=0&&t[2]<3));
 await p.pdf({path:'dist/academy/handout.pdf',format:'A4',preferCSSPageSize:true,printBackground:true});
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,900));process.exitCode=1});

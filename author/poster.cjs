const fs=require('fs'), path=require('path'),{chromium}=require('playwright');
const dist=path.resolve(__dirname,'../dist');
const read=s=>fs.readFileSync(path.join(dist,s),'utf8');
const base='http://127.0.0.1:8834/';
const tools=[['Первый порядок','#a32256'],['Теория решений','#006878'],['Высшие порядки','#925008'],['Системы','#633491'],['Фазовые портреты','#1b684d'],['Устойчивость и УЧП','#a2352c']];
const codes={lec:'Л1',book:'Л2',s1:'С1',s2:'С2'};
global.window={ODE:[]};
require(path.join(dist,'first.js'));require(path.join(dist,'second.js'));
const {ODE}=window;
const network=Function(read('network.js').split('const allEdges')[0]+';return connections')();
const ids=Object.fromEntries(ODE.map(({id},i)=>[id,i])),code=i=>'ABCDEF'[Math.floor(i/6)]+(1+i%6);
const next=['separate','existence','homogeneous','ode','factor','linear','factor','exact','gronwall','extension','cauchy','reduce','system','basis','variation','euler','roots','sysvar','phase','system','energy','sysvar','exponent','euler','classify','stability','approx','nonlinear','lyapunov','approx','lyapunov','stability','gronwall','integral','transport','quasi'];
const katex=require(path.join(dist,'katex/katex.min.js'));
const tex=(s,big=false)=>katex.renderToString(s,{throwOnError:true,strict:'error',output:'html',displayMode:big});
const fmt=t=>t.replace(/\$([^$]+)\$/g,(_,s)=>tex(s));
function curve(fn,w=3,alpha=1){
 let d='';for(let i=0;i<=120;i++)d+=(i?'L':'M')+fn(i/120).map(v=>v.toFixed(2)).join(' ');
 return `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" opacity="${alpha}"/>`
}
function icon(i){
 let d='';
 if(i===0)for(let m=-2;m<=2;m++)d+=curve(u=>[7+116*u,56+8*m+22*Math.sin((u+.08)*2*Math.PI)],m===0?4:2,m===0?1:.62);
 if(i===1)for(let m=-2;m<=2;m++)d+=curve(u=>[4+122*u,57-(u-.5)**2*100+m*(5+7*u)],m===0?4:2,m===0?1:.6);
 if(i===2)for(let m of [-1,0,1])d+=curve(u=>[4+122*u,50+44*Math.exp(-1.8*u)*(m||Math.sin(u*6*Math.PI))],m===0?4:2,m===0?1:.6);
 if(i===3)for(let s of [-1,1])d+=curve(u=>[65+56*u*Math.sin(u*10)*s,50+43*u*Math.cos(u*10)*s],3);
 if(i===4)for(let x of [-1,1])for(let y of [-1,1])for(let k of [0.13,0.5])d+=curve(u=>{u=u*(1-k)+k;return [65+x*57*u,50+y*40*k/u]},2.7);
 if(i===5)for(let m=-2;m<=2;m++)d+=curve(u=>[13+73*u+10*(m+2),88-74*u],m===0?4:2.5,m===0?1:.7);
 return `<svg width="135" height="100" viewBox="0 0 130 100"><path d="M1 50H129M65 2V98" stroke="currentColor" opacity=".36" stroke-width="2"/>${d}</svg>`
}
const color=i=>tools[Math.floor(i/6)][1];
function article(t,i){
 const related=next[i], target=ids[related], edge=network.find(e=>e.slice(0,2).includes(t.id)&&e.slice(0,2).includes(related));
 if(!edge)throw new Error(t.id+' -> '+related);
 const pages=t.refs.map(([d,n])=>`<span data-file="${d}.pdf" data-page="${n}">${codes[d]} · ${n}</span>`).join('');
 return `<article data-id="${i}"><header><b>${code(i)}</b><h3>${t.name}</h3></header>
  <div class="formula">${tex(t.formula,true)}</div><p>${fmt(t.lead)}</p>
  <div class="link"><strong style="color:${color(target)}" data-target="${target}">${code(target)}</strong><span>${edge[2]}</span></div>
  <div class="sources">${pages}</div></article>`
}
const groups=tools.map(([name,col],i)=>`<section style="--col:${col}">
  <div class="cap"><div><div class="section-id">РАЗДЕЛ ${code(6*i)[0]}</div><h2>${name}</h2></div>${icon(i)}</div>
  ${ODE.slice(i*6,i*6+6).map((t,j)=>article(t,i*6+j)).join('')}</section>`).join('');
const paths=[
 ['От условия к решению',[0,1,8,9,10]],
 ['От уравнения к системе',[12,18,21,22,23]],
 ['От траекторий к устойчивости',[24,25,29,30,31]]
].map(([name,indexes])=>`<div class="guide"><h4>${name}</h4><div class="chain">${indexes.map(i=>`<b data-target="${i}" style="color:${color(i)}">${code(i)}</b>`).join('<i></i>')}</div></div>`).join('');
const html=`<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Нейрокарта · Дифференциальные уравнения</title>
<link rel="stylesheet" href="font-kit/fonts.css"><link rel="stylesheet" href="katex/katex.min.css">
<style>
@page{size:1189mm 841mm;margin:0}
*{box-sizing:border-box;print-color-adjust:exact;-webkit-print-color-adjust:exact}
html,body{margin:0;padding:0}
body{width:1188.6mm;height:840.6mm;padding:17mm 19mm 13mm;color:#242635;background:#fffdf8;--mono:"JetBrains Mono",monospace;font:25px/1.32 Inter,Arial,sans-serif;display:grid;grid-template-rows:185px 1fr 215px;gap:31px}
h1,h2,h3,h4,p{margin:0}
.title{display:flex;align-items:center;justify-content:space-between;gap:50px;border-bottom:3px solid #242635;padding-bottom:30px}
.title>svg{height:151px;width:160px}
.heading{flex:1}
.over{font:550 25px var(--mono);letter-spacing:.06em;color:#a32256;display:flex;align-items:center;gap:28px}
h1{font:650 108px/.99 Handjet}
.author{font:400 29px/1.5 Inter;color:#343949}
.key{padding-left:50px;border-left:2px solid #c8c4bf;font:24px/1.6 var(--mono);display:grid;grid-template-columns:auto auto;column-gap:46px}
.key small{grid-column:1/3;font:22px/1.58 Inter;color:#55515d}
.key b{color:#006878}
main{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:34px;min-height:0}
section{display:grid;grid-template-rows:138px repeat(6,minmax(0,1fr));min-width:0;min-height:0}
.cap{display:flex;align-items:center;justify-content:space-between;border-top:6px solid var(--col);background:color-mix(in srgb,var(--col) 7%,#fffdf8);padding:8px 17px 13px 24px;color:var(--col)}
.section-id{font:600 21px var(--mono);letter-spacing:.1em}
h2{font:650 54px/1.2 Handjet;white-space:nowrap}
article{position:relative;padding:20px 14px 18px 27px;border-bottom:2px solid #d6d1c9;border-left:2px solid color-mix(in srgb,var(--col) 30%,#fffdf8);display:flex;flex-direction:column;min-width:0;min-height:0}
article:before{content:"";position:absolute;width:12px;height:12px;background:var(--col);border:3px solid #fffdf8;border-radius:50%;top:32px;left:-10px}
article:last-child{border-bottom:3px solid var(--col)}
header{display:flex;align-items:center;gap:19px;color:var(--col);min-height:42px}
header b,.chain b,.link strong{font:650 24px var(--mono);line-height:1.38;text-align:center}
h3{font:700 31px/1.25 Inter;white-space:nowrap}
.formula{height:87px;display:grid;place-items:center;flex:none;line-height:1;font-size:28px;min-width:0}
.formula .katex-display{margin:0}
article p{font:400 24px/1.34 Inter;color:#252836}
p .katex{font-size:1.06em}
.link{margin-top:auto;display:flex;align-items:baseline;gap:15px;font:400 21px/1.32 Inter;min-height:59px;color:#484b58}
.link strong{font-size:21px;border-bottom:2px solid currentColor;position:relative;flex-shrink:0}
.sources{display:flex;align-items:center;gap:22px;font:500 19px/1.3 var(--mono);color:var(--col);margin-top:10px}
.sources span{white-space:nowrap}
footer{display:grid;align-items:center;grid-template-columns:1.3fr 1fr 1fr 1fr;gap:58px;border-top:3px solid #242635;padding-top:20px}
footer p{font-size:23px;line-height:1.48}
h4{font:650 40px/1.3 Handjet;margin-bottom:15px}
.guide{border-left:2px solid #c8c4bf;padding:0 30px 0 52px}
.chain{display:flex;align-items:center}
.chain b{border:2px solid currentColor;width:78px;border-radius:9px;background:color-mix(in srgb,currentColor 5%,#fffdf8);padding:8px}
.chain i{height:2px;background:#938c96;flex:1}
</style></head><body>
<div class="title">${read('atlas-logo.svg')}<div class="heading"><div class="over">НЕЙРОКАРТА <span>·</span> МЕХМАТ МГУ</div><h1>Дифференциальные уравнения</h1></div>
<div class="author">По лекциям и семинарам И. В. Асташовой<br>Механико-математический факультет МГУ<br>Первый и второй семестры</div>
<div class="key"><span><b>Л1</b> Лекции · часть 1</span><span><b>С1</b> Семинары · часть 1</span><span><b>Л2</b> Лекции · часть 2</span><span><b>С2</b> Семинары · часть 2</span>
<small>Число после точки обозначает страницу исходного PDF.</small></div></div>
<main>${groups}</main>
<footer><div><h4>Как читать карту</h4><p>Буква указывает раздел, цифра — тему в нем. Под каждой формулой дано пояснение. Подчеркнутый код ведет к связанной теме. Для повторения курса пройдите по одной из трех цепочек.</p></div>${paths}</footer>
</body></html>`;
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-extensions','--disable-background-networking','--no-first-run']});
 try{
 const page=await browser.newPage({viewport:{width:4494,height:3179}});
 await page.route('**/*',async r=>{const u=r.request().url();if(!u.startsWith(base))return r.abort();if(u===base)return r.fulfill({contentType:'text/html; charset=utf-8',body:html});return r.fulfill({path:path.join(dist,u.slice(base.length))})});
 page.on('pageerror',e=>{throw e});page.on('console',m=>{if(m.type()==='error')console.warn(m.text())});
 await page.emulateMedia({media:'print'});await page.goto(base);await page.evaluate(()=>document.fonts.ready);
 const layout=await page.evaluate(()=>{
  const $$=s=>[...document.querySelectorAll(s)],rect=e=>{const {x,y,width,height}=e.getBoundingClientRect();return [x,y,width,height]};
  [...$$('h2,h3,.formula')].forEach(el=>{
   const max=el.matches('h2')?el.closest('.cap').clientWidth-182:el.matches('h3')?el.parentNode.clientWidth-65:el.clientWidth-12;
   const measure=el.matches('.formula')?el.firstElementChild:el;
   for(let size=parseFloat(getComputedStyle(el).fontSize);size>18&&(measure.scrollWidth>max||measure.clientHeight>84);size--)el.style.fontSize=(size-1)+'px'
  });
  for(const el of $$('article')){
   const fit=()=>el.querySelector('.link').getBoundingClientRect().top-el.querySelector('p').getBoundingClientRect().bottom;
   const p=el.querySelector('p');
   for(let size=24;fit()<6&&size>20;size--)p.style.fontSize=(size-1)+'px';
   if(fit()<4||el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1)console.error([el.dataset.id,fit(),el.scrollHeight,el.clientHeight,el.scrollWidth,el.clientWidth].join(' '));
  }
  return {body:rect(document.body),nodes:$$('[data-id]').map(rect),targets:$$('[data-target]').map(el=>[+el.dataset.target,...rect(el)]),files:$$('[data-file]').map(el=>[el.dataset.file,+el.dataset.page,...rect(el)])}
 });
 fs.writeFileSync(path.join(__dirname,'poster-anchors.json'),JSON.stringify(layout));
 await page.pdf({path:path.join(__dirname,'poster-raw.pdf'),preferCSSPageSize:true,printBackground:true,tagged:false});
 console.log(layout.body,layout.nodes.length,layout.targets.length,layout.files.length);
 } finally {await browser.close()}
})();


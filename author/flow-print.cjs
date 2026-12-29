'use strict';
// Run with node author/flow-print.cjs. Only atlas-map.pdf is regenerated.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../dist');
const origin = 'http://127.0.0.1:8894/';

async function run() {
 const browser=await chromium.launch({
  executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless:true,args:['--disable-extensions','--disable-background-networking','--no-first-run']
 });
 try {
  const page=await browser.newPage({viewport:{width:2800,height:1900},locale:'ru-RU'});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/*',request=>{
   const url=request.request().url();
   if (!url.startsWith(origin)) return request.abort();
   const file=path.resolve(root,decodeURIComponent(new URL(url).pathname.slice(1))||'index.html');
   if(!file.startsWith(root+path.sep)||!fs.existsSync(file)) {
    errors.push('Missing local resource: '+file);
    return request.abort();
   }
   return request.fulfill({path:file});
  });
  await page.addInitScript(()=>localStorage.setItem('ode:appearance','light'));
  await page.goto(origin+'#map');
  await page.waitForSelector('.a0-paper .a0-cell .katex',{timeout:8000});
  await page.evaluate(()=>document.fonts.ready);
  await page.emulateMedia({media:'print'});
  await page.addStyleTag({content:`
   @page {size:1189mm 841mm;margin:0}
   *{print-color-adjust:exact;-webkit-print-color-adjust:exact}
   html,body{height:840.5mm!important;width:1188.5mm;margin:0;padding:0;background:white;
    overflow:hidden!important;display:block}
   #sheet{
    --base:white;--sheet:white;--ink:#142141;--pink:#af4504;--cyan:#005899;--gold:#805407;
    --lilac:#383ea6;--green:#006e77;--red:#ab2b25;
    position:absolute;top:0;left:0;transform-origin:0 0;color:var(--ink);
   }
   #sheet header{position:absolute;left:80px;right:80px;top:25px;height:85px;
    display:flex;align-items:center;justify-content:space-between;gap:28px;
    border-bottom:1.8px solid #263859;padding:0 0 15px;white-space:nowrap}
   #sheet h1{font:590 46px/1.06 var(--display);letter-spacing:-.015em;margin:0 0 6px}
   #sheet header p{font:450 14.2px/1.14 var(--mono);letter-spacing:-.031em;color:#3c4b65;margin:0}
   #sheet .key{display:grid;grid-template-rows:repeat(2,1fr);grid-template-columns:repeat(3,auto);
    gap:9px 48px;grid-auto-flow:column;font:560 16px var(--mono);letter-spacing:-.036em}
   #sheet .key span{display:flex;gap:12px;align-items:center;color:var(--zone)}
   #sheet .key b{display:inline-grid;place-items:center;width:26px;height:26px;color:white;
    background:var(--zone);font:620 16px var(--mono)}
   #sheet .a0-paper{top:112px;left:80px;background:none;transform:none!important;isolation:auto}
   #sheet .a0-cell,#sheet .a0-note{appearance:none;box-shadow:none;outline:0;transition:none}
   #sheet .a0-wires g{stroke-width:1.35;opacity:1}
   #sheet .a0-wires path{stroke-width:1.62}
   #sheet .a0-note{color:var(--zone);text-decoration:none;line-height:1.12}
   #sheet .a0-cell{background:color-mix(in srgb,var(--zone) 5%,white);border-color:var(--zone)}
   #sheet .a0-copy{gap:3px}
   #sheet .a0-name{min-height:21px;line-height:1.3}
   #sheet .a0-eq{display:flex;justify-content:center;align-items:center;min-height:34px}
   #sheet .a0-eq .katex{flex:none}
   #sheet .a0-key{background:color-mix(in srgb,var(--zone) 10%,white)}
   #sheet .a0-main{background:var(--zone);color:white}
   #sheet .a0-cell::after{position:absolute;left:11px;top:4px;content:attr(data-bookmark);
    font:600 10.7px/1 var(--mono);letter-spacing:.045em}
   #sheet .a0-key::after{left:14px}
  `});
  const info=await page.evaluate(async()=>{
   const diagram=document.querySelector('.a0-paper').cloneNode(true);
   diagram.className='a0-paper';
   diagram.querySelectorAll('.a0-lit,.a0-chosen').forEach(e=>e.classList.remove('a0-lit','a0-chosen'));
   const W=parseFloat(diagram.style.width),H=parseFloat(diagram.style.height);
   const pageWidth=W+160,scale=(1188.5*96/25.4)/pageWidth;
   document.title='Дифференциальные уравнения · Карта связей тем';
   const sheet=document.createElement('section');
   sheet.id='sheet';
   sheet.style.cssText='width:'+pageWidth+'px;height:'+(H+112)+'px;transform:scale('+scale+')';
   const labels=groups.map(([,name,,color],i)=>
    '<span style="--zone:var(--'+color+')"><b>'+'ABCDEF'[i]+'</b>'+name+'</span>').join('');
   sheet.innerHTML='<header><div><h1>Дифференциальные уравнения</h1>'+
    '<p>Нейрокарта · По лекциям и семинарам И. В. Асташовой · Мехмат МГУ</p>'+
    '</div><div class="key">'+labels+'</div></header>';
   sheet.append(diagram);
   document.body.replaceChildren(sheet);
   const all=s=>[...sheet.querySelectorAll(s)];
   const cards=all('.a0-cell'),notes=all('.a0-note'),boxes=all('.a0-copy > span');
   for(const node of cards){
    const i=Number(node.dataset.cell);
    node.dataset.bookmark='ABCDEF'[Math.floor(i/6)]+(1+i%6);
   }
   for(const box of boxes)box.style.removeProperty('font-size');
   await document.fonts.ready;
   // Size the original KaTeX DOM after the actual print fonts have loaded.
   for(const box of boxes){
    let px=parseFloat(getComputedStyle(box).fontSize);
    const width=()=>box.firstElementChild?.offsetWidth||box.scrollWidth;
    for(let n=0;n<3 && width()>box.clientWidth;n++){
     px*=((box.clientWidth-2)/width());
     box.style.fontSize=px+'px';
    }
   }
   const bounds=e=>e.getBoundingClientRect();
   const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>.1 &&
    Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>.1;
   const failures=[],items=[...cards,...notes,sheet.querySelector('header')];
   const name=e=>e.dataset.bookmark||e.innerText;
   const body=bounds(document.body);
   for(const note of notes){
    const collision=()=>items.some(other=>note!==other && overlap(bounds(note),bounds(other)));
    if(!collision())continue;
    const words=note.innerText.trim().split(/\s+/);
    if(words.length>1){
     const first=Math.ceil(words.length/2);
     note.replaceChildren(words.slice(0,first).join(' '),document.createElement('br'),words.slice(first).join(' '));
    }
   }
   for(const [i,e] of items.entries()){
    const r=bounds(e);
    if(r.left<0||r.right>body.right||r.top<0||r.bottom>body.bottom)failures.push('Outside paper: '+name(e));
    for(const p of items.slice(0,i))if(overlap(r,bounds(p)))failures.push(name(e)+' vs '+name(p));
   }
   for(const e of [...boxes,...cards,...all('.a0-caption,header,.key')]){
    if(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1)failures.push('Overflow: '+name(e).slice(0,12)+' '+e.scrollWidth+'/'+e.clientWidth+' × '+e.scrollHeight+'/'+e.clientHeight);
   }
   const formulas=all('.a0-eq .katex').length;
   if(cards.length!==36||formulas!==36||notes.length!==all('.a0-wires g').length||!notes.length)
    failures.push('Card, formula or connector count mismatch');
   return {nodes:cards.length,formulas,arrows:notes.length,failures};
  });
  if(errors.length||info.failures.length)throw Error([...errors,...info.failures].join('\n'));
  const pdf=await page.pdf({preferCSSPageSize:true,printBackground:true,tagged:false,displayHeaderFooter:false});
  const pages=(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length;
  if(pages!==1)throw Error('Expected one A0 page. Received '+pages);
  fs.writeFileSync(path.join(root,'atlas-map.pdf'),pdf);
  console.log('atlas-map.pdf',info,pdf.length,'bytes');
 } finally {await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});

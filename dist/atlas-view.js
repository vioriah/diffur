'use strict';

// The A0 print edition and the interactive sheet share the same A1–F6 addresses.
function showAtlas(key){
 const {W,H,nodes,edges}=atlasFlow(),letters='ABCDEF',code=i=>letters[Math.floor(i/6)]+(1+i%6);
 const tone=g=>'var(--'+groups[g][3]+')',style=g=>'style="--zone:'+tone(g)+'"';
 const abbreviations={lec:'Л1',book:'Л2',s1:'С1',s2:'С2'};
 const refs=t=>t.refs.map(([k,p])=>`<button data-pdf="${k}/${p}" aria-label="${docs[k]}, страница ${p}" title="${docs[k]}, страница ${p}">${abbreviations[k]} · ${p}</button>`).join('');
 const icons=[0,7,15,18,24,30].map(i=>atlasSymbol(i));
 function node({i,x,y,g,h,w,name,formula,caption,strong}){
  const t=ODE[i];
  return `<button data-cell="${i}" data-jump="${i}" class="a0-cell${caption?' a0-main':strong?' a0-key':''}" aria-label="${code(i)} · ${esc(t.name)}" title="${code(i)} · ${esc(t.name)}" style="--zone:${tone(g)};left:${x-w/2}px;top:${y-h/2}px;width:${w}px;height:${h}px">
   <span class="a0-heading">${atlasSymbol(i)}<span class="a0-copy"><span class="a0-name">${name}</span><span class="a0-eq">${tex(formula)}</span></span></span>
   ${caption?`<span class="a0-caption">${caption}</span>`:''}
  </button>`
 }
 function wire({a,b,p,long},i){
  const [x,y]=p.at(-1),[u,v]=p.at(-2),dir=Math.atan2(y-v,x-u)*180/Math.PI;
  return `<g data-wire="${i}" ${style(nodes[a].g)}><polyline ${long?'':'stroke-dasharray="9 4"'} points="${p.map(q=>q.join(',')).join(' ')}"/><path transform="translate(${x} ${y}) rotate(${dir})" d="M-8 -6L0 0L-8 6"/></g>`
 }
 function note({a,b,label,anchor:[x,y],note},i){
  return `<button class="a0-note" data-edge="${i}" aria-label="${esc(ODE[a].name)} → ${esc(ODE[b].name)}. ${esc(note)}" title="${esc(note)}" style="--zone:${tone(nodes[a].g)};left:${x}px;top:${y}px">${esc(label).replace('|','<br>')}</button>`
 }
 main.insertAdjacentHTML('beforeend',`<div class="a0-layout">
  <aside class="a0-index" aria-label="Навигация по листу A0"></aside>
  <div class="a0-window">
   <div class="a0-viewport dotted" tabindex="0" role="region" aria-label="Интерактивная карта A0. Меняйте масштаб колесиком или клавишами плюс и минус. Ноль вернет весь лист.">
    <div class="a0-paper" style="width:${W}px;height:${H}px">
     <svg class="a0-wires" aria-hidden="true" viewBox="0 0 ${W} ${H}">${edges.map(wire).join('')}</svg>
     ${edges.map(note).join('')}
     ${nodes.map(node).join('')}
     ${groups.map(([,name],g)=>`<button class="a0-area" data-region="${g}" style="--zone:${tone(g)};left:${555+1050*(g%2)}px;top:${268+496*Math.floor(g/2)}px">${name}</button>`).join('')}
    </div>
   </div>
   <button type="button" class="a0-toggle-labels"></button>
   <div class="a0-controls">
    <span>Выберите тему или подпись на стрелке</span>
    <div role="group" aria-label="Масштаб листа A0">
     <button data-scale-sheet="out" aria-label="Отдалить" title="Отдалить (−)">−</button>
     <output aria-label="Масштаб"></output>
     <button data-scale-sheet="in" aria-label="Приблизить" title="Приблизить (+)">+</button>
     <button data-scale-sheet="fit" title="Вписать весь лист (0)"><svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 7V2h5m6 0h5v5m0 6v5h-5m-6 0H2v-5"/><path d="M6 7h8v6H6z"/></svg>Вся карта</button>
    </div>
   </div>
  </div>
 </div>`);
 const shell=el('.a0-layout'),view=el('.a0-viewport'),paper=el('.a0-paper'),rail=el('.a0-index'),value=el('.a0-controls output'),hint=el('.a0-controls>span');
 const cells=all('.a0-cell'),wires=all('[data-wire]'),notes=all('[data-edge]'),labelToggle=el('.a0-toggle-labels');
 let labelsEnabled;
 function areaLabels(){
  const canShow=z<.6&&region<0,show=canShow&&(labelsEnabled??z<.32);
  labelToggle.hidden=!canShow;
  labelToggle.textContent=show?'Скрыть названия':'Показать названия';
  labelToggle.setAttribute('aria-pressed',String(show));
  paper.classList.toggle('a0-labelled',show);
  if(show)paper.style.setProperty('--labelZoom',Math.min(5.4,1/z))
 }
 labelToggle.onclick=()=>{labelsEnabled=!paper.classList.contains('a0-labelled');areaLabels()};
 let z=1,dx=0,dy=0,min=.1,region=-1,selected=-1,autoFit=true,scheduled=0;
 function sizeEquations(){
  if(!paper.isConnected)return;
  const targets=all('.a0-copy > span');
  for(const box of targets)box.style.removeProperty('font-size');
  const fits=targets.map(box=>{
   const size=parseFloat(getComputedStyle(box).fontSize);
   return Math.min(size,size*(box.clientWidth-2)/box.scrollWidth)
  });
  targets.forEach((box,i)=>box.style.fontSize=fits[i]+'px')
 }
 function illuminate(i,edgeIndex=-1){
  const near=new Set([i]),on=i>=0||edgeIndex>=0;
  edges.forEach(({a,b},j)=>{
   const lit=edgeIndex>=0?j===edgeIndex:(a===i||b===i);
   if(lit){near.add(a);near.add(b)}
   wires[j].classList.toggle('a0-lit',lit);
   notes[j].classList.toggle('a0-lit',lit)
  });
  cells.forEach((cell,j)=>cell.classList.toggle('a0-lit',near.has(j)));
  paper.classList.toggle('a0-tracing',on)
 }
 for(const b of [...cells,...notes]){
  const highlight=()=>illuminate(Number(b.dataset.cell??-1),Number(b.dataset.edge??-1));
  b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!e.buttons)highlight()};
  b.onpointerleave=()=>illuminate(selected);
  b.onfocus=()=>{if(b.matches(':focus-visible'))highlight()};
  b.onblur=()=>illuminate(selected)
 }
 function followEdge(j){
  const {a,b,note}=edges[j];
  goTo(b);
  el('.a0-reader h2').insertAdjacentHTML('afterend',`<div class="a0-path"><button data-jump="${a}">← ${esc(ODE[a].name)}</button><p>${esc(note)}</p></div>`);
  illuminate(-1,j)
 }
 function drawPanel(){
  const active=region>=0;
  shell.classList.toggle('a0-browse',active);
  rail.style.setProperty('--zone',active?tone(region):'var(--accent)');
  const back=`<button data-scale-sheet="fit" aria-label="Все разделы">← Разделы</button>`;
  const prev=selected-1,next=selected+1;
  const head=`<div class="a0-rail-title">${!active?'<strong>Разделы</strong><span>36 тем</span>':back+
    (selected<0?'<span>'+letters[region]+'1 — '+letters[region]+'6</span>':`<div><button data-jump="${prev}" ${prev<0?'disabled':''} aria-label="Предыдущая тема">‹</button><b>${code(selected)}</b><button data-jump="${next}" ${next===ODE.length?'disabled':''} aria-label="Следующая тема">›</button></div>`)}
  </div>`;
  if(!active){
   rail.innerHTML=head+`<div class="a0-list">${groups.map(([,name],g)=>`<button data-region="${g}" ${style(g)}>${icons[g]}<span><b>${letters[g]}</b>${name}</span></button>`).join('')}</div>`
  }else if(selected<0){
   rail.innerHTML=head+`<h2>${groups[region][1]}</h2><div class="a0-list a0-list-topics">${ODE.slice(region*6,region*6+6).map((t,i)=>`<button data-jump="${region*6+i}"><span><b>${code(region*6+i)}</b>${esc(t.name)}</span></button>`).join('')}</div>`
  }else{
   const t=ODE[selected],neighbors=edges.filter(e=>e.a===selected||e.b===selected);
   rail.innerHTML=head+`<div class="a0-reader">
    <h2>${esc(t.name)}</h2>
    <div class="a0-formula">${tex(t.formula)}</div>
    <div class="a0-actions">${linked('topic/'+t.id,'Лекция','btn primary')}${linked('task/'+t.id,'Задача')}<button data-pack="${t.id}" class="btn">На доску</button></div>
    <p><b>Обратите внимание</b>${math(t.trap)}</p>
    <div class="a0-refs" aria-label="Страницы конспектов">${refs(t)}</div>
    <div class="a0-tools">${linked('lab/'+labFor(t),'~* Опыт','')}${linked('map/links/'+t.id,'o-o Связи тем','')}</div>
    ${neighbors.map(e=>{const j=e.a===selected?e.b:e.a;return `<button class="a0-next" data-jump="${j}" ${style(nodes[j].g)}>${e.a===selected?'→':'←'} ${code(j)} · ${esc(ODE[j].name)}<small>${esc(e.label.replace('|',' '))}</small></button>`}).join('')}
   </div>`
  }
  rail.scrollTop=0;
  for(const [i,cell] of cells.entries())cell.classList.toggle('a0-chosen',i===selected);
  illuminate(selected);
  hint.textContent=active?'Перетащите лист или измените масштаб':'Выберите тему или подпись на стрелке';
 }
 function clamp(v,a,b){return Math.min(Math.max(v,a),b)}
 function measure(){
  const pad=view.clientWidth<580?14:34;
  min=Math.max(.01,Math.min((view.clientWidth-pad)/W,(view.clientHeight-pad)/H))
 }
 function paint(){
  const w=view.clientWidth,h=view.clientHeight;
  const limit=(delta,v,dim)=>dim*z<=v?(v-dim*z)/2:clamp(delta,v-dim*z-Math.min(v*.32,240),Math.min(v*.32,240));
  dx=limit(dx,w,W);dy=limit(dy,h,H);
  paper.style.transform=`translate(${dx}px,${dy}px) scale(${z})`;
  paper.classList.toggle('a0-overview',z<.59);
  areaLabels();
  value.textContent=Math.round(z*100)+'%';
  el('[data-scale-sheet=out]').disabled=z<=min+.00001;
  el('[data-scale-sheet=in]').disabled=z>=2.3;
 }
 function zoom(k,x=view.clientWidth/2,y=view.clientHeight/2){
  const nz=clamp(k,min,2.3);
  dx=x-(x-dx)*nz/z;dy=y-(y-dy)*nz/z;z=nz;autoFit=false;
  if(z<=min+.00001&&region>=0){focusPart();return}
  paint()
 }
 function place(){
  measure();
  const w=view.clientWidth,h=view.clientHeight;
  if(region<0){z=min;dx=dy=0}
  else if(selected>=0){
   const n=nodes[selected];
   z=clamp(Math.min((w-24)/n.w,(h-26)/n.h,1.06),min,1.65);
   dx=w/2-n.x*z;dy=h/2-n.y*z
  }else{
   const area=nodes.filter(n=>n.g===region);
   const x=Math.min(...area.map(n=>n.x)),y=Math.min(...area.map(n=>n.y));
   z=clamp(Math.min((w-28)/1000,(h-26)/466,1.24),min,1.65);
   dx=w/2-(x+350)*z;dy=h/2-(y+124)*z
  }
  paint()
 }
 function focusPart(g=-1,i=-1){
  const restore=rail.contains(document.activeElement)&&document.activeElement.matches(':focus-visible');
  region=g;selected=i;autoFit=true;drawPanel();place();
  if(restore)rail.querySelector('button')?.focus({preventScroll:true})
 }
 function goTo(i){if(i>=0&&i<ODE.length)focusPart(Math.floor(i/6),i)}
 function scale(action){
  if(action==='fit')focusPart();
  else zoom(action==='in'?z*1.5:z/1.5)
 }
 shell.addEventListener('click',ev=>{
  const b=ev.target.closest('button'),cell=ev.target.closest('.a0-cell');
  if(!b&&!cell)return;
  if(b?.dataset.pdf||b?.dataset.pack)return;
  const data=b?.dataset||{};
  if(data.edge!==undefined)followEdge(+data.edge);
  else if(data.region!==undefined)focusPart(+data.region);
  else if(data.jump!==undefined)goTo(+data.jump);
  else if(data.scaleSheet)scale(data.scaleSheet);
  else if(cell)goTo(+cell.dataset.cell)
 });
 view.addEventListener('wheel',ev=>{
  ev.preventDefault();
  const r=view.getBoundingClientRect();
  zoom(z*Math.exp(-clamp(ev.deltaY*(ev.deltaMode===1?18:1),-190,190)*.0025),ev.clientX-r.left,ev.clientY-r.top)
 },{passive:false});
 const fingers=new Map();
 let dragged=false,origin;
 const centroid=()=>{
  const [a,b]=fingers.values(),r=view.getBoundingClientRect();
  return {x:(a.x+(b||a).x)/2-r.left,y:(a.y+(b||a).y)/2-r.top,d:b?Math.hypot(b.x-a.x,b.y-a.y):0}
 };
 view.onpointerdown=e=>{
  if(e.button!==0||fingers.size>=2)return;
  if(!fingers.size){dragged=false;origin={x:e.clientX,y:e.clientY}}
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(fingers.size>1)dragged=true;
  e.target.setPointerCapture(e.pointerId)
 };
 view.onpointermove=e=>{
  if(!fingers.has(e.pointerId))return;
  if(!dragged&&Math.hypot(e.clientX-origin.x,e.clientY-origin.y)<5)return;
  const last=centroid();dragged=true;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const cur=centroid();
  view.classList.add('a0-moving');
  dx+=cur.x-last.x;dy+=cur.y-last.y;
  if(last.d>1)zoom(z*cur.d/last.d,cur.x,cur.y);
  else {autoFit=false;paint()}
 };
 view.onlostpointercapture=view.onpointercancel=view.onpointerup=e=>{
  fingers.delete(e.pointerId);
  if(!fingers.size)view.classList.remove('a0-moving')
 };
 view.addEventListener('click',ev=>{if(dragged&&ev.detail){ev.preventDefault();ev.stopPropagation()}},true);
 view.onkeydown=ev=>{
  const v=ev.key;
  if(['0','Escape','+','=','-'].includes(v)){ev.preventDefault();scale(v==='+'||v==='='?'in':v==='-'?'out':'fit')}
  if(v.startsWith('Arrow')){
   ev.preventDefault();autoFit=false;
   dx+=({ArrowLeft:105,ArrowRight:-105})[v]||0;dy+=({ArrowUp:105,ArrowDown:-105})[v]||0;paint()
  }
 };
 const resize=new ResizeObserver(()=>{
  cancelAnimationFrame(scheduled);scheduled=requestAnimationFrame(()=>{if(autoFit)place();else{measure();z=Math.max(z,min);paint()}})
 });
 resize.observe(view);
 const id=ODE.findIndex(t=>t.id===key);
 if(id>=0)goTo(id);else focusPart();
 sizeEquations();document.fonts.ready.then(sizeEquations);
 finishView=()=>{resize.disconnect();cancelAnimationFrame(scheduled)}
}

'use strict';
const connections=[
 ['ode','cauchy','Начальная точка выбирает кривую поля.'],['ode','separate','Если наклон раскладывается в произведение, переменные можно разделить.'],['ode','homogeneous','У однородного уравнения наклон постоянен вдоль луча.'],['separate','homogeneous','После замены на отношение переменных уравнение разделяется.'],['separate','linear','В однородном линейном случае переменные разделяются.'],['linear','bernoulli','Степенная замена сводит Бернулли к линейному уравнению.'],['cauchy','existence','Теорема Пикара дает достаточные условия единственности.'],['cauchy','extension','Определив решение вблизи точки, выясняют, как далеко оно продолжается.'],
 ['exact','factor','Множитель помогает получить полный дифференциал.'],['linear','factor','Множитель превращает левую часть в производную произведения.'],['existence','gronwall','Интегральная оценка разности решений дает единственность.'],['gronwall','extension','Априорная оценка помогает исключить уход на бесконечность за конечное время.'],['existence','implicit','Когда производную можно выразить локально, применима теория нормальной формы.'],['implicit','reduce','Вместо производной вводится новая переменная.'],['reduce','system','Последовательные производные становятся координатами состояния.'],['reduce','basis','Известное ненулевое решение позволяет понизить порядок линейного уравнения.'],
 ['wronsky','basis','Ненулевой вронскиан подтверждает независимость решений.'],['basis','roots','Характеристические корни дают базис для постоянных коэффициентов.'],['basis','variation','Базис однородной задачи нужен для вариации постоянных.'],['roots','forcing','Кратность корня определяет поправку при резонансе.'],['forcing','variation','Подбор и вариация дают два способа найти частное решение.'],['linear','variation','Простейший случай вариации возникает уже в первом порядке.'],['system','eliminate','Исключение возвращает систему к скалярному уравнению.'],['system','integral','Постоянная вдоль решения величина ограничивает движение.'],['system','exponent','Экспонента постоянной матрицы задает поток линейной системы.'],['exponent','euler','На собственном направлении матричная экспонента действует как скалярная.'],['euler','sysvar','Независимые решения собирают в фундаментальную матрицу.'],['exponent','sysvar','При постоянной матрице ее экспонента служит фундаментальной матрицей.'],['roots','euler','Общие показатели экспонент определяются собственными значениями.'],['variation','sysvar','В системе коэффициенты частного решения образуют вектор.'],
 ['phase','classify','Спектр определяет геометрию невырожденных линейных портретов.'],['phase','nonlinear','Особые точки разбивают фазовую плоскость на области движения.'],['nonlinear','cycle','Замкнутые изолированные орбиты требуют исследования вдали от равновесия.'],['phase','energy','Уровни энергии показывают возможные траектории маятника.'],['classify','stability','По направлению движения судят о поведении при малых возмущениях.'],['nonlinear','approx','Матрица Якоби задает линейное приближение.'],['cycle','stability','Близкие траектории могут притягиваться к циклу.'],['integral','energy','Сохранение энергии дает первый интеграл.'],['system','phase','Две координаты состояния образуют фазовую плоскость.'],['stability','approx','Линеаризация проверяет поведение вблизи равновесия.'],['stability','lyapunov','Знакоопределенная функция дает прямой способ доказать устойчивость.'],['approx','lyapunov','В критических случаях полезна функция Ляпунова.'],['energy','lyapunov','Энергия часто подходит в качестве функции Ляпунова.'],['param','sysvar','Уравнение в вариациях является линейной системой.'],['param','gronwall','Оценки малых возмущений связывают параметр и решение.'],
 ['transport','quasi','В квазилинейном случае характеристики зависят от самой неизвестной функции.'],['transport','data','Начальные значения переносятся вдоль характеристик.'],['quasi','data','Нехарактеристичность позволяет локально восстановить график решения.'],['integral','transport','Первый интеграл характеристической системы дает решение однородного уравнения.'],['system','transport','Вдоль характеристик уравнение сводится к системе ОДУ.'],['cauchy','data','Начальная кривая обобщает задание данных в точке.']
];
const allEdges=()=>connections.concat(obj('edges',[]));
function showNetwork(mode,key){
 const focus=topic(key||get('last')),isLinks=mode==='links',isRoute=mode==='routes',isAtlas=!mode||mode==='a0';
 main.innerHTML=`<div class="toolbar netnav">${[['map','Карта A0'],['map/node','Схема<span> связей</span>'],['map/routes','Маршруты'],['map/links/'+focus.id,'Связи<span> тем</span>']].map(([href,label],i)=>`<a href="#${href}" ${[isAtlas,!isRoute&&!isLinks&&!isAtlas,isRoute,isLinks][i]?'aria-current="page"':''}>${label}</a>`).join('')}
 <span class="push"></span>${!isRoute&&!isAtlas?'<button id="addEdge">+ Добавить связь</button>':''}${!isAtlas?linked('check/'+focus.id,'Самопроверка','textlink'):''}<a class="a0print" href="atlas-map.pdf" target="_blank" rel="noopener" title="Открыть печатную карту в PDF"><span>Печать A0 · </span>PDF ↗</a></div>`;
 if(isAtlas){showAtlas(key);return}
 if(isRoute){main.insertAdjacentHTML('beforeend','<div id="routes"></div>');showRoutes(el('#routes'));return}
 el('#addEdge').onclick=()=>addEdge(focus);
 if(isLinks){showLinks(focus);return}
 main.insertAdjacentHTML('beforeend',`<div id="network"><div id="field" class="dotted"><div id="world"><svg id="threads" aria-hidden="true"></svg><div id="points"></div></div>
 <div class="mapcontrols"><button class="btn" id="level"></button><button class="btn" id="pulse">▷ Импульс</button><button class="btn" id="resetGraph">Сбросить</button></div>
 <div class="zoom"></div></div><aside id="peek"></aside></div>`);
 const host=el('#field'),world=el('#world'),threads=el('#threads'),nodes=el('#points');
 el('.zoom').innerHTML=`${iconBtn('increase','+','Приблизить')}${iconBtn('decrease','−','Отдалить')}${iconBtn('fit','[·]','Вписать карту')}`;
 const tall=()=>host.clientWidth<640;
 let depth=!!key,selected=depth?focus.id:null,models=[],edges=[],dx=0,dy=0,z=1,drag=null,frame,timer;
 const state=new Map();
 function drawModel(){
  const old=obj(depth?'pos2':'pos1',{});
  models=depth?ODE.map((t,i)=>{
   const g=Math.floor(i/6),j=i%6,ox=(g%3-1)*570,oy=(Math.floor(g/3)-.5)*485;
   return {id:t.id,x:ox+(j%2-.5)*246,y:oy+(Math.floor(j/2)-1)*120,label:t.id==="roots"?"Корни многочлена":t.name,group:t.group,c:groups[g][3],icon:groups[g][2]}
  }):groups.map(([id,name,icon,c],i)=>({id,label:name,c,icon,x:tall()?[-127,127,148,127,-127,-148][i]:[-345,-60,300,337,25,-310][i],y:tall()?[-277,-277,-117,277,277,117][i]:[-110,-208,-125,113,213,118][i]}));
  if(!depth)models.push({id:'all',label:'Дифференциальные уравнения',c:'pink',x:0,y:0,icon:'y′'});
  for(const m of models){if(old[m.id])Object.assign(m,{x:old[m.id][0],y:old[m.id][1]})}
  edges=[];
  for(let [a,b] of allEdges()){
   if(!depth){a=topic(a).group;b=topic(b).group}
   if(a===b)continue;const old=edges.find(e=>[e.a,e.b].includes(a)&&[e.a,e.b].includes(b));if(old)old.n++;else edges.push({a,b,n:1})
  }
  if(!depth)for(let [id] of groups)edges.push({a:'all',b:id,n:3});
  nodes.innerHTML=models.map(m=>`<button data-pt="${m.id}" class="point ${depth?'leaf':''}" style="--tone:var(--${m.c})" aria-label="${m.label}"><i>${m.icon}</i><span>${m.label}</span></button>`).join('');
  models.forEach(m=>{m.el=el(`[data-pt="${m.id}"]`);m.el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(m.id)}}});
  threads.innerHTML=edges.map((e,i)=>`<path id="wire${i}" fill="none"/>`).join('');
  el('#level').textContent=depth?'К разделам':'Все понятия';position();info();fit()
 }
 function position(){
  const near=new Set();
  edges.forEach(({a,b,n},i)=>{
   const m=models.find(t=>t.id===a),v=models.find(t=>t.id===b),wire=el('#wire'+i);if(!m||!v)return;
   const connected=[a,b].includes(selected);if(connected){near.add(a);near.add(b)}
   let curve=((m.x<v.x?1:-1)*(i%2?1:-1))*(depth?15:24);
   wire.setAttribute('d',`M${m.x} ${m.y} Q${(m.x+v.x)/2+curve} ${(m.y+v.y)/2+curve} ${v.x} ${v.y}`);
   wire.style.setProperty('stroke','var(--'+(b===selected?v.c:m.c)+')');wire.style.strokeWidth=(depth?2.6:2+n*1.1)+(connected?2:0);
   wire.style.opacity=selected?(connected?.9:.10):depth?.42:.52;
   wire.classList.toggle('live',connected)
  });
  for(const m of models){m.el.style.left=m.x+'px';m.el.style.top=m.y+'px';m.el.classList.toggle('quiet',!!selected&&!near.has(m.id)&&m.id!==selected);m.el.setAttribute('aria-pressed',m.id===selected)}
 }
 function transform(){world.style.transform=`translate(${dx}px,${dy}px) scale(${z})`}
 function zoom(k,x=0,y=0){let nz=Math.max(.14,Math.min(3.2,k));dx=x+(dx-x)*nz/z;dy=y+(dy-y)*nz/z;z=nz;transform()}
 function fit(){
  let w=host.clientWidth,h=host.clientHeight;
  let xs=models.map(t=>t.x),ys=models.map(t=>t.y),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  z=Math.min((w-(depth&&!tall()?106:24))/(maxX-minX+235),Math.max(50,h-116)/(maxY-minY+127),depth?1.2:1.44);
  if(depth&&w<660)z=Math.max(z,.77);
  dx=-(maxX+minX)/2*z;dy=15-(maxY+minY)/2*z;
  if(depth&&selected&&z*(maxX-minX+220)>w){const m=models.find(t=>t.id===selected);if(m){dx=-m.x*z;dy=-m.y*z}}
  transform()
 }
 function info(){
  const aside=el('#peek');aside.className=selected?'chosen':'';
  const t=depth&&selected?topic(selected):null,g=groupBy(selected);
  if(t){
   let links=allEdges().filter(([a,b])=>a===t.id||b===t.id);
   aside.innerHTML=`<div class="eyebrow">${groupBy(t.group)[1]}</div><h2>${t.name}</h2><div class="equation">${tex(t.formula)}</div><p>${math(t.lead)}</p><div class="buttons">${linked('topic/'+t.id,'Лекция','btn primary')}${linked('task/'+t.id,'Задача')}${linked('map/links/'+t.id,'Связи · '+links.length)}</div>
   <div class="neighbors">${links.map(([a,b])=>{const v=topic(a===selected?b:a);return `<button data-other="${v.id}">${v.name}</button>`}).join('')}</div>`;
  }else if(g){
   aside.innerHTML=`<div class="eyebrow">Раздел</div><h2>${g[1]}</h2><div class="neighbors">${ODE.filter(t=>t.group===g[0]).map(t=>`<button data-other="${t.id}">${t.name}</button>`).join('')}</div>`
  }else{
   aside.innerHTML=`<div class="eyebrow">${ODE.length} понятий · ${allEdges().length} связей</div><h2>Карта связей</h2><p>Выберите раздел или понятие. «Импульс» покажет связанные темы.</p><div class="neighbors">${groups.map(([id,n,s,c])=>`<button data-group="${id}" style="color:var(--${c})"><i>${s}</i>${n}</button>`).join('')}</div>`
  }
  if(selected)aside.insertAdjacentHTML('afterbegin','<button aria-label="Закрыть карточку" id="hidePeek">×</button>');
  aside.scrollTop=0;
  aside.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='hidePeek')pick(null);if(b.dataset.group){depth=false;selected=b.dataset.group;drawModel()}if(b.dataset.other){selected=b.dataset.other;depth=true;drawModel();let m=models.find(t=>t.id===selected);z=Math.max(z,.85);dx=-m.x*z;dy=-m.y*z;transform()}};
  el('#addEdge').onclick=()=>addEdge(t||focus)
 }
 function pick(id){
  if(id==='all'){depth=true;selected=null;drawModel();return}
  selected=id;position();info()
 }
 el('#level').onclick=()=>{depth=!depth;selected=null;drawModel()};
 el('#resetGraph').onclick=()=>{set(depth?'pos2':'pos1','{}');selected=null;drawModel()};
 el('#pulse').onclick=()=>{if(!selected)pick(depth?focus.id:'start');clearTimeout(timer);host.classList.remove('pulse');void host.offsetWidth;host.classList.add('pulse');timer=setTimeout(()=>host.classList.remove('pulse'),3100)};
 el('.zoom').onclick=e=>{let k=e.target.closest('button')?.dataset.act;if(k==='fit')fit();if(k==='increase'||k==='decrease')zoom(z*(k==='increase'?1.25:.8))};
 const center=e=>{let r=host.getBoundingClientRect();return [e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2]};
 host.onwheel=e=>{e.preventDefault();zoom(z*Math.exp(-e.deltaY*.0015),...center(e))};
 const span=()=>{const [[x,y],[X,Y]]=[...state.values()];return [Math.hypot(X-x,Y-y),(x+X)/2,(y+Y)/2]};
 host.onpointerdown=e=>{
  if(e.target.closest('.zoom,.mapcontrols')||e.button!==0)return;
  const p=center(e);host.setPointerCapture(e.pointerId);state.set(e.pointerId,p);
  const id=e.target.closest('[data-pt]')?.dataset.pt;
  drag={m:models.find(t=>t.id===id),p,x:dx,y:dy};
  if(drag.m){drag.x=drag.m.x;drag.y=drag.m.y}
  if(state.size===2)drag={pinch:span()}
 };
 host.onpointermove=e=>{
  if(!drag||!state.has(e.pointerId))return;
  let p=center(e);state.set(e.pointerId,p);
  if(drag.pinch){if(state.size>=2){let [len,x,y]=span(),[l,X,Y]=drag.pinch;dx+=x-X;dy+=y-Y;zoom(z*len/Math.max(1,l),x,y);drag.pinch=[len,x,y]}return}
  const u=p[0]-drag.p[0],v=p[1]-drag.p[1];if(!drag.moved&&Math.hypot(u,v)<4)return;drag.moved=true;
  if(drag.m){drag.m.x=drag.x+u/z;drag.m.y=drag.y+v/z;position()}else{dx=drag.x+u;dy=drag.y+v;transform()}
 };
 host.onpointerup=host.onpointercancel=e=>{
  if(!state.has(e.pointerId))return;state.delete(e.pointerId);
  if(drag&&!drag.pinch&&e.type==='pointerup'){
   if(!drag.moved)pick(drag.m?.id||null);
   else if(drag.m)set(depth?'pos2':'pos1',JSON.stringify(Object.fromEntries(models.map(t=>[t.id,[t.x,t.y]]))))
  }
  if(!state.size)drag=null
 };
 drawModel();const ro=new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(fit)});ro.observe(host);
 finishView=()=>{clearTimeout(timer);ro.disconnect();cancelAnimationFrame(frame)}
}
function addEdge(t){
 const options=x=>ODE.map(v=>`<option value="${v.id}" ${x===v.id?'selected':''}>${groupBy(v.group)[1]} · ${v.name}</option>`).join('');
 openBox('Добавить связь',`<form id="edgeForm"><label>Первая тема<select name="one">${options(t.id)}</select></label><label>Вторая тема<select name="two">${options(ODE.find(v=>v.group!==t.group).id)}</select></label><label>Что их связывает?<textarea name="why" maxlength="450" required rows="3"></textarea></label><div role="status"></div><button class="btn primary">Сохранить связь</button></form>`);
 el('#edgeForm').onsubmit=e=>{
  e.preventDefault();let {one:a,two:b,why:s}=Object.fromEntries(new FormData(e.target));
  if(!s.trim()||a===b||allEdges().some(([x,y])=>x===a&&y===b||x===b&&y===a)){e.target.querySelector('div').textContent='Выберите две разные темы без прямой связи и напишите пояснение.';return}
  set('edges',JSON.stringify([...obj('edges',[]),[a,b,s.trim()]]));pop.close();if(location.hash==='#map/links/'+a)render();else location.hash='map/links/'+a
 }
}
function showLinks(t){
 main.insertAdjacentHTML('beforeend',`<div class="linkscroll"><div class="paper"><div class="eyebrow">${groupBy(t.group)[1]}</div><h1>${t.name}</h1><div class="buttons">${linked('topic/'+t.id,'Лекция')}${linked('map/node/'+t.id,'На карте')}<select aria-label="Выбрать тему" id="which">${ODE.map(v=>`<option value="${v.id}" ${t===v?'selected':''}>${v.name} · ${groupBy(v.group)[1]}</option>`).join('')}</select></div><div class="equation">${tex(t.formula)}</div>
 ${allEdges().map(([a,b,why],i)=>{
 if(a!==t.id&&b!==t.id)return '';const v=topic(a===t.id?b:a);
 return `<section class="relation"><div><a href="#map/links/${v.id}" style="color:var(--${groupBy(v.group)[3]})">o-o ${v.name}</a><p>${esc(why)}</p><div class="buttons">${linked('topic/'+v.id,'Открыть тему','textlink')}${i>=connections.length?`<button data-unlink="${i-connections.length}" class="textlink">Удалить свою связь</button>`:''}</div></div><div class="equation">${tex(v.formula)}</div></section>`
 }).join('')}</div></div>`);
 el('#which').onchange=e=>location.hash='map/links/'+e.target.value;
 all('[data-unlink]').forEach(b=>b.onclick=()=>{const e=obj('edges',[]);e.splice(+b.dataset.unlink,1);set('edges',JSON.stringify(e));render()})
}

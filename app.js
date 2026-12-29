'use strict';
const el=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)],root=document.documentElement,
 topbar=el('#top'),main=el('#main'),pop=el('#pop'),board=el('#board');
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[m]));
window.tex=(s)=>katex.renderToString(s,{throwOnError:false,strict:'ignore',maxExpand:500,maxSize:10,trust:false});
window.math=s=>String(s??'').split(/(\$[^$]+\$)/g).map((v,i)=>i%2?tex(v.slice(1,-1)):esc(v).replace(/^([.,!?])/,'\u2060$1')).join('');
const get=(k,df='')=>{try{return localStorage.getItem('ode:'+k)??df}catch{return df}};
function set(k,v){try{localStorage.setItem('ode:'+k,v)}catch{message('Браузер не сохранил изменения. Проверьте доступное место.')}}
function obj(k,def){try{return JSON.parse(get(k))??def}catch{return def}}
let statusTimer;
function message(s){let out=el('#msg');out.hidden=false;out.textContent=s;clearTimeout(statusTimer);statusTimer=setTimeout(()=>out.hidden=true,3200)}
const groups=[
 ['start','Первый порядок','y′','pink'],['theory','Теория решений','∃','cyan'],['higher','Высшие порядки','yⁿ','gold'],
 ['systems','Системы','Ẋ','lilac'],['phase','Фазовые портреты','φ','green'],['pde','Устойчивость и УЧП','∂','red']
];
const groupBy=id=>groups.find(g=>g[0]===id),topic=id=>ODE.find(t=>t.id===id)||ODE[0],docs={lec:'Лекции · Часть 1',s1:'Семинары · Часть 1',book:'Лекции · Часть 2',s2:'Семинары · Часть 2'};
const navs=[['topic','=|=','Лекции','pink'],['map','o-O','Карта','cyan'],['lab','~>>','Представь себе','lilac'],['bank','(?)','Задачи','gold'],['board','[#]','Доска','green']];
const brand=`<a class="brand" href="#home" aria-label="Нейрокарта · Главная">${flare()}<svg class="brandNet" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17Q16 28 25 10L45 29Q28 18 21 39Z" fill="var(--ink)" stroke="var(--accent)" stroke-width="2.2"/><path d="M8.5 22.5Q20 26 30 15M14.5 29Q25 24 35 19.5M20 35Q29 23 40 24.5M9 20Q19 31 25 33M15 19Q24 27 31 28M20.5 16Q28 22 38 26" stroke="var(--accent)" stroke-width="1.55"/><path d="M3 17L25 10L45 29L21 39Z" stroke="var(--base)" stroke-width="1.3" stroke-dasharray="1 4"/><g stroke="var(--base)" stroke-width="1.3" fill="var(--cyan)"><circle cx="3.7" cy="17.2" r="3.5"/><circle cx="25" cy="10" r="3.5"/><circle cx="44.3" cy="29" r="3.5"/><circle cx="21" cy="38.7" r="3.5"/></g></svg>Нейрокарта</a>`;
const iconBtn=(cmd,tag,label)=>`<button class="icon" data-act="${cmd}" title="${label}" aria-label="${label}">${tag}</button>`;
const skins={acid:'Acidcore',dark:'Темная',light:'Светлая'};
const nextSkin=()=>({acid:'dark',dark:'light',light:'acid'})[root.dataset.lily];
const themeButton=()=>iconBtn('theme',root.dataset.lily==='light'?'☾':'✶','Сменить тему · '+skins[nextSkin()]);
const toolsBar=()=>iconBtn('settings',(current==='home'?chips(activeInk().bar):'')+'@','Оформление')+themeButton();
const linked=(path,text,cls='btn')=>`<a class="${cls}" href="#${path}">${text}</a>`;
const navBar=active=>navs.map(([id,sym,label,color])=>`<a href="#${id==='topic'?'topic/'+topic(get('last')).id:id}" style="--tone:var(--${color})" ${active===id?'aria-current="page"':''}><i>${esc(sym)}</i>${label}</a>`).join('');
let finishView=()=>{},path=[],pending=[],current='';
function openBox(title,content,cls=''){
 if(pop.open)pop.close();
 pop.className=cls;pop.innerHTML=`<div class="pop-head"><h2 id="pop-title">${esc(title)}</h2>${iconBtn('close','×','Закрыть')}</div><div class="pop-body">${content}</div>`;
 pop.setAttribute('aria-labelledby','pop-title');pop.showModal();pop.querySelector('[autofocus]')?.focus()
}
pop.addEventListener('click',e=>{if(e.target===pop&&!(e.clientX>=pop.getBoundingClientRect().left&&e.clientX<pop.getBoundingClientRect().right&&e.clientY>=pop.getBoundingClientRect().top&&e.clientY<pop.getBoundingClientRect().bottom))pop.close()});
function themeChange(next){
 if(next)root.dataset.lily=next;
 const mode=root.dataset.lily;
 set('appearance',mode);
 el('meta[name="theme-color"]').content=getComputedStyle(root).getPropertyValue('--bg').trim();
 all('[data-act=theme]').forEach(b=>b.outerHTML=themeButton());

 board.contentWindow?.boardTheme?.(mode);
 window.dispatchEvent(new Event('ode-theme'));
 if(pop.open&&pop.classList.contains('appearance'))updateSettings()
}
function paintPreview(c){
 const mix=+get('mix',56)/100;
 if(root.dataset.lily==='acid')paintCover(c,mix);
 else lorenz(c,28,mix,true);
}
function updateSettings(){
 const p=activeInk();
 for(const item of all('.settings [data-theme]')){
  const a=item.dataset;
  item.setAttribute('aria-pressed',a.theme===root.dataset.lily);
 }
 el('.settings .artName').textContent=p.name;
 el('.settings .inkstrip').innerHTML=chips(p.bar);
 const c=el('#mixPreview');requestAnimationFrame(()=>{if(c.isConnected&&pop.open)paintPreview(c)});
}
function settings(){
 openBox('Оформление',`<div class="settings">
 <div class="setModes">${Object.entries(skins).map(([m,n])=>`<button data-theme="${m}">${n}</button>`).join('')}</div>
 <div class="previewArt"><canvas id="mixPreview" aria-hidden="true"></canvas><span class="artName"></span><div class="inkstrip"></div></div>
 <label class="scale">Линии<input type="range" min="0" max="100" id="mix" aria-label="Доля ASCII на обложке" value="${get('mix',56)}">ASCII</label>
 <label class="scale">Текст<input type="range" min="90" max="124" step="2" id="textsize" value="${get('size',100)}"><output>${get('size',100)}%</output></label>
 <div class="inkFooter"><button class="textlink" id="inkReset">Сбросить</button><button class="btn primary" data-act="close">Готово</button></div></div>`,'appearance');
 const scale=el('#textsize'),mix=el('#mix');
 scale.oninput=()=>{set('size',scale.value);scale.nextElementSibling.value=scale.value+'%';root.style.fontSize=scale.value+'%';window.dispatchEvent(new Event('ode-theme'))};
 let frame=0;
 mix.oninput=()=>{
  set('mix',mix.value);cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
   window.dispatchEvent(new Event('ode-theme'));const c=el('#mixPreview');
   if(c&&pop.open)paintPreview(c)
  })
 };
 el('#inkReset').onclick=()=>{
  mix.value=56;set('mix',56);
  scale.value=100;scale.oninput();themeChange('acid')
 };
 updateSettings()
}
function home(){
 main.innerHTML=`<section class="cover"><div class="sky"></div><div class="figure"><canvas id="butterfly" aria-hidden="true"></canvas></div>
 <div class="coverTop">${brand}<div class="tools"><a class="ac-entry" href="#academy" title="Мод · Академка">Академка${phaseArrow}</a>${toolsBar()}</div></div>
 <div class="lead"><h1><span data-label="Дифференциальные">Дифференциальные</span><br><span data-label="уравнения">уравнения</span></h1><p>Чуть сдвинем начальную точку.<br>Как изменится траектория?</p>
 <nav aria-label="Оглавление" class="chapters">${navBar()}</nav></div>
 <a class="caption" href="#lab/lorenz"><i>∿</i> Аттрактор Лоренца<span class="constants">σ = 10　ρ = 28　β = 8/3</span></a></section>`;
 const c=el('#butterfly');let raf;
 const head=el('.coverTop'), cover=el('.cover');
 head.insertAdjacentHTML('beforeend','<span class="coverSig">МЕХМАТ МГУ '+flare()+' ДИФФУРЫ</span>');
 cover.insertAdjacentHTML('beforeend','<div class="coverMark" aria-hidden="true"><i></i>МГУ &nbsp; / &nbsp; ОДУ + УЧП</div>');
 all('.chapters a').forEach((a,i)=>{a.querySelector('i').innerHTML=flare(i);a.insertAdjacentHTML('beforeend',phaseArrow)});

 const draw=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
  if(!c.isConnected)return;
  if(root.dataset.lily==='acid'){
   const lines=all('.lead h1 span'),width=el('.lead h1').clientWidth;
   lines.forEach((line,i)=>line.style.setProperty('--stretch',(i ? .65 : 1)*width/line.offsetWidth))
  }
  paintPreview(c)
 })};
 document.fonts.ready.then(()=>{if(c.isConnected)draw()});
 const ro=new ResizeObserver(draw);ro.observe(c);all('.lead h1 span').forEach(x=>ro.observe(x));
 window.addEventListener('ode-theme',draw);finishView=()=>{ro.disconnect();cancelAnimationFrame(raf);window.removeEventListener('ode-theme',draw)}
}
function putOnBoard(entries){
 pending.push(...entries);if(pop.open)pop.close();if(current==='board')sendPending();else location.hash='board'
}
function sendPending(){
 if(!board.contentWindow?.receiveODE)return;
 if(!pending.length&&current==="board"&&board.contentDocument?.querySelector("#formula-board")?.hidden)board.contentWindow.FormulaBoard.open();
 board.contentWindow.boardTheme?.(root.dataset.lily);
 if(pending.length){board.contentWindow.receiveODE(pending);pending=[]}
}
function pack(t,problem=false){
 const list=problem?[t.task.given,...t.task.steps,t.task.result].flatMap(v=>Array.from(v.matchAll(/\$([^$]+)\$/g),m=>m[1])):[t.formula];
 const texts=Array.from(new Set(list.filter(v=>v.length>=3)));
 putOnBoard((texts.length?texts:[t.formula]).map((text,i)=>({text,title:problem?`${t.task.title} · ${i+1}`:t.name,source:{name:problem?t.task.title:t.name,href:'#'+(problem?'task':'topic')+'/'+t.id}})))
}
board.onload=sendPending;
function render(){
 if(pop.open)pop.close();finishView();finishView=()=>{};
 const hash=location.hash.slice(1)||'home';
 path=hash.split('/');
 current=path[0];if(!['topic','map','lab','bank','board','task','check','notes','materials','home','handbook','academy'].includes(current))current='home';
 const active=current==='task'?'bank':current;
 const t=topic(path[1]||get('last'));
 if(current==='topic')set('last',t.id);
 topbar.hidden=current==='home';main.hidden=current==='board';board.hidden=current!=='board';main.className=current;main.innerHTML='';main.scrollTop=0;
 topbar.innerHTML=topbar.hidden?'':`${brand}<nav class="modes" aria-label="Разделы">${navBar(active)}</nav>
 <div class="topFinder"><button class="searchOpen" data-act="search" aria-label="Поиск по карте" title="Поиск по карте (/)"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.6"/><path d="m15 15 6 6"/></svg><span>Поиск по карте</span></button><button class="byPhoto" data-act="photo" title="Распознать задачу по фото" aria-label="Распознать задачу по фото">[o]</button></div>
 <button class="bookLink" data-act="handbook" title="Справочник" aria-label="Справочник"><i>//</i><span>Справочник</span></button>
 <div class="tools">${toolsBar()}${iconBtn('more','···','Материалы и другие разделы')}</div>`;
 const title=({topic:t.name,task:t.task.title,materials:'Материалы',check:'Самопроверка',notes:'Тетрадь',handbook:'Справочник'})[current]||navs.find(n=>n[0]===current)?.[2]||'Дифференциальные уравнения';
 document.title=title+' · Нейрокарта диффуров';

 if(current==='home')home();
 if(current==='academy')showAcademy(path[1],path[2],path[3]);
 if(current==='board'){if(!board.getAttribute('src'))board.src='board/index.html';else sendPending()}
 if(current==='topic')showLecture(t,path[2]);
 if(current==='lab')showLab(path[1]);
 if(current==='bank')showBank(path[1],path[2]);
 if(current==='task')showProblem(t);
 if(current==='check')showCheck(t);
 if(current==='map')showNetwork(path[1],path[2]);
 if(current==='materials')showBooks();
 if(current==='notes')showNotes();
 if(current==='handbook')handbook()
}
function more(){
 openBox('Нейрокарта',`<nav class="morelist">${[['home','~','Главная'],['academy','✶','Академка'],['materials','/|','Учебные материалы'],['handbook','//','Справочник формул'],['check','?','Самопроверка'],['notes','~/','Тетрадь'],['bank/mine','[]','Мои задачи']].map(([key,icon,name])=>linked(key,`<i>${icon}</i>${name}`,'')).join('')}
 <button data-act="settings"><i>@</i>Оформление</button><button data-act="help"><i>i</i>Справка</button></nav>`,'narrow')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b)return;
 if(b.matches('a[href^="#"]')){if(pop.open)pop.close();if(b.hash===location.hash){e.preventDefault();render()}return}
 const a=b.dataset;
 if(a.pdf){const [,doc,p]=a.pdf.match(/^(.+?)(?:\/(\d+))?$/);if(pop.open)pop.close();openPDF(doc,p?+p:undefined,a.note);return}
 if(a.theme)themeChange(a.theme)
 if(a.pack)pack(topic(a.pack),a.problem==='true');
 if(a.act)({
 theme(){themeChange(nextSkin())},settings,close:()=>pop.close(),more,search:()=>searchBox(),photo(){searchBox();el('#pr-pic').click()},handbook:()=>location.hash='handbook',
 help:()=>openBox('Как пользоваться картой',`<p>В лекции выберите тему слева. На телефоне откройте список кнопкой «Темы». Цветные ссылки ведут к другим понятиям и страницам конспектов.</p><p>Вкладка «Карта» открывает весь лист A0. Выберите раздел, затем тему. Для печати используйте «Печать A0 · PDF».</p><p>На схеме связей перетаскивайте узлы и свободное поле, меняйте масштаб колесиком или двумя пальцами. Кнопка «Импульс» покажет соседние темы.</p><p>Формулы и шаги решения можно перенести на доску. Записи, прогресс и раскладка сохраняются в этом браузере.</p><p><kbd>/</kbd> или <kbd>Ctrl K</kbd> открывает поиск. <kbd>Esc</kbd> закрывает окно.</p>`),
 print:()=>window.print()
 }[a.act]?.())
});
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.target.matches('textarea,input,select,[contenteditable]'))return;
 if(e.key==='/'||(e.ctrlKey||e.metaKey)&&e.code==='KeyK'){e.preventDefault();if(current==='academy')el('#ac-find').click();else searchBox()}
});
root.style.fontSize=get('size',100)+'%';
window.addEventListener('hashchange',render);render();

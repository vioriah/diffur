(() => {
'use strict';

const tint=t=>'var(--'+groupBy(t.group)[3]+')';
const norm=value=>String(value??'').toLowerCase().replace(/№/g,' ').normalize('NFKC').replaceAll('\u0451','е').replace(/[′’]/g,"'").replace(/[^\p{L}\d']+/gu,' ').trim();
const words=s=>[...new Set(norm(s).split(' ').filter(Boolean))].slice(0,40);
function weight(q,title,extra=''){
 if(!q.length)return 1;
 const a=norm(title), b=norm(extra);
 let hits=0,total=0;
 for(const w of q){
  const num=/^\d+$/.test(w);
  const part=num?w:w.replace(/(ами|ями|ыми|ого|ему|ий|ый|ия|ие|ей|ых|ов|ая|ой|ам|а|ы|и|я|у|е)$/u,m=>w.length-m.length>4?'':m);
  const match=s=>num?(' '+s+' ').includes(' '+part+' '):s.includes(part);
  const score=match(a)?(num?40:9):match(b)?2:0;
  if(score)hits++;
  total+=score;
 }
 return hits>=Math.ceil(q.length*(q.length>4?.35:1))?total:0;
}
const semPath=s=>'bank/'+s.doc+'/'+s.num;
const semLabel=s=>'Часть '+s.doc[1]+' · Семинар '+s.num;
const forTopic=t=>[...new Set(t.refs.map(([k,p])=>SEMINARS.filter(s=>s.doc===k&&s.page<=p).at(-1)).filter(Boolean))];
const pdf=(doc,page,note='')=>`data-pdf="${doc}/${page}" data-note="${esc(note)}"`;
const tabbar=(active)=>`<nav class="toolbar pr-tabs" aria-label="Банк задач">${[['bank','Разборы'],['bank/s1/1','Семинары I'],['bank/s2/1','Семинары II'],['bank/mine','Мои задачи']].map(([p,name])=>`<a href="#${p}" ${(p.split('/')[1]||'')===active?'aria-current="page"':''}>${name}</a>`).join('')}</nav>`;
function layout(tab,side,title,body){
 main.innerHTML=tabbar(tab)+`<div class="pr-wrap ${side.length?'':'pr-wide'}">${side.length?`<nav class="pr-side" aria-label="${title}"><small>${title}</small>${side.map(([href,label,current,color,num])=>`<a href="#${href}" style="--pr-color:${color}" ${current?'aria-current="page"':''}><b>${num}</b><span>${esc(label)}</span></a>`).join('')}</nav>`:''}
 <div class="pr-pane"><section class="pr-sheet">${side.length?`<select class="pr-select" aria-label="${title}">${side.map(([href,label,current,,,])=>`<option value="${href}" ${current?'selected':''}>${esc(label)}</option>`).join('')}</select>`:''}${body}</section></div></div>`;
 if(side.length){
  el('.pr-select').onchange=e=>location.hash=e.target.value;
  const item=el('.pr-side [aria-current]');
  if(item)item.parentNode.scrollTop=Math.max(0,item.offsetTop-item.parentNode.offsetHeight*.6);
 }
 const tabEl=el('.pr-tabs [aria-current]');
 if(tabEl)tabEl.parentNode.scrollLeft=Math.max(0,tabEl.offsetLeft+tabEl.offsetWidth-tabEl.parentNode.clientWidth+20);
}
const findField=hint=>`<div class="pr-find"><input type="search" id="pr-query" placeholder="${hint}" aria-label="${hint}"><button class="btn" id="pr-photo">По фото</button></div>`;
const none='<p class="pr-empty">Ничего не найдено. Попробуйте другой номер или часть названия.</p>';
function bindFilter(draw){
 const field=el('#pr-query');
 field.oninput=()=>draw(words(field.value));
 el('#pr-photo').onclick=()=>{searchBox(field.value);el('#pr-pic').click()};
 field.onkeydown=e=>{if(e.key==='Enter')el('.pr-list .pr-item')?.click()};
 draw([]);
}
const label=t=>`<small style="color:${tint(t)}">${esc(t.name)}</small>`;
const taskText=t=>[t.name,t.title,t.formula,t.task.given,...t.task.steps,t.task.result].join(' ');
function catalog(id){
 const group=groupBy(id);
 const side=[['bank','Все темы',!group,'var(--accent)','∑'],...groups.map(([k,name,sym,c])=>['bank/group/'+k,name,id===k,'var(--'+c+')',sym])];
 const tasks=ODE.filter(t=>!group||t.group===id);
 layout('',side,'Разделы',`<h1>${group?group[1]:'Разборы задач'}</h1>${findField('Поиск по разборам')}<small class="pr-count" role="status"></small><div class="pr-list"></div>`);
 bindFilter(q=>{
  const found=tasks.filter(t=>weight(q,t.task.title,taskText(t)));
  el('.pr-count').textContent='Найдено '+found.length+' из '+tasks.length;
  el('.pr-list').innerHTML=found.map(t=>`<a class="pr-item" href="#task/${t.id}"><i>${flare(ODE.indexOf(t))}</i><div>${label(t)}<h3>${esc(t.task.title)}</h3><p>${math(t.task.given)}</p></div><b>⋯</b></a>`).join('')||none;
 });
}
const semExtra=(s,t)=>[t.name,s.title,t.note,'задача семинар',s.num,'часть',s.doc[1]].join(' ');
function seminar(mode,num){
 const list=SEMINARS.filter(s=>s.doc===mode);
 const cur=list.find(s=>s.num===+num)||list[0];
 const side=list.map(s=>[semPath(s),'Семинар '+s.num+' · '+s.title,cur===s,'var(--cyan)',flare(s.num-1)]);
 const related=ODE.filter(t=>forTopic(t).includes(cur));
 if(!related.length)related.push(topic(({s1:['ode','separate','homogeneous','linear','exact','factor','existence','implicit','implicit','reduce','roots','forcing','variation'],s2:['system','euler','sysvar','exponent','reduce','basis','stability','approx','phase','param','transport']})[mode][cur.num-1]));
 layout(mode,side,'Семинары · часть '+mode[1],`<small class="pr-kicker">${semLabel(cur)}</small><h1>${esc(cur.title)}</h1>
 <div class="buttons"><button class="btn" ${pdf(mode,cur.page)}>PDF · с. ${cur.page}</button>${related.map(t=>linked('topic/'+t.id,''+esc(t.name))).join('')}</div>
 ${findField('Поиск по всем семинарам')}<small class="pr-count" role="status"></small><div class="pr-list"></div>`);
 bindFilter(q=>{
  const found=(q.length?SEMINARS:[cur]).flatMap(s=>s.tasks.map(t=>({s,t,rank:weight(q,t.label,semExtra(s,t))}))).filter(r=>r.rank).sort((a,b)=>b.rank-a.rank);
  el('.pr-count').textContent=(q.length?'Во всех семинарах найдено ':'Задач и примеров ')+found.length;
  el('.pr-list').innerHTML=found.map(({s,t})=>`<button class="pr-item" ${pdf(s.doc,t.page,t.note)}><div><small>${q.length?semLabel(s)+' · ':''}${esc(t.label)}</small><p>${math(t.name)}</p>${t.note?`<span class="pr-note">${esc(t.note)}</span>`:''}</div><b>с. ${t.page}</b></button>`).join('')||none;
 });
}
window.showProblem=t=>{
 const task=t.task;
 const side=ODE.filter(x=>x.group===t.group).map(x=>['task/'+x.id,x.task.title,x===t,tint(x),flare(ODE.indexOf(x))]);
 layout('',side,groupBy(t.group)[1],`<article class="pr-task">
 <a class="pr-kicker" href="#bank/group/${t.group}">К разборам</a>
 <h1>${esc(task.title)}</h1><p class="pr-given" style="border-color:${tint(t)}">${math(task.given)}</p>
 <div class="buttons">${linked('topic/'+t.id,'Лекция · '+esc(t.name))}<button class="btn" data-pack="${t.id}" data-problem="true">Формулы на доску</button></div>
 <details class="pr-details" open><summary>Решение по шагам</summary>${task.steps.map((step,i)=>`<div><i>${flare(i)}</i><p>${math(step)}</p></div>`).join('')}</details>
 <details class="pr-details pr-answer"><summary>Ответ</summary><p>${math(task.result)}</p></details>
 <div class="buttons">${forTopic(t).map(s=>linked(semPath(s),semLabel(s))).join('')}${linked('task/'+ODE[(ODE.indexOf(t)+1)%ODE.length].id,'Следующая задача','btn push')}</div></article>`);
};
window.showBank=(mode,num)=>{
 if(mode==='mine')personal(num);
 else if(mode==='s1'||mode==='s2') seminar(mode,num);
 else catalog(mode==='group'?num:'');
};

const photoMarkup=`<button class="btn" type="button" id="pr-pic">По фото</button><input hidden type="file" id="pr-file" accept="image/*">`;
function wirePhoto(apply){
 const input=el('#pr-file'), btn=el('#pr-pic'), info=el('#pr-info');
 btn.onclick=()=>input.click();
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return;
  input.value='';btn.disabled=true;
  const controller=new AbortController();
  const cancel=()=>{if(!pop.open||!input.isConnected)controller.abort()};
  pop.addEventListener('close',cancel);
  try{
   const text=await PhotoOCR.read(file,(p,s)=>info.textContent=s+' · '+Math.round(100*p)+'%',controller.signal);
   if(input.isConnected&&pop.open){
    info.textContent='Проверьте распознанные символы и формулы.';
    apply(text);
   }
  }catch(e){info.textContent=e.message}
  finally{btn.disabled=false;pop.removeEventListener('close',cancel)}
 };
}
const storage='personal-tasks';
const valid=r=>r&&typeof r.title==='string'&&r.title.length<=160&&typeof r.given==='string'&&r.given.trim()&&r.given.length<=24000&&typeof r.solution==='string'&&r.solution.length<=24000;
function mine(){
 const stored=obj(storage,[]);
 return Array.isArray(stored)?stored.filter(x=>valid(x)&&/^[a-z0-9-]{1,80}$/.test(x.id)): [];
}
const uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
function save(rows){
 const value=JSON.stringify(rows);
 set(storage,value);
 if(get(storage)!==value){const warn=el('#pr-info');if(warn)warn.textContent='Не удалось сохранить. Проверьте свободное место в браузере.';return false}
 if(pop.open)pop.close();
 if(location.hash!=='#bank/mine')location.hash='bank/mine';else personal();
 return true;
}
function editor(r,photo=false){
 openBox(r?'Изменить задачу':'Новая задача',`<form id="pr-form">
 <label>Название<input id="pr-title" maxlength="160" placeholder="Например, задача № 17" autofocus></label>
 <label>Условие<textarea id="pr-given" maxlength="24000" required rows="4"></textarea></label>
 <div class="buttons">${photoMarkup}<small id="pr-info" role="status">Снимок обрабатывается в браузере.</small></div>
 <label>Решение и заметки<textarea id="pr-solution" maxlength="24000" rows="3"></textarea></label>
 <div class="buttons"><button type="button" class="btn" data-act="close">Отмена</button><button class="btn primary push">Сохранить</button></div></form>`);
 const title=el('#pr-title'),given=el('#pr-given'),solution=el('#pr-solution');
 if(r){title.value=r.title;given.value=r.given;solution.value=r.solution}
 wirePhoto(s=>{given.value+=(given.value?'\n':'')+s;given.focus()});
 if(photo)el('#pr-pic').click();
 el('#pr-form').onsubmit=e=>{
  e.preventDefault();
  const row={id:r?.id||uid(),title:title.value.trim()||given.value.trim().split('\n')[0].slice(0,65),given:given.value.trim(),solution:solution.value.trim()};
  if(!valid(row)){el('#pr-info').textContent='Заполните условие. Максимум 24 000 символов.';given.focus();return}
  save([row,...mine().filter(x=>x.id!==row.id)]);
 };
}
function download(rows){
 const url=URL.createObjectURL(new Blob([JSON.stringify({format:'ode-tasks-v1',tasks:rows},null,2)],{type:'application/json'}));
 const link=document.createElement('a');link.href=url;link.download='ode-tasks.json';link.click();
 setTimeout(()=>URL.revokeObjectURL(url),2000);
}
async function restore(file){
 if(!file)return;
 try{
  if(file.size>6e6)throw Error();
  const data=JSON.parse(await file.text());
  if(data?.format!=='ode-tasks-v1'||!Array.isArray(data.tasks)||!data.tasks.every(valid))throw Error();
  if(current!=='bank'||path[1]!=='mine')return;
  const rows=mine(), key=x=>JSON.stringify([x.title,x.given,x.solution]),seen=new Set(rows.map(key));
  const add=[];
  for(const x of data.tasks){
   const k=key(x);
   if(!seen.has(k)){add.push({id:uid(),title:x.title,given:x.given,solution:x.solution});seen.add(k)}
  }
  if(save([...add,...rows]))message('Добавлено задач: '+add.length);
 }catch{message('Выберите файл JSON, экспортированный из «Моих задач».')}
}
function personal(id){
 const rows=mine();
 layout('mine',[],'',`<h1>Мои задачи</h1><p>Задачи хранятся в этом браузере. Экспорт сохраняет копию в формате JSON.</p>
 <div class="buttons"><button class="btn primary" id="pr-new">+ Добавить задачу</button><button class="btn" id="pr-ocr">По фото</button><button class="btn push" id="pr-save" ${rows.length?'':'disabled'}>Экспорт</button><button class="btn" id="pr-load">Импорт</button><input id="pr-json" type="file" accept=".json,application/json" hidden></div>
 <div class="pr-list">${rows.map((r,i)=>`<article class="pr-record" id="row-${r.id}"><h3>${esc(r.title)}</h3><p>${esc(r.given)}</p>${r.solution?`<details><summary>Решение и заметки</summary><p>${esc(r.solution)}</p></details>`:''}<div class="buttons"><button data-edit="${i}">Изменить</button><button data-remove="${i}">Удалить</button></div></article>`).join('')||'<p class="pr-empty">Пока нет задач. Запишите условие или загрузите фотографию.</p>'}</div>`);
 el('#pr-new').onclick=()=>editor();
 el('#pr-ocr').onclick=()=>editor(null,true);
 el('#pr-save').onclick=()=>download(rows);
 el('#pr-load').onclick=()=>el('#pr-json').click();
 el('#pr-json').onchange=e=>{restore(e.target.files[0]);e.target.value=''};
 all('.pr-record [data-edit]').forEach(b=>b.onclick=()=>editor(rows[b.dataset.edit]));
 all('.pr-record [data-remove]').forEach(b=>b.onclick=()=>{
  const row=rows[b.dataset.remove];
  openBox('Удалить задачу?',`<p>${esc(row.title)}</p><br><div class="buttons"><button class="btn" autofocus data-act="close">Отмена</button><button class="btn push" id="pr-confirm">Удалить</button></div>`,'narrow');
  el('#pr-confirm').onclick=()=>save(mine().filter(r=>r.id!==row.id));
 });
 const target=document.getElementById('row-'+id);
 if(target&&rows.some(r=>r.id===id)){target.classList.add('pr-target');target.scrollIntoView({block:'center'})}
}

function queryIndex(){
 const rows=[];
 function add(meta,title,extra,path,pdfAttrs,render,color='cyan'){
  rows.push({meta,title,extra,path,pdfAttrs,render,color});
 }
 for(const t of ODE){
  const group=groupBy(t.group);
  const info=t.name+' · '+group[1];
  add('Лекция · '+group[1],t.name+' '+t.title,['лекция',t.lead,...t.body,t.trap,t.question,t.answer,group[1]].join(' '),'topic/'+t.id,'',()=>esc(t.title.startsWith(t.name)?t.title:t.name+' — '+t.title),group[3]);
  add('Формула · '+info,t.formula+' '+t.name,'формула справочник '+t.title,'topic/'+t.id,'',()=>tex(t.formula),'green');
  add('Разбор · '+info,t.task.title,'задача решение '+taskText(t),'task/'+t.id,'',()=>esc(t.task.title),'gold');
 }
 for(const s of SEMINARS){
  add(semLabel(s),'Семинар '+s.num+' '+s.title,'часть '+s.doc[1]+' семинары',semPath(s),'',()=>esc(s.title),'lilac');
  for(const t of s.tasks){
   add(semLabel(s)+' · PDF с. '+t.page,t.label,semExtra(s,t),null,pdf(s.doc,t.page,t.note),()=>esc(t.label)+' · '+math(t.name),'gold');
  }
 }
 for(const [id,name] of Object.entries(docs))add('Материалы · PDF',name,'Асташова материалы учебник конспект дифференциальные уравнения PDF',null,'data-pdf="'+id+'"',()=>esc(name),'pink');
 for(const [key,data] of Object.entries(labs))add('Представь себе · Опыт',data[0],data[2]+' '+data[7],'lab/'+key,'',()=>esc(data[0]),'lilac');
 for(const [key,label] of [['board','Доска формул'],['map','Карта A0'],['map/node','Схема связей'],['map/routes','Маршруты'],['notes','Тетрадь'],['check','Самопроверка'],['handbook','Справочник формул'],['materials','Учебные материалы']]) add('Раздел сайта',label,'',key,'',()=>esc(label),'cyan');
 for(const r of mine())add('Мои задачи',r.title,r.given+' '+r.solution,'bank/mine/'+r.id,'',()=>esc(r.title),'green');
 return rows;
}
window.searchBox=(initial='')=>{
 openBox('Поиск по карте',`<div class="pr-find"><input type="search" id="pr-search" aria-label="Поиск по карте" placeholder="Тема, формула, номер задачи" autocomplete="off" autofocus>${photoMarkup}</div>
 <small role="status" id="pr-info"></small>
 <div class="pr-tags buttons">${['Изоклины','Бернулли','№ 796','Ляпунов','PDF'].map(x=>`<button class="btn">${x}</button>`).join('')}</div>
 <small class="pr-count" role="status"></small><div id="pr-results"></div>`,'pr-dialog');
 const field=el('#pr-search'),results=el('#pr-results'),index=queryIndex(),counter=el('.pr-dialog .pr-count');
 let active=0;
 const choose=i=>{
  const rows=results.children;
  if(!rows.length)return;
  rows[active]?.classList.remove('pr-current');
  active=(i+rows.length)%rows.length;
  rows[active].classList.add('pr-current');
  rows[active].scrollIntoView({block:'nearest'});
 };
 function update(value){
  field.value=value;
  const q=words(value),compact=norm(value),number=compact.match(/^(?:задача )?(\d+)$/)?.[1];
  const found=q.length?index.map(r=>{
   const score=weight(q,r.title,r.extra);
   const numbered=number&&r.title.match(/№\s*(\d+)/)?.[1]===number;
   if(/^№\s*\d+$/.test(value.trim())&&!numbered)return {r,score:0};
   return {r,score:score+(numbered?120:0)+(compact===norm(r.title)?20:0)};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).map(x=>x.r):[];
  counter.textContent=q.length?'Найдено '+found.length:'';
  results.innerHTML=found.map(({meta,path,pdfAttrs,render,color})=>{
   const text=`<div><small style="color:var(--${color})">${esc(meta)}</small><p>${render()}</p></div><b>⋯</b>`;
   return path?linked(path,text,'pr-item'):`<button class="pr-item" ${pdfAttrs}>${text}</button>`;
  }).join('')||(q.length?none:'');
  results.scrollTop=0;
  active=0;results.firstElementChild?.classList.add('pr-current');
 }
 field.oninput=()=>update(field.value);
 field.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'){e.preventDefault();pop.close();return}
  if(e.key==='Enter')results.children[active]?.click();
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();choose(active+(e.key==='ArrowDown'?1:-1))}
 };
 all('.pr-tags button').forEach(b=>b.onclick=()=>{update(b.textContent);field.focus()});
 wirePhoto(text=>{
  const num=text.match(/(?:№\s*|(?:^|\n)\s*)(\d{2,4})(?!\d)/)?.[1];
  update(num||text.replace(/\s+/g,' ').trim());
  field.focus();
 });
 update(initial);
};
})();


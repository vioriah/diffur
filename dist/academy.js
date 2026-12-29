'use strict';
(()=>{
 const lectures=ACADEMY_LECTURES,examples=ACADEMY_EXAMPLES,guide=ACADEMY_GUIDE,books=ACADEMY_BOOKS;
 const variants=ACADEMY_VARIANTS.sort((a,b)=>a.id.localeCompare(b.id));
 const hw={id:'homework',tasks:ACADEMY_HOMEWORK};
 const types=['Вид уравнения','Решение уравнения','Линейная независимость','Теория'];
 const tabs={lecture:'Лекции',examples:'Разборы',tasks:'Задания',guide:'Алгоритмы',books:'Файлы'};
 const ref=[['ode','cauchy'],['separate','homogeneous','linear','exact'],['factor','implicit'],['existence','extension'],['wronsky','basis'],['roots','forcing','variation']];
 const arr=(a,fn)=>a.map(fn).join('');
 const bookList=Object.entries(books);
 const book=(id,n,label)=>`<button data-pdf="academy/${id}/${n}" class="ac-link">${label}</button>`;
 const pageAt=(id,i)=>books['academy/'+id].index.find(r=>r[1].startsWith(`Лекция ${i+1} ·`))[0];
 const icon=(i)=>flare(i%5);
 const url=(tab,id='',sub='')=>'#academy/'+tab+(id?'/'+id:'')+(sub?'/'+sub:'');
 const link=(tab,id,title,sub='')=>`<a class="ac-link" href="${url(tab,id,sub)}">${title} <span>↗</span></a>`;
 const options=(items,active)=>arr(items,([id,label])=>`<option value="${id}" ${id===active?'selected':''}>${esc(label)}</option>`);
 const source=f=>typeof offlineURL==='function'?offlineURL(f):f;
 const selectionKey=mode=>'academy:last:'+mode;
 const done=k=>get('academy:done:'+k)==='yes';
 const keys=()=>[...lectures.map((_,i)=>'lecture/'+(i+1)),...[...variants,hw].flatMap(v=>v.tasks.map((_,j)=>v.id+'/'+(j+1)))];
 const mark=(k,label)=>`<button class="ac-mark" data-complete="${k}" data-label="${label}" aria-pressed="${done(k)}">${done(k)?'✓ Готово':label}</button>`;
 function progress(){
  const list=keys(),count=list.filter(done).length;
  el('.ac-progress').innerHTML=`<span>Пройдено <b>${count} / ${list.length}</b></span><progress max="${list.length}" value="${count}" aria-label="Прогресс по лекциям и заданиям"></progress>`;
 }
 function rich(str){
  const chunks=[];
  // Replace math first so that table delimiters, paragraphs and emphasis never split a formula.
  const text=str.replace(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g,(_,block,inline)=>{
   const f=(block||inline).trim();
   const html=katex.renderToString(f,{throwOnError:false,displayMode:!!block,strict:'ignore',maxExpand:500,maxSize:10,trust:false});
   return '§'+(chunks.push(block?`<span class="ac-display">${html}</span>`:html)-1)+'§';
  });
  const line=s=>esc(s).replace(/\*\*([^*]*?)\*\*/g,'<strong>$1</strong>').replace(/§(\d+)§/g,(_,n)=>chunks[n]||'');
  return arr(text.split(/\n\s*\n/),p=>{
   p=p.trim();if(!p||p==='---')return '';
   const rows=p.split('\n');
   if(p.startsWith('|')&&rows[1]?.startsWith('|-')){
    return `<div class="ac-table"><table>${arr(rows.filter((_,i)=>i!==1),(row,i)=>{
     const tag=i?'td':'th';
     return `<tr>${arr(row.trim().slice(1,-1).split('|'),cell=>`<${tag}>${line(cell.trim())}</${tag}>`)}</tr>`;
    })}</table></div>`;
   }
   if(/^#+ /.test(p))return `<h3>${line(p.replace(/^#+ /,''))}</h3>`;
   if(/^> /.test(p))return `<blockquote>${line(p.slice(2))}</blockquote>`;
   if(rows.every(x=>x.startsWith('- ')))return `<ul>${arr(rows,x=>`<li>${line(x.slice(2))}</li>`)}</ul>`;
   return `<p>${rows.map(line).join('<br>')}</p>`;
  });
 }
 function section(s,i,opened=true){
  return `<details class="ac-section" ${opened?'open':''}><summary>${icon(i)}<span>${math(s.title)}</span></summary><div class="ac-content">${rich(s.text)}</div></details>`;
 }
 function article(a){
  const parts=a.body.split(/\n(?=# )/);
  if(parts.length<2)return `<div class="ac-content">${rich(a.body)}</div>`;
  return `<div class="ac-content">${rich(parts.shift())}</div>${arr(parts,(p,i)=>{
   const [title,...body]=p.split('\n');return section({title:title.slice(2),text:body.join('\n')},i,i===0);
  })}`;
 }
 function header(kind,title,subtitle='',flower=-1){
  return `<div class="ac-head${flower>=0?' ac-botany':''}">${flower>=0?lectureFlowers('start',flower):''}<div class="ac-kicker">${icon(0)} ${esc(kind)}</div><h1>${esc(title)}</h1>${subtitle?`<div class="ac-intro">${math(subtitle)}</div>`:''}</div>`;
 }
 function sections(list){
  return `<div class="ac-sections">${arr(list,(s,i)=>section(s,i))}</div>`;
 }
 function lecture(i){
  const l=lectures[i],num=i+1,pg=pageAt('script',i);
  const related=examples.filter(e=>e.lecture===num||e.id==='six');
  return header(`Лекция ${num} / 6   ·   ${l.date} · 2026`,l.title,l.intro,i)+
   `<div class="ac-sources">${book('class',pageAt('class',i),'Конспект PDF')}${book('parallel',pageAt('parallel',i),'С пояснениями')}${book('script',pg,'Расшифровка')}${book('script',pg+37,'Рукопись')}${i===4?book('fifth',1,'Кратко'):i===2?book('singular',1,'Особые точки'):i===0||i===5?book('notebook',i===0?1:3,'Фото тетради'):''}</div>
   ${sections(l.sections)}
   <div class="ac-related"><section><h2>Разобрать подробнее</h2>${arr(related,e=>link('examples',e.id,e.title))}${i===0?link('tasks','homework','Домашняя работа'):''}${link('guide',[4,2,1,4,3,2][i],'Алгоритм решения')}</section>
   <section><h2>В нейрокарте</h2>${arr(ref[i],id=>`<a class="ac-link" href="#topic/${id}">${topic(id).name} ↗</a>`)}<a class="ac-link" href="#map/a0/${ref[i][0]}">На карте A0 ↗</a></section></div>
   <div id="experience"></div>
   <div class="ac-next">${mark('lecture/'+num,'Лекция пройдена')}${i===5?link('tasks',variants[0].id,'К контрольной'):link('lecture',num+1,'Следующая лекция')}</div>`;
 }
 function example(a){
  const isLong=a.body.includes('\n# '),task=['circle','power'].includes(a.id);
  let body;
  if(task){
   const [given,solution]=a.body.split('**Решение.**');
   body=`<div class="ac-content">${rich(given)}</div>`+section({title:'Показать решение',text:solution},1,false);
  }else body=article(a);
  return header(`Разбор · Лекция ${a.lecture}`,a.title)+`<div class="ac-sources">${link('lecture',a.lecture,'К лекции')}${a.id==='six'?book('ten',1,'Десять вопросов PDF'):book('parallel',pageAt('parallel',a.lecture-1),'Конспект PDF')}${isLong?'<button class="ac-link" data-expand>Развернуть все</button>':''}</div>${body}`;
 }
 function problem(v,t,i){
  const n=i+1,key=v.id+'/'+n,j=v===hw?-1:i;
  const h=j<0?['Проверка подстановкой','Поля направлений','Начальные условия'][i]:types[i];
  return `<section class="ac-problem" id="ac-q${n}">
  <div class="ac-task-head"><h2><span>№ ${n}</span> ${h||'Задача'}</h2>${mark(key,'Решено')}</div>
  <div class="ac-content ac-given">${rich(t.given)}</div>
  <div class="ac-hints"><details><summary>Подсказка</summary><div class="ac-content">${rich(t.hint)}</div></details>
  <details class="ac-solution"><summary>Решение по шагам</summary>
  ${arr(t.steps,(s,k)=>`<div class="ac-step"><b>${k+1}</b><div class="ac-content">${rich(s)}</div></div>`)}${j===3?window.academyDiagram?.(v.id)||'':''}</details>
  <details class="ac-answer"><summary>Ответ</summary><div class="ac-content">${rich(t.answer)}</div></details></div>
  <div class="ac-actions">${j<0?link('lecture',1,'К лекции'):link('guide',n,'Алгоритм') }${t.given.includes('$')?'<button class="ac-link" data-board-given>Условие на доску ↗</button>':''}</div>
  </section>`;
 }
 function variant(v){
  const isHW=v===hw;
  return header('Практика · '+(isHW?'Лекция 1':'Контрольная'),isHW?'Домашняя работа':'Вариант '+v.id)+
   `<div class="ac-sources">${isHW?book('script',6,'Записи к заданиям')+book('script',43,'Рукопись'):'<button class="ac-link" data-photo-open>Фото варианта</button>'}${link('guide','memo','Памятка')}<button class="ac-link" data-solutions>Все решения</button></div>
   ${arr(v.tasks,(t,i)=>problem(v,t,i))}<button class="ac-link" data-print-tasks>Печать с решениями</button>`;
 }

 function algorithm(id){
  if(id==='memo')return header('Контрольная','Памятка')+`<div class="ac-sources"><button class="ac-link" data-act="print">Печать на A4</button>${book('parallel',27,'Таблица методов PDF')}</div><div class="ac-memo">${arr(ACADEMY_CHEAT,(s,i)=>`<section><h3>${icon(i)}${esc(s.title)}</h3><div class="ac-content">${rich(s.text)}</div></section>`)}</div>`;
  const g=guide[id-1];
  return header(`Алгоритм · Задание ${id}`,g.title,g.intro)+
   `<div class="ac-sources">${link('guide','memo','Короткая памятка')}${book('handout',id,'Все решения PDF')}${book('parallel',id==='4'?28:27,id==='4'?'Билеты PDF':'Методы PDF')}</div>${sections(g.sections)}
   <h2>Попробовать задание ${id}</h2><div class="ac-sources">${arr(variants,v=>link('tasks',v.id,v.id,id))}</div>`;
 }
 function files(key){
  const d=books['academy/'+key];
  return header(`Библиотека · PDF · ${d.pages} стр.`,d.title,d.desc)+
   `<div class="ac-sources"><button class="ac-mark" data-pdf="academy/${key}">Читать PDF</button><button class="ac-link" data-download>Скачать PDF ↓</button></div>
   <h2>Содержание</h2><div class="ac-toc">${arr(d.index,([n,title],i)=>book(key,n,`${icon(i)} ${esc(title)} <b>с. ${n}</b>`))}</div>
   <div class="ac-exams"><h2>Билеты</h2><div class="ac-sources">${book('parallel',28,'13 вопросов по лекциям')}<button class="ac-link" data-tickets>Скачать все билеты · DOCX ↓</button></div></div>`;
 }
 function catalog(){
  return {
   lecture:lectures.map((l,i)=>[String(i+1),l.title,l.date,l]),
   examples:examples.map(a=>[a.id,a.title,'',a]),
   tasks:[...variants,hw].map(v=>[v.id,v===hw?'Домашняя работа':'Вариант '+v.id,`${v.tasks.filter((_,i)=>done(v.id+'/'+(i+1))).length}/${v.tasks.length}`,v]),
   guide:[...guide.map((g,i)=>[String(i+1),g.title,'№ '+(i+1),g]),['memo','Памятка','A4',ACADEMY_CHEAT]],
   books:bookList.map(([k,d])=>[k.split('/')[1],d.title,d.pages+' с.',d])
  };
 }
 const normalized=s=>s.toLowerCase().replace(/\u0451/g,'е').replace(/\s+/g,' ').trim();
 function find(){
  const hits=Object.entries(catalog()).flatMap(([tab,items])=>items.flatMap(([id,name,,data])=>{
   const entry=(a,b,text,sub)=>({name:a,category:b,body:normalized(a+' '+b+' '+JSON.stringify(text)),href:url(tab,id,sub)});
   if(tab==='tasks')return data.tasks.map((t,j)=>entry(name+' · № '+(j+1),id==='homework'?'Домашняя работа':types[j],t,j+1));
   return entry(name,tabs[tab],data);
  }));
  openBox('Поиск по Академке','<input type="search" id="ac-query" autofocus placeholder="Тема, формула или номер варианта" aria-label="Поиск по Академке"><div id="ac-results"></div>','ac-search');
  const q=el('#ac-query'),out=el('#ac-results');
  q.oninput=()=>{
   const s=normalized(q.value);
   out.innerHTML=arr(hits.filter(r=>r.body.includes(s)),r=>`<a href="${r.href}">${esc(r.name)} <small>${esc(r.category)}</small></a>`)||'<p>Ничего не найдено. Попробуйте часть слова или номер варианта.</p>';
  };
  q.onkeydown=e=>{
   if(e.key==='Enter')out.querySelector('a')?.click();
   if(e.key==='Escape'){e.preventDefault();pop.close()}
  };
  q.oninput();
 }
 function boardFrom(parent,name){
  const parts=[...new Set([...parent.querySelectorAll('annotation')].map(a=>a.textContent))];
  if(!parts.length)return message('В условии нет формул');
  putOnBoard(parts.map(text=>({text,title:name,source:{name,href:location.hash}})));
 }
 function nav(tab){
  return `${brand}<nav class="modes ac-tabs" aria-label="Академка">${arr(Object.entries(tabs),([slug,label])=>`<a href="${url(slug)}" style="--tone:var(--accent)" ${tab===slug?'aria-current="page"':''}>${label}</a>`)}</nav>
  <div class="tools"><button class="icon" id="ac-find" title="Поиск по Академке (/)" aria-label="Поиск по Академке"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/></svg></button><a href="#board" class="ac-board" title="Доска" aria-label="Доска">[#] <span>Доска</span></a>${toolsBar()}${iconBtn('more','···','Материалы и другие разделы')}</div>`;
 }
 function toggle(items,button,hint){
  const open=items.some(a=>!a.open);
  items.forEach(a=>a.open=open);
  button.textContent=open?'Свернуть все':hint;
 }
 window.showAcademy=(mode,key,taskNumber)=>{
  const tab=Object.hasOwn(tabs,mode)?mode:'lecture',items=catalog()[tab];
  const id=key||get(selectionKey(tab));
  const row=items.find(r=>r[0]===id)||items[0], [k,name,,data]=row;
  set(selectionKey(tab),k);
  topbar.innerHTML=nav(tab);
  document.title=name+' · Академка · Диффуры';
  const body=({lecture:()=>lecture(+k-1),examples:()=>example(data),tasks:()=>variant(data),guide:()=>algorithm(k),books:()=>files(k)})[tab]();
  main.innerHTML=`<div class="ac-frame">
   <aside class="ac-rail">
    <div class="ac-name"><span>Мод <b>✶</b> осень 2026</span><strong>Академка</strong></div>
    <div class="ac-small"><label for="ac-choice">Академка</label><select id="ac-choice" aria-label="${tabs[tab]}">${options(items,k)}</select></div>
    <nav aria-label="${tabs[tab]}" class="ac-list">${arr(items,([id,label,detail],i)=>`<a href="${url(tab,id)}" ${id===k?'aria-current="page"':''}>${icon(i)}<span>${esc(label)}</span><small>${detail}</small></a>`)}</nav>
    <div class="ac-railfoot"><div class="ac-progress"></div><a href="#topic/${topic(get('last')).id}">← Основной курс</a></div></aside>
   <article class="ac-paper"><div class="ac-page">${body}</div></article></div>`;
  const wrapper=el('.ac-frame');
  progress();
  el('#ac-find').onclick=find;
  el('#ac-choice').onchange=e=>location.hash=url(tab,e.target.value);
  if(tab==='lecture')experiment(['slope','linear','slope','limit','oscillator','oscillator'][+k-1],true);
  const sidebar=el('.ac-list'),selected=sidebar.querySelector('[aria-current]');
  if(selected.offsetTop+selected.offsetHeight>sidebar.clientHeight)sidebar.scrollTop=Math.max(0,selected.offsetTop-sidebar.clientHeight/2);
  if(tab==='tasks'&&/^[1-4]$/.test(taskNumber)){
   const target=el('#ac-q'+taskNumber);
   if(target)requestAnimationFrame(()=>{if(target.isConnected)target.scrollIntoView({block:'start'})});
  }
  for(const a of all('.ac-section, .ac-solution, .ac-answer')){
   if(a.querySelector('annotation'))a.insertAdjacentHTML('beforeend','<button class="ac-link ac-board-btn" data-ac-pack>Формулы на доску ↗</button>');
  }
  wrapper.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   const a=b.dataset;
   if(a.complete){
    const complete=!done(a.complete);
    set('academy:done:'+a.complete,complete?'yes':'');
    b.setAttribute('aria-pressed',complete);
    b.textContent=complete?'✓ Готово':a.label;
    if(tab==='tasks')selected.querySelector('small').textContent=catalog().tasks.find(t=>t[0]===k)[2];
    progress();
   }
   if('photoOpen'in a)openBox(name,`<img class="ac-original" src="${source('academy/'+data.photo)}" alt="Фото заданий варианта ${data.id}"><a class="ac-link" target="_blank" rel="noopener" href="${source('academy/'+data.photo)}">Открыть в полном размере ↗</a>`,'ac-photo');
   if('download'in a||'tickets'in a){
    const download=document.createElement('a'),tickets='tickets'in a;
    download.href=source(tickets?'academy/tickets.docx':'academy/'+k+'.pdf');
    download.download=tickets?'Билеты дифференциальные уравнения.docx':name+'.pdf';download.click();
   }
   if('printTasks'in a){
    const toOpen=all('.ac-hints details:not([open])');
    toOpen.forEach(d=>d.open=true);
    window.addEventListener('afterprint',()=>toOpen.forEach(d=>d.open=false),{once:true});
    window.print();
   }
   if('boardGiven'in a)boardFrom(b.closest('.ac-problem').querySelector('.ac-given'),name);
   if('acPack'in a)boardFrom(b.closest('details'),name);
   if('expand'in a)toggle(all('.ac-section'),b,'Развернуть все');
   if('solutions'in a)toggle(all('.ac-solution,.ac-answer'),b,'Все решения');
  });
 };
})();

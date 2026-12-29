'use strict';
const labs={
 slope:['Поле направлений','ode',String.raw`y'=a x-y^2`,(x,y,a)=>[1,a*x-y*y],1,1,1,'На изоклине $ax=y^2$ наклон равен нулю. Перемещайте точку через эту линию и следите за знаком производной.'],
 growth:['Рост и распад','separate',String.raw`y'=ay`,(x,y,a)=>[1,a*y],.7,0,1,'При $a>0$ соседние решения расходятся, при $a<0$ сближаются с нулем. В точке $y=0$ проходит постоянное решение.'],
 limit:['Конечный интервал','extension',String.raw`y'=ay^2`,(x,y,a)=>[1,a*y*y],1,0,1,'Для $ay_0\\ne 0$ у решения есть полюс при $x=x_0+1/(ay_0)$. Видимая кривая обрывается на краю окна. До полюса она не доходит.'],
 linear:['Линейное уравнение','linear',String.raw`y'=x-ay`,(x,y,a)=>[1,x-a*y],1,0,1,'Сравните решения для разных начальных значений. Их разность подчиняется однородному уравнению $z\\prime=-az$.'],
 logistic:['Логистика','bernoulli',String.raw`y'=ay(1-y)`,(x,y,a)=>[1,a*y*(1-y)],1,0,.5,'Прямые $y=0$ и $y=1$ задают стационарные решения. При положительном $a$ между ними решение возрастает, а выше единицы убывает.'],
 transport:['Характеристики','transport',String.raw`u_x+a u_y=0,\quad y'=a`,(x,y,a)=>[1,a],.7,0,1,'На каждой прямой $y-ax=C$ величина $u$ постоянна. Прямая, параллельная этим характеристикам, не годится для обычной постановки задачи Коши.'],
 oscillator:['Осциллятор','system',String.raw`\dot x=y,\quad \dot y=-x-ay`,(x,y,a)=>[y,-x-a*y],.4,2,1,'Положение и скорость задают точку фазовой плоскости. При $a=0$ энергия постоянна, а при $a>0$ убывает. Сравните слабое и сильное затухание.',1],
 saddle:['Седло и узел','classify',String.raw`\dot x=-x,\quad\dot y=ay`,(x,y,a)=>[-x,a*y],1,1,1,'По горизонтали траектории идут к нулю. При $a>0$ по вертикали они уходят от него. Смените знак и получите устойчивый узел.',1],
 focus:['Фокус и центр','phase',String.raw`\dot x=ax-y,\quad \dot y=x+ay`,(x,y,a)=>[a*x-y,x+a*y],-.2,2,1,'В полярных координатах $\\dot r=ar$ и $\\dot\\varphi=1$. Установите $a=0$, чтобы спирали превратились в окружности.',1],
 pendulum:['Маятник','energy',String.raw`\dot x=y,\quad\dot y=-\sin x-ay`,(x,y,a)=>[y,-Math.sin(x)-a*y],0,0,1.6,'При $a=0$ сохраняется энергия $E=y^2/2+1-\\cos x$. Установите точку на вертикальной оси чуть выше $y=2$, чтобы перейти от колебаний к вращению.',1],
 cycle:['Предельный цикл','cycle',String.raw`\dot r=r(a-r^2),\quad\dot\varphi=1`,(x,y,a)=>[x*(a-x*x-y*y)-y,y*(a-x*x-y*y)+x],2,.3,.2,'При $a>0$ как изнутри, так и снаружи решения подходят к окружности радиуса $\\sqrt{a}$. При $a\\le0$ предельного цикла нет.',1],
 lorenz:['Аттрактор Лоренца','system',String.raw`\dot x=10(y-x),\quad\dot y=x(\rho-z)-y,\quad \dot z=xy-\tfrac83z`,null,28,0,0,'Дополнительный опыт к теме систем. Две траектории начинаются в точках $(0{,}1;1;1)$ и $(0{,}1001;1;1)$. Измените время и сравните проекции при $\\rho=14$ и $\\rho=28$. Малое различие в начальных условиях со временем может стать заметным.']
};
const labFor=t=>Object.entries({slope:'ode implicit',growth:'cauchy separate existence gronwall param',limit:'extension',linear:'linear factor variation sysvar',logistic:'bernoulli',oscillator:'reduce wronsky basis roots forcing system eliminate euler lyapunov',saddle:'homogeneous classify approx',focus:'phase stability exponent',pendulum:'integral exact energy nonlinear',cycle:'cycle',transport:'quasi transport data'}).find(([,v])=>v.split(' ').includes(t.id))?.[0]||'growth';
function experiment(id,mini=false){
 const [title,lesson,formula,func,par,x,y,desc,phase]=labs[id],lo=id==='lorenz';
 const model={px:x,py:y,phase,quads:id==='saddle',zoom:1,tiny:mini,bundle:true,field:true,grid:!mini};
 let a=par,time=45;
 model.f=(u,v)=>func(u,v,a);
 const place=el('#experience');
 place.className=mini?'mini':'large';
 place.innerHTML=`<div class="plotstage dotted"><canvas id="chart" ${lo?'':'tabindex="0"'} aria-label="${title}"></canvas>${lo?'':`<div class="plotcoords"></div>`}</div>
 <div class="plotctl"><div class="equation">${tex(formula)}</div>
 <label class="scale">${lo?'ρ':'a'}<input id="coeff" aria-label="Параметр" type="range" min="${lo?5:-3}" max="${lo?46:3}" step="${lo?1:.1}" value="${a}"><output>${a}</output></label>
 ${mini?`<div class="buttons">${linked('lab/'+id,'Открыть опыт','textlink')}<button class="textlink" id="resetExperiment">Сбросить</button></div>`:
 `<p>${math(desc)}</p>${lo?'':`<p class="instruction">Нажмите на график или переместите точку клавишами со стрелками.</p>
 <div class="switches">${[['field',phase?'Векторы':'Наклоны'],['bundle','Семейство кривых'],['grid','Сетка']].map(([k,n])=>`<label><input type="checkbox" checked data-option="${k}"> ${n}</label>`).join('')}</div>`}
 <div class="buttons">${lo?'':`<button class="btn" data-scale="0.8" aria-label="Уменьшить">−</button><button class="btn" data-scale="1.25" aria-label="Увеличить">+</button>`}
 <button class="btn" id="resetExperiment">Сбросить</button><button id="saveChart" class="btn">PNG</button></div>
 <div class="buttons">${linked('topic/'+lesson,'Лекция')}<button class="btn" id="labBoard">На доску</button></div>`}</div>`;
 const c=el('#chart'),readout=el('.plotcoords');
 if(lo){
  place.querySelector('.plotctl>.scale').insertAdjacentHTML('afterend','<label class="scale">t<input id="duration" type="range" value="45" min="1" max="45" step=".25" aria-label="Время"><output>45</output></label><small id="distance"></small>');
  el('#duration').oninput=e=>{time=Number(e.target.value);e.target.nextElementSibling.textContent=time;engine.paint()};
 }
 function coords(){if(readout)readout.textContent=`(${model.px}, ${model.py})`+(phase?'':`   y′ = ${+model.f(model.px,model.py)[1].toFixed(3)}`)}
 let engine,frame;
 if(!lo){engine=fieldChart(c,model,coords,mini?el('.lessonArt'):null);coords()}
 else{const ro=new ResizeObserver(()=>engine.paint());ro.observe(c);engine={paint:()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const dist=lorenz(c,a,0,false,.0001,time);if(dist!==undefined)el('#distance').textContent='Расстояние между точками в пространстве при t = '+time+' · '+dist.toPrecision(4)})},detach(){ro.disconnect();cancelAnimationFrame(frame)}}}
 const redraw=()=>{coords();engine.paint()};
 el('#coeff').oninput=e=>{a=Number(e.target.value);place.querySelector('output').textContent=a;redraw()};
 all('[data-option]').forEach(b=>b.onchange=()=>{model[b.dataset.option]=b.checked;redraw()});
 all('[data-scale]').forEach(b=>b.onclick=()=>{model.zoom=Math.min(3,Math.max(.4,model.zoom*Number(b.dataset.scale)));redraw()});
 el('#resetExperiment').onclick=()=>{if(lo){time=45;el('#duration').value=45;el('#duration').nextElementSibling.textContent='45'}Object.assign(model,{px:x,py:y,zoom:1,bundle:true,field:true,grid:!mini});all('[data-option]').forEach(b=>b.checked=true);el('#coeff').value=par;el('#coeff').dispatchEvent(new Event('input'))};
 if(!mini){
  el('#labBoard').onclick=()=>putOnBoard([{text:formula,title,source:{name:title,href:'#lab/'+id}}]);
  el('#saveChart').onclick=()=>{
   const out=document.createElement('canvas');out.width=c.width;out.height=c.height;const ctx=out.getContext('2d');ctx.fillStyle=getComputedStyle(document.body).backgroundColor;ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(c,0,0);
   const link=document.createElement('a');link.download=id+'.png';link.href=out.toDataURL();link.click()
  }
 }
 window.addEventListener('ode-theme',redraw);finishView=()=>{engine.detach();window.removeEventListener('ode-theme',redraw)}
}
function showLab(key){
 const id=Object.hasOwn(labs,key)?key:'slope';
 main.innerHTML=`<div class="toolbar"><b class="labTitle">Представь себе</b><select aria-label="Выбрать опыт" id="labChoice">${Object.entries(labs).map(([key,l])=>`<option ${id===key?'selected':''} value="${key}">${l[0]}</option>`).join('')}</select><span class="push"></span>${linked('board','[#] Доска','textlink')}</div><div id="experience"></div>`;
 el('#labChoice').onchange=e=>location.hash='lab/'+e.target.value;
 experiment(id)
}
const isDone=t=>get('done:'+t.id)==='yes';
const noteField=t=>`<details class="note"><summary>Моя заметка ${get('note:'+t.id)?'✎':''}</summary><textarea rows="5" data-note-id="${t.id}" aria-label="Моя заметка" placeholder="Записи по теме…">${esc(get('note:'+t.id))}</textarea><small>Сохраняется в тетради в этом браузере.</small></details>`;
const sources=t=>`<div class="buttons">${t.refs.map(([d,p])=>`<button class="btn" data-pdf="${d}/${p}">${docs[d]} · с. ${p}</button>`).join('')}</div>`;
const lectureSteps={
 ode:['Как определить порядок','Касательная к графику решения','Линии одинакового наклона'],
 cauchy:['Выбор постоянной по начальной точке','Переход к интегральной форме','Сколько условий нужно задать'],
 separate:['Какие решения можно потерять при делении','Интегрирование обеих частей','Время до равновесия'],
 homogeneous:['Проверка на однородность','Замена переменной и прямые решения','Сдвиг начала координат'],
 linear:['Как собрать производную произведения','Общее решение и вариация постоянной','Нормировка в начальной точке'],
 bernoulli:['Степенная замена','Обратный переход и проверка нуля','Как свести уравнение Риккати к Бернулли'],
 exact:['Условие существования потенциала','Как восстановить недостающую функцию','Когда уровень задает график'],
 factor:['Условие точности новой формы','От какой переменной зависит множитель','Потенциал и связь с линейным уравнением'],
 existence:['Условия существования и единственности','На каком отрезке гарантировано решение','Почему приближения Пикара сходятся'],
 gronwall:['Условия интегральной оценки','Доказательство через вспомогательную функцию','Как оценить расхождение двух решений'],
 extension:['Как соединить локальные решения','Что происходит у конца интервала','Когда продолжение возможно на всем интервале'],
 implicit:['Локальный выбор ветви','Параметризация уравнения Лагранжа','Прямые и огибающая в уравнении Клеро'],
 reduce:['В уравнение входят только производные','Функция как независимая переменная','Замена через логарифмическую производную'],
 wronsky:['Как собрать определитель','Приведение уравнения к нормальному виду','Почему достаточно проверки в одной точке'],
 basis:['Базис пространства решений','Восстановление коэффициентов по начальным данным','Как добавить неоднородную часть'],
 roots:['Различные вещественные корни','Степени при кратном корне','Сопряженная пара и колебания','Замена переменной в уравнении Эйлера'],
 forcing:['Выбор пробного многочлена','Поправка на кратность корня','Как учесть синус и косинус'],
 variation:['Замена постоянных функциями','Система для производных коэффициентов','Роль вронскиана и интегрирование'],
 system:['От чего зависит скорость изменения','От одного уравнения к системе','На каком промежутке существует решение'],
 eliminate:['Как получить вторую производную','Исключение второй координаты','Когда работает нелинейное исключение'],
 integral:['Проверка постоянства вдоль решения','Траектории на поверхностях уровня','Сколько интегралов независимы'],
 exponent:['Степенной ряд и начальная матрица','Вычисление через жордановы клетки','Проверка по определителю'],
 euler:['Решения вдоль собственных векторов','Переход от комплексной пары к вещественным решениям','Когда нужен присоединенный вектор'],
 sysvar:['Проверка фундаментальной матрицы','Уравнение для переменных коэффициентов','Подбор решения для экспоненциальной правой части'],
 phase:['Равновесия и нульклины','Наклон кривой и направление движения','Что означает возврат в ту же точку'],
 classify:['Знак определителя и седло','Как различить узел, центр и фокус','Притяжение и направление вращения'],
 nonlinear:['Линеаризация вблизи равновесия','Гиперболичность и ветви седла','Как дополнить портрет вдали от равновесий'],
 cycle:['Поиск периодической орбиты в полярных координатах','Устойчивость по изменению радиуса','Как найти орбиту с помощью кольца'],
 energy:['Проверка сохранения энергии','Границы движения и точки поворота','Когда колебания сменяются вращением'],
 stability:['Насколько близко должны начинаться решения','Что добавляет требование притяжения','Уравнение для отклонения в линейной системе'],
 approx:['Вывод об устойчивости по спектру','Когда важны нелинейные члены','Корни на мнимой оси в линейном случае'],
 lyapunov:['Знаки функции и ее производной','Почему траектория остается внутри сферы','Признак неустойчивости Четаева'],
 param:['Когда можно дифференцировать решение','Уравнение в вариациях вдоль траектории','Чувствительность к начальным данным'],
 transport:['Производная вдоль характеристики','Как первый интеграл задает решение','Учет ненулевой правой части'],
 quasi:['Касательное поле в пространстве','Поверхность из двух первых интегралов','Что происходит при пересечении характеристик'],
 data:['Характеристики из начальной кривой','Проверка обратимости замены координат','Данные вдоль одной характеристики']
};
// Emphasise the mathematical term without changing the searchable title.
const headingTerms={
 ode:'решения и изоклины',cauchy:'начальные условия',separate:'разделяющимися переменными',homogeneous:'замена отношения',
 linear:'первого порядка',bernoulli:'степенная замена',exact:'полных дифференциалах',factor:'в точную',
 existence:'приближения Пикара',gronwall:'зависимость от начальных данных',extension:'существования решения',
 implicit:'уравнения Лагранжа и Клеро',reduce:'отсутствующей переменной',wronsky:'формула Лиувилля',
 basis:'принцип суперпозиции',roots:'постоянными коэффициентами',forcing:'резонанс',variation:'произвольных постоянных',
 system:'к системе',eliminate:'к одному уравнению',integral:'вдоль решения',exponent:'начальное состояние',
 euler:'собственные векторы',sysvar:'фундаментальная матрица',phase:'фазовый портрет',classify:'равновесий линейной системы',
 nonlinear:'линеаризация',cycle:'предельный цикл',energy:'уровни энергии',stability:'притяжение',
 approx:'по первому приближению',lyapunov:'признак Четаева',param:'с параметром и начальными данными',
 transport:'в частных производных',quasi:'зависит от решения',data:'в частных производных'
};
function heading(t){
 const term=headingTerms[t.id];
 return term?esc(t.title).replace(term,'<span>'+esc(term)+'</span>'):esc(t.title);
}
function showLecture(t,tab){
 let g=groupBy(t.group),i=ODE.indexOf(t),prev=ODE[i-1],next=ODE[i+1];
 main.innerHTML=`<div class="toolbar"><button id="sideToggle" class="btn">|&lt; Темы</button>
 <a href="#topic/${t.id}" aria-current="page">// Конспект</a>${linked('map/links/'+t.id,'o-o Связи тем','')}${linked('lab/'+labFor(t),'~* Опыты','')}${linked('task/'+t.id,'(?) Задача','')}<span class="push"></span>${linked('notes','~/ Тетрадь','textlink')}</div>
 <div class="studyLayout"><aside class="topics" aria-label="Список тем">${groups.map(([id,name,,tone])=>`<h3 style="color:var(--${tone})">${name}</h3>${ODE.filter(x=>x.group===id).map((x,j)=>`<a href="#topic/${x.id}" style="--tone:var(--${groups[j][3]})" ${x===t?'aria-current="page"':''}><i>${isDone(x)?'✓':'▪'}</i>${x.name}</a>`).join('')}`).join('')}</aside>
 <article class="lecture"><div class="lessonHead">${lectureFlowers(t.group,i,t.id)}<div class="eyebrow" style="color:var(--${g[3]})"><span>✶ ${t.name}</span><span class="lessonSources"><button data-pdf="${t.refs[0].join('/')}">/| Конспект PDF</button><a href="#map/a0/${t.id}" aria-label="Открыть тему «${esc(t.name)}» на карте A0">На карте A0</a></span></div>
 <h1>${heading(t)}</h1><p>${math(t.lead)}</p></div>
 <div class="lessonCols"><section><div id="experience"></div>
 <div class="formulaBox"><div class="equation">${tex(t.formula)}</div><button class="textlink" data-pack="${t.id}">[#] На доску</button></div></section>
 <section class="learn"><div class="stepHead"><h3>Ход рассуждения</h3><button type="button" class="textlink" id="expandSteps" aria-controls="lectureSteps">Развернуть все</button></div>
 <div id="lectureSteps">${t.body.map((v,i)=>`<details class="lessonStep" ${i===0?'open':''}><summary><i>${flare(i)}</i><span>${esc(lectureSteps[t.id][i])}</span></summary><p>${math(v)}</p></details>`).join('')}</div>
 <div class="trap"><b>Обратите внимание</b><p>${math(t.trap)}</p></div>
 <details><summary>${math(t.question)}</summary><p>${math(t.answer)}</p></details>
 ${noteField(t)}<div class="buttons">${linked('task/'+t.id,'Разобрать задачу','btn primary')}<button class="btn mark" aria-pressed="${isDone(t)}">${isDone(t)?'✓ Изучено':'Отметить изученным'}</button></div></section></div>
 <section class="original"><h3>Страницы конспектов</h3>${sources(t)}</section>
 <div class="turn">${prev?linked('topic/'+prev.id,'Ранее · '+prev.name,'textlink'):linked('map','Вся карта','textlink')}${next?linked('topic/'+next.id,'Дальше · '+next.name,'textlink'):linked('check','Самопроверка','textlink')}</div>
 </article></div>`;
 const aside=el('.topics'),small=matchMedia('(max-width:820px)');
 const steps=all('.lessonStep'),expand=el('#expandSteps');
 const expanded=()=>steps.every(step=>step.open);
 const syncLabel=()=>{expand.textContent=expanded()?'Свернуть все':'Развернуть все'};
 steps.forEach(step=>step.ontoggle=syncLabel);
 expand.onclick=()=>{
  const open=!expanded();
  steps.forEach(step=>step.open=open);
  syncLabel()
 };
 const openSide=()=>{let link=aside.querySelector('a[aria-current]');aside.scrollTop=Math.max(0,link.offsetTop-aside.offsetTop-120)};
 el('#sideToggle').onclick=()=>{aside.classList.toggle('flip');openSide()};openSide();
 el('.lecture').onclick=()=>{if(small.matches)aside.classList.remove('flip')};
 el('.mark').onclick=e=>{let was=isDone(t);set('done:'+t.id,was?'':'yes');e.target.textContent=was?'Отметить изученным':'✓ Изучено';e.target.setAttribute('aria-pressed',!was);el('.topics a[aria-current] i').textContent=was?'▪':'✓'};
 experiment(labFor(t),true);
}
document.addEventListener('input',e=>{if(e.target.dataset.noteId)set('note:'+e.target.dataset.noteId,e.target.value)});
function page(title,subtitle,html){
 main.innerHTML=`<div class="paper"><div class="eyebrow">✶ Дифференциальные уравнения</div><h1>${title}</h1>${subtitle?`<p>${subtitle}</p>`:''}${html}</div>`
}
function showBooks(){
 page('Учебные материалы','И. В. Асташова · Механико-математический факультет МГУ',`<div class="buttons" style="margin-bottom:22px"><a class="btn" href="atlas-map.pdf" target="_blank" rel="noopener">Карта A0 · PDF</a><a class="btn" href="atlas.pdf" target="_blank" rel="noopener">Таблица с пояснениями · A0 · PDF</a></div><div class="books">${Object.keys(docs).map((k,i)=>`<section><small>${[50,62,45,80][i]} стр. · PDF</small><h2>${docs[k]}</h2><p>${['От изоклин до линейных уравнений высших порядков.','13 семинаров по уравнениям первого и высших порядков.','Системы, фазовые портреты, устойчивость и метод характеристик.','11 семинаров по линейным системам, устойчивости и фазовым портретам.'][i]}</p><div class="buttons"><button class="btn" data-pdf="${k}">Читать</button><a class="textlink" href="${k}.pdf" download="Диффуры · ${docs[k]}.pdf">Скачать PDF</a></div></section>`).join('')}</div><p>В студенческих записях встречаются опечатки. Ссылки на карте ведут на страницы PDF, номера на самих листах могут отличаться.</p><div class="buttons">${linked('bank/s1/1','Семинары I')}${linked('bank/s2/1','Семинары II')}${linked('handbook','Формулы')}${linked('map','Карта A0')}</div>`)
}
function handbook(){
 page('Справочник формул','',`<div class="buttons"><input id="findFormula" type="search" placeholder="Тема или формула" aria-label="Поиск формулы"><button data-act="print" class="btn">Печать / PDF</button></div><div id="formulas"></div>`);
 function filter(){
 const q=el('#findFormula').value.trim().toLowerCase().replaceAll('\u0451','е');
 el('#formulas').innerHTML=groups.map(([id,name,,tone])=>{
  const ts=ODE.filter(t=>t.group===id&&[name,t.title,t.name,t.formula,t.lead].join(' ').toLowerCase().includes(q));if(!ts.length)return '';
  return `<h3 style="color:var(--${tone})">${name}</h3>${ts.map(t=>`<div class="formRow">${linked('topic/'+t.id,t.name,'')}<div class="equation">${tex(t.formula)}</div><button class="textlink" data-pack="${t.id}">[#] На доску</button></div>`).join('')}`
 }).join('')||'<p>Совпадений нет. Попробуйте название метода.</p>'
 }filter();el('#findFormula').oninput=filter
}
function showNotes(){
 let answered=ODE.filter(t=>get('q:'+t.id)==='1');
 page('Тетрадь',`Изучено ${ODE.filter(isDone).length} из ${ODE.length} тем. Отмечено «Знаю» при самопроверке — ${answered.length}.`,`<div class="buttons">${linked('bank/mine','Мои задачи')}${linked('check','Самопроверка')}${linked('board','Доска')}<button class="btn" id="downloadNotes">Скачать записи</button></div>
 <h3>Общие записи</h3><textarea aria-label="Общие записи" rows="6" placeholder="Здесь можно записать вопрос к семинару или план повторения…" data-note-id="free">${esc(get('note:free'))}</textarea>
 <h3>По темам</h3>${ODE.map(t=>`<section class="noteRow">${linked('topic/'+t.id,(isDone(t)?'✓ ':'')+t.name,'textlink')}${noteField(t)}</section>`).join('')}`);
 el('#downloadNotes').onclick=()=>{const a=document.createElement('a');a.download='Тетрадь — диффуры.txt';a.href=URL.createObjectURL(new Blob([get('note:free')+'\n\n'+ODE.map(t=>(isDone(t)?'[✓] ':'')+t.title+'\n'+get('note:'+t.id)).join('\n\n')],{type:'text/plain'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
}
function showCheck(t){
 const n=ODE.indexOf(t),next=ODE[(n+1)%ODE.length];
 page('Самопроверка',`${n+1} из ${ODE.length} · ${groupBy(t.group)[1]}`,`<section class="test"><h2>${t.name}</h2><p>${math(t.question)}</p><textarea aria-label="Мой ответ" placeholder="Запишите ответ или проговорите его вслух" rows="3"></textarea><details><summary>Сверить ответ</summary><p>${math(t.answer)}</p><div class="buttons"><button class="btn" data-answer="0">Повторить позже</button><button class="btn primary" data-answer="1">Знаю</button></div></details>
 <div class="buttons">${linked('topic/'+t.id,'К лекции')}${linked('check/'+next.id,'Дальше')}<button class="btn" id="shuffle">Случайная тема</button></div></section>
 <h3>Повторение</h3><div class="buttons">${ODE.map((x,i)=>`<a title="${x.name}" class="btn" href="#check/${x.id}" style="color:var(--${get('q:'+x.id)==='1'?'green':get('q:'+x.id)==='0'?'gold':'dim'})">${i+1}</a>`).join('')}</div>`);
 all('[data-answer]').forEach(b=>b.onclick=()=>{set('q:'+t.id,b.dataset.answer);location.hash='check/'+next.id});
 el('#shuffle').onclick=()=>{location.hash='check/'+ODE[(n+1+Math.floor(Math.random()*(ODE.length-1)))%ODE.length].id}
}

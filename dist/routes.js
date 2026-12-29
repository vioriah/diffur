(() => {
'use strict';
const m = String.raw;
const names = ['Остывание','Замена','Потенциал','Колебания','Равновесие','Перенос'];
const modes = ['Задача','Новый случай','Самопроверка'];
const memory = names.map(() => ({round:0,seed:1,tries:[{},{},{}]}));
let active = 0;
function plot(title, drawing) {
  return `<svg class="rt-plot" viewBox="0 0 360 134" role="img" aria-label="${title}" fill="none" stroke-linejoin="round" stroke-linecap="round">${drawing}</svg>`;
}
function line(d, color='lilac', size=1.4, dash='') {
  return `<path d="${d}" stroke="var(--${color})" stroke-width="${size}" stroke-dasharray="${dash||'none'}"/>`;
}
function label(x,y,s,c='ink',a='middle'){
  return `<text x="${x}" y="${y}" fill="var(--${c})" text-anchor="${a}">${s}</text>`;
}
function point(x,y,c='pink'){
  return `<circle cx="${x}" cy="${y}" r="4.4" fill="var(--panel)" stroke="var(--${c})" stroke-width="2.7"/>`;
}
function curve(f,c='cyan',w=2.2) {
  let d='';
  for(let i=0;i<=160;i++) d+=(i?'L':'M')+f(i/160).map(v=>v.toFixed(2)).join(' ');
  return line(d,c,w);
}
const axes=()=>line('M31 9V110H346m-6-4 6 4-6 4M27 15l4-6 4 6','dim');
function example(i,n) {
  const b=n%2, k=Math.floor(n/2)%3;
  if(i===0){
    const t=b?20+2*k:0, d=(6+k+b)*8, h=4+2*k+b, count=b?3:2;
    const end=t+d/2**count, level=t?90:110, ex=46+81*count;
    return {
      topic:'linear',lane:b, title:'Как быстро остывает вода?',
      scene:m`В комнате $${t}^\circ\mathrm C$. Вода остывает по закону Ньютона. Каждые $${h}$ мин разность температур воды и воздуха уменьшается вдвое. Начальная температура воды $${t+d}^\circ\mathrm C$.`,
      sketch:plot('Температура воды приближается к температуре воздуха',axes()+line(`M33 ${level}H342`,'lilac',1.5,'5 5')+
        curve(u=>[46+285*u,level-(level-20)*2**(-285*u/81)])+point(46,20)+label(65,21,(t+d)+'°','pink','start')+
        label(342,level-20,t+'°','lilac','end')+
        Array.from({length:count},(_,j)=>line(`M${46+81*(j+1)} 110V${level-(level-20)/2**(j+1)}`,'dim',1,'3 3')+label(46+81*(j+1),128,(j+1)*h+' мин')).join('')+
        point(ex,level-(level-20)/2**count)+label(ex,level-(level-20)/2**count-10,'?','pink')),
      prompt:m`Выберите ветвь по температуре воздуха $T_c$. Сколько градусов покажет термометр через $${count*h}$ мин?`,
      unit:'°C',value:end,
      top:['Закон Ньютона',m`T'=-k(T-T_c)`,'Убывает разность температур. Чем она больше, тем быстрее меняется температура воды.'],
      choices:[
        ['Без сдвига',m`T'=-kT`,'воздух 0 °C','делим пополам','Если в комнате ноль градусов, разность температур равна температуре воды по шкале Цельсия.'],
        ['Сдвиг температуры',m`z=T-T_c`,'воздух выше 0 °C','возвращаем сдвиг',m`Замените температуру на разность $z$. В конце прибавьте $T_c$ к найденной разности.`]
      ],
      bottom:['Через n промежутков',m`T_n=T_c+\dfrac{T_0-T_c}{2^n}`,'Разделите время наблюдения на длительность одного промежутка.'],
      hint:'Посчитайте число промежутков. За каждый из них вдвое уменьшается именно разность температур.',
      solution:[m`Начальная разность $${t+d}-${t}=${d}$ градусов.`,m`Прошло $${count*h}/${h}=${count}$ промежутка. Разность стала $${d}/2^{${count}}=${end-t}$.`,m`Температура воды $${t}+${end-t}=${end}^\circ\mathrm C$.`]
    };
  }
  if(i===1){
    const a=2+k,q=5+2*k, v=(b?1:-1)*(q-a), rhs=b?'': 'y^2';
    return {
      topic:b?'linear':'bernoulli',lane:b,title:'Как убрать степень y?',
      scene:m`Дано уравнение $y'+${a}y=${q}e^x${rhs}$ с условием $y(0)=1$. Нужно привести его к линейному уравнению для $z$.`,
      sketch:plot('Уравнение для исходной и новой функции',line('M135 66H222m-7-5 7 5-7 5','lilac',2)+
        line('M27 66a47 47 0 1 0 94 0a47 47 0 1 0-94 0','pink',2)+
        line('M239 66a47 47 0 1 0 94 0a47 47 0 1 0-94 0','cyan',2)+
        label(74,61,'y(0) = 1','pink')+label(74,83,'y′(0)')+label(178,51,'замена','lilac')+label(286,61,'z(0) = 1','cyan')+label(286,83,'z′(0) = ?')),
      prompt:m`Выберите замену по степени $y$ в правой части. Каково значение $z'(0)$?`,value:v,
      top:['Степень в правой части',m`y'+py=q(x)y^m`,'Сравните правую часть с общей записью. Свободное от y слагаемое соответствует нулевой степени.'],
      choices:[
        ['Бернулли',m`z=1/y`,'m = 2','смена знака',m`При $y\ne0$ делим на $y^2$. Производная обратной величины равна $-y'/y^2$.`],
        ['Линейное уравнение',m`z=y`,'m = 0','без замены',m`При нулевой степени $y^0=1$ в окрестности начальной точки. Перенесите $py$ вправо.`]
      ],
      bottom:['Начальный наклон',m`z'(0),\quad z(0)=1`,m`Подставьте $x=0$ в преобразованное уравнение и используйте $e^0=1$.`],
      hint:m`Сначала найдите $y'(0)$. Если $z=1/y$, проверьте знак при дифференцировании.`,
      solution:[m`Начальная производная $y'(0)=${q}-${a}=${q-a}$.`,
        b?m`Уравнение уже линейное, поэтому $z=y$.`:m`Справа стоит $y^2$. После замены $z=1/y$ имеем $z'=-y'/y^2$.`,
        m`При $y(0)=1$ получаем $z'(0)=${v}$.`]
    };
  }
  if(i===2){
    const a=b?2+k:1, x=2+k, y=3+k+b;
    return {
      topic:b?'factor':'exact',lane:b,title:'Нужен ли множитель?',
      scene:m`При $x>0$ задано $${a===1?'':a}y\,dx+x\,dy=0$. Интегральная кривая проходит через точку $(${x},${y})$.`,
      sketch:plot('Семейство линий уровня и заданная точка',axes()+[0.45,1,1.7].map(r=>{
        const x0=143*(r/2)**(1/a);
        return curve(t=>{const h=x0+t*(300-x0);return [31+h,110-49*r*(143/h)**a]},r===1?'cyan':'lilac',r===1?2.4:1)
      }).join('')+point(174,61)+label(191,55,`(${x}, ${y})`,'pink','start')+label(15,16,'y')+label(340,129,'x')),
      prompt:m`Сравните $P_y$ и $Q_x$. Найдите константу $C$ в записи $x^a y=C$, где $a$ — коэффициент при $y\,dx$.`,value:x**a*y,
      top:['Дифференциальная форма',m`P\,dx+Q\,dy=0`,m`Сравните частные производные коэффициентов. Здесь $P=ay$, $Q=x$.`],
      choices:[
        ['Полный дифференциал',m`d(xy)`,'Pᵧ = Qₓ','без множителя',m`При $a=1$ получаем правило дифференцирования произведения.`],
        ['Множитель',m`\mu=x^{a-1}`,'Pᵧ ≠ Qₓ','умножаем форму',m`При $a\ne1$ отношение $(P_y-Q_x)/Q=(a-1)/x$ дает множитель $x^{a-1}$.`]
      ],
      bottom:['Уровень потенциала',m`x^a y=C`,'Подставьте обе координаты заданной точки в потенциал.'],
      hint:m`Здесь $Q_x=1$. Продифференцируйте $x^a y$ и посмотрите, на что пришлось умножить исходную форму.`,
      solution:[m`Находим $P_y=${a}$, $Q_x=1$.`,b?m`Умножение на $x^{${a-1}}$ превращает левую часть в $d(x^{${a}}y)$.`:m`Получаем $d(xy)=0$ без дополнительного множителя.`,m`Подставляем точку. Получаем $C=${x}^{${a}}\cdot${y}=${x**a*y}$.`]
    };
  }
  if(i===3){
    const w=3+k, v=b?w-1:w, f=b?w*w-v*v:2*w, a=2+k+b;
    return {
      topic:'forcing',lane:b,title:'Возникает ли резонанс?',
      scene:m`Осциллятор описывает уравнение $y''+${w*w}y=${a*f}\cos(${v}t)$. Сравните собственную частоту $\omega$ и частоту внешней силы $\nu$.`,
      sketch:plot('Сравнение собственной и внешней частот за одинаковое время',[w,v].map((j,t)=>line(`M89 ${35+t*63}H342`,'dim',1)+
        curve(r=>[90+250*r,35+t*63-23*Math.cos(j*2*Math.PI*r)],t?'pink':'cyan')+label(42,40+t*63,(t?'ν':'ω')+' = '+j,t?'pink':'cyan')).join('')),
      prompt:m`Выберите вид частного решения $y_p$ и найдите его коэффициент $A$.`,value:a,
      top:['Частоты',m`y''+\omega^2 y=F\cos(\nu t)`,m`Собственная частота равна положительному корню из коэффициента при $y$.`],
      choices:[
        ['Резонанс',m`At\sin(\nu t)`,'ω = ν','2ωA = F',m`Косинус уже входит в однородное решение. Для $At\sin(\omega t)$ слева остается $2\omega A\cos(\omega t)$.`],
        ['Разные частоты',m`A\cos(\nu t)`,'ω ≠ ν','(ω² − ν²)A = F',m`Вторая производная равна $-\nu^2 A\cos(\nu t)$. После сложения остается разность квадратов частот.`]
      ],
      bottom:['Сравнение коэффициентов',m`y_p''+\omega^2 y_p=F\cos(\nu t)`,'Сравните множители при одинаковых косинусах. Начальные условия для этого не нужны.'],
      hint:m`Сначала извлеките квадратный корень из $${w*w}$. Если частоты совпали, в пробном решении появится множитель $t$.`,
      solution:[m`В этой задаче $\omega=${w}$, $\nu=${v}$.`,b?m`Частоты различны. Подставляем $A\cos(${v}t)$ и получаем $(${w*w}-${v*v})A=${a*f}$.`:m`Частоты совпали. Подставляем $At\sin(${v}t)$ и получаем $2\cdot${w}A=${a*f}$.`,m`Делим на $${f}$ и находим $A=${a}$.`]
    };
  }
  if(i===4) {
    const a=k+2,d=(k+3)*(b?-1:1);
    let field=line('M15 67H345m-5-4 5 4-5 4M180 5V129M176 10l4-5 4 5','dim',1);
    for(const sx of [-1,1])for(const sy of [-1,1]) {
      const c=b?5/a:0.5, coords=(t)=>[180+sx*142*Math.exp(-a*t),67+sy*53*Math.exp(d*(t-(b?0:c)))];
      field+=curve(u=>coords(c*u),'cyan');
      const at=b?0.16:0.42;
      const [x,y]=coords(at*c),[X,Y]=coords((at+0.01)*c),r=Math.atan2(Y-y,X-x);
      field+=line(`M${x-8*Math.cos(r-.55)} ${y-8*Math.sin(r-.55)}L${x} ${y}L${x-8*Math.cos(r+.55)} ${y-8*Math.sin(r+.55)}`,'cyan',2);
    }
    return {
      topic:'classify',lane:b,title:'Куда идут траектории?',
      scene:m`На фазовой плоскости задана система $\dot x=-${a}x$, $\dot y=${d}y$. Исследуйте положение равновесия в начале координат.`,
      sketch:plot('Фазовые траектории диагональной системы',field+point(180,67)+label(340,86,'x')+label(196,16,'y')),
      prompt:m`Выберите тип точки покоя по знакам собственных значений. Чему равен определитель матрицы $A$?`,value:-a*d,
      top:['Диагональная система',m`A=\operatorname{diag}(\lambda_1,\lambda_2)`,m`Числа на диагонали задают множители в экспонентах $e^{\lambda_i t}$.`],
      choices:[
        ['Седло',m`\lambda_1<0<\lambda_2`,'разные знаки','произведение < 0','Вдоль одной оси траектории стремятся к началу, вдоль другой удаляются от него.'],
        ['Устойчивый узел',m`\lambda_1,\lambda_2<0`,'оба отрицательны','произведение > 0','Обе координаты стремятся к нулю. Скорости затухания различны.']
      ],
      bottom:['Определитель матрицы',m`\det A=\lambda_1\lambda_2`,'Перемножьте коэффициенты на главной диагонали с учетом знаков.'],
      hint:'Если одна координата растет по модулю, а другая убывает, равновесие неустойчиво.',
      solution:[m`Собственные значения равны $-${a}$ и $${d}$.`,b?'Оба числа отрицательные и разные. Получается асимптотически устойчивый узел.':'Собственные значения разных знаков. В начале координат седло.',m`$\det A=(-${a})\cdot(${d})=${-a*d}$.`]
    };
  }
  const c=2+k,x=3+k,t=2+b,start=x-(b?-1:1)*c*t,offset=2+k;
  const left=b?70:80,right=b?310:300;
  return {
    topic:'transport',lane:b,title:'Откуда пришел сигнал?',
    scene:m`Сигнал распространяется без изменения формы. Известны уравнение $u_t${b?'-':'+'}${c}u_x=0$ и начальный профиль $u(x,0)=x^2+${offset}$.`,
    sketch:plot('Характеристика, проходящая через точку наблюдения',axes()+line(`M${b?left:right} 110V23H31`,'dim',1,'4 4')+
      line(`M${b?right:left} 110L${b?left:right} 23`,'cyan',2.5)+point(b?right:left,110)+point(b?left:right,23)+label(b?right:left,130,'x₀ = ?','pink')+
      label(b?left:right,14,`(${x}, ${t})`,'pink')+label(16,15,'t')+label(341,128,'x')),
    prompt:m`Выберите направление движения и найдите $u(${x},${t})$, пройдя по характеристике до $t=0$.`,value:start*start+offset,
    top:['Уравнение переноса',m`u_t+v u_x=0`,m`На характеристике $x=x_0+vt$ производная $u$ по времени равна нулю.`],
    choices:[
      ['Вправо',m`x_0=x-ct`,'v = c > 0','вычитаем путь','Чтобы вернуться к началу движения, идите влево на пройденное расстояние.'],
      ['Влево',m`x_0=x+ct`,'v = −c < 0','прибавляем путь','Чтобы вернуться к началу движения, идите вправо на пройденное расстояние.']
    ],
    bottom:['Начальный профиль',m`u(x,t)=u(x_0,0)`,'Значение функции сохраняется вдоль характеристики. Используйте найденную начальную координату.'],
    hint:m`Различайте скорость $v$ со знаком и ее модуль $c=|v|$. Для обратного хода используйте $x_0=x-vt$.`,
    solution:[m`Скорость $v=${b?-c:c}$. За время $${t}$ смещение составило $${(b?-c:c)*t}$.`,m`Начальная координата $x_0=${x}${b?'+':'-'}${c*t}=${start}$.`,m`Искомое значение $u(${x},${t})=(${start})^2+${offset}=${start*start+offset}$.`]
  };
}

function number(s) {
  const t=s.trim().replace(/−/g,'-').replace(/,/g,'.');
  if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:\s*\/\s*[+-]?(?:\d+(?:\.\d*)?|\.\d+))?$/.test(t)) return NaN;
  const [a,b=1]=t.split('/').map(Number);
  return b?a/b:NaN;
}
window.showRoutes=function(container) {
  const $=s=>container.querySelector(s);
  const $$=s=>container.querySelectorAll(s);
  const fmt=t=>window.math(t);
  const tx=t=>window.tex(t);
  const button=(title,attr,cls='')=>`<button type="button" class="${cls}" ${attr}>${title}</button>`;
  let q,state,thread,recall;
  const tabs=(list,pos,key)=>list.map((s,i)=>button(s,`data-${key}="${i}" aria-pressed="${i===pos}"`)).join('');
  function mount(){
    thread=memory[active];
    recall=thread.round===2;
    state=thread.tries[thread.round];
    q=example(active,recall?4+(active%2):thread.round===1?thread.seed:0);
    const topic=window.ODE.find(o=>o.id===q.topic);
    const details=(key,title,text)=>`<details data-box="${key}" ${state[key]?'open':''}><summary>${title}</summary>${text}</details>`;
    const solved=`<ol>${q.solution.map(step=>`<li>${fmt(step)}</li>`).join('')}</ol>`;
    container.innerHTML=`<div class="rt-root">
      <nav class="rt-nav" aria-label="Выберите маршрут">${tabs(names,active,'route')}</nav>
      <div class="rt-frame">
        <section class="rt-intro">
          <div class="rt-modes" role="group" aria-label="Режим задачи">${tabs(modes,thread.round,'round')}</div>
          <h2>${q.title}</h2><p>${fmt(q.scene)}</p>${q.sketch}
          <p>${fmt(q.prompt)}</p>
        </section>
        <section class="rt-chart" aria-label="Ход решения">
          <div class="rt-bar"><span>${recall?'Восстановите ход решения':'Выберите ветвь на схеме'}</span>
            <a href="#topic/${q.topic}" title="${topic?.title||'Лекция'}">=|= К лекции</a></div>
          <div class="rt-net"></div>
          <div class="rt-meaning" aria-live="polite"></div>
        </section>
        <section class="rt-answers">
          ${recall?'':`<form class="rt-form" autocomplete="off"><label for="rt-value">Ответ</label>
            <input type="text" id="rt-value" inputmode="${q.value<0?'text':'decimal'}" maxlength="40" aria-describedby="rt-status rt-unit">
            <span id="rt-unit">${q.unit||''}</span><button class="rt-primary">Проверить</button></form>`}
          <p id="rt-status" role="status"></p>
          ${details('hint','Подсказка',`<p>${fmt(q.hint)}</p>`)}
          ${details('solution',recall?'Сверить рассуждение':'Показать разбор',solved)}
          <div class="rt-tools">${button(recall?'Далее · '+names[(active+1)%names.length]:modes[thread.round+1],'data-next','rt-bordered')}
          ${thread.round===1?button('Другие числа','data-change','rt-bordered'):''}</div>
        </section>
      </div></div>`;
    const field=$('#rt-value');
    if(field){
      field.value=state.input||'';
      field.oninput=()=>{state.input=field.value;state.feedback='';state.ok=false;feedback()};
      $('.rt-form').onsubmit=e=>{e.preventDefault();check()};
    }
    for (const el of $$('[data-box]'))el.ontoggle=()=>{if(el.isConnected) state[el.dataset.box]=el.open};
    $('.rt-root').onclick=clicked;
    const nav=$('.rt-nav'), current=nav.querySelector('[aria-pressed=true]');
    nav.scrollLeft=current.offsetLeft-(nav.clientWidth-current.offsetWidth)/2;
    container.scrollTop=0;
    renderNet(); feedback();
  }
  function node(data,key){
    return button(`<span>${data[0]}</span><span class="rt-formula">${tx(data[1])}</span>`,`data-step="${key}" aria-pressed="false"`,'rt-node')
  }
  function renderNet(){
    if(recall&&!state.reveal){restore();return}
    $('.rt-net').innerHTML=`<div class="rt-graph">
      ${node(q.top,'top')}
      <div class="rt-pair">${q.choices.map((n,i)=>`<div class="rt-lane"><div class="rt-link"><span>${n[2]}</span></div>${node(n,i)}
      <div class="rt-link rt-in"><span>${n[3]}</span></div></div>`).join('')}</div>
      ${node(q.bottom,'bottom')}</div>${recall?button('Вернуться к цепочке','data-reveal','rt-bordered'):''}`;
    paint()
  }
  function paint(){
    for(const el of $$('[data-step]')) {
      const step=el.dataset.step;
      el.setAttribute('aria-pressed',step===state.focus);
      if(step==='0'||step==='1') el.parentNode.classList.toggle('rt-taken',+step===state.lane);
    }
    const selected=q[state.focus]||q.choices[state.focus];
    $('.rt-meaning').innerHTML=selected?`<b>${selected[0]}</b> · ${fmt(selected.at(-1))}`:
      'Нажмите на одну из двух ветвей. Сравните ее условие с задачей, затем вычислите ответ.';
  }
  function feedback(){
    const p=$('#rt-status');
    p.classList.toggle('rt-done',!!state.ok);
    p.textContent=state.feedback||'';
    $('[data-next]').classList.toggle('rt-primary',!!state.ok);
  }
  function check(){
    const n=number($('#rt-value').value);
    state.ok=false;
    if(state.lane==null)state.feedback='Сначала выберите подходящую ветвь на схеме.';
    else if(state.lane!==q.lane)state.feedback='Проверьте условие выбранной ветви. '+q.hint;
    else if(!Number.isFinite(n))state.feedback='Введите число. Допустимы запятая, точка или дробь.';
    else if(Math.abs(n-q.value)>1e-8)state.feedback='Ветвь выбрана верно. Проверьте вычисления и знак ответа.';
    else{state.ok=true;state.feedback='Верно! Вы выбрали нужную ветвь и получили '+q.value+(q.unit?' '+q.unit:'')+'.'}
    feedback()
  }
  function restore(){
    const seq=state.seq||(state.seq=[]), ended=seq.length===3;
    const order=[[1,2,0],[2,0,1],[2,1,0],[1,0,2],[0,2,1]][active%5];
    const rows=q.solution.map((s,i)=>`<li>${i<seq.length?fmt(s):'<span>…</span>'}</li>`).join('');
    const choices=order.filter(i=>!seq.includes(i)).map(i=>button(fmt(q.solution[i]),`data-place="${i}"`,'rt-choice')).join('');
    $('.rt-net').innerHTML=`<div class="rt-recall">
      <p>Соберите разбор по шагам. Нажмите на действие, которое следует выполнить следующим.</p>
      <ol>${rows}</ol><div class="rt-pool">${choices}</div>
      <div class="rt-tools">${seq.length?button('На шаг назад','data-undo','rt-bordered')+button('Сначала','data-reset','rt-bordered'):''}
      ${button('Открыть схему','data-reveal','rt-bordered')}</div></div>`;
    $('.rt-meaning').textContent=ended?'Цепочка собрана верно. Сравните этот разбор с предыдущим случаем и назовите изменившееся условие.':state.tip||'Выбрано шагов — '+seq.length+' из 3.';
    state.ok=ended;
    feedback();
  }
  function clicked(event){
    const el=event.target.closest('button');
    if(!el)return;
    const d=el.dataset;
    if(d.route!==undefined){active=+d.route;mount();$('.rt-nav [aria-pressed=true]').focus({preventScroll:true})}
    else if(d.round!==undefined){thread.round=+d.round;mount();$('.rt-modes [aria-pressed=true]').focus({preventScroll:true})}
    else if('next'in d){
      if(recall){active=(active+1)%names.length;memory[active].round=0}else thread.round++;
      mount();$('.rt-modes [aria-pressed=true]').focus({preventScroll:true});
    }
    else if('change'in d){thread.seed=thread.seed%5+1;thread.tries[1]={};mount()}
    else if(d.step!==undefined){
      state.focus=d.step;
      if(d.step==='0'||d.step==='1'){
        state.lane=+d.step;
        if(!recall){state.feedback='';state.ok=false;feedback()}
      }
      paint()
    }
    else if('reveal'in d){state.reveal=!state.reveal;renderNet()}
    else if('place'in d||'undo'in d||'reset'in d){
      state.tip='';
      if('undo'in d)state.seq.pop();
      else if('reset'in d)state.seq=[];
      else if(+d.place===state.seq.length)state.seq.push(+d.place);
      else state.tip='Для этого действия еще не хватает данных. Попробуйте другой шаг.';
      restore(); ($('[data-place]')||$('[data-undo]'))?.focus({preventScroll:true})
    }
  }
  mount();
};
})();

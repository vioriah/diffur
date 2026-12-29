(() => {
  'use strict';
  const books = {
    lec: {title:'Лекции · Часть 1', pages:50, index:[
      [4,'Основные понятия и уравнения первого порядка'],[6,'Разделение переменных'],
      [7,'Существование и единственность'],[8,'Критерий единственности и особые решения'],
      [10,'Однородные уравнения'],[11,'Линейные уравнения и уравнение Бернулли'],
      [15,'Полные дифференциалы'],[21,'Задачи, приводящие к ОДУ'],[23,'Теорема о задаче Коши'],
      [25,'Лемма Гронуолла'],[27,'Продолжение решений'],[30,'Непрерывная зависимость'],
      [31,'Неявные уравнения'],[35,'Понижение порядка'],[38,'Линейные уравнения высших порядков'],
      [39,'Линейная независимость и вронскиан'],[42,'Фундаментальная система решений'],
      [43,'Неоднородные уравнения'],[45,'Постоянные коэффициенты'],
      [46,'Специальная правая часть'],[48,'Произвольная правая часть']
    ]},
    s1: {title:'Семинары · Часть 1', pages:62},
    book: {title:'Лекции · Часть 2', pages:45, index:[
      [4,'Нормальные системы'],[5,'Сведение уравнения к системе и обратно'],[6,'Первые интегралы'],
      [8,'Матричная экспонента'],[11,'Метод Эйлера'],[12,'Специальная правая часть'],
      [13,'Вариация постоянных'],[14,'Вронскиан и формула Лиувилля'],[16,'Общее решение системы'],
      [17,'Фазовая плоскость'],[19,'Классификация равновесий'],[20,'Таблица фазовых портретов'],
      [26,'Нелинейные системы'],[27,'Предельные циклы'],[28,'Энергия и маятник'],[29,'Устойчивость решения'],
      [32,'Первое приближение'],[36,'Теоремы Ляпунова и Четаева'],[38,'Системы с параметром'],
      [39,'Начальные условия и вариации'],[40,'Метод характеристик'],[41,'Квазилинейные уравнения'],[43,'Задача Коши для УЧП']
    ]},
    s2: {title:'Семинары · Часть 2', pages:80},
    ...window.ACADEMY_BOOKS
  };
  const paths = {
    close:'M6 6l12 12M6 18 18 6', toc:'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
    prev:'m15 5-7 7 7 7', next:'m9 5 7 7-7 7', less:'M5 12h14', more:'M5 12h14M12 5v14',
    fit:'M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4M9 8h6v8H9Z',
    drop:'m6 9 6 6 6-6', original:'M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4M14 4h6v6m0-6L10 14'
  };
  const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[key]}"/></svg>`;
  const button = (key,label,content=icon(key)) => `<button type="button" data-r="${key}" aria-label="${label}" title="${label}">${content}</button>`;
  const dlg = document.createElement('dialog');
  dlg.id = 'ode-reader';
  dlg.setAttribute('aria-label','Чтение конспектов');
  dlg.innerHTML = `
    <div class="odr-top">
      <div class="odr-source">
        <span class="odr-author"><b>//</b> И. В. Асташова</span>
        <label class="odr-select">
          <select aria-label="Выбрать конспект">${Object.entries(books).map(([id,b])=>`<option value="${id}">${b.title}</option>`).join('')}</select>
          ${icon('drop')}
        </label>
      </div>
      <div class="odr-tools">
        ${button('toc','Оглавление',icon('toc')+'<span>Темы</span>')}
        <div class="odr-group">
          ${button('prev','Предыдущая страница (←)')}
          <input inputmode="numeric" type="text" maxlength="3" autocomplete="off" aria-label="Номер страницы PDF" title="Номер страницы PDF · Enter">
          <span class="odr-total"></span>
          ${button('next','Следующая страница (→)')}
        </div>
        <div class="odr-group">
          ${button('less','Уменьшить (−)')}
          ${button('zoom','По ширине (0)','100%')}
          ${button('more','Увеличить (+)')}
          ${button('fit','Страница целиком (F)')}
        </div>
      </div>
      <div class="odr-actions">
        <a target="_blank" rel="noopener" title="Открыть оригинал в новой вкладке" aria-label="Открыть оригинал в новой вкладке">${icon('original')}<span>PDF</span></a>
        ${button('close','Закрыть конспект (Esc)')}
      </div>
    </div>
    <div class="odr-note" hidden></div>
    <div class="odr-body">
      <div class="odr-curtain" hidden></div>
      <div class="odr-side" id="ode-reader-toc">
        <div class="odr-caption">Оглавление <span>стр.</span></div>
        <div class="odr-list" role="navigation" aria-label="Оглавление конспекта"></div>
      </div>
      <div class="odr-stage">
        <div class="odr-scroll" role="region" tabindex="0" autofocus aria-label="Текущая страница конспекта"></div>
        <div class="odr-loading" role="status">Открываем страницу…</div>
        <div class="odr-error" hidden>
          <strong>Не удалось отобразить страницу</strong>
          <p></p>
          <a target="_blank" rel="noopener">Открыть оригинал PDF</a>
        </div>
      </div>
    </div>
    <div class="odr-foot">
      <span>Конспект составили студенты. Возможны ошибки.</span>
      <span class="odr-keys">← → листать · + − масштаб · Esc закрыть</span>
    </div>`;
  const find = selector => dlg.querySelector(selector);
  const ctrl = key => find('[data-r="'+key+'"]');
  const pageBox = find('input'), total = find('.odr-total'), select = find('select');
  const side = find('.odr-side'), toc = find('.odr-list'), curtain = find('.odr-curtain');
  const scroll = find('.odr-scroll'), stage = find('.odr-stage');
  const note = find('.odr-note'), loading = find('.odr-loading'), error = find('.odr-error');
  const narrow = matchMedia('(max-width: 820px)');
  let key, page, pinned, zoom=1, fit=false, current, version=0, rendering, resizeTimer, saveTimer;
  let source, generation=0, library, desktopToc=true;
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  const url = path => new URL(path, document.baseURI).href;
  const storage = id => 'ode.reader.v1.'+id;
  const memory = {};
  function recall(id){
    if (memory[id]) return memory[id];
    try { return JSON.parse(localStorage.getItem(storage(id))) || {}; } catch { return {}; }
  }
  function position(){
    return {
      page, zoom, fit,
      top:scroll.scrollTop/Math.max(1,scroll.scrollHeight-scroll.clientHeight),
      left:scroll.scrollLeft/Math.max(1,scroll.scrollWidth-scroll.clientWidth)
    };
  }
  function remember(){
    clearTimeout(saveTimer);
    if (!key || !dlg.open || !scroll.firstChild) return;
    memory[key] = position();
    try { localStorage.setItem(storage(key),JSON.stringify(memory[key])); } catch {}
  }
  scroll.addEventListener('scroll', () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(remember,180);
  }, {passive:true});
  window.addEventListener('pagehide',remember);
  function outline(){
    const entries = books[key].index || (window.SEMINARS || []).filter(s=>s.doc===key)
      .map(s=>[s.page,s.title,s.num]);
    toc.replaceChildren();
    const front=window.ACADEMY_BOOKS[key]?[]:[[1,'Обложка'],[books[key].index?3:2,'Содержание']];
    for (const [n,title,num] of [...front,...entries]){
      const el = document.createElement('button');
      el.type = 'button';
      el.dataset.page = n;
      const text = document.createElement('span'), p = document.createElement('span');
      if(num){
        const s = document.createElement('small');
        s.textContent = 'Семинар '+num;
        text.append(s);
      }
      text.append(title);
      p.textContent = n;
      el.append(text,p);
      toc.append(el);
    }
  }
  function markPage(){
    let active;
    for(const b of toc.children){
      b.removeAttribute('aria-current');
      if(+b.dataset.page<=page) active=b;
    }
    if (!active) return;
    active.setAttribute('aria-current','location');
    if(!side.hidden) {
      const top = active.getBoundingClientRect().top-toc.getBoundingClientRect().top;
      if(top<0 || top+active.offsetHeight>toc.clientHeight) toc.scrollTop += top-toc.clientHeight/3;
    }
  }
  function showToc(show){
    side.hidden = !show;
    ctrl('toc').setAttribute('aria-expanded',String(show));
    ctrl('toc').setAttribute('aria-controls',side.id);
    curtain.hidden = !(show && narrow.matches);
    stage.inert = !curtain.hidden;
    if (!narrow.matches) desktopToc=show;
    if (show) markPage();
  }
  function displayInfo(){
    find('.odr-author').innerHTML='<b>//</b> '+(window.ACADEMY_BOOKS[key]?'Академка':'И. В. Асташова');
    select.value = key;
    pageBox.value=page;
    total.textContent = '/ '+books[key].pages;
    ctrl('prev').disabled=page===1;
    ctrl('next').disabled=page===books[key].pages;
    note.hidden = !(pinned && pinned.id===key && pinned.page===page);
    note.textContent = note.hidden ? '' : pinned.text;
    const label=books[key].title+', страница '+page+' из '+books[key].pages;
    scroll.setAttribute('aria-label',label);
    dlg.querySelectorAll('a').forEach(a=>{a.href=url(key+'.pdf')+'#page='+page});
    markPage();
  }
  async function load(id){
    if (location.protocol==='file:') throw Error('file');
    if(!library) {
      library=await import(url('reader/pdf.js'));
      library.GlobalWorkerOptions.workerSrc=url('reader/pdf.worker.js');
    }
    if (!dlg.open || id!==key) return;
    if(!source){
      const task=library.getDocument({url:url(id+'.pdf'),isEvalSupported:false});
      source=task;
      task.promise.catch(()=>{ if(source===task)source=null; });
    }
    return source.promise;
  }
  function stopRender(){
    clearTimeout(resizeTimer);
    version++;
    if(rendering) rendering.cancel();
    rendering=null;
  }
  function release(){
    stopRender();
    generation++;
    if (source) source.destroy().catch(()=>{});
    source=null;
    current=null;
    scroll.replaceChildren();
  }
  function failed(){
    scroll.replaceChildren();
    loading.hidden=true;
    error.hidden=false;
    find('.odr-error p').textContent=location.protocol==='file:'
      ? 'При открытии с диска браузер может ограничивать доступ к PDF. Откройте файл в отдельной вкладке.'
      : 'Откройте исходный конспект на этой странице в новой вкладке.';
  }
  async function paint(pos){
    if(!dlg.open || !current) return;
    stopRender();
    const local=version;
    const vw=stage.clientWidth, vh=stage.clientHeight;
    if(!vw || !vh) return;
    const size=current.getViewport({scale:1});
    const avail=Math.max(140,Math.min(990,vw-(narrow.matches?12:46)));
    if(fit) zoom=Math.min(1,(vh-32)*size.width/(avail*size.height));
    zoom=clamp(zoom,.15,3.5);
    const view=current.getViewport({scale:avail*zoom/size.width});
    const ratio=Math.min(Math.max(1.5,window.devicePixelRatio||1),Math.sqrt(9600000/(view.width*view.height)),6000/view.height,6000/view.width);
    ctrl('zoom').textContent=Math.round(zoom*100)+'%';
    ctrl('fit').setAttribute('aria-pressed',String(fit));
    ctrl('more').disabled=zoom>=3.5;
    ctrl('less').disabled=zoom<=.25;
    const canvas=document.createElement('canvas');
    canvas.width=Math.ceil(view.width*ratio);
    canvas.height=Math.ceil(view.height*ratio);
    canvas.style.width=view.width+'px';
    canvas.style.height=view.height+'px';
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',books[key].title+', страница '+page);
    try {
      error.hidden=true;
      const job=current.render({viewport:view,canvasContext:canvas.getContext('2d',{alpha:false}),transform:[ratio,0,0,ratio,0,0]});
      rendering=job;
      await job.promise;
      if(local!==version || !dlg.open) return;
      rendering=null;
      loading.hidden=true;
      scroll.replaceChildren(canvas);
      scroll.scrollTop=(pos?.top||0)*(scroll.scrollHeight-scroll.clientHeight);
      scroll.scrollLeft=(pos?.left??.5)*(scroll.scrollWidth-scroll.clientWidth);
      remember();
    } catch(e){
      if (local===version && e.name!=='RenderingCancelledException') failed();
    }
  }
  async function go(id,n,resume=false){
    if (!Object.hasOwn(books,id)) return;
    remember();
    const saved=resume ? recall(id) : {};
    if (key!==id){
      release();
      key = id;
      outline();
      toc.scrollTop=0;
    } else stopRender();
    if(resume) {
      zoom=Number(saved.zoom)||1;
      fit=!!saved.fit;
    }
    const local=++generation;
    page = clamp(Math.trunc(Number(n??saved.page))||1,1,books[id].pages);
    if(narrow.matches)showToc(false);
    current=null;
    scroll.replaceChildren();
    displayInfo();
    loading.hidden=false;
    error.hidden=true;
    try{
      const doc=await load(id);
      if(local!==generation || !doc || !dlg.open) return;
      const next=await doc.getPage(page);
      if(local!==generation || !dlg.open) return;
      current=next;
      await paint(n==null ? saved : null);
    } catch { if(local===generation && dlg.open) failed(); }
  }
  function magnify(action){
    const at=position();
    if(scroll.scrollWidth<=scroll.clientWidth) at.left=.5;
    if(scroll.scrollHeight<=scroll.clientHeight) at.top=0;
    fit=action==='fit' && !fit;
    if(action==='more') zoom*=1.25;
    else if(action==='less') zoom=Math.max(.25,zoom/1.25);
    else if(!fit) zoom=1;
    paint(at);
  }
  const focusPage=()=>scroll.focus({preventScroll:true});
  function close(){
    remember();
    release();
    dlg.close();
  }
  function commit(){
    const raw=pageBox.value.trim();
    const n=/^\d+$/.test(raw) ? clamp(+raw,1,books[key].pages) : page;
    pageBox.value=n;
    if(n!==page) go(key,n);
  }
  dlg.addEventListener('click', e=>{
    const hit=e.target.closest('button');
    if(e.target===curtain){showToc(false);focusPage();return;}
    if(!hit) return;
    if(hit.dataset.page){go(key,+hit.dataset.page);focusPage();return;}
    switch(hit.dataset.r){
      case 'close': close(); break;
      case 'toc': showToc(side.hidden); break;
      case 'prev': go(key,page-1); break;
      case 'next': go(key,page+1); break;
      default: magnify(hit.dataset.r);
    }
  });
  select.addEventListener('change',()=>{go(select.value,undefined,true);focusPage();});
  pageBox.addEventListener('focus',()=>pageBox.select());
  pageBox.addEventListener('change',commit);
  dlg.addEventListener('cancel',e=>{e.preventDefault();close();});
  dlg.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='Escape'){e.preventDefault();close();return;}
    if(e.target===pageBox){
      if(e.key==='Enter'){e.preventDefault();commit();focusPage();}
      return;
    }
    if(e.ctrlKey || e.metaKey || e.altKey || e.target===select) return;
    const k=e.key.toLowerCase();
    if(k==='arrowleft'||k==='pageup'){ if(page>1) go(key,page-1); }
    else if(k==='arrowright'||k==='pagedown'){ if(page<books[key].pages) go(key,page+1); }
    else if(k==='home') go(key,1);
    else if(k==='end') go(key,books[key].pages);
    else if(k==='+'||k==='=') magnify('more');
    else if(k==='-'||k==='_') magnify('less');
    else if(k==='0') magnify('zoom');
    else if(e.code==='KeyF') magnify('fit');
    else return;
    e.preventDefault();
  });
  dlg.addEventListener('click',e=>e.stopPropagation());
  narrow.addEventListener('change',()=>{if(dlg.open) showToc(!narrow.matches && desktopToc);});
  const observer=new ResizeObserver(()=>{
    if(!dlg.open || !current) return;
    clearTimeout(resizeTimer);
    resizeTimer=setTimeout(()=>{if(scroll.firstChild)paint(position());},110);
  });
  observer.observe(stage);
  window.openPDF = (doc='lec',number,message)=>{
    if(!Object.hasOwn(books,doc)) return;
    if(!dlg.isConnected) document.body.append(dlg);
    if(!dlg.open) dlg.showModal();
    pinned=message ? {id:doc,page:Number(number??recall(doc).page)||1,text:String(message)} : null;
    showToc(!narrow.matches && desktopToc);
    focusPage();
    return go(doc,number,true);
  };
})();

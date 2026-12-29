(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const sheet=document.documentElement;
 // This iframe uses the original board's naming for its three layers of paper.
 const palette={
  bg:'bg',surface:'panel',panel:'surface',ink:'ink',muted:'dim',line:'line',
  accent:'accent',pink:'pink',cyan:'cyan',lilac:'lilac',sage:'green',gold:'gold',coral:'red',
  'graph-main':'graph-main','graph-side':'graph-side','graph-accent':'graph-accent','graph-ink':'graph-ink'
 };
 window.boardTheme=theme=>{
  sheet.dataset.lily=['light','acid'].includes(theme)?theme:'dark';
  let colors;
  try {
   if(parent!==window){
    const root=parent.document.documentElement;
    sheet.dataset.accent=root.dataset.accent||'pink';
    sheet.dataset.palette=root.dataset.palette||'';
    if(root.dataset.lily===theme&&(theme==='acid'||root.dataset.palette==='cobalt'))colors=parent.getComputedStyle(root);
   }
  }catch{}
  // Standalone views fall back to the board's own theme variables.
  for(const [token,source] of Object.entries(palette)){
   sheet.style.setProperty('--'+token,colors?.getPropertyValue('--'+source).trim()||'');
  }
  window.dispatchEvent(new Event('lilychange'));
 };
 window.receiveODE=entries=>FormulaBoard.receive(entries);
 try{
  if(window!==parent){
   const root=parent.document.documentElement;
   window.boardTheme(root.dataset.lily);
   new MutationObserver(()=>window.boardTheme(root.dataset.lily)).observe(root,{attributeFilter:['data-lily','data-accent','data-palette']});
  }
 }catch{}
 $('studio-hide').onclick=()=>{$('editor').classList.add('studio-closed');$('studio-show').focus()};
 $('studio-show').onclick=()=>{$('editor').classList.remove('studio-closed');$('studio-hide').focus()};
 const table=$('ode-table'), list=$('ode-list'), search=$('ode-search');
 const fallbacks=[
  ['ode','Поле направлений',"y'=f(x,y)"],
  ['cauchy','Задача Коши',"y'=f(x,y),\\qquad y(x_0)=y_0"],
  ['separate','Разделение переменных',"y'=f(x)g(y)"],
  ['linear','Линейное уравнение',"y'+p(x)y=q(x)"],
  ['bernoulli','Уравнение Бернулли',"y'+p(x)y=q(x)y^n"],
  ['system','Нормальная система',"\\dot{X}=F(t,X)"],
  ['exponent','Матричная экспонента',"X(t)=e^{At}X(0)"],
  ['energy','Интеграл энергии',"E=\\frac{\\dot{x}^2}{2}+U(x)"]
 ].map(([id,name,formula])=>({id,name,formula}));
 function render(){
  let topics=fallbacks;
  try{if(parent.ODE?.length)topics=parent.ODE}catch{}
  const q=search.value.toLowerCase().trim();
  list.replaceChildren();
  for(const {id,name,title,formula} of topics){
   if(!formula||![name,title,formula].join(' ').toLowerCase().includes(q))continue;
   const item=document.createElement('section');
   item.innerHTML='<h3></h3><button type="button">На доску</button><div></div>';
   item.querySelector('h3').textContent=name;
   const btn=item.querySelector('button');
   btn.setAttribute('aria-label','На доску · '+name);
   btn.onclick=()=>{
    table.close();
    window.receiveODE([{text:formula,title:name,source:{name:title||name,href:'#topic/'+id}}]);
   };
   BoardMath.render(item.querySelector('div'),'$'+formula+'$');
   list.append(item);
  }
  if(!list.childElementCount)list.textContent='Совпадений нет. Попробуйте другое название.';
 }
 search.oninput=render;
 $('from-book').onclick=()=>{search.value='';render();table.showModal();search.focus()};
 $('ode-table-close').onclick=()=>table.close();
 table.addEventListener('click',e=>{
  if(e.target!==table)return;
  const r=table.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)table.close();
 });
})();

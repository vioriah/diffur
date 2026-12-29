'use strict';
// Cobalt and tangerine. The cyan highlight sits at the far end of the orbit.
const cobaltInk={
 name:'Кобальт и мандарин',
 paint:['#ff4014','#ff7720','#ffc449','#ff511c','#f74b24','#475fe9','#1642ff','#308bff','#57eff9'],
 dayPaint:['#a34f0c','#d6570b','#d5651e','#ca4006','#a8320d','#344eb2','#163fc5','#245fba','#007f92'],
 bar:['#101852','#234bff','#6ce7ee','#ff6c1e','#ffbd55']
};
function activeInk(){return cobaltInk}
function chips(list){return '<span class="pigments" aria-hidden="true">'+list.map(ink=>'<i style="background:'+ink+'"></i>').join('')+'</span>'}

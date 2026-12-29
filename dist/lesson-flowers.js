'use strict';
// Apply the inks at display time. The unmodified photos keep their soft edges.
function lectureFlowers(group,index,id){
 const motifs=['poppy','sprig','stem','lotus','petals'];
 const offsets={start:0,theory:3,higher:1,systems:4,phase:2,pde:1};
 const motif=motifs[(offsets[group]+index%6)%motifs.length];
 const cool=(index+Math.floor(index/6))%3===1;
 const tones=cool
  ? ['091242','192fb7','254afa','377bff','5de9f9','3386ff','173adc','298bff','63f3ff']
  : ['091242','173cca','296aff','43ddfc','1a46ec','ff4c11','ff751b','ff9b45','ffe3a1'];
 const levels={
  poppy:'-.08 -1.01 -.46 0 1.55',
  sprig:'-.08 -1.02 -.48 0 1.58',
  lotus:'-.08 -1.05 -.47 0 1.60',
  stem:'.50 .34 -.58 0 .08',
  petals:'.88 .32 -.54 0 -.03'
 };
 const tone=levels[motif];
 const transfer=['R','G','B'].map((c,i)=>{
  const ramp=tones.map(hex=>(parseInt(hex.slice(i*2,i*2+2),16)/255).toFixed(3)).join(' ');
  return `<feFunc${c} type="table" tableValues="${ramp}"/>`;
 }).join('');
 return `<div class="lessonPrint ${motif} ${cool?'cool':''} ${id==='cauchy'?'cauchyFlower':''}" aria-hidden="true">
  <svg class="inkDefs" width="0" height="0" focusable="false"><defs>
   <filter id="flower-ink" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
    <feColorMatrix type="matrix" values="${tone} ${tone} ${tone} ${tone}"/>
    <feComponentTransfer>${transfer}<feFuncA type="table" tableValues="0 .18 .77 .97 1 1 1 1 1"/></feComponentTransfer>
   </filter>
  </defs></svg>
  <canvas class="lessonArt" aria-hidden="true"></canvas>
  <div class="petalPrint"><div class="petalPhoto" style="filter:url(#flower-ink) blur(.55px)"></div></div>
  ${flare(0)}${flare(1)}
 </div>`;
}

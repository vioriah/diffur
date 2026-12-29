window.flare = function(index=0){
 const [rays,core,radius]=[[6,2.9,11.8],[4,3.3,11.9],[8,3.5,11.5],[12,4.5,11],[6,4.6,11]][index%5];
 const points=Array.from({length:2*rays},(_,j)=>{
  const angle=j*Math.PI/rays,r=j%2?core:(rays===8&&j%4?8.3:radius);
  return (12+r*Math.sin(angle)).toFixed(2)+','+(12-r*Math.cos(angle)).toFixed(2)
 });
 return '<svg class="flare" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><polygon points="'+points.join(' ')+'"/>'+(index%5===4?'<circle cx="12" cy="12" r="2.1" fill="var(--cut,var(--base,#05091c))"/>':'')+'</svg>'
};
window.phaseArrow='<svg class="phaseArrow" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20 20 4M4 4H20V20"/></svg>';

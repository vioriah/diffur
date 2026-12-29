/* The cover and the laboratory share one trajectory integrator. */
let odeCoverTrace;
window.lorenz=function(canvas,rho=28,texture=.52,cover=false,diff=0,time=45) {
 const d=canvas.getContext('2d'),mode=document.documentElement.dataset.lily,dark=mode!=='light',acid=mode==='acid';
 const W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;
 const dpi=Math.min(devicePixelRatio*1.35,2.2);canvas.width=W*dpi;canvas.height=H*dpi;
 d.scale(dpi,dpi);
 let rand=1663; const rnd=()=>(rand=rand*16807%2147483647)/2147483647;
 const F=([x,y,z])=>[10*(y-x),x*(rho-z)-y,x*y-8*z/3];
 const add=(a,b,k)=>a.map((v,i)=>v+b[i]*k);
 function solve(p,n,h){
  let pts=[];
  for(let j=0;j<n;j++){
   const a=F(p),b=F(add(p,a,h/2)),c=F(add(p,b,h/2)),e=F(add(p,c,h));
   p=p.map((v,i)=>v+h*(a[i]+2*b[i]+2*c[i]+e[i])/6);
   if(!cover||j>450)pts.push(p)
  }
  return pts
 }
 const count=Math.max(2,Math.round(time/.006));
 const tr=cover&&rho===28?(odeCoverTrace??=solve([.1,1,1],33000,.006)):solve([.1,1,1],count,.006);
 const far=diff?solve([.1+diff,1,1],count,.006):null;
 let scale=Math.min(W/48,H/46)*(cover?(acid?.966:.90):Math.min(1.31,25/rho));
 const angle=cover?(acid?-.30:-.26):0,C=Math.cos(angle),S=Math.sin(angle);
 function project([x,y,z]){
  let a=x*.85+y*.27,b=-(z-(cover?24:rho*.90))*.86+.12*(y-x);
  return [W*.5+(C*a-S*b)*scale,H*(acid&&cover?.536:.506)+(S*a+C*b)*scale]
 }
 if(cover&&acid)return acidPortrait(d,tr.map(project),W,H,scale,texture,rnd);
 if(cover){
  d.save();d.translate(W*.5,H*.515);d.rotate(angle);
  for(let [i,rot] of [-.23,.86,-.86].entries()){
   d.save();d.rotate(rot);let w=scale*[24,22,24][i],h=scale*[9.5,15,13][i];

   for(let deg of [[3.3,.4],[1.08,3.85],[1.05,4.92]][i]){
    for(let j=-2;j<=2;j++){
     let t=deg+j*.06;d.save();d.translate(w*Math.cos(t),h*Math.sin(t));d.rotate(-rot-angle);
     d.font=(j===0?22:10)+'px monospace';d.textAlign='center';d.textBaseline='middle';
     d.fillStyle=dark?'#ffe9cb':'#ac450a';d.globalAlpha=j===0?.96:.52;d.fillText('*',0,4);d.restore()
    }
   }d.restore()
  }d.restore()
 }
 let dots=tr.map(project);
 const gradient=d.createLinearGradient(.04*W,.88*H,.89*W,.1*H);
 const palette=dark?activeInk().paint:activeInk().dayPaint;
 palette.forEach((s,i)=>gradient.addColorStop(i/(palette.length-1),s));
 d.lineJoin='round';d.strokeStyle=gradient;
 function draw(points,stride=1,offset=0,limit=points.length){
  d.beginPath();d.moveTo(...points[offset]);for(let i=offset+stride;i<limit;i+=stride)d.lineTo(...points[i]);d.stroke()
 }
 if(cover){
  d.globalCompositeOperation=dark?'lighter':'source-over';
  d.globalAlpha=dark?.068:.05;d.lineWidth=scale*.47;draw(dots,4);
  d.globalAlpha=dark?.158:.07;d.lineWidth=scale*.105;draw(dots,2);
  d.globalAlpha=dark?.47*(1-texture*.69):.42*(1-texture*.65);d.lineWidth=.88;draw(dots);
  d.globalAlpha=.69;d.lineWidth=1.05;draw(dots,1,14500,15300);draw(dots,1,2280,2710);
  d.globalCompositeOperation='source-over';
  d.textBaseline='middle';d.textAlign='center';
  const cell=Math.max(5,W/113),alphabet='.-·+x:;=o*+˚∴';
  let cells=new Map();
  for(const [x,y] of dots){
   let i=Math.round(x/cell),j=Math.round(y/(cell*1.35)),k=i+','+j;
   if(!cells.has(k))cells.set(k,[i,j,0]);cells.get(k)[2]++
  }
  d.font='500 '+cell*1.41+'px "JetBrains Mono",monospace';
  for(const [i,j,n] of cells.values()){
   if(rnd()>.32+texture*.64)continue;
   d.fillStyle=rnd()<.4?(dark?'#fff2e4':'#183368'):gradient;
   d.globalAlpha=texture*(.25+.75*rnd())*Math.min(1,.44+n/10);
   d.fillText(alphabet[Math.floor(rnd()*alphabet.length)],i*cell,j*cell*1.35)
  }
  for(let i=0;i<1600;i++){
   let [x,y]=dots[Math.floor(rnd()*dots.length)];
   const spread=rnd()**2*scale*4,x1=x+spread*(rnd()-.5)*3,y1=y+spread*(rnd()-.5)*3;
   d.fillStyle=rnd()>.25?gradient:dark?'#fff':'#173e76';d.globalAlpha=.24+.60*rnd();d.beginPath();d.arc(x1,y1,Math.max(.35,rnd()**4*1.95),0,Math.PI*2);d.fill()
  }
 }else{
  const css=getComputedStyle(canvas);
  const ink=k=>css.getPropertyValue(k).trim();
  d.globalAlpha=.8;d.lineWidth=1.18;d.strokeStyle=ink('--cyan');draw(dots);
  if(far){d.strokeStyle=ink('--pink');d.globalAlpha=.8;draw(far.map(project))}
  for(const [i,t] of [tr,far].entries())if(t){
   d.fillStyle=i?d.strokeStyle:ink('--cyan');d.beginPath();d.arc(...project(t.at(-1)),4.5,0,Math.PI*2);d.fill()
  }
  if(far)return Math.hypot(...tr.at(-1).map((v,i)=>v-far.at(-1)[i]))
 }
}


// Layer the trajectory with offset colours, raster dots and six-point glints.
function acidPortrait(d,pts,W,H,s,mix,rnd){
 const c=W/2,h=H*.536,n=pts.length,inks=activeInk().paint;
 const style=getComputedStyle(d.canvas),ink=k=>style.getPropertyValue('--'+k).trim();
 const [warm,cool,sea,sun,paper,base]=['pink','cyan','green','gold','ink','base'].map(ink);
 const mini=W<430&&H<300;
 const spectrum=d.createLinearGradient(c-s*18,h+s*10,c+s*20,h-s*17);
 inks.forEach((t,i)=>spectrum.addColorStop(i/(inks.length-1),t));
 function line(from,end,inc,width,alpha,ink=spectrum,x=0,y=0){
  d.strokeStyle=ink;d.lineWidth=width;d.globalAlpha=alpha;d.beginPath();
  d.moveTo(pts[from][0]+x,pts[from][1]+y);
  for(let i=from+inc;i<end;i+=inc)d.lineTo(pts[i][0]+x,pts[i][1]+y);
  d.stroke()
 }
 function star(x,y,r,colour){
  d.save();d.translate(x,y);d.globalAlpha=1;
  for(const [i,v] of [inks[1],inks[6],colour].entries()){
   d.beginPath();d.fillStyle=v;
   const dx=[-1.7,1.7,0][i]*Math.min(1,r/12);
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6-Math.PI/2,R=j%2?.24*r:r;
    d.lineTo(dx+Math.cos(a)*R,Math.sin(a)*R)
   }
   d.fill()
  }d.restore()
 }
 d.save();d.lineJoin='round';
 const raster=Math.max(4.4,s*.39);
 d.fillStyle=spectrum;
 for(let j=-53;j<=52;j++)for(let i=-62;i<=62;i++){
  const x=i*raster,y=j*raster;
  const r=Math.hypot(x/s,y/s),w=Math.sin(.52*r+Math.cos(x/s*.4)+Math.sin(y/s*.3));
  const rad=raster*(.10+.24*Math.pow((w+1)/2,2))*Math.min(1,Math.max(0,(25-r)/5));
  if(rad<.45)continue;
  d.globalAlpha=(.12+Math.max(w,0)*.21)*(1-mix*.4);
  d.beginPath();d.arc(c+x,h+y,rad,0,Math.PI*2);d.fill()
 }
 // The same orbit is rendered as continuous curves or a density field of glyphs.
 const a=1-mix*.94;
 d.globalCompositeOperation='source-over';
 line(0,n,2,s*1.33,.038);
 line(0,n,2,s*.58,.1);
 line(0,n,2,s*.18,.21*a);
 d.globalCompositeOperation='screen';
 line(0,n,2,.7,.185*a,inks[1],-2.1,.5);
 line(0,n,2,.7,.15*a,inks[6],1.9,-.7);
 for(let i=0;i<n-350;i+=350)line(i,i+351,1,.67+rnd()*.56,(.35+rnd()*.62)*a);
 for(let i of [2100,4100,11050,14900,21100,23800])line(i,i+300,1,1.3,.91*a);
 d.globalCompositeOperation='source-over';
 for(let i=0;i<(mini?480:2600);i++){
  const [x,y]=pts[Math.floor(rnd()*n)],dist=rnd()**2*3.9*s;
  d.fillStyle=rnd()>.16?spectrum:paper;d.globalAlpha=(.19+rnd()*.76)*(1-.44*mix);
  const l=Math.max(.55,rnd()**4*2.3);d.fillRect(x+(rnd()-.5)*dist,y+(rnd()-.5)*dist,l,l)
 }
 if(mix>.01){
  const cell=Math.max(mini?3:5.6,W/112),alphabet=' ·.:;+xx=*X$#%@',count=new Map();
  d.font='650 '+cell*1.51+'px "JetBrains Mono",monospace';d.textAlign='center';d.textBaseline='middle';
  for(const [x,y] of pts){
   let u=Math.round(x/cell),v=Math.round(y/cell*.74),k=u+v*1000;
   if(!count.has(k))count.set(k,[u,v,0]);count.get(k)[2]++;
  }
  for(let [u,v,num] of count.values()){
   const x=u*cell,y=v*cell/.74;
   const fill=Math.min(1,Math.sqrt(num/23)),ch=alphabet[Math.round(1+fill*11+rnd()*2)];
   if(mix<.93&&rnd()>mix+.16)continue;
   d.globalAlpha=Math.pow(mix,2.15)*.94;d.fillStyle=base;d.fillRect(x-cell*.5,y-cell*.69,cell+.22,cell*1.36+.32);
   d.globalAlpha=Math.min(1,mix*1.9)*(.62+fill*.38);d.fillStyle=rnd()<.135*fill?paper:spectrum;
   d.fillText(ch,x,y+cell*.09);
  }
 }
 for(const [x,y,size,colour] of [[-7,-10,1.7,warm],[-4,-11.6,.58,paper],[20,5,1.63,paper],[-16,14,1.31,sun],[4,18,.84,sea],[5,-19,.88,paper],[21,3,.47,warm]]){
  star(c+s*x,h+s*y,s*size,colour)
 }
 d.restore()
}

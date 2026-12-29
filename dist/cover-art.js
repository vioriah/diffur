(()=>{
const ink='#05091c',ivory='#fff4df',orange='#ff7020',cyan='#53eafa',blue='#284dff',TAU=2*Math.PI;

const {sin,cos,exp,abs,sqrt,hypot,max,min,pow,PI}=Math;
let seed=7233;
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
function starPoints(R=50,r=12,x=50,y=50){return Array.from({length:12},(_,i)=>[x+(i%2?r:R)*sin(i*PI/6),y-(i%2?r:R)*cos(i*PI/6)])}

function star(g,x,y,R,c,r=.23){g.fillStyle=c;g.beginPath();starPoints(R,R*r,x,y).forEach(q=>g.lineTo(...q));g.closePath();g.fill()}
function dot(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
function path(g,pts,col,w=1){g.strokeStyle=col;g.lineWidth=w;g.beginPath();for(const p of pts)g.lineTo(...p);g.stroke()}
function attractor(){
let p=[.1,1,1],F=([x,y,z])=>[10*(y-x),x*(28-z)-y,x*y-8*z/3],add=(a,b,k)=>a.map((v,i)=>v+b[i]*k);
let pts=[],h=.006;
for(let j=0;j<61000;j++){
 let a=F(p),b=F(add(p,a,h/2)),c=F(add(p,b,h/2)),e=F(add(p,c,h));
 p=p.map((v,i)=>v+h*(a[i]+2*b[i]+2*c[i]+e[i])/6);
 if(j<550)continue;
 let [x,y,z]=p,u=x*.85+y*.27,v=-(z-24)*.86+.12*(y-x),theta=-.47;
 pts.push([u*cos(theta)-v*sin(theta),u*sin(theta)+v*cos(theta),x,y,z]);
}
let xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x1=min(...xs),x2=max(...xs),y1=min(...ys),y2=max(...ys);
return pts.map(([u,v,x,y,z])=>[666+(u-x1)/(x2-x1)*950,91+(v-y1)/(y2-y1)*819,x,y,z]);
}
// A soft band of colour follows the real density of each wing.
function contours(g,trace){
 const veil=document.createElement('canvas');veil.width=800;veil.height=500;
 const v=veil.getContext('2d',{willReadFrequently:true});
 v.filter='blur(7px)';v.drawImage(trace,0,0,800,500);v.filter='none';
 const field=v.getImageData(0,0,800,500),p=field.data;
 for(let n=0;n<p.length;n+=4){
  const a=p[n+3]/255;if(!a)continue;
  const hot=p[n]>p[n+2],edge=exp(-(((a-.28)/.15)**2));
  p[n]=hot?255:28+45*edge;
  p[n+1]=hot?61+102*edge:53+149*edge;
  p[n+2]=hot?16+38*edge:255;
  p[n+3]=255*min(.84,2.15*a*(1-a)+.18*edge);
 }
 v.putImageData(field,0,0);
 g.save();g.globalCompositeOperation='screen';
 g.filter='blur(19px)';g.globalAlpha=.83;g.drawImage(veil,0,0,1600,1000);
 g.filter='blur(3px)';g.globalAlpha=.75;g.drawImage(veil,0,0,1600,1000);
 g.restore();
}
const pending=new Map();
const plates=['bell','silk'].map(name=>{
 const img=new Image();
 img.src='flowers/'+name+'.jpg';
 return img;
});
let ready=false;
Promise.allSettled(plates.map(img=>img.decode())).then(()=>{
 ready=true;lastMix=undefined;
 for(const [canvas,mix] of pending)if(canvas.isConnected&&document.documentElement.dataset.lily==='acid')window.paintCover(canvas,mix);
 pending.clear();
});
function flora(g,pts){
 if(!ready)return;
 g.save();g.globalCompositeOperation='screen';
 function stem(tx,ty,dir,cx,cy,x,y,color){
  // Continue an outer orbit along its tangent, then taper into the calyx.
  let idx=50,best=Infinity;
  for(let i=50;i<pts.length-50;i++){
   const distance=(pts[i][0]-tx)**2+(pts[i][1]-ty)**2;
   if(distance<best){best=distance;idx=i}
  }
  const [a,b]=pts[idx],dx=pts[idx+1][0]-pts[idx-1][0],dy=pts[idx+1][1]-pts[idx-1][1];
  const sign=Math.sign(dx)*dir,k=sign*115/hypot(dx,dy);
  for(let j=-3;j<=3;j++){
   g.beginPath();
   for(let n=-36;n<=0;n++)g.lineTo(...pts[idx+n*sign]);
   g.bezierCurveTo(a+k*dx,b+k*dy+j*8,cx+j*7,cy+j*5,x,y);
   g.lineWidth=j?1:3;g.strokeStyle=j?color:ivory;g.globalAlpha=j?.52:.83;g.stroke()
  }
 }
 function print(i,x,y,angle,scale,u,v,clip){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);g.translate(-u,-v);
  g.clip(new Path2D(clip));g.globalAlpha=.96;g.filter='contrast(116%) saturate(135%)';
  g.drawImage(plates[i],0,0);g.restore()
 }
 if(plates[0].naturalWidth){
  stem(1410,175,-1,1015,118,1000,263,'#78ffcf');
  print(0,1000,263,.23,.209,349,301,'M327 300 L371 300 Q425 333 426 448 L666 680 Q743 698 566 820 L822 1042 800 1440 0 1450 0 610 218 553 285 468 300 349Z');
 }
 if(plates[1].naturalWidth){
  stem(1230,892,-1,948,884,849,830,'#ffa58e');
  print(1,849,830,-.81,.318,473,750,'M90 706 L136 604 197 550 228 461 429 410 643 426 801 554 791 691 589 805 415 764 240 751Z');
  stem(1100,861,-1,945,941,910,900,'#ffc794');
  print(1,910,900,-.94,.32,225,1014,'M20 966 L26 783 263 815 272 1021 189 1057 97 1030Z');
 }
 g.restore()
}
function cover(canvas,mix){
const g=canvas.getContext('2d');g.fillStyle=ink;g.fillRect(0,0,1600,1000);
const pts=trace??=attractor();
let light=g.createRadialGradient(1140,530,40,1140,530,709);
light.addColorStop(0,'#112b9a');light.addColorStop(.6,'#081757');light.addColorStop(1,ink);
g.fillStyle=light;g.fillRect(0,0,1600,1000);
g.save();
for(let i=-70;i<120;i++) for(let j=-40;j<120;j++){
 let x=1090+i*8+j*3,y=455-i*3+j*8;
 if(x<460||y<0||y>1000||x>1600)continue;
 let u=(x-1170)/568,v=(y-490)/404;
 let d=hypot(u+.13*sin(6*v),v+u*.54+.15*sin(4*u));
 let f=exp(-pow((d-.94)/.21,2));
 let r=max(0,3.6*f+.55*(1+sin(9*d))-1+rnd()*.7)*min(1,(x-460)/300);
 if(r>.35)dot(g,x,y,r,'#2044e9');
}
for(let i=0;i<33;i++){
 let pts=[];
 for(let k=0;k<520;k++){
  let t=TAU*k/519,u=465*cos(t),v=(180+i*6)*sin(t);
  pts.push([1164+u*.922+v*.53+65*cos(3*t+i*.06),541-u*.46+v*.94+68*sin(2*t+i*.05)]);
 }
 path(g,pts,i%6?'#335bff80':'#416cff',.81);
}
g.restore();
let plasma=document.createElement('canvas');plasma.width=1600;plasma.height=1000;
let h=plasma.getContext('2d');
function trail(n,w,palette,opacity=1,blend='source-over',start=0,stop=pts.length){
 h.globalCompositeOperation=blend;h.globalAlpha=opacity;
 for(let i=start;i<stop-n;i+=n){
  const [x,y,a,b,z]=pts[i];let p=palette(a,b,z,i);
  path(h,pts.slice(i,i+n+1),p,w);
 }
 h.globalAlpha=1;h.globalCompositeOperation='source-over';
}
trail(8,14,a=>a>0?'#0f34ff':'#fc4006',.09);
trail(5,3,a=>a>0?'#1d43ff':'#ff570c',.28);
trail(4,1.15,a=>a>0?'#244bfb':'#ff6e13',.18,'lighter',0,20200);
trail(4,.99,(a,b,z)=>a>0?'#0323a0':'#9c1900',.56,'source-over',28000,43800);
trail(4,1.18,a=>a>0?'#439bff':'#ffb443',.78,'source-over',3500,12100);
trail(5,.8,a=>a>0?'#061753':'#220e17',.85,'source-over',1800,8700);
trail(2,1.05,a=>a>0?'#86ffff':'#ffedac',.72,'source-over',15000,17700);
trail(2,1.35,a=>a>0?'#92d4ff':'#ffe6a2',.77,'source-over',50600,52400);
contours(g,plasma);
g.globalAlpha=1-Math.max(0,mix-.56)*1.48;g.drawImage(plasma,0,0);g.globalAlpha=1;
let pix=h.getImageData(0,0,1600,1000).data;
for(let j=0;j<1000;j+=5)for(let i=630;i<1600;i+=5){
 let x=i+(j%10?2:0),n=(j*1600+x)*4;if(!pix[n+3]) continue;
 let light=(pix[n]+pix[n+1]+pix[n+2])/765;
 if(rnd()>.04)dot(g,x,j,.64+(1-light)*1.22,'#02041175')
}
for(let i=0;i<22000;i++){
 let [x,y,a,b,z]=pts[~~(rnd()*pts.length)],s=pow(rnd(),4)*76+6;
 let r=.3+pow(rnd(),5)*1.36;
 dot(g,x+(rnd()-.5)*s,y+(rnd()-.5)*s,r,rnd()>.52?'#040721b0':a>0?'#4f97ffd5':'#ff8421bb');
}
g.textAlign='center';g.textBaseline='middle';
for(let j=0;j<1000;j+=12)for(let i=625;i<1600;i+=10){
 let n=(j*1600+i)*4,d=pix[n+3]/255;
 if(d<.1||rnd()>.55+mix*.43) continue;
 let q=sin(j/63+i/55)+sin(i/35-j/85);
 if(q<1.34-mix*1.7&&rnd()>.08)continue;
 let a=pix[n]>pix[n+2];
 g.font='800 '+(q>1.5?13:11)+'px "JetBrains Mono"';
 g.fillStyle=rnd()<.29?'#05091cd9':(a?'#fff1bc':'#a4f7ff');
 g.globalAlpha=d*Math.min(1,mix/.56);g.fillText('×+.%#@∆*:'[~~(rnd()*9)],i,j);
}
g.globalAlpha=1;
flora(g,pts);
let shade=g.createLinearGradient(0,0,0,1000);shade.addColorStop(0,'#05091cc5');shade.addColorStop(.127,'#05091c00');shade.addColorStop(.84,'#05091c00');shade.addColorStop(1,'#05091cc9');g.fillStyle=shade;g.fillRect(0,0,1600,1000);for(let [x,y,s,c] of [[919,384,43,ivory],[1521,726,48,orange],[1449,168,16,ivory],[1098,195,25,cyan],[768,864,22,ivory],[1554,683,13,ivory],[637,666,11,cyan],[875,361,10,orange]]){
 star(g,x,y,s+3,ink);star(g,x,y,s,c)
}
}
function dust(canvas,a){
let g=canvas.getContext('2d'),px=g.createImageData(1600,1000),d=px.data;
for(let i=0;i<d.length;i+=4){
 let n=rnd(),intensity=rnd()**3;
 d[i]=n>.5?234:0;d[i+1]=n>.5?227:0;d[i+2]=n>.5?211:26;d[i+3]=(n>.5?25:55)*intensity*a;
}
g.putImageData(px,0,0);
}

let trace,lastMix;
const sheet=document.createElement('canvas');
sheet.width=1600;sheet.height=1000;
window.paintCover=(canvas,mix)=>{
 if(!ready)pending.set(canvas,mix);
 if(lastMix!==mix){
  seed=7233;cover(sheet,mix);
  const grain=document.createElement('canvas');grain.width=1600;grain.height=1000;dust(grain,.67);
  sheet.getContext('2d').drawImage(grain,0,0);
  lastMix=mix;
 }
 const cropped=canvas.id==='butterfly'&&(matchMedia('(max-width:655px)').matches||matchMedia('(max-aspect-ratio:121/100)').matches);
 const left=cropped?548:0;
 canvas.width=1600-left;canvas.height=1000;
 canvas.getContext('2d').drawImage(sheet,-left,0);
}
})();

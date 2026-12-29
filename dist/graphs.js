/* Numerical portraits. The two directions of time are integrated independently. */
window.fieldChart = function(canvas,model,change,ornament=null) {
  const c=canvas.getContext('2d');
  const print=ornament&&lecturePortrait(ornament);
  let width,height,q;
  const coord=(x,y)=>[width/2+q*x,height/2-q*y];
  const line=(x,y,X,Y,path)=>{
    const start=coord(x,y),end=coord(X,Y);
    c.moveTo(...start);c.lineTo(...end);
    if(path){path.moveTo(...start);path.lineTo(...end)}
  };
  const label=(s,x,y)=>c.fillText(s,...coord(x,y));
  function advance(x,y,h,f){
    let [a,b]=f(x,y),[d,e]=f(x+a*h/2,y+b*h/2),[u,v]=f(x+d*h/2,y+e*h/2),[m,n]=f(x+u*h,y+v*h);
    return [x+h*(a+2*d+2*u+m)/6,y+h*(b+2*e+2*v+n)/6]
  }
  function paint(){
    const {f,px,py,phase,zoom=1,bundle=true,grid=true,field=true,tiny=false}=model;
    width=canvas.clientWidth;height=canvas.clientHeight;
    if(!height||!width)return;
    const r=Math.min(devicePixelRatio||1,2.5);
    canvas.width=Math.round(width*r); canvas.height=Math.round(height*r);
    c.scale(r,r);q=Math.min(width,height*1.32)*zoom/9;
    const A=width/2/q,B=height/2/q;
    const css=getComputedStyle(canvas);
    const color=(name,alt)=>css.getPropertyValue(name).trim()||alt;
    const ink=color('--graph-ink','#555866'),main=color('--graph-main','#2451bf'),side=color('--graph-side','#2c897d'),accent=color('--graph-accent','#d17327');
    const paths=print&&{solution:new Path2D(),family:new Path2D(),directions:new Path2D(),primaryPoints:ornament.closest('.cauchyFlower')?[]:null};
    c.lineJoin='round';c.lineCap='round';
    if(grid){
      c.strokeStyle=ink;c.globalAlpha=.14;c.beginPath();
      const m=q<28?2:1;
      for(let i=-Math.floor(A/m)*m;i<A;i+=m)line(i,-B,i,B);
      for(let j=-Math.floor(B/m)*m;j<B;j+=m)line(-A,j,A,j);
      c.stroke();c.globalAlpha=1
    }
    c.strokeStyle=ink;c.lineWidth=1;c.globalAlpha=.6;c.beginPath();line(-A,0,A,0);line(0,-B,0,B);c.stroke();c.globalAlpha=1;
    if(!tiny){
      c.fillStyle=ink;c.font='13px monospace';c.textAlign='center';
      const m=q<28?2:1;
      for(let i=-Math.floor(A/m)*m;i<A;i+=m)if(i&&Math.abs(i)<A-25/q)label(i,i,-16/q);
      for(let j=-Math.floor(B/m)*m;j<B;j+=m)if(j&&Math.abs(j)<B-22/q)label(j,-16/q,j-4/q);
      label('x',A-11/q,9/q);label('y',12/q,B-16/q);
    }
    if(field){
      let k=(tiny?16:28)/q;
      c.strokeStyle=ink;c.lineWidth=tiny?1:1.3;c.globalAlpha=.45;c.beginPath();
      for(let i=-Math.ceil(A/k);i<=A/k;i++)for(let j=-Math.ceil(B/k);j<=B/k;j++){
        let x=i*k,y=j*k,[u,v]=f(x,y),len=Math.hypot(u,v);if(len<1e-7)continue;
        u*=.3*k/len;v*=.3*k/len;
        const arrows=paths?.directions;
        line(x-u,y-v,x+u,y+v,arrows);
        if(phase){
          line(x+u,y+v,x+.42*u-.36*v,y+.42*v+.36*u,arrows);
          line(x+u,y+v,x+.42*u+.36*v,y+.42*v-.36*u,arrows)
        }
      }
      c.stroke();c.globalAlpha=1;
    }
    function trace(x0,y0,primary){
      const path=paths&&(primary?paths.solution:paths.family);
      c.lineWidth=primary?(tiny?2.2:3):(tiny?1.1:1.6);c.strokeStyle=primary?main:side;c.globalAlpha=primary?1:.62;
      for(let sign of [-1,1]){
        let x=x0,y=y0,t=0;c.beginPath();c.moveTo(...coord(x,y));path?.moveTo(...coord(x,y));
        const branch=primary&&paths?.primaryPoints?[]:null;
        if(branch){paths.primaryPoints.push(branch);branch.push(coord(x,y))}
        for(let step=0;step<2200;step++){
          const speed=Math.hypot(...f(x,y));if(speed<1e-6)break;
          const h=sign*Math.min(.035,4/q/speed);
          [x,y]=advance(x,y,h,f);t+=Math.abs(h);
          if(!isFinite(x+y)||Math.abs(x)>A+.5||Math.abs(y)>B+.5)break;
          const pt=coord(x,y);
          c.lineTo(...pt);path?.lineTo(...pt);branch?.push(pt);
          if(t>30||(phase&&t>.6&&Math.hypot(x-x0,y-y0)<.45/q))break
        }
        c.stroke()
      }
      c.globalAlpha=1;
    }
    if(bundle){
      if(phase){for(let i=1;i<5;i++){trace(i*A/5,0);trace(-i*A/5,0);if(model.quads){trace(.1,i*B/5);trace(-.1,-i*B/5)}}}
      else for(let i=-4;i<=4;i++){if(Math.abs(i*B/4-py)>.015)trace(px,i*B/4)}
    }
    trace(px,py,true);
    c.beginPath();c.arc(...coord(px,py),tiny?3.7:6,0,Math.PI*2);c.fillStyle=accent;c.fill();c.strokeStyle='white';c.lineWidth=1.8;c.stroke();
    print?.paint(paths,width,height,coord(px,py))
  }
  function pick(e){
    if(!change)return;
    const b=canvas.getBoundingClientRect();
    model.px=+((e.clientX-b.left-width/2)/q).toFixed(2);model.py=+((height/2-e.clientY+b.top)/q).toFixed(2);
    change(model);paint()
  }
  if(change){
    canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pick(e)};
    canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))pick(e)};
    canvas.onkeydown=e=>{
      const d={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
      if(d){e.preventDefault();model.px=+(model.px+.1*d[0]).toFixed(2);model.py=+(model.py+.1*d[1]).toFixed(2);change(model);paint()}
    }
  }
  const ro=new ResizeObserver(paint);ro.observe(canvas);
  if(ornament)ro.observe(ornament);
  paint();return {paint,detach(){ro.disconnect();print?.detach()}}
};

// Reuse the exact paths of the live experiment. Each pixel of the small mask
// measures the amount of curve inside one printed character.
function lecturePortrait(canvas){
  const d=canvas.getContext('2d'),mask=document.createElement('canvas');
  const stamp=mask.getContext('2d',{willReadFrequently:true});
  let frame;
  function draw({solution,family,directions,primaryPoints},w,h,[px,py]){
    const W=canvas.clientWidth,H=canvas.clientHeight;
    if(!W||!H)return;
    const r=Math.min(2.5,Math.max(1.5,devicePixelRatio)),k=Math.min(W/w,H/h);
    const width=w*k,height=h*k,x=(W-width)*.5,y=(H-height)*.5;
    if(primaryPoints){
      const flower=canvas.closest('.cauchyFlower').querySelector('.petalPhoto');
      const points=primaryPoints.flat().filter(([a,b])=>a>=w*.05&&a<=w*.94&&b>=h*.1&&b<=h*.9);
      let root=points.reduce((best,p)=>Math.abs(p[1]-h*.47)<Math.abs(best[1]-h*.47)?p:best,points[0]||[px,py]);
      let tip=points.reduce((best,p)=>Math.abs(p[1]-h*.23)<Math.abs(best[1]-h*.23)?p:best,points[0]||[px,py]);
      if(Math.hypot(tip[0]-root[0],tip[1]-root[1])*k<H*.15){
        const ordered=points.slice().sort((a,b)=>a[0]-b[0]);
        if(ordered.length>2){root=ordered[Math.floor(ordered.length*.34)];tip=ordered[Math.floor(ordered.length*.7)]}
      }
      const dx=(tip[0]-root[0])*k,dy=(tip[1]-root[1])*k;
      const scale=Math.min(H/480,Math.hypot(dx,dy)/Math.hypot(450,163));
      if(scale>.025){
        const angle=Math.atan2(dy,dx)-Math.atan2(-163,450);
        const shift=Math.max(6,W*.043);
        const left=canvas.offsetLeft+x+root[0]*k+shift;
        const top=canvas.offsetTop+y+root[1]*k;
        flower.style.transform='translate('+left+'px,'+top+'px) rotate('+angle+'rad) scale('+scale+') translate(-30px,-458px)';
        flower.style.visibility='visible';
      }else flower.style.visibility='';
    }
    const dark=document.documentElement.dataset.lily!=='light';
    const orange=dark?'#ff8a42':'#c8540b',ice=dark?'#6de0f8':'#007892',blue=dark?'#4a81ff':'#174fc7';
    const white=dark?'#fff1da':'#0d236d';
    canvas.width=Math.round(W*r);canvas.height=Math.round(H*r);
    d.setTransform(r,0,0,r,x*r,y*r);
    const step=Math.max(4.3,Math.min(6.2,width/63));
    const cols=mask.width=Math.max(1,Math.round(width/step)),rows=mask.height=Math.max(1,Math.round(height/(step*1.2)));
    const sx=width/cols,sy=height/rows;
    stamp.setTransform(cols/w,0,0,rows/h,0,0);
    stamp.globalCompositeOperation='lighter';stamp.lineJoin='round';stamp.lineCap='round';
    function density(p,color){
      stamp.strokeStyle=color;
      for(const [size,alpha] of [[5.6,.12],[3,.34],[1.25,.92]]){
        stamp.lineWidth=size*step/k;stamp.globalAlpha=alpha;stamp.stroke(p)
      }
    }
    density(family,'#0000ff');density(solution,'#ff0000');
    const cells=stamp.getImageData(0,0,cols,rows).data;
    const wash=d.createLinearGradient(0,0,width,height*.6);
    wash.addColorStop(0,blue);wash.addColorStop(.57,ice);wash.addColorStop(1,blue);
    d.save();d.scale(k,k);d.lineJoin='round';d.lineCap='round';
    function stroke(path,color,size,alpha){
      d.strokeStyle=color;d.lineWidth=size/k;d.globalAlpha=alpha;d.stroke(path)
    }
    const axes=new Path2D();axes.moveTo(0,h/2);axes.lineTo(w,h/2);axes.moveTo(w/2,0);axes.lineTo(w/2,h);
    stroke(axes,ice,.7,.3);stroke(directions,wash,1.05,.51);
    stroke(family,blue,step*3,.08);stroke(family,blue,step*.9,.16);stroke(family,ice,.7,.54);
    stroke(solution,orange,step*3.9,.12);stroke(solution,orange,step*1.7,.2);stroke(solution,orange,1.1,.81);
    d.restore();
    d.font='650 '+step*1.55+'px "JetBrains Mono", monospace';d.textBaseline='middle';d.textAlign='center';
    const glyphs='.:;+=xX*%#@';
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const a=(j*cols+i)*4;
      const main=cells[a]*cells[a+3]/65025,other=cells[a+2]*cells[a+3]/65025;
      const primary=main>.27||main>=other,amount=primary?main:other;
      if(amount<.04)continue;
      const noise=((13*i+71*j+5*i*j)%47)/47;
      const n=Math.min(glyphs.length-1,Math.floor(8*amount+noise*3));
      d.globalAlpha=Math.min(1,.2+amount*.94);
      d.fillStyle=primary?(amount>.78&&noise>.75?white:orange):amount>.72?wash:blue;
      d.fillText(glyphs[n],(i+.5)*sx,(j+.56)*sy)
    }
    d.globalAlpha=1;d.fillStyle=orange;d.strokeStyle=white;d.lineWidth=1.55;
    d.beginPath();d.arc(px*k,py*k,4.1,0,2*Math.PI);d.fill();d.stroke()
  }
  return {
    paint(...args){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>draw(...args))},
    detach(){cancelAnimationFrame(frame)}
  }
}

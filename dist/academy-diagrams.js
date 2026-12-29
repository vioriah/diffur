(() => {
  const ink='var(--ink)', dim='var(--dim)', orange='var(--accent)', cyan='var(--green)', grid='var(--line)';
  const round=n=>Math.round(n*100)/100;
  const each=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const path=(d,c,w=2,attr='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" ${attr}/>`;
  const seg=(x,y,u,v)=>`M${round(x)} ${round(y)}L${round(u)} ${round(v)}`;
  const curve=(n,point)=>each(n+1,i=>(i?'L':'M')+point(i/n).map(round).join(' '));
  const dot=(x,y,c=orange,r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const label=(x,y,s,c=ink,anchor='middle')=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="${anchor}">${s}</text>`;
  const dash='stroke-dasharray="4 5"';
  const axes=(x,y)=>path(`M16 ${y}H383l-6 -4m6 4l-6 4 M${x} 213V12l-4 6m4 -6l4 6`,dim,1.3)
      + label(386,y-9,'x',dim)+label(x+13,18,'y',dim);
  const glyph=(x,y,k,r=8)=>{
    const a=r/Math.hypot(1,k);
    return seg(x-a,y+k*a,x+a,y-k*a);
  };
  function figure(title,h,drawing,caption){
    return `<figure class="ac-diagram" style="margin:4px auto 20px;width:100%;max-width:560px">
      <svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title}" viewBox="0 0 400 ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round" style="display:block;width:100%;height:auto;font:500 16px var(--mono)">
        ${drawing}
      </svg>
      <figcaption style="margin-top:9px;font:400 .9rem/1.55 var(--text);color:var(--dim)">${caption}</figcaption>
    </figure>`;
  }

  function field(){
    // One unit along either axis is 48 SVG units.
    const X=x=>200+48*x, Y=y=>160-48*y;
    let s=path(each(7,i=>seg(X(i-3),20,X(i-3),212))+each(4,i=>seg(19,Y(i-1),381,Y(i-1))),grid,1);
    s+=axes(200,160);
    s+=path(each(15,i=>each(8,j=>glyph(X(i/2-3.5),Y(j/2-1),i/2-3.5,6))),cyan,1.8);
    for(const c of [-1,0,1]){
      const a=Math.sqrt(2*(3-c));
      s+=path(curve(72,t=>{const x=(2*t-1)*a;return [X(x),Y(x*x/2+c)]}),orange,c===1?3.5:2,c===1?'':'opacity=".65"');
    }
    s+=path(glyph(200,112,0,19)+glyph(248,88,1,19),ink,2.4)+dot(200,112)+dot(248,88);
    return figure('Поле направлений и три параболы',228,s+label(152,226,'x = −1',dim)+label(248,226,'x = 1',dim),
      'На каждой вертикали все штрихи параллельны. У яркой параболы в точке (0, 1) наклон равен нулю, а при x = 1 он равен единице.');
  }

  function isoclines(){
    const X=x=>168+50*x, Y=y=>132-50*y;
    let s=axes(X(0),Y(0));
    for(const k of [-1,0,1]){
      s+=path(seg(X(k-1.6),Y(-1.6),X(k+2.2),Y(2.2)),cyan,1.6,dash);
      s+=path(each(8,i=>glyph(X(k+i/2-1.5),Y(i/2-1.5),k,10)),cyan,2.6);
      s+=label(X(k-1.6),232,'k='+String(k).replace('-','−'),cyan);
    }
    s+=path(curve(108,t=>{const x=4.7*t-1.55; return [X(x),Y(x-1+Math.exp(-x))]}),orange,3);
    s+=path(glyph(X(0),Y(0),0,19),ink,2.5)+dot(X(0),Y(0));
    return figure('Три изоклины и решение через начало координат',241,s,
      'Пунктир показывает изоклины, короткие штрихи задают наклон k. Оранжевая кривая пересекает изоклину k = 0 в начале координат с горизонтальной касательной.');
  }

  function euler(){
    const X=x=>54+286*x, Y=y=>188-448*y;
    // A more accurate reference trajectory, computed by fourth-order Runge–Kutta.
    const f=(x,y)=>x*x+y*y, h=1/96;
    let y=0,d=`M${X(0)} ${Y(0)}`;
    for(let i=0;i<96;i++){
      const x=i*h, a=f(x,y), b=f(x+h/2,y+h*a/2), c=f(x+h/2,y+h*b/2), e=f(x+h,y+h*c);
      y+=h*(a+2*b+2*c+e)/6;
      d+=`L${round(X(x+h))} ${round(Y(y))}`;
    }
    let s=path(each(3,i=>seg(54,Y((i+1)/8),340,Y((i+1)/8)))+each(2,i=>seg(X((i+1)/2),20,X((i+1)/2),188)),grid,1.3);
    s+=axes(54,188)+path(seg(54,132,340,132)+seg(340,132,340,188),dim,1.3,dash);
    s+=path(d,cyan,2.5)+path('M54 188H197L340 132',orange,3.5)+dot(54,188)+dot(197,188)+dot(340,132);
    s+=label(42,210,'0')+label(197,210,'1/2')+label(340,210,'1')+label(44,137,'1/8',ink,'end')+label(44,81,'1/4',dim,'end');
    return figure('Два шага метода Эйлера и численная траектория',218,s,
      'Оранжевая ломаная за два шага длиной 1/2 достигает точки (1, 1/8). Для сравнения голубая кривая построена методом Рунге — Кутты с шагом 1/96.');
  }

  function singular(){
    const panel=(x,y,title,d)=>`<g transform="translate(${x} ${y})">${path('M-73 0H73M0 -73V73',grid,1.4)}${d}${dot(0,0,ink,3.2)}${label(0,96,title)}</g>`;
    const node=each(8,i=>{
      const x=69*Math.cos(i*Math.PI/8), y=69*Math.sin(i*Math.PI/8);
      return path(seg(-x,-y,x,y),i===1?orange:cyan,2);
    });
    const center=each(4,i=>`<circle r="${16*(i+1)}" stroke="${i===2?orange:cyan}" stroke-width="2.3"/>`);
    const focus=each(7,i=>path(curve(80,t=>{
      const a=4*(t-1),r=69*Math.exp(a),phi=a+2*Math.PI*i/7;
      return [r*Math.cos(phi),-r*Math.sin(phi)];
    }),i===1?orange:cyan,2.2));
    let saddle=path('M-73 0H73M0 -73V73',orange,2.4);
    for(const a of [-1,1]) for(const b of [-1,1]) for(const c of [360,1024,2200]){
      saddle+=path(curve(45,t=>{const u=(c/68)*Math.pow(68*68/c,t);return [a*u,b*c/u]}),cyan,2);
    }
    const s=path('M200 5V366 M12 188H388',grid,1)
      +panel(100,80,'Узел',node)+panel(300,80,'Центр',center)
      +panel(100,270,'Фокус',focus)+panel(300,270,'Седло',saddle);
    return figure('Четыре типа особых точек',376,s,
      'В узле пересекаются прямые. Вокруг центра идут окружности, вокруг фокуса закручиваются спирали. У седла оси разделяют ветви гипербол.');
  }

  const diagrams={'2301':field,'2302':isoclines,'2303':euler,'2305':singular};
  window.academyDiagram=id=>Object.hasOwn(diagrams,id)?diagrams[id]():'';
})();

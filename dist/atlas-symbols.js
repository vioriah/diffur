'use strict';

// Tiny diagrams follow the order of the lecture cards, A1 through F6.
const atlasSymbol = (() => {
 const at = x => +x.toFixed(2);
 const pt = (x,y) => at(x)+' '+at(y);
 const path = (d,w=1,alpha=1,dash='') =>
  `<path d="${d}" stroke-width="${w}" opacity="${alpha}"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
 const faint = d => path(d,.8,.58);
 const guide = d => path(d,.8,.76,'1.4 2.2');
 const ring = (x,y,rx,ry=rx,w=1,a=1) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" stroke-width="${w}" opacity="${a}"/>`;
 const dot = (x,y,r=1.65) =>
  `<circle cx="${at(x)}" cy="${at(y)}" r="${r}" fill="currentColor" stroke="none"/>`;
 const series = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
 const curve = (fn,w=1,a=1,n=44) =>
  path('M'+series(n+1,i=>(i?'L':'')+pt(...fn(i/n))),w,a);
 const polar = (radius,angle,w,a) => curve(t=>{
  const r=radius(t),q=angle(t);
  return [18+r*Math.cos(q),18+r*Math.sin(q)]
 },w,a,88);
 const axes = faint('M2 18H34M18 2V34');
 const corner = faint('M3 3V32H34');
 const tau = Math.PI*2;
 const symbols = [
  // A · first order
  series(25,i=>{
   const x=4+7*(i%5),y=4+7*Math.floor(i/5),m=(x-18)/10;
   const d=2.15/Math.hypot(1,m);
   return path('M'+pt(x-d,y-m*d)+'L'+pt(x+d,y+m*d),.86,.75)
  })+path('M3 23Q18 .5 33 23',1.6)+dot(18,11.75),
  series(5,i=>curve(t=>[2+32*t,7+5.5*i+4.2*Math.sin(tau*t)],i===2?1.7:.85,i===2?1:.58))
   +guide('M18 30V18H4')+dot(18,18,2.4),
  corner+path('M5 28C20 27 26 22 31 3',1.5)+guide('M10 27L26 27V17')
   +path('M12 23H22L20 21M22 23L20 25M22 16V6L20 8M22 6L24 8'),
  series(7,i=>{const a=(i-3)*.43;return faint('M'+pt(18-15*Math.cos(a),18-15*Math.sin(a))+'L'+pt(18+15*Math.cos(a),18+15*Math.sin(a)))})
   +path('M4 24.42L32 11.58M6 20l3 6M11 17.7l3 6M22 12.6l3 6M27 10.3l3 6',1.22)+dot(18,18),
  series(7,i=>curve(t=>[3+30*t,18+(i-3)*4.8*Math.exp(-2.65*t)],i===1?1.6:.9,i===1?1:.72))
   +faint('M3 2V34'),
  guide('M2 6H34M2 30H34')+series(3,i=>curve(t=>[2+32*t,30-24/(1+Math.exp(10*(.28+i*.22-t)))],i===1?1.65:.85,i===1?1:.55))
   +dot(18,18),
  // B · exact equations and existence
  series(4,i=>`<g transform="translate(18 18) scale(${1-.225*i})">`+
   path('M-14-2C-11-10 5-17 12-10S12 2 6 8S-19 14-14-2Z',.95/(1-.225*i),.86)+'</g>')
   +path('M23 12L30 3M26.6 4L30 3L30.3 6.5',1.3)+dot(23,12),
  series(5,i=>curve(t=>[3+30*t,4+28*t+(i-2)*7*t*(1-t)*3],i===2?1.45:.9,.88))
   +series(3,i=>curve(t=>[5+8*i+10*t,15+8*i-10*t],.78,.59))+dot(3,4)+dot(33,32),
  corner+series(4,i=>curve(t=>{
   const x=t*2.3;
   return [4+29*t,29-2.8*(1+(i>0?x:0)+(i>1?x*x/2:0)+(i>2?x*x*x/6:0))]
  },.75+i*.11,.52+i*.13))+curve(t=>[4+29*t,29-2.8*Math.exp(2.2*t)],1.55)+dot(4,26.2),
  corner+curve(t=>[4+28*t,31-4*Math.exp(1.92*t)],1.5)
   +curve(t=>[4+28*t,31-4*Math.exp(1.92*t)*(.7+.21*Math.sin(5*Math.PI*t))],1.1,.88)
   +series(5,i=>faint('M'+pt(8+5*i,31)+'V'+at(31-4*Math.exp(1.92*(4+5*i)/28)*(.7+.21*Math.sin(5*Math.PI*(4+5*i)/28))))),
  guide('M4 3V33M32 3V33')+path('M4 26C14 3 22 32 32 7',1.4)+ring(4,26,2)+ring(32,7,2)
   +dot(18,16.9)+path('M10 30H26M13 27L10 30L13 33M23 27L26 30L23 33'),
  axes+series(5,i=>faint('M'+pt(3,18+(i-2)*5.6)+'L'+pt(33,18-(i-2)*5.6)))
   +path('M3 31Q18 5 33 31M3 5Q18 31 33 5',1.45)+dot(18,18,2),
  // C · higher order
  path('M2 6C10 17 12-3 20 7M2 16Q11 28 20 16M2 31L20 26',1.25)
   +guide('M2 12H21M2 24H21')+path('M28 4V31M24 27L28 31L32 27M24 14L28 18L32 14'),
  guide('M9 10L30 5L26 23')+path('M5 28L9 10L11 14M9 10L6 13M5 28L26 23L22 21M26 23L23 26',1.35)
   +faint('M3 3V31H34')+dot(5,28),
  axes+curve(t=>[2+32*t,18+9*Math.cos(tau*t)],.9,.72)+curve(t=>[2+32*t,18+9*Math.sin(tau*t)],.9,.72)
   +curve(t=>[2+32*t,18+12.73*Math.sin(tau*t+Math.PI/4)],1.6),
  axes+curve(t=>{const x=32*t-16;return [18+x,18-x*(x*x-121)/163]},1.24)
   +dot(7,18)+dot(18,18)+dot(29,18),
  guide('M3 18L34 3M3 18L34 33')+faint('M2 18H34')
   +curve(t=>[3+30*t,18+14.5*t*Math.sin(tau*3*t)],1.36,1,85),
  faint('M2 18H34')+guide('M3 4Q18 13 33 5M3 31Q18 21 33 30')
   +curve(t=>[3+30*t,18+(13-19*t*(1-t))*Math.cos(2.5*tau*t)],1.25,1,70)
   +path('M12 13V6M9.5 8.5L12 6L14.5 8.5M24 23V30M21.5 27.5L24 30L26.5 27.5'),
  // D · systems
  ring(18,6,3.6)+ring(6,27,3.6)+ring(30,27,3.6)
   +path('M21 9L28 21L24 20M28 21L29 17M25 27H12L15 24M12 27L15 30M8 22L15 10L11 11M15 10L16 14')
   +guide('M18 10V19L10 25M18 19L26 25')+dot(18,19),
  corner+ring(17,15,12,9,1.08)+guide('M5 15V30M29 15V30M23 7.21V30')
   +path('M5 30H29',1.8)+dot(23,7.21)+dot(23,30),
  ring(18,18,14.7)+ring(18,18,7.1,14.7,.8,.65)+ring(18,18,14.7,5,.8,.65)
   +faint('M18 3.3V32.7M5 11Q18 18 31 11M5 25Q18 18 31 25')
   +path('M5 25C10 30 33 13 30 9M20 18L24.3 17.5L24.1 21',1.3),
  series(4,i=>faint('M'+pt(3+i*7,30-i*2)+'l7-20M'+pt(3+i*7/3,30-i*20/3)+'l21-6'))
   +guide('M3 10H24V30')+path('M3 30L10 10L6 13M10 10L11 15M3 30L24 24L21 28M24 24L19 23',1.35)+dot(3,30),
  axes+faint('M4 28L32 8M8 4L28 32')
   +path('M18 18L25 13L24 16M25 13H22M18 18L31 8.71L30 12M31 8.71L27 8M18 18L12 9.6L16 10M12 9.6L11 13',1.25)+dot(18,18),
  path('M3 25C10 32 25 22 29 8',1.45)+guide('M2 31H33M2 31V3')
   +series(3,i=>`<g transform="translate(${[6,16,25][i]} ${[26,25,17][i]}) rotate(${[12,-26,-54][i]})">`+
   path('M0 0H7L5-2M7 0L5 2M0 0V-7L-2-5M0-7L2-5')+dot(0,0,1.28)+'</g>'),
  // E · phase portraits
  axes+polar(t=>14.8*t,t=>tau*2.6*t,1.15,1)+dot(18,18)
   +path('M17.4 5.4L20.8 4.8L19.3 8',1.2),
  axes+series(4,i=>`<g transform="rotate(${90*i} 18 18)">`+
   curve(t=>{const x=1.8+t*13.2;return [18+x,18-27/x]},1.1,.95)
   +curve(t=>{const x=5.6+t*9.4;return [18+x,18-84/x]},.8,.7)+'</g>')
   +path('M9 16L6 18L9 20M27 16L30 18L27 20M16 8L18 11L20 8M16 28L18 25L20 28')+dot(18,18,1.3),
  faint('M2 18H34')+path('M18 18C-2-8-2 44 18 18S38 44 18 18Z',1.38)
   +ring(9.5,18,3,5,.85,.8)+ring(26.5,18,3,5,.85,.8)+dot(18,18,1.35),
  ring(18,18,10,10,1.65)+polar(t=>16-5*t,t=>tau*1.4*t,.93,.92)
   +polar(t=>1+7.4*t,t=>tau*1.4*t,.91,.97)+path('M15 5L18 8L15 11',1.25),
  guide('M18 5V30M18 5L5 25')+path('M3 5H33M18 5L31 25',1.4)+path('M5 25Q18 34 31 25M11 25L8 27L9 30')
   +dot(31,25,3.3)+dot(18,5,1.8),
  guide('M2 7H34M2 29H34')+faint('M2 18H34')
   +series(3,i=>curve(t=>[3+30*t,18+(i+1)*2.7*Math.cos(1.4*tau*t)*Math.exp(-.7*t)],i===2?1.36:.96,.92))
   +dot(3,26.1)+path('M4 16V20M2 16H6M2 20H6'),
  // F · stability and characteristics
  axes+path('M3 29C3 4 33 32 33 7',1.35)+path('M4 15L32 21',1.1)
   +ring(18,18,7,7,.7,.78)+dot(18,18),
  path('M3 8Q18 52 33 8',1.12)+ring(18,8,15,4)+ring(18,16,11.9,3.2,.85,.76)
   +ring(18,23,8.45,2.7,.85,.7)+path('M6 10Q10 21 17 28M13 26L17 28L17 24',1.2)+dot(18,30),
  series(4,i=>curve(t=>[3+30*t,25-6*Math.sin(tau*t*.56)+(i-2)*8*t],i===1?1.35:.85,i===1?1:.68))
   +dot(3,25)+path('M28 6V24M25 9L28 6L31 9M25 21L28 24L31 21'),
  guide('M2 11H34M2 25H34M11 2V34M25 2V34')
   +series(4,i=>{const a=3+7*i;return path(`M${a} 31l9-26m-4 3l4-3l1 5`,i===1?1.45:1,.97)}),
  series(5,i=>curve(t=>[3+5*i+10*t,28-20*t-4*Math.sin((i/4+t)*Math.PI)],i===2?1.55:.88,.87))
   +series(5,i=>curve(t=>[3+20*t+2.5*i,28-5*i-4*Math.sin((t+i/4)*Math.PI)],.8,.63)),
  series(4,i=>path(`M${3+7*i} 33l9-30m-4 3l4-3l1 5`,.9,.75))
   +path('M2 13L34 23',1.65)+series(4,i=>{const x=(7*i+9.1875)/1.09375;return dot(x,13+(x-2)*.3125,1.75)})
 ];
 return i => `<svg class="a0-symbol" width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${symbols[i]||''}</svg>`;
})();

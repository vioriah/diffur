// Rebuild the standalone HTML with Node.js. No network or package installation.
const fs=require('node:fs'),path=require('node:path'),{posix:P}=path;
const base=path.join(__dirname,'dist');
const bytes=f=>fs.readFileSync(path.join(base,f));
const read=f=>bytes(f).toString('utf8');
const b64=f=>bytes(f).toString('base64');
const mime=f=>({'.woff2':'font/woff2','.woff':'font/woff','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.js':'text/javascript','.pdf':'application/pdf','.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}[P.extname(f)]||'application/octet-stream');
const uri=f=>'data:'+mime(f)+';base64,'+b64(f);
function css(f){
 return read(f).replace(/@import url\("([^"]+)"\);/g,(_,u)=>css(P.join(P.dirname(f),u))).replace(/url\(["']?([^"')]+)["']?\)/g,(all,u)=>u.startsWith('data:')?all:'url('+uri(P.join(P.dirname(f),u))+')')
}
function inline(code){return '<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script>'}
const registry={},add=(file,data)=>registry[file]=[mime(file),data?Buffer.from(data).toString('base64'):b64(file)];
for(const file of fs.readdirSync(path.join(base,'academy')))add('academy/'+file);
for(const f of ['lec.pdf','book.pdf','s1.pdf','s2.pdf','atlas.pdf','atlas-map.pdf','reader/pdf.js','reader/pdf.worker.js','ocr/tesseract-core-lstm.js','ocr/rus.traineddata.gz','ocr/eng.traineddata.gz','ocr/tesseract-core-lstm.wasm.gz'])add(f);
const init=`
const archive=${JSON.stringify(registry)},urls={};
function offlineBytes(name){
 const data=archive[name][1];
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(data);
 const raw=atob(data),out=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);
 return out
}
function offlineURL(name){return urls[name]||=URL.createObjectURL(new Blob([offlineBytes(name)],{type:archive[name][0]}))}
function localWorker(){const names=['rus.traineddata.gz','eng.traineddata.gz','tesseract-core-lstm.wasm.gz'];
 if(urls.worker)return urls.worker;
 const deps=Object.fromEntries(names.map(name=>[name,archive['ocr/'+name][1]]));
 const src=${JSON.stringify(read('ocr/reader.js').replace("importScripts('tesseract-core-lstm.js');","").replace(/const response=await fetch[^]*?response\.arrayBuffer\(\)\);/,'const data=Uint8Array.from(atob(assets[path]),c=>c.charCodeAt(0));'))};
 return urls.worker=URL.createObjectURL(new Blob([offlineBytes('ocr/tesseract-core-lstm.js'),'\\n;const assets='+JSON.stringify(deps)+';\\n',src],{type:'text/javascript'}))}
`;
function assemble(frame=false){
 const f=frame?'board/index.html':'index.html',folder=P.dirname(f);
 let js=[],html=read(f).replace(/<link rel="preload"[^>]*>/g,'').replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,u)=>'<style>'+css(P.join(folder,u))+'</style>')
 .replace(/<script src="([^"]+)" defer><\/script>/g,(_,u)=>{
  let s=read(P.join(folder,u));
  if(u==='reader-ode.js')s=s.replace("if (location.protocol==='file:') throw Error('file');",'').replace('new URL(path, document.baseURI).href','offlineURL(path)').replace("url:url(id+'.pdf')","data:offlineBytes(id+'.pdf')");
  if(u==='photo-ocr.js')s=s.replace(/const base=new URL\([^\n]+;/,'const base=()=>localWorker();').replace('new Worker(base)','new Worker(base())');
  if(u==='sections.js'){
   const worker=read('board/integral-worker.js').replace(/importScripts\([^;]+;/,()=>['math-engine','plane-sections','solid-sections','quadrature'].map(a=>read('board/'+a+'.js')).join(';\n'));
   s=s.replace("new Worker('integral-worker.js?v=keys1')",()=>`new Worker(URL.createObjectURL(new Blob([${JSON.stringify(worker)}],{type:'text/javascript'})))`)
  }
  if(u==='app.js')s=s.replaceAll('atlas-logo.svg',uri('atlas-logo.svg')).replace("if(!board.getAttribute('src'))board.src='board/index.html'", "if(!board.hasAttribute('srcdoc'))board.srcdoc=localBoard");
  if(u==='network.js'||u==='study.js')s=s.replace(/href="(atlas(?:-map)?\.pdf)"/g,(_,file)=> 'href="${offlineURL(\''+file+'\')}"').replace('href="${k}.pdf"',()=> 'href="${offlineURL(k+\'.pdf\')}"');
  js.push(inline(s));return ''
 });
 if(frame)html=html.replaceAll('bubbles.webp',uri('board/bubbles.webp'));
 else{
  html=html.replace('href="atlas-logo.svg"','href="'+uri('atlas-logo.svg')+'"');
  js.unshift(inline(init+'const localBoard='+JSON.stringify(assemble(true))+';'))
 }
 return html.replace('</body>',()=>js.join('\n')+'\n</body>')
}
const fontLicenses=['handjet','jetbrains-mono'].map(name=>read('font-kit/'+name+'-OFL.txt')).join('\n');
const output=path.join(__dirname,'Диффуры.html');fs.writeFileSync(output,assemble().replace('</head>',()=>'<script type="text/plain" id="font-licenses">'+fontLicenses+'</script></head>'));console.log(output,fs.statSync(output).size)

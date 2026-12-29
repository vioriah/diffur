from pathlib import Path
import pypdfium2 as pdf,json,io
from pypdf import PdfReader,PdfWriter
from pypdf.generic import NameObject as N, DictionaryObject as D, ArrayObject as A, FloatObject as F, NumberObject as I, TextStringObject as S
root=Path(__file__).resolve().parent
original=PdfReader(root/'poster-raw.pdf')
print('Pages:',len(original.pages))
assert len(original.pages)==1
d=json.loads((root/'poster-anchors.json').read_text())
out=PdfWriter()
p=out.add_page(original.pages[0])
out.add_metadata({'/Title':'Дифференциальные уравнения · Нейрокарта','/Subject':'Карта двух семестров по лекциям и семинарам И. В. Асташовой'})
W,H=float(p.mediabox.width),float(p.mediabox.height)
print('Dimensions mm:',W*25.4/72,H*25.4/72)
def annotation(x,y,w,h,action):
 box=A([F(x*.75-1),F(H-(y+h)*.75-1),F((x+w)*.75+1),F(H-y*.75+1)])
 a=D({N('/Type'):N('/Annot'),N('/Subtype'):N('/Link'),N('/Rect'):box,N('/Border'):A([I(0),I(0),I(0)]),N('/A'):D(action)})
 out.add_annotation(0,a)
for i,x,y,w,h in d['targets']:
 xx,yy,ww,hh=d['nodes'][i]
 dst=A([p.indirect_reference,N('/FitR'),F(xx*.75-5),F(H-(yy+hh)*.75-5),F((xx+ww)*.75+5),F(H-yy*.75+5)])
 annotation(x,y,w,h,{N('/S'):N('/GoTo'),N('/D'):dst})
for file,n,x,y,w,h in d['files']:
 annotation(x,y,w,h,{N('/S'):N('/GoToR'),N('/F'):S(file),N('/D'):A([I(n-1),N('/Fit')])})
dst=root/'poster-final.pdf'
out.write(dst)
r=PdfReader(dst)
print('Links',len(r.pages[0]['/Annots']),'size',dst.stat().st_size)
doc=pdf.PdfDocument(dst)
pg=doc[0]
pg.render(scale=.54).to_pil().save(root/'poster.png')
im=pg.render(scale=1.2).to_pil()
im.crop((0,0,1420,1180)).save(root/'poster-close.png')
im.crop((im.width-1410,im.height-1180,im.width,im.height)).save(root/'poster-end.png')

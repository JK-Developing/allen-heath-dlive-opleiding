src=open('comp.py').read().split("res=empty.copy()")[0].replace("full,back,empty=ld('full'),ld('back'),ld('empty')","full,back,empty=ld('empty'),ld('empty'),ld('empty')")
exec(src)
bk=back.copy()
from PIL import Image
# crop van de SQ-render op zijn plek
c=np.asarray(Image.open('fq/back.png').convert('RGB'));x0,y0=round(.2*W),round(.45*H);print(c.shape,W,H)
base=np.asarray(Image.open('f/back.png').convert('RGB')).copy();h,w=c.shape[:2];base[y0:y0+h,x0:x0+w]=c;Image.fromarray(base).save('f/backsq.png');sqb=ld('backsq');dlb=ld('back')
m=np.asarray(Image.open('fq/m_rack_foh.png').convert('RGB')).astype(float)/255;MS=dict(MB);MS['foh']=m[...,1]
# ondergrond: alle andere onderdelen zonder tafel
under=empty.copy()
for k,a in layers(MB,dlb,empty).items():
  if k!='foh': under=under*(1-a[...,None])+dlb*a[...,None]
a=layers(MS,sqb,empty)['foh'];g=np.clip((np.arange(H)-1027)/4,0,1)[:,None,None];sqb=sqb*(1-g)+g*(sqb.mean(2,keepdims=True)*.12+.012);a[:y0+2]=0;a[:,:x0+2]=0;a[:,x0+w-2:]=0;a=np.where(a<.02,0,a)
ys,xs=np.where(a>0);b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1);q=1000/W
Image.fromarray((np.dstack([sqb,a])[b[1]:b[3],b[0]:b[2]]*255+.5).astype('u1'),'RGBA').save(OUT+'/foh-sq.webp',quality=91,method=6,alpha_quality=90)
yy,xx=np.where(MS['foh']>.5);print('IMG',[round(v*q,2) for v in(b[0],b[1],b[2]-b[0],b[3]-b[1])],'BOX',[round(v*q) for v in(xx.min(),yy.min(),xx.max(),yy.max())])
Image.open('fq/c_sq.png').convert('RGB').save(OUT+'/dicht-sq.webp',quality=88,method=6)

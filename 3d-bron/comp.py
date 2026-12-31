import numpy as np,json,os
from PIL import Image,ImageFilter
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','podium');os.makedirs(OUT,exist_ok=True)
B=['pa','drums','gtr','bass','keys','rf','rack','foh'];F=['dx','me','meu','vox','kabel']
def ld(n):
  im=np.asarray(Image.open(f'f/{n}.png').convert('RGB')).astype(float)/255
  hi=np.clip(im-.72,0,1)/.28;g=sum(w*np.asarray(Image.fromarray((hi*255).astype('u1')).filter(ImageFilter.GaussianBlur(r))).astype(float)/255 for r,w in((6,.16),(22,.14),(60,.10)))
  return 1-(1-im)*(1-np.clip(g,0,1))
full,back,empty=ld('full'),ld('back'),ld('empty');H,W=full.shape[:2]
def masks(ks):
  o={}
  for i in range(0,len(ks),3):
    s=ks[i:i+3];p='f/m_'+'_'.join(s)+'.png'
    a=np.asarray(Image.open(p).convert('RGB')).astype(float)/255
    for j,k in enumerate(s):o[k]=np.clip(a[...,j],0,1)
  return o
import glob;order=sorted(glob.glob('f/m_*.png'));MB,MF={},{}
for p in order:
  s=os.path.basename(p)[2:-4].split('_');a=np.asarray(Image.open(p).convert('RGB')).astype(float)/255
  for j,k in enumerate(s):(MF if k in F else MB)[k]=a[...,j]
def blur(a,r): return np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(r))).astype(float)/255
def layers(M,top,under):
  d=np.abs(top-under).max(2);s=blur(np.clip((d-.012)/.05,0,1),2.5);ks=list(M);solid=np.clip(sum(M.values()),0,1)
  near={k:sum(blur(M[k],r)*w for r,w in((8,1),(30,1),(90,1),(200,.6)))+1e-5 for k in ks};t=sum(near.values());R={}
  for k in ks: R[k]=np.clip(M[k]+(1-solid)*s*np.clip((near[k]/t-.15)/.6,0,1),0,1)
  return R
res=empty.copy();pos={}
def out(k,a,rgb):
  global res
  res=res*(1-a[...,None])+rgb*a[...,None];a=np.where(a<.02,0,a);ys,xs=np.where(a>0);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
  Image.fromarray((np.dstack([rgb,a])[y0:y1,x0:x1]*255+.5).astype('u1'),'RGBA').save(f'{OUT}/{k}.webp',quality=91,method=6,alpha_quality=90)
  m=(MB|MF)[k];yy,xx=np.where(m>.5);q=1000/W;pos[k]=dict(img=[round(v*q,2) for v in(x0,y0,x1-x0,y1-y0)],box=[round(float(v)*q) for v in(xx.min(),yy.min(),xx.max(),yy.max())])
Image.fromarray((empty*255+.5).astype('u1')).save(f'{OUT}/leeg.webp',quality=91,method=6)
for k,a in layers(MB,back,empty).items(): out(k,a,back)
for k,a in layers(MF,full,back).items(): out(k,a,full)
json.dump(pos,open('pos.json','w'));print('verschil met volledige render',np.abs(res-full).mean()*255,'max95',np.percentile(np.abs(res-full)*255,99.5));Image.fromarray((res*255).astype('u1')).save('f/res.png')
for f in sorted(os.listdir(OUT)):print(f,os.path.getsize(f'{OUT}/{f}')//1024,'KB')

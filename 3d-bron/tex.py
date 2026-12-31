import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
W,H=1792,784;y,x=np.mgrid[0:H,0:W];u=(x/W-.5)*W/H;v=1-y/H
def mix(a,b,t):return a+(b-a)*t[...,None]
A=lambda *c:np.array(c,float)
d=np.hypot(u,(v-.30)*1.15);im=mix(np.ones((H,W,3))*A(.03,.01,.10),A(.42,.02,.24),np.clip(1.25-d*1.05,0,1)**1.2);im=mix(im,A(1,.24,.10),np.clip(1-d*1.35,0,1)**1.3);im=mix(im,A(1,.72,.32),np.clip(1-d*2.3,0,1)**1.2)
th=np.arctan2(v-.30,u);im*=(1+.22*np.clip(np.sin(th*22)+.4*np.sin(th*9+1),-1,1)*np.clip(d*1.4,0,1)*(v>.3))[...,None]
sun=np.clip((.2-np.hypot(u,v-.36))*90,0,1);im=mix(im,A(1,.88,.62),sun)
for k,(b,a,f,p,c) in enumerate([(.40,.050,2.1,.4,(.42,.03,.20)),(.32,.055,2.9,2.0,(.25,.02,.20)),(.23,.05,2.4,4.1,(.12,.015,.17)),(.13,.045,3.4,1.0,(.045,.01,.11))]):
  r=b+a*np.sin(u*f+p)+a*.45*np.sin(u*f*2.7+p*2);t=np.clip((r-v)*160,0,1);im=mix(im,A(*c),t);e=np.exp(-((v-r)*95)**2)+.35*np.exp(-((v-r)*22)**2);im+=e[...,None]*A(1,.42,.22)*(.75-.13*k)
g=Image.fromarray((np.clip(im,0,1)**(1/1.6)*255).astype('u1'));rng=np.random.default_rng(3);p=Image.new('RGB',(W,H));q=ImageDraw.Draw(p)
for _ in range(150):
  a,b=rng.random()*W,rng.random()*H*.75;s=rng.random()**3*4+1;q.ellipse((a-s,b-s,a+s,b+s),fill=(255,190,130))
g=Image.fromarray(np.clip(np.asarray(g).astype(int)+np.asarray(p.filter(ImageFilter.GaussianBlur(1.5))).astype(int),0,255).astype('u1'));g.save('led.png')
s=np.zeros((784,168,3));yy,xx=np.mgrid[0:784,0:168]
for i in range(14): s+=(np.exp(-(((yy-30-i*56+abs(xx-84)*.45))/5.)**2)[...,None]*(A(1,.3,.12)*(1-i/18)+A(.3,.05,.5)*(i/14)))
s+=A(.12,.01,.08);Image.fromarray((np.clip(s,0,1)*255).astype('u1')).save('leds.png')
r=Image.new('RGB',(180,110),(4,18,34));q=ImageDraw.Draw(r);q.rectangle((8,8,120,40),fill=(150,215,255))
for i in range(8): q.rectangle((8+i*20,60,22+i*20,98-(i*3)%14),fill=(70,220,120) if i<6 else (250,170,50))
q.rectangle((140,8,170,40),fill=(255,190,70));r.save('rx.png')
def ui(k):
  i=Image.new('RGB',(780,450),(9,12,20));q=ImageDraw.Draw(i);q.rectangle((0,0,780,44),fill=(24,34,56));
  for n in range(6): q.rounded_rectangle((12+n*92,8,94+n*92,36),5,fill=(74,150,255) if n==2-k else (42,54,82))
  if k:
    for c in range(24):
      h=[.55,.6,.4,.45,.35,.3,.5,.5,.7,.62,.55,.5,.5,.55,.52,.45,.8,.62,.6,.58,.05,.55,.55,.3][c]*300;xx=16+c*31.5
      q.rectangle((xx,90,xx+22,420),fill=(18,24,36));q.rectangle((xx,420-h,xx+22,420),fill=(52,200,110));
      if h>200:q.rectangle((xx,420-h,xx+22,220),fill=(250,180,50))
      q.rectangle((xx,56,xx+22,80),fill=[(214,70,90),(80,160,240),(240,200,80)][0 if c<8 else 1 if c<16 else 2])
  else:
    for n in range(9): q.line((40+n*85,60,40+n*85,330),fill=(34,44,66),width=2)
    for n in range(6): q.line((20,70+n*50,760,70+n*50),fill=(34,44,66),width=2)
    X=np.linspace(20,760,300);Y=195-np.where(X<130,-(130-X)*1.1,0)+55*np.exp(-((X-270)/50)**2)-70*np.exp(-((X-520)/80)**2)-25*np.exp(-((X-690)/60)**2);P=list(zip(X,Y));q.polygon(P+[(760,330),(20,330)],fill=(24,62,110));q.line(P,fill=(120,205,255),width=6)
    for a,c in((130,(255,110,130)),(270,(255,210,90)),(520,(110,230,140)),(690,(190,150,255))): b=np.interp(a,X,Y);q.ellipse((a-15,b-15,a+15,b+15),fill=c)
    for n in range(6): q.rounded_rectangle((20+n*125,350,132+n*125,430),8,fill=(28,38,60));q.rectangle((30+n*125,410,60+n*125+n*9,418),fill=(120,205,255))
  return i
ui(0).save('ui1.png');ui(1).save('ui2.png');ui(1).resize((640,400)).save('lap.png')

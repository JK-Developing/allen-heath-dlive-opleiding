from PIL import Image,ImageDraw,ImageFont
import numpy as np,glob,subprocess
fp=lambda b:subprocess.run(['fc-match','-f','%{file}','sans:bold' if b else 'sans'],capture_output=True,text=True).stdout
def ft(s,b=0): return ImageFont.truetype(fp(b),max(6,int(s)))
S=4;IN=(205,208,214);GX=[-334,-309,-284,-259,-226,-200,-175,-150,-117,-92,-67,-42,41,66,91,117,149,175,200,225,258,283,309,333]
class Pn:
  def __init__(s,w,h,bg=(13,13,15)): s.w,s.h=w,h;s.i=Image.new('RGB',(int(w*S),int(h*S)),bg);s.d=ImageDraw.Draw(s.i)
  def p(s,x,y): return ((x+s.w/2)*S,(s.h-y)*S)
  def t(s,x,y,t,z=4,c=IN,b=0,a='mm'): s.d.text(s.p(x,y),t,font=ft(z*S,b),fill=c,anchor=a)
  def l(s,*q,c=IN,w=.5): s.d.line([s.p(*z) for z in q],fill=c,width=max(1,int(w*S)))
  def r(s,x0,y0,x1,y1,c=IN,w=.5,f=None,rad=3): a=s.p(x0,y1);b=s.p(x1,y0);s.d.rounded_rectangle((*a,*b),rad*S,fill=f,outline=c if w else None,width=max(1,int(w*S)))
# faderveld
F=Pn(812,258)
for k,x in enumerate(GX):
  for j in range(11):
    y=163-j*11.5;F.l((x-6,y),(x-2.5,y),w=.35);F.l((x+2.5,y),(x+6,y),w=.35)
  F.r(x-1.4,46,x+1.4,166,c=(0,0,0),f=(0,0,0),rad=1);F.r(x-2,37,x+2,41,rad=2,w=.4)
for a in(-242.5,-133.5,133,241.5): F.l((a,258),(a,176),w=.4);F.l((a,150),(a,30),w=.4)
for q in(-1,1):
  c=0 if q<0 else 375
  F.l((c-20,20),(c-20,42),(c+4,42),w=.7) if q<0 else None;F.l((c-20,185),(c+22,185),w=.7);F.l((c-20,20),(c-20,258),w=.7);F.t(c,180,'Bank %d'%(1 if q<0 else 2),4)
F.l((-352,20),(-352,258),w=.7);F.i.save('dF.png')
# naamstroken en meters
C=[(60,205,90)]*8+[(70,120,235)]*2+[(240,150,40)]*2+[(240,150,40),(70,120,235),(70,120,235),(120,80,220)]+[(225,45,70)]*4+[(235,90,170),(90,200,230),(90,200,230),(245,215,80)]
N=['Kick','Sn T','Sn B','HH','Tom','Floor','OH L','OH R','Bas DI','Bas M','Gtr 1','Gtr 2','Acst','Key L','Key R','Synth','Lead','Vox 2','Vox 3','Vox 4','Spkr','Trk L','Trk R','Klik']
L=Pn(812,120);LE=Pn(812,120,(0,0,0))
for g in range(6):
  xs=GX[g*4:g*4+4];x0,x1=xs[0]-14,xs[3]+14;L.r(x0-3,2,x1+3,116,w=.5,rad=4)
  for j,x in enumerate(xs):
    k=g*4+j;h=[7,7,5,5,4,4,6,6,8,7,6,6,6,6,6,5,9,7,7,6,1,6,6,3][k]
    for P in(L,LE):
      P.r(x-13,47,x+13,75,c=(0,0,0),w=.6,f=C[k],rad=1)
      P.t(x,63,N[k],7.2,(8,8,12),1);P.t(x,53,'IP %d'%(k+1),4.6,(8,8,12))
      for m in range(10): P.r(x-8,81+m*3,x-3,83.2+m*3,w=0,f=((255,60,50) if m==9 else (250,200,50) if m>6 else (60,240,110)) if m<h else (24,26,28),rad=.4)
      for m in range(4): P.r(x+3,93+m*4,x+8,96+m*4,w=0,f=(250,150,40) if m>=3 and k in(0,8,16,17) else (24,26,28),rad=.4)
L.i.save('dL.png');LE.i.save('dLe.png')
# schermpaneel
U=Pn(812,285)
for q,x in((-1,-74),(1,303)):
  pass
for y0 in(188,122): U.r(-90,y0,-34,y0+62,rad=4)
U.r(-90,30,-34,66+26,rad=4,w=.4) if 0 else None
U.l((-102,92),(-34,92),(-34,72),w=.5);U.r(-46,36,-26,72,rad=9);
for g in range(4): x=-330+g*56;U.r(x-1,8,x+53,60,rad=4);U.t(x+10,33,'Gain',4.4);U.t(x+34,48,'Freq',4.4)
U.r(-384,8,-364,60,rad=3);U.t(-374,54,'PEQ',5);U.r(-384,150,-364,215,rad=3);U.t(-374,208,'Insert',5);U.r(-384,88,-364,140,rad=3)
U.r(291,100,315,266,rad=4)
for i,t in enumerate('Meters FX I/O Scenes Ganging MixRack Surface Util Routing Proc'.split()): U.t(303,259-i*16.6,t,3.6)
U.r(322,166,348,262,rad=3);U.t(335,170,'PAFL',4)
for j in range(3):
  for m in range(12): U.r(326+j*7,182+m*6,331+j*7,186.5+m*6,w=0,f=((255,60,50) if m>10 else (250,200,50) if m>7 else (60,240,110)) if m<(8,8,6)[j] else (24,26,28),rad=.5)
U.r(322,104,348,158,rad=3);U.t(335,152,'Talk',4.4);U.r(233,10,292,54,rad=4);U.t(275,48,'Scene',5)
U.r(360,232,392,274,rad=2);U.r(364,240,376,252,f=(3,3,3),rad=1);U.r(364,257,376,269,f=(3,3,3),rad=1);U.t(375,196,'Phones',4.4)
for i in range(10): U.l((363,170-i*15.6),(390,170-i*15.6),w=.35)
U.t(28,46,'d',30,(214,24,48),1,'lm');U.t(47,45,'Live',24,(240,240,244),1,'lm');U.t(96,27,'C3500',9,(214,24,48),0,'rm');U.i.save('dU.png')
# schermen
def scr(k):
  i=Image.new('RGB',(976,736),(22,25,48));q=ImageDraw.Draw(i);T=lambda x,y,t,s=20,c=(225,232,248),b=0,a='mm':q.text((x,y),t,font=ft(s,b),fill=c,anchor=a);R=lambda b,f,r=6,o=None:q.rounded_rectangle(b,r,fill=f,outline=o,width=2)
  if not k:
    R((0,0,130,66),(40,190,190),0);T(65,33,'Lead',32,(5,20,24),1)
    for n,t in enumerate('Preamp Filter Gate PEQ Comp Limiter Delay'.split()): R((138+n*103,6,236+n*103,60),(70,190,225) if n==4 else (52,58,96));T(187+n*103,33,t,20,(8,14,28) if n==4 else (225,232,248),n==4)
    R((0,72,130,560),(34,38,68),0);R((846,72,976,560),(34,38,68),0)
    for n,(t,c) in enumerate((('Gain',(230,60,80)),('Pad',(245,205,70)),('HPF',(90,200,110)),('LPF',(150,110,230)))): q.ellipse((36,100+n*114,94,158+n*114),outline=c,width=8);T(65,174+n*114,t,19)
    for n,(t,c) in enumerate((('Thr',(230,60,80)),('Ratio',(245,205,70)),('Gain',(90,200,110)),('Rel',(90,160,240)))): q.ellipse((882,100+n*114,940,158+n*114),outline=c,width=8);T(911,174+n*114,t,19)
    R((140,76,836,556),(12,13,28),8,(70,78,130))
    for n in range(1,8): q.line((140+n*87,80,140+n*87,552),fill=(38,42,78),width=2);q.line((144,76+n*60,832,76+n*60),fill=(38,42,78),width=2)
    P=[(144,548),(470,260),(560,205),(832,140)];q.polygon(P+[(832,552),(144,552)],fill=(120,28,70));q.line(P,fill=(255,90,130),width=8);q.line((144,548,600,90),fill=(110,116,160),width=3);R((760,100,812,520),(8,8,16));R((766,100,806,240),(250,150,40))
    q.rectangle((0,566,976,736),fill=(14,15,32))
    X=np.linspace(0,976,200);Y=612-26*np.exp(-((X-620)/90)**2)+24*np.exp(-((X-330)/70)**2)-18*np.exp(-((X-850)/80)**2);q.line(list(zip(X,Y)),fill=(130,215,255),width=6)
    for n,(t,c) in enumerate((('LF',(150,80,215)),('LM',(60,190,220)),('HM',(70,110,235)),('HF',(230,50,80)))): R((n*244+3,672,n*244+241,732),c,4);T(n*244+122,702,t,28,(255,255,255),1)
  else:
    q.rectangle((0,0,976,66),fill=(60,54,100));T(20,33,'Meters',28,(255,255,255),1,'lm')
    for n,t in enumerate(('Inputs','Mixen','DCA','FX')): R((330+n*150,8,470+n*150,58),(70,190,225) if n==0 else (52,58,96));T(400+n*150,33,t,22,(8,14,28) if n==0 else (225,232,248))
    R((0,72,190,470),(16,17,36),0);
    for n,t in enumerate(('1 Begin','2 Lied 1','3 Lied 2','4 Spreker','5 Lied 3','6 Einde')): R((8,80+n*64,182,138+n*64),(50,170,90) if n==1 else (40,44,80),4);T(22,109+n*64,t,23,a='lm')
    R((204,80,968,462),(12,13,28),8,(70,78,130));rng=np.random.default_rng(5)
    for n in range(31): h=60+230*np.exp(-((n-9)/9)**2)+rng.random()*70;q.rectangle((222+n*24,450-h,238+n*24,450),fill=(150,90,230));q.rectangle((222+n*24,450-h,238+n*24,456-h),fill=(230,190,255))
    q.rectangle((0,478,976,736),fill=(8,16,14))
    for n in range(24):
      h=[.55,.6,.4,.45,.35,.3,.5,.5,.7,.62,.55,.5,.5,.55,.52,.45,.85,.62,.6,.58,.05,.55,.55,.3][n]*200;x=8+n*40.3;q.rectangle((x,488,x+30,696),fill=(18,34,30));q.rectangle((x,696-h,x+30,696),fill=(50,220,110))
      if h>130:q.rectangle((x,696-h,x+30,566),fill=(250,200,60))
      T(x+15,716,str(n+1),20)
  return i
scr(0).save('ui1.png');scr(1).save('ui2.png')
# ME-1 en ME-500 bovenpanelen
def me(k):
  P=Pn(196,140,(12,12,14));P.r(-97,1,97,139,c=(44,44,50),rad=4)
  f=70 if 1 else 0;Y=lambda v:v+70-4
  if k==1:
    P.t(-20,Y(67),'ALLEN&HEATH',5,b=1);P.r(16,Y(64),32,Y(70),w=.5,rad=1);P.t(24,Y(67),'ME 1',4.4)
    P.t(-59,Y(68),'Local Mic',4.2);P.t(57,Y(69),'Master Level',4.2);P.t(57,Y(2),'Level/Pan',4.2);P.r(-76,Y(-32.5),76,Y(-16.5),rad=2)
    for x,t in((-59,'Store Preset'),(-20,'Menu'),(19,'Standby')): P.t(x,Y(22),t,3.6)
  else:
    P.t(-26,Y(63.5),'ALLEN&HEATH',5,b=1);P.r(20,Y(60),41,Y(66),w=.5,rad=1);P.t(30,Y(63),'ME 500',4.4)
    P.t(58,Y(70),'Master Level',4.2);P.t(58,Y(0),'Level/Pan',4.2);P.l((-59,Y(6)),(-59,Y(-2)),(76,Y(-2)));P.l((-59,Y(-2)),(-78,Y(-2)),(-78,Y(-50)),(-70,Y(-50)))
  P.i.save(f'me{k}.png')
  if k==1:
    o=Image.new('RGB',(480,240),(4,3,2));q=ImageDraw.Draw(o);a=(255,140,20);q.text((24,24),'ZANG',font=ft(74,1),fill=a);q.rectangle((60,160,290,200),outline=a,width=6);q.rectangle((168,150,182,210),fill=a);q.rectangle((340,30,380,215),outline=a,width=5);q.rectangle((340,100,380,215),fill=a)
    for x,h in((410,120),(434,150)): q.rectangle((x,215-h,x+12,215),fill=a)
  else:
    o=Image.new('RGB',(480,180),(3,3,5));q=ImageDraw.Draw(o)
    for n in range(10): q.ellipse((36+n*38,112,58+n*38,134),fill=(255,190,30))
    q.text((360,50),'SIG',font=ft(30,1),fill=(50,230,90));q.ellipse((36,40,58,62),outline=(60,140,255),width=5)
  o.save(f'me{k}d.png')
me(1);me(5)
H=Pn(435,84);H.t(-210,34,'ALLEN&HEATH',7,b=1,a='lm');H.t(-155,34,'ME-U  Personal Mixer Hub',6,a='lm');H.l((-70,34),(190,34));
for n in range(10): H.t(-196+n*27.1,20,str(n+1),6)
H.t(172,20,'Input Port',5);H.i.save('meu.png')
D=Pn(440,190,(58,59,64));D.t(-205,80,'ALLEN&HEATH',9,b=1,a='lm');D.t(206,80,'DX168',9,b=1,a='rm');D.r(-205,62,68,68,f=IN,rad=1);D.r(84,62,205,68,f=IN,rad=1);D.t(-68,65,'INPUTS',5,(30,30,34),1);D.t(145,65,'OUTPUTS',5,(30,30,34),1);D.i.save('dx.png')

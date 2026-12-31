# SQ7+: eigen tekening in pixelmaten van het bovenaanzicht (3.077 px = 1 mm)
from PIL import Image,ImageDraw,ImageFont
import numpy as np
exec(open('tex2.py').read().split('S=4;')[0])
Z=1.6;W=(214,216,222);TL=(120,205,205)
class P:
  def __init__(s,x0,y0,x1,y1,bg=(10,10,12)): s.x,s.y=x0,y0;s.i=Image.new('RGB',(int((x1-x0)*Z),int((y1-y0)*Z)),bg);s.d=ImageDraw.Draw(s.i)
  def q(s,x,y): return ((x-s.x)*Z,(y-s.y)*Z)
  def t(s,x,y,t,z=13,c=W,b=1,a='mm'): s.d.text(s.q(x,y),t,font=ft(z*Z,b),fill=c,anchor=a)
  def l(s,*p,c=W,w=2): s.d.line([s.q(*v) for v in p],fill=c,width=int(w*Z),joint='curve')
  def r(s,x0,y0,x1,y1,c=W,w=2,f=None,rad=10): s.d.rounded_rectangle((*s.q(x0,y0),*s.q(x1,y1)),rad*Z,fill=f,outline=c if w else None,width=max(1,int(w*Z)))
SX=[238+258.75*g+61.6*i for g in range(8) for i in range(4)];M=2310;MK=2380
NM=['Kick','SnareT','SnareB','Hihat','Tom','Floor','OH L','OH R','Bas DI','Bas M','Gtr 1','Gtr 2','Acst','Keys L','Keys R','Synth','Lead','Zang 2','Zang 3','Zang 4','Spreker','Trk L','Trk R','Klik','Galm','Drums','Band','Zang','Tracks','','','']
CO=[(60,205,90)]*8+[(70,120,235)]*2+[(240,150,40)]*3+[(150,90,230)]*3+[(230,50,75)]*5+[(60,190,210)]*3+[(240,240,245)]+[(245,205,70)]*4+[(20,20,24)]*3
# onderpaneel: faders
F=P(60,1042,2470,1532)
for k,x in enumerate(SX+[M]):
  for j in range(12):
    y=1167+j*26.8;F.l((x-27,y),(x-12,y),w=1.4);F.l((x+12,y),(x+27,y),w=1.4)
  F.r(x-4.5,1140,x+4.5,1490,w=0,f=(0,0,0),rad=3)
  for y in(1129,1499): F.d.ellipse((*F.q(x-9,y-9),*F.q(x+9,y+9)),fill=(70,71,76))
for g in range(9): F.l((197+258.75*g-(0 if g else 0),1042),(197+258.75*g,1500),c=W if g<8 else TL)
F.l((197,1532-4),(2266,1532-4));F.t(M,1078,'MIX',17)
for i,y in enumerate([1093,1139,1186,1232,1325,1371,1417,1463]): F.t(MK,y-19,'MIX %d'%(i+5),11)
for n,y in(('COPY',1053),('PASTE',1099),('RESET',1145)): F.t(150,y,n,11)
F.t(150,1222,'LAYERS',12)
for i in range(6): F.t(150,1240+i*46.3,'ABCDEF'[i],12)
F.l((2420,1042),(2420,1530),(2272,1530),(2272,1042),c=TL,w=3);F.i.save('sF.png')
# middenpaneel
K=P(60,720,2470,1042);KE=P(60,720,2470,1042,(0,0,0))
for g in range(8):
  x0=205+258.75*g;K.r(x0,784,x0+250,826,rad=5)
  for i in range(4):
    k=g*4+i;x=SX[k]
    for q in(K,KE):
      q.r(x-29,789,x+29,821,w=0,f=CO[k],rad=2);q.t(x,805,NM[k],16,(8,8,12))
for k,x in enumerate(SX+[M]):
  for y,t in((863,'MUTE'),(915,'SEL'),(958,'PAFL')): K.t(x,y,t,11)
for g in range(8):
  for i in range(4): x=197+258.75*g+(74+61.6*(i-1) if i else 0);K.l((x,845),(x,1042),w=1.4)
K.t(150,785,'VIEW',11);
for t,y in(('PRE FADE',893),('ASSIGN',939),('CH TO ALL',985)): K.t(138,y,t,11)
K.t(M,785,'LR',12);
for i in range(4): K.t(MK,846+i*46.3,'MIX %d'%(i+1),11)
K.l((2294,720),(2294,755),(2272,777),(2272,1042),c=TL,w=3);K.l((2420,720),(2420,1042),c=TL,w=3);K.i.save('sK.png');KE.i.save('sKe.png')
# bovenpaneel
U=P(60,216,2470,720)
U.l((105,455),(105,250),(114,242),(1098,242),(1140,222),(1320,222),(1365,242),(2267,242),(2276,252),(2276,706),(2267,715),(1570,715),(1500,690),(990,690),(905,715),(270,715),w=4)
U.t(158,565,'&',330,W);U.t(1237,243,'ALLEN&HEATH',25)
def bx(x0,y0,x1,y1): U.r(x0,y0,x1,y1,rad=12)
for t,x,y in(('PREAMP',722,281),('HPF',839,281),('GATE',722,401),('COMP',839,401),('PAN',839,511)): bx(x-37,y+2,x+38,y+(84 if t!='PAN' else 92));U.r(x-34,y-9,x+34,y+10,w=0,f=(10,10,12),rad=1);U.t(x,y,t,14)
for i in range(6): U.t(677+(max(0,i-3))*62,525+min(3,i)*46.3,'SOFT %d'%(i+1),11)
for i,t in enumerate('PROCESSING ROUTING METERS FX SCENES SETUP UTILITY I/O'.split()): U.t(1020+i*61.6,657,t,11)
o=1205
bx(o+363,283,o+423,325);U.t(o+393,282,'LIBRARY',11);bx(o+363,340,o+423,519);bx(o+363,536,o+423,578);U.t(o+393,535,'TALK',11)
for j in range(12):
  y=356+j*12.4
  for q in(-14,14): U.d.ellipse((*U.q(o+393+q-4,y-4),*U.q(o+393+q+4,y+4)),fill=(30,32,34) if j<4 else (250,200,50) if j<6 else (60,240,110))
U.l((o+444,320),(o+444,570),(o+452,578),(o+550,578),(o+550,300));U.t(o+482,281,'PEQ',14)
for t,y in(('WIDTH',364),('FREQ',459),('GAIN',554)): U.t(o+482,y,t,12)
for t,y in(('HF',334),('HM',380),('LM',426),('LF',472)): U.t(o+533,y,t,11)
U.t(o+525,617,'SOFT 7',11);U.t(o+525,663,'SOFT 8',11)
UE=P(60,216,2470,720,(0,0,0));SR=['Mon 1','Mon 2','Mon 3','Mon 4','Galm','Gate','Comp','Trim'];SC=[(230,60,160)]*4+[(60,190,210),(60,205,90),(240,150,40),(230,60,80)]
for b,y0 in enumerate((276,504)):
  U.r(o+663,y0,o+951,y0+190,w=4,rad=14)
  for i in range(4):
    x=o+715+i*61.6
    for q in(U,UE): q.r(x-29,y0+16,x+29,y0+46,w=0,f=SC[b*4+i],rad=2);q.t(x,y0+31,SR[b*4+i],16,(8,8,12))
for i in range(8): U.t(o+1029,275+i*55.5,'SOFT %d'%(i+9),11)
U.t(o+1186,264,'ST3 IN',13)
for i in range(4): U.t(o+1129,526+i*46.3,'FX %d'%(i+1),11);U.t(o+1175,526+i*46.3,'%d'%(i+1),11)
U.l((o+1090,720),(o+1090,510),(o+1098,502),(o+1207,502),(o+1215,510),(o+1215,720),c=TL,w=3);U.i.save('sU.png');UE.i.save('sUe.png')
# scherm: donkere GUI
i=Image.new('RGB',(1024,600),(12,13,16));q=ImageDraw.Draw(i);T=lambda x,y,t,s=20,c=(228,232,240),b=0,a='mm':q.text((x,y),t,font=ft(s,b),fill=c,anchor=a);R=lambda b,f,r=8,o=None:q.rounded_rectangle(b,r,fill=f,outline=o,width=3)
R((0,0,1024,64),(28,30,36),0);R((12,10,190,54),(230,50,75));T(101,32,'Leadzang',28,(255,255,255),1);T(860,32,'Scene 2: Lied 1',24)
for n,(t,c) in enumerate((('Preamp',(230,60,80)),('Gate',(60,205,90)),('PEQ',(60,150,240)),('Comp',(240,150,40)),('Sends',(170,100,235)))):
  x=12+n*202;R((x,76,x+192,150),(36,39,46),8,c);T(x+96,113,t,28,b=1)
R((12,164,1012,470),(6,8,12),8,(60,66,78))
for n in range(1,10): q.line((12+n*100,168,12+n*100,466),fill=(32,37,46),width=2)
for n in range(1,6): q.line((16,164+n*51,1008,164+n*51),fill=(32,37,46),width=2)
X=np.linspace(14,1010,300);Y=317+140/(1+np.exp((X-120)/22))+34*np.exp(-((X-330)/70)**2)-46*np.exp(-((X-660)/90)**2)-26/(1+np.exp(-(X-860)/30));q.polygon(list(zip(X,Y))+[(1010,317),(14,317)],fill=(24,62,110));q.line(list(zip(X,Y)),fill=(110,195,255),width=7)
for n,(x,c) in enumerate(((150,(230,60,80)),(330,(245,205,70)),(660,(60,205,90)),(880,(170,100,235)))): y=float(np.interp(x,X,Y));q.ellipse((x-17,y-17,x+17,y+17),fill=c);T(x,y,str(n+1),22,(8,8,12),1)
for n,(t,v) in enumerate((('LF','100 Hz'),('LM','350 Hz'),('HM','2,8 kHz'),('HF','9 kHz'))): R((12+n*252,484,254+n*252,588),(28,30,36));T(133+n*252,510,t,24,(160,168,182));T(133+n*252,556,v,32,b=1)
i.save('sqs.png')

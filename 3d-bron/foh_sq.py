item('foh')
P=M.Translation((0,-3.68,1.64))@M.Rotation(R(17),4,'X')@M.Scale(.00182,4)
CB=mat('cb',(.012,.012,.014),.3);SIL=mat('sil',(.72,.73,.76),.22,1);KN=mat('kn',(.55,.56,.6),.2,1);KD=mat('kd',(.03,.03,.033),.35)
BW=mat('bw',(.62,.63,.67),.5,e=(.78,.8,.9),es=.6);BT=mat('bt',(.04,.4,.33),.5,e=(.05,.7,.55),es=.95);BB=mat('bb',(.05,.2,.6),.5,e=(.08,.3,.95),es=1.1);BR=mat('br',(.6,.04,.08),.5,e=(1,.05,.12),es=2.4);BG=mat('bg',(.05,.5,.1),.5,e=(.1,1,.2),es=2.2);BO=mat('bo',(.6,.3,.05),.5,e=(1,.5,.06),es=2.2);BM=mat('bm',(.6,.05,.4),.5,e=(1,.1,.6),es=2);CAP=mat('caps',(.74,.75,.78),.3,.45,e=(.8,.82,.9),es=.07);CPT=mat('capt',(.6,.61,.65),.3,.55,e=(.8,.82,.9),es=.05)
VI=E('vi',(.6,.35,1),4);k_=1/3.077;xx=lambda p:(p-1265)*k_
FF=P;FL=P@M.Translation((0,160,0))@M.Rotation(R(9),4,'X');FU=FL@M.Translation((0,105,0))@M.Rotation(R(27),4,'X');UH=186
TW=2410*k_;yF=lambda p:(1532-p)*k_;yK=lambda p:(1042-p)*k_;yU=lambda p:(720-p)/504*UH
quad(TW,160,pmat('sF','sF.png'),(0,80,0),(-90,0,0),FF);quad(TW,105,pmat('sK','sK.png',1.1,epath='sKe.png'),(0,52.5,0),(-90,0,0),FL);quad(TW,UH,pmat('sU','sU.png',1.1,epath='sUe.png'),(0,UH/2,0),(-90,0,0),FU)
def btn(Q,x,y,m,w=11,h=8): box((w,h,4),m,(x,y,1.5),par=Q,bv=2)
def rnd(Q,x,y,m,w=11,h=7): cyl(1,3.4,m,(0,0,0),par=Q@M.Translation((x,y,1.4))@M.Diagonal((w/2,h/2,1,1)),n=28)
def knob(Q,x,y,rr,h,c=None):
  cyl(rr,h,KN,(x,y,h/2),par=Q,r2=rr*.84,n=16);cyl(rr*.8,1,KD,(x,y,h+.2),par=Q,n=24);cyl(rr*1.12,1.6,BW if c is None else c,(x,y,.9),par=Q,n=28);box((1.3,rr*.7,.7),BW,(x,y+rr*.38,h+.8),par=Q,bv=0)
SX=[238+258.75*g+61.6*i for g in range(8) for i in range(4)]+[2310]
fv=[.72,.74,.56,.5,.62,.6,.58,.58,.7,.6,.6,.58,.6,.6,.6,.55,.8,.68,.68,.66,.16,.6,.6,.12,.55,.74,.74,.74,.7,.1,.1,.1,.74]
for i,p in enumerate(SX):
  x=xx(p);btn(FL,x,yK(885),BR if i in(20,23) else BW,12,9);rnd(FL,x,yK(936),BG if i in(16,) else BT,12,8);cyl(4.9,3.4,BO if i==0 else BW,(x,yK(982),1.4),par=FL,n=24)
  if 0<=i<24: sph(1.6,GR if i not in(20,23) else KD,(x,yK(1028),.4),FL)
  y=yF(1465)+fv[i]*(yF(1160)-yF(1465));box((12.5,25,9),CAP,(x,y,8),par=FF,bv=2.6);box((9.6,10,4),CPT,(x,y+6.5,13),par=FF,bv=1.6);box((9.6,10,4),CPT,(x,y-6.5,13),par=FF,bv=1.6);box((12.6,1.2,.6),KD,(x,y,12.8),par=FF,bv=0)
for i in range(4): rnd(FL,xx(2380),yK(866+i*46.3),BB,12,7.5)
for i,y in enumerate([1093,1139,1186,1232,1325,1371,1417,1463]): rnd(FF,xx(2380),yF(y),BB,12,7.5)
rnd(FL,xx(2310),yK(804),BB,12,7.5);rnd(FL,xx(150),yK(804),BW,12,7.5)
for y in(909,955,1001): rnd(FL,xx(150),yK(y),BW,12,7.5)
for y in(1072,1118,1164): cyl(4.9,3.4,BW,(xx(150),yF(y),1.4),par=FF,n=24)
for i in range(6): rnd(FF,xx(150),yF(1259+i*46.3),BG if i==0 else BW,12,7.5)
quad(415*k_,365*UH/504,mat('bez',(.004,.004,.004),.12),(xx(1234),yU(448),.5),(-90,0,0),FU)
quad(610*k_ if 0 else 605*k_,354*UH/504,imat('sqs','sqs.png',2.0),(xx(1235),yU(449),1),(-90,0,0),FU)
for x,y,c in((722,327,BR),(839,327,BB),(722,447,BG),(839,447,BO),(839,568,BW)): knob(FU,xx(x),yU(y),7.6,17,c)
for x,y in((802,281),(685,401),(802,401)): rnd(FU,xx(x),yU(y),BG,7,7)
for i in range(6): btn(FU,xx(677+max(0,i-3)*62),yU(544+min(3,i)*46.3),BR if i<4 else BW,11,7)
for i in range(8): cyl(4.6,3.4,BG if i==0 else BW,(xx(1020+i*61.6),yU(681),1.4),par=FU,n=24)
o=1205
for y in(304,556): btn(FU,xx(o+393),yU(y),BW,11,7)
knob(FU,xx(o+393),yU(664),10,19)
for y,c in((327,BB),(423,BB),(518,BB)): knob(FU,xx(o+482),yU(y),7.6,17,c)
for x,y,m in((525,281,BG),(550,352,BW),(550,399,BO),(550,445,BW),(550,491,BW)): rnd(FU,xx(o+x),yU(y),m,7,7)
for y in(636,682): btn(FU,xx(o+525),yU(y),BM,11,7)
for b,y0 in enumerate((383,611)):
  for i in range(4): x=xx(o+701+i*70.8);knob(FU,x,yU(y0),7.6,17,BM if b==0 else (BT,BG,BO,BR)[i]);rnd(FU,x,yU(y0+52),BW,11,7)
for i in range(8): btn(FU,xx(o+1029),yU(295+i*55.5),BO if i<4 else BB,11,7)
cyl(7.5,3,SIL,(xx(o+1169),yU(390),1),par=FU,n=6);cyl(6.4,12,KD,(xx(o+1174),yU(450),6),par=FU,n=24);box((6,14,2),SIL,(xx(o+1156),yU(315),.6),par=FU,bv=0)
for i in range(4): rnd(FU,xx(o+1129),yU(544+i*46.3),BB,11,7);rnd(FU,xx(o+1175),yU(544+i*46.3),BM,11,7)
def prism(pr,x0,x1,m,Q,bv=0):
  n=len(pr);me=bpy.data.meshes.new('pr');me.from_pydata([(x0,a,b) for a,b in pr]+[(x1,a,b) for a,b in pr],[],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
  if bv: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bv,segments=3,affect='EDGES')
  bm.to_mesh(me);bm.free();return add(me,m,par=Q)
inv=P.inverted();pt=lambda Q,y,z:(lambda v:(v.y,v.z))(inv@Q@V((0,y,z)))
prism([(-4,-1),(160,-1),pt(FL,105,-1),pt(FU,UH,-1),pt(FU,UH+16,-50),(330,-70),(-4,-60)],-396,396,CB,P)
prism([pt(FU,UH-1,-1),pt(FU,UH+22,2),pt(FU,UH+26,40),pt(FU,UH+4,42),pt(FU,UH-1,30)],-402,402,CB,P,3)
prism([(-1,2),(-24,1),(-40,-10),(-42,-26),(-26,-44),(-1,-48)],-402,402,CB,P,3)
for q in(-1,1):
  prism([(-46,-8),(-26,5),(-2,6),(160,6),pt(FL,105,6),pt(FU,UH,8),pt(FU,UH+28,44),pt(FU,UH+32,-10),(335,-85),(-10,-72),(-46,-30)],q*396,q*407,CB,P,2.5)
for i in range(20): sph(1.9,VI,(-370+i*39,UH-2,26),FU)
l=bpy.data.lights.new('hood','AREA');l.shape='RECTANGLE';l.size=1.35;l.size_y=.02;l.energy=8;l.color=(.5,.28,1);HL=bpy.data.objects.new('hood',l);mw=FU@M.Translation((0,UH-4,30));z=(mw@V((0,-190,-30))-mw@V((0,0,0))).normalized();HL.matrix_world=M.Translation(mw.to_translation())@z.to_track_quat('-Z','Y').to_matrix().to_4x4();HL.visible_camera=False;sc.collection.objects.link(HL);IT['foh'].append(HL)

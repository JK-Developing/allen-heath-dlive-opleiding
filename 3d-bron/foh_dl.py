item('foh')
P=M.Translation((0,-3.74,1.62))@M.Rotation(R(12),4,'X')@M.Scale(.00175,4)
CB=mat('cb',(.014,.014,.016),.45);ARM=mat('arm',(.012,.012,.013),.55,noise=.25);SIL=mat('sil',(.72,.73,.76),.22,1);KN=mat('kn',(.42,.42,.45),.2,1);KD=mat('kd',(.03,.03,.033),.4)
BW=mat('bw',(.55,.56,.6),.5,e=(.75,.78,.9),es=.55);BT=mat('bt',(.05,.35,.36),.5,e=(.05,.62,.6),es=.9);BB=mat('bb',(.08,.25,.5),.5,e=(.12,.42,.85),es=.9);BR=mat('br',(.6,.04,.08),.5,e=(1,.05,.12),es=2.2);BG=mat('bg',(.05,.5,.1),.5,e=(.1,1,.2),es=2.2);BO=mat('bo',(.6,.3,.05),.5,e=(1,.5,.06),es=2.2);CAP=mat('capw',(.78,.78,.81),.35,e=(.8,.8,.9),es=.12);FF=P
FL=P@M.Translation((0,258,0))@M.Rotation(R(20),4,'X');FU=FL@M.Translation((0,120,0))@M.Rotation(R(27),4,'X')
quad(812,258,pmat('dF','dF.png'),(0,129,0),(-90,0,0),FF);quad(812,120,pmat('dL','dL.png',.62,epath='dLe.png'),(0,60,0),(-90,0,0),FL);quad(812,285,pmat('dU','dU.png',.35),(0,142.5,0),(-90,0,0),FU)
quad(248,187,imat('ui1','ui1.png',2.1),(-224,167.5,1.2),(-90,0,0),FU);quad(248,187,imat('ui2','ui2.png',2.1),(153,167.5,1.2),(-90,0,0),FU)
for x in(-224,153): quad(260,199,mat('bez',(.004,.004,.004),.15),(x,167.5,.6),(-90,0,0),FU)
def btn(Q,x,y,m,w=13,h=8): box((w,h,4),m,(x,y,1.5),par=Q,bv=2)
def rnd(Q,x,y,m,w=15,h=9): cyl(1,3.4,m,(0,0,0),par=Q@M.Translation((x,y,1.4))@M.Diagonal((w/2,h/2,1,1)),n=28)
def knob(Q,x,y,rr,h,c=None):
  cyl(rr,h,KN,(x,y,h/2),par=Q,r2=rr*.86,n=14);cyl(rr*.84,1,KD,(x,y,h+.2),par=Q,n=24)
  if c: cyl(rr*.42,1.4,c,(x,y,h+.6),par=Q,n=20);tor(rr+1.2,.7,c,(x,y,.8),par=Q,n=28,q=6)
GX=[-334,-309,-284,-259,-226,-200,-175,-150,-117,-92,-67,-42,41,66,91,117,149,175,200,225,258,283,309,333]
fv=[.72,.74,.56,.5,.62,.6,.58,.58,.7,.6,.6,.58,.6,.6,.6,.55,.8,.68,.68,.66,.16,.6,.6,.12]
VI=E('vi',(.6,.35,1),4)
for i,x in enumerate(GX):
  btn(FF,x,246,BR if i in(20,23) else BW);rnd(FF,x,227,BG if i==16 else BT);rnd(FF,x,209,BB);cyl(5,3.4,BO if i==0 else BW,(x,192,1.4),par=FF,n=24)
  y=50+fv[i]*108;box((13,25,11),CAP,(x,y,9),par=FF,bv=2.4);box((13.1,1.6,.6),KD,(x,y,14.6),par=FF,bv=0);box((13.2,7,5),mat('capd',(.3,.3,.33),.4),(x,y+9.5,12.3),par=FF,bv=1)
  knob(FL,x,24,8,19,BO)
for i in range(4): btn(FL,-376,103-i*17,BG if i==0 else BW,12,8)
for i in range(7): btn(FL,0,108-i*15.2,BR if i==0 else BW,12,8);
for i in range(6): btn(FL,375,108-i*17,BW,12,8);btn(FF,0,166-i*18,BG if i==0 else BW,13,8);btn(FF,375,166-i*18,BG if i==0 else BW,13,8)
for x in(-376,0): rnd(FF,x,227,BT);rnd(FF,x,209,BB)
for i,m in enumerate((BB,BR,BR)): rnd(FF,-376,60-i*18,m);rnd(FF,0,52-i*16,BB if i<2 else BW)
for i in range(3): btn(FF,375,50-i*16,BW)
for x,y,c in((-78,232,GR),(-50,216,RD),(-78,200,RD),(-78,166,GR),(-50,150,CY),(-78,134,AM)): knob(FU,x,y,6.8,16,c)
for i in range(3): btn(FU,-80+i*18,257,BW,11,7)
for g in range(4): knob(FU,-318+g*56,21,7,17,RD);knob(FU,-294+g*56,36,7,17,AM)
for x in(-36,319): knob(FU,x,53,8.5,18,WH if 0 else BW);btn(FU,x-22,78,BW,11,7);btn(FU,x+14,78,BW,11,7)
for i in range(10): btn(FU,303,252-i*16.6,BG if i in(9,) else BB if i==0 else BW,12,7);btn(FU,375,177-i*15.6,BW,12,7)
rnd(FU,-374,238,BO);rnd(FU,-374,165,BG)
for i in range(3): btn(FU,-374,132-i*17,BW,12,8)
rnd(FU,-374,22,BG);rnd(FU,-345,34,BO,12,8);knob(FU,375,213,8,13);cyl(5,3,BO,(335,170,1.4),par=FU,n=20);rnd(FU,335,140,BB);btn(FU,335,116,BW)
rnd(FU,244,38,BB,13,8);rnd(FU,244,20,BB,13,8);rnd(FU,275,30,BT,20,13)
# kast: zwarte wangen met zilveren rand, kap met paarse sfeerverlichting en brede armsteun
def prism(pr,x0,x1,m,Q,bv=0):
  n=len(pr);me=bpy.data.meshes.new('pr');me.from_pydata([(x0,a,b) for a,b in pr]+[(x1,a,b) for a,b in pr],[],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
  if bv: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bv,segments=3,affect='EDGES')
  bm.to_mesh(me);bm.free();return add(me,m,par=Q)
inv=P.inverted();pt=lambda Q,y,z:(lambda v:(v.y,v.z))(inv@Q@V((0,y,z)))
top=[(-8,0),(258,0),pt(FL,120,0),pt(FU,285,0)];hood=[pt(FU,285,-2),pt(FU,303,-2),pt(FU,303,34),pt(FU,292,40),pt(FU,285,30)]
prism([(-8,-3),(258,-3),pt(FL,120,-3),pt(FU,285,-3),pt(FU,300,-40),pt(FL,170,-60),(430,-70),(-8,-70)],-406,406,CB,P);prism(hood,-416,416,CB,P,2)
for q in(-1,1):
  pr=[(-60,-4),(-8,10),(200,12),pt(FL,20,14),pt(FL,120,18),pt(FU,60,20),pt(FU,296,30),pt(FU,310,-10),pt(FU,300,-60),(430,-85),(-10,-85),(-62,-30)]
  prism(pr,q*408,q*438,CB,P,4);e=pr[1:7]
  for a,b in zip(e,e[1:]): rod((q*409,*a),(q*409,*b),1.7,SIL,P,8)
n=28;vs=[]
prf=[(-6,2),(-40,3),(-66,-8),(-74,-26),(-52,-58),(-6,-60)]
for i in range(n+1):
  x=-440+880*i/n;c=1-(x/440)**2
  for a,b in prf: vs.append((x,a*(1-.24*c) if a<-10 else a,b))
m_=len(prf);me=bpy.data.meshes.new('arm');me.from_pydata(vs,[],[(i*m_+j,(i+1)*m_+j,(i+1)*m_+j+1,i*m_+j+1) for i in range(n) for j in range(m_-1)]+[tuple(range(m_)),tuple(range(n*m_,n*m_+m_))[::-1]])
bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
for q in me.polygons:q.use_smooth=False
add(me,ARM,par=P)
for i in range(22): sph(1.8,VI,(-390+i*37.1,283,22),FU)
l=bpy.data.lights.new('hood','AREA');l.shape='RECTANGLE';l.size=1.35;l.size_y=.02;l.energy=11;l.color=(.5,.28,1);HL=bpy.data.objects.new('hood',l);mw=FU@M.Translation((0,281,26));z=(mw@V((0,-190,-26))-mw@V((0,0,0))).normalized();HL.matrix_world=M.Translation(mw.to_translation())@z.to_track_quat('-Z','Y').to_matrix().to_4x4();HL.visible_camera=False;sc.collection.objects.link(HL);IT['foh'].append(HL)

import bpy,bmesh,math,random,sys,os
from mathutils import Vector as V,Matrix as M,Euler
import numpy as np
random.seed(4);R=math.radians
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;IT={};cur=[None];BEAMS=[]
def mat(n,c,r=.5,m=0,e=None,es=1,coat=0,noise=0):
  if n in bpy.data.materials: return bpy.data.materials[n]
  k=bpy.data.materials.new(n);k.use_nodes=True;b=k.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;b.inputs['Coat Weight'].default_value=coat
  if e: b.inputs['Emission Color'].default_value=(*e,1);b.inputs['Emission Strength'].default_value=es
  if noise:
    t=k.node_tree;q=t.nodes.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=noise;q.inputs['Detail'].default_value=6;u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=.25;u.inputs['Distance'].default_value=.004;g=t.nodes.new('ShaderNodeTexCoord');t.links.new(g.outputs['Object'],q.inputs['Vector']);t.links.new(q.outputs['Fac'],u.inputs['Height']);t.links.new(u.outputs['Normal'],b.inputs['Normal'])
  return k
def imat(n,path,s):
  k=bpy.data.materials.new(n);k.use_nodes=True;t=k.node_tree;b=t.nodes['Principled BSDF'];i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(os.path.abspath(path));b.inputs['Base Color'].default_value=(.01,.01,.01,1);b.inputs['Roughness'].default_value=.35;b.inputs['Emission Strength'].default_value=s;t.links.new(i.outputs[0],b.inputs['Emission Color']);return k
BLK=mat('blk',(.012,.012,.014),.45,noise=260);PLA=mat('pla',(.02,.02,.023),.35);CHR=mat('chr',(.85,.85,.87),.12,1);ALU=mat('alu',(.55,.56,.58),.32,1);DARKM=mat('dkm',(.09,.09,.1),.35,.8);RUB=mat('rub',(.008,.008,.008),.8)
RED=mat('red',(.38,.008,.022),.22,.35,coat=1);HEAD=mat('head',(.82,.8,.75),.42);BRZ=mat('brz',(.86,.56,.17),.24,1);TWD=mat('twd',(.5,.29,.09),.7,noise=300);GRN=mat('grn',(.035,.09,.075),.6,noise=300);CLO=mat('clo',(.16,.115,.07),.95,noise=700);CLOB=mat('clob',(.035,.033,.035),.95,noise=700);CREAM=mat('cream',(.75,.68,.52),.5);IV=mat('iv',(.9,.88,.83),.25);WOOD=mat('wood',(.17,.065,.03),.4,noise=30)
def pmat(n,path,es=.25,r=.42,epath=None):
  k=bpy.data.materials.new(n);k.use_nodes=True;t=k.node_tree;b=t.nodes['Principled BSDF'];i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(os.path.abspath(path));t.links.new(i.outputs[0],b.inputs['Base Color']);j=i
  if epath: j=t.nodes.new('ShaderNodeTexImage');j.image=bpy.data.images.load(os.path.abspath(epath))
  t.links.new(j.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=es;b.inputs['Roughness'].default_value=r;return k
def E(n,c,s): return mat('e_'+n,(.01,.01,.01),.4,0,c,s)
CY=E('cy',(.12,.6,1),6);GR=E('gr',(.1,1,.3),5);AM=E('am',(1,.5,.08),6);RD=E('rd',(1,.05,.04),5);WH=E('wh',(1,.93,.82),40);BLU=mat('blu',(.02,.3,.85),.4,e=(.02,.35,1),es=.5)
def add(me,m,loc=(0,0,0),rot=None,par=None,sm=True):
  o=bpy.data.objects.new(me.name,me)
  if not me.materials: me.materials.append(m)
  elif me.materials[0]!=m: o.material_slots[0].link='OBJECT';o.material_slots[0].material=m
  sc.collection.objects.link(o);w=M.Translation(V(loc))@(rot if isinstance(rot,M) else (Euler([R(a) for a in rot]).to_matrix().to_4x4() if rot else M()))
  o.matrix_world=(par or M())@w
  if cur[0]: IT.setdefault(cur[0],[]).append(o)
  return o
cache={}
def fin(bm,k,sm):
  me=bpy.data.meshes.new(str(k)[:50]);bm.to_mesh(me);bm.free()
  if sm:
    for p in me.polygons:p.use_smooth=len(p.vertices)<=4 and sm=='c' or sm==1
  cache[k]=me;return me
def box(s,m,loc,rot=None,par=None,bv=.006):
  k=('b',*s,bv,m.name)
  if k not in cache:
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=s,verts=bm.verts)
    if bv: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bv,min(s)*.45),segments=2,affect='EDGES')
    fin(bm,k,0)
  return add(cache[k],m,loc,rot,par)
def cyl(r,h,m,loc,rot=None,par=None,r2=None,n=40,caps=True):
  k=('c',r,h,r2,n,caps,m.name)
  if k not in cache:
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=caps,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h);fin(bm,k,'c')
  return add(cache[k],m,loc,rot,par)
def tor(r,t,m,loc,rot=None,par=None,n=48,q=10):
  k=('t',r,t,m.name)
  if k not in cache:
    vs=[((r+t*math.cos(b))*math.cos(a),(r+t*math.cos(b))*math.sin(a),t*math.sin(b)) for a in[2*math.pi*i/n for i in range(n)] for b in[2*math.pi*j/q for j in range(q)]]
    fs=[(i*q+j,((i+1)%n)*q+j,((i+1)%n)*q+(j+1)%q,i*q+(j+1)%q) for i in range(n) for j in range(q)];me=bpy.data.meshes.new('tor');me.from_pydata(vs,[],fs)
    for p in me.polygons:p.use_smooth=True
    cache[k]=me
  return add(cache[k],m,loc,rot,par)
def lathe(pts,m,loc,rot=None,par=None,n=56):
  vs=[(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),z) for r,z in pts for i in range(n)];fs=[(a*n+i,a*n+(i+1)%n,(a+1)*n+(i+1)%n,(a+1)*n+i) for a in range(len(pts)-1) for i in range(n)]
  me=bpy.data.meshes.new('l');me.from_pydata(vs,[],fs)
  for p in me.polygons:p.use_smooth=True
  return add(me,m,loc,rot,par)
def sph(r,m,loc,par=None):
  k=('s',r,m.name)
  if k not in cache:
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=24,v_segments=16,radius=r);fin(bm,k,1)
  return add(cache[k],m,loc,None,par)
def rod(a,b,r,m,par=None,n=12):
  a,b=V(a),V(b);d=b-a;return cyl(r,round(d.length,3),m,(a+b)/2,d.to_track_quat('Z','Y').to_matrix().to_4x4(),par,n=n)
def tube(pts,r,m):
  c=bpy.data.curves.new('k','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=3;c.resolution_u=16;s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
  for p,q in zip(s.bezier_points,pts): p.co=q;p.handle_left_type=p.handle_right_type='AUTO'
  return add(c,m)
def quad(w,h,m,loc,rot=None,par=None):
  me=bpy.data.meshes.new('q');me.from_pydata([(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[],[(0,1,2,3)]);u=me.uv_layers.new()
  for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)]):u.data[i].uv=c
  return add(me,m,loc,rot,par)
T=lambda x,y,z,rz=0:M.Translation((x,y,z))@M.Rotation(R(rz),4,'Z')
Z=1.0 # podiumhoogte
# ---- zaal en podium
FLO=mat('flo',(.012,.011,.013),.24,noise=9);SKI=mat('ski',(.01,.009,.011),.9);HAL=mat('hal',(.02,.012,.016),.5)
box((40,40,.02),HAL,(0,0,-.01),bv=0)
for i in range(-7,7):
  for j in range(4): box((.996,1.996,.08),FLO,(i+.5,1+j*2,Z-.04),bv=.003)
box((14,.03,.92),SKI,(0,.02,.46),bv=0);box((14,.05,.04),ALU,(0,-.01,Z-.05))
for x in(-3.7,3.7):
  for k in range(3):
    h=.25*(k+1);box((1.1,.3,h-.04),SKI,(x,-.75+k*.3,(h-.04)/2),bv=0);box((1.12,.3,.04),DARKM,(x,-.75+k*.3,h-.02));box((1.12,.012,.02),ALU,(x,-.905+k*.3,h-.012),bv=0)
box((40,.05,14),mat('drape',(.012,.004,.007),.95),(0,8.6,6),bv=0)
for s in(-1,1):
  for i in range(16): cyl(.16,8.5,mat('drape',(.012,.004,.007),.95),(s*(6.75+i*.22),7.9-(i%2)*.09,4.25),n=16)
# ledwand
LED=imat('led','led.png',1.7);LS=imat('leds','leds.png',1.6)
quad(8.96,3.92,LED,(0,7.3,3.75));box((9.1,.12,4.06),PLA,(0,7.38,3.75))
SEAM=mat('seam',(0,0,0),.6)
for i in range(1,16): box((.007,.004,3.92),SEAM,(-4.48+i*.56,7.294,3.75),bv=0)
for j in range(1,7): box((8.96,.004,.007),SEAM,(0,7.294,1.79+j*.56),bv=0)
for s in(-1,1):
  quad(.84,3.92,LS,(s*5.55,6.9,3.75));box((.92,.1,4),PLA,(s*5.55,6.97,3.75));rod((s*5.55,7.1,Z),(s*5.55,7.1,2),.04,ALU)
# truss
def truss(x0,x1,y,z,w=.3):
  for a in(0,w):
    for b in(0,w): rod((x0,y+a,z+b),(x1,y+a,z+b),.024,ALU)
  n=int((x1-x0)/.4)
  for i in range(n):
    a,b=x0+i*(x1-x0)/n,x0+(i+1)*(x1-x0)/n
    if i%2:a,b=b,a
    rod((a,y,z),(b,y,z+w),.011,ALU,n=8);rod((a,y,z),(b,y+w,z),.011,ALU,n=8);rod((a,y+w,z+w),(b,y+w,z),.011,ALU,n=8)
truss(-7,7,6.3,6.25);truss(-6.6,6.6,1.6,6.05)
# movingheads met zichtbare bundels
def beam(p,d,L,r1,r2,c,s):
  k=bpy.data.materials.new('beam');k.use_nodes=True;t=k.node_tree;t.nodes.clear();N=t.nodes.new;o=N('ShaderNodeOutputMaterial');e=N('ShaderNodeEmission');e.inputs['Color'].default_value=(*c,1);tr=N('ShaderNodeBsdfTransparent');ad=N('ShaderNodeAddShader');tc=N('ShaderNodeTexCoord');sx=N('ShaderNodeSeparateXYZ');lw=N('ShaderNodeLayerWeight');lw.inputs['Blend'].default_value=.5
  inv=N('ShaderNodeMath');inv.operation='SUBTRACT';inv.inputs[0].default_value=1;p1=N('ShaderNodeMath');p1.operation='POWER';p1.inputs[1].default_value=2.4;ln=N('ShaderNodeMath');ln.operation='SUBTRACT';ln.inputs[0].default_value=1;p2=N('ShaderNodeMath');p2.operation='POWER';p2.inputs[1].default_value=1.7;mu=N('ShaderNodeMath');mu.operation='MULTIPLY';m2=N('ShaderNodeMath');m2.operation='MULTIPLY';m2.inputs[1].default_value=s
  nz=N('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=.7;nz.inputs['Detail'].default_value=3;mr=N('ShaderNodeMapRange');mr.inputs[1].default_value=.3;mr.inputs[2].default_value=.7;mr.inputs[3].default_value=.45;mr.inputs[4].default_value=1.2;m3=N('ShaderNodeMath');m3.operation='MULTIPLY';ge=N('ShaderNodeNewGeometry')
  l=t.links.new;l(tc.outputs['UV'],sx.inputs[0]);l(lw.outputs['Facing'],inv.inputs[1]);l(inv.outputs[0],p1.inputs[0]);l(sx.outputs['Y'],ln.inputs[1]);l(ln.outputs[0],p2.inputs[0]);l(p1.outputs[0],mu.inputs[0]);l(p2.outputs[0],mu.inputs[1]);l(mu.outputs[0],m2.inputs[0]);l(ge.outputs['Position'],nz.inputs['Vector']);l(nz.outputs['Fac'],mr.inputs[0]);l(m2.outputs[0],m3.inputs[0]);l(mr.outputs[0],m3.inputs[1]);l(m3.outputs[0],e.inputs['Strength']);l(e.outputs[0],ad.inputs[0]);l(tr.outputs[0],ad.inputs[1]);l(ad.outputs[0],o.inputs['Surface'])
  n=48;vs=[];us=[]
  for h in range(9):
    f=h/8
    for i in range(n): a=2*math.pi*i/n;rr=r1+(r2-r1)*f;vs.append((rr*math.cos(a),rr*math.sin(a),L*f))
  fs=[(a*n+i,a*n+(i+1)%n,(a+1)*n+(i+1)%n,(a+1)*n+i) for a in range(8) for i in range(n)];me=bpy.data.meshes.new('bm');me.from_pydata(vs,[],fs);u=me.uv_layers.new()
  for q in me.polygons:
    q.use_smooth=True
    for li in q.loop_indices:u.data[li].uv=(0,(me.loops[li].vertex_index//n)/8)
  o=add(me,k,p,V(d).to_track_quat('Z','Y').to_matrix().to_4x4());o.visible_shadow=False;o.visible_diffuse=False;o.visible_glossy=True;BEAMS.append(o)
def head(p,d,c,up=False,L=7,r2=.55,s=1.1,pw=0):
  p=V(p);d=V(d).normalized();sg=1 if up else -1
  box((.3,.26,.12),PLA,p+V((0,0,-.0)));hc=p+V((0,0,sg*.34))
  for q in(-1,1): box((.04,.12,.34),PLA,p+V((q*.15,0,sg*.2)))
  rt=d.to_track_quat('Z','Y').to_matrix().to_4x4();cyl(.115,.3,PLA,hc,rt);cyl(.1,.012,mat('lens%d'%len(BEAMS),(0,0,0),.2,0,c,32),hc+d*.156,rt);beam(hc+d*.17,d,L,.1,r2,c,s)
  if pw:
    l=bpy.data.lights.new('s','SPOT');l.energy=pw;l.color=c;l.spot_size=R(26);l.spot_blend=.6;l.shadow_soft_size=.1;o=bpy.data.objects.new('s',l);o.matrix_world=M.Translation(hc+d*.2)@d.to_track_quat('-Z','Y').to_matrix().to_4x4();sc.collection.objects.link(o)
WM=(1,.4,.13);MG=(1,.12,.42);TL=(.12,.55,1)
for i,x in enumerate((-6.2,-4.7,-3.1,-1.2,1.2,3.1,4.7,6.2)):
  s=1 if x>0 else -1;head((x,6.2,6.15),(-s*(.2 if i%2 else .5),-1.5,-.62),(WM,MG,TL,WM,WM,TL,MG,WM)[i],L=6.2,r2=.62,s=.8,pw=1100)
for i,x in enumerate((-4.95,-3.9,-2.9,2.9,3.9,4.95)):
  s=1 if x>0 else -1;head((x,6.6,Z+.08),(s*(.75-.2*(i%3 if s<0 else 2-i%3)),-.35,1.5),(MG,WM,TL,TL,WM,MG)[i],True,L=6.5,r2=.5,s=1.0)
# frontlicht
for x in(-5.4,-3.2,-1.1,1.1,3.2,5.4):
  cyl(.12,.36,PLA,(x,1.6,5.8),(62,0,0));cyl(.1,.01,E('fr',(1,.85,.66),9),(x,1.44,5.72),(62,0,0))
def area(p,t,e,c,sz,cam=False):
  l=bpy.data.lights.new('a','AREA');l.energy=e;l.color=c;l.size=sz;o=bpy.data.objects.new('a',l);o.matrix_world=M.Translation(p)@(V(t)-V(p)).to_track_quat('-Z','Y').to_matrix().to_4x4();o.visible_camera=False;o.visible_glossy=cam;sc.collection.objects.link(o)
area((-5,-5,7.5),(-2,3,1.4),1500,(1,.82,.64),1.2);area((5,-5,7.5),(2,3,1.4),1500,(1,.82,.66),1.2);area((0,-4.6,5.2),(0,-3.5,1.8),60,(.8,.88,1),1.0)
area((-5,-3.5,5),(-5.3,1,3.2),700,(1,.7,.6),1.5);area((5,-3.5,5),(5.3,1,3.2),700,(1,.7,.6),1.5)
def item(k): cur[0]=k
# ---- PA
item('pa')
for s in(-1,1):
  x=s*5.32;box((1.05,.7,.1),DARKM,(x,.75,5.62));z=5.45;ang=0;y=.7
  for q in(-.4,.4): rod((x+q,.75,5.65),(x+q,.75,9),.012,ALU)
  for i in range(8):
    ang+=(0,1,1.5,2,2.5,3.5,5,6.5)[i];P=M.Translation((x,y,z))@M.Rotation(R(-0),4,'Z')@M.Rotation(R(ang),4,'X');box((1.02,.46,.285),BLK,(0,0,-.145),par=P,bv=.012);box((.96,.015,.25),mat('gril',(.03,.03,.033),.5,.6,noise=900),(0,-.235,-.145),par=P)
    box((.1,.012,.24),DARKM,(0,-.246,-.145),par=P)
    for q in(-1,1): box((.02,.4,.2),DARKM,(q*.515,0,-.145),par=P)
    n=P@V((0,0,-.295));y,z=n.y,n.z
  for k in range(2):
    for q in(-1,1):
      c=(x+q*.0,.7,.33+k*.66)
    box((1.25,.85,.64),BLK,(x,.7,.33+k*.66),bv=.015);box((1.17,.012,.56),mat('gril',(.03,.03,.033),.5,.6,noise=900),(x,.272,.33+k*.66))
    for q in(-1,1): tor(.21,.012,DARKM,(x+q*.29,.265,.33+k*.66),(90,0,0));cyl(.2,.006,mat('cone',(.016,.016,.018),.6),(x+q*.29,.267,.33+k*.66),(90,0,0))
# ---- drums
item('drums')
D=(0,4.75);RZ=Z+.4
box((2.9,2.3,.4),SKI,(0,4.75,Z+.2),bv=.01);box((2.94,2.34,.03),ALU,(0,4.75,RZ-.02));box((2.8,2.2,.012),mat('rug',(.11,.012,.02),.98,noise=400),(0,4.75,RZ+.004))
def shell(r,h,loc,rot,lug=8,front=False,mt=RED):
  P=M.Translation(loc)@Euler([R(a) for a in rot]).to_matrix().to_4x4();cyl(r,h,mt,(0,0,0),par=P,n=72)
  for q in(-1,1): tor(r+.006,.011,CHR,(0,0,q*(h/2)),par=P,n=72);cyl(r-.006,.004,HEAD,(0,0,q*(h/2+.003)),par=P,n=72)
  for i in range(lug):
    a=2*math.pi*(i+.5)/lug
    for q in(-1,1): box((.022,.022,.05),CHR,((r+.012)*math.cos(a),(r+.012)*math.sin(a),q*h*.27),(0,0,math.degrees(a)),P);rod(((r+.016)*math.cos(a),(r+.016)*math.sin(a),q*h*.27),((r+.016)*math.cos(a),(r+.016)*math.sin(a),q*h*.5),.004,CHR,P,8)
  return P
kz=RZ+.3
P=shell(.28,.42,(0,4.35,kz),(90,0,0),10)
tor(.283,.016,RED,(0,4.35-.225,kz),(90,0,0),n=72);cyl(.055,.004,RUB,(.12,4.129,kz-.12),(90,0,0));tor(.056,.005,CHR,(.12,4.128,kz-.12),(90,0,0))
for q in(-1,1): rod((q*.26,4.25,kz-.05),(q*.42,4.08,RZ+.01),.009,CHR)
shell(.13,.2,(-.21,4.42,kz+.52),(20,-6,0),6);shell(.152,.22,(.2,4.42,kz+.52),(20,6,0),6)
rod((0,4.42,kz+.27),(0,4.42,kz+.5),.012,CHR);rod((-.1,4.42,kz+.47),(.1,4.42,kz+.47),.011,CHR)
shell(.205,.38,(.62,4.75,RZ+.42),(5,4,0),8)
for a in(30,150,270): rod((.62+.215*math.cos(R(a)),4.75+.215*math.sin(R(a)),RZ+.5),(.62+.225*math.cos(R(a)),4.75+.225*math.sin(R(a)),RZ+.02),.008,CHR)
shell(.178,.14,(-.45,4.78,RZ+.62),(6,-4,0),8,mt=CHR);rod((-.45,4.78,RZ+.03),(-.45,4.78,RZ+.53),.013,CHR)
def tri(x,y,h,z0=RZ,r=.27,m=CHR):
  rod((x,y,z0+.1),(x,y,h),.0105,m)
  for a in(20,140,260): rod((x,y,z0+.3),(x+r*math.cos(R(a)),y+r*math.sin(R(a)),z0+.015),.008,m)
def cymb(x,y,z,r,tx,ty,b=None):
  p=[(.012,.035),(.03,.034),(.055,.018),(.07,.008)]+[(.07+(r-.07)*i/8,.008-.02*(i/8)**1.3) for i in range(1,9)];lathe(p,BRZ,(x,y,z),(tx,ty,0),n=72)
  for i in range(3,9): tor(.07+(r-.07)*i/9,.0011,BRZ,(0,0,.0075-.02*(i/9)**1.3),par=M.Translation((x,y,z))@Euler((R(tx),R(ty),0)).to_matrix().to_4x4(),n=72,q=6)
  cyl(.012,.05,RUB,(x,y,z+.04));bx,by=b or(x,y);tri(bx,by,z-.02 if not b else z-.25)
  if b: rod((bx,by,z-.27),(x,y,z),.009,CHR)
cymb(-.88,4.72,RZ+.98,.18,2,0);cymb(-.88,4.72,RZ+1.005,.18,-176,0)
cymb(-.72,4.45,RZ+1.42,.215,20,-10,(-.98,4.62));cymb(.68,4.42,RZ+1.46,.235,20,10,(.95,4.6));cymb(1.12,4.8,RZ+1.12,.26,16,14,(1.3,5.05))
cyl(.17,.08,mat('sit',(.02,.02,.02),.5),(0,5.35,RZ+.52));rod((0,5.35,RZ+.02),(0,5.35,RZ+.5),.02,CHR)
def smic(p,d,par=None):
  d=V(d).normalized();p=V(p);rt=d.to_track_quat('Z','Y').to_matrix().to_4x4();cyl(.016,.1,DARKM,p-d*.05,rt,n=16);cyl(.02,.035,ALU,p,rt,n=16)
smic((.13,4.02,kz-.11),(0,1,0));rod((.13,3.95,kz-.12),(.2,3.8,RZ+.05),.007,PLA);cyl(.09,.02,PLA,(.2,3.8,RZ+.02))
smic((-.2,4.3,kz+.7),(-.05,.5,-1));smic((.22,4.3,kz+.72),(.05,.5,-1));smic((-.4,4.58,RZ+.76),(-.1,.6,-.7));smic((.62,4.52,RZ+.72),(0,.6,-1))
for s in(-1,1): tri(s*1.28,4.2,RZ+1.75,m=PLA);rod((s*1.28,4.2,RZ+1.72),(s*.72,4.55,RZ+1.98),.008,PLA);smic((s*.72,4.55,RZ+1.94),(0,0,-1))
# ---- versterkers
def combo(x,y,w,h,m,rz,cl=CLO,z=Z):
  P=T(x,y,z,rz);box((w,.3,h),m,(0,0,h/2+.03),par=P,bv=.02);box((w-.07,.012,h-.2),cl,(0,-.152,h/2-.045),par=P);box((w-.07,.014,.085),CREAM if m!=GRN else ALU,(0,-.15,h-.03),par=P)
  for i in range(8): cyl(.013,.02,PLA if i%4 else CHR,(-w/2+.09+i*(w-.18)/7,-.166,h-.03),(90,0,0),P,n=20)
  sph(.008,RD,(w/2-.055,-.158,h-.03),P);tor(min(w,h)*.26,.004,mat('spk',(.05,.04,.03),.9),(0,-.158,h/2-.05),(90,0,0),P)
  box((.22,.03,.022),RUB,(0,0,h+.05),par=P,bv=.01)
  for q in(-1,1):
    box((.05,.31,.05),CHR,(q*(w/2-.02),0,h+.012),par=P)
    box((.05,.31,.05),CHR,(q*(w/2-.02),0,.05),par=P)
item('gtr')
combo(-4.1,4.3,.84,.74,TWD,12);combo(-3.25,4.35,.78,.66,GRN,8,CLOB)
def stand(x,y,h,m=DARKM,z=Z): cyl(.13,.018,RUB,(x,y,z+.01));rod((x,y,z+.01),(x,y,h),.009,m)
for x,y,tx,ty in((-3.85,3.92,-3.97,4.05),(-3.02,4.0,-3.1,4.12)): stand(x,y,Z+.32);smic((tx,ty,Z+.32),(-.1,1,0));rod((x,y,Z+.32),(tx,ty-.05,Z+.32),.006,PLA)
# gitaar op standaard
def guitar(x,y,c,rz):
  P=T(x,y,Z+.5,rz)@M.Rotation(R(-12),4,'X')@M.Scale(1.35,4);pts=[]
  for i in range(48):
    a=2*math.pi*i/48;r=.15*(1+.22*math.cos(2*a)+.05*math.sin(3*a)-.03*math.cos(a));pts.append((r*math.cos(a)*1.0,r*math.sin(a)*1.12))
  pts=[(b*.95,a*1.15) for a,b in pts];bm=bmesh.new();f=bm.faces.new([bm.verts.new((a,0,b)) for a,b in pts]);q=bmesh.ops.extrude_face_region(bm,geom=[f]);bmesh.ops.translate(bm,vec=(0,.045,0),verts=[v for v in q['geom'] if isinstance(v,bmesh.types.BMVert)]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('g');bm.to_mesh(me);bm.free();add(me,c,par=P)
  box((.05,.025,.62),WOOD,(0,-.01,.4),par=P);box((.075,.02,.17),WOOD,(0,-.005,.79),par=P);box((.12,.006,.16),CREAM,(0,-.006,.0),par=P)
  for z in(-.04,.05): box((.08,.012,.022),PLA,(0,-.012,z),par=P)
  for i in range(6): sph(.009,CHR,((-.045 if i<3 else .045),0,.74+(i%3)*.045),P)
  for q in(-1,1): rod((x+q*.14,y-.12,Z+.01),(x,y+.05,Z+.4),.009,PLA)
guitar(-4.95,4.35,mat('sun',(.55,.16,.02),.2,.1,coat=1),14)
item('bass')
P=T(-2.35,4.6,Z,4)@M.Scale(1.12,4);box((.66,.4,1.18),BLK,(0,0,.62),par=P,bv=.02);box((.6,.012,1.1),CLOB,(0,-.2,.62),par=P)
for i in range(4):
  for q in(-1,1): tor(.115,.005,DARKM,(q*.145,-.21,.22+i*.265),(90,0,0),P);cyl(.11,.004,mat('cone',(.016,.016,.018),.6),(q*.145,-.207,.22+i*.265),(90,0,0),P)
box((.6,.32,.2),BLK,(0,0,1.33),par=P,bv=.015);box((.55,.012,.14),ALU,(0,-.162,1.33),par=P)
for i in range(8): cyl(.016,.022,PLA,(-.23+i*.058,-.176,1.33),(90,0,0),P,n=20)
sph(.01,GR,(.245,-.172,1.33),P);box((.12,.2,.06),DARKM,(.55,-.1,.03),par=P)
# ---- keys
item('keys')
P=T(3.05,3.3,Z,-10)@M.Scale(1.14,4)
for q in(-1,1):
  for y in(-.13,.13): rod((-.45*q,y,.03),(.45*q,y,.84),.016,PLA,P)
def keyb(z,w,d,m,n,y=0,tilt=0):
  Q=P@M.Translation((0,y,z))@M.Rotation(R(tilt),4,'X');box((w,d,.09),m,(0,0,0),par=Q,bv=.012)
  # toetsen wijzen naar de speler; op het paneel aan de zaalkant zit een lichtlijn
  kw=(w-.1)/n
  for i in range(n): box((kw-.002,.14,.018),IV,(-(w-.1)/2+(i+.5)*kw,d/2-.08,.05),par=Q,bv=.002)
  for i in range(n):
    if i%7 not in(2,6): box((kw*.55,.09,.02),RUB,(-(w-.1)/2+(i+1)*kw,d/2-.105,.064),par=Q,bv=.002)
  for i in range(10): cyl(.011,.016,ALU,(-w/2+.15+i*.05,-d/2+.06,.052),par=Q,n=16)
  box((.16,.05,.004),CY,(.18,-d/2+.06,.047),par=Q);return Q
keyb(.9,1.32,.32,mat('nord',(.42,.012,.02),.35),50,0,-14);keyb(1.17,.95,.26,PLA,35,.02,-20)
for q in(-1,1): rod((q*.42,.08,.86),(q*.42,.08,1.13),.012,PLA,P)
Q=P@M.Translation((.86,.0,1.02));stp=P@M.Translation((.86,.0,0))
rod((0,0,.02),(0,0,1.0),.014,PLA,stp)
for a in(30,150,270): rod((0,0,.25),(.28*math.cos(R(a)),.28*math.sin(R(a)),.01),.01,PLA,stp)
Q=Q@M.Rotation(R(160),4,'Z');box((.34,.24,.014),ALU,(0,0,0),par=Q);LQ=Q@M.Translation((0,.12,.0))@M.Rotation(R(-18),4,'X');box((.34,.01,.22),ALU,(0,0,.115),par=LQ);quad(.32,.2,imat('scr','lap.png',2.2),(0,-.0065,.115),par=LQ)
cyl(.028,.003,E('apl',(1,1,1),1.2),(0,.0065,.12),(90,0,0),LQ)
# ---- racks
def case(P,w,h,d):
  for a in(-1,1): box((.03,d,h),BLK,(a*w/2,0,h/2),par=P);box((w+.04,d,.03),BLK,(0,0,(0 if a<0 else h)),par=P)
  box((w,.02,h),BLK,(0,d/2,h/2),par=P)
  for a in(-1,1):
    for b in(-d/2,d/2):
      box((.028,.028,h+.03),ALU,(a*(w/2+.008),b,h/2),par=P)
    for z in(0,h): box((.028,d,.028),ALU,(a*(w/2+.008),0,z),par=P);sph(.03,ALU,(a*(w/2+.005),-d/2,z),P)
  for z in(0,h): box((w,.028,.028),ALU,(0,-d/2,z),par=P)
  for a in(-1,1):
    for b in(-1,1): cyl(.04,.03,RUB,(a*w*.38,b*d*.36,-.06),(0,90,0),P,n=20)
def xlr(P,x,z,y,m=ALU): cyl(.0125,.006,m,(x,y,z),(90,0,0),P,n=20);cyl(.0095,.007,RUB,(x,y-.001,z),(90,0,0),P,n=20)
item('rf')
P=T(-4.95,2.7,Z+.1,14)@M.Scale(1.4,4);case(P,.52,.78,.42)
for r in range(3):
  z=.64-r*.18;box((.48,.03,.15),mat('rx',(.05,.05,.055),.35,.6),(0,-.18,z),par=P)
  for i in range(4 if r<2 else 2):
    quad(.085,.055,imat(f'rx{r}{i}','rx.png',3.2),(-.17+i*.098,-.197,z+.02),par=P);cyl(.012,.014,ALU,(-.17+i*.098,-.2,z-.045),(90,0,0),P,n=20)
  for i in range(5): sph(.0045,GR if i<4 else AM,(.2,-.196,z-.05+i*.022),P)
for q in(-1,1):
  rod((q*.19,.05,.78),(q*.19,.05,1.12),.008,ALU,P)
  me=bpy.data.meshes.new('ant');a=[(-.16,-.02),(.16,-.13),(.16,.13),(-.16,.02)];me.from_pydata([(x,y,z) for y in(-.006,.006) for x,z in a],[],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]);add(me,PLA,(q*.19,.05,1.2),(0,0,-90*q*.35),P)
item('rack')
P=T(4.75,2.65,Z+.1,-14)@M.Scale(1.42,4);case(P,.52,.82,.42);box((.48,.03,.6),mat('mr',(.035,.036,.042),.4,.5),(0,-.18,.48),par=P)
for r in range(6):
  for i in range(8):
    xlr(P,-.197+i*.047,.72-r*.062,-.197)
    if r<4 and (r*8+i)%5: rod((-.197+i*.047,-.2,.72-r*.062),(-.197+i*.047,-.245,.715-r*.062),.0085,DARKM,P,10)
for r in range(4):
  c=[(-.197+j*.0 + (r*2+1)*.047,-.24,.71-r*.062) for j in(0,)][0]
quad(.13,.1,imat('mrs','rx.png',2.4),(.16,-.197,.28),par=P);box((.26,.006,.012),CY,(-.08,-.197,.33),par=P)
for i in range(6): sph(.005,GR if i%3 else CY,(-.19+i*.03,-.197,.27),P)
box((.48,.03,.12),mat('psu',(.05,.05,.055),.4,.6),(0,-.18,.09),par=P)
for i in range(8): sph(.0045,GR,(-.18+i*.05,-.197,.11),P)
item('dx')
P=T(1.75,2.72,Z+.05,-8)@M.Rotation(R(-16),4,'X')@M.Scale(.0017,4);GRY=mat('gry',(.075,.076,.085),.45)
box((440,120,190),GRY,(0,62,95),par=P,bv=4);quad(438,188,pmat('pdx','dx.png',.12),(0,1.6,95),par=P)
for a in(-1,1):
  for b in(12,178): box((44,132,36),RUB,(a*212,60,b),par=P,bv=9)
for r_ in range(2):
  for i in range(12):
    x=-186+i*33 if i<8 else 100+(i-8)*31;z=122-r_*56;cyl(12.5,3,KD0 if 0 else RUB,(x,0,z),(90,0,0),P,n=28);tor(12,1.3,ALU,(x,-1,z),(90,0,0),P,n=28,q=6);cyl(8,3.6,mat('xin',(.05,.05,.055),.6),(x,-.4,z),(90,0,0),P,n=20)
    if i<8 and r_*8+i<10: rod((x,-2,z),(x,-34,z-3),8,DARKM,P,12);rod((x,-34,z-3),(x,-50,z-30),3.4,RUB,P,8)
sph(3,GR,(80,-1,150),P)
tor(1,1,RUB,(0,62,-500),par=P) if 0 else None
rod((-60,62,196),(60,62,196),6,RUB,P);[rod((q*60,62,186),(q*60,62,197),6,RUB,P) for q in(-1,1)]
# ---- ME
item('me')
KEY=mat('key',(.75,.77,.82),.5,e=(.8,.86,1),es=.3);KEYO=mat('keyo',(.8,.5,.2),.5,e=(1,.45,.08),es=2.4);MEB=mat('meb',(.016,.016,.018),.5,noise=300);PT={1:pmat('pme1','me1.png',.35),5:pmat('pme5','me5.png',.35)};DP={1:imat('dme1','me1d.png',2.4),5:imat('dme5','me5d.png',2.4)}
def me1(x,y,rz,ty,h=1.02):
  cyl(.14,.02,RUB,(x,y,Z+.01));rod((x,y,Z+.01),(x,y,Z+h),.011,DARKM);P=T(x,y,Z+h+.03,rz)@M.Rotation(R(50),4,'X')@M.Scale(.0023,4)
  o=[(-115,80),(115,80),(100,-76),(-100,-76)];vs=[(a,b,c) for c in(0,-16) for a,b in o];me=bpy.data.meshes.new('me');me.from_pydata(vs,[],[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,4+(i+1)%4,4+i) for i in range(4)]);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bmesh.ops.bevel(bm,geom=bm.edges[:],offset=6,segments=3,affect='EDGES');bm.to_mesh(me);bm.free();add(me,MEB,par=P)
  box((168,116,36),MEB,(0,4,-32),par=P,bv=4);quad(188,140,PT[ty],(0,5,.5),(-90,0,0),P)
  K=lambda x,y,m=KEY:box((14,8.5,5),m,(x,y,2),par=P,bv=1.6);kx,y1,y2=(-68.5,-8,-40) if ty==1 else (-68,-10,-43)
  for i in range(8): K(kx+i*19.5,y1,KEYO if i==(1 if ty==1 else -1) else KEY);K(kx+i*19.5,y2)
  if ty==1:
    for q in(-59,-20,0,19): K(q,15.5)
    cyl(5.2,5,KEY,(-59,39,2),par=P,n=24);K(58,39);quad(63,32,DP[1],(0,46,1.2),(-90,0,0),P);kn=((-59,57,7.5),(58,57,7.5),(58,14.5,11))
  else:
    for q in(-59,-10,9.5): K(q,13)
    cyl(5.2,5,KEY,(-59,37,2),par=P,n=24);K(58.5,37);quad(82,27,DP[5],(0,43.5,1.2),(-90,0,0),P);kn=((58,57,7.5),(58,13.5,11))
  for a,b,c in kn: cyl(c,15,RUB,(a,b,7.5),par=P,r2=c*.88,n=28);cyl(c*.8,.8,mat('kt',(.16,.16,.17),.4),(a,b,15.2),par=P,n=24);box((1.4,c*.8,.8),IV,(a,b+c*.4,15.7),par=P,bv=0)
  tor(12.6,.6,IV,(58,kn[-1][1],.8),par=P,n=32,q=6)
for a in((-3.55,2.55,6,1),(-2.15,2.75,4,5),(-1.62,1.35,0,1),(1.0,1.5,0,5),(2.0,1.55,-5,1)): me1(*a)
item('meu')
P=T(3.62,1.35,Z+.03,-8)@M.Rotation(R(-4),4,'X')@M.Scale(.00165,4)
box((436,190,86),MEB,(0,97,45),par=P,bv=2);quad(435,84,pmat('pmeu','meu.png',.5),(0,.6,45),par=P)
for q in(-1,1): box((24,5,88),mat('ear',(.03,.03,.034),.4,.4),(q*229,0,45),par=P,bv=1.5);[cyl(3.4,2,IV,(q*231,-2.6,z),(90,0,0),P,n=16) for z in(16,74)]
for i in range(11):
  x=-196+i*27.1 if i<10 else 172;cyl(10.5,3,ALU,(x,-1,36),(90,0,0),P,n=28);cyl(8.6,3.4,KD if 0 else RUB,(x,-1.2,36),(90,0,0),P,n=28);box((9,2,8),mat('rj',(.09,.09,.1),.5),(x,-2.6,35),par=P,bv=0);sph(1.9,GR if i<8 or i==10 else AM,(x+9,-2,18),P)
box((13,2,11),ALU,(92,-1,30),par=P,bv=1);sph(2.2,BLU,(205,-2,18),P)
item('vox')
def hand(x,y,s=1):
  stand(x,y,Z+1.36,CHR);cyl(.017,.12,PLA,(x,y,Z+.95),n=16);B=V((x,y,Z+1.36));d=V((s*.1,.45,.3)).normalized();e=B+d*.1;rod(B-d*.05,e,.011,PLA);p=e+d*.02+V((0,0,.02));rt=(-V((0,-.5,-.12))).normalized();rt=V((0,-.9,-.5)).normalized();rt=V((s*.12,.55,.62)).normalized();q=rt.to_track_quat('Z','Y').to_matrix().to_4x4()
  P=M.Translation(p)@q@M.Scale(1.75,4);cyl(.018,.2,PLA,(0,0,0),par=P,r2=.024,n=28);cyl(.0265,.012,ALU,(0,0,.105),par=P,n=28);k=mat('gri',(.62,.62,.65),.38,1,noise=1500);sph(.029,k,(0,0,.137),P);cyl(.029,.02,k,(0,0,.123),par=P,n=28);cyl(.006,.05,RUB,(0,0,-.12),par=P,n=12);box((.018,.006,.03),CY,(0,-.021,-.02),par=P,bv=.001)
for a in((-2.75,1.15,1),(-.62,.95,1),(.35,.95,-1),(1.5,.9,-1)): hand(*a)
# ---- kabels
item('kabel')
c=lambda *p:[(x,y,z) for x,y,z in p]
tube(c((4.6,2.3,Z+.3),(4.45,2.0,Z+.03),(4.1,.9,Z+.014),(3.2,.15,Z+.014),(3.05,-.07,Z-.12),(3.03,-.09,.5),(3.0,-.13,.16),(2.88,-.3,.045),(2.5,-.75,.04),(1.95,-1.3,.04),(1.3,-1.9,.04),(.6,-2.6,.04)),.016,BLU)
tube(c((1.95,2.55,Z+.1),(2.2,2.2,Z+.014),(3.0,2.15,Z+.014),(3.9,2.35,Z+.014),(4.45,2.35,Z+.2)),.014,BLU)
tube(c((4.65,2.3,Z+.25),(4.35,1.75,Z+.014),(4.05,1.3,Z+.014),(3.9,1.15,Z+.1)),.011,BLU)
# ---- FOH
DESK=next((v[5:] for v in sys.argv if v.startswith('desk=')),'dl');exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'foh_dl.py')).read() if DESK=='dl' else open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'foh_sq.py')).read())
# riser, koptelefoon, lamp
box((1.3,.6,1.1),BLK,(0,-3.4,.9),bv=.03)

cur[0]=None
bpy.context.view_layer.update()
q=M.Translation((0,4.75,Z))@M.Scale(1.42,4)@M.Translation((0,-4.75,-Z))
for o in IT['drums']:o.matrix_world=q@o.matrix_world
# ---- camera
cam=bpy.data.cameras.new('c');cam.lens=23;co=bpy.data.objects.new('c',cam);p=V((0,-6.8,3.2));co.matrix_world=M.Translation(p)@(V((0,3,3.2))-p).to_track_quat('-Z','Y').to_matrix().to_4x4();cam.shift_y=-.086;sc.collection.objects.link(co);sc.camera=co
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.05,.018,.03,1);w.node_tree.nodes['Background'].inputs[1].default_value=.22
FRONT=('dx','me','meu','vox','kabel')
def hide(ks,h):
  for k in ks:
    for o in IT[k]: o.hide_render=h
a=dict(x.split('=') for x in sys.argv[1:]);W=int(a.get('w',800));sc.render.engine='CYCLES';c=sc.cycles;c.device='CPU';sc.render.resolution_x=W;sc.render.resolution_y=round(W*.56);c.max_bounces=5;c.transparent_max_bounces=40;c.diffuse_bounces=2;c.glossy_bounces=3;c.sample_clamp_indirect=4;c.caustics_reflective=False;c.caustics_refractive=False
sc.render.image_settings.file_format='PNG'
def go(n): sc.render.filepath=os.path.abspath(n);bpy.ops.render.render(write_still=True);print('KLAAR',n,flush=True)
mode=a['mode']
if 'eye' in a:
  e_,t_=(V(tuple(map(float,a[k].split(',')))) for k in('eye','at'));cam.lens=float(a['lens']);cam.shift_y=0;co.matrix_world=M.Translation(e_)@(t_-e_).to_track_quat('-Z','Y').to_matrix().to_4x4();sc.render.resolution_y=round(W*.62)
if 'crop' in a:
  x0,x1,y0,y1=map(float,a['crop'].split(','));rr=sc.render;rr.use_border=rr.use_crop_to_border=True;rr.border_min_x,rr.border_max_x,rr.border_min_y,rr.border_max_y=x0,x1,1-y1,1-y0
sc.render.use_persistent_data=False
if mode in'full back empty'.split():
  if mode!='full': hide(FRONT,True)
  if mode=='empty': hide([k for k in IT if k not in FRONT],True)
  c.samples=int(a.get('s',32));c.use_adaptive_sampling=True;c.adaptive_threshold=.02;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=float(a.get('ex',.55));go(a.get('o',mode+'.png'))
else:
  # maskers: per rendergang drie onderdelen als R, G en B
  sc.view_settings.view_transform='Raw';c.samples=24;c.use_denoising=False;c.use_adaptive_sampling=False;c.max_bounces=0;w.node_tree.nodes['Background'].inputs[1].default_value=0
  for o in list(sc.objects):
    if o.type=='LIGHT' or o in BEAMS: o.hide_render=True
  def fl(n,c):
    k=bpy.data.materials.new(n);k.use_nodes=True;t=k.node_tree;t.nodes.clear();e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(*c,1);u=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(e.outputs[0],u.inputs[0]);return k
  K=[fl('k0',(0,0,0)),fl('k1',(1,0,0)),fl('k2',(0,1,0)),fl('k3',(0,0,1))]
  def paint(o,m):
    if o.type in('MESH','CURVE') and o.material_slots: o.material_slots[0].link='OBJECT';o.material_slots[0].material=m
  own={o.name:k for k,l in IT.items() for o in l}
  for tag,ks in(('b',[k for k in IT if k not in FRONT]),('f',list(FRONT))):
    hide(FRONT,tag=='b')
    for g in range(0,len(ks),3):
      s=ks[g:g+3]
      for o in sc.objects: paint(o,K[1+s.index(own[o.name])] if own.get(o.name) in s else K[0])
      go('m_'+'_'.join(s)+'.png')

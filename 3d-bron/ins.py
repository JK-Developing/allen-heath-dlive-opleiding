import json,sys
pos=json.load(open('pos.json'))
D=dict(pa=([[0,0,118,212],[882,0,118,212],[0,340,122,56],[878,340,122,56]],[60,228,'PA']),drums=([[385,120,225,165]],[500,318,'Drums']),gtr=([[205,224,133,102]],[252,338,'Gitaren']),bass=([[343,226,49,92]],[366,212,'Bas']),keys=([[644,241,130,98]],[712,227,'Keys en laptop']),rf=([[130,208,70,140]],[160,364,'Shure-rack']),rack=([[788,253,70,94]],[824,238,'MixRack']),foh=([[335,342,330,216]],[500,546,'Mengtafel op FOH']),kabel=None,dx=([[588,310,60,36]],[617,303,'DX168']),meu=([[742,344,84,32]],[784,386,'ME-U']),me=([[236,260,42,30],[337,260,37,30],[366,273,44,30],[556,271,43,30],[631,270,44,30]],[306,364,'ME-kastjes']),vox=([[266,232,30,32],[434,233,30,50],[514,233,30,50],[608,233,30,50]],[274,219,'Zangmicrofoons']))
rows=[]
for k in D:
  e=f"\n  {{ k: '{k}', img: {json.dumps(pos[k]['img'])}"
  if D[k]: e+=f", hit: {json.dumps(D[k][0])}, lb: {json.dumps(D[k][1],ensure_ascii=False)}".replace('"',"'")
  rows.append(e+' }')
import os;p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','podium.js');s=open(p).read();a=s.index('const PODIUM = [')+16;b=s.index('];',a);open(p,'w').write(s[:a]+','.join(rows)+'\n'+s[b:])

const E=require('./engine.js'),A=require('assert');
for(const m of['band','dante'])A.deepEqual(E.problems(E.world(m),E.desk(m)),[],m);
for(const f of E.FAULTS){const w=E.world(),d=E.desk();f.set(w,d);const p=E.problems(w,d);A(p.length,f.id);console.log(f.id,'→',p.join(' | '))}
for(const [n,c] of Object.entries(E.PRESETS)){for(const pa of Object.keys(E.PA)){const T=E.tasks({...c,pa});let prev=1e9,o=[];
 for(let h=0;h<=10;h++){const r=E.plan(T,c.tech,h,E.SPEED[c.lvl]);if(!r){o.push('-');continue}A(r.end<=prev+1e-6);prev=r.end;o.push(Math.round(r.end));
  // capaciteit en afhankelijkheden
  for(const x of r.rows){let u=0,ut=0;for(const y of r.rows)if(y.s<=x.s+1e-6&&y.e>x.s+1e-6){u+=y.p;ut+=y.uT}A(u<=c.tech+h&&ut<=c.tech);for(const q of T.find(t=>t.id===x.id).dep)A(r.rows.find(y=>y.id===q).e<=x.s+1e-6)}}
 console.log(n,pa,'kisten',E.cases({...c,pa}),o.join(' '));}
 const T=E.tasks(c),b=E.plan(T,c.tech,c.help,E.SPEED[c.lvl]);const lim=(parseInt(c.deur)-parseInt(c.start))*60;console.log('risk',E.risk(T,c.tech,b,E.SPEED[c.lvl],0,lim),lim,[...E.critical(b.rows,T)].join('<'),'afbouw',E.plan(E.strike(c),c.tech,c.help,E.SPEED[c.lvl]).end|0)}
console.log(E.weak('band').map(x=>[x.name,x.ch,x.me]),E.weak('dante').map(x=>[x.name,x.ch]));
console.log(E.wish(E.world(),E.desk(),E.meMix(),0));
{const w=E.world();w.conn[5]='M4';A(E.meLink(w,5).includes('Link Out'));w.psu[5]=true;A.equal(E.meLink(w,5),'');w.conn[4]=null;A(E.meLink(w,5).includes('Leadzang'));A(E.meLoops(w,4,5));
const v=E.world();v.hub=false;v.psu[0]=true;A(E.meLink(v,0).startsWith('Geen audio'));}
for(const l in E.LOC){const w=E.world();w.rf=E.rfNew(l);A.deepEqual(E.problems(w,E.desk()),[],l);A(w.rf.iem.length===4&&w.rf.mic.length===5)}
A.equal(E.ART.length,8);

// dLive of SQ7+: zelfde klus, nooit langzamer met de lichtere tafel, eigen tijd per systeem apart
for(const [n,c] of Object.entries(E.PRESETS)){const f=s=>E.plan(E.tasks({...c,sys:s}),c.tech,c.help,1).end,a=f('dl'),b=f('sq');A(b<=a+1e-6,n);console.log(n,'dLive',Math.round(a),'SQ7+',Math.round(b))}
{const c={...E.PRESETS.verhuur,sys:'sq'},w=(q,o)=>E.tasks(q,o).find(t=>t.id==='foh').work;A.equal(w(c,{foh:99}),22);A.equal(w(c,{'sq-foh':50}),50);A.equal(w({...c,sys:'dl'},{'sq-foh':50}),30)}
{const L=E.weak('band','sq'),q=n=>L.find(x=>x.name.startsWith(n));A.equal(q('SQ7+').ch,24);A.equal(q('GX4816').ch,21);A(!q('MixRack'))}

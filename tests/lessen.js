// Speelt alle lessen in een echte browser: node tests/lessen.js c35|cti|sq (vereist playwright)
const MD=process.argv[2]||'c35',PT=8160+['c35','cti','sq'].indexOf(MD);const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),D=require('path').join(__dirname,'..'),O=require('os').tmpdir();
http.createServer((q,r)=>{const u=q.url.split('?')[0],f=D+(u=='/'?'/index.html':u);try{const b=fs.readFileSync(f);r.setHeader('content-type',f.endsWith('css')?'text/css':f.endsWith('js')?'text/javascript':'text/html');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(PT);
(async()=>{const b=await chromium.launch();
const open=async(w,cs='light')=>{const p=await b.newPage({viewport:{width:w,height:900},colorScheme:cs});p.setDefaultTimeout(2500);p.setDefaultNavigationTimeout(20000);p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:'+PT+'/#dlive');await p.waitForFunction(()=>!document.getElementById('play').disabled,null,{timeout:20000});if(MD!='c35')await p.click('[data-mod='+MD+']');await p.waitForTimeout(150);return p};
// speelt een les door uitsluitend het gele kader te volgen
const T={'preamp3':['k',26],'eq5':['kf',110],'eq7':['dot'],'comp5':['k',3.5],'comp7':['k',-22],'gate4':['k',-30],'sends3':['f',80],'sends4':['f',55],'dca1':['f',69],'galm3':['f',70],'galm6':['f',55]};
const run=async(p,from,to)=>{for(let i=from;i<to;i++){await p.evaluate(i=>{const s=document.querySelector('[data-stop]');s&&s.click()},0);await p.click(`#dl-les [data-les="${i}"]`);
 const ids=await p.evaluate(()=>DLive.LES.map(l=>[l.id,l.steps.length]));const [id,n]=ids[i];let g=0,ok=false;
 while(g++<n*3+4){const st=await p.evaluate(()=>DLive.state.step);if(st>=n){ok=true;break}
  const a=T[id+st],h=await p.$$('.hint');if(!h.length){console.log(id,st,'GEEN KADER');break}
  if(!a){for(const x of h){if(id=='scene'&&st==4||h.length>1||1)await x.click().catch(()=>{});if(h.length>1&&id!=='x'){const s2=await p.$$('.hint');}if(await p.evaluate(()=>DLive.state.step)!==st)break;if(h.length>1){const again=await p.$$('.hint');await again[1]?.click().catch(()=>{});break}}}
  else if(a[0]=='f')await h[0].evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},a[1]);
  else if(a[0]=='dot'){const bx=await h[0].boundingBox();const x=bx.x+bx.width/2,y=bx.y+bx.height/2;await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y+15,{steps:3});await p.mouse.up()}
  else{await h[0].focus();const up=async k=>{for(let j=0;j<70;j++){if(await p.evaluate(()=>DLive.state.step)!==st)return;await p.keyboard.press(k)}};const dn=id=='comp'&&st==7;await up(dn?'ArrowDown':'ArrowUp')}
  await p.waitForTimeout(60)}
 console.log(MD,id,ok?'ok':'FOUT bij stap '+await p.evaluate(()=>DLive.state.step))}};
const jobs=[[0,6],[6,12]].map(async([a,z],j)=>{const p=await open(1200);await run(p,a,z);if(j==0){await p.screenshot({path:O+'/dl1.png'})}
 if(j==1){await p.evaluate(()=>document.querySelector('[data-stop]').click());await p.click('[data-exam]');await p.waitForTimeout(600);console.log('proef',await p.$$eval('.goals li',l=>l.map(x=>x.lastChild.textContent)));await p.reload();await p.waitForTimeout(500);console.log('na herladen',await p.textContent('#dl-les h2'))}await p.close()});
jobs.push((async()=>{const p=await open(1200);const bad=[];const n=await p.$$eval('#dl button',l=>l.length);for(let i=0;i<n;i++){const t=await p.$$eval('#dl button',(l,i)=>{const b=l[i];if(!b||b.disabled)return null;const h=document.querySelector('#dl').innerHTML;b.click();return h===document.querySelector('#dl').innerHTML?b.textContent:''},i);if(t)bad.push(t)}console.log(MD,'toetsen',n,'zonder reactie',bad);await p.close()})());
jobs.push((async()=>{const p=await open(390,'dark');console.log(MD,'overflow390',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await p.click('#dl-les [data-les="6"]');await p.waitForTimeout(700);await p.screenshot({path:O+'/dm'+MD+'.png'});await p.close()})());
await Promise.all(jobs);await b.close();process.exit()})()

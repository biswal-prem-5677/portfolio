import {PROJECTS,SKILLS} from './data.js';
import {CASES} from './cases.js';
import {world} from './three.js';
import {ask} from './ask.js';
import {lab} from './lab.js';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(t,a={},...c)=>{const n=document.createElement(t);for(const k in a)k==='class'?n.className=a[k]:k.startsWith('on')?n[k]=a[k]:n.setAttribute(k,a[k]);n.append(...c);return n};
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2600)};

const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W=null,leaked=false,current='graphrag';
const WORK=PROJECTS.filter(p=>p.id!=='graphrag');

/* projects: scroll position picks the project */
const list=$('#plist'),work=$('#work');let shown='';
function select(id){current=id;shown=id;const p=PROJECTS.find(x=>x.id===id);
 $$('button',list).forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===id));
 $('#pname').textContent=p.name;$('#pstatus').textContent=p.status;$('#pfield').textContent=p.field;$('#pproblem').textContent=p.problem;$('#pbuild').textContent=p.build;
 $('#pproof').replaceChildren(...p.proof.slice(0,2).map(([v,l])=>el('div',{},el('dt',{},v),el('dd',{},l))));
 const a=$('#prepo');a.hidden=!p.repo;if(p.repo)a.href=p.repo;
 const c=$('#work .col');c.classList.remove('in');void c.offsetWidth;c.classList.add('in');}
work.style.setProperty('--n',WORK.length);
list.append(...WORK.map((p,i)=>el('button',{type:'button','data-id':p.id,'aria-label':p.name,onclick:()=>scrollTo({top:work.offsetTop+(i+.5)/WORK.length*(work.offsetHeight-innerHeight)})},el('span',{},p.name))));
select(WORK[0].id);
$('#pcase').onclick=()=>openCase(shown);
$$('[data-case]').forEach(b=>b.onclick=()=>openCase(b.dataset.case));

/* toolkit */
const SK=$('#skillgrid');
$$('.line li,#form,#used').forEach(n=>n.classList.add('glow'));
function show(s,btn){const hits=PROJECTS.filter(p=>p.stack.includes(s));$$('button',SK).forEach(b=>b.setAttribute('aria-pressed',b===btn));
 $('#used').replaceChildren(el('b',{},s+': '),hits.length?el('span',{},'used in '):el('span',{},'part of my toolkit, not tied to a project here.'),...hits.map(p=>el('button',{type:'button',onclick:()=>openCase(p.id)},p.name)))}
for(const[g,a]of Object.entries(SKILLS))SK.append(el('div',{class:'sg'},el('h3',{},g),el('div',{},...a.map(s=>el('button',{type:'button',onclick:e=>show(s,e.currentTarget)},s)))));
show('Neo4j',$$('button',SK).find(b=>b.textContent==='Neo4j'));

/* the leak */
const verdict=()=>$('#verdict').textContent=leaked?'Leak removed: none of 29 models beat guessing the majority class (60.89%).':'With the leak in place: about 99% accuracy.';
$('#leak').onclick=e=>{leaked=!leaked;e.currentTarget.setAttribute('aria-pressed',leaked);e.currentTarget.textContent=leaked?'Put the leak back':'Remove the leak';verdict();frame()};verdict();

/* words light up as you read */
const words=$('#words');words.replaceChildren(...words.textContent.split(' ').flatMap(w=>[el('span',{},w),' ']));
const spans=$$('span',words);

/* headlines open up from condensed to wide as they arrive */
const stretches=$$('.stretch');
function fit(){$$('.fit').forEach(s=>{s.style.fontSize='100px';s.style.fontSize=100*s.parentElement.clientWidth/s.scrollWidth*.995+'px';const max=innerHeight*.2;if(parseFloat(s.style.fontSize)>max)s.style.fontSize=max+'px'})}

/* one loop reads the scroll and tells the light where to go */
const scenes=$$('[data-scene]');
const progress=s=>Math.max(0,Math.min(.999,(scrollY-s.offsetTop)/Math.max(1,s.offsetHeight-innerHeight)));
function frame(){
 const mid=scrollY+innerHeight*.55,phone=innerWidth<900;
 let sec=scenes[0];for(const s of scenes)if(s.offsetTop<=mid)sec=s;
 $('#bar').style.transform=`scaleX(${scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)})`;
 $$('nav a').forEach(a=>a.toggleAttribute('aria-current',a.hash==='#'+sec.id));
 document.body.dataset.at=sec.id||sec.className;
 let name=sec.dataset.scene,v;const side=phone?{x:0,y:.42,s:.54}:{x:.44,y:-.02,s:.86};
 if(name==='face'){v={x:0,y:0,s:1}}
 else if(sec.classList.contains('say'))v={x:0,y:0,s:phone?.8:1.5,spin:.08};
 else if(sec.id==='flagship'){const p=progress(sec),h=Math.min(2,Math.floor(p*3));v={x:phone?0:.42,y:phone?.48:side.y,s:(phone?.42:.68)*(1+h*.04),spin:.04};W?.hop(h+1);$$('#hops li').forEach((li,i)=>li.classList.toggle('on',i<=h))}
 else if(name==='work'){const i=Math.floor(progress(sec)*WORK.length);if(WORK[i].id!==shown&&scrollY>=sec.offsetTop-innerHeight*.45)select(WORK[i].id);name='model:'+current;v={...side,s:side.s*.95,spin:.18}}
 else if(name==='leak'){name=leaked?'leak:fixed':'leak';v=phone?{x:0,y:.4,s:.34}:{x:.42,y:-.02,s:.66}}
 else if(name==='orbit'){name='noise';v={x:0,y:0,s:1,spin:.03}}
 else v=phone?{x:0,y:.55,s:.33}:{x:0,y:.56,s:.78};
 if(sec.id!=='flagship')W?.hop(0);
 W?.to(name,v);W?.fade(sec.id==='flagship'||sec.id==='work'||sec.id==='research'?1:0);
 const r=words.getBoundingClientRect(),lit=(innerHeight*.85-r.top)/(r.height+innerHeight*.3)*spans.length;spans.forEach((s,i)=>s.classList.toggle('on',reduce||i<lit));
 stretches.forEach(h=>{const b=h.getBoundingClientRect(),k=reduce?1:Math.max(0,Math.min(1,(innerHeight-b.top)/(innerHeight*.55)));h.style.fontStretch=(62+k*48)+'%'});
}
let tick=false;addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(()=>{tick=false;frame()})}},{passive:true});
addEventListener('resize',()=>{fit();frame()});

/* cursor and magnetic buttons, mouse only */
if(matchMedia('(pointer:fine)').matches&&!reduce){const c=$('#cur');let x=-99,y=-99,cx=-99,cy=-99;c.style.transform='translate(-99px,-99px)';document.body.classList.add('fine');addEventListener('pointermove',()=>c.style.opacity=1,{once:true});
 addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;c.classList.toggle('big',!!e.target.closest('a,button,select,input,textarea'))});
 (function f(){cx+=(x-cx)*.2;cy+=(y-cy)*.2;c.style.transform=`translate(${cx}px,${cy}px)`;requestAnimationFrame(f)})();
 $$('.pill').forEach(b=>{b.onpointermove=e=>{const r=b.getBoundingClientRect();b.style.translate=`${(e.clientX-r.left-r.width/2)*.18}px ${(e.clientY-r.top-r.height/2)*.3}px`};b.onpointerleave=()=>b.style.translate=''})}

function start(){W=world($('#gl'));if(!W)document.body.classList.add('nogl');fit();frame();document.body.classList.add('ready')}
document.fonts.load("850 100px 'Anybody Variable'").then(start,start);
/* contact: address is assembled only on click */
const addr=()=>['priyabratabiswal567','gmail.com'].join('@');
$$('[data-mail]').forEach(b=>b.onclick=()=>{location.href='mailto:'+addr()+'?subject='+encodeURIComponent('Opportunity for Priyabrata')});
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(addr());toast('Email address copied')}catch(e){prompt('Copy the address:',addr())}};
addEventListener('beforeprint',()=>$('#rmail').textContent=addr());addEventListener('afterprint',()=>$('#rmail').textContent='');
$$('[data-resume]').forEach(b=>b.onclick=()=>{const bytes=Uint8Array.from(atob(window.RESUME),c=>c.charCodeAt(0));const u=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));const a=el('a',{href:u,download:'Priyabrata_Biswal_Resume.pdf'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Résumé downloaded')});

/* case studies, linkable as #case/<id> */
const dlg=$('#case');let opened=false;
function fill(id){const p=PROJECTS.find(x=>x.id===id),c=CASES[id];
 $('#cmeta').replaceChildren(el('span',{},p.status),el('span',{},p.field));$('#ctitle').textContent=p.name;$('#cproblem').textContent=p.problem;$('#cbuild').textContent=p.build;
 const li=a=>a.map(s=>el('li',{},s));$('#cflow').replaceChildren(...li(c.flow));$('#cresults').replaceChildren(...li(c.results));$('#climits').replaceChildren(...li(c.limits));
 $('#cextra').textContent=c.extra||'';
 $('#clinks').replaceChildren(...[c.demo&&el('a',{class:'btn solid',href:c.demo,target:'_blank',rel:'noopener'},'Try the live demo'),p.repo&&el('a',{class:'btn',href:p.repo,target:'_blank',rel:'noopener'},'Code on GitHub')].filter(Boolean));
 dlg.dataset.id=id;}
function route(){const m=location.hash.match(/^#case\/(\w+)/);
 if(m&&CASES[m[1]]){fill(m[1]);if(!dlg.open)dlg.showModal();dlg.scrollTop=0;document.documentElement.style.overflow='hidden'}
 else{if(dlg.open)dlg.close();document.documentElement.style.overflow=''}}
function closeCase(){if(opened){opened=false;history.back()}else{history.replaceState(null,'',location.pathname);route()}}
function openCase(id){opened=true;location.hash='case/'+id}
$('#cclose').onclick=closeCase;dlg.addEventListener('cancel',e=>{e.preventDefault();closeCase()});dlg.onclick=e=>{if(e.target===dlg)closeCase()};
const step=d=>{const i=PROJECTS.findIndex(p=>p.id===dlg.dataset.id);history.replaceState(null,'','#case/'+PROJECTS[(i+d+PROJECTS.length)%PROJECTS.length].id);route()};
$('#cprev').onclick=()=>step(-1);$('#cnext').onclick=()=>step(1);
addEventListener('hashchange',route);route();

/* ask my work: quote the evidence, or refuse */
const ans=$('#answer'),qin=$('#q');
function respond(q){if(!q.trim()){qin.focus();return}const r=ask(q);
 const trace=el('p',{class:'trace'},'Searched '+r.searched+' passages for ',...(r.terms.length?r.terms.map(t=>el('span',{class:t.found?'':'miss'},t.t)):[el('span',{class:'miss'},'no key words')]));
 const max=r.hits[0]?.score||1;
 ans.replaceChildren(trace,...(r.ok&&r.missing.length?[el('p',{class:'trace'},'Nothing here mentions “'+r.missing.join('”, “')+'”. This is the closest evidence.')]:[]),...(r.ok?r.hits.map(h=>el('figure',{class:'hit'},el('blockquote',{},h.text),el('figcaption',{},h.go[0]==='#'?el('a',{href:h.go},h.source):el('button',{type:'button',onclick:()=>openCase(h.go.slice(5))},h.source),el('i',{style:`--s:${h.score/max}`,title:'match '+h.score.toFixed(1)})))):[el('div',{class:'refuse'},el('b',{},'No evidence for that here.'),el('p',{},'I would rather say so than guess. Try a project, a tool, or my studies, or send me the question.'),el('a',{class:'btn sm',href:'#contact'},'Send me the question'))]))}
$('#askform').onsubmit=e=>{e.preventDefault();respond(qin.value)};
$('#suggest').append(...['What did you measure on GraphRAG?','Have you used Neo4j?','What can’t VisionX do yet?','Are you open to internships?','What is your favourite pizza?'].map(q=>el('button',{type:'button',onclick:()=>{qin.value=q;respond(q)}},q)));
lab(openCase);
/* cards light up where the pointer is */
addEventListener('pointermove',e=>{const c=e.target.closest?.('.glow');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')},{passive:true});

/* contact form: sends through FormSubmit, and always leaves another way through */
const form=$('#form'),st=$('#fstatus'),fb=$('#fallback'),KEY='pb-draft';
try{const d=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k in d)if(form.elements[k])form.elements[k].value=d[k]}catch(e){}
const data=()=>Object.fromEntries(new FormData(form));
form.addEventListener('input',()=>{try{localStorage.setItem(KEY,JSON.stringify(data()))}catch(e){}});
const text=d=>`${d.message}\n\n${d.name}\n${d.email}`;
$('#fmail').onclick=()=>{const d=data();location.href='mailto:'+addr()+'?subject='+encodeURIComponent(d.topic+' from '+d.name)+'&body='+encodeURIComponent(text(d))};
$('#fcopy').onclick=async()=>{try{await navigator.clipboard.writeText(text(data()));toast('Message copied')}catch(e){prompt('Copy your message:',text(data()))}};
form.onsubmit=async e=>{e.preventDefault();const d=data();fb.hidden=true;
 const bad=[...form.querySelectorAll('[required]')].filter(i=>!i.value.trim()||!i.checkValidity()||(i.minLength>0&&i.value.trim().length<i.minLength));
 $$('[required]',form).forEach(i=>i.setAttribute('aria-invalid',bad.includes(i)));
 if(bad.length){st.textContent=bad[0].name==='email'?'Enter a valid email address so I can reply.':bad[0].name==='message'?'Write at least a sentence (10 characters).':'Enter your name.';bad[0].focus();return}
 if(d._honey)return;const btn=$('#send');btn.disabled=true;st.textContent='Sending…';
 try{const r=await fetch('https://formsubmit.co/ajax/'+addr(),{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({...d,_subject:'Portfolio: '+d.topic+' from '+d.name,_template:'table'}),signal:AbortSignal.timeout(12000)});
  const j=await r.json();if(!r.ok||String(j.success)!=='true')throw 0;
  st.textContent='Message sent. I will reply to '+d.email+'.';form.reset();try{localStorage.removeItem(KEY)}catch(e){}}
 catch(x){st.textContent='The message was not sent. Use one of these instead:';fb.hidden=false}
 btn.disabled=false};


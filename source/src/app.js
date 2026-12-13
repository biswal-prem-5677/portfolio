import {PROJECTS,SKILLS} from './data.js';
import {CASES} from './cases.js';
import {heroGraph,projectStage} from './three.js';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(t,a={},...c)=>{const n=document.createElement(t);for(const k in a)k==='class'?n.className=a[k]:k.startsWith('on')?n[k]=a[k]:n.setAttribute(k,a[k]);n.append(...c);return n};
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2600)};

/* projects */
const list=$('#plist'),stage=projectStage($('#stagec'));if(!stage)document.body.classList.add('no3d');
let current='graphrag',field='All';
function select(id,scroll){
 current=id;const p=PROJECTS.find(x=>x.id===id);stage?.show(id);
 $$('button',list).forEach(b=>{const on=b.dataset.id===id;b.setAttribute('aria-pressed',on);if(on&&list.scrollWidth>list.clientWidth)list.scrollTo({left:b.offsetLeft-16,behavior:'smooth'})});
 $('#pname').textContent=p.name;$('#pstatus').textContent=p.status;$('#pfield').textContent=p.field;
 $('#pproblem').textContent=p.problem;$('#pbuild').textContent=p.build;
 $('#pproof').replaceChildren(...p.proof.map(([v,l])=>el('div',{},el('dt',{},v),el('dd',{},l))));
 $('#pstack').replaceChildren(...p.stack.map(s=>el('li',{},s)));
 const a=$('#prepo');a.hidden=!p.repo;if(p.repo)a.href=p.repo;$('#pnorepo').hidden=!!p.repo;
 if(scroll)$('#work').scrollIntoView();
}
function renderList(){list.replaceChildren(...PROJECTS.filter(p=>field==='All'||p.field===field).map(p=>el('button',{type:'button','data-id':p.id,'aria-pressed':p.id===current,onclick:()=>select(p.id)},el('b',{},p.name),el('span',{},p.status))))}
$('#filters').append(...['All',...new Set(PROJECTS.map(p=>p.field))].map(f=>el('button',{type:'button','aria-pressed':f==='All',onclick:e=>{field=f;$$('#filters button').forEach(b=>b.setAttribute('aria-pressed',b===e.target));renderList();const v=PROJECTS.filter(p=>f==='All'||p.field===f);if(!v.some(p=>p.id===current))select(v[0].id)}},f)));
renderList();select('graphrag');

/* hero graph */
const NODES=[{label:'GraphRAG',p:'graphrag'},{label:'Voice AI',p:'vani'},{label:'Computer vision',p:'visionx'},{label:'Analytics',p:'claims'},{label:'Explainable ML',p:'proctor'},{label:'Research',s:'#research'},{label:'Education',s:'#journey'},{label:'Toolkit',s:'#skills'}];
if(!heroGraph($('#graph'),$('#tags'),NODES,n=>n.p?(field='All',$$('#filters button').forEach((b,i)=>b.setAttribute('aria-pressed',!i)),renderList(),select(n.p,true)):$(n.s).scrollIntoView()))$('.orbit').hidden=true;

/* benchmark */
const BENCH={all:{note:'Recall@K across all 140 held-out tasks.',v:[68.7,8.5,2.3]},hop:{note:'Three-hop questions only. Both baselines found nothing.',v:[60.8,0,0]}};
function bench(k){$$('#bench .row').forEach((r,i)=>{r.style.setProperty('--w',BENCH[k].v[i]+'%');$('output',r).textContent=BENCH[k].v[i]+'%'});$('#bnote').textContent=BENCH[k].note;$$('#bench [data-b]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.b===k))}
$$('#bench [data-b]').forEach(b=>b.onclick=()=>bench(b.dataset.b));bench('all');

/* leakage lab: positions are schematic, only the totals are real */
const field29=$('#dots');for(let i=0;i<29;i++){const d=el('i');const x=4+i*(92/28),j=((i*37)%29)/29;d.style.left=x+'%';d.style.setProperty('--a',(1.5+j*3)+'%');d.style.setProperty('--b',(100-60.89+1.5+j*24)+'%');d.style.transitionDelay=(j*.35)+'s';field29.append(d)}
$('#leak').onclick=e=>{const off=$('#lab').classList.toggle('fixed');e.currentTarget.setAttribute('aria-pressed',off);e.currentTarget.textContent=off?'Put the leak back':'Remove the leaked feature';
 $('#verdict').textContent=off?'With the leak removed, none of the 29 models beat simply guessing the majority class (60.89%).':'With the leak in place, accuracy looks close to perfect: about 99%.'};

/* skills linked to projects */
const SK=$('#skillgrid');let pinned=null;
function show(s){const hits=PROJECTS.filter(p=>p.stack.includes(s));$('#used').replaceChildren(el('h3',{},s),hits.length?el('p',{},`Used in ${hits.length} project${hits.length>1?'s':''} shown here:`):el('p',{},'Part of my toolkit, not tied to one of the projects above.'),...hits.map(p=>el('button',{type:'button',onclick:()=>{field='All';$$('#filters button').forEach((b,i)=>b.setAttribute('aria-pressed',!i));renderList();select(p.id,true)}},p.name)));
 $$('button',SK).forEach(b=>b.setAttribute('aria-pressed',b.textContent===s))}
for(const [g,a] of Object.entries(SKILLS))SK.append(el('div',{class:'sg'},el('h3',{},g),el('div',{},...a.map(s=>{const n=PROJECTS.filter(p=>p.stack.includes(s)).length;return el('button',{type:'button',class:n?'linked':'',onclick:()=>show(s)},s)}))));
show('Python');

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
 if(m&&CASES[m[1]]){fill(m[1]);if(current!==m[1]){field='All';$$('#filters button').forEach((b,i)=>b.setAttribute('aria-pressed',!i));renderList();select(m[1])}if(!dlg.open)dlg.showModal();dlg.scrollTop=0;document.documentElement.style.overflow='hidden'}
 else{if(dlg.open)dlg.close();document.documentElement.style.overflow=''}}
function closeCase(){if(opened){opened=false;history.back()}else{history.replaceState(null,'','#work');route()}}
$('#pcase').onclick=()=>{opened=true;location.hash='case/'+current};
$('#cclose').onclick=closeCase;dlg.addEventListener('cancel',e=>{e.preventDefault();closeCase()});dlg.onclick=e=>{if(e.target===dlg)closeCase()};
const step=d=>{const i=PROJECTS.findIndex(p=>p.id===dlg.dataset.id);history.replaceState(null,'','#case/'+PROJECTS[(i+d+PROJECTS.length)%PROJECTS.length].id);route()};
$('#cprev').onclick=()=>step(-1);$('#cnext').onclick=()=>step(1);
addEventListener('hashchange',route);route();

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

/* current section in nav */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$('nav a').forEach(a=>a.toggleAttribute('aria-current',a.hash==='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});$$('main section[id]').forEach(s=>io.observe(s));

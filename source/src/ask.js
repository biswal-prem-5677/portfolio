import {PROJECTS,SKILLS} from './data.js';
import {CASES} from './cases.js';
/* Retrieval over the text of this page. Nothing is generated: answers are quotes, and weak matches are refused. */
const STOP=new Set('a an and are as at be been but by can could did do does for from had has have he her him his how i if in into is it its me my of on or our so than that the their them then there these they this to was we were what when where which who why will with would you your about any more some tell show give please know knows explain describe experience stop prevent avoid handle expertise priyabrata biswal project projects work works worked built build made make use used using'.split(' '));
const stem=w=>w.length>4?w.replace(/(ations|ation|ings|ing|ies|ed|es|s)$/,m=>m==='ies'?'y':''):w;
const words=s=>(s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').match(/[a-z0-9+#.]+/g)||[]).map(w=>w.replace(/^\.+|\.+$/g,'')).filter(w=>w&&!STOP.has(w)).map(stem);
const SYN={hire:'open role',hiring:'open role',job:'open role',available:'open role',availability:'open role',opportunity:'open role',internship:'intern internship',college:'university education',degree:'university education b.tech',study:'university education',studying:'university education',grade:'cgpa',gpa:'cgpa',marks:'cgpa',limitation:'limit',weakness:'limit',cannot:'limit',cant:'limit',"can't":'limit',yet:'limit',measure:'result',measured:'result',results:'result',accuracy:'result accuracy',score:'result',metrics:'result',paper:'research ieee paper',publication:'research ieee paper',language:'language',speak:'language speak',certificate:'certification oracle',certified:'certification oracle',lead:'leadership',leader:'leadership',contact:'contact email',email:'contact email',reach:'contact email',freelance:'freelance consulting',hallucination:'invent refusal grounding',hallucinate:'invent refusal grounding'};

const docs=[];
const WHO=/\bwho (are|is)\b|about (you|yourself|him)\b|introduce/i;
const add=(text,source,go,tags='',kind='')=>docs.push({text,source,go,kind,tokens:words(text+' '+tags+' '+source)});
for(const p of PROJECTS){const c=CASES[p.id],go='case:'+p.id,all=p.name+' '+p.field+' '+p.stack.join(' ');
 add(p.problem+' '+p.build,p.name,go,all+' what problem overview','about');
 add('Stack: '+p.stack.join(', ')+'. Status: '+p.status+'.',p.name,go,all+' stack tool technology status','stack');
 add('How it works: '+c.flow.join(' → ')+'.',p.name,go,all+' how works pipeline architecture','flow');
 c.results.forEach(r=>add(r+'.',p.name,go,all+' result','result'));
 c.limits.forEach(r=>add(r+'.',p.name,go,all+' limit','limit'));
 if(c.extra)add(c.extra,p.name,go,all+' evaluation method','result');}
add('Open to AI, Gen AI, data science and analyst roles and internships.','Availability','#contact','open role intern internship job remote');
add('B.Tech in Computer Science (AI and ML) at Centurion University, Bhubaneswar, 2024 to 2028. CGPA 9.75 out of 10.','Education','#journey','university education b.tech cgpa student where study');
add('AI/ML intern at LaunchED Global for 8 weeks: built a context-aware text generation tool.','Experience','#journey','intern internship experience company');
add('Freelance AI, ML and data engineer at Biswal Intelligence Consulting, Udyam registered.','Experience','#journey','freelance consulting experience job business');
add('Co-author of an accepted IEEE conference paper on explainable AI for OCD severity classification. A reported accuracy of about 99% turned out to be target leakage.','Research','#research','research ieee paper leak leakage ocd publication');
add('Oracle Cloud Infrastructure 2025 Generative AI Professional, Oracle AI Foundations, Anthropic courses and GeeksforGeeks.','Certifications','#journey','certification certificate oracle course');
add('Speaks English, Hindi and Odia.','Languages','#journey','language speak spoken');
add('Leads project and hackathon teams. IEEE Computer Society member and conference volunteer.','Leadership','#journey','leadership team hackathon volunteer community');
add('Based in Bhubaneswar, Odisha, India.','Location','#journey','location live based city country');
add('Use the email or message buttons in the contact section. Code is on GitHub and the profile is on LinkedIn.','Contact','#contact','contact email message github linkedin');

const INTRO={text:'AI and data engineer, and a B.Tech CSE (AI and ML) student in Bhubaneswar, class of 2028. Builds GraphRAG, voice AI, computer vision and analytics systems.',source:'About',go:'#journey',score:9,hit:1};
for(const[g,a]of Object.entries(SKILLS))add(g+' in my toolkit: '+a.join(', ')+'.','Toolkit','#skills','tool skill stack','stack');
add('No phone number is published here. Use the email or message buttons in the contact section.','Contact','#contact','phone call number whatsapp mobile');
const N=docs.length,df={};for(const d of docs)for(const t of new Set(d.tokens))df[t]=(df[t]||0)+1;
const avg=docs.reduce((s,d)=>s+d.tokens.length,0)/N,idf=t=>Math.log(1+(N-(df[t]||0)+.5)/((df[t]||0)+.5));
export function ask(q){
 if(WHO.test(q))return{ok:true,terms:[],hits:[INTRO],searched:N,missing:[]};
 const raw=(q.toLowerCase().match(/[a-z0-9+#.']+/g)||[]),terms=[...new Set(words(q))];
 const groups=terms.map(t=>{const src=raw.find(w=>stem(w)===t)||t;return[t,...words(SYN[src]||SYN[t]||'')]});
 const known=groups.map(g=>g.some(t=>df[t]));
 const best0=(d,g)=>g.some(t=>d.tokens.includes(t));
 const scored=docs.map(d=>{let score=0,hit=0;for(const g of groups){let best=0;g.forEach((t,i)=>{const f=d.tokens.filter(x=>x===t).length;if(f)best=Math.max(best,(i?.7:1)*idf(t)*f*2.2/(f+1.2*(.25+.75*d.tokens.length/avg)))});if(best){score+=best;hit++}}
  for(const g of groups){if(g.includes(d.kind))score+=2;const name=words(d.source);if(g.some(t=>t.length>3&&name.some(n=>n===t||n.startsWith(t)))){score+=2.5;if(!best0(d,g))hit++}}
  if(score&&d.kind==='about')score*=1.1;return{...d,score,hit}}).filter(d=>d.score).sort((a,b)=>b.score-a.score);
 const top=scored[0],cover=top?top.hit/groups.length:0;
 const ok=!!top&&(top.score>.7||cover===1)&&cover>=.5&&(known.every(Boolean)||known.filter(Boolean).length>known.filter(k=>!k).length);
 const hits=ok?scored.filter(d=>d.score>=top.score*.6).slice(0,3):[];
 const shown=terms.map((t,i)=>({t:raw.find(w=>stem(w)===t)||t,found:known[i]}));
 return{ok,terms:shown,hits,searched:N,missing:shown.filter(t=>!t.found).map(t=>t.t)};
}

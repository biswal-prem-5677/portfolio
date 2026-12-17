/* Five small demos that compute in the browser on made-up sample data. */
const $=s=>document.querySelector(s);
const el=(t,a={},...c)=>{const n=document.createElement(t);for(const k in a)k==='class'?n.className=a[k]:k.startsWith('on')?n[k]=a[k]:n.setAttribute(k,a[k]);n.append(...c);return n};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const INK='#f7f0e4',MUTE='#bcab94',GOLD='#f2b84b',EMBER='#ff6b3d',LINE='#4a3a29',DARK='#130e09';
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const btn=(label,on,cls='btn sm')=>el('button',{type:'button',class:cls,onclick:on},label);
/* a canvas that keeps itself sharp and the right size */
function surface(cls,label,paint){const c=el('canvas',{class:cls,role:'img','aria-label':label}),g=c.getContext('2d'),o={c,g,w:0,h:0};
 o.draw=()=>{const r=c.getBoundingClientRect();if(!r.width)return;const d=Math.min(2,devicePixelRatio||1),W=Math.round(r.width*d),H=Math.round(r.height*d);if(c.width!==W||c.height!==H){c.width=W;c.height=H}o.w=r.width;o.h=r.height;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,o.w,o.h);paint(g,o.w,o.h)};
 new ResizeObserver(o.draw).observe(c);return o}
const text=(g,s,x,y,color=INK,size=12,align='center',weight=600)=>{g.font=`${weight} ${size}px 'Instrument Sans Variable',system-ui`;g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y)};
const dot=(g,x,y,r,color)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=color;g.fill()};
const seg=(g,a,b,color,w=1)=>{g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=color;g.lineWidth=w;g.stroke()};

/* 1. following relationships versus matching words */
function hops(){
 const N={ember:['Group Ember',.09,.22],frost:['Group Frost',.09,.78],phish:['Phishing email',.36,.14],creds:['Stolen passwords',.36,.5],usb:['Infected USB',.36,.86],train:['User training',.66,.08],mfa:['Second sign-in step',.66,.42],block:['Device blocking',.66,.82],audit:['Quarterly review',.91,.42]};
 const E=[['ember','uses','phish'],['ember','uses','creds'],['frost','uses','usb'],['train','reduces','phish'],['mfa','reduces','creds'],['block','reduces','usb'],['audit','checks','mfa']];
 const Q=[['What does Group Ember use?',[['ember','uses',1]]],['What protects against Group Ember?',[['ember','uses',1],[null,'reduces',-1]]],['Who checks the defence against Group Ember?',[['ember','uses',1],[null,'reduces',-1],[null,'checks',-1]]],['What protects against Group Comet?',null]];
 let qi=2,mode='graph',step=0,path=[],timer;
 const s=surface('stage','A small graph of attackers, techniques and defences',(g,w,h)=>{
  const P=k=>[N[k][1]*w,14+N[k][2]*(h-40)],lit=new Set(),on=new Set();
  if(mode==='graph')path.slice(0,step).forEach(layer=>layer.forEach(([a,b,i])=>{on.add(i);lit.add(a);lit.add(b)}));
  E.forEach(([a,,b],i)=>seg(g,P(a),P(b),on.has(i)?GOLD:LINE,on.has(i)?3:1));
  const kw=mode==='words'?Object.keys(N).filter(k=>N[k][0].toLowerCase().split(' ').some(t=>t.length>3&&Q[qi][0].toLowerCase().includes(t))):[];
  for(const k in N){const[x,y]=P(k),hit=lit.has(k)||kw.includes(k);dot(g,x,y,hit?10:6,kw.includes(k)?EMBER:hit?GOLD:'#7a6248');text(g,w<520?N[k][0].split(' ').pop():N[k][0],Math.max(34,Math.min(w-34,x)),y+20,hit?INK:MUTE,w<520?10.5:12.5)}
 });
 const out=el('p',{class:'out','aria-live':'polite'});
 function walk(){const spec=Q[qi][1];path=[];if(!spec)return[];let front=spec[0][0];front=[front];
  for(const[,rel,dir]of spec){const layer=[],next=[];E.forEach(([a,r,b],i)=>{if(r!==rel)return;const from=dir>0?a:b,to=dir>0?b:a;if(front.includes(from)){layer.push([a,b,i]);next.push(to)}});path.push(layer);front=next}return front}
 function run(){clearTimeout(timer);const ans=walk();
  if(mode==='words'){const q=Q[qi][0].toLowerCase(),m=Object.values(N).filter(n=>n[0].toLowerCase().split(' ').some(t=>t.length>3&&q.includes(t))).map(n=>n[0]);
   out.textContent=m.length?`Word matching returns ${m.join(', ')}. These share words with the question. None of them answers it.`:'Word matching finds nothing.';return s.draw()}
  if(!path.length){step=0;out.textContent='Refused. “Group Comet” is not in the graph, so there is no evidence to answer from.';return s.draw()}
  step=reduce?path.length:0;out.textContent='Walking the graph…';
  const tick=()=>{s.draw();if(step>=path.length){out.textContent=`${path.length} hop${path.length>1?'s':''}. Answer: ${ans.map(k=>N[k][0]).join(', ')}. The gold path is the evidence.`;return}step++;timer=setTimeout(tick,650)};tick()}
 const sel=el('select',{'aria-label':'Question',onchange:e=>{qi=+e.target.value;run()}},...Q.map((q,i)=>el('option',{value:i},q[0])));sel.value=qi;
 const modes=[['graph','Follow the graph'],['words','Match words only']].map(([m,l])=>btn(l,()=>{mode=m;modes.forEach((b,i)=>b.setAttribute('aria-pressed',(i?'words':'graph')===mode));run()}));
 modes[0].setAttribute('aria-pressed',true);modes[1].setAttribute('aria-pressed',false);
 return{nodes:[s.c,el('div',{class:'controls'},sel,...modes),out],show:run,hide:()=>clearTimeout(timer)};
}

/* 2. a real model, trained here, with and without a leaked column */
function leakLab(){
 const R=rng(11),gauss=()=>Math.sqrt(-2*Math.log(R()))*Math.cos(6.283*R()),n=900;
 const y=Array.from({length:n},()=>R()<.6089?0:1);
 const X=y.map(t=>[gauss(),gauss(),gauss(),gauss(),gauss(),(t-.39)*2.05+gauss()*.42]);
 const names=['age','sleep','answer 1','answer 2','answer 3','severity code'];
 let leak=true,w=[0,0,0,0,0,0],b=0,hist=[],raf=0,epoch=0;const split=600,EPOCHS=90;
 const majority=1-y.slice(split).reduce((a,v)=>a+v,0)/(n-split);
 const acc=()=>{let c=0;for(let i=split;i<n;i++){let z=b;for(let j=0;j<6;j++)if(leak||j<5)z+=w[j]*X[i][j];c+=(z>0?1:0)===y[i]}return c/(n-split)};
 function train(){const gw=[0,0,0,0,0,0];let gb=0;for(let i=0;i<split;i++){let z=b;for(let j=0;j<6;j++)if(leak||j<5)z+=w[j]*X[i][j];const e=1/(1+Math.exp(-z))-y[i];gb+=e;for(let j=0;j<6;j++)if(leak||j<5)gw[j]+=e*X[i][j]}for(let j=0;j<6;j++)w[j]-=.25*gw[j]/split;b-=.25*gb/split;epoch++;hist.push(acc())}
 const out=el('p',{class:'out','aria-live':'polite'});
 const s=surface('stage','Test accuracy while training, and the weight the model gives each column',(g,W,H)=>{
  const cw=W<520?W:W*.58,top=30,bot=W<520?H*.46:H-28,Y=v=>bot-(v-.4)/.6*(bot-top),X0=40;
  [.4,.6,.8,1].forEach(v=>{seg(g,[X0,Y(v)],[cw-10,Y(v)],LINE);text(g,v*100+'%',X0-8,Y(v),MUTE,11,'right')});
  g.setLineDash([5,5]);seg(g,[X0,Y(majority)],[cw-10,Y(majority)],INK,1.5);g.setLineDash([]);text(g,'always guess the majority',cw-12,Y(majority)+11,MUTE,11,'right');
  g.beginPath();hist.forEach((v,i)=>g[i?'lineTo':'moveTo'](X0+i/EPOCHS*(cw-10-X0),Y(Math.max(.4,v))));g.strokeStyle=leak?EMBER:GOLD;g.lineWidth=3;g.stroke();
  text(g,'test accuracy',X0,14,MUTE,11.5,'left');
  const bx=W<520?0:cw+14,by=W<520?H*.6:30,bh=((W<520?H:H-20)-by)/6,max=Math.max(1,...w.map(Math.abs));
  text(g,'weight given to each column',bx+4,by-14,MUTE,11.5,'left');
  names.forEach((nm,j)=>{const y0=by+j*bh+bh/2,off=!leak&&j===5,len=off?0:Math.abs(w[j])/max*(W-bx-104);text(g,nm,bx+82,y0,off?'#6d5a45':INK,11.5,'right');g.fillStyle=j===5?EMBER:GOLD;g.fillRect(bx+90,y0-bh*.28,Math.max(1,len),bh*.56);if(off)text(g,'removed',bx+96,y0,MUTE,11,'left')})
 });
 function step(){const k=reduce?EPOCHS:2;for(let i=0;i<k&&epoch<EPOCHS;i++)train();s.draw();if(epoch<EPOCHS)raf=requestAnimationFrame(step);else{const a=acc();out.textContent=leak?`${(a*100).toFixed(1)}% on unseen rows. Looks brilliant, but almost all the weight sits on “severity code”, which is the answer written another way.`:`${(a*100).toFixed(1)}% on unseen rows, against ${(majority*100).toFixed(1)}% for always guessing the majority. There was never a signal.`}}
 function run(){cancelAnimationFrame(raf);w=[0,0,0,0,0,0];b=0;epoch=0;hist=[acc()];out.textContent='Training logistic regression on 600 rows…';step()}
 const t=btn('Drop the leaked column',()=>{leak=!leak;t.textContent=leak?'Drop the leaked column':'Put the column back';run()},'btn sm solid');
 return{nodes:[s.c,el('div',{class:'controls'},t,btn('Train again',run)),out],show:run,hide:()=>cancelAnimationFrame(raf)};
}

/* 3. draw a shape, search by similarity */
function draw(){
 const poly=(g,n,r,rot=-Math.PI/2,inner)=>{g.beginPath();for(let i=0;i<=(inner?n*2:n);i++){const a=rot+i*6.283/(inner?n*2:n),q=inner&&i%2?inner:r;g[i?'lineTo':'moveTo'](50+Math.cos(a)*q,50+Math.sin(a)*q)}g.stroke()};
 const line=(g,...p)=>{g.beginPath();p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.stroke()};
 const SHAPES={circle:g=>{g.beginPath();g.arc(50,50,36,0,7);g.stroke()},square:g=>g.strokeRect(17,17,66,66),triangle:g=>poly(g,3,42),diamond:g=>poly(g,4,42),hexagon:g=>poly(g,6,38),star:g=>poly(g,5,44,-Math.PI/2,18),cross:g=>{line(g,[50,10],[50,90]);line(g,[10,50],[90,50])},'x mark':g=>{line(g,[18,18],[82,82]);line(g,[82,18],[18,82])},arrow:g=>{line(g,[10,50],[88,50]);line(g,[62,24],[88,50],[62,76])},tick:g=>line(g,[14,54],[40,80],[88,22]),zigzag:g=>line(g,[8,70],[28,30],[50,70],[72,30],[92,70]),house:g=>line(g,[20,88],[20,46],[50,16],[80,46],[80,88],[20,88]),heart:g=>{g.beginPath();g.moveTo(50,86);g.bezierCurveTo(-8,48,18,0,50,30);g.bezierCurveTo(82,0,108,48,50,86);g.stroke()},spiral:g=>{g.beginPath();for(let a=0;a<15.7;a+=.15){const r=2+a*2.5;g[a?'lineTo':'moveTo'](50+Math.cos(a)*r,50+Math.sin(a)*r)}g.stroke()},wave:g=>{g.beginPath();for(let x=8;x<=92;x+=3)g[x>8?'lineTo':'moveTo'](x,50+Math.sin(x/9)*22);g.stroke()},letter:g=>line(g,[18,84],[18,16],[50,52],[82,16],[82,84])};
 /* embedding: crop to the ink, centre, shrink to 20×20, blur, normalise */
 function embed(src){const c=el('canvas',{width:100,height:100}),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0,100,100);const d=g.getImageData(0,0,100,100).data;let a=100,b=100,z=-1,q=-1;for(let y=0;y<100;y++)for(let x=0;x<100;x++)if(d[(y*100+x)*4+3]>40){a=Math.min(a,x);b=Math.min(b,y);z=Math.max(z,x);q=Math.max(q,y)}
  if(z<0)return null;const side=Math.max(z-a,q-b,8),m=el('canvas',{width:24,height:24}),mg=m.getContext('2d',{willReadFrequently:true});mg.filter='blur(1px)';const k=18/side;mg.drawImage(c,a,b,z-a+1,q-b+1,12-(z-a)*k/2,12-(q-b)*k/2,(z-a+1)*k,(q-b+1)*k);const p=mg.getImageData(0,0,24,24).data,v=[];for(let i=3;i<p.length;i+=4)v.push(p[i]/255);const mean=v.reduce((s,x)=>s+x,0)/v.length;const u=v.map(x=>x-mean),len=Math.hypot(...u)||1;return u.map(x=>x/len)}
 const thumb=fn=>{const c=el('canvas',{width:100,height:100}),g=c.getContext('2d');g.strokeStyle=INK;g.lineWidth=6;g.lineCap=g.lineJoin='round';fn(g);return c};
 let index=null;const build=()=>index||(index=Object.entries(SHAPES).map(([name,fn])=>{const c=thumb(fn);return{name,c,v:embed(c)}}));
 const pad=el('canvas',{class:'pad',width:400,height:400,role:'img','aria-label':'Drawing pad'}),g=pad.getContext('2d');
 const res=el('ol',{class:'results'}),out=el('p',{class:'out','aria-live':'polite'},'Draw any shape in the box.');
 function search(){const v=embed(pad);if(!v){res.replaceChildren();out.textContent='Draw any shape in the box.';return}
  const t0=performance.now(),r=build().map(d=>({...d,s:d.v.reduce((a,x,i)=>a+x*v[i],0)})).sort((a,b)=>b.s-a.s).slice(0,4),ms=performance.now()-t0;
  res.replaceChildren(...r.map(d=>{const c=el('canvas',{width:100,height:100});c.getContext('2d').drawImage(d.c,0,0);return el('li',{},c,el('b',{},d.name),el('span',{},Math.max(0,d.s).toFixed(2)))}));
  out.textContent=r[0].s<.3?'Nothing is close enough. A good system says so.':`Closest of ${index.length}: ${r[0].name}, cosine similarity ${r[0].s.toFixed(2)}.`}
 let down=false,last;const pos=e=>{const r=pad.getBoundingClientRect();return[(e.clientX-r.left)*400/r.width,(e.clientY-r.top)*400/r.height]};
 const pen=()=>{g.strokeStyle=GOLD;g.lineWidth=18;g.lineCap=g.lineJoin='round'};
 pad.onpointerdown=e=>{down=true;last=pos(e);try{pad.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault()};
 pad.onpointermove=e=>{if(!down)return;const p=pos(e);pen();g.beginPath();g.moveTo(...last);g.lineTo(...p);g.stroke();last=p};
 pad.onpointerup=pad.onpointercancel=()=>{if(down){down=false;search()}};
 const clear=()=>{g.clearRect(0,0,400,400);search()};
 let k=0;const demo=()=>{g.clearRect(0,0,400,400);const names=['star','triangle','heart','house','spiral','arrow'],c=el('canvas',{width:100,height:100}),cg=c.getContext('2d');cg.strokeStyle=GOLD;cg.lineWidth=5;cg.translate(50,50);cg.rotate(.12);cg.scale(.82,.9);cg.translate(-50,-50);SHAPES[names[k++%names.length]](cg);g.drawImage(c,0,0,400,400);search()};
 return{nodes:[el('div',{class:'split'},pad,res),el('div',{class:'controls'},btn('Draw one for me',demo,'btn sm solid'),btn('Clear',clear)),out],show(){},hide(){}};
}

/* 4. learn what normal looks like, flag what does not fit */
function anomaly(){
 const R=rng(5);let walkers=[],hist=[],raf=0,playing=false,T=0;
 const spawn=odd=>{const lane=R()<.5?0:1,dir=lane?-1:1;walkers.push(odd?{x:R()*.5+.25,y:.08,vx:(R()-.5)*.004,vy:.0045,lane,odd:true}:{x:lane?1.02:-.02,y:lane?.68+R()*.16:.2+R()*.16,vx:dir*(.0028+R()*.0008),vy:(R()-.5)*.0002,lane})};
 for(let i=0;i<10;i++){spawn();walkers[i].x=R()}
 /* "normal" is the speed and direction expected at each height */
 const error=p=>{const top=p.y<.52,ex=top?.0032:-.0032,off=p.y>.4&&p.y<.62?1:0;return Math.min(1,Math.hypot(p.vx-ex,p.vy)/.011+off*.15)};
 const out=el('p',{class:'out','aria-live':'polite'},'Everyone is walking their lane.');
 const s=surface('stage','People walking in two lanes, with an error chart below',(g,w,h)=>{
  const H=h*.64;g.fillStyle=DARK;g.fillRect(0,0,w,H);[.29,.76].forEach(y=>{g.fillStyle='rgba(242,184,75,.07)';g.fillRect(0,(y-.14)*H,w,.28*H)});
  text(g,'lane going right →',10,.1*H,MUTE,11,'left');text(g,'← lane going left',10,.94*H,MUTE,11,'left');
  let worst=0;walkers.forEach(p=>{const e=error(p),bad=e>.45;worst=Math.max(worst,e);dot(g,p.x*w,p.y*H,7,bad?EMBER:GOLD);if(bad){g.strokeStyle=EMBER;g.lineWidth=2;g.strokeRect(p.x*w-15,p.y*H-15,30,30);text(g,e.toFixed(2),p.x*w,p.y*H-24,EMBER,11)}});
  const y0=h-8,sc=h*.3-14,Y=v=>y0-v*sc;g.setLineDash([5,5]);seg(g,[0,Y(.45)],[w,Y(.45)],INK);g.setLineDash([]);text(g,'alert threshold',w-4,Y(.45)-9,MUTE,11,'right');text(g,'highest error right now',4,H+14,MUTE,11,'left');
  g.beginPath();hist.forEach((v,i)=>g[i?'lineTo':'moveTo'](i/199*w,Y(v)));g.strokeStyle=GOLD;g.lineWidth=2;g.stroke();
 });
 function tick(){T++;if(T%34===0&&walkers.length<16)spawn();walkers.forEach(p=>{p.x+=p.vx;p.y+=p.vy});walkers=walkers.filter(p=>p.x>-.05&&p.x<1.05&&p.y<1.03);
  const worst=walkers.reduce((m,p)=>Math.max(m,error(p)),0);hist.push(worst);if(hist.length>200)hist.shift();const msg=worst>.45?'Flagged: someone is moving unlike anything normal.':'Everyone is walking their lane.';if(out.textContent!==msg)out.textContent=msg}
 function loop(){tick();s.draw();if(playing)raf=requestAnimationFrame(loop)}
 const play=btn('Pause',()=>set(!playing));
 function set(v){playing=v;play.textContent=v?'Pause':'Play';cancelAnimationFrame(raf);if(v)loop();else s.draw()}
 const send=btn('Send someone across',()=>{spawn(true);for(let i=0;i<(playing?1:14);i++)tick();s.draw()},'btn sm solid');
 return{nodes:[s.c,el('div',{class:'controls'},send,play),out],show(){for(let i=0;hist.length<200&&i<200;i++)tick();set(!reduce)},hide:()=>{playing=false;cancelAnimationFrame(raf)}};
}

/* 5. an explainable risk score that fades with time */
function proctor(){
 const KIND={away:['Looked away from the screen',18],tab:['Switched browser tab',30],face:['Second face in view',45],paste:['Pasted into an answer',25]};
 let score=0,log=[],raf=0,last=0,eye=[.5,.45],away=false,clock=0;
 const flag=k=>{score=Math.min(100,score+KIND[k][1]);log.unshift({k,t:clock});log=log.slice(0,4);paint();s.draw()};
 const list=el('ol',{class:'flags'}),out=el('p',{class:'out','aria-live':'polite'});
 function paint(){list.replaceChildren(...(log.length?log.map(f=>el('li',{},el('b',{},'+'+KIND[f.k][1]),el('span',{},KIND[f.k][0]),el('time',{},f.t.toFixed(0)+' s'))):[el('li',{},el('span',{},'No flags yet.'))]))}
 const s=surface('stage','An exam screen. Your pointer stands for the student’s gaze',(g,w,h)=>{
  const x=w*.14,y=h*.1,bw=w*.72,bh=h*.62;g.fillStyle=DARK;g.fillRect(x,y,bw,bh);g.strokeStyle=away?EMBER:LINE;g.lineWidth=2;g.strokeRect(x,y,bw,bh);
  text(g,'Question 4 of 20',x+16,y+22,MUTE,12,'left');for(let i=0;i<4;i++){g.fillStyle='#2b2015';g.fillRect(x+16,y+46+i*(bh-60)/4,bw*(.8-i*.12),10)}
  const ex=eye[0]*w,ey=eye[1]*h;g.strokeStyle=away?EMBER:GOLD;g.beginPath();g.arc(ex,ey,13,0,7);g.stroke();dot(g,ex,ey,4,away?EMBER:GOLD);
  const my=h-36;g.fillStyle='#2b2015';g.fillRect(x,my,bw,12);g.fillStyle=score>60?EMBER:GOLD;g.fillRect(x,my,bw*score/100,12);text(g,'risk '+Math.round(score)+' / 100',x,my-13,INK,12.5,'left');text(g,score>60?'send to a human reviewer':'no action',x+bw,my-13,score>60?EMBER:MUTE,12.5,'right');
 });
 s.c.onpointermove=s.c.onpointerdown=e=>{const r=s.c.getBoundingClientRect();eye=[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];const now=eye[0]<.14||eye[0]>.86||eye[1]<.1||eye[1]>.72;if(now&&!away){away=true;flag('away')}away=now;s.draw()};
 s.c.onpointerleave=()=>{away=false;s.draw()};
 function loop(now){const dt=Math.min(.1,(now-last)/1000)||0;last=now;clock+=dt;score*=Math.pow(.5,dt/9);s.draw();raf=requestAnimationFrame(loop)}
 out.textContent='Move your pointer (or finger) off the exam screen to look away. Old flags fade, so one glance does not condemn anyone.';paint();
 return{nodes:[s.c,el('div',{class:'controls'},...['away','tab','face','paste'].map(k=>btn(KIND[k][0],()=>flag(k)))),list,out],show(){last=performance.now();raf=requestAnimationFrame(loop)},hide:()=>cancelAnimationFrame(raf)};
}

const DEMOS=[
 ['hops','Follow the evidence','Why a graph beats word matching, and when to refuse.','graphrag',hops],
 ['leak','Catch the leak','A model trains in front of you. Then take away the column that was cheating.','research',leakLab],
 ['draw','Search by drawing','Your sketch becomes a vector and is compared with 16 others.','vrag',draw],
 ['anomaly','Spot the odd one','Learn what normal movement is, then flag what does not fit.','anomaly',anomaly],
 ['proctor','Explain the flag','A risk score where every point has a reason you can read.','proctor',proctor]];
export function lab(openCase){
 const tabs=$('#tabs'),stage=$('#demo'),made={};let cur='',visible=false,running='';
 const sync=()=>{if(running&&(running!==cur||!visible)){made[running].hide();running=''}if(visible&&!running){running=cur;made[cur].show()}};
 function pick(id){if(cur===id)return;cur=id;const d=DEMOS.find(x=>x[0]===id);
  if(!made[id]){const m=made[id]=d[4]();m.box=el('div',{class:'demo'},el('h3',{},d[1]),el('p',{class:'why'},d[2]),...m.nodes,d[3]==='research'?el('a',{class:'more',href:'#research'},'The real paper behind this'):el('button',{type:'button',class:'more',onclick:()=>openCase(d[3])},'The project behind this'))}
  stage.replaceChildren(made[id].box);[...tabs.children].forEach(b=>b.setAttribute('aria-selected',b.dataset.id===id));sync()}
 tabs.append(...DEMOS.map(([id,name])=>el('button',{type:'button',role:'tab','data-id':id,onclick:()=>pick(id)},name)));
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()},{threshold:.15}).observe(stage);
 pick('hops');
}

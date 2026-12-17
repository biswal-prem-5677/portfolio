import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const C={cobalt:0xf2b84b,coral:0xff6b3d,mint:0xd9863f,ink:0x5a3a24,white:0xf4ead8,steel:0xc2ab8e,sun:0xffd166};
const M={};
for(const k in C) M[k]=new THREE.MeshPhysicalMaterial({color:C[k],roughness:k==='steel'?.25:.28,metalness:k==='steel'?.9:.05,clearcoat:1,clearcoatRoughness:.2});
M.glass=new THREE.MeshPhysicalMaterial({color:0xffcf8a,roughness:.08,metalness:0,transparent:true,opacity:.34,clearcoat:1});
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,M[m]);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;return o};
const box=(w,h,d,m,x,y,z,r=.06)=>mesh(new RoundedBoxGeometry(w,h,d,4,Math.min(r,w/2.1,h/2.1,d/2.1)),m,x,y,z);
const ball=(r,m,x,y,z)=>mesh(new THREE.SphereGeometry(r,40,28),m,x,y,z);
const cyl=(a,b,h,m,x,y,z)=>mesh(new THREE.CylinderGeometry(a,b,h,48),m,x,y,z);
const tor=(r,t,m,x,y,z)=>mesh(new THREE.TorusGeometry(r,t,24,90),m,x,y,z);
const rod=(a,b,r=.035,m='steel')=>{const d=b.clone().sub(a),o=cyl(r,r,d.length(),m);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);

/* one procedural object per project */
const MAKE={
graphrag(g){const p=[V(0,0,0),V(-1.3,.8,.2),V(1.25,.95,-.3),V(1.45,-.6,.5),V(-.9,-1.05,.4),V(.1,1.5,.5),V(-1.5,-.15,-.8),V(.35,-1.4,-.5),V(.5,.2,1.3)];
 p.forEach((q,i)=>{g.add(ball(i?.22+(i%3)*.04:.55,i===0?'cobalt':i===3?'coral':i%2?'white':'mint',q.x,q.y,q.z));if(i)g.add(rod(p[0],q))});
 [[1,5],[5,2],[2,3],[4,7],[6,1],[3,8]].forEach(([a,b])=>g.add(rod(p[a],p[b],.02)))},
vani(g){const head=new THREE.Group();head.add(mesh(new THREE.CapsuleGeometry(.62,.7,12,40),'steel',0,.55,0));
 for(let i=-4;i<=4;i++){const t=tor(.628,.022,'ink',0,.55+i*.13,0);t.rotation.x=Math.PI/2;head.add(t)}
 g.add(head);const u=tor(.86,.09,'cobalt',0,.3,0);u.geometry=new THREE.TorusGeometry(.86,.09,20,60,Math.PI);u.rotation.z=Math.PI;g.add(u);
 g.add(cyl(.09,.09,.7,'cobalt',0,-.9,0),cyl(.75,.85,.2,'ink',0,-1.34,0));
 [1.25,1.6,1.95].forEach((r,i)=>{for(const s of[0,Math.PI]){const a=mesh(new THREE.TorusGeometry(r,.035,12,40,1.1),'coral',0,.55,0);a.rotation.z=s-.55;a.userData.pulse=i;g.add(a)}})},
proctor(g){g.add(box(2.1,2.7,.14,'white',-.25,-.1,-.2));for(let i=0;i<5;i++){g.add(box(1.2,.11,.06,'steel',-.05,.75-i*.4,-.09));g.add(box(.2,.2,.08,i===2?'coral':'mint',-.97,.75-i*.4,-.09))}
 const c=new THREE.Group();c.add(ball(.6,'ink'));const r=tor(.34,.1,'cobalt',0,0,.52);c.add(r,ball(.24,'glass',0,0,.55),ball(.06,'coral',.3,.34,.45));c.position.set(.95,1.05,.55);g.add(c)},
claims(g){for(let i=0;i<4;i++){const d=box(1.7,.14,2.1,i===3?'white':'steel',-.45,-1.1+i*.2,0);d.rotation.y=(i-1.5)*.13;g.add(d)}
 for(let i=0;i<3;i++)g.add(box(1-i*.15,.04,.09,'ink',-.5,-.41,-.5+i*.35));
 const p=[V(-.5,.45,0),V(.65,1.25,.2),V(1.45,.25,0),V(.95,-.65,.6),V(-1.3,1.25,-.2)];p.forEach((q,i)=>g.add(ball(i===2?.36:.2,i===2?'coral':'cobalt',q.x,q.y,q.z)));
 [[0,1],[1,2],[2,3],[1,4],[0,3]].forEach(([a,b])=>g.add(rod(p[a],p[b])))},
site(g){const c=new THREE.Group();c.add(box(1.9,.95,1,'white',0,0,0,.3));const l=cyl(.4,.4,.35,'ink',1.05,0,0);l.rotation.z=Math.PI/2;c.add(l);const gl=ball(.27,'glass',1.2,0,0);c.add(gl,box(2.15,.12,1.15,'cobalt',.1,.56,0),ball(.08,'coral',.65,.2,.52));c.rotation.z=-.28;c.position.set(.1,.55,0);g.add(c);
 g.add(rod(V(-.3,.1,0),V(-1,-.5,0),.12),box(.22,1.1,.8,'ink',-1.1,-.55,0));
 g.add(box(.55,.55,.55,'sun',.9,-1.15,.3),box(.45,.35,.45,'mint',-.05,-1.25,.6));
 [[.9,-1.15,.3,.75],[-.05,-1.25,.6,.62]].forEach(([x,y,z,s])=>{const e=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(s,s,s)),new THREE.LineBasicMaterial({color:C.coral}));e.position.set(x,y,z);g.add(e)})},
visionx(g){g.add(tor(1.45,.22,'ink'),tor(1.14,.09,'cobalt',0,0,.12));for(let i=0;i<8;i++){const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(.95,.18);s.lineTo(.62,.78);s.closePath();const b=mesh(new THREE.ExtrudeGeometry(s,{depth:.05,bevelSize:.02,bevelThickness:.02}),i%2?'steel':'white');const h=new THREE.Group();h.add(b);b.position.set(.28,.14,0);h.rotation.z=i*Math.PI/4;h.position.z=i*.004;g.add(h)}
 g.add(ball(.34,'glass',0,0,.2),ball(.14,'coral',0,0,.05))},
vidcraft(g){g.add(box(2.5,1.6,.3,'ink',0,-.45,0));for(let i=0;i<3;i++)g.add(box(1.9-i*.4,.09,.05,'white',-.2+-i*.2,-.2-i*.34,.17));
 const arm=new THREE.Group();const bar=(y,p)=>{for(let i=0;i<6;i++)p.add(box(.42,.34,.32,i%2?'white':'cobalt',.21+i*.415,y,0,.02))};
 bar(0,arm);arm.position.set(-1.25,.8,0);arm.rotation.z=.3;g.add(arm);const base=new THREE.Group();bar(0,base);base.position.set(-1.25,.53,0);g.add(base,ball(.11,'steel',-1.25,.66,.2));
 const t=mesh(new THREE.ConeGeometry(.36,.55,3),'coral',.85,-.55,.35);t.rotation.z=-Math.PI/2;g.add(t)},
neuro(g){const a=tor(.95,.2,'cobalt',-.55,0,0),b=tor(.95,.2,'coral',.55,0,0);b.rotation.x=Math.PI/2;g.add(a,b,ball(.24,'white',-.55,0,0),ball(.24,'mint',.55,0,0));
 [-1.3,0,1.3].forEach((x,i)=>g.add(box(.55,.2+i*.22,.55,'white',x,-1.6+(.2+i*.22)/2,0)))},
vrag(g){[[2.3,.14,'steel'],[1.85,.2,'cobalt'],[1.45,.26,'mint'],[1.05,.32,'sun'],[.65,.38,'coral']].forEach(([s,d,m],i)=>g.add(box(s,s,d,m,0,0,(i-2)*.85)));g.rotation.y=-1.25},
tiger(g){g.add(tor(1.4,.36,'white'),tor(1.02,.06,'cobalt',0,0,.2));for(let i=0;i<4;i++){const s=cyl(.62-i*.07,.62-i*.07,.07,i===1?'ink':'steel',0,0,-.55+i*.38);s.rotation.x=Math.PI/2;s.scale.x=.82;g.add(s)}
 g.add(ball(.13,'coral',-.17,.05,.66),ball(.13,'coral',.17,.05,.66),box(2.2,.18,.9,'ink',0,-1.75,0))},
anomaly(g){for(let i=0;i<5;i++){const f=new THREE.Group(),bad=i===3;f.add(box(1.5,1.5,.09,bad?'coral':'ink'),box(1.15,1.15,.04,bad?'white':'glass',0,0,.07),ball(.2,bad?'coral':'mint',-.3+i*.14,bad?.25:-.2,.14));
 f.position.set((i-2)*.55,(i-2)*.12+(bad?.35:0),(i-2)*.5);g.add(f)}g.rotation.y=.55},
};


/* solid, lit objects. One is on stage at a time and they cross over */
function graph(){
 const g=new THREE.Group(),nodes=[[0,0,0]];for(let i=0;i<16;i++){const y=1-2*(i+.5)/16,a=i*2.39996,q=Math.sqrt(1-y*y);nodes.push([Math.cos(a)*q*4.3,y*3.5,Math.sin(a)*q*3])}
 const edges=[[0,1],[0,5],[0,9],[0,13],[1,2],[1,4],[5,7],[5,8],[9,11],[9,12],[13,15],[13,16],[2,3],[6,7],[10,11],[14,15],[4,6],[8,10],[12,14],[16,3]];
 const chain={'0-9':1,'9-11':2,'10-11':3},hn={0:1,9:1,11:2,10:3},lit=[];
 const tag=(o,h)=>{o.material=o.material.clone();o.material.emissive=new THREE.Color(0xff6b3d);o.material.emissiveIntensity=0;lit.push([o,h,o.material.color.clone()]);return o};
 nodes.forEach((n,j)=>{const o=ball(j?.3:.8,j?(j%3?'mint':'white'):'cobalt',...n);if(hn[j])tag(o,hn[j]);g.add(o)});
 edges.forEach(([a,b])=>{const h=chain[a+'-'+b],o=rod(V(...nodes[a]),V(...nodes[b]),h?.055:.028);if(h)tag(o,h);g.add(o)});
 g.userData.hop=v=>lit.forEach(([o,h,base])=>{const on=v>=h;o.material.color.copy(on?new THREE.Color(0xff6b3d):base);o.material.emissiveIntensity=on?.35:0});
 return g;
}
function leak(){
 const g=new THREE.Group(),base=-3.6,H=7.2,cols=[],red=M.coral,calm=M.white;
 for(let j=0;j<29;j++){const f=((j*37)%29)/29,o=box(.19,1,.19,'coral',(j-14)*.3,0,0,.07);g.add(o);cols.push({o,f,h:H*(.975+f*.02),to:H*(.975+f*.02)})}
 for(let i=0;i<32;i++)g.add(box(.17,.05,.05,'cobalt',-4.55+i*.295,base+H*.6089,.22,.02));
 g.userData.set=fixed=>cols.forEach(c=>{c.to=H*(fixed?.34+c.f*.25:.975+c.f*.02);c.o.material=fixed?calm:red});
 g.userData.tick=k=>cols.forEach(c=>{c.h+=(c.to-c.h)*k;c.o.scale.y=c.h;c.o.position.y=base+c.h/2});
 g.userData.tick(1);return g;
}

export function world(canvas){
 let r;try{r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return null}
 r.setPixelRatio(Math.min(devicePixelRatio,2));r.toneMapping=THREE.NeutralToneMapping;
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,1,.1,100);cam.position.z=14;
 const pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.45;
 const light=(c,i,x,y,z)=>{const l=new THREE.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l)};
 scene.add(new THREE.HemisphereLight(0xfff1dc,0x2a180c,.8));light(0xfff4e2,2,4,6,6);light(0xff9a3d,2.2,-7,1,-3);
 const rig=new THREE.Group();scene.add(rig);
 const cache={},live=new Set();let cur='',on=null,view={x:0,y:0,s:1,spin:0},aim={...view},mx=0,my=0,drag=0,vel=0,down=false,px=0,alpha=1,shown=0,hopAt=0,dirty=true;
 function build(key){if(cache[key])return cache[key];const[k,arg]=key.split(':');let inner;
  if(k==='graph')inner=graph();else if(k==='leak')inner=leak();else{inner=new THREE.Group();MAKE[arg](inner);inner.scale.setScalar(2.05)}
  const o=new THREE.Group();o.add(inner);o.userData={inner,k:0,kind:k};return cache[key]=o}
 function to(name,v){aim={x:0,y:0,s:1,spin:0,...v};
  const[k,arg]=name.split(':'),key=k==='graph'||k==='leak'?k:k==='model'?name:'';
  if(k==='leak')build('leak').userData.inner.userData.set(arg==='fixed');
  if(key===cur)return;cur=key;on=key?build(key):null;
  if(on){if(!on.userData.k&&!shown){view={...aim}}if(!live.has(on)){on.userData.k=reduce?1:0;live.add(on);rig.add(on)}if(k==='graph')on.userData.inner.userData.hop(hopAt)}}
 const size=()=>{r.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();dirty=true};size();addEventListener('resize',size);
 addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=1-e.clientY/innerHeight*2;if(down){vel=(e.clientX-px)*.006;drag+=vel}px=e.clientX},{passive:true});
 addEventListener('pointerdown',e=>{down=true;px=e.clientX},{passive:true});addEventListener('pointerup',()=>down=false);addEventListener('pointercancel',()=>down=false);
 let last=performance.now(),spin=0;
 (function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000)||0;last=now;if(document.hidden)return;
  const e=reduce?1:1-Math.pow(.02,dt);for(const k of['x','y','s','spin'])view[k]+=(aim[k]-view[k])*e;
  shown+=((on?alpha:0)-shown)*(reduce?1:1-Math.pow(.004,dt));canvas.style.opacity=shown.toFixed(3);
  for(const o of live){const u=o.userData,t=o===on?1:0;u.k+=(t-u.k)*(reduce?1:1-Math.pow(t?.02:.0004,dt));if(!t&&u.k<.02){u.k=0;live.delete(o);rig.remove(o);continue}
   o.scale.setScalar(Math.max(.001,u.k));o.rotation.y=(1-u.k)*(t?-1.6:1.6);u.inner.userData.tick?.(e);
   if(!reduce)u.inner.traverse(m=>{const i=m.userData.pulse;if(i!==undefined)m.scale.setScalar(1+.07*Math.sin(now*.005-i*1.1))})}
  if(!live.size||shown<.005){if(dirty){r.render(scene,cam);dirty=false}return}dirty=true;
  if(!down){drag+=vel;vel*=.94;drag*=.985}
  const h=Math.tan(cam.fov*Math.PI/360)*cam.position.z;
  rig.position.set(view.x*h*cam.aspect,view.y*h,0);rig.scale.setScalar(view.s);
  if(!reduce)spin+=dt*view.spin;
  const flat=cur==='leak';
  rig.rotation.y=(flat?0:spin+Math.sin(now*.0003)*.25+drag)+(reduce?0:mx*.12);
  rig.rotation.x=reduce?0:-my*.08;
  r.render(scene,cam)})(last);
 return{to,hop:v=>{if(v===hopAt)return;hopAt=v;cache.graph?.userData.inner.userData.hop(v)},fade:v=>alpha=v};
}

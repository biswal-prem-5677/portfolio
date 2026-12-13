import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const C={cobalt:0x2f43f5,coral:0xff5a3a,mint:0x14b88a,ink:0x151b42,white:0xf4f6fb,steel:0xaab4cc,sun:0xffc233};
const M={};
for(const k in C) M[k]=new THREE.MeshPhysicalMaterial({color:C[k],roughness:k==='steel'?.25:.28,metalness:k==='steel'?.9:.05,clearcoat:1,clearcoatRoughness:.2});
M.glass=new THREE.MeshPhysicalMaterial({color:0x9fb0ff,roughness:.08,metalness:0,transparent:true,opacity:.34,clearcoat:1});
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

function stage(canvas,fov,dist){
 let r;try{r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return null}
 r.setPixelRatio(Math.min(devicePixelRatio,2));r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
 const s=new THREE.Scene(),pm=new THREE.PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.75;
 const cam=new THREE.PerspectiveCamera(fov,1,.1,60);cam.position.set(0,0,dist);
 const d=new THREE.DirectionalLight(0xffffff,1.6);d.position.set(3,6,5);d.castShadow=true;d.shadow.mapSize.set(1024,1024);d.shadow.radius=6;Object.assign(d.shadow.camera,{left:-6,right:6,top:6,bottom:-6});s.add(d);
 const st={r,s,cam,vis:true,w:0,h:0,drag:0,vel:0,rx:0,down:false};
 new IntersectionObserver(e=>st.vis=e[0].isIntersecting).observe(canvas);
 st.size=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(w&&(w!==st.w||h!==st.h)){st.w=w;st.h=h;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();st.onsize?.()}};
 let px=0,py=0,moved=0;
 canvas.addEventListener('pointerdown',e=>{st.down=true;px=e.clientX;py=e.clientY;moved=0});
 addEventListener('pointerup',()=>st.down=false);addEventListener('pointercancel',()=>st.down=false);
 canvas.addEventListener('pointermove',e=>{if(!st.down)return;const dx=e.clientX-px;moved+=Math.abs(dx)+Math.abs(e.clientY-py);st.drag+=dx*.008;st.vel=dx*.008;st.rx=Math.max(-.7,Math.min(.7,st.rx+(e.clientY-py)*.005));px=e.clientX;py=e.clientY});
 st.wasDrag=()=>moved>8;return st;
}

/* Hero: a small knowledge graph. Each labelled node is a real part of the story. */
export function heroGraph(canvas,labelBox,nodes,onPick){
 const st=stage(canvas,36,13);if(!st)return false;const root=new THREE.Group();st.s.add(root);
 const core=new THREE.Group();core.add(ball(1.05,'cobalt'));const ring=tor(1.55,.045,'steel');ring.rotation.x=1.25;const ring2=tor(1.9,.025,'coral');ring2.rotation.set(1.9,.5,0);core.add(ring,ring2);root.add(core);
 const items=nodes.map((n,i)=>{const y=1-2*(i+.5)/nodes.length,a=i*2.39996,rr=Math.sqrt(1-y*y),p=V(Math.cos(a)*rr*3.7,y*2.9,Math.sin(a)*rr*3.7);
  const o=new THREE.Group();const m=['white','coral','mint','sun','cobalt'][i%5];o.add(i%3===1?box(.62,.62,.62,m,0,0,0,.16):i%3===2?mesh(new THREE.IcosahedronGeometry(.45,0),m):ball(.4,m));o.position.copy(p);root.add(o,rod(V(0,0,0),p,.022));
  const b=document.createElement('button');b.type='button';b.className='tag';b.textContent=n.label;b.onclick=()=>onPick(n);labelBox.append(b);return{o,b,n}});
 const sparks=[];for(let i=0;i<nodes.length;i++){const s=ball(.07,'coral');s.castShadow=false;root.add(s);sparks.push(s);}
 for(let i=0;i<nodes.length;i++){const a=items[i].o.position,b=items[(i+3)%nodes.length].o.position;if(i%2===0)root.add(rod(a,b,.01))}
 st.onsize=()=>{st.cam.position.z=st.cam.aspect<1?13/Math.max(st.cam.aspect,.62)*.94:13};
 const ray=new THREE.Raycaster(),m2=new THREE.Vector2();
 canvas.addEventListener('click',e=>{if(st.wasDrag())return;const b=canvas.getBoundingClientRect();m2.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(m2,st.cam);const h=ray.intersectObjects(items.map(i=>i.o),true)[0];if(h){const it=items.find(i=>i.o===h.object.parent);it&&onPick(it.n)}});
 let t0=performance.now(),auto=0;const v=V(0,0,0);
 (function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-t0)/1000)||0;t0=t;if(!st.vis)return;st.size();
  if(!reduce&&!st.down){auto+=dt*.14;st.drag+=st.vel;st.vel*=.93}
  root.rotation.y=auto+st.drag;root.rotation.x=.12+st.rx;if(!reduce){ring.rotation.z=t*.0003;ring2.rotation.z=-t*.0002}
  items.forEach((it,i)=>{if(!reduce){it.o.rotation.x=t*.0005+i;it.o.rotation.y=t*.0007}const u=reduce?.5:(t*.00028+i*.17)%1;sparks[i].position.copy(it.o.position).multiplyScalar(u)});
  st.r.render(st.s,st.cam);
  items.forEach(it=>{it.o.getWorldPosition(v);const z=v.z;v.project(st.cam);const x=(v.x+1)/2*st.w,y=(1-v.y)/2*st.h,hw=it.b.offsetWidth/2;
   it.b.style.transform=`translate(${Math.max(2,Math.min(st.w-hw*2-2,x-hw))}px,${y+20}px)`;it.b.style.opacity=z<-1.5?.28:1;it.b.style.zIndex=Math.round(z*10)+50});
 })(t0);return true;
}

/* Project stage: one object at a time on a turntable */
export function projectStage(canvas){
 const st=stage(canvas,32,10.4);if(!st)return null;const root=new THREE.Group();st.s.add(root);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.ShadowMaterial({opacity:.16}));floor.rotation.x=-Math.PI/2;floor.position.y=-2.15;floor.receiveShadow=true;st.s.add(floor);
 st.cam.position.y=1.4;st.cam.lookAt(0,-.1,0);
 let cur,born=0,t0=performance.now();
 st.onsize=()=>{st.cam.position.z=st.cam.aspect<1.05?10.4/Math.max(st.cam.aspect,.7)*1.02:10.4;st.cam.lookAt(0,-.1,0)};
 (function loop(t){requestAnimationFrame(loop);if(!st.vis||!cur)return;st.size();
  const k=reduce?1:Math.min(1,(t-born)/520),e=1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2);
  cur.scale.setScalar(.4+.6*e);if(!st.down){st.drag+=st.vel;st.vel*=.92}
  root.rotation.y=(reduce?.35:Math.sin(t*.00045)*.55)+st.drag+(1-e)*1.6;root.rotation.x=st.rx;cur.position.y=reduce?0:Math.sin(t*.0012)*.07;
  if(!reduce)cur.traverse(o=>{if(o.userData.pulse!==undefined)o.scale.setScalar(1+Math.sin(t*.004-o.userData.pulse*1.1)*.05)});
  st.r.render(st.s,st.cam)})(t0);
 return{show(id){root.traverse(o=>o.geometry?.dispose());root.clear();const g=new THREE.Group();(MAKE[id]||MAKE.graphrag)(g);root.add(g);cur=g;born=performance.now();st.drag=0;st.rx=0;st.vis=true}};
}

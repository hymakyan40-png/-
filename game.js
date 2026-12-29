import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const mount = document.getElementById("game");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91b7c9);
scene.fog = new THREE.Fog(0x91b7c9, 90, 330);
const camera = new THREE.PerspectiveCamera(65, innerWidth/innerHeight, .1, 700);
camera.position.set(0,7,13);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd8efff,0x46515a,2.0));
const sun = new THREE.DirectionalLight(0xfff0d8,2.5); sun.position.set(-45,80,35); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);

const mats = {
 asphalt:new THREE.MeshStandardMaterial({color:0x252d35,roughness:.95}),
 line:new THREE.MeshStandardMaterial({color:0xe9edf0}),
 grass:new THREE.MeshStandardMaterial({color:0x547b58,roughness:1}),
 building:[0x526a7a,0x7d858a,0x9c8e7e,0x465b68,0x9aabb0].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.9})),
 glass:new THREE.MeshStandardMaterial({color:0x132d3b,metalness:.45,roughness:.2}),
 tire:new THREE.MeshStandardMaterial({color:0x101317,roughness:1}),
 white:new THREE.MeshStandardMaterial({color:0xe7edf0,roughness:.5})
};
const ground = new THREE.Mesh(new THREE.PlaneGeometry(650,650),mats.grass);ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
const world = new THREE.Group();scene.add(world);
function box(parent,w,h,d,mat,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function road(x,z,w,d){const r=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mats.asphalt);r.rotation.x=-Math.PI/2;r.position.set(x,.005,z);r.receiveShadow=true;world.add(r)}
function makeCity(){
 road(0,0,22,420);road(0,0,420,22);
 for(let i=-190;i<=190;i+=42){road(i,0,10,420);road(0,i,420,10)}
 for(let x=-180;x<=180;x+=42)for(let z=-180;z<=180;z+=42){
  if(Math.abs(x)<30||Math.abs(z)<30)continue;
  const h=10+Math.random()*32,w=13+Math.random()*8,d=13+Math.random()*8;
  const b=box(world,w,h,d,mats.building[Math.floor(Math.random()*mats.building.length)],x,h/2,z);
  b.material=b.material.clone();
  for(let yy=3;yy<h-2;yy+=4)for(let xx=-w/2+2;xx<w/2-1;xx+=4){
    const win=box(world,1.2,1.5,.08,new THREE.MeshStandardMaterial({color:Math.random()>.3?0x9bc8d5:0x263c4b,emissive:0x17252b}),x+xx,yy,z+d/2+.05);
  }
 }
 for(let i=-200;i<=200;i+=10){
  box(world,.18,.03,1.2,mats.white,0,.03,i);
  box(world,1.2,.03,.18,mats.white,i,.03,0);
 }
}
function makeTrack(){
 const outer=new THREE.Mesh(new THREE.RingGeometry(42,57,96),mats.asphalt);outer.rotation.x=-Math.PI/2;outer.position.y=.02;world.add(outer);
 const inner=new THREE.Mesh(new THREE.RingGeometry(41,42,96),mats.white);inner.rotation.x=-Math.PI/2;inner.position.y=.03;world.add(inner);
 for(let a=0;a<Math.PI*2;a+=.12){const x=Math.cos(a)*49.5,z=Math.sin(a)*49.5;box(world,1,.8,1.2,new THREE.MeshStandardMaterial({color:Math.floor(a*10)%2?0xf5f5f5:0xe84c4c}),x,.4,z)}
 for(let i=0;i<24;i++){const a=i/24*Math.PI*2;const t=box(world,1.3,1.2,1.3,new THREE.MeshStandardMaterial({color:0x657987}),Math.cos(a)*75,.6,Math.sin(a)*75)}
}
makeCity();
const trackGroup=new THREE.Group();scene.add(trackGroup);
function makeTrackScene(){const ring=new THREE.Mesh(new THREE.RingGeometry(45,60,100),mats.asphalt);ring.rotation.x=-Math.PI/2;ring.position.y=.025;trackGroup.add(ring);const stripe=new THREE.Mesh(new THREE.RingGeometry(44.5,45.5,100),mats.white);stripe.rotation.x=-Math.PI/2;stripe.position.y=.04;trackGroup.add(stripe);for(let i=0;i<100;i++){let a=i/100*Math.PI*2;box(trackGroup,1,.7,1,new THREE.MeshStandardMaterial({color:i%2?0xffffff:0xe84c4c}),Math.cos(a)*52,.35,Math.sin(a)*52)}}
makeTrackScene();trackGroup.visible=false;

function createCar(color=0xef4444){
 const g=new THREE.Group();
 const body=box(g,2.15,.65,4,new THREE.MeshStandardMaterial({color,metalness:.55,roughness:.28}),0,.85,0);
 box(g,1.55,.72,1.8,mats.glass,0,1.48,-.25);
 box(g,2.02,.16,.35,new THREE.MeshStandardMaterial({color:0x20262d,metalness:.5}),0,.55,-1.85);
 for(const x of [-1.08,1.08])for(const z of [-1.25,1.25]){
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.28,16),mats.tire);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.48,z);wheel.castShadow=true;g.add(wheel);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.3,12),new THREE.MeshStandardMaterial({color:0x8e9ba4,metalness:.8}));hub.rotation.z=Math.PI/2;hub.position.copy(wheel.position);g.add(hub);
 }
 for(const x of [-.72,.72]){box(g,.42,.16,.08,mats.white,x,.91,2.03);box(g,.42,.16,.08,new THREE.MeshStandardMaterial({color:0xff3333,emissive:0x661111}),x,.91,-2.03)}
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return g;
}
const car=createCar();scene.add(car);
const remoteCars=new Map();
const state={speed:0,steer:0,gas:false,brake:false,left:false,right:false,mode:"open",started:false,paused:false,room:"",name:"Racer",selected:"sport",sound:true,lap:1};
const carColors={sport:0xef4444,muscle:0xfacc15,rally:0x38bdf8};
function toast(t){const el=document.getElementById("toast");el.textContent=t;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200)}
function setMode(mode){state.mode=mode;document.querySelectorAll(".mode-card").forEach(b=>b.classList.toggle("selected",b.dataset.mode===mode))}
document.querySelectorAll(".mode-card").forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
document.querySelectorAll(".car-choice").forEach(b=>b.onclick=()=>{state.selected=b.dataset.car;document.querySelectorAll(".car-choice").forEach(x=>x.classList.toggle("active",x===b));scene.remove(car);});
function bindHold(id,key){const el=document.getElementById(id);const on=e=>{e.preventDefault();state[key]=true};const off=e=>{e.preventDefault();state[key]=false};el.addEventListener("pointerdown",on);["pointerup","pointercancel","pointerleave"].forEach(ev=>el.addEventListener(ev,off))}
bindHold("gasBtn","gas");bindHold("brakeBtn","brake");bindHold("leftBtn","left");bindHold("rightBtn","right");
document.addEventListener("keydown",e=>{if(e.key==="ArrowUp"||e.key==="w")state.gas=true;if(e.key==="ArrowDown"||e.key==="s")state.brake=true;if(e.key==="ArrowLeft"||e.key==="a")state.left=true;if(e.key==="ArrowRight"||e.key==="d")state.right=true});
document.addEventListener("keyup",e=>{if(e.key==="ArrowUp"||e.key==="w")state.gas=false;if(e.key==="ArrowDown"||e.key==="s")state.brake=false;if(e.key==="ArrowLeft"||e.key==="a")state.left=false;if(e.key==="ArrowRight"||e.key==="d")state.right=false});
function begin(){state.name=document.getElementById("playerName").value||"Racer";state.room=document.getElementById("roomCode").value.trim().toUpperCase();state.started=true;document.getElementById("menu").classList.add("hidden");document.getElementById("hud").classList.remove("hidden");world.visible=state.mode==="open";trackGroup.visible=state.mode==="track";scene.remove(car);const newCar=createCar(carColors[state.selected]);car.add(...newCar.children);car.position.set(0,0,0);car.rotation.y=0;toast(state.mode==="open"?"العالم المفتوح جاهز!":"انطلق في الحلبة!");connectOnline()}
document.getElementById("startBtn").onclick=begin;
document.getElementById("backBtn").onclick=()=>{state.started=false;state.speed=0;document.getElementById("hud").classList.add("hidden");document.getElementById("menu").classList.remove("hidden");if(socket)socket.disconnect()};
document.getElementById("pauseBtn").onclick=()=>{state.paused=!state.paused;toast(state.paused?"تم إيقاف اللعبة":"استكمل السباق")};
document.getElementById("soundBtn").onclick=()=>{state.sound=!state.sound;toast(state.sound?"الصوت مفعل":"الصوت مكتوم")};
let socket=null, myId=null, sendTimer=0;
function connectOnline(){
 if(typeof io!=="function"){toast("اللعب المحلي يعمل؛ مكتبة الأونلاين غير متاحة.");return}
 socket=io({transports:["websocket","polling"]});
 socket.on("connect",()=>{document.getElementById("network").textContent="ONLINE";document.getElementById("network").classList.add("online");socket.emit("joinRoom",{code:state.room||"QUICK",name:state.name,car:state.selected})});
 socket.on("disconnect",()=>{document.getElementById("network").textContent="OFFLINE";document.getElementById("network").classList.remove("online")});
 socket.on("joined",d=>{myId=d.id;toast("اتصلت بالغرفة "+d.code)});
 socket.on("roomError",toast);
 socket.on("players",list=>{document.getElementById("playersCount").textContent=list.length+" لاعب";list.filter(p=>p.id!==myId).forEach(p=>{if(!remoteCars.has(p.id)){const m=createCar(0x25d9f2);scene.add(m);remoteCars.set(p.id,m)}});for(const [id,m] of remoteCars){if(!list.some(p=>p.id===id)){scene.remove(m);remoteCars.delete(id)}}});
 socket.on("playerMoved",p=>{const m=remoteCars.get(p.id);if(m){m.position.set(p.x,0,p.z);m.rotation.y=p.rot}});
}
function update(dt){
 if(state.started&&!state.paused){
  const accel=state.gas?34:0,brake=state.brake?58:0;
  state.speed=Math.max(0,Math.min(220,state.speed+(accel-brake-(state.speed>0?7:0))*dt));
  const steer=(state.left?1:0)-(state.right?1:0);
  if(state.speed>2)car.rotation.y+=steer*dt*(.65+state.speed/130);
  const forward=new THREE.Vector3(Math.sin(car.rotation.y),0,Math.cos(car.rotation.y));
  car.position.addScaledVector(forward,-state.speed*dt*.12);
  car.position.x=THREE.MathUtils.clamp(car.position.x,-230,230);car.position.z=THREE.MathUtils.clamp(car.position.z,-230,230);
  document.getElementById("speed").textContent=Math.round(state.speed);
  document.getElementById("gear").textContent=Math.max(1,Math.min(6,Math.floor(state.speed/38)+1));
  camera.position.lerp(new THREE.Vector3(car.position.x+Math.sin(car.rotation.y)*8,car.position.y+6.5,car.position.z+Math.cos(car.rotation.y)*8),1-Math.pow(.001,dt));
  camera.lookAt(car.position.x,car.position.y+1,car.position.z);
  sendTimer+=dt;if(socket&&socket.connected&&sendTimer>.08){sendTimer=0;socket.emit("drive",{x:car.position.x,z:car.position.z,rot:car.rotation.y,speed:state.speed})}
 }
}
let last=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;update(dt);renderer.render(scene,camera)}
requestAnimationFrame(animate);
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});

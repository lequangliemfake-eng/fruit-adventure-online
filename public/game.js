
let selectedDevice = null;
document.querySelectorAll("[data-device]").forEach(btn=>btn.addEventListener("click",()=>{
 selectedDevice=btn.dataset.device;
 $("deviceSelect").classList.add("hidden");
 $("auth").classList.remove("hidden");
 document.body.classList.toggle("mobile-mode",selectedDevice==="mobile");
 if(selectedDevice==="mobile") $("mobileControls").classList.add("active");
}));
import * as THREE from "three";
const $=id=>document.getElementById(id);
let mode="login",player=null,socket=null,level=1,beli=0,fruit=null,codes=[],exp=0,kills=0,hp=100,energy=100,island="beginner";
let hasBoat=false,sailing=false,boatGroup=null,boatShopPosition=new THREE.Vector3(0,0,29);
let scene,camera,renderer,clock,hero,heroParts=[],worldGroup,enemyObjects=[],otherPlayers=new Map(),keys={},yaw=0,pitch=.25,dragging=false,lastX=0,lastY=0,attackTimer=0,moveTimer=0;
const fruitIcons={"Lửa":"🔥","Nước":"💧","Cây":"🌳","Đất":"🪨","Nhựa":"🧴","Buddha":"🟡","Ánh Sáng":"✨","T-Rex":"🦖","Rồng":"🐉"};
const fruitPrices={"Lửa":3000,"Nước":2999,"Cây":8000,"Đất":10000,"Nhựa":1,"Buddha":1200000,"Ánh Sáng":750000,"T-Rex":2000000,"Rồng":15000000};
const fruitOdds=[["Lửa",14.22],["Nước",16.59],["Cây",4.74],["Đất",10.90],["Buddha",4.74],["Ánh Sáng",15.16],["Rồng",0.47],["Nhựa",33.18]];
const seaIslands={1:["beginner","treasure","forest","volcano"],2:["candy","dragon","ice","sky"]};
const islandSea={beginner:1,treasure:1,forest:1,volcano:1,candy:2,dragon:2,ice:2,sky:2};
const islandOrder=[...seaIslands[1],...seaIslands[2]];
const islandData={
 beginner:{name:"Đảo Tân Thủ",mob:"Slime",ground:"#32885b",path:"#c9b17a",house:"#b8794a",roof:"#a74737",reward:45,exp:35,level:"1–10",boss:"BOSS SLIME VUA"},
 treasure:{name:"Đảo Kho Báu",mob:"Peo",ground:"#d9bd79",path:"#9e8857",house:"#77716a",roof:"#57443c",reward:100,exp:65,level:"10–20",boss:"BOSS KHO BÁU"},
 forest:{name:"Đảo Rừng Xanh",mob:"Quái Rừng",ground:"#276b42",path:"#b6a36a",house:"#79513a",roof:"#315b38",reward:180,exp:100,level:"20–30",boss:"BOSS CỔ THỤ"},
 volcano:{name:"Đảo Núi Lửa",mob:"Quái Dung Nham",ground:"#55413b",path:"#9c553b",house:"#57403b",roof:"#a33d28",reward:250,exp:150,level:"30–40",boss:"BOSS DUNG NHAM"},
 candy:{name:"Đảo Bánh Ngọt",mob:"Quái Bánh Ngọt",ground:"#78a85d",path:"#e8b8a9",house:"#efb0c8",roof:"#a85a9d",reward:360,exp:200,level:"20–30",boss:"BOSS KẸO KHỔNG LỒ"},
 dragon:{name:"Đảo Rồng",mob:"Đau Tay",ground:"#8d806e",path:"#9e8857",house:"#77716a",roof:"#57443c",reward:500,exp:250,level:"30–40",boss:"BOSS MƠ RỒNG"},
 ice:{name:"Đảo Băng Giá",mob:"Chiến Binh Băng",ground:"#b9dce8",path:"#e8f6fa",house:"#8bb9ce",roof:"#47758c",reward:700,exp:300,level:"40–45",boss:"BOSS BĂNG VƯƠNG"},
 sky:{name:"Đảo Trên Mây",mob:"Hộ Vệ Mây",ground:"#e5d9a5",path:"#fff0c2",house:"#d7c18c",roof:"#8b78b8",reward:900,exp:400,level:"45–50",boss:"BOSS THIÊN KHÔNG"}
};
const islandNames=Object.fromEntries(Object.entries(islandData).map(([id,data])=>[id,data.name]));
const islandMobs=Object.fromEntries(Object.entries(islandData).map(([id,data])=>[id,data.mob]));
const validIslands=Object.keys(islandData);
const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
const mats={grass:mat("#32885b"),sand:mat("#d9bd79"),water:mat("#147ca8",.28),wood:mat("#69402a"),leaf:mat("#17613c"),stone:mat("#626b78"),gold:mat("#ffd45b"),skin:mat("#e8ad83"),shirt:mat("#175b9a"),pants:mat("#182c4c"),slime:mat("#49d8bb",.35),boss:mat("#702e4b"),armor:mat("#34465d"),glow:new THREE.MeshStandardMaterial({color:"#55dfff",emissive:"#087baf",emissiveIntensity:1.5}),dark:mat("#18212d")};
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2300)}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t===b));$("authSubmit").textContent=mode==="login"?"Vào game":"Tạo tài khoản";$("authError").textContent=""});
$("authForm").onsubmit=async e=>{e.preventDefault();$("authError").textContent="";try{const r=await fetch("/api/"+mode,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:$("username").value.trim(),password:$("password").value})});const d=await r.json();if(!r.ok)throw Error(d.error||"Có lỗi");if(mode==="register"){toast("Đăng ký thành công! Hãy đăng nhập.");document.querySelector('[data-mode="login"]').click();return}player=d.player;level=player.level||1;beli=player.beli||0;fruit=player.fruit||null;codes=player.codes||[];island=validIslands.includes(player.island)?player.island:"beginner";startGame()}catch(err){$("authError").textContent=err.message}};
function startGame(){$("auth").classList.add("hidden");$("game").classList.remove("hidden");$("playerName").textContent=player.username;setup3D();updateUI();socket=io();socket.on("connect",()=>socket.emit("join",{username:player.username,level,fruit,island}));socket.on("world",list=>list.forEach(p=>{if(p.id!==socket.id)addOther(p)}));socket.on("player-joined",p=>{addOther(p);chat(`${p.username} đã tham gia!`)});socket.on("player-moved",p=>{const o=otherPlayers.get(p.id);if(o){o.target.set(p.x/10,0,p.y/10);o.island=p.island;o.group.userData.island=p.island}});socket.on("player-profile",p=>{const o=otherPlayers.get(p.id);if(o)o.label.textContent=`${p.username} · LV ${p.level}`});socket.on("player-left",id=>{const o=otherPlayers.get(id);if(o){scene.remove(o.group);otherPlayers.delete(id);updateOnline()}});socket.on("chat",m=>chat(`${m.username}: ${m.message}`));setInterval(save,12000);renderer.setAnimationLoop(animate)}
function setup3D(){
 scene=new THREE.Scene();scene.background=new THREE.Color("#72c8ed");scene.fog=new THREE.Fog("#72c8ed",55,155);
 camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,260);camera.position.set(0,6,9);
 renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;$("world").appendChild(renderer.domElement);
 clock=new THREE.Clock();scene.add(new THREE.HemisphereLight("#d9f4ff","#314b42",2.25));
 const ambient=new THREE.AmbientLight("#b7dfff",.35);scene.add(ambient);
 const sun=new THREE.DirectionalLight("#fff2d0",2.3);sun.position.set(-28,42,25);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
 buildIsland();hero=createCharacter(false);hero.position.set(0,0,0);scene.add(hero);
 camera.position.set(0,5,8);camera.lookAt(hero.position);
 const el=renderer.domElement;el.style.touchAction="none";el.addEventListener("pointerdown",e=>{if(e.button===2||e.button===0){dragging=true;lastX=e.clientX;lastY=e.clientY;el.setPointerCapture(e.pointerId)}});el.addEventListener("pointermove",e=>{if(dragging){yaw-=(e.clientX-lastX)*.006;pitch=Math.max(-.15,Math.min(.75,pitch+(e.clientY-lastY)*.004));lastX=e.clientX;lastY=e.clientY}});el.addEventListener("pointerup",()=>dragging=false);el.addEventListener("contextmenu",e=>e.preventDefault());el.addEventListener("click",()=>attack());
 window.addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
}
function box(parent,w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function sphere(parent,r,material,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;parent.add(m);return m}
function buildIsland(){
 if(worldGroup)scene.remove(worldGroup);worldGroup=new THREE.Group();scene.add(worldGroup);
 const theme=islandData[island]||islandData.beginner;
 const groundMat=mat(theme.ground);
 const ground=new THREE.Mesh(new THREE.CylinderGeometry(38,42,2.5,96),groundMat);ground.position.y=-1.3;ground.receiveShadow=true;worldGroup.add(ground);
 const shore=new THREE.Mesh(new THREE.CylinderGeometry(42,48,2,96),mats.water);shore.position.y=-2.35;worldGroup.add(shore);
 // sandy paths and a small village
 const path=new THREE.Mesh(new THREE.CylinderGeometry(8,8,.16,40),mat(theme.path));path.scale.set(1,.1,1);path.position.set(0,-.22,-1);worldGroup.add(path);
 for(let i=0;i<13;i++){const a=i* Math.PI*2/13;const x=Math.cos(a)*(island==="beginner"||island==="candy"||island==="forest"?27:29),z=Math.sin(a)*(island==="beginner"||island==="candy"||island==="forest"?27:29);makeTree(x,z,island==="treasure"||island==="dragon"||island==="volcano")}
 for(let i=0;i<8;i++){const x=-13+(i%4)*9,z=-10-Math.floor(i/4)*10;box(worldGroup,3,2.5,3,mat(theme.house),x,1,z);const roof=new THREE.Mesh(new THREE.ConeGeometry(2.5,1.7,4),mat(theme.roof));roof.position.set(x,3,z);roof.rotation.y=Math.PI/4;worldGroup.add(roof)}
 // treasure chest / quest giver landmark
 const cx=island==="beginner"?8:0,cz=island==="beginner"?5:-9;
 box(worldGroup,1.8,1.1,1.2,mats.wood,cx,.55,cz);box(worldGroup,1.85,.18,1.25,mats.gold,cx,1.18,cz);box(worldGroup,.18,.5,.18,mats.gold,cx,1.25,cz);
 // rocks
 for(let i=0;i<18;i++){const a=i*2.4;const r=32;const rock=sphere(worldGroup,1,mats.stone,Math.cos(a)*r,.1,Math.sin(a)*r,1.3,.8,1);rock.rotation.z=.3}
 const mob=theme.mob;
 addEnemy(-10,2,mob);addEnemy(12,-12,mob);addEnemy(-19,-15,mob);addEnemy(20,15,mob);addEnemy(4,22,mob);
 // Cầu cảng và cửa hàng thuyền ở bờ biển phía nam
 const dock=new THREE.Group();dock.position.set(0,-.05,29);dock.rotation.x=-.025;
 for(let i=0;i<7;i++)box(dock,2.2,.28,2.2,mats.wood,0,0,i*1.7);
 for(const x of [-1.05,1.05])for(let z of [0,5,10])box(dock,.25,1.6,.25,mats.wood,x,-.5,z);
 const sign=box(dock,3.2,1.3,.18,mats.wood,0,2.1,1.5);sign.rotation.x=-.12;
 box(dock,2.7,.16,.08,mats.gold,0,2.1,1.38);
 worldGroup.add(dock);
 // NPC bán thuyền
 const merchant=new THREE.Group();merchant.position.set(0,0,27);
 sphere(merchant,.43,mats.skin,0,1.9,0);box(merchant,.8,1,.5,mat("#d18a32"),0,1,0);
 box(merchant,.95,.18,.65,mats.gold,0,1.45,0);box(merchant,.12,.9,.12,mats.dark,-.48,1,0);
 sphere(merchant,.65,mat("#563a27"),0,2.45,0,1,.25,1);
 worldGroup.add(merchant);
 boatShopPosition.set(0,0,27);
 if(!boatGroup){boatGroup=new THREE.Group();const hull=box(boatGroup,2.4,.65,5.2,mat("#79421f"),0,.15,0);hull.rotation.x=.03;
 box(boatGroup,.18,3.6,.18,mat("#55351f"),0,2,0);const sail=new THREE.Mesh(new THREE.PlaneGeometry(2.5,2.7),mat("#f5e8c8",.7));sail.position.set(0,2.25,.1);boatGroup.add(sail);box(boatGroup,2.5,.12,.2,mats.gold,0,.55,0);boatGroup.visible=false;scene.add(boatGroup);}
 // Mỗi đảo có một thủ lĩnh riêng để người chơi khám phá.
 addEnemy(0,20,theme.boss,true);
 if(island==="volcano"){
  const volcano=new THREE.Mesh(new THREE.ConeGeometry(8,13,9),mat("#563a32"));volcano.position.set(-19,5,-17);volcano.castShadow=true;worldGroup.add(volcano);
  const lava=new THREE.Mesh(new THREE.CircleGeometry(2.5,24),mat("#ff5a24",.35));lava.rotation.x=-Math.PI/2;lava.position.set(-19,10.8,-17);worldGroup.add(lava);
 }
 if(island==="ice"){
  for(let i=0;i<9;i++){const crystal=new THREE.Mesh(new THREE.ConeGeometry(.9,3+Math.random()*2,5),mat("#c8f4ff",.25));crystal.position.set(-24+(i%3)*12,.9,-18+Math.floor(i/3)*14);crystal.castShadow=true;worldGroup.add(crystal)}
 }
 if(island==="sky"){
  for(let i=0;i<7;i++){const cloud=sphere(worldGroup,2.1,mat("#fff8e8",.95),-25+(i%4)*16,1.1,18-Math.floor(i/4)*26,1.6,.45,1);cloud.castShadow=false}
 }
}
function makeTree(x,z,palm=false){const g=new THREE.Group();g.position.set(x,0,z);box(g,.55,3,.55,mats.wood,0,1.5,0);if(palm){for(let i=0;i<6;i++){const leaf=sphere(g,1,mats.leaf,Math.cos(i*Math.PI/3)*1.5,3.2,Math.sin(i*Math.PI/3)*1.5,1.5,.18,.45);leaf.rotation.y=-i*Math.PI/3}}else{sphere(g,1.8,mats.leaf,0,3.4,0,1.1,1.3,1.1)}worldGroup.add(g)}
function createCharacter(other=true){const g=new THREE.Group();const body=box(g,.85,1.1,.48,other?mat("#d28c56"):mats.shirt,0,1.35,0);body.castShadow=true;sphere(g,.48,mats.skin,0,2.2,0,1,.95,.9);box(g,.12,.18,.08,mat("#182a38"),-.16,2.25,.41);box(g,.12,.18,.08,mat("#182a38"),.16,2.25,.41);box(g,.28,.85,.32,mats.pants,-.25,.48,0);box(g,.28,.85,.32,mats.pants,.25,.48,0);box(g,.2,.8,.25,mats.skin,-.58,1.35,0).rotation.z=-.18;box(g,.2,.8,.25,mats.skin,.58,1.35,0).rotation.z=.18;
 // Giáp vai, áo choàng, tóc và kiếm phát sáng
 sphere(g,.32,mat("#26354d"),0,2.57,-.04,1.25,.45,1);
 box(g,.28,.32,.68,mats.armor,-.52,1.75,0).rotation.z=-.25;
 box(g,.28,.32,.68,mats.armor,.52,1.75,0).rotation.z=.25;
 const cape= new THREE.Mesh(new THREE.BoxGeometry(.72,1.15,.08),mat("#8e263e"));cape.position.set(0,1.25,-.34);cape.rotation.x=-.12;g.add(cape);
 box(g,.75,.16,.55,mats.gold,0,1.93,0);
 const sword=box(g,.13,1.55,.13,mats.glow,.82,1.35,.12);sword.rotation.z=-.5;box(g,.55,.14,.18,mats.gold,.82,.72,.12).rotation.z=-.5;
 sphere(g,.13,mats.glow,0,1.4,.28,1,1,.35);
 g.userData.body=body;return g}
function addEnemy(x,z,name,boss=false){const group=new THREE.Group();const material=boss?mats.boss:mats.slime;const mesh=sphere(group,boss?1.25:.72,material,0,boss?1.2:.7,0,1.2,boss?1.1:.8,1);sphere(group,.12,mat("#fff"),-.25,boss?1.45:.85,.55);sphere(group,.12,mat("#fff"),.25,boss?1.45:.85,.55);sphere(group,.055,mat("#172b30"),-.25,boss?1.45:.85,.66);sphere(group,.055,mat("#172b30"),.25,boss?1.45:.85,.66);
 // Sừng, giáp gai và hào quang khiến quái/boss nổi bật hơn
 for(const side of [-1,1]){const horn=new THREE.Mesh(new THREE.ConeGeometry(boss?.22:.13,boss?.9:.5,7),mats.gold);horn.position.set(side*(boss?.78:.48),boss?2.15:1.25,-.05);horn.rotation.z=side*-.35;group.add(horn);}
 if(boss){const crown=new THREE.Mesh(new THREE.TorusGeometry(1.45,.12,8,32),mats.gold);crown.rotation.x=Math.PI/2;crown.position.y=2.55;group.add(crown);
 for(let i=0;i<6;i++){const spike=new THREE.Mesh(new THREE.ConeGeometry(.22,.8,6),mats.armor);const a=i*Math.PI/3;spike.position.set(Math.cos(a)*1.1,1.2,Math.sin(a)*1.1);spike.rotation.z=Math.cos(a)*.8;group.add(spike);}}
 else {const shell=sphere(group,.5,mats.glow,0,1.05,-.15,1.2,.3,1.1);shell.material=mat("#268d83");}
 group.position.set(x,0,z);group.userData={name,hp:boss?8:2,maxHp:boss?8:2,alive:true,boss};scene.add(group);enemyObjects.push(group)}
function addOther(p){if(otherPlayers.has(p.id))return;const group=createCharacter(true);group.position.set((p.x||180)/10,0,(p.y||220)/10);scene.add(group);const label=document.createElement("div");label.textContent=`${p.username} · LV ${p.level}`;label.style.cssText="position:fixed;color:white;font:12px system-ui;text-shadow:0 2px 5px #000;pointer-events:none;";document.body.appendChild(label);otherPlayers.set(p.id,{group,target:new THREE.Vector3(group.position.x,0,group.position.z),label,island:p.island||"beginner"});updateOnline()}
function updateOnline(){$("online").textContent=otherPlayers.size+1}
function updateUI(){$("level").textContent=level;$("beli").textContent=beli.toLocaleString("vi-VN");$("fruitName").textContent=fruit||"Chưa có";$("xpText").textContent=`${exp}/${level*100}`;$("xpBar").style.width=`${exp/(level*100)*100}%`;$("hpText").textContent=`${hp}/100`;$("hpBar").style.width=hp+"%";$("islandName").textContent=islandNames[island];const zone=islandData[island]||islandData.beginner;$("quest").textContent=`LV ${zone.level} · Săn ${zone.mob}`;const sea=islandSea[island]||1;$("seaName").textContent=sea===1?"SEA 1 · BIỂN THỨ NHẤT":"SEA 2 · BIỂN THỨ HAI";$("islandBtn").textContent=`Đổi đảo trong Sea ${sea} ⇄`;$("seaBtn").textContent=sea===1?"🌊 Chuyển sang Sea 2":"🌊 Chuyển sang Sea 1";$("kills").textContent=`${kills%3}/3`;document.querySelectorAll("[data-fruit]").forEach(b=>b.classList.toggle("selected",b.dataset.fruit===fruit))}
function gainExp(n){exp+=n;while(level<50&&exp>=level*100){exp-=level*100;level++;beli+=250;toast(`Lên cấp ${level}! +250 Beli`)}updateUI();if(socket)socket.emit("profile",{level,fruit})}
function attack(){if(!hero||attackTimer>0)return;attackTimer=.42;const target=enemyObjects.filter(e=>e.userData.alive&&e.position.distanceTo(hero.position)<3.5).sort((a,b)=>a.position.distanceTo(hero.position)-b.position.distanceTo(hero.position))[0];if(!target){toast("Đến gần quái vật hơn để đánh!");return}target.userData.hp--;target.scale.setScalar(1.16);setTimeout(()=>target.scale.setScalar(1),100);if(target.userData.hp<=0){target.userData.alive=false;scene.remove(target);kills++;const zone=islandData[island]||islandData.beginner;beli+=zone.reward;gainExp(target.userData.boss?250:zone.exp);if(kills%3===0){beli+=150;toast("Hoàn thành nhiệm vụ! +150 Beli")}updateUI();save();if(target.userData.boss)toast(`Đã hạ ${target.userData.name}!`)}else toast(`Đánh trúng ${target.userData.name}!`)}
function animate(){const dt=Math.min(clock.getDelta(),.05);if(attackTimer>0)attackTimer-=dt;let forward=0,side=0;if(keys.KeyW||keys.ArrowUp)forward++;if(keys.KeyS||keys.ArrowDown)forward--;if(keys.KeyA||keys.ArrowLeft)side--;if(keys.KeyD||keys.ArrowRight)side++;const running=keys.ShiftLeft||keys.ShiftRight,speed=sailing?13:(running?9:5.5);if(forward||side){const v=new THREE.Vector3(side,0,-forward).normalize().applyAxisAngle(new THREE.Vector3(0,1,0),yaw);hero.position.addScaledVector(v,speed*dt);hero.position.x=THREE.MathUtils.clamp(hero.position.x,-35,35);hero.position.z=THREE.MathUtils.clamp(hero.position.z,-35,35);hero.rotation.y=Math.atan2(v.x,v.z);if(socket&&moveTimer<=0){socket.emit("move",{x:hero.position.x*10,y:hero.position.z*10,island});moveTimer=.09}}moveTimer-=dt;
 if(boatGroup){boatGroup.visible=sailing; if(sailing){boatGroup.position.copy(hero.position);boatGroup.position.y=-.15;boatGroup.rotation.y=hero.rotation.y;}}
 const offset=new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch)+.12,Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(9);const target=hero.position.clone().add(new THREE.Vector3(0,1.2,0));camera.position.lerp(target.clone().add(offset),1-Math.pow(.001,dt));camera.lookAt(target);
 for(const [id,o] of otherPlayers){o.group.visible=o.island===island;if(o.group.visible){o.group.position.lerp(o.target,.18);o.label.style.display="block";const v=o.group.position.clone().add(new THREE.Vector3(0,3,0)).project(camera);o.label.style.left=((v.x*.5+.5)*innerWidth)+"px";o.label.style.top=((-v.y*.5+.5)*innerHeight)+"px";o.label.style.transform="translate(-50%,-100%)"}else o.label.style.display="none"}
 enemyObjects.forEach((e,i)=>{if(e.userData.alive){e.position.y=Math.sin(clock.elapsedTime*2+i)*.12;e.lookAt(hero.position.x,e.position.y,hero.position.z)}});renderer.render(scene,camera)}
window.addEventListener("keydown",e=>{keys[e.code]=true;if(e.code==="Space"){e.preventDefault();attack()}if(e.code==="KeyE")interact()});window.addEventListener("keyup",e=>keys[e.code]=false);
function interact(){
 if(hero.position.distanceTo(boatShopPosition)<7){
  if(!hasBoat){if(beli<1500){toast("Thuyền giá 1.500 Beli. Bạn chưa đủ tiền!");return}beli-=1500;hasBoat=true;toast("Đã mua thuyền! Nhấn E ở cầu cảng để lên thuyền.");updateUI();save();return}
  sailing=!sailing;toast(sailing?"Đã lên thuyền! Dùng WASD để lái, tốc độ cao hơn.":"Đã cập bến và xuống thuyền.");return;
 }
 if(island==="treasure"&&hero.position.distanceTo(new THREE.Vector3(0,0,20))<5){beli+=500;toast("Mở rương kho báu! +500 Beli");updateUI();save();return}
 toast("Hãy đến cầu cảng để mua thuyền hoặc tìm rương kho báu!");
}
function travelToIsland(next){if(!validIslands.includes(next))return;island=next;hero.position.set(0,0,0);enemyObjects.forEach(e=>scene.remove(e));enemyObjects=[];buildIsland();updateUI();if(socket)socket.emit("move",{x:0,y:0,island});save();toast(`Đã đến ${islandNames[island]} · Sea ${islandSea[island]}`)}
$("islandBtn").onclick=()=>{const list=seaIslands[islandSea[island]||1];const i=(list.indexOf(island)+1)%list.length;travelToIsland(list[i])};
$("seaBtn").onclick=()=>{const nextSea=(islandSea[island]||1)===1?2:1;travelToIsland(seaIslands[nextSea][0])};
document.querySelectorAll("[data-fruit]").forEach(b=>b.onclick=()=>{const choice=b.dataset.fruit,price=fruitPrices[choice]||0;if(fruit!==choice&&beli<price){toast(`${choice} giá ${price.toLocaleString("vi-VN")} Beli. Bạn chưa đủ tiền!`);return}if(fruit!==choice)beli-=price;fruit=choice;updateUI();if(socket)socket.emit("profile",{level,fruit});save();toast(`Đã mua và trang bị ${fruitIcons[fruit]} ${fruit}!`)});
$("healBtn").onclick=()=>{hp=100;energy=100;updateUI();toast("Đã hồi phục đầy máu và năng lượng!")};
const randomFruitBtn=$("randomFruitBtn");if(randomFruitBtn)randomFruitBtn.onclick=()=>{let roll=Math.random()*100,acc=0;for(const [name,weight] of fruitOdds){acc+=weight;if(roll<=acc){fruit=name;break}}updateUI();if(socket)socket.emit("profile",{level,fruit});save();toast(`Random nhận được ${fruitIcons[fruit]} ${fruit}!`)};
$("libraryBtn").onclick=()=>showModal(`<h2>📚 Thư viện nhà thám hiểm</h2><ol><li><b>WASD / phím mũi tên:</b> di chuyển nhân vật trong thế giới 3D.</li><li><b>Chuột:</b> giữ và kéo để xoay camera góc nhìn thứ ba.</li><li><b>Click / Space:</b> vung kiếm tấn công quái gần bạn.</li><li><b>Shift:</b> chạy nhanh. <b>E:</b> tương tác với rương kho báu.</li><li><b>Lên cấp:</b> đánh quái nhận EXP và Beli. Level tối đa 50; mỗi đảo có quái, phần thưởng và Boss riêng.</li><li><b>Sea 1:</b> Tân Thủ, Kho Báu, Rừng Xanh, Núi Lửa. <b>Sea 2:</b> Bánh Ngọt, Rồng, Băng Giá, Đảo Trên Mây. Dùng nút Sea để đổi biển và nút Đổi đảo để đi giữa các đảo cùng Sea.</li><li><b>Cửa hàng thuyền:</b> cầu cảng ở phía nam đảo, đến gần người bán và nhấn E để mua thuyền giá 1.500 Beli. Nhấn E lần nữa để lên/xuống; WASD để lái.</li><li><b>Trái sức mạnh:</b> chọn trái trong cửa hàng và dùng nút Random trái.</li><li><b>Nhiều người:</b> bạn bè cùng vào URL máy chủ để thấy nhau.</li></ol>`);
$("codeBtn").onclick=()=>showModal(`<h2>🎁 Code nhận Beli</h2><p><code>/code thành clo</code> — 3.000 Beli</p><p><code>/code upde 1</code> — 3.000 Beli</p><p><code>/code chính thức</code> — 300.000 Beli + x2 EXP (36 giờ; hiệu ứng x2 sẽ được bổ sung ở bản sau).</p><p>Mỗi code chỉ dùng một lần cho mỗi tài khoản.</p>`);
function showModal(html){$("modalContent").innerHTML=html;$("modal").classList.remove("hidden")}$("closeModal").onclick=()=>$("modal").classList.add("hidden");$("modal").onclick=e=>{if(e.target===$("modal"))$("modal").classList.add("hidden")};
function chat(t){const p=document.createElement("p");p.textContent=t;$("chatLog").appendChild(p);$("chatLog").scrollTop=$("chatLog").scrollHeight}
function command(s){const c=s.trim().toLowerCase();const rewards={"/code thành clo":3000,"/code upde 1":3000,"/code chính thức":300000};if(Object.prototype.hasOwnProperty.call(rewards,c)){if(codes.includes(c)){toast("Code này đã được sử dụng!");return}codes.push(c);beli+=rewards[c];updateUI();toast(`Nhận thành công ${rewards[c].toLocaleString("vi-VN")} Beli!`);save()}else toast("Lệnh không hợp lệ. Xem code trong mục 🎁")}
$("chatForm").onsubmit=e=>{e.preventDefault();const v=$("chatInput").value.trim();if(!v)return;if(v.startsWith("/"))command(v);else if(socket)socket.emit("chat",{message:v});$("chatInput").value=""};
async function save(){if(!player)return;try{await fetch("/api/save",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:player.username,level,beli,fruit,codes,x:hero?hero.position.x*10:180,y:hero?hero.position.z*10:220,island})})}catch{}}
$("logout").onclick=async()=>{await save();if(socket)socket.disconnect();renderer?.setAnimationLoop(null);$("game").classList.add("hidden");$("auth").classList.remove("hidden");$("password").value=""};window.addEventListener("beforeunload",save);


// Touch controls for phones and tablets
const touchMap={forward:"KeyW",back:"KeyS",left:"KeyA",right:"KeyD"};
document.querySelectorAll("[data-touch]").forEach(btn=>{
 const code=touchMap[btn.dataset.touch];
 const down=e=>{e.preventDefault();keys[code]=true};
 const up=e=>{e.preventDefault();keys[code]=false};
 btn.addEventListener("pointerdown",down);btn.addEventListener("pointerup",up);
 btn.addEventListener("pointercancel",up);btn.addEventListener("pointerleave",up);
});
function bindHoldButton(el,code){
 const down=e=>{e.preventDefault();keys[code]=true};
 const up=e=>{e.preventDefault();keys[code]=false};
 el.addEventListener("pointerdown",down);el.addEventListener("pointerup",up);
 el.addEventListener("pointercancel",up);el.addEventListener("pointerleave",up);
}
$("touchAttack").addEventListener("pointerdown",e=>{e.preventDefault();attack()});
bindHoldButton($("touchRun"),"ShiftLeft");
$("touchInteract").addEventListener("pointerdown",e=>{e.preventDefault();interact()});

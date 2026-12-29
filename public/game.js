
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
let mode="login",player=null,socket=null,sessionToken=null,level=1,beli=0,fruit=null,codes=[],exp=0,expBoostUntil=0,kills=0,hp=100,energy=100,maxEnergy=100,maxHP=100,island="beginner",fruitMastery=0,fruitInventory=[],stats={"Cận chiến":0,"Phòng thủ":0,"Kiếm":0,"Trái ác quỷ":0},statPoints=0,raceUnlocks=[],fightingStyle="Võ Combat",race="Người",sword=null,abilities={},quests={},pvpEnabled=false;
let hasBoat=false,sailing=false,flyEnabled=false,fruitFlight=false,boatGroup=null,boatShopPosition=new THREE.Vector3(0,0,29),interiorMode=false,interiorGroup=null,houseDoorPosition=new THREE.Vector3(-13,0,-6.8);
let jumpVelocity=0,grounded=true,spaceTaps=[],dashTime=0,dashCooldown=0,dashVector=new THREE.Vector3(),walkPhase=0,dashCharges=0,underwaterTimer=0,wasInWater=false;
let characterSkin={skin:"#e8ad83",hair:"#302019",shirt:"#175b9a",pants:"#182c4c",hairStyle:"spiky",faceStyle:"normal"};let npcObjects=[];
let scene,camera,renderer,clock,hero,heroParts=[],worldGroup,enemyObjects=[],otherPlayers=new Map(),keys={},yaw=0,pitch=.25,dragging=false,lastX=0,lastY=0,attackTimer=0,moveTimer=0,enemyAttackCooldown=0;let voiceEnabled=false,speakerEnabled=true,localVoiceStream=null,voicePeers=new Map(),mutedVoiceUsers=new Set();
const fruitList=["Lửa","Nước","Cây","Đất","Nhựa","Buddha","Ánh Sáng","Rồng"];
const fruitIcons={"Lửa":"🔥","Nước":"💧","Cây":"🌳","Đất":"🪨","Nhựa":"🫧","Buddha":"🧘","Ánh Sáng":"✨","T-Rex":"🦖","Rồng":"🐉"};const fruitCatalog=[...fruitList,"T-Rex"];
const fruitRates=[14.22,16.59,4.74,10.90,33.18,4.74,15.16,.47];
const islands=[
 {id:"beginner",name:"Đảo Tân Thủ",color:"#32885b",level:"LV 1–12"},
 {id:"treasure",name:"Đảo Kho Báu",color:"#d9bd79",level:"LV 13–25"},
 {id:"candy",name:"Đảo Bánh Ngọt",color:"#e6a6c7",level:"LV 26–37"},
 {id:"dragon",name:"Đảo Rồng",color:"#a85c42",level:"LV 38–50"},
 {id:"ice",name:"Đảo Băng",color:"#8bcbdc",level:"LV 51–62"},
 {id:"sky",name:"Đảo Trên Mây",color:"#c4d6e9",level:"LV 63–75"},
 {id:"volcano",name:"Đảo Núi Lửa",color:"#a94b35",level:"LV 76–87"},
 {id:"mystery",name:"Đảo Bí Ẩn",color:"#65558c",level:"LV 88–100"}
];
const islandNames=Object.fromEntries(islands.map(i=>[i.id,i.name]));
let islandIndex=0,fruitPickup=null,skillCooldown=0;
const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
const mats={grass:mat("#32885b"),sand:mat("#d9bd79"),water:mat("#147ca8",.28),wood:mat("#69402a"),leaf:mat("#17613c"),stone:mat("#626b78"),gold:mat("#ffd45b"),skin:mat("#e8ad83"),shirt:mat("#175b9a"),pants:mat("#182c4c"),slime:mat("#49d8bb",.35),boss:mat("#702e4b"),armor:mat("#34465d"),glow:new THREE.MeshStandardMaterial({color:"#55dfff",emissive:"#087baf",emissiveIntensity:1.5}),dark:mat("#18212d")};
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2300)}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t===b));$("authSubmit").textContent=mode==="login"?"Vào game":"Tạo tài khoản";$("authError").textContent=""});
$("authForm").onsubmit=async e=>{e.preventDefault();$("authError").textContent="";try{const r=await fetch("/api/"+mode,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:$("username").value.trim(),password:$("password").value})});const d=await r.json();if(!r.ok)throw Error(d.error||"Có lỗi");if(mode==="register"){toast("Đăng ký thành công! Hãy đăng nhập.");document.querySelector('[data-mode="login"]').click();return}player=d.player;sessionToken=d.token;level=player.level||1;beli=player.beli||0;fruit=player.fruit||null;codes=player.codes||[];exp=player.exp||0;expBoostUntil=player.expBoostUntil||0;fruitMastery=player.fruitMastery||0;fruitInventory=Array.isArray(player.fruitInventory)?player.fruitInventory:[];stats={...stats,...(player.stats||{})};maxEnergy=Math.max(100,Number(player.maxEnergy)||100+(Number(stats["Cận chiến"])||0)*5);maxHP=100+(Number(stats["Phòng thủ"])||0)*5;hp=Number.isFinite(Number(player.hp))?Number(player.hp):maxHP;energy=Number.isFinite(Number(player.energy))?Number(player.energy):maxEnergy;statPoints=player.statPoints||0;fightingStyle=player.fightingStyle||"Võ Combat";race=player.race||"Người";raceUnlocks=Array.isArray(player.raceUnlocks)?player.raceUnlocks:[];sword=player.sword||null;abilities={...(player.abilities||{})};quests={...(player.quests||{})};pvpEnabled=!!player.pvpEnabled;characterSkin={...characterSkin,...(player.characterSkin||{})};hasBoat=!!player.hasBoat;island=player.island||"beginner";islandIndex=Math.max(0,islands.findIndex(i=>i.id===island));startGame()}catch(err){$("authError").textContent=err.message}};
function startGame(){$("auth").classList.add("hidden");$("game").classList.remove("hidden");$("playerName").textContent=player.username+(player.admin?" 👑 ADMIN":"");setup3D();updateUI();socket=io({auth:{token:sessionToken}});socket.on("connect",()=>socket.emit("join",{username:player.username,level,fruit,island,pvpEnabled}));socket.on("world",list=>list.forEach(p=>{if(p.id!==socket.id)addOther(p)}));socket.on("player-joined",p=>{addOther(p);chat(`${p.username} đã tham gia!`)});socket.on("player-moved",p=>{const o=otherPlayers.get(p.id);if(o){o.target.set(p.x/10,0,p.y/10);o.group.userData.island=p.island;o.island=p.island}});socket.on("player-profile",p=>{const o=otherPlayers.get(p.id);if(o){o.label.textContent=`${o.voiceEnabled?"🎙️ ":""}${p.username} · HP ${Math.round(o.hp??100)}`;if(o.hasSword!==!!p.sword||o.isAdmin!==!!p.admin){const old=o.group.position.clone();scene.remove(o.group);o.group=createCharacter(true,!!p.sword||!!p.admin);o.group.position.copy(old);scene.add(o.group);o.hasSword=!!p.sword;o.isAdmin=!!p.admin}}});socket.on("pvp-state",d=>{const o=otherPlayers.get(d.id);if(o)o.pvpEnabled=!!d.enabled});socket.on("voice-state",d=>{const o=otherPlayers.get(d.id);if(o){o.voiceEnabled=!!d.enabled;o.label.textContent=(d.enabled?"🎙️ ":"")+d.username+" · LV "+(o.level||1)}if(d.enabled&&voiceEnabled&&socket.id<d.id)createVoicePeer(d.id,true);if(!d.enabled)closeVoicePeer(d.id)});socket.on("voice-signal",d=>handleVoiceSignal(d.from,d.signal));socket.on("player-health",d=>{const o=otherPlayers.get(d.id);if(o){o.hp=d.hp;o.label.textContent=`${o.voiceEnabled?"🎙️ ":""}${o.username||o.label.dataset.name} · HP ${Math.round(d.hp)}`}});socket.on("admin-role",d=>{player.admin=!!d.admin;$("playerName").textContent=player.username+(player.admin?" 👑 ADMIN":"");updateUI();toast("Bạn đã được cấp quyền Admin!")});socket.on("admin-progression",d=>{if(Number.isFinite(Number(d.maxEnergy))){player.maxEnergy=Number(d.maxEnergy);maxEnergy=Math.max(100+(Number(stats["Cận chiến"])||0)*5,player.maxEnergy);energy=maxEnergy}if(Number.isFinite(Number(d.fruitMastery))){player.fruitMastery=Number(d.fruitMastery);fruitMastery=player.fruitMastery}updateUI();save();toast("Admin đã cập nhật năng lượng/thông thạo!")});socket.on("pvp-damage",d=>{hp=Math.max(0,hp-(Number(d.damage)||8));updateUI();toast(`${d.from} đã tấn công bạn!`);if(hp<=0){setTimeout(()=>{hp=maxHP;hero.position.set(0,0,0);updateUI();toast("Bạn đã hồi sinh!")},1800)}});socket.on("player-left",id=>{const o=otherPlayers.get(id);if(o){scene.remove(o.group);otherPlayers.delete(id);closeVoicePeer(id);updateOnline()}});socket.on("chat",m=>chat(`${m.username}: ${m.message}`));socket.on("admin-effect",d=>{if(d.username===player.username&&d.kill){hp=0;updateUI();toast("Admin đã hạ bạn!");setTimeout(()=>{hp=maxHP;hero.position.set(0,0,0);updateUI();toast("Bạn đã hồi sinh!")},2500)}if(d.username===player.username&&typeof d.fly==="boolean"){flyEnabled=d.fly;toast(d.fly?"Admin đã bật Fly! Dùng Space/Ctrl để bay lên/xuống.":"Admin đã tắt Fly!")}});setInterval(save,12000);renderer.setAnimationLoop(animate)}
function setup3D(){
 scene=new THREE.Scene();scene.background=new THREE.Color("#72c8ed");scene.fog=new THREE.Fog("#72c8ed",110,390);
 camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,650);camera.position.set(0,6,9);
 renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;$("world").appendChild(renderer.domElement);
 clock=new THREE.Clock();scene.add(new THREE.HemisphereLight("#d9f4ff","#314b42",2.25));
 const ambient=new THREE.AmbientLight("#b7dfff",.35);scene.add(ambient);
 const sun=new THREE.DirectionalLight("#fff2d0",2.3);sun.position.set(-28,42,25);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-55;sun.shadow.camera.right=55;sun.shadow.camera.top=55;sun.shadow.camera.bottom=-55;sun.shadow.bias=-0.00025;scene.add(sun);
 buildIsland();hero=createCharacter(false);hero.position.set(0,0,0);scene.add(hero);
 camera.position.set(0,5,8);camera.lookAt(hero.position);
 const el=renderer.domElement;el.style.touchAction="none";el.addEventListener("pointerdown",e=>{if(e.button===2||e.button===0){dragging=true;lastX=e.clientX;lastY=e.clientY;el.setPointerCapture(e.pointerId)}});el.addEventListener("pointermove",e=>{if(dragging){yaw-=(e.clientX-lastX)*.006;pitch=Math.max(-.15,Math.min(.75,pitch+(e.clientY-lastY)*.004));lastX=e.clientX;lastY=e.clientY}});el.addEventListener("pointerup",()=>dragging=false);el.addEventListener("contextmenu",e=>e.preventDefault());el.addEventListener("click",()=>attack());
 window.addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
}
function box(parent,w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function sphere(parent,r,material,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;parent.add(m);return m}
function buildHouseInterior(){
 if(interiorGroup)scene.remove(interiorGroup);
 interiorGroup=new THREE.Group();interiorGroup.visible=false;scene.add(interiorGroup);
 // Mỗi đảo có bảng màu và đồ trang trí riêng trong căn nhà của đảo đó.
 const themes=[
  {wall:'#ead7b5',floor:'#9b6946',wood:'#704326',fabric:'#4c8fbd',rug:'#a94e45',light:'#ffd89a',accent:'#d5ad68'},
  {wall:'#e7d1a5',floor:'#8a6039',wood:'#62401f',fabric:'#c69a4d',rug:'#b47b35',light:'#ffe0a0',accent:'#e4b64d'},
  {wall:'#ffe0ef',floor:'#c77fa5',wood:'#8b4d70',fabric:'#f08ab8',rug:'#d85e9c',light:'#ffd6ef',accent:'#fff0a8'},
  {wall:'#d9a18a',floor:'#714333',wood:'#4d2923',fabric:'#b84d3e',rug:'#9d342c',light:'#ffb27c',accent:'#f0a04a'},
  {wall:'#d9f3f8',floor:'#6599aa',wood:'#416b7d',fabric:'#bcecf5',rug:'#75c9df',light:'#c9f4ff',accent:'#efffff'},
  {wall:'#e9efff',floor:'#8c9fc7',wood:'#596c99',fabric:'#c7d5ff',rug:'#a8b8e8',light:'#dce6ff',accent:'#fff4b8'},
  {wall:'#e9b09a',floor:'#65352d',wood:'#47231f',fabric:'#d66b45',rug:'#b9432e',light:'#ff8a45',accent:'#ffc15c'},
  {wall:'#c7b6e4',floor:'#51436e',wood:'#342849',fabric:'#9278bd',rug:'#69518f',light:'#d7b8ff',accent:'#b9a0ef'}
 ];
 const t=themes[islandIndex]||themes[0],wall=mat(t.wall),floor=mat(t.floor),wood=mat(t.wood),fabric=mat(t.fabric),white=mat('#f7f0e6'),dark=mat('#30252a'),accent=mat(t.accent);
 // Căn nhà rộng, có cửa chính ở phía trước và cửa sổ hai bên.
 box(interiorGroup,12,.35,10,floor,0,-.2,0);
 box(interiorGroup,12,4,.35,wall,0,1.8,-5);
 box(interiorGroup,.35,4,10,wall,-6,1.8,0);box(interiorGroup,.35,4,10,wall,6,1.8,0);
 box(interiorGroup,3.9,4,.35,wall,-4.05,1.8,5);box(interiorGroup,3.9,4,.35,wall,4.05,1.8,5);
 // Khung cửa và hai cửa sổ có khung gỗ.
 box(interiorGroup,2.15,.18,.25,wood,0,2.65,4.86);box(interiorGroup,.18,2.7,.25,wood,-1.05,1.25,4.86);box(interiorGroup,.18,2.7,.25,wood,1.05,1.25,4.86);
 box(interiorGroup,1.9,2.55,.16,wood,0,1.2,4.82);box(interiorGroup,.12,2.6,.2,accent,.82,1.2,4.7);
 for(const x of [-3.5,3.5]){box(interiorGroup,2.1,1.35,.14,mat('#8ed8ee'),x,2.35,-4.78);box(interiorGroup,2.25,.13,.2,wood,x,2.35,-4.65);box(interiorGroup,.12,1.4,.2,wood,x,2.35,-4.65)}
 // Nội thất cơ bản: giường, bàn, ghế, tủ, đèn và thảm.
 box(interiorGroup,3.2,.45,2.1,wood,-3.3,.18,-2.5);box(interiorGroup,3,.28,1.9,fabric,-3.3,.52,-2.5);box(interiorGroup,1.1,.28,.75,white,-4.1,.78,-3.05);
 box(interiorGroup,2.5,.18,1.2,wood,3.1,1.15,-2.8);for(const x of [2.1,4.1])for(const z of [-3.2,-2.4])box(interiorGroup,.16,1,.16,dark,x,.5,z);
 box(interiorGroup,.65,.9,.65,wood,2.6,.55,-.9);box(interiorGroup,.65,.9,.65,wood,3.6,.55,-.9);box(interiorGroup,2.8,2.8,1.2,wood,4.7,1.2,2.7);box(interiorGroup,2.4,1.8,.12,accent,4.7,1.3,2.05);
 const rug=new THREE.Mesh(new THREE.PlaneGeometry(4,3),mat(t.rug));rug.rotation.x=-Math.PI/2;rug.position.set(0,.005,1);interiorGroup.add(rug);
 const lamp=new THREE.PointLight(t.light,1.35,18);lamp.position.set(0,3.2,0);interiorGroup.add(lamp);
 // Vật trang trí đặc trưng, giúp nội thất 8 đảo không bị giống nhau.
 if(islandIndex===0){box(interiorGroup,1.8,1.8,.25,mat('#3c8056'),0,2.5,-4.65);box(interiorGroup,.35,2,.35,mat('#b88b52'),0,1,0);}
 if(islandIndex===1){for(let i=0;i<3;i++){const gem=sphere(interiorGroup,.48,mat(['#e8c34e','#4ac6bd','#b78cff'][i]),-1.8+i*1.8,.8,-4.2,.8,1.2,.8)}box(interiorGroup,2.4,.55,1.1,mat('#a77a36'),0,.2,2.1)}
 if(islandIndex===2){for(let i=0;i<5;i++)sphere(interiorGroup,.35,mat(['#ff80b5','#ffe17a','#9edcff'][i%3]),-2+i,2.2,-4.25,.9,.8,.9);box(interiorGroup,1.4,.7,1.2,mat('#f6a2c6'),0,.35,2.4)}
 if(islandIndex===3){const dragon=sphere(interiorGroup,.9,mat('#b83b32'),0,2.1,-4.15,1.4,.7,.6);sphere(interiorGroup,.35,accent,0,2.3,-3.55);box(interiorGroup,2,.18,.8,mat('#7a392d'),0,.15,2.2)}
 if(islandIndex===4){for(let i=0;i<4;i++)sphere(interiorGroup,.42,mat('#e9fbff'),-2+i*1.3,1.9,-4.25,.8,1.2,.8);box(interiorGroup,1.6,.7,1.2,mat('#b8e9f4'),0,.35,2.3)}
 if(islandIndex===5){for(let i=0;i<3;i++){const cloud=sphere(interiorGroup,.75,mat('#ffffff'),-1.3+i*1.3,2.1,-4.15,1.2,.65,.8)}box(interiorGroup,1.8,.2,1.1,mat('#718dc0'),0,.2,2.3)}
 if(islandIndex===6){for(let i=0;i<4;i++){const flame=sphere(interiorGroup,.32,mat('#ff6b32'),-1.8+i*1.2,1.4+(i%2)*.5,-4.2,.8,1.8,.8)}box(interiorGroup,2,.6,1.2,mat('#572b25'),0,.3,2.2)}
 if(islandIndex===7){for(let i=0;i<4;i++)box(interiorGroup,.45,.45,.45,mat(['#a58ad4','#6c5a9c','#c5b4ed','#554477'][i]),-1.8+i*1.2,1.1,-4.2);box(interiorGroup,1.8,1.2,.3,mat('#3d3157'),0,1.2,-4.55)}
}

function makeHouse(x,z,wall,roof,door,theme){
 const g=new THREE.Group();g.position.set(x,0,z);const w=mat(wall),r=mat(roof),d=mat(door);
 box(g,7,.35,6,w,0,.18,0);box(g,7,3.5,.35,w,0,1.9,-2.8);box(g,.35,3.5,6,w,-3.3,1.9,0);box(g,.35,3.5,6,w,3.3,1.9,0);box(g,2.4,3.5,.35,w,-2.3,1.9,2.8);box(g,2.4,3.5,.35,w,2.3,1.9,2.8);
 if(theme===4){const roof=new THREE.Mesh(new THREE.ConeGeometry(5,3,4),r);roof.position.y=5;roof.rotation.y=Math.PI/4;g.add(roof)}else if(theme===2){for(let k=0;k<3;k++){const cream=sphere(g,1,mat(k%2?"#fff0f5":"#ffe2ec"),-2+k*2,4.1,0,2.2,.7,2.2)} }else{const roof=new THREE.Mesh(new THREE.ConeGeometry(5,2.8,4),r);roof.position.y=4.8;roof.rotation.y=Math.PI/4;g.add(roof)}
 box(g,1.5,2.5,.16,d,0,1.35,2.95);for(const wx of [-2,2])box(g,1,.9,.15,mat(theme===4?"#9ce8f7":"#9bd8ee"),wx,2.2,2.95);worldGroup.add(g);return g;
}
function makeCandyTree(x,z){const trunk=box(worldGroup,.55,3,.55,mat("#d5a36b"),x,1.5,z);const crown=sphere(worldGroup,1,mat("#ff8ec7"),x,3.6,z,2.1,1.5,2.1);for(let i=0;i<3;i++)sphere(worldGroup,.28,mat("#fff0a8"),x-1+i,z+1,4,.6,.6,.6)}
function makeCakeHouse(x,z){const g=new THREE.Group();g.position.set(x,0,z);box(g,8,5,7,mat("#f4b7d0"),0,2.5,0);const frosting=new THREE.Mesh(new THREE.ConeGeometry(6.5,3,8),mat("#fff0f5"));frosting.position.y=6.3;g.add(frosting);for(let i=0;i<5;i++)sphere(g,.35,mat(["#ff6b9e","#ffe36b","#7bdcff"][i%3]),-3+i*1.5,5.2,2,.8,.4,.8);box(g,1.5,2.8,.18,mat("#9c4d76"),0,1.4,3.6);worldGroup.add(g)}
function makeIcePine(x,z){const trunk=box(worldGroup,.45,2,.45,mat("#8cabb7"),x,1,z);const crown=new THREE.Mesh(new THREE.ConeGeometry(2.1,6,7),mat("#e7fbff"));crown.position.set(x,4,z);worldGroup.add(crown)}
function makeDeadTree(x,z){box(worldGroup,.55,4,.55,mat("#403746"),x,2,z);for(let i=0;i<3;i++){const branch=box(worldGroup,.3,3,.3,mat("#51465a"),x+(i-1)*1.2,4,z);branch.rotation.z=(i-1)*.6}}
function addMountain(x,z,height,color){const m=new THREE.Mesh(new THREE.ConeGeometry(height*.72,height,9),mat(color));m.position.set(x,height/2-1,z);m.castShadow=true;m.receiveShadow=true;worldGroup.add(m);const snow=new THREE.Mesh(new THREE.ConeGeometry(height*.32,height*.34,9),mat(color==="#c8edf6"||color==="#e9fbff"?"#ffffff":"#66524b"));snow.position.set(x,height*.78-1,z);worldGroup.add(snow)}
function addWaterfall(x,z,drop){const water=new THREE.Mesh(new THREE.PlaneGeometry(5,19),mat("#6ed9ef",.25));water.position.set(x,8,z);worldGroup.add(water);box(worldGroup,7,1,7,mat("#6c5547"),x,17,z)}
function addCaveEntrance(x,y,z,color){const cave=new THREE.Mesh(new THREE.CylinderGeometry(4,4,1,20,1,true,0,Math.PI),mat(color));cave.rotation.x=Math.PI/2;cave.position.set(x,2,z);worldGroup.add(cave);box(worldGroup,9,1,2,mat("#4d454c"),x,.5,z+1)}
function addRuin(x,z){const stone=mat("#8a7b92");box(worldGroup,22,1,15,stone,x,.4,z);for(const px of [-9,-3,3,9]){box(worldGroup,1.5,8,1.5,stone,x+px,4,z-6);box(worldGroup,1.5,8,1.5,stone,x+px,4,z+6)}box(worldGroup,24,1.5,2,stone,x,8,z-6)}

function buildIsland(){
 if(worldGroup)scene.remove(worldGroup);npcObjects.forEach(n=>{scene.remove(n);n.userData.label?.remove()});npcObjects=[];worldGroup=new THREE.Group();scene.add(worldGroup);
 const islandData=islands[islandIndex]||islands[0];
 buildHouseInterior();const doorSpots=[[-22,-12],[-22,-12],[-22,-12],[-30,20],[-29,15],[0,-20],[-30,23],[-30,21]];houseDoorPosition.set(doorSpots[islandIndex][0],0,doorSpots[islandIndex][1]);
 const ocean=new THREE.Mesh(new THREE.PlaneGeometry(1600,1600),mats.water);ocean.rotation.x=-Math.PI/2;ocean.position.y=-2.45;worldGroup.add(ocean);
 // Những đảo xa hiện trên đường chân trời để người chơi nhìn thấy quần đảo xung quanh.
 const farIslands=[
  [-145,-95,22,"#32885b",0], [155,-125,25,"#d9bd79",1], [-185,75,23,"#e6a6c7",2],
  [115,185,28,"#a85c42",3], [225,35,24,"#8bcbdc",4], [-65,220,25,"#c4d6e9",5], [235,-205,26,"#a94b35",6]
 ];
 farIslands.forEach(([fx,fz,r,col,kind])=>{
  const base=new THREE.Mesh(new THREE.CylinderGeometry(r*.88,r*1.18,5,48),mat(col));base.position.set(fx,-1.4,fz);base.receiveShadow=true;worldGroup.add(base);
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(r*1.04,r*1.2,1.2,48),mats.sand);rim.position.set(fx,-3.7,fz);worldGroup.add(rim);
  if(kind===0){for(let t=0;t<5;t++){const tx=fx-12+t*6;const trunk=box(worldGroup,.7,4,.7,mats.wood,tx,1.2,fz+4);sphere(worldGroup,2.4,mats.leaf,tx,3.8,fz+4,1,1.1,1)} }
  if(kind===1){for(let t=0;t<3;t++){const tower=new THREE.Mesh(new THREE.CylinderGeometry(2,2.5,12,8),mat("#b89a70"));tower.position.set(fx-9+t*9,5,fz-4);worldGroup.add(tower)}}
  if(kind===2){for(let t=0;t<4;t++){const cake=new THREE.Mesh(new THREE.CylinderGeometry(4,5,7,12),mat("#f3b4d0"));cake.position.set(fx-10+t*7,2,fz);worldGroup.add(cake);const icing=new THREE.Mesh(new THREE.ConeGeometry(5,3,12),mat("#fff0f5"));icing.position.set(fx-10+t*7,7,fz);worldGroup.add(icing)}}
  if(kind===3){const peak=new THREE.Mesh(new THREE.ConeGeometry(16,28,9),mat("#86523f"));peak.position.set(fx,12,fz);worldGroup.add(peak)}
  if(kind===4){for(let t=0;t<3;t++){const peak=new THREE.Mesh(new THREE.ConeGeometry(8,19,8),mat("#e9fbff"));peak.position.set(fx-10+t*10,8,fz);worldGroup.add(peak)}}
  if(kind===5){const castle=new THREE.Mesh(new THREE.BoxGeometry(17,13,13),mat("#7e91b7"));castle.position.set(fx,8,fz);worldGroup.add(castle);for(let t=0;t<3;t++){const cloud=sphere(worldGroup,1,mat("#ffffff"),fx-10+t*10,-1,fz+12,6,2.4,4)}}
  if(kind===6){const volcano=new THREE.Mesh(new THREE.ConeGeometry(16,28,9),mat("#472b28"));volcano.position.set(fx,12,fz);worldGroup.add(volcano);const lava=sphere(worldGroup,1,mat("#ff572b"),fx,24,fz,3,.45,3)}
 });
 const groundMat=mat(islandData.color);
 // Mỗi đảo dùng địa hình riêng: nền đồi không đều và các mốc địa hình dễ nhận biết.
 const groundGeo=new THREE.SphereGeometry(1,96,48);
 const positions=groundGeo.attributes.position;
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
  const ridge=1+.045*Math.sin(x*7+islandIndex)*Math.cos(z*6-islandIndex);
  positions.setXYZ(i,x*62*ridge,y*1.6,z*58*ridge);
 }
 groundGeo.computeVertexNormals();const ground=new THREE.Mesh(groundGeo,groundMat);ground.position.y=-1.7;ground.receiveShadow=true;ground.castShadow=true;worldGroup.add(ground);
 const shore=new THREE.Mesh(new THREE.CylinderGeometry(64,70,2,96),mats.sand);shore.position.y=-2.8;worldGroup.add(shore);
 const pathMat=mat(islandIndex===4?"#d9f4fa":islandIndex===6?"#4b2922":islandIndex===7?"#777080":"#c9b17a");
 const path=new THREE.Mesh(new THREE.BoxGeometry(8,.22,72),pathMat);path.position.set(0,.05,2);worldGroup.add(path);
 // Bố cục cây và công trình thay đổi theo từng hòn đảo.
 if(islandIndex===0){
  for(let i=0;i<20;i++){const a=i*Math.PI*2/20;makeTree(Math.cos(a)*43,Math.sin(a)*42,false)}
  for(const [x,z] of [[-28,-18],[-12,-25],[7,-25],[25,-16],[-29,7],[-12,18],[12,17],[29,8],[2,34]])makeHouse(x,z,"#b8794a","#a74737","#4a2c1b",0);
  const mill=new THREE.Group();mill.position.set(31,0,17);box(mill,2,7,2,mat("#a97845"),0,3.5,0);const cap=new THREE.Mesh(new THREE.ConeGeometry(3,2.5,4),mat("#9c3c31"));cap.position.y=8;mill.add(cap);for(let i=0;i<4;i++){const blade=box(mill,.55,7,.3,mat("#e8d7a9"),0,8,0);blade.rotation.z=i*Math.PI/2}worldGroup.add(mill);
 }else if(islandIndex===1){
  for(let i=0;i<12;i++){const a=i*Math.PI/6;makeTree(Math.cos(a)*48,Math.sin(a)*45,true)}
  for(const [x,z] of [[-29,-20],[-13,-25],[5,-25],[24,-19],[-30,8],[-14,17],[10,18],[28,10],[0,34]])makeHouse(x,z,"#c29a61","#745033","#392719",1);
  for(const x of [-12,12]){box(worldGroup,2,8,2,mat("#ad9a79"),x,4,-35);const cap=new THREE.Mesh(new THREE.ConeGeometry(4,3,4),mat("#806344"));cap.position.set(x,9,-35);worldGroup.add(cap)}
  box(worldGroup,34,1,3,mat("#b69a72"),0,.4,-39);for(const x of [-17,17])box(worldGroup,2,8,2,mat("#a98d65"),x,4,-39);
 }else if(islandIndex===2){
  for(let i=0;i<14;i++){const a=i*Math.PI*2/14;makeCandyTree(Math.cos(a)*43,Math.sin(a)*39)}
  for(const [x,z] of [[-28,-18],[-13,-26],[4,-25],[23,-17],[-29,8],[-13,18],[9,19],[27,9],[0,35]])makeCakeHouse(x,z);
  for(let i=0;i<5;i++){const lollipop=sphere(worldGroup,1,mat(["#ff77b7","#ffe36b","#8bdfff"][i%3]),-38+i*18,2,32,.75,2.8,.75);const stick=box(worldGroup,.25,4,.25,mat("#f4e6d0"),-38+i*18,-.3,32)}
 }else if(islandIndex===3){
  for(let i=0;i<18;i++){const a=i*Math.PI*2/18;makeTree(Math.cos(a)*45,Math.sin(a)*43,false)}
  addMountain(0,0,23,"#81503d");addWaterfall(12,7,-13);addCaveEntrance(-25,0,-25,"#241b1b");
  for(const [x,z] of [[-31,18],[29,20],[-22,-34],[0,37],[-36,-12],[35,-15],[12,-38]])makeHouse(x,z,"#956044","#4e2b25","#291b18",3);
 }else if(islandIndex===4){
  for(let i=0;i<16;i++){const a=i*Math.PI/8;makeIcePine(Math.cos(a)*44,Math.sin(a)*42)}
  addMountain(-20,-18,18,"#c8edf6");addMountain(18,-30,24,"#e9fbff");
  const lake=new THREE.Mesh(new THREE.CircleGeometry(17,48),mat("#a9e6f3",.2));lake.rotation.x=-Math.PI/2;lake.position.set(4,.2,10);worldGroup.add(lake);
  for(const [x,z] of [[-31,12],[-17,27],[5,29],[24,20],[32,2],[-27,-25],[0,-39],[27,-30]])makeHouse(x,z,"#c4e6ee","#5d9bb2","#31586c",4);
  box(worldGroup,3,.5,28,mat("#bdebf5"),4,.35,10);
 }else if(islandIndex===5){
  // Các mảng đảo nổi có bệ đá, cầu nối và thác mây.
  for(const [x,y,z,r] of [[-27,3,-15,15],[0,8,-28,19],[28,5,-12,15],[-8,2,20,17]]){const rock=new THREE.Mesh(new THREE.CylinderGeometry(r*.85,r*1.1,5,9),mat("#8298b8"));rock.position.set(x,y-3,z);worldGroup.add(rock);const top=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.9,1.2,12),mat("#c4d6e9"));top.position.set(x,y,z);worldGroup.add(top);for(let k=0;k<4;k++)sphere(worldGroup,1,mat("#ffffff"),x-5+k*3,y+1,z+4,.9,.55,.8)}
  box(worldGroup,4,.5,24,mat("#d8e7f5"),-12,5,-20);box(worldGroup,4,.5,22,mat("#d8e7f5"),14,6,-19);
  // Cụm nhà trên các đảo nổi: nhà mây và nhà đá có mái nhọn.
  for(const [x,y,z] of [[-27,3,-15],[0,8,-28],[28,5,-12],[-8,2,20]]){const home=new THREE.Group();home.position.set(x,y,z);box(home,7,4.2,6,mat("#dbe6f7"),0,2.1,0);box(home,1.5,2.6,.18,mat("#607da8"),0,1.3,3.08);const roof=new THREE.Mesh(new THREE.ConeGeometry(5.2,3.2,4),mat("#738bb7"));roof.position.y=5.8;roof.rotation.y=Math.PI/4;home.add(roof);worldGroup.add(home)}
  const castle=new THREE.Group();castle.position.set(0,9,-29);box(castle,18,10,13,mat("#718bb4"),0,5,0);for(const x of [-7,7])for(const z of [-5,5]){const tower=new THREE.Mesh(new THREE.CylinderGeometry(1.6,2,13,8),mat("#d6e2f3"));tower.position.set(x,6,z);castle.add(tower);const roof=new THREE.Mesh(new THREE.ConeGeometry(2.4,4,8),mat("#657fae"));roof.position.set(x,14,z);castle.add(roof)}worldGroup.add(castle);
 }else if(islandIndex===6){
  for(let i=0;i<12;i++){const a=i*Math.PI/6;const rock=sphere(worldGroup,1,mat("#382b2a"),Math.cos(a)*45,.3,Math.sin(a)*43,2.8,1.5,2.5)}
  addMountain(0,-5,29,"#392321");const lava=mat("#ff572b",.35);lava.emissive=new THREE.Color("#b52a12");lava.emissiveIntensity=.8;
  for(const [x,z,rot] of [[-7,5,-.25],[0,16,.1],[9,27,.28]]){const river=box(worldGroup,5,.35,25,lava,x,.1,z);river.rotation.y=rot}
  addCaveEntrance(27,0,-18,"#190f10");
  for(const [x,z] of [[-32,20],[29,19],[-26,-30],[0,38],[-38,-10],[35,-13],[12,-39]])makeHouse(x,z,"#51302b","#2b1b1a","#160f10",6);
 }else{
  for(let i=0;i<20;i++){const a=i*Math.PI/10;makeDeadTree(Math.cos(a)*43,Math.sin(a)*42)}
  const wall=mat("#6e6477");for(let i=0;i<16;i++){const a=i*Math.PI/8;const pillar=box(worldGroup,2.2,7,.9,wall,Math.cos(a)*31,3.3,Math.sin(a)*31);pillar.rotation.y=-a}
  addRuin(0,-8);addCaveEntrance(-25,0,23,"#17131e");
  for(const [x,z] of [[-32,18],[29,20],[-27,-28],[0,38],[-38,-10],[35,-13],[12,-39]])makeHouse(x,z,"#62576c","#393146","#201c2a",7);
 }
 // treasure chest / quest giver landmark
 const cx=island==="beginner"?8:0,cz=island==="beginner"?5:-9;
 box(worldGroup,1.8,1.1,1.2,mats.wood,cx,.55,cz);box(worldGroup,1.85,.18,1.25,mats.gold,cx,1.18,cz);box(worldGroup,.18,.5,.18,mats.gold,cx,1.25,cz);
 // rocks
 for(let i=0;i<18;i++){const a=i*2.4;const r=54;const rock=sphere(worldGroup,1,mats.stone,Math.cos(a)*r,.1,Math.sin(a)*r,1.3,.8,1);rock.rotation.z=.3}
 const islandMobs=["Slime","Peo","Kẹo Dẻo","Rồng Con","Người Tuyết","Mây Quỷ","Dung Nham","Bóng Ma"];const mobName=islandMobs[islandIndex]||`Quái ${islandData.name}`;const mobSpawns=islandIndex===5?[[8,-9],[-18,8],[18,-16],[-30,-22],[30,18],[5,34],[-42,0],[42,-4],[0,-42],[-36,34],[36,34],[-5,-50],[49,-18],[-49,-18]]:[[-22,-45],[22,-45],[-42,-27],[42,-27],[-50,0],[50,0],[-42,27],[42,27],[-22,45],[22,45],[-48,-12],[48,12],[-48,12],[48,-12]];mobSpawns.forEach(([x,z])=>addEnemy(x,z,mobName));
 // NPC nhiệm vụ có mô hình 3D, tên nổi và chuyển động tuần tra nhẹ
 // NPC theo nhiệm vụ đã chốt, mỗi người có vị trí và tương tác riêng.
 if(islandIndex===0){addNPC(-5,7,"Độ",islandIndex);addNPC(7,7,"Real Madrid",islandIndex);addNPC(17,4,"Vũ Đình Trọng Thắng",islandIndex);addNPC(-17,-5,"Thợ Rèn",islandIndex);addNPC(-38,26,"Người Gác Cổng",islandIndex);addNPC(38,-25,"Người Đốn Gỗ",islandIndex);addNPC(-4,-48,"Người Câu Cá",islandIndex);
  // Nhà thư viện nhỏ và Quân Buồn Ngủ nằm ôm gối, có chữ Zzz.
  const lib= new THREE.Group();lib.position.set(20,0,-16);box(lib,9,5,8,mat("#8c6245"),0,2.5,0);const roof=new THREE.Mesh(new THREE.ConeGeometry(7,3,4),mat("#425b78"));roof.position.set(0,6.3,0);roof.rotation.y=Math.PI/4;lib.add(roof);box(lib,2,3,.2,mat("#4a2c1b"),0,1.5,4.1);worldGroup.add(lib);addNPC(20,-11,"Quân Buồn Ngủ",islandIndex);const sleepy=npcObjects[npcObjects.length-1];sleepy.rotation.z=Math.PI/2;sleepy.position.y=.25;sleepy.userData.eyeLeft.scale.y=.12;sleepy.userData.eyeRight.scale.y=.12;sleepy.userData.leftArm.rotation.x=-1.1;sleepy.userData.rightArm.rotation.x=-1.1;const pillow=new THREE.Mesh(new THREE.BoxGeometry(1.7,.45,1.2),mat("#f4eee0"));pillow.position.set(20,.25,-11.8);worldGroup.add(pillow);sleepy.userData.label.textContent="💤 Quân Buồn Ngủ · Zzz"; }
 if(islandIndex===1){addNPC(-5,7,"Quân Bịp",islandIndex);addNPC(7,-5,"Bạn Của Tương Lai",islandIndex);addNPC(17,7,"Diệp",islandIndex);addNPC(-18,-12,"Ông Bán Kiếm",islandIndex);addNPC(-39,25,"Lính Gác Thành",islandIndex);addNPC(39,-24,"Thương Nhân Kho Báu",islandIndex);addNPC(0,-48,"Thuyền Trưởng",islandIndex);}
 if(islandIndex===2){addNPC(-5,7,"Minh Anh",islandIndex);addNPC(18,8,"Người Bán Kẹo",islandIndex);addNPC(-38,25,"Thợ Làm Bánh",islandIndex);addNPC(38,-24,"Người Trang Trí Bánh",islandIndex);addNPC(0,-48,"Người Thu Thập Kẹo",islandIndex);}
 if(islandIndex===3){addNPC(-18,28,"Tân Phát",islandIndex);addNPC(20,29,"Mơ",islandIndex);addNPC(-43,-27,"Thợ Săn Rồng",islandIndex);addNPC(43,-27,"Người Canh Hang",islandIndex);addNPC(0,48,"Thầy Rèn Long Cốt",islandIndex);}
 if(islandIndex===4){addNPC(-18,28,"Vũ Đình Trọng Thắng",islandIndex);addNPC(18,28,"Người Gác Băng",islandIndex);addNPC(0,-42,"Thợ Săn Tuyết",islandIndex);addNPC(-42,5,"Người Trượt Băng",islandIndex);addNPC(42,8,"Thợ Khắc Băng",islandIndex);addNPC(0,45,"Người Giữ Hồ",islandIndex);}
 if(islandIndex===5){addNPC(-35,-15,"Người Gác Mây",islandIndex,3);addNPC(0,-20,"Thợ Săn Trên Mây",islandIndex,8);addNPC(35,-12,"Người Giữ Cầu Mây",islandIndex,5);addNPC(-8,20,"Người Nuôi Chim Mây",islandIndex,2);addNPC(20,-28,"Pháp Sư Trên Mây",islandIndex,8);addNPC(-25,-20,"Thợ Sửa Cầu",islandIndex,3);}
 if(islandIndex===6){addNPC(-45,5,"Người Gác Núi Lửa",islandIndex);addNPC(45,5,"Thợ Rèn Dung Nham",islandIndex);addNPC(0,-48,"Thợ Mỏ Dung Nham",islandIndex);addNPC(-38,30,"Nhà Địa Chất",islandIndex);addNPC(38,30,"Người Gác Dòng Lava",islandIndex);addNPC(0,48,"Người Cứu Hộ",islandIndex);}
 if(islandIndex===7){addNPC(-22,22,"Nhà Thám Hiểm Bí Ẩn",islandIndex);addNPC(22,22,"Người Giữ Kho Báu",islandIndex);addNPC(-22,-22,"Người Canh Phế Tích",islandIndex);addNPC(35,-28,"Nhà Khảo Cổ",islandIndex);addNPC(-40,5,"Người Gác Nghĩa Địa",islandIndex);addNPC(0,48,"Kẻ Săn Bóng Ma",islandIndex);}
 // Cầu cảng và cửa hàng thuyền ở bờ biển phía nam
 const dock=new THREE.Group();dock.position.set(0,-.05,49);dock.rotation.x=-.025;
 for(let i=0;i<7;i++)box(dock,2.2,.28,2.2,mats.wood,0,0,i*1.7);
 for(const x of [-1.05,1.05])for(let z of [0,5,10])box(dock,.25,1.6,.25,mats.wood,x,-.5,z);
 const sign=box(dock,3.2,1.3,.18,mats.wood,0,2.1,1.5);sign.rotation.x=-.12;
 box(dock,2.7,.16,.08,mats.gold,0,2.1,1.38);
 worldGroup.add(dock);
 // NPC bán thuyền
 const merchant=new THREE.Group();merchant.position.set(0,0,47);
 sphere(merchant,.43,mats.skin,0,1.9,0);box(merchant,.8,1,.5,mat("#d18a32"),0,1,0);
 box(merchant,.95,.18,.65,mats.gold,0,1.45,0);box(merchant,.12,.9,.12,mats.dark,-.48,1,0);
 sphere(merchant,.65,mat("#563a27"),0,2.45,0,1,.25,1);
 worldGroup.add(merchant);
 boatShopPosition.set(0,0,47);
 if(!boatGroup){boatGroup=new THREE.Group();const hull=box(boatGroup,2.4,.65,5.2,mat("#79421f"),0,.15,0);hull.rotation.x=.03;
 box(boatGroup,.18,3.6,.18,mat("#55351f"),0,2,0);const sail=new THREE.Mesh(new THREE.PlaneGeometry(2.5,2.7),mat("#f5e8c8",.7));sail.position.set(0,2.25,.1);boatGroup.add(sail);box(boatGroup,2.5,.12,.2,mats.gold,0,.55,0);boatGroup.visible=false;scene.add(boatGroup);}
 addEnemy(0,20,`BOSS ${islandData.name.toUpperCase()}`,true);
 spawnRandomFruit();
}
function spawnRandomFruit(){
 if(fruitPickup){scene.remove(fruitPickup);fruitPickup=null;}
 let roll=Math.random()*fruitRates.reduce((a,b)=>a+b,0),idx=0;
 for(let i=0;i<fruitRates.length;i++){roll-=fruitRates[i];if(roll<=0){idx=i;break}}
 const name=fruitList[idx];const g=new THREE.Group();
 const colors=["#ff623d","#32b9ed","#3aaf55","#987a56","#a8e8ed","#d5a7ff","#ffe86a","#b52d36"];
 const orb=new THREE.Mesh(new THREE.SphereGeometry(.72,24,20),new THREE.MeshStandardMaterial({color:colors[idx],roughness:.25,metalness:.15,emissive:colors[idx],emissiveIntensity:.18}));g.add(orb);
 for(let i=0;i<5;i++){const curl=new THREE.Mesh(new THREE.TorusGeometry(.22,.07,8,16),new THREE.MeshStandardMaterial({color:colors[idx]}));curl.position.set(Math.cos(i*1.25)*.48,Math.sin(i*1.25)*.48,.12);g.add(curl)}
 g.position.set(-12+Math.random()*24,.9,-12+Math.random()*24);g.userData={name};scene.add(g);fruitPickup=g;
}
function makeTree(x,z,palm=false){const g=new THREE.Group();g.position.set(x,0,z);box(g,.55,3,.55,mats.wood,0,1.5,0);if(palm){for(let i=0;i<6;i++){const leaf=sphere(g,1,mats.leaf,Math.cos(i*Math.PI/3)*1.5,3.2,Math.sin(i*Math.PI/3)*1.5,1.5,.18,.45);leaf.rotation.y=-i*Math.PI/3}}else{sphere(g,1.8,mats.leaf,0,3.4,0,1.1,1.3,1.1)}worldGroup.add(g)}
function createCharacter(other=true,hasSwordOverride=false){
 const g=new THREE.Group();const skinMat=mat(characterSkin.skin||"#e8ad83"),shirtMat=mat(other?"#d28c56":(characterSkin.shirt||"#175b9a")),pantsMat=mat(characterSkin.pants||"#182c4c");
 const capsule=(radius,length,material,x,y,z)=>{const m=new THREE.Mesh(new THREE.CapsuleGeometry(radius,length,5,12),material);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
 const body=capsule(.39,.45,shirtMat,0,1.35,0);body.scale.z=.78;sphere(g,.48,skinMat,0,2.2,0,1,.95,.9);
 const eyeLeft=sphere(g,.075,mat("#182a38"),-.16,2.25,.405),eyeRight=sphere(g,.075,mat("#182a38"),.16,2.25,.405);if(characterSkin.faceStyle==="happy"){eyeLeft.scale.y=.45;eyeRight.scale.y=.45;}if(characterSkin.faceStyle==="angry"){eyeLeft.rotation.z=.3;eyeRight.rotation.z=-.3;}sphere(g,.055,mat("#6b2933"),0,2.02,.445,1.5,.5,.6);
 const leftLeg=capsule(.15,.45,pantsMat,-.25,.48,0),rightLeg=capsule(.15,.45,pantsMat,.25,.48,0);
 const leftArm=capsule(.13,.48,skinMat,-.58,1.35,0),rightArm=capsule(.13,.48,skinMat,.58,1.35,0);leftArm.rotation.z=-.18;rightArm.rotation.z=.18;
 sphere(g,.32,mat(characterSkin.hair||"#302019"),0,2.57,-.04,1.25,.45,1);
 if(characterSkin.hairStyle==="long")box(g,.72,.8,.22,mat(characterSkin.hair||"#302019"),0,2.12,-.42);
 if(characterSkin.hairStyle==="spiky")for(let i=0;i<5;i++){const h=new THREE.Mesh(new THREE.ConeGeometry(.18,.55,6),mat(characterSkin.hair||"#302019"));h.position.set((i-2)*.16,2.85,-.02);g.add(h)}
 sphere(g,.32,mat("#26354d"),0,2.57,-.04,1.25,.45,1);
 box(g,.28,.32,.68,mats.armor,-.52,1.75,0).rotation.z=-.25;box(g,.28,.32,.68,mats.armor,.52,1.75,0).rotation.z=.25;
 const cape=new THREE.Mesh(new THREE.BoxGeometry(.72,1.15,.08),mat("#8e263e"));cape.position.set(0,1.25,-.34);cape.rotation.x=-.12;g.add(cape);
 box(g,.75,.16,.55,mats.gold,0,1.93,0);if(other?hasSwordOverride:(!!sword||!!player?.admin)){const blade=box(g,.13,1.55,.13,mats.glow,.82,1.35,.12);blade.rotation.z=-.5;box(g,.55,.14,.18,mats.gold,.82,.72,.12).rotation.z=-.5;}
 g.userData={body,leftLeg,rightLeg,leftArm,rightArm,eyeLeft,eyeRight};return g}
function addNPC(x,z,name,idx,y=0){
 // Đưa NPC ra vành ngoài, tránh đường chính và cụm nhà; giữ nguyên vị trí đảo nổi.
 if(islandIndex!==5){const len=Math.hypot(x,z)||1;if(len<43){x=x/len*45;z=z/len*45}if(Math.abs(x)<12&&z>-38&&z<42){x=x<0?-45:45;z=Math.sign(z||1)*12}}
 const g=createCharacter(true);g.scale.setScalar(.92);g.position.set(x,y,z);
 g.userData.npc=true;g.userData.baseX=x;g.userData.baseY=y;g.userData.baseZ=z;g.userData.phase=Math.random()*Math.PI*2;g.userData.npcName=name;
 const marker=new THREE.Mesh(new THREE.RingGeometry(.72,1.02,28),new THREE.MeshBasicMaterial({color:0xffd34e,side:THREE.DoubleSide}));marker.rotation.x=-Math.PI/2;marker.position.y=.035;g.add(marker);
 (worldGroup||scene).add(g);
 const label=document.createElement("div");label.textContent="🟡 "+name;label.style.cssText="position:fixed;color:#ffe6a6;font:bold 13px system-ui;text-shadow:0 2px 6px #000;pointer-events:none;z-index:5;white-space:nowrap";document.body.appendChild(label);g.userData.label=label;npcObjects.push(g);
}
function addEnemy(x,z,name,boss=false){
 const group=new THREE.Group();const themes=[{color:"#49d8bb",accent:"#d8ff82",shape:"slime"},{color:"#b78342",accent:"#f5d36d",shape:"peo"},{color:"#ee8ebd",accent:"#fff0a8",shape:"candy"},{color:"#a94332",accent:"#ffb14e",shape:"dragon"},{color:"#9ce8f4",accent:"#ffffff",shape:"ice"},{color:"#d7e6ff",accent:"#9c8cff",shape:"cloud"},{color:"#5d2722",accent:"#ff6b35",shape:"lava"},{color:"#65558c",accent:"#c7a7ff",shape:"shadow"}];
 const theme=themes[islandIndex]||themes[0],bodyMat=mat(boss?"#702e4b":theme.color),accentMat=mat(theme.accent);sphere(group,boss?1.25:.78,bodyMat,0,boss?1.2:.78,0,theme.shape==="ice"?.9:1.2,boss?1.1:.9,1);
 sphere(group,.12,mat("#fff"),-.25,boss?1.45:.95,.55);sphere(group,.12,mat("#fff"),.25,boss?1.45:.95,.55);sphere(group,.055,mat("#172b30"),-.25,boss?1.45:.95,.66);sphere(group,.055,mat("#172b30"),.25,boss?1.45:.95,.66);
 for(const side of [-1,1]){const horn=new THREE.Mesh(new THREE.ConeGeometry(boss?.25:.15,boss?1:.55,7),accentMat);horn.position.set(side*(boss?.78:.48),boss?2.15:1.35,-.05);horn.rotation.z=side*-.35;group.add(horn)}
 if(["ice","dragon","lava"].includes(theme.shape))for(let i=0;i<5;i++){const spike=new THREE.Mesh(new THREE.ConeGeometry(.18,.75,6),accentMat);spike.position.set((i-2)*.35,1.45,-.45);spike.rotation.x=-.5;group.add(spike)}
 if(theme.shape==="candy")for(let i=0;i<3;i++)sphere(group,.22,accentMat,(i-1)*.55,1.55,-.45);
 if(theme.shape==="peo")sphere(group,.42,accentMat,0,1.05,-.55,1.3,.8,.5);
 if(theme.shape==="cloud")for(let i=0;i<3;i++)sphere(group,.38,accentMat,(i-1)*.5,1.35,-.2);
 if(boss){const crown=new THREE.Mesh(new THREE.TorusGeometry(1.45,.12,8,32),accentMat);crown.rotation.x=Math.PI/2;crown.position.y=2.55;group.add(crown)}else sphere(group,.5,accentMat,0,1.05,-.15,1.2,.3,1.1);
 const levelScale=Math.max(1,Math.ceil(level/10));const islandScale=islandIndex;const monsterHp=boss?8+levelScale*2+islandScale*3:2+levelScale+islandScale;group.position.set(x,0,z);group.userData={name,hp:monsterHp,maxHp:monsterHp,alive:true,boss};scene.add(group);const label=document.createElement("div");label.textContent=(boss?"👑 ":"👾 ")+name;label.style.cssText="position:fixed;color:#fff;font:900 14px system-ui;text-shadow:0 2px 5px #000,0 0 8px #ff7a28;background:#24150dcc;border:1px solid #ffd36b;border-radius:8px;padding:3px 7px;pointer-events:none;z-index:6;white-space:nowrap";document.body.appendChild(label);group.userData.label=label;enemyObjects.push(group)
}
function addOther(p){if(otherPlayers.has(p.id))return;const group=createCharacter(true,!!p.sword||!!p.admin);group.position.set((p.x||180)/10,0,(p.y||220)/10);scene.add(group);const label=document.createElement("div");label.textContent=`${p.voiceEnabled?"🎙️ ":""}${p.username} · HP ${Math.round(p.hp??100)}`;label.dataset.name=p.username;label.style.cssText="position:fixed;color:white;font:12px system-ui;text-shadow:0 2px 5px #000;pointer-events:none;";document.body.appendChild(label);otherPlayers.set(p.id,{group,target:new THREE.Vector3(group.position.x,0,group.position.z),label,island:p.island||"beginner",pvpEnabled:!!p.pvpEnabled,voiceEnabled:!!p.voiceEnabled,level:p.level||1,username:p.username,hp:p.hp??100,hasSword:!!p.sword,isAdmin:!!p.admin});updateOnline()}
function updateOnline(){$("online").textContent=otherPlayers.size+1}
function updateUI(){
 if(socket?.connected)socket.emit("health",hp);
 maxHP=100+(Number(stats["Phòng thủ"])||0)*5;maxEnergy=Math.max(100+(Number(stats["Cận chiến"])||0)*5,Number(player?.maxEnergy)||0);hp=Math.min(hp,maxHP);energy=Math.min(energy,maxEnergy);
 $("level").textContent=level;if($("levelCap"))$("levelCap").textContent=player?.admin?"∞":"100";$("beli").textContent=beli.toLocaleString("vi-VN");$("fruitName").textContent=fruit||"Chưa có";$("masteryText").textContent=`${fruitMastery} thông thạo`;
 $("xpText").textContent=`${exp}/${level*100}`;$("xpBar").style.width=`${Math.min(100,exp/(level*100)*100)}%`;
 $("hpText").textContent=`${Math.max(0,Math.round(hp))}/${maxHP}`;$("hpBar").style.width=Math.max(0,hp/maxHP*100)+"%";
 $("energyText").textContent=`${Math.round(energy)}/${maxEnergy}`;$("energyBar").style.width=(energy/maxEnergy*100)+"%";
 $("islandName").textContent=`Sea ${islandIndex<4?1:2} · ${islandNames[island]||islandNames.beginner} · ${islands[islandIndex].level}`;$("islandBtn").textContent=`${islandIndex+1}/8 · ${islandNames[island]} · Ra biển · thuyền/G bay bằng trái`;
 $("kills").textContent=`${kills%3}/3`;if($("quest")){const activeQuest=[["do","Độ",5],["diep","Diệp",5],["minhAnh","Minh Anh",10],["tanPhat","Tân Phát",10]].find(([k])=>quests[k]?.active);$("quest").textContent=activeQuest?`${activeQuest[1]}: ${quests[activeQuest[0]].count||0}/${activeQuest[2]}`:"Đánh quái, tìm trái và khám phá 8 đảo";}if($("pvpBtn"))$("pvpBtn").textContent=`⚔️ PvP: ${pvpEnabled?"Bật":"Tắt"}`;if($("raceText"))$("raceText").textContent=race;if($("styleText"))$("styleText").textContent=fightingStyle;if($("swordText"))$("swordText").textContent=sword||"Chưa có";$("fruitCount").textContent=`${fruitInventory.length}/9`;
 $("fruitInventory").innerHTML=fruitCatalog.map(n=>`<span class="fruit-chip ${fruitInventory.includes(n)?"owned":""}" title="${n}">${fruitIcons[n]}<small>${n}</small></span>`).join("");
 $("skillZ").classList.toggle("locked",fruitMastery<1);$("skillX").classList.toggle("locked",fruitMastery<10);$("skillC").classList.toggle("locked",fruitMastery<30);$("skillV").classList.toggle("locked",fruitMastery<50);if($("skillF"))$("skillF").classList.toggle("locked",fruitMastery<100);if($("statPoints"))$("statPoints").textContent=statPoints;
}

function gainExp(n){if(Date.now()<expBoostUntil)n*=2;exp+=n;let leveled=false;while((player?.admin||level<100)&&exp>=level*100){exp-=level*100;level++;leveled=true;beli+=250;statPoints+=3;toast(`Lên cấp ${level}! +3 điểm chỉ số, +250 Beli`);if(level===11)toast("Bạn đã đủ cấp để khám phá biển!")}updateUI();if(socket)socket.emit("profile",{level,fruit,sword});if(leveled)save()}
function attack(){if(!hero||attackTimer>0)return;attackTimer=.42;const target=enemyObjects.filter(e=>e.userData.alive&&e.position.distanceTo(hero.position)<3.5).sort((a,b)=>a.position.distanceTo(hero.position)-b.position.distanceTo(hero.position))[0];if(!target){const rival=[...otherPlayers.entries()].find(([id,o])=>o.island===island&&o.pvpEnabled&&pvpEnabled&&o.group.position.distanceTo(hero.position)<3.8);if(rival){socket?.emit("pvp-attack",{targetId:rival[0]});toast(`Tấn công người chơi ${rival[1].label.textContent}!`);return}toast("Không có quái hoặc người chơi bật PvP ở gần!");return}target.userData.hp-=(sword?1+Math.floor((stats["Kiếm"]||0)/10):1+Math.floor((stats["Cận chiến"]||0)/10))+(abilities.armament?1:0)+(fruit==="Nhựa"&&target.userData.hp/target.userData.maxHp<.5?Math.ceil((1-target.userData.hp/target.userData.maxHp)*4):0);target.scale.setScalar(1.16);setTimeout(()=>target.scale.setScalar(1),100);if(fruit){fruitMastery=Math.min(100000,fruitMastery+1);updateUI();save()}if(target.userData.hp<=0){target.userData.alive=false;const respawnPos=target.position.clone(),respawnName=target.userData.name,wasBoss=!!target.userData.boss,deadIsland=island;scene.remove(target);target.userData.label?.remove();recordEnemyKill();setTimeout(()=>{if(scene&&island===deadIsland)addEnemy(respawnPos.x,respawnPos.z,respawnName,wasBoss)},12000);beli+=island==="beginner"?45:100;gainExp(target.userData.boss?250:(island==="beginner"?35:65));if(kills%3===0){beli+=150;toast("Hoàn thành nhiệm vụ! +150 Beli")}updateUI();save();if(target.userData.boss)toast("Hạ BOSS KHO BÁU!")}else toast(`Đánh trúng ${target.userData.name}!`)}
function jump(){if(flyEnabled||fruitFlight||sailing)return;const now=performance.now();spaceTaps=spaceTaps.filter(t=>now-t<900);spaceTaps.push(now);if(spaceTaps.length>=3){jumpVelocity=abilities.highJump?20:15;spaceTaps=[];toast("NHẢY CAO!")}else if(grounded){jumpVelocity=abilities.highJump?14:8.5;grounded=false}}
function dash(){if(!hero||dashCooldown>0||energy<18||dashCharges>=3){toast("Đã lướt 3 lần hoặc thiếu năng lượng. Chờ hồi nhé!");return}let forward=0,side=0;if(keys.KeyW||keys.ArrowUp)forward++;if(keys.KeyS||keys.ArrowDown)forward--;if(keys.KeyA||keys.ArrowLeft)side--;if(keys.KeyD||keys.ArrowRight)side++;const v=(forward||side)?new THREE.Vector3(side,0,-forward).normalize().applyAxisAngle(new THREE.Vector3(0,1,0),yaw):new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));dashVector.copy(v);dashTime=.22;dashCooldown=.7;energy-=18;dashCharges++;toast(`LƯỚT ${dashCharges}/3`);updateUI()}
function separateWorldLabels(){const labels=[...npcObjects,...enemyObjects].map(o=>o.userData.label).filter(l=>l&&l.style.display!=="none");labels.sort((a,b)=>(parseFloat(a.style.left)||0)-(parseFloat(b.style.left)||0));const placed=[];for(const label of labels){const x=parseFloat(label.style.left)||0,baseY=parseFloat(label.style.top)||0;let y=baseY,tries=0;const w=label.offsetWidth||90,h=label.offsetHeight||22;while(placed.some(p=>Math.abs(p.x-x)<(p.w+w)/2+8&&Math.abs(p.y-y)<Math.max(p.h,h)+5)&&tries<8){y-=h+5;tries++}label.style.top=`${y}px`;placed.push({x,y,w,h})}}
function animate(){const dt=Math.min(clock.getDelta(),.05);if(attackTimer>0)attackTimer-=dt;if(enemyAttackCooldown>0)enemyAttackCooldown-=dt;if(skillCooldown>0)skillCooldown-=dt;if(dashCooldown>0)dashCooldown=Math.max(0,dashCooldown-dt);energy=Math.min(maxEnergy,energy+dt*5);if(energy>=90)dashCharges=0;const waterZone=!interiorMode&&Math.hypot(hero.position.x,hero.position.z)>64&&!sailing&&!fruitFlight&&!flyEnabled;if(waterZone){hero.position.y=keys.ControlLeft||keys.ControlRight?-2.45:-0.85;jumpVelocity=0;grounded=false;if(!wasInWater)toast("🌊 Bạn đã xuống nước! Mất 5 HP mỗi giây, hãy bơi về đảo!");}else if(!sailing&&hero.position.y>=-1.5)hp=Math.min(maxHP,hp+dt*.8);if(waterZone){underwaterTimer+=dt;if(underwaterTimer>=1){underwaterTimer-=1;hp=Math.max(0,hp-5);updateUI();if(hp<=0){hero.position.set(0,0,0);hero.position.y=0;hp=maxHP;underwaterTimer=0;toast("Bạn hết máu dưới nước và đã hồi sinh trên đảo!")}}}else underwaterTimer=0;wasInWater=waterZone;if(fruitPickup){fruitPickup.rotation.y+=dt*.8;fruitPickup.position.y=.9+Math.sin(clock.elapsedTime*2)*.18;if(hero.position.distanceTo(fruitPickup.position)<2.5){const found=fruitPickup.userData.name;if(!fruitInventory.includes(found))fruitInventory.push(found);fruit=found;fruitMastery=fruitMastery||0;scene.remove(fruitPickup);fruitPickup=null;toast(`Nhặt được trái ngẫu nhiên ${fruitIcons[found]} ${found}!`);updateUI();save();setTimeout(()=>{if(scene&&!fruitPickup)spawnRandomFruit()},60000)}}let forward=0,side=0;if(keys.KeyW||keys.ArrowUp)forward++;if(keys.KeyS||keys.ArrowDown)forward--;if(keys.KeyA||keys.ArrowLeft)side--;if(keys.KeyD||keys.ArrowRight)side++;const running=keys.ShiftLeft||keys.ShiftRight,speed=sailing?13:(waterZone?3.4:(running?9:5.5));if(flyEnabled||fruitFlight){if(keys.Space)hero.position.y=Math.min(18,hero.position.y+9*dt);if(keys.ControlLeft||keys.ControlRight)hero.position.y=Math.max(0,hero.position.y-9*dt)}else if(waterZone){hero.position.y=keys.ControlLeft||keys.ControlRight?-2.45:-0.85;grounded=false}else {if(!sailing){hero.position.y+=jumpVelocity*dt;jumpVelocity-=25*dt;if(hero.position.y<=0){hero.position.y=0;jumpVelocity=0;grounded=true}}else{hero.position.y=(keys.ControlLeft||keys.ControlRight)?-2.5:THREE.MathUtils.lerp(hero.position.y,0,.15);grounded=true}}if(dashTime>0&&!sailing){hero.position.addScaledVector(dashVector,24*dt);dashTime=Math.max(0,dashTime-dt)}if(fruitFlight){energy=Math.max(0,energy-dt*7);if(energy<=0){fruitFlight=false;toast("Hết năng lượng, đã dừng bay bằng trái!")}}
 if(forward||side){const v=new THREE.Vector3(side,0,-forward).normalize().applyAxisAngle(new THREE.Vector3(0,1,0),yaw);hero.position.addScaledVector(v,speed*dt);hero.position.x=THREE.MathUtils.clamp(hero.position.x,-260,260);hero.position.z=THREE.MathUtils.clamp(hero.position.z,-260,260);hero.rotation.y=Math.atan2(v.x,v.z);if((sailing||fruitFlight)&&(Math.abs(hero.position.x)>72||Math.abs(hero.position.z)>72)){travelToIsland(hero.position.x>=72?1:hero.position.x<=-72?-1:hero.position.z>=72?1:-1)}
 if(socket&&moveTimer<=0){socket.emit("move",{x:hero.position.x*10,y:hero.position.z*10,island});moveTimer=.09}}moveTimer-=dt;
 if(boatGroup){boatGroup.visible=sailing; if(sailing){boatGroup.position.copy(hero.position);boatGroup.position.y=-.15;boatGroup.rotation.y=hero.rotation.y;}}
 const offset=new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch)+.12,Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(9);const target=hero.position.clone().add(new THREE.Vector3(0,1.2,0));camera.position.lerp(target.clone().add(offset),1-Math.pow(.001,dt));camera.lookAt(target);
 for(const [id,o] of otherPlayers){o.group.visible=o.island===island;if(o.group.visible){o.group.position.lerp(o.target,.18);o.label.style.display="block";const v=o.group.position.clone().add(new THREE.Vector3(0,3,0)).project(camera);o.label.style.left=((v.x*.5+.5)*innerWidth)+"px";o.label.style.top=((-v.y*.5+.5)*innerHeight)+"px";o.label.style.transform="translate(-50%,-100%)"}else o.label.style.display="none"}
 enemyObjects.forEach((e,i)=>{if(e.userData.alive){e.position.y=Math.sin(clock.elapsedTime*2+i)*.12;e.lookAt(hero.position.x,e.position.y,hero.position.z);if(e.userData.label){const p=e.position.clone().add(new THREE.Vector3(0,e.userData.boss?3.5:2.6,0)).project(camera);e.userData.label.style.left=((p.x*.5+.5)*innerWidth)+"px";e.userData.label.style.top=((-p.y*.5+.5)*innerHeight)+"px";e.userData.label.style.display=(p.z>-1&&p.z<1)?"block":"none";}if(e.position.distanceTo(hero.position)<2.5&&enemyAttackCooldown<=0){hp=Math.max(0,hp-Math.max(1,5+Math.floor(level/15)+islandIndex*2-Math.floor((stats["Phòng thủ"]||0)/10)));enemyAttackCooldown=.9;updateUI();if(hp<=0){hp=maxHP;hero.position.set(0,0,0);toast("Bạn bị quái hạ và đã hồi sinh!")}}}});
 const moving=!!(forward||side||sailing);if(hero&&hero.userData.leftLeg){walkPhase+=dt*(waterZone?7:(moving?10:2));const swing=moving?Math.sin(walkPhase)*.48:0;if(waterZone){hero.userData.body.position.y=1.18+Math.sin(walkPhase*1.5)*.07;hero.userData.leftLeg.rotation.x=Math.sin(walkPhase)*.8;hero.userData.rightLeg.rotation.x=-Math.sin(walkPhase)*.8;hero.userData.leftArm.rotation.x=Math.cos(walkPhase)*.75;hero.userData.rightArm.rotation.x=-Math.cos(walkPhase)*.75}else{hero.userData.body.position.y=1.35;hero.userData.leftLeg.rotation.x=swing;hero.userData.rightLeg.rotation.x=-swing;hero.userData.leftArm.rotation.x=-swing*.65;hero.userData.rightArm.rotation.x=swing*.65}}
 npcObjects.forEach(n=>{const t=clock.elapsedTime+n.userData.phase;n.position.x=n.userData.baseX+Math.sin(t*.55)*1.15;n.position.z=n.userData.baseZ+Math.cos(t*.42)*.8;n.position.y=n.userData.baseY+.06+Math.abs(Math.sin(t*2))*.07;n.rotation.y=Math.sin(t*.55)*.55;if(n.userData.leftLeg){const step=Math.sin(t*3)*.22;n.userData.leftLeg.rotation.x=step;n.userData.rightLeg.rotation.x=-step;n.userData.leftArm.rotation.x=-step*.6;n.userData.rightArm.rotation.x=step*.6}if(n.userData.label){const v=n.position.clone().add(new THREE.Vector3(0,3.5,0)).project(camera);n.userData.label.style.left=((v.x*.5+.5)*innerWidth)+"px";n.userData.label.style.top=((-v.y*.5+.5)*innerHeight)+"px";n.userData.label.style.transform="translate(-50%,-100%)"}});separateWorldLabels();renderer.render(scene,camera)}
window.addEventListener("keydown",e=>{
 const target=e.target;const typing=target&&(target.matches("input,textarea,select")||target.isContentEditable);
 if(typing)return;
 if(e.code==="KeyG"&&!e.repeat){if(!fruit){toast("Bạn cần trang bị trái ác quỷ để bay!")}else if(energy<20){toast("Không đủ năng lượng để bay!")}else{fruitFlight=!fruitFlight;sailing=false;toast(fruitFlight?"Đã kích hoạt di chuyển bằng trái! WASD để bay, Space lên, Ctrl xuống.":"Đã dừng di chuyển bằng trái.")}}
 if(e.code==="Space"){e.preventDefault();if(!e.repeat){if(flyEnabled||fruitFlight)keys.Space=true;else jump()}}else keys[e.code]=true;
 if(e.code==="KeyQ"&&!e.repeat)dash();if(e.code==="KeyE"&&!e.repeat)interact();if(["KeyZ","KeyX","KeyC","KeyV","KeyF"].includes(e.code)&&!e.repeat)useFruitSkill(e.code)
});
window.addEventListener("keyup",e=>{const target=e.target;if(target&&(target.matches("input,textarea,select")||target.isContentEditable))return;keys[e.code]=false});
const fruitPrices={"Lửa":3000,"Nước":2999,"Cây":8000,"Đất":10000,"Nhựa":1,"Ánh Sáng":750000,"Buddha":1200000,"T-Rex":2000000,"Rồng":15000000};
const fruitRollNames=["Lửa","Nước","Cây","Đất","Nhựa","Buddha","Ánh Sáng","Rồng"];
function npcDialog(name){
 if(name==="Quân Buồn Ngủ")return showNpcModal(`<h2>💤 Quân Buồn Ngủ – Thư viện</h2><p>Xin chào... Zzz... Đây là hướng dẫn chơi:</p><ol><li>WASD di chuyển, chuột xoay camera.</li><li>Space nhảy; nhấn Space 3 lần nhanh để nhảy cao.</li><li>Shift chạy, Q lướt tối đa 3 lần rồi chờ Energy hồi. Khi đi thuyền, giữ Ctrl để lặn xuống nước.</li><li>Trái Nước và Cây hồi 1 HP/giây dưới nước; các trái khác mất 5 HP/giây.</li><li>E tương tác với NPC, cửa hàng và rương.</li><li>Đánh quái nhận EXP/Beli, hoàn thành nhiệm vụ NPC để nhận thưởng.</li><li>Mỗi lần lên cấp nhận 3 điểm chỉ số.</li><li>Mua thuyền 1.500 Beli tại cầu cảng để đi giữa 8 đảo.</li><li>Z/X/C/V/F dùng kỹ năng trái theo thông thạo.</li></ol>`);
 if(name==="Độ")return showNpcModal(`<h2>👋 Độ – Đảo Tân Thủ</h2><p>Nhiệm vụ: đánh bại <b>5 Slime</b> trên đảo Tân Thủ.</p><p>Phần thưởng: <b>500 Beli + 500 EXP</b>.</p><p>Tiến độ: ${quests.do?.count||0}/5 ${quests.do?.done?"· Đã hoàn thành":""}</p><button class="primary" data-action="quest" data-quest="do">${quests.do?.active?"Đang nhận nhiệm vụ":"Nhận nhiệm vụ"}</button><hr><p>WASD di chuyển · Space nhảy · Shift chạy · Q lướt · E tương tác.</p>`);
 if(name==="Quân Bịp")return showNpcModal(`<h2>🎲 Quân Bịp – Quay trái ác quỷ</h2><p>Quay ngẫu nhiên 1 trong 8 trái theo tỉ lệ: Lửa 14,22% · Nước 16,59% · Cây 4,74% · Đất 10,90% · Nhựa 33,18% · Buddha 4,74% · Ánh Sáng 15,16% · Rồng 0,47%. Mỗi lượt quay giá 500 Beli.</p><button class="primary" data-action="spin-fruit">🎲 Quay trái (500 Beli)</button><hr><h3>🛒 Cửa hàng trái</h3><div class="shop-list">${Object.entries(fruitPrices).map(([n,v])=>`<button data-action="buy-fruit" data-fruit="${n}">${fruitIcons[n]||"🍈"} ${n} · ${v.toLocaleString("vi-VN")} Beli</button>`).join("")}</div>`);
 if(name==="Diệp")return showNpcModal(`<h2>💰 Diệp – Đảo Kho Báu</h2><p>Nhiệm vụ: đánh bại <b>5 quái Peo</b> trên Đảo Kho Báu.</p><p>Phần thưởng: <b>500 Beli + 2.000 EXP</b>.</p><p>Tiến độ: ${quests.diep?.count||0}/5 ${quests.diep?.done?"· Đã hoàn thành":""}</p><button class="primary" data-action="quest" data-quest="diep">${quests.diep?.active?"Đang nhận nhiệm vụ":"Nhận nhiệm vụ"}</button>`);
 if(name==="Minh Anh")return showNpcModal(`<h2>🍰 Minh Anh – Đảo Bánh Ngọt</h2><p>Nhiệm vụ: đánh bại 10 Kẹo Dẻo. Phần thưởng: <b>3.600 Beli + 4.000 EXP</b>.</p><p>Tiến độ: ${quests.minhAnh?.count||0}/10 ${quests.minhAnh?.done?"· Đã hoàn thành":""}</p><button class="primary" data-action="quest" data-quest="minhAnh">${quests.minhAnh?.active?"Đang nhận nhiệm vụ":"Nhận nhiệm vụ"}</button>`);
 if(name==="Tân Phát")return showNpcModal(`<h2>🐉 Tân Phát – Đảo Rồng</h2><p>Nhiệm vụ: đánh bại 10 Rồng Con. Phần thưởng: <b>3.000 Beli + 3.000 EXP</b>. Hoàn thành để gặp Mơ.</p><p>Tiến độ: ${quests.tanPhat?.count||0}/10 ${quests.tanPhat?.done?"· Đã hoàn thành":""}</p><button class="primary" data-action="quest" data-quest="tanPhat">${quests.tanPhat?.active?"Đang nhận nhiệm vụ":"Nhận nhiệm vụ"}</button>`);
 if(name==="Mơ")return showNpcModal(`<h2>✨ Mơ – Bí quyết Võ Rồng</h2>${quests.tanPhat?.done?`<p>Bạn đã hoàn thành thử thách của Tân Phát. Mơ có thể truyền dạy <b>Võ Rồng</b> cho bạn.</p><button class="primary" data-action="claim-dragon-style">${fightingStyle==="Võ Rồng"?"Bạn đã sở hữu Võ Rồng":"Nhận Võ Rồng"}</button>`:`<p>Muốn học Võ Rồng, hãy gặp Tân Phát và hoàn thành nhiệm vụ đánh bại 10 Rồng Con trên đảo này trước nhé.</p>`}`);
 if(name==="Vũ Đình Trọng Thắng")return showNpcModal(`<h2>🗣️ Vũ Đình Trọng Thắng</h2><p>“Đường đến sức mạnh không dành cho người bỏ cuộc. Hãy rèn luyện, khám phá từng hòn đảo và chứng minh bản lĩnh của mình!”</p><p>Tỉ lệ tộc: Cá 6% · Tiên 20% · Người 30% · Quỷ 22% · Người Máy 22%. Quỷ và Người Máy cần nhiệm vụ mở khóa; Thần chỉ dành cho Admin.</p><p>Tiến độ mở Quỷ: ${quests.unlockDemon?.count||0}/10 · Người Máy: ${quests.unlockCyborg?.count||0}/20</p><button data-action="quest" data-quest="unlockDemon">${raceUnlocks.includes("Quỷ")?"Đã mở Quỷ":"Nhận nhiệm vụ mở Quỷ (10 quái)"}</button><button data-action="quest" data-quest="unlockCyborg">${raceUnlocks.includes("Người Máy")?"Đã mở Người Máy":"Nhận nhiệm vụ mở Người Máy (20 quái)"}</button>${raceUnlocks.map(r=>`<button data-action="choose-race" data-race="${r}">Chọn tộc ${r}</button>`).join("")}`);
 if(name==="Real Madrid")return showNpcModal(`<h2>⚽ Real Madrid – Kỹ năng đặc biệt</h2><p>Nhảy cao: 1.000 Beli · Vũ trang: 3.000 Beli · Dịch chuyển một lần: 6.000 Beli.</p><div class="shop-list"><button data-action="ability" data-ability="highJump" data-price="1000">${abilities.highJump?"Đã mua":"Mua"} Nhảy cao · 1.000</button><button data-action="ability" data-ability="armament" data-price="3000">${abilities.armament?"Đã mua":"Mua"} Vũ trang · 3.000</button><button data-action="teleport" data-price="6000">Mua và dùng Dịch chuyển · 6.000</button></div><p>Dịch chuyển là vật phẩm dùng một lần; muốn dùng lại phải mua tiếp.</p>`);
 if(name==="Ông Bán Kiếm")return showNpcModal(`<h2>⚔️ Ông Bán Kiếm – Cửa hàng kiếm</h2><p>Chọn kiếm để mua. Người chơi mới phải tự mua kiếm đầu tiên.</p><div class="shop-list"><button data-action="buy-sword" data-sword="Kiếm Beli" data-price="1000">Kiếm Beli · 1.000</button><button data-action="buy-sword" data-sword="Katana" data-price="5000">Katana · 5.000</button><button data-action="buy-sword" data-sword="Kiếm Mặt Trăng" data-price="15000">Kiếm Mặt Trăng · 15.000</button></div>`);
 if(name==="Thợ Rèn")return showNpcModal(`<h2>⚔️ Thợ Rèn – Cửa hàng kiếm</h2><p>Người mới không được tặng kiếm miễn phí. Giá dưới đây là giá mặc định của cửa hàng.</p><div class="shop-list"><button data-action="buy-sword" data-sword="Kiếm Beli" data-price="1000">Kiếm Beli · 1.000</button><button data-action="buy-sword" data-sword="Katana" data-price="5000">Katana · 5.000</button><button data-action="buy-sword" data-sword="Kiếm Mặt Trăng" data-price="15000">Kiếm Mặt Trăng · 15.000</button></div>`);
 if(name==="Bạn Của Tương Lai")return showNpcModal(`<h2>🧭 Bạn Của Tương Lai</h2><p>Hãy luyện cấp và khám phá các đảo. Kho báu trên đảo này có thể mang lại 500 Beli.</p>`);
 return showNpcModal(`<h2>🧭 ${name}</h2><p>Chào nhà thám hiểm! Hòn đảo này đã được mở rộng. Hãy khám phá bờ biển, đánh quái và tìm kho báu. Nhấn E để trò chuyện với NPC, dùng thuyền hoặc trái ác quỷ để sang đảo khác.</p><p>Đảo hiện tại: <b>${islandNames[island]}</b>.</p>`);
}
function interact(){
 if(interiorMode){interiorMode=false;if(interiorGroup)interiorGroup.visible=false;if(worldGroup)worldGroup.visible=true;npcObjects.forEach(n=>n.visible=true);enemyObjects.forEach(e=>e.visible=true);hero.position.set(houseDoorPosition.x,0,houseDoorPosition.z-1.2);toast("Bạn đã ra khỏi nhà!");return}
 if(Math.hypot(hero.position.x-houseDoorPosition.x,hero.position.z-houseDoorPosition.z)<5){interiorMode=true;if(worldGroup)worldGroup.visible=false;if(interiorGroup)interiorGroup.visible=true;npcObjects.forEach(n=>n.visible=false);enemyObjects.forEach(e=>e.visible=false);hero.position.set(0,0,1.5);hero.rotation.y=Math.PI;toast("Đã vào nhà! Nhấn E ở cửa để đi ra.");return}
 if(fruitPickup&&hero.position.distanceTo(fruitPickup.position)<3){const found=fruitPickup.userData.name;fruit=found;if(!fruitInventory.includes(found))fruitInventory.push(found);scene.remove(fruitPickup);fruitPickup=null;toast(`Nhặt được trái ${found}!`);updateUI();save();setTimeout(()=>{if(scene&&!fruitPickup)spawnRandomFruit()},60000);return}
 const nearNpc=npcObjects.filter(n=>n.position.distanceTo(hero.position)<5.5).sort((a,b)=>a.position.distanceTo(hero.position)-b.position.distanceTo(hero.position))[0];
 if(nearNpc){npcDialog(nearNpc.userData.npcName);return}
 if(hero.position.distanceTo(boatShopPosition)<7){if(!hasBoat){if(beli<1500){toast("Thuyền giá 1.500 Beli. Bạn chưa đủ tiền!");return}beli-=1500;hasBoat=true;toast("Đã mua thuyền! Nhấn E ở cầu cảng để lên thuyền.");updateUI();save();return}sailing=!sailing;toast(sailing?"Đã lên thuyền! Dùng WASD để lái, tốc độ cao hơn.":"Đã cập bến và xuống thuyền.");return}
 if(island==="treasure"&&hero.position.distanceTo(new THREE.Vector3(0,0,20))<5){beli+=500;toast("Mở rương kho báu! +500 Beli");updateUI();save();return}
 toast("Đến gần NPC, cầu cảng hoặc rương rồi nhấn E để tương tác.");
}
function acceptQuest(key){if(quests[key]?.done){toast("Bạn đã hoàn thành nhiệm vụ này rồi!");return}quests[key]={...(quests[key]||{}),active:true,count:quests[key]?.count||0,done:false};toast("Đã nhận nhiệm vụ!");save();showModal(`<h2>📜 Đã nhận nhiệm vụ</h2><p>Hãy đánh quái theo yêu cầu. Tiến độ sẽ tự động được lưu.</p>`)}
function recordEnemyKill(){kills++;const onBeginner=island==="beginner",onTreasure=island==="treasure",onCandy=island==="candy",onDragon=island==="dragon";
 const progress=(key,condition,goal,reward)=>{const q=quests[key];if(!q?.active||q.done||!condition)return;q.count=(q.count||0)+1;if(q.count>=goal){q.done=true;q.active=false;reward();}};
 progress("do",onBeginner,5,()=>{beli+=500;gainExp(500);toast("Độ: hoàn thành! +500 Beli +500 EXP");});
 progress("diep",onTreasure,5,()=>{beli+=500;gainExp(2000);toast("Diệp: hoàn thành! +500 Beli +2.000 EXP");});
 progress("minhAnh",onCandy,10,()=>{beli+=3600;gainExp(4000);toast("Minh Anh: hoàn thành! +3.600 Beli +4.000 EXP");});
 progress("tanPhat",onDragon,10,()=>{beli+=3000;gainExp(3000);toast("Tân Phát: hoàn thành! +3.000 Beli +3.000 EXP. Hãy gặp Mơ để học Võ Rồng!");});
 progress("unlockDemon",true,10,()=>{raceUnlocks.push("Quỷ");toast("Đã mở khóa tộc Quỷ! Hãy nói chuyện lại với Vũ Đình Trọng Thắng để chọn.");});
 progress("unlockCyborg",true,20,()=>{raceUnlocks.push("Người Máy");toast("Đã mở khóa tộc Người Máy! Hãy nói chuyện lại với Vũ Đình Trọng Thắng để chọn.");});
 updateUI();save();
}
function performShopAction(action,el){
  if(action==="travel-island"){const next=Number(el.dataset.islandIndex);if(!Number.isInteger(next)||next<0||next>=islands.length)return;islandIndex=next;island=islands[next].id;hero.position.set(0,0,0);sailing=false;fruitFlight=false;if(boatGroup)boatGroup.visible=false;enemyObjects.forEach(e=>{scene.remove(e);e.userData.label?.remove()});enemyObjects=[];buildIsland();updateUI();closeModal();toast(`Đã đến ${islandNames[island]}!`);socket?.emit("move",{x:0,y:0,island});save();return}
 if(action==="spin-fruit"){if(beli<500){toast("Cần 500 Beli để quay trái!");return}beli-=500;let roll=Math.random()*100,idx=0;for(let i=0;i<fruitRates.length;i++){roll-=fruitRates[i];if(roll<=0){idx=i;break}}const got=fruitRollNames[idx];fruit=got;if(!fruitInventory.includes(got))fruitInventory.push(got);fruitMastery=fruitMastery||0;toast(`Quân Bịp quay trúng ${got}!`);updateUI();save();return}
 if(action==="buy-fruit"){const name=el.dataset.fruit,price=fruitPrices[name];if(!price||beli<price){toast("Bạn không đủ Beli!");return}beli-=price;fruit=name;if(!fruitInventory.includes(name))fruitInventory.push(name);fruitMastery=fruitMastery||0;toast(`Đã mua trái ${name}!`);updateUI();save();return}
 if(action==="quest"){acceptQuest(el.dataset.quest);return}
 if(action==="claim-dragon-style"){if(!quests.tanPhat?.done){toast("Hãy hoàn thành nhiệm vụ của Tân Phát trước!");return}fightingStyle="Võ Rồng";toast("Mơ đã truyền dạy Võ Rồng cho bạn!");updateUI();save();npcDialog("Mơ");return}
 if(action==="choose-race"){const r=el.dataset.race;if(!raceUnlocks.includes(r)){toast("Bạn chưa mở khóa tộc này!");return}race=r;toast(`Đã đổi sang tộc ${r}.`);updateUI();save();return}
 if(action==="ability"){const name=el.dataset.ability,price=Number(el.dataset.price);if(abilities[name]){toast("Bạn đã mua kỹ năng này rồi!");return}if(beli<price){toast("Không đủ Beli!");return}beli-=price;abilities[name]=true;toast(name==="highJump"?"Đã mở khóa Nhảy cao!":"Đã mua Vũ trang!");updateUI();save();return}
 if(action==="teleport"){if(beli<6000){toast("Cần 6.000 Beli!");return}beli-=6000;hero.position.set(0,0,0);toast("Dịch chuyển thành công! Vật phẩm đã dùng hết.");updateUI();save();return}
 if(action==="buy-sword"){const name=el.dataset.sword,price=Number(el.dataset.price);if(beli<price){toast("Không đủ Beli!");return}beli-=price;sword=name;const old=hero.position.clone(),rot=hero.rotation.y;scene.remove(hero);hero=createCharacter(false);hero.position.copy(old);hero.rotation.y=rot;scene.add(hero);socket?.emit("profile",{level,fruit,sword});toast(`Đã mua ${name}!`);updateUI();save();return}
}
$("modalContent").addEventListener("click",e=>{const b=e.target.closest("[data-action]");if(b){performShopAction(b.dataset.action,b);}});

$("islandBtn").onclick=()=>showModal(`<h2>🗺️ Chọn đảo muốn đến</h2><p>Bạn có thể đến mọi đảo ở mọi cấp độ. Cấp độ chỉ ảnh hưởng sức mạnh quái và độ khó khi chiến đấu.</p><div class="shop-list">${islands.map((item,i)=>`<button data-action="travel-island" data-island-index="${i}">${i+1}. ${item.name} · ${item.level}</button>`).join("")}</div>`);
function travelToIsland(direction=1){islandIndex=(islandIndex+direction+islands.length)%islands.length;island=islands[islandIndex].id;hero.position.set(0,0,0);sailing=false;if(boatGroup)boatGroup.visible=false;enemyObjects.forEach(e=>{scene.remove(e);e.userData.label?.remove()});enemyObjects=[];buildIsland();updateUI();toast(`Đã cập bến ${islandNames[island]}!`);if(socket)socket.emit("move",{x:0,y:0,island});save()}
function useFruitSkill(key){if(!fruit){toast("Bạn chưa có trái! Hãy tìm trái ngẫu nhiên trên đảo.");return}const need={KeyZ:1,KeyX:10,KeyC:30,KeyV:50,KeyF:100}[key];const skill={KeyZ:"Z",KeyX:"X",KeyC:"C",KeyV:"V",KeyF:"F"}[key];if(fruitMastery<need){toast(`Chiêu ${skill} cần ${need} thông thạo trái!`);return}if(skillCooldown>0||energy<12){toast("Chờ hồi chiêu hoặc năng lượng!");return}energy-=12;skillCooldown=.8;fruitMastery+=1;const near=enemyObjects.filter(e=>e.userData.alive&&e.position.distanceTo(hero.position)<(skill==="V"||skill==="F"?18:9));near.forEach(e=>{e.userData.hp-=(skill==="F"?8:skill==="V"?4:skill==="C"?3:skill==="X"?2:1)+Math.floor((stats["Trái ác quỷ"]||0)/10)+(fruit==="Nhựa"&&e.userData.hp/e.userData.maxHp<.5?Math.ceil((1-e.userData.hp/e.userData.maxHp)*4):0);if(e.userData.hp<=0){e.userData.alive=false;const respawnPos=e.position.clone(),respawnName=e.userData.name,wasBoss=!!e.userData.boss,deadIsland=island;scene.remove(e);e.userData.label?.remove();recordEnemyKill();setTimeout(()=>{if(scene&&island===deadIsland)addEnemy(respawnPos.x,respawnPos.z,respawnName,wasBoss)},12000);beli+=100;gainExp(75)}});const colors={"Lửa":"#ff542e","Nước":"#36c9ff","Cây":"#4bd56a","Đất":"#b48a5b","Nhựa":"#a6f5ed","Buddha":"#ffe36b","Ánh Sáng":"#fff8a3","T-Rex":"#7c9b45","Rồng":"#b72c38"};const fx=new THREE.Mesh(new THREE.SphereGeometry(skill==="F"?7:skill==="V"?5:2.5,24,18),new THREE.MeshBasicMaterial({color:colors[fruit]||"#ffffff",transparent:true,opacity:.32,wireframe:true}));fx.position.copy(hero.position).add(new THREE.Vector3(0,1,0));scene.add(fx);setTimeout(()=>scene.remove(fx),350);updateUI();save();toast(`${fruit} ${skill} · +1 thông thạo`)}

function createVoicePeer(remoteId,initiator){
 if(!localVoiceStream||voicePeers.has(remoteId)||!socket?.connected)return;
 const pc=new RTCPeerConnection({iceServers:[
  {urls:"stun:stun.l.google.com:19302"},
  {urls:"stun:stun.cloudflare.com:3478"}
 ]});
 localVoiceStream.getAudioTracks().forEach(track=>pc.addTrack(track,localVoiceStream));
 const audio=document.createElement("audio");audio.autoplay=true;audio.playsInline=true;audio.setAttribute("playsinline","");audio.volume=1;audio.muted=!speakerEnabled||mutedVoiceUsers.has(remoteId);document.body.appendChild(audio);
 pc.ontrack=e=>{audio.srcObject=e.streams?.[0]||new MediaStream([e.track]);audio.muted=!speakerEnabled||mutedVoiceUsers.has(remoteId);audio.play().catch(()=>toast("Chạm nút Loa để cho phép phát âm thanh."))};
 pc.onicecandidate=e=>{if(e.candidate&&socket?.connected)socket.emit("voice-signal",{targetId:remoteId,signal:{candidate:e.candidate}})};
 pc.onconnectionstatechange=()=>{if(pc.connectionState==="failed")toast("Voice chưa kết nối được. Hai người hãy thử tắt/bật mic; một số mạng cần máy chủ TURN.")};
 voicePeers.set(remoteId,{pc,audio});
 if(initiator)pc.createOffer().then(o=>pc.setLocalDescription(o)).then(()=>{if(socket?.connected)socket.emit("voice-signal",{targetId:remoteId,signal:{description:pc.localDescription}})}).catch(()=>toast("Không thể tạo kết nối voice."));
}
async function handleVoiceSignal(remoteId,signal){
 if(!voiceEnabled||!localVoiceStream||!socket?.connected)return;
 if(!voicePeers.has(remoteId))createVoicePeer(remoteId,false);const peer=voicePeers.get(remoteId);if(!peer)return;
 try{if(signal.description){await peer.pc.setRemoteDescription(signal.description);if(signal.description.type==="offer"){const answer=await peer.pc.createAnswer();await peer.pc.setLocalDescription(answer);socket.emit("voice-signal",{targetId:remoteId,signal:{description:peer.pc.localDescription}})}}else if(signal.candidate){await peer.pc.addIceCandidate(signal.candidate)}}catch(err){console.warn("Voice signaling:",err);toast("Lỗi kết nối mic. Hãy thử tắt/bật Voice.")}
}
function closeVoicePeer(id){const peer=voicePeers.get(id);if(peer){peer.pc.ontrack=null;peer.pc.close();peer.audio.pause();peer.audio.srcObject=null;peer.audio.remove();voicePeers.delete(id)}}
async function toggleVoice(){
 if(voiceEnabled){voiceEnabled=false;socket?.emit("voice-toggle",false);[...voicePeers.keys()].forEach(closeVoicePeer);localVoiceStream?.getTracks().forEach(t=>t.stop());localVoiceStream=null;updateVoiceButtons();toast("Đã tắt micro.");return}
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){toast("Micro cần mở game bằng HTTPS (đường link Render) hoặc localhost.");return}
 if(!socket?.connected){toast("Đang kết nối máy chủ. Thử bật mic lại sau vài giây.");return}
 try{
  localVoiceStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1},video:false});
  const tracks=localVoiceStream.getAudioTracks();if(!tracks.length)throw new Error("Không tìm thấy microphone.");tracks.forEach(t=>{t.enabled=true});
  voiceEnabled=true;socket.emit("voice-toggle",true);for(const [id,o] of otherPlayers)if(o.voiceEnabled&&socket.id<id)createVoicePeer(id,true);
  toast("Đã bật micro. Hãy cho phép quyền Microphone trong trình duyệt.");
 }catch(err){voiceEnabled=false;localVoiceStream?.getTracks().forEach(t=>t.stop());localVoiceStream=null;const msg=err?.name==="NotAllowedError"?"Bạn đã chặn quyền microphone. Hãy bật quyền Microphone trong cài đặt trang web.":err?.name==="NotFoundError"?"Thiết bị không tìm thấy microphone.":err?.name==="NotReadableError"?"Micro đang được ứng dụng khác sử dụng.":"Không bật được micro: "+(err?.message||"lỗi thiết bị");toast(msg)}
 updateVoiceButtons();
}
function updateVoiceButtons(){if($('voiceBtn'))$('voiceBtn').textContent='🎙️ Voice: '+(voiceEnabled?'Bật':'Tắt');if($('speakerBtn'))$('speakerBtn').textContent='🔊 Loa: '+(speakerEnabled?'Bật':'Tắt')}
$('voiceBtn').onclick=toggleVoice;
$('speakerBtn').onclick=()=>{speakerEnabled=!speakerEnabled;voicePeers.forEach((p,id)=>{p.audio.muted=!speakerEnabled||mutedVoiceUsers.has(id);if(speakerEnabled&&p.audio.srcObject)p.audio.play().catch(()=>toast('Trình duyệt đang chặn âm thanh. Hãy chạm lại nút Loa.'))});updateVoiceButtons()};
$('voiceUsersBtn').onclick=()=>{const rows=[...otherPlayers.entries()].filter(([id,o])=>o.voiceEnabled).map(([id,o])=>'<div class="stat-row"><span>'+o.label.textContent+'</span><button data-action="voice-mute" data-id="'+id+'">'+(mutedVoiceUsers.has(id)?'Bật tiếng':'Tắt tiếng')+'</button></div>').join('');showModal('<h2>🔇 Người chơi Voice</h2>'+(rows||'<p>Chưa có người chơi nào bật voice.</p>'))};
$('modalContent').addEventListener('click',e=>{const b=e.target.closest('[data-action="voice-mute"]');if(!b)return;const id=b.dataset.id;if(mutedVoiceUsers.has(id))mutedVoiceUsers.delete(id);else mutedVoiceUsers.add(id);const peer=voicePeers.get(id);if(peer)peer.audio.muted=!speakerEnabled||mutedVoiceUsers.has(id);$('voiceUsersBtn').click()});
function openInventory(){
 const owned=fruitInventory.length?fruitInventory.map(n=>`<button data-action="equip-fruit" data-fruit="${n}" ${fruit===n?'disabled':''}>${fruitIcons[n]||'🍈'} ${n} ${fruit===n?'· Đang dùng':'· Trang bị'}</button>`).join(''):'<p>Bạn chưa sở hữu trái ác quỷ nào.</p>';
 showModal(`<h2>🎒 Kho đồ</h2><p><b>Trái đang dùng:</b> ${fruit?`${fruitIcons[fruit]||'🍈'} ${fruit}`:'Chưa có'}</p><div class="shop-list">${owned}</div><hr><div class="stat-row"><span>⚔️ Kiếm</span><b>${sword||'Chưa có'}</b></div><div class="stat-row"><span>🥋 Võ</span><b>${fightingStyle}</b></div><div class="stat-row"><span>🧬 Tộc</span><b>${race}</b></div><div class="stat-row"><span>⛵ Thuyền</span><b>${hasBoat?'Đã sở hữu':'Chưa mua'}</b></div><p><small>Trang bị trái trong kho sẽ đổi trái đang sử dụng. Nhấn G để bật/tắt di chuyển bằng trái (tốn năng lượng).</small></p>`);
}
$('inventoryBtn').onclick=openInventory;
$('modalContent').addEventListener('click',e=>{const b=e.target.closest('[data-action="equip-fruit"]');if(!b)return;const name=b.dataset.fruit;if(!fruitInventory.includes(name))return;fruit=name;fruitMastery=0;fruitFlight=false;socket?.emit('profile',{level,fruit,sword});save();updateUI();openInventory();toast(`Đã trang bị trái ${name}!`)});
function openStats(){const names=["Cận chiến","Phòng thủ","Kiếm","Trái ác quỷ"];showModal(`<h2>📊 Chỉ số nhân vật</h2><p>Điểm còn lại: <b>${statPoints}</b>. Mỗi lần lên cấp nhận 3 điểm.</p><p>❤️ Máu tối đa: <b>${maxHP}</b> · ⚡ Năng lượng tối đa: <b>${maxEnergy}</b></p><p><small>Admin: /e chỉ số máu 1 sẽ đặt Phòng thủ (tăng máu) = 1.</small></p>${names.map((n,i)=>`<div class="stat-row"><span>${n}: <b>${stats[n]||0}</b></span><button data-action="stat-up" data-stat="${n}" ${statPoints<=0?"disabled":""}>+1</button></div>`).join("")}`)}
$("statsBtn").onclick=openStats;
$("modalContent").addEventListener("click",e=>{const b=e.target.closest('[data-action="stat-up"]');if(!b)return;if(statPoints<=0){toast("Bạn không còn điểm chỉ số!");return}const n=b.dataset.stat;stats[n]=(stats[n]||0)+1;statPoints--;save();openStats();updateUI()});
$("pvpBtn").onclick=()=>{pvpEnabled=!pvpEnabled;if(socket)socket.emit("pvp-toggle",pvpEnabled);updateUI();save();toast(pvpEnabled?"Đã bật PvP. Bạn có thể giao chiến với người bật PvP.":"Đã tắt PvP.")};
$("skinBtn").onclick=()=>{showModal(`<h2>🎨 Tạo skin nhân vật</h2><p>Chọn màu da, tóc, áo và quần. Skin sẽ được lưu vào tài khoản.</p><label>Màu da</label><div class="skin-colors" data-skin="skin"><button data-color="#e8ad83" style="background:#e8ad83"></button><button data-color="#f3c7a0" style="background:#f3c7a0"></button><button data-color="#9b6042" style="background:#9b6042"></button><button data-color="#633d2d" style="background:#633d2d"></button></div><label>Màu tóc</label><div class="skin-colors" data-skin="hair"><button data-color="#302019" style="background:#302019"></button><button data-color="#d8a52b" style="background:#d8a52b"></button><button data-color="#b52e35" style="background:#b52e35"></button><button data-color="#e9e9ef" style="background:#e9e9ef"></div><label>Màu áo</label><div class="skin-colors" data-skin="shirt"><button data-color="#175b9a" style="background:#175b9a"></button><button data-color="#a52c45" style="background:#a52c45"></button><button data-color="#27885d" style="background:#27885d"></button><button data-color="#333344" style="background:#333344"></div><label>Màu quần</label><div class="skin-colors" data-skin="pants"><button data-color="#182c4c" style="background:#182c4c"></button><button data-color="#3d3d48" style="background:#3d3d48"></button><button data-color="#8a4b28" style="background:#8a4b28"></div><label>Kiểu tóc</label><select id="hairStyle"><option value="spiky">Tóc nhọn</option><option value="long">Tóc dài</option><option value="short">Tóc ngắn</option></select><label>Khuôn mặt</label><select id="faceStyle"><option value="normal">Bình thường</option><option value="happy">Mắt cười</option><option value="angry">Mắt giận</option></select><button id="applySkin" class="primary">Lưu skin</button>`)};
$("modalContent").addEventListener("click",e=>{const b=e.target.closest(".skin-colors button");if(b){const group=b.closest("[data-skin]");characterSkin[group.dataset.skin]=b.dataset.color;group.querySelectorAll("button").forEach(x=>x.classList.toggle("chosen",x===b))}});
$("modalContent").addEventListener("click",e=>{if(e.target.id==="applySkin"){characterSkin.hairStyle=$("hairStyle").value;characterSkin.faceStyle=$("faceStyle").value;const old=hero.position.clone(),rot=hero.rotation.y;scene.remove(hero);hero=createCharacter(false);hero.position.copy(old);hero.rotation.y=rot;scene.add(hero);save();$("modal").classList.add("hidden");toast("Đã lưu skin nhân vật!")}});
$("healBtn").onclick=()=>{hp=maxHP;updateUI();toast("Đã hồi phục đầy máu!")};
$("libraryBtn").onclick=()=>showModal(`<h2>📚 Thư viện nhà thám hiểm</h2><ol><li><b>WASD / phím mũi tên:</b> di chuyển nhân vật trong thế giới 3D.</li><li><b>Chuột:</b> giữ và kéo để xoay camera góc nhìn thứ ba.</li><li><b>Click / Space:</b> vung kiếm tấn công quái gần bạn.</li><li><b>Shift:</b> chạy nhanh. <b>E:</b> tương tác với rương kho báu.</li><li><b>Lên cấp:</b> đánh quái nhận EXP và Beli. Level tối đa 50.</li><li><b>8 hòn đảo:</b> mua thuyền tại cầu cảng, nhấn E để lên thuyền rồi lái ra biển để cập bến đảo tiếp theo.</li><li><b>Cửa hàng thuyền:</b> cầu cảng ở phía nam đảo, đến gần người bán và nhấn E để mua thuyền giá 1.500 Beli. Nhấn E lần nữa để lên/xuống; WASD để lái.</li><li><b>Trái sức mạnh:</b> trái xuất hiện ngẫu nhiên trên đảo. Đi lại gần và chạm vào để nhặt; có 8 loại trái.</li><li><b>Chiêu trái:</b> Z cần 1, X cần 10, C cần 30, V cần 50, F cần 100 thông thạo. Đánh quái và dùng chiêu để tăng thông thạo.</li><li><b>Chỉ số:</b> mỗi lần lên cấp nhận 3 điểm cho Cận chiến, Phòng thủ, Kiếm hoặc Trái ác quỷ; không có chỉ số tốc độ.</li><li><b>PvP:</b> bật PvP để đánh người chơi khác cũng đang bật PvP.</li><li><b>Nhiều người:</b> bạn bè cùng vào URL máy chủ để thấy nhau.</li></ol>`);
$("codeBtn").onclick=()=>showModal(`<h2>🎁 Code nhận Beli</h2><p>Nhập các lệnh sau trong khung chat:</p><ul><li><code>/code thành clo</code> — 3.000 Beli</li><li><code>/code upde 1</code> — 3.000 Beli</li><li><code>/code chính thức</code> — 300.000 Beli + x2 EXP trong 1 giờ</li></ul><p>Mỗi code chỉ dùng một lần cho mỗi tài khoản.</p>`);
function showModal(html){$("modal").classList.remove("npc-dialog");$("modalContent").innerHTML=html;$("modal").classList.remove("hidden")}
function showNpcModal(html){showModal(html);$("modal").classList.add("npc-dialog")}$("closeModal").onclick=()=>$("modal").classList.add("hidden");$("modal").onclick=e=>{if(e.target===$("modal"))$("modal").classList.add("hidden")};
function chat(t){const p=document.createElement("p");p.textContent=t;$("chatLog").appendChild(p);$("chatLog").scrollTop=$("chatLog").scrollHeight}
async function command(s){const c=s.trim();const low=c.toLowerCase();if(["/code thành clo","/code upde 1","/code chính thức"].includes(low)){if(codes.includes(low)){toast("Code này đã được sử dụng!");return}codes.push(low);if(low==="/code chính thức"){beli+=300000;expBoostUntil=Date.now()+3600000;toast("Nhận 300.000 Beli và x2 EXP trong 1 giờ!")}else{beli+=3000;toast("Nhận thành công 3.000 Beli!")}updateUI();save();return}if(low.startsWith("/e ")){if(!player?.admin){toast("Chỉ Admin mới dùng được lệnh /e.");return}try{const r=await fetch("/api/admin/command",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+sessionToken},body:JSON.stringify({command:c})});const d=await r.json();if(!r.ok)throw Error(d.error||"Lệnh thất bại");if(d.player){player=d.player;level=player.level||level;beli=player.beli??beli;race=player.race||race;fightingStyle=player.fightingStyle||fightingStyle;stats={...stats,...(player.stats||{})};if(player.sword!==sword){sword=player.sword||null;const old=hero.position.clone(),rot=hero.rotation.y;scene.remove(hero);hero=createCharacter(false);hero.position.copy(old);hero.rotation.y=rot;scene.add(hero)}socket?.emit("profile",{level,fruit,sword});updateUI()}toast(d.message||"Đã thực hiện lệnh Admin.");chat("[ADMIN] "+(d.message||"Lệnh thành công"));return}catch(err){toast(err.message);return}}toast("Lệnh không hợp lệ. Xem code trong mục 🎁") }
// Khi đang nhập chat trên điện thoại, khóa thao tác chạm vào vùng chơi và nút điều khiển để tránh bấm nhầm.
$("chatInput").addEventListener("focus",()=>{document.body.classList.add("chat-typing");Object.keys(keys).forEach(k=>keys[k]=false)});
$("chatInput").addEventListener("blur",()=>document.body.classList.remove("chat-typing"));
$("chatForm").onsubmit=e=>{e.preventDefault();const v=$("chatInput").value.trim();if(!v)return;if(v.startsWith("/"))command(v);else if(socket)socket.emit("chat",{message:v});$("chatInput").value="";$("chatInput").blur()};
async function save(keepalive=false){if(!player||!sessionToken)return;try{await fetch("/api/save",{method:"POST",keepalive,headers:{"Content-Type":"application/json","Authorization":"Bearer "+sessionToken},body:JSON.stringify({level,beli,fruit,fruitInventory,fruitMastery,maxEnergy,hp,energy,hasBoat,codes,exp,expBoostUntil,island,characterSkin,stats,statPoints,fightingStyle,race,raceUnlocks,sword,abilities,quests,pvpEnabled,x:hero?hero.position.x*10:180,y:hero?hero.position.z*10:220})})}catch{}}
$("logout").onclick=async()=>{await save();if(localVoiceStream)localVoiceStream.getTracks().forEach(t=>t.stop());[...voicePeers.keys()].forEach(closeVoicePeer);if(sessionToken)fetch("/api/logout",{method:"POST",headers:{"Authorization":"Bearer "+sessionToken}});sessionToken=null;if(socket)socket.disconnect();renderer?.setAnimationLoop(null);$("game").classList.add("hidden");$("auth").classList.remove("hidden");$("password").value=""};window.addEventListener("beforeunload",()=>{save(true)});document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")save(true)});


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
bindHoldButton($("touchRun"),"ShiftLeft");$("touchFruitFlight").addEventListener("pointerdown",e=>{e.preventDefault();if(!fruit){toast("Bạn cần trang bị trái ác quỷ để bay!");return}if(energy<20&&!fruitFlight){toast("Không đủ năng lượng để bay!");return}fruitFlight=!fruitFlight;sailing=false;toast(fruitFlight?"Đã bật bay bằng trái!":"Đã dừng bay bằng trái.")});bindHoldButton($("touchDive"),"ControlLeft");$("touchJump").addEventListener("pointerdown",e=>{e.preventDefault();if(fruitFlight||flyEnabled)keys.Space=true;else jump()});$("touchJump").addEventListener("pointerup",()=>keys.Space=false);$("touchJump").addEventListener("pointercancel",()=>keys.Space=false);$("touchDash").addEventListener("pointerdown",e=>{e.preventDefault();dash()});
$("touchInteract").addEventListener("pointerdown",e=>{e.preventDefault();interact()});
["Z","X","C","V","F"].forEach(k=>{const b=$("touch"+k);if(b)b.addEventListener("pointerdown",e=>{e.preventDefault();useFruitSkill("Key"+k)})});

// Mobile wide-screen mode: expands the HUD and requests fullscreen/landscape where supported.
const mobileWideBtn=$("mobileWideBtn");
if(mobileWideBtn){mobileWideBtn.addEventListener("click",async()=>{const enabled=!document.body.classList.contains("mobile-wide");document.body.classList.toggle("mobile-wide",enabled);mobileWideBtn.textContent=enabled?"⛶ Thu nhỏ":"⛶ Màn hình rộng";if(enabled){try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen?.();}catch{}try{await screen.orientation?.lock?.("landscape")}catch{toast("Thiết bị không hỗ trợ khóa ngang; hãy xoay điện thoại nằm ngang.")}}else{try{if(document.fullscreenElement)await document.exitFullscreen?.()}catch{}try{screen.orientation?.unlock?.()}catch{}}});}
document.addEventListener("fullscreenchange",()=>{if(!document.fullscreenElement&&mobileWideBtn){document.body.classList.remove("mobile-wide");mobileWideBtn.textContent="⛶ Màn hình rộng"}});

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { Water } from 'three/addons/objects/Water.js';
import { createPost } from './post.js';
import { createSword } from './sword.js';
import { createBug } from './bugs.js';
import { createInk } from './ink.js';
import { createAudio } from './audio.js';
import { buildMeadow } from './meadow.js';
import { buildArchitecture } from './architecture.js';
import { buildSteelBridge } from './steelbridge.js';
import { buildWetWeather } from './wet.js';
import './style.css';

const $=id=>document.getElementById(id);
const clamp=THREE.MathUtils.clamp, lerp=THREE.MathUtils.lerp, smooth=THREE.MathUtils.smoothstep;
const S={renderer:null,scene:null,camera:null,water:null,models:{},tree:null,ready:false,time:0,frame:0,mode:'loading',yaw:0,pitch:0,lookTarget:new THREE.Vector3(-1.6,.8,-6),baseFov:55,hdr:null,clock:null};
const ENVS={
  rain:{file:'assets/hdri/evening.hdr',rot:2.15,az:-Math.PI/2+.14,el:.205,bg:.37,env:.52,sunInt:4.2,sunColor:0xffe1c2,fog:0x9aafbf,fogD:.00178},
  belfast:{file:'assets/hdri/belfast.hdr',rot:2.30,az:-Math.PI/2+.12,el:.145,bg:.56,env:.46,sunInt:3.9,sunColor:0xffb27c,fog:0x91849b,fogD:.00145},
  evening:{file:'assets/hdri/evening.hdr',rot:2.15,az:-Math.PI/2+.14,el:.17,bg:.30,env:.40,sunInt:3.9,sunColor:0xffb980,fog:0x8b93a6,fogD:.0013},
  dusk:{file:'assets/hdri/dusk.hdr',rot:1.95,az:-Math.PI/2+.12,el:.33,bg:.5,env:.42,sunInt:3.6,sunColor:0xffc38e,fog:0x93a0af,fogD:.0013}
};
const ENVKEY=(typeof location!=='undefined'&&new URLSearchParams(location.search).get('hdr'))||'rain';
const ENVC=ENVS[ENVKEY]||ENVS.belfast;
let sunDir=new THREE.Vector3(Math.cos(ENVC.el)*Math.cos(ENVC.az),Math.sin(ENVC.el),Math.cos(ENVC.el)*Math.sin(ENVC.az));
const HDR_ROT=ENVC.rot;

const G={mode:'explore',hp:3,maxHp:3,kills:0,total:6,combo:0,comboT:0,parryT:0,parryCd:0,slashCd:0,pendingSlash:-1,slowT:0,slowDur:.42,hitStop:0,kickT:0,kickDur:.36,kickRoll:0,kickSide:0,fovKick:0,shake:0,hurtT:0,invulnT:0,lookYaw:0,lookPitch:0,baseYaw:0,basePitch:0,pointerLocked:false,mouseNX:0,mouseNY:0,spawnQueue:[],spawnCd:0,calmT:0,calmWin:true,winPending:0,losePending:0,bigT:0,bugSeq:0,slashCount:0,testMode:false,audioStarted:false};
Object.assign(G,{keys:{},eyeY:0,bobT:0,stepAcc:1.2,speedCur:0,dashT:0,dashCd:0,dashX:0,dashZ:0,meter:0,wave:0,waveTotal:3,nextWaveT:0,waveTotalCount:6,allTotal:18,waveKills:0,won:false,playT:0,bestCombo:0,ultCount:0,score:0,hits:0,parries:0,waveMsgT:0,slashBuf:0,slashDir:1,perf:{acc:0,n:0,cur:0,min:1,max:1.5,lowT:0}});
function setLoad(p,msg){ const f=$('ld-fill'); if(f) f.style.width=Math.round(clamp(p,0,1)*100)+'%'; if(msg){ const el=document.querySelector('.ld-status'); if(el) el.textContent=msg; } }
function frac(x){ return x-Math.floor(x); }
function n2(x,z){ return Math.sin(x*.9+Math.sin(z*.6)*1.3)*Math.cos(z*.8+Math.sin(x*.5))*0.5+0.5; }
// shoreline curve: land for z > shoreZ(x)
function shoreZ(x){ return 2.55 + .52*Math.sin(x*.36+.7) + .24*Math.sin(x*.87+1.9) + .08*Math.sin(x*2.3+.2); }
function pathZ(x){ return shoreZ(x)+4.4+1.15*Math.sin(x*.22+.4)+.7*Math.sin(x*.11+1.7); }
function terrainH(x,z){ const d=z-shoreZ(x); const t=smooth(d,-0.6,5.8); let h=-0.55 + t*2.15; h+= (Math.sin(x*.72+1.4)*Math.cos(z*.58+.7)+.35*Math.sin(x*1.83+z*.4))* .075*t; h+= (n2(x*.42+11,z*.42+5)-.5)*.32*t; h+= smooth(d,4.5,11)*.35; return h; }

async function init(){
  const canvas=$('gl');
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',stencil:false});
  renderer.setPixelRatio(Math.min(1.75,Math.max(1.25,window.devicePixelRatio||1))); renderer.setSize(window.innerWidth,window.innerHeight);
  renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.0;
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFShadowMap;
  S.renderer=renderer;
  const scene=new THREE.Scene(); S.scene=scene;
  const camera=new THREE.PerspectiveCamera(S.baseFov,window.innerWidth/window.innerHeight,.08,2600); camera.rotation.order='YXZ'; S.camera=camera; scene.add(camera); S.baseFov=55; G.testMode=new URLSearchParams(location.search).has('test'); S.testMode=G.testMode;
  S.clock={last:performance.now()}; S.pPrev=performance.now();
  setLoad(.05,'正在读取天光…');
  S.hdrKey=ENVKEY; const HR=ENVC.rot;
  const hdr=await new HDRLoader().loadAsync(ENVC.file); hdr.mapping=THREE.EquirectangularReflectionMapping; S.hdr=hdr;
  scene.background=hdr; scene.backgroundIntensity=ENVC.bg; scene.backgroundRotation.set(0,HR,0);
  const pmrem=new THREE.PMREMGenerator(renderer); const envRT=pmrem.fromEquirectangular(hdr); scene.environment=envRT.texture; scene.environmentIntensity=ENVC.env; scene.environmentRotation.set(0,HR,0);
  scene.fog=new THREE.FogExp2(ENVC.fog,ENVC.fogD);

  // ---- sun & fill -------------------------------------------------
  const sunTarget=new THREE.Vector3(-2.0,0,-5.5);
  const sun=new THREE.DirectionalLight(ENVC.sunColor,ENVC.sunInt); sun.position.copy(sunTarget).addScaledVector(sunDir,95); sun.target.position.copy(sunTarget); scene.add(sun,sun.target);
  sun.castShadow=true; sun.shadow.mapSize.set(3072,3072); sun.shadow.camera.left=-40; sun.shadow.camera.right=40; sun.shadow.camera.top=36; sun.shadow.camera.bottom=-34; sun.shadow.camera.near=22; sun.shadow.camera.far=215; sun.shadow.bias=-.00025; sun.shadow.normalBias=.035; S.sun=sun;
  const hemi=new THREE.HemisphereLight(0xb9d2e3,0x2a3030,.37); scene.add(hemi);
  const fill=new THREE.DirectionalLight(0x9cb8d2,.28); fill.position.set(-11,8,14); scene.add(fill);

  // ---- camera placement -------------------------------------------
  const cx=.72, cz=9.65; const camY=terrainH(cx,cz)+1.68; S.camHome=new THREE.Vector3(cx,camY,cz); S.lookTarget=new THREE.Vector3(-1.9,.35,-5.6);
  { const dx=S.lookTarget.x-cx, dy=S.lookTarget.y-camY, dz=S.lookTarget.z-cz; G.baseYaw=Math.atan2(-dx,-dz); G.basePitch=Math.atan2(dy,Math.hypot(dx,dz)); }
  camera.position.copy(S.camHome); camera.rotation.set(G.basePitch,G.baseYaw,0); G.eyeY=camY;

  // ---- water ------------------------------------------------------
  setLoad(.2,'正在铺开湖面…');
  const wn=await new THREE.TextureLoader().loadAsync('assets/textures/waternormals.jpg'); wn.wrapS=wn.wrapT=THREE.RepeatWrapping; wn.anisotropy=8;
  const water=new Water(new THREE.PlaneGeometry(2600,2600),{textureWidth:1024,textureHeight:1024,waterNormals:wn,sunDirection:sunDir.clone(),sunColor:0xffd0a2,waterColor:0x0c2a32,distortionScale:.46,alpha:1.0,fog:true});
  water.rotation.x=-Math.PI/2; water.position.set(0,0,-90); water.material.uniforms.size.value=.52; water.receiveShadow=false; scene.add(water); S.water=water;

  // ---- terrain ----------------------------------------------------
  buildTerrain(scene,renderer);
  buildRidges(scene);

  // ---- models -----------------------------------------------------
  setLoad(.45,'正在栽树…');
  const gltfLoader=new GLTFLoader();
  const loadGLTF=(u)=>gltfLoader.loadAsync(u);
  async function safeModel(key,url){ try{ const g=await loadGLTF(url); prepModel(g.scene,key); S.models[key]=g.scene; return g.scene; }catch(e){ console.warn('model failed',key,e); return null; } }
  const tree=await safeModel('tree','assets/models/jacaranda_tree.glb');
  if(tree){
    tree.scale.setScalar(.74); tree.rotation.y=-.25; const tx=-8.2, tz=2.3; tree.position.set(tx, terrainH(tx,tz)+.02, tz); scene.add(tree); S.tree=tree;
  }
  const pier=await safeModel('pier','assets/models/modular_wooden_pier/model.gltf');
  if(pier){ pier.scale.setScalar(.55); pier.position.set(2.35,0,6.8); scene.add(pier); }
  await buildFlora(scene,gltfLoader);
  S.colliders=[[-8.2,2.3,.95],[-2.95,4.28,1.0],[-3.9,5.15,.5]];
  const treeDefs=[[-19.5,5.4,.62,1.3],[-27.2,11.2,.68,-.7],[15.2,16.8,.56,.4],[27.3,8.2,.55,2.2],[1.6,24.5,.60,2.5]];
  if(tree){ tree.traverse(o=>{ if(o.isMesh&&o.material){ const ms=Array.isArray(o.material)?o.material:[o.material]; for(const mt of ms){ if(!mt||!mt.isMeshStandardMaterial) continue; const nm=(mt.name||'').toLowerCase(); if(/leav/.test(nm)){ mt.roughness=.34; mt.envMapIntensity=.9; if(mt.color) mt.color.multiplyScalar(.82); } else if(/trunk|branch/.test(nm)){ mt.roughness=Math.min(mt.roughness??1,.48); mt.envMapIntensity=.6; if(mt.color) mt.color.multiplyScalar(.66); } } } }); for(const [tx,tz,ts,tr] of treeDefs){ const c=tree.clone(true); c.position.set(tx,terrainH(tx,tz)+.02,tz); c.scale.setScalar(ts); c.rotation.set(0,tr,0); c.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); scene.add(c); } for(const [tx,tz] of treeDefs) S.colliders.push([tx,tz,.92]); }
  S.arch=buildArchitecture(scene,terrainH,shoreZ,pathZ); for(const c of S.arch.colliders) S.colliders.push(c);
  S.bridge=await buildSteelBridge(scene,terrainH,shoreZ,pathZ);
  S.wet=await buildWetWeather(scene,terrainH);
  S.meadow=buildMeadow(scene,terrainH,shoreZ,{cx:.72,cz:9.65,pathZ,exclude:S.colliders.map(c=>[c[0],c[1],c[2]+.22]).concat(S.bridge.exclude)});
  setLoad(.85,'正在收拢暮色…');
  buildDust(scene); buildAtmosphere(scene);
  S.post=createPost(renderer,scene,camera); S.post.setSize(window.innerWidth,window.innerHeight);
  S.sword=createSword(camera,scene); camera.layers.enable(1); camera.layers.enable(2);
  S.ink=createInk(scene,camera,$('inkoverlay')); S.ink.resize(); S.ink.pointScale(window.innerHeight*S.renderer.getPixelRatio()/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov)/2)));
  S.audio=createAudio(); try{ S.audio.ensure(); }catch(e){} S.bugs=[];
  initInput();
  window.addEventListener('resize',onResize);
  window.__moze={S,G,THREE,startBattle,doSlash,doParry,doDash,doUlt,addMeter,canStand,surfaceY,requestLock,terrainH,shoreZ,updateCamera,updateMovement,aimBug,info,debugBugs:()=>S.bugs.map(d=>({k:d.kind,st:d.state,stT:+d.stateT.toFixed(2),tf:+(d.telegraphFor||0).toFixed(2),hp:d.hp,par:d.parried}))};
  try{ if(S.wet) S.wet.captureEnv(renderer,scene,[S.water]); }catch(e){ console.warn('puddle env failed',e); }
  // warm up shaders for sword, dragonfly, ink spirit and trail while the loading veil is still up (removes first-fight hitch)
  try{ S.sword.root.visible=true; S.sword.trailMesh.visible=true; if(S.sword.auraItems) for(const it of S.sword.auraItems) it.grp.visible=true; const tb=createBug('dragon',-99); tb.group.position.copy(camera.localToWorld(new THREE.Vector3(.25,-.25,-3.2))); const tb2=createBug('mayfly',-98); tb2.group.position.copy(camera.localToWorld(new THREE.Vector3(-.9,.55,-3.9))); scene.add(tb.group,tb2.group); for(let k=0;k<2;k++){ S.post.render(.016); await new Promise(r=>requestAnimationFrame(()=>r())); } tb.group.removeFromParent(); tb2.group.removeFromParent(); S.sword.root.visible=false; S.sword.trailMesh.visible=false; if(S.sword.auraItems) for(const it of S.sword.auraItems) it.grp.visible=false;  }catch(e){ console.warn('prewarm failed',e); }
  setLoad(1,'湖光已就绪'); $('loading').classList.add('hidden'); $('hud').classList.add('on'); S.ready=true;
  renderer.setAnimationLoop(loop);
}

function prepModel(root,key){
  root.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; o.frustumCulled=true; const mats=Array.isArray(o.material)?o.material:[o.material]; for(const m of mats){ if(!m) continue; m.envMapIntensity=.75; if(m.map) m.map.anisotropy=8; const n=(m.name||'').toLowerCase(); const isFoliage=/leav|fern|shrub|nettle|rooibos|branch/.test(n)||/leaves|twigs/.test(n); if(isFoliage||m.transparent){ if(m.map) m.map.colorSpace=THREE.SRGBColorSpace; if(m.transparent||m.alphaTest>0){ m.transparent=false; m.alphaTest=.42; m.depthWrite=true; m.side=THREE.DoubleSide; } } if(m.isMeshStandardMaterial){ m.roughness=Math.min(1,m.roughness*(m.roughnessMap?1:1.0)); } } } });
  if(key==='tree'){ root.traverse(o=>{ if(o.isMesh){ const n=(o.material&&o.material.name||'').toLowerCase(); if(n.includes('leaves')){ o.castShadow=true; o.material.alphaTest=.4; o.material.transparent=false; o.material.depthWrite=true; o.material.side=THREE.DoubleSide; } if(n.includes('trunk')||n.includes('branches')){ o.receiveShadow=true; } } }); }
}

function buildTerrain(scene,renderer){
  const NX=260,NZ=176,X0=-62,X1=62,Z0=-2.4,Z1=64;
  const pos=[],uv=[],col=[],idx=[];
  for(let j=0;j<=NZ;j++){ const v=j/NZ, z=lerp(Z0,Z1,v); for(let i=0;i<=NX;i++){ const u=i/NX, x=lerp(X0,X1,u); const y=terrainH(x,z); pos.push(x,y,z); uv.push(x/2.7,z/2.7); const wet=smooth(y,-.05,.62); const nv=n2(x*.8+3,z*.8+9); const soil=smooth(n2(x*1.7+5.2,z*1.1+2.4)+.25*Math.sin(x*3.1),.62,.82)*(1-wet*.9); let rr0=lerp(lerp(.20,.48,wet)*(.76+.2*nv),.27,soil), gg0=lerp(lerp(.26,.56,wet)*(.82+.16*nv),.22,soil), bb0=lerp(lerp(.17,.40,wet)*(.76+.15*nv),.15,soil); const pw=1-smooth(Math.abs(z-pathZ(x)),.5,1.35); if(pw>.001){ const sh=.82+.18*n2(x*1.7+2,z*1.7+5); rr0=lerp(rr0,.33*sh,pw*.88); gg0=lerp(gg0,.265*sh,pw*.88); bb0=lerp(bb0,.175*sh,pw*.88); } col.push(rr0,gg0,bb0); } }
  for(let j=0;j<NZ;j++) for(let i=0;i<NX;i++){ const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1; idx.push(a,c,b,b,c,d); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.setIndex(idx); g.computeVertexNormals();
  const tl=new THREE.TextureLoader(); const maxAniso=renderer.capabilities.getMaxAnisotropy();
  function load(url,srgb){ return tl.loadAsync(url).then(t=>{ t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=Math.min(8,maxAniso); if(srgb) t.colorSpace=THREE.SRGBColorSpace; return t; }); }
  Promise.all([load('assets/textures/ground/Color.jpg',true),load('assets/textures/ground/NormalGL.jpg',false),load('assets/textures/ground/Roughness.jpg',false)]).then(([map,normalMap,roughnessMap])=>{
    const mat=new THREE.MeshStandardMaterial({map,normalMap,roughnessMap,vertexColors:true,roughness:.8,metalness:0,color:0x747b69,envMapIntensity:.44,normalScale:new THREE.Vector2(1.08,1.08)}); const mesh=new THREE.Mesh(g,mat); mesh.receiveShadow=true; mesh.castShadow=true; scene.add(mesh); S.terrain=mesh; });
}
function ridgeMesh(z,width,baseH,amp,colorTop,colorBot,seed,opacity=1){
  const N=140, pos=[],col=[],idx=[]; const c1=new THREE.Color(colorTop),c2=new THREE.Color(colorBot);
  for(let i=0;i<=N;i++){ const t=i/N, x=(t-.5)*width; const env=Math.pow(Math.sin(Math.PI*t),.7); let h=0; h+=Math.sin(x*.011+seed)*.42; h+=Math.sin(x*.027+seed*2.1)*.25; h+=Math.sin(x*.071+seed*.7)*.11; h+=Math.pow(Math.abs(Math.sin(x*.0051+seed*.3)),3)*.6; h=(h*.5+.42)*amp; const top=baseH+h*Math.max(.18,env); pos.push(x,top,z); col.push(c1.r,c1.g,c1.b); pos.push(x,baseH-4,z); col.push(c2.r,c2.g,c2.b); if(i<N){ const a=i*2; idx.push(a,a+1,a+2,a+2,a+1,a+3); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.setIndex(idx); g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:true,toneMapped:true,transparent:opacity<1,opacity})); m.renderOrder=-2; m.frustumCulled=false; return m;
}
function buildRidges(scene){
  scene.add(ridgeMesh(-150,640,-2.2,9.5,0x1d3248,0x3e5468,7.7));
  scene.add(ridgeMesh(-560,1700,1,44,0x7c7b96,0xa696a8,.8));
  scene.add(ridgeMesh(-400,1250,-1,34,0x606883,0x8f8ba0,2.3));
  scene.add(ridgeMesh(-280,900,-1,23,0x46516c,0x73768f,4.1));
  scene.add(ridgeMesh(-170,640,-2,14,0x2e3d57,0x506079,6.2));
}

async function buildFlora(scene,loader){
  const mk=async(id)=>{ try{ return (await loader.loadAsync('assets/models/'+id+'/model.gltf')).scene; }catch(e){ console.warn('flora fail',id,e); return null; } };
  // rocks
  const rocks=await mk('rock_moss_set_01');
  if(rocks){ prepModel(rocks,'rocks'); rocks.updateMatrixWorld(true); const list=[...rocks.children]; console.log('rock children',list.map(o=>o.name)); 
    const placeRock=(i,x,z,s,ry)=>{ const o=list[i%list.length]; const c=o.clone(true); c.position.set(0,0,0); c.rotation.set(0,ry,0); c.scale.setScalar(s); const y=terrainH(x,z); c.position.set(x,y+s*.02,z); scene.add(c); };
    placeRock(0,-4.6,2.65,1.15,.4); placeRock(3,-3.4,2.35,.55,1.3); placeRock(1,3.8,2.9,.9,.8); placeRock(4,1.9,2.65,.45,2.0); placeRock(2,-7.8,1.85,1.3,.2); placeRock(5,6.2,3.4,.75,1.1); placeRock(1,-1.0,2.55,.35,2.4); placeRock(0,4.8,1.75,.95,.7); placeRock(2,-11.5,1.9,1.6,1.0);
  }
  const boulder=await mk('boulder_01'); if(boulder){ prepModel(boulder,'boulder'); boulder.scale.setScalar(1.45); boulder.rotation.y=.6; boulder.position.set(-8.6,terrainH(-8.6,-2.3)-.15,-2.3); scene.add(boulder); }
  // log on the shore
  const log=await mk('dead_tree_trunk'); if(log){ prepModel(log,'log'); log.scale.set(1.15,1.15,1.15); log.rotation.y=.25; log.rotation.z=.04; log.position.set(2.3,terrainH(2.3,4.65)+.12,4.65); scene.add(log); }
  const stump=await mk('tree_stump_01'); if(stump){ prepModel(stump,'stump'); stump.scale.setScalar(.9); stump.position.set(-3.0,terrainH(-3.0,4.2)-.08,4.2); scene.add(stump); }
  // ferns
  const ferns=await mk('fern_02');
  if(ferns){ prepModel(ferns,'ferns'); const list=[...ferns.children]; console.log('fern children',list.length,list.map(o=>o.name)); 
    const put=(i,x,z,s,ry,tilt=0)=>{ const c=list[i%list.length].clone(true); c.position.set(0,0,0); c.scale.setScalar(s); c.rotation.set(tilt,ry,0); c.position.set(x,terrainH(x,z)+.02,z); scene.add(c); };
    put(0,-5.6,3.25,.9,.2); put(1,-6.7,2.6,1.05,1.1); put(2,-3.7,3.85,.8,2.0); put(3,3.3,3.9,.72,2.6); put(0,4.4,3.55,.85,.9); put(2,-7.2,4.4,1.15,.4); put(1,2.2,5.0,.7,1.7); put(3,-1.9,4.9,.52,2.9); put(0,6.3,4.3,1.0,2.3); put(1,-9.4,3.2,.95,1.5); put(2,-3.1,5.4,.62,.6); put(0,4.2,5.9,.6,2.0); put(1,5.5,6.5,.72,1.2); put(3,-4.3,6.6,.5,2.2);
  }
  // low bushes at the edges
  const shrubs=await mk('shrub_03'); if(shrubs){ prepModel(shrubs,'shrubs'); const list=[...shrubs.children]; console.log('shrub children',list.length,list.map(o=>o.name));
    const put=(i,x,z,s,ry)=>{ const c=list[i%list.length].clone(true); c.position.set(0,0,0); c.scale.setScalar(s); c.rotation.set(0,ry,0); c.position.set(x,terrainH(x,z)-.02,z); scene.add(c); };
    put(0,-9.7,4.6,1.15,.3); put(1,-11.2,5.6,1.4,1.0); put(2,-7.9,6.2,1.0,2.1); put(3,8.3,4.9,1.15,1.7); put(1,10.8,5.5,1.5,2.2); put(2,-12.8,3.8,1.2,.8); put(0,12.5,3.6,1.3,.2);
  }
  const nettle=await mk('nettle_plant'); if(nettle){ prepModel(nettle,'nettle'); const list=[...nettle.children].filter(o=>o.isMesh); console.log('nettle children',list.length);
    const put=(i,x,z,s,ry)=>{ const c=list[i%list.length].clone(true); c.position.set(0,0,0); c.scale.setScalar(s); c.rotation.set(0,ry,0); c.position.set(x,terrainH(x,z),z); scene.add(c); };
    for(let k=0;k<14;k++){ const x=-6.8+k*.95+Math.sin(k*2.1)*.4; const z=3.45+Math.sin(k*1.7)*.55; put(k,x,z,.55+.25*(k%3),k*1.3); }
    put(4,-4.0,4.1,.7,.8); put(2,5.4,4.3,.55,1.2); put(1,-1.7,4.8,.6,.4);
  }
  // meadow grass clumps on the bank
  const grass=await mk('grass_medium_01');
  if(grass){ prepModel(grass,'grass'); grass.traverse(o=>{ if(o.isMesh&&o.material){ o.material.alphaTest=.23; o.material.transparent=false; o.material.depthWrite=true; o.material.side=THREE.DoubleSide; o.material.envMapIntensity=.75; } }); const gl=[...grass.children]; console.log('grass children',gl.length);
    let s=81237; const rnd=()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; };
    for(let k=0;k<120;k++){ const x=-4.8+rnd()*11.2; const z=3.15+rnd()*5.6; if(z<shoreZ(x)+.7) continue; if(Math.abs(x-1.25)<.32&&z>7.0) continue; const c=gl[Math.floor(rnd()*gl.length)].clone(true); c.position.set(0,0,0); const sc=1.0+rnd()*1.25; c.scale.set(sc,sc*(.8+rnd()*.65),sc); c.rotation.set(0,rnd()*6.28,0); c.position.set(x,terrainH(x,z)+.01,z); scene.add(c); }
  }
  const rooi=await mk('wild_rooibos_bush'); if(rooi){ prepModel(rooi,'rooi'); const list=[...rooi.children]; console.log('rooi children',list.length);
    const put=(i,x,z,s,ry)=>{ const c=list[i%list.length].clone(true); c.position.set(0,0,0); c.scale.setScalar(s); c.rotation.set(0,ry,0); c.position.set(x,terrainH(x,z),z); scene.add(c); };
    put(0,-11.5,2.5,1.2,.4); put(2,9.5,3.1,1.2,1.4); put(3,11.4,4.1,1.4,.8); put(1,-13.2,4.3,1.4,2.0);
  }
}

function buildDust(scene){
  const N=420, pos=new Float32Array(N*3); for(let i=0;i<N;i++){ pos[i*3]=(Math.random()-.5)*24; pos[i*3+1]=.4+Math.random()*5.8; pos[i*3+2]=6-Math.random()*24; }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'); const gr=x.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(255,240,215,1)'); gr.addColorStop(.4,'rgba(255,232,200,.5)'); gr.addColorStop(1,'rgba(255,230,200,0)'); x.fillStyle=gr; x.fillRect(0,0,64,64); const t=new THREE.CanvasTexture(c);
  const m=new THREE.PointsMaterial({size:.035,map:t,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending,color:0xffe1bb,sizeAttenuation:true}); const p=new THREE.Points(g,m); p.frustumCulled=false; scene.add(p); S.dust=p;
}

function buildAtmosphere(scene){
  // soft mist bands resting on the far lake
  const c=document.createElement('canvas'); c.width=256; c.height=64; const g=c.getContext('2d'); const gr=g.createLinearGradient(0,0,0,64); gr.addColorStop(0,'rgba(255,255,255,0)'); gr.addColorStop(.45,'rgba(255,255,255,.42)'); gr.addColorStop(.7,'rgba(255,255,255,.22)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,256,64); g.globalCompositeOperation='destination-out'; for(let i=0;i<40;i++){ g.beginPath(); g.ellipse(Math.random()*256,Math.random()*64,20+Math.random()*50,3+Math.random()*9,0,0,6.28); g.fillStyle='rgba(0,0,0,'+(Math.random()*.22)+')'; g.fill(); } g.globalCompositeOperation='destination-in'; const hg=g.createLinearGradient(0,0,256,0); hg.addColorStop(0,'rgba(0,0,0,0)'); hg.addColorStop(.28,'rgba(0,0,0,1)'); hg.addColorStop(.72,'rgba(0,0,0,1)'); hg.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=hg; g.fillRect(0,0,256,64); const mt=new THREE.CanvasTexture(c); mt.colorSpace=THREE.SRGBColorSpace;
  S.mists=[]; const mistDefs=[[-26,.75,-52,90,7,.15], [4,.4,-70,110,6,.2], [30,1.0,-95,120,8,.17], [-6,.9,-130,140,7,.15]];
  for(const [x,y,z,sx,sy,op] of mistDefs){ const mat=new THREE.SpriteMaterial({map:mt,transparent:true,opacity:op,depthWrite:false,fog:true,color:0xd7c9d2}); const sp=new THREE.Sprite(mat); sp.position.set(x,y,z); sp.scale.set(sx,sy,1); sp.renderOrder=1; scene.add(sp); S.mists.push({sp,baseX:x,phase:Math.random()*6.28,op}); }
  // drifting leaves / petals in the foreground air
  S.leaves=[]; const lg=new THREE.PlaneGeometry(.105,.045); lg.translate(0,0,0); const cols=[0x8d6b30,0x6f6a32,0x7e4e25,0x9a7a3e,0x4c5a2e]; S.leafMats=cols.map(cl=>new THREE.MeshStandardMaterial({color:cl,roughness:.8,metalness:0,side:THREE.DoubleSide,envMapIntensity:.4}));
  for(let i=0;i<22;i++){ const m=new THREE.Mesh(lg,S.leafMats[i%cols.length]); const s=rr(.6,1.3); m.scale.set(s,s,s); m.position.set(rr(-6,7),rr(.6,6.2),rr(-1.5,7.4)); m.rotation.set(rr(0,6),rr(0,6),rr(0,6)); scene.add(m); S.leaves.push({m,vx:rr(.06,.22),vy:rr(.10,.24),vz:rr(-.05,.05),ph:rr(0,6.28),rs:rr(.5,1.5)}); }
}
function updateAtmosphere(dt,realDt){
  if(S.mists){ for(const m of S.mists){ m.sp.position.x=m.baseX+Math.sin(S.time*.035+m.phase)*5; m.sp.material.opacity=m.op*(.85+.15*Math.sin(S.time*.11+m.phase)); } }
  if(S.leaves){ for(const l of S.leaves){ const m=l.m; const t=S.time; m.position.x+=(-l.vx+Math.sin(t*.7+l.ph)*.10)*dt; m.position.y-=l.vy*dt; m.position.z+=(l.vz+Math.cos(t*.43+l.ph)*.03)*dt; m.rotation.x+=l.rs*dt*.9; m.rotation.z+=l.rs*dt*1.15; m.rotation.y+=.25*Math.sin(t*.8+l.ph)*dt; if(m.position.y<.08||m.position.x<-8){ m.position.set(rr(-1,6.5),rr(4.4,6.4),rr(-1.5,7.0)); } } }
}

function setRenderPR(pr){ S.renderer.setPixelRatio(pr); S.renderer.setSize(window.innerWidth,window.innerHeight); if(S.post) S.post.setSize(window.innerWidth,window.innerHeight); if(S.ink){ S.ink.resize(); S.ink.pointScale(window.innerHeight*pr/(2*Math.tan(THREE.MathUtils.degToRad(S.camera.fov)/2))); } }
function onResize(){ const w=window.innerWidth,h=window.innerHeight; S.camera.aspect=w/h; S.camera.updateProjectionMatrix(); S.renderer.setSize(w,h); if(S.post) S.post.setSize(w,h); if(S.ink) S.ink.resize(); }

// ============================================================ input & camera
const rr=(a,b)=>a+Math.random()*(b-a);
const _a=new THREE.Vector3(), _b=new THREE.Vector3(), _c=new THREE.Vector3(), _f=new THREE.Vector3();
function ensureAudio(){ if(!G.audioStarted){ G.audioStarted=true; S.audio.ensure(); } }
function requestLock(){ try{ const c=S.renderer.domElement; const p=c.requestPointerLock&&c.requestPointerLock(); if(p&&p.catch) p.catch(()=>{}); }catch(e){} }
function updateLockUi(){ $('lockMsg').classList.toggle('on', G.mode==='battle' && !G.pointerLocked && !G.testMode); }
function clampLook(){ const yl=G.mode==='battle'?[-.95,.9]:[-Math.PI,Math.PI]; const pl=G.mode==='battle'?[-.62,.52]:[-.60,.55]; G.lookYaw=clamp(G.lookYaw,yl[0],yl[1]); G.lookPitch=clamp(G.lookPitch,pl[0],pl[1]); }
function canStand(x,z){ if(S.bridge&&S.bridge.walkable(x,z)) return true; if(x<-29.4||x>29.4||z>30.6) return false; if(z<shoreZ(x)+.45) return false; for(const [ox,oz,rd] of (S.colliders||[])){ const dx=x-ox,dz=z-oz; if(dx*dx+dz*dz<rd*rd) return false; } return true; }
function surfaceY(x,z){ if(S.bridge&&S.bridge.walkable(x,z)) return S.bridge.heightAt(x,z); return terrainH(x,z); }
function initInput(){
  const canvas=S.renderer.domElement;
  window.addEventListener('pointerdown',()=>{ ensureAudio(); },{passive:true});
  canvas.addEventListener('mousedown',e=>{ ensureAudio();
    if(e.button!==0&&e.button!==2) return;
    if(G.mode==='explore'){ if(e.button===0){ if(!S.testMode && !G.pointerLocked){ requestLock(); } else { startBattle(); } } return; }
    if(G.mode!=='battle') return;
    if(!S.testMode && !G.pointerLocked){ requestLock(); return; }
    if(e.button===0) doSlash(); else if(e.button===2) doParry();
  });
  window.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('mousemove',e=>{
    if(G.pointerLocked){ const k=G.mode==='battle'?.0015:.00115; G.lookYaw-=e.movementX*k; G.lookPitch-=e.movementY*k; clampLook(); }
    else if(G.mode!=='battle' && !S.testMode){ G.mouseNX=clamp((e.clientX/window.innerWidth-.5)*2,-1,1); G.mouseNY=clamp((e.clientY/window.innerHeight-.5)*2,-1,1); }
  });
  window.addEventListener('keydown',e=>{ const k=e.code;
    if(k==='KeyW'||k==='KeyA'||k==='KeyS'||k==='KeyD'||k==='ArrowUp'||k==='ArrowDown'||k==='ArrowLeft'||k==='ArrowRight') G.keys[k]=true;
    if(k==='ShiftLeft'||k==='ShiftRight'){ G.keys[k]=true; if(!e.repeat && G.mode==='battle') doDash(); }
    if(e.repeat) return;
    if(k==='Space'){ e.preventDefault(); if(G.mode==='explore') startBattle(); else if(G.mode==='battle') doDash(); }
    else if(k==='KeyQ'){ if(G.mode==='battle') doUlt(); }
  });
  window.addEventListener('keyup',e=>{ G.keys[e.code]=false; });
  $('btnFight').addEventListener('click',e=>{ e.stopPropagation(); ensureAudio(); if(G.mode==='explore') startBattle(); });
  document.addEventListener('pointerlockchange',()=>{ G.pointerLocked=(document.pointerLockElement===canvas); if(!G.pointerLocked && G.mode==='explore'){ G.mouseNX=clamp(-G.lookYaw/.42,-1,1); G.mouseNY=clamp(-G.lookPitch/.125,-1,1); } updateLockUi(); });
  window.addEventListener('blur',()=>{ G.keys={}; });
}
function updateMovement(realDt){
  G.dashCd=Math.max(0,G.dashCd-realDt); const frozen=(G.mode==='battle' && !G.pointerLocked && !S.testMode); let sp=0, moving=false;
  if(!frozen && (G.mode==='explore'||G.mode==='battle'||G.mode==='calm')){
    if(G.mode==='battle' && G.dashT>0){ G.dashT=Math.max(0,G.dashT-realDt); sp=Math.hypot(G.dashX,G.dashZ); const nx=S.camHome.x+G.dashX*realDt, nz=S.camHome.z+G.dashZ*realDt; if(canStand(nx,S.camHome.z)) S.camHome.x=nx; if(canStand(S.camHome.x,nz)) S.camHome.z=nz; moving=true; }
    else{ const k=G.keys; let iF=((k.KeyW||k.ArrowUp)?1:0)-((k.KeyS||k.ArrowDown)?1:0), iR=((k.KeyD||k.ArrowRight)?1:0)-((k.KeyA||k.ArrowLeft)?1:0);
      if(iF||iR){ const len=Math.hypot(iF,iR); iF/=len; iR/=len; const yaw=G.baseYaw+G.lookYaw, sy=Math.sin(yaw), cy=Math.cos(yaw); const sprint=!!(k.ShiftLeft||k.ShiftRight); sp=G.mode==='battle'?2.95:(sprint?4.7:2.75); const vx=(-sy*iF+cy*iR)*sp, vz=(-cy*iF-sy*iR)*sp; const nx=S.camHome.x+vx*realDt, nz=S.camHome.z+vz*realDt; if(canStand(nx,nz)){ S.camHome.x=nx; S.camHome.z=nz; } else if(canStand(nx,S.camHome.z)){ S.camHome.x=nx; } else if(canStand(S.camHome.x,nz)){ S.camHome.z=nz; } moving=true; } }
  }
  G.speedCur=THREE.MathUtils.damp(G.speedCur,moving?sp:0,moving?11:8,realDt); G.eyeY=THREE.MathUtils.damp(G.eyeY,surfaceY(S.camHome.x,S.camHome.z)+1.68,11,realDt); S.camHome.y=G.eyeY;
  if(G.speedCur>.5){ G.bobT+=realDt*G.speedCur*1.75; G.stepAcc+=G.speedCur*realDt; const stride=G.speedCur>3.6?1.95:1.5; if(G.stepAcc>stride){ G.stepAcc=0; if(S.audio.step) S.audio.step(G.speedCur>3.6); } } else G.stepAcc=1.2;
}
function doDash(){ if(G.mode!=='battle'||G.dashCd>0) return; G.dashCd=.95; G.dashT=.2; const yaw=G.baseYaw+G.lookYaw, sy=Math.sin(yaw), cy=Math.cos(yaw); const k=G.keys; let iF=((k.KeyW||k.ArrowUp)?1:0)-((k.KeyS||k.ArrowDown)?1:0), iR=((k.KeyD||k.ArrowRight)?1:0)-((k.KeyA||k.ArrowLeft)?1:0); if(!iF&&!iR) iF=1; const l=Math.hypot(iF,iR); iF/=l; iR/=l; const sp=11; G.dashX=(-sy*iF+cy*iR)*sp; G.dashZ=(-cy*iF-sy*iR)*sp; G.invulnT=Math.max(G.invulnT,.32); G.kickT=.2; G.kickDur=.2; G.kickRoll=rr(-.022,.022); G.kickSide=rr(-1,1); G.fovKick=Math.max(G.fovKick,1.7); if(S.audio.dash) S.audio.dash(); }

function updateCamera(realDt){
  if(G.mode!=='battle' && !G.pointerLocked && !S.testMode){ G.lookYaw=THREE.MathUtils.damp(G.lookYaw,-G.mouseNX*.42,5,realDt); G.lookPitch=THREE.MathUtils.damp(G.lookPitch,-G.mouseNY*.125,5,realDt); }
  clampLook();
  let roll=0,po=0,yo=0,fo=0;
  if(G.kickT>0){ G.kickT=Math.max(0,G.kickT-realDt); const q=1-G.kickT/Math.max(.001,G.kickDur); const e=Math.sin(Math.PI*q); roll=e*G.kickRoll; fo=e*G.fovKick; yo=e*.018*G.kickSide*Math.sin(q*6.5); }
  G.shake=THREE.MathUtils.damp(G.shake,0,7.5,realDt); po+=(Math.random()-.5)*.022*G.shake; yo+=(Math.random()-.5)*.022*G.shake; roll+=(Math.random()-.5)*.019*G.shake;
  const cam=S.camera; const fov=S.baseFov-fo; if(Math.abs(cam.fov-fov)>.01){ cam.fov=fov; cam.updateProjectionMatrix(); if(S.ink) S.ink.pointScale(window.innerHeight*S.renderer.getPixelRatio()/(2*Math.tan(THREE.MathUtils.degToRad(fov)/2))); }
  const bEnv=clamp(G.speedCur/2.4,0,1); const bobY=Math.sin(G.bobT*2)*.024*bEnv, bobX=Math.cos(G.bobT)*.017*bEnv, bobZ=Math.sin(G.bobT)*.010*bEnv; roll+=Math.sin(G.bobT)*.007*bEnv;
  cam.position.set(S.camHome.x+bobX+Math.sin(S.time*.55)*.007, S.camHome.y+bobY+Math.sin(S.time*.8)*.005, S.camHome.z+bobZ);
  cam.rotation.set(G.basePitch+G.lookPitch+po, G.baseYaw+G.lookYaw+yo, roll, 'YXZ'); cam.updateMatrixWorld(true);
}

// ============================================================ battle logic
const WAVES=[
  [ {k:'dragon',h:[-1.2,.20,-3.95],s:1.42}, {k:'mayfly',h:[-.52,-.28,-3.05],s:1.48}, {k:'dragon',h:[1.10,.08,-4.45],s:1.36}, {k:'mayfly',h:[.48,.36,-3.3],s:1.42}, {k:'dragon',h:[.10,.64,-5.15],s:1.46}, {k:'mayfly',h:[-.08,-.03,-3.9],s:1.5} ],
  [ {k:'mayfly',h:[-.82,.30,-3.25],s:1.45,sm:.9}, {k:'dragon',h:[1.12,.15,-4.3],s:1.38,sm:.9}, {k:'mayfly',h:[.5,-.30,-3.15],s:1.42,sm:.9}, {k:'dragon',h:[-.35,.60,-4.9],s:1.42,sm:.9}, {k:'mayfly',h:[-1.2,-.22,-3.75],s:1.46,sm:.9}, {k:'mayfly',h:[.96,.55,-4.1],s:1.42,sm:.9} ],
  [ {k:'dragon',h:[-.95,.25,-4.1],s:1.48,sm:.8,hp:5}, {k:'dragon',h:[1.0,.10,-4.6],s:1.42,sm:.82}, {k:'mayfly',h:[-.45,-.3,-3.1],s:1.46,sm:.8}, {k:'mayfly',h:[.5,.38,-3.35],s:1.42,sm:.8}, {k:'dragon',h:[.1,.68,-5.2],s:1.7,sm:.78,hp:6,elite:true}, {k:'mayfly',h:[-.05,-.02,-3.9],s:1.48,sm:.8} ]
];
const WAVE_NAMES=['第一阵 · 风起','第二阵 · 灯乱','第三阵 · 龙渊']; const WAVE_SHORT=['第一阵','第二阵','第三阵'];
function aliveBugs(){ let n=0; if(S.bugs) for(const d of S.bugs) if(d.alive) n++; return n; }
function clearBugs(){ if(S.bugs){ for(const d of S.bugs){ if(d.group.parent) d.group.parent.remove(d.group); } } S.bugs=[]; G.spawnQueue=[]; }
function beginWave(w){
  G.wave=w; G.spawnQueue=WAVES[w].slice(); G.spawnCd=.15; G.waveTotalCount=WAVES[w].length; G.waveKills=0; G.nextWaveT=0;
  const wm=$('waveMsg'); if(wm){ wm.textContent=WAVE_NAMES[w]||('第'+(w+1)+'阵'); wm.classList.add('on'); G.waveMsgT=1.5; }
  if(S.audio.wave) S.audio.wave(); updateBattleHud();
}
function spawnBug(sp){
  const d=createBug(sp.k, G.bugSeq++); if(sp.hp){ d.maxHp=sp.hp; d.hp=sp.hp; } d.sm=sp.sm||1; d.elite=!!sp.elite; d.home.set(sp.h[0],sp.h[1],sp.h[2]); d.size=sp.s*(sp.elite?1.14:1); d.group.scale.setScalar(d.size);
  const st=S.camera.localToWorld(new THREE.Vector3(sp.h[0]*2.2+rr(-1.2,1.2), -0.8+rr(0,.7), sp.h[2]-7.5+rr(-2,2)));
  d.group.position.copy(st); d.state='enter'; d.stateT=0; d.age=0; d.hitT=0; d.hitSide=1; d.scaleDirty=false; d.hoverFor=rr(1.6,2.9)*d.sm; d.telegraphFor=rr(.52,.68)*d.sm; d.lungeFrom=new THREE.Vector3(); d.lungeDur=.33*d.sm; d.lungeSide=rr(-.28,.28); d.parried=false; d.knock=new THREE.Vector3(); d.wingT=rr(0,20); d.bobP=rr(0,6.28); d.flash=0; d.setCharge(.15);
  S.scene.add(d.group); S.bugs.push(d);
}
function startBattle(){
  if(G.mode!=='explore') return;
  ensureAudio(); S.audio.setMode('battle'); S.audio.unsheathe();
  clearBugs(); G.mode='battle'; G.hp=G.maxHp; G.kills=0; G.combo=0; G.comboT=0; G.parryT=0; G.parryCd=0; G.slashCd=0; G.pendingSlash=-1; G.slowT=0; G.hitStop=0; G.winPending=0; G.losePending=0; G.bugSeq=0; G.slashCount=0; G.hurtT=0; G.invulnT=0; G.dashT=0; G.dashCd=0; G.bestCombo=0; G.score=0; G.playT=0; G.won=false; G.meter=0; G.ultCount=0; G.hits=0; G.parries=0; G.nextWaveT=0;
  G.allTotal=WAVES.reduce((n,w)=>n+w.length,0);
  G.lookYaw=clamp(G.lookYaw,-.4,.35); G.lookPitch=clamp(G.lookPitch,-.1,.16);
  S.sword.summon(); G.bigT=0; $('bigTitle').classList.remove('on'); $('exploreUi').classList.add('off'); $('battleUi').classList.add('on');
  beginWave(0); updateLockUi();
  if(!S.testMode && !G.pointerLocked) requestLock();
}
function endBattle(win){
  if(G.mode!=='battle') return;
  G.mode='calm'; G.calmT=0; G.calmWin=win; G.winPending=0; G.losePending=0; G.pendingSlash=-1; G.parryT=0; G.slowT=0; G.hitStop=0; G.dashT=0;
  clearBugs(); S.sword.lower(); S.audio.setMode('explore'); if(win) S.audio.clear(); else S.audio.fail();
  $('battleUi').classList.remove('on'); $('lockMsg').classList.remove('on'); $('bhCombo').classList.remove('on'); $('waveMsg').classList.remove('on');
  const cn=$('bigTitle').querySelector('.bt-cn'), en=$('bigTitle').querySelector('.bt-en'), st=$('bigTitle').querySelector('.bt-stats');
  cn.textContent=win?'湖 静':'息 散'; en.textContent=win?'THE LAKE IS STILL':'THE LAKE REMAINS';
  if(st) st.textContent=win?('斩妖 '+G.kills+'  ·  最高连斩 ×'+G.bestCombo+'  ·  用时 '+G.playT.toFixed(1)+'s  ·  '+G.score+' 分'):('斩妖 '+G.kills+'  ·  止于 '+(WAVE_SHORT[G.wave]||'湖心'));
  $('bigTitle').classList.add('on'); G.bigT=3.0;
}
function finishCalm(){
  G.mode='explore'; $('bigTitle').classList.remove('on'); $('exploreUi').classList.remove('off'); clearBugs(); G.hp=G.maxHp; G.kills=0; G.combo=0; G.wave=0; G.meter=0; G.ultCount=0; G.nextWaveT=0; G.losePending=0; G.slowT=0; G.hitStop=0; $('waveMsg').classList.remove('on'); S.audio.setMode('explore'); updateBattleHud();
  if(!S.testMode && !G.pointerLocked) updateLockUi();
}
function updateBattleHud(){
  $('bhKills').textContent=G.kills; const tot=$('bhTotal'); if(tot) tot.textContent='/ '+(G.allTotal||18); const wl=$('bhWave'); if(wl) wl.textContent=WAVE_SHORT[G.wave]||'';
  const pips=$('bhPips').children; for(let i=0;i<pips.length;i++) pips[i].classList.toggle('off', i>=G.hp);
  const mf=$('bhMeter')&&$('bhMeter').querySelector('i'); if(mf) mf.style.width=Math.round(G.meter)+'%'; const u=$('bhUlt'); if(u) u.classList.toggle('ready', G.meter>=100);
  const cb=$('bhCombo'); if(cb){ cb.querySelector('b').textContent='×'+G.combo; cb.classList.toggle('on', G.combo>=2); }
}
function addMeter(n){ if(G.mode!=='battle') return; const b=G.meter; G.meter=Math.min(100,G.meter+n); if(b<100&&G.meter>=100&&S.audio.readyChime) S.audio.readyChime(); updateBattleHud(); }
function doSlash(){
  if(G.mode!=='battle') return false;
  if(G.slashCd>0 || G.pendingSlash>=0 || !S.sword.canSlash()){ G.slashBuf=.22; return false; }
  if(!S.sword.slash()) return false;
  G.slashCd=.20; G.pendingSlash=.092; G.slashCount++; const q=G.slashCount%3; G.slashDir=q===1?1:(q===2?-1:.7); G.slashBuf=0; S.audio.slash(G.slashCount);
  G.kickT=.17; G.kickDur=.17; G.kickRoll=rr(-.022,.022); G.kickSide=G.slashDir; G.fovKick=Math.max(G.fovKick,.8);
}
function doParry(){
  if(G.mode!=='battle' || G.parryCd>0) return;
  if(!S.sword.parry()) return;
  G.parryCd=.6; G.parryT=.4; S.audio.slash(1);
  for(const d of S.bugs){ if(!d.alive) continue; if(d.state==='lunge' || (d.state==='telegraph' && d.stateT>d.telegraphFor*.28)) d.parried=true; }
}
function doUlt(){
  if(G.mode!=='battle' || G.meter<100) return;
  G.meter=0; G.ultCount++; if(S.audio.ult) S.audio.ult(); G.hitStop=.06; G.slowDur=.52; G.slowT=.52; G.shake=Math.max(G.shake,1.15); G.kickT=.46; G.kickDur=.46; G.kickRoll=rr(-.045,.045); G.fovKick=3.6; G.kickSide=rr(-1,1);
  const theme=(G.kills+G.ultCount)%5; S.ink.addOverlay(innerWidth*.5,innerHeight*.44,{shape:'fan',fanN:23,scale:1.58,theme,life:1.82,char:'狂',power:1.7,particles:270});
  for(let k=0;k<4;k++){ _a.set((k-1.5)*.95, rr(-.15,.55), -2.2-k*.7).applyMatrix4(S.camera.matrixWorld); S.ink.burst(_a,{theme,size:.72,power:4.6,ult:true,puffLife:1.0,ringLife:3.6,drops:32,sparks:50,puffs:2,puffOpacity:.34}); }
  S.ink.update(0,0);
  for(const d of [...S.bugs]){ if(!d.alive) continue; d.flash=1; d.knock.addScaledVector(_f.set(0,0,-1).applyQuaternion(S.camera.quaternion),4.5); damageBug(d,2,false,{fromUlt:true}); if(d.alive){ d.state='stunned'; d.stateT=0; } }
  updateBattleHud();
}
function resolveSlash(){
  const cam=S.camera; _f.set(0,0,-1).applyQuaternion(cam.quaternion); const cand=[];
  for(const d of S.bugs){ if(!d.alive) continue; _a.copy(d.group.position).sub(cam.position); const dist=_a.length(); if(dist>5.2) continue; const dot=_a.normalize().dot(_f); if(dot<.46) continue; cand.push({d,dist}); }
  cand.sort((a,b)=>a.dist-b.dist); let n=0; for(const c of cand){ if(n>=2) break; n++; damageBug(c.d,1,false); }
  if(n>0){ G.hitStop=Math.max(G.hitStop,.022); G.shake=Math.max(G.shake,.44); G.kickT=.15; G.kickDur=.15; G.kickRoll=(G.slashDir||1)*.018; G.kickSide=G.slashDir||1; G.fovKick=Math.max(G.fovKick,1.15); }
}
function damageBug(d,amount,parried,opts={}){
  if(!d.alive) return; d.hp-=amount; d.flash=1; G.hits++; d.hitT=.24; d.hitSide=parried?(d.hitSide||1):(G.slashDir||1); d.scaleDirty=true;
  _f.set(0,0,-1).applyQuaternion(S.camera.quaternion);
  if(!opts.fromUlt){ S.audio.chitin(); addMeter(parried?10:6); S.ink.hitSparks(d.group.position,_f); } else addMeter(3);
  d.knock.addScaledVector(_f, parried?4.2:(opts.fromUlt?3.0:3.1));
  G.shake=Math.max(G.shake,parried?.9:.36);
  if(d.hp<=0) killBug(d,parried,opts);
}
function killBug(d,parried,opts={}){
  if(!d.alive) return; d.alive=false; d.group.visible=false; const fromUlt=!!opts.fromUlt;
  G.kills++; G.waveKills=(G.waveKills||0)+1; G.combo++; G.bestCombo=Math.max(G.bestCombo||0,G.combo); G.comboT=3.2; G.score+=Math.round(100*(1+Math.min(G.combo,30)*.08));
  if(!fromUlt){
    addMeter(14);
    const wp=d.group.position.clone(); _a.copy(wp).project(S.camera); const sx=(_a.x*.5+.5)*window.innerWidth, sy=(-_a.y*.5+.5)*window.innerHeight;
    const chars=['斩','破','寂','散','惊','空']; const theme=((G.kills-1)+(G.ultCount||0))%5; const shape=parried?'tiger':((d.elite||G.kills%3===0)?'tiger':'dragon');
    S.ink.addOverlay(sx,sy,{shape:'fan',fanN:parried||d.elite?17:15,char:chars[Math.min(chars.length-1,G.kills-1)],flip:Math.random()<.5,scale:parried?1.15:1.0,life:1.58,theme,power:parried?1.45:1.15,particles:parried?230:190});
    S.ink.burst(wp,{theme,size:parried?1.12:1.0,power:parried?4.1:3.6,puffOpacity:parried?.68:.6,ringOpacity:parried?.86:.72,drops:64,sparks:88});
    S.audio.kill(G.kills-1); G.hitStop=.05; G.slowDur=.42; G.slowT=.42; G.shake=Math.max(G.shake,1.0);
    G.kickT=.42; G.kickDur=.42; G.kickRoll=rr(.026,.044)*(Math.random()<.5?-1:1); G.fovKick=parried?3.0:2.3; G.kickSide=rr(-1,1);
  } else { addMeter(8); if(S.audio.chitin) S.audio.chitin(); }
  updateBattleHud();
  if(aliveBugs()===0 && G.spawnQueue.length===0 && G.nextWaveT<=0 && G.winPending<=0){ if(G.wave<WAVES.length-1) G.nextWaveT=1.0; else { G.winPending=.95; G.won=true; } }
}
function playerHit(){
  if(G.mode!=='battle' || G.invulnT>0) return; G.invulnT=1.0; G.hp=Math.max(0,G.hp-1); G.hurtT=1; G.shake=1.1; G.kickT=.3; G.kickDur=.3; G.fovKick=1.5; G.kickRoll=rr(-.03,.03); S.audio.hurt(); updateBattleHud();
  if(G.hp<=0 && G.losePending<=0) G.losePending=.75;
}
function toCam(x,y,z,out){ return out.set(x,y,z).applyMatrix4(S.camera.matrixWorld); }
function updateBug(d,dt){
  const sm=d.sm||1; d.age+=dt; d.wingT+=dt; d.stateT+=dt; d.flash=Math.max(0,d.flash-dt*6.5); d.setFlash(d.flash); d.knock.multiplyScalar(Math.exp(-5.8*dt));
  const h=d.home; const bx=Math.sin(d.wingT*.62+d.bobP*1.3)*.20, by=Math.sin(d.wingT*1.25+d.bobP)*.12, bz=Math.cos(d.wingT*.45+d.bobP)*.15;
  const homeW=toCam(h.x+bx,h.y+by,h.z+bz,_a);
  let target=homeW, lerpK=1.7, charge=.2, energy=1, snap=false;
  if(d.state==='enter'){ charge=.15; if(d.group.position.distanceTo(homeW)<.5){ d.state='hover'; d.stateT=0; d.hoverFor=rr(1.6,2.8)*sm; } }
  else if(d.state==='hover'){ charge=.2+.4*Math.max(0,1-(d.hoverFor-d.stateT)/.6); if(d.stateT>=d.hoverFor && G.hp>0 && G.losePending<=0){ d.state='telegraph'; d.stateT=0; d.telegraphFor=rr(.52,.68)*sm; d.parried=false; d.lungeSide=rr(-.3,.3); } }
  else if(d.state==='telegraph'){ charge=1; energy=1.22; const q=clamp(d.stateT/d.telegraphFor,0,1); const bk=.16+.3*Math.sin(q*Math.PI); target=toCam(h.x+bx*.4,h.y+by*.4+bk*.4,h.z+bz*.4-bk,_b); lerpK=5.5; if(d.stateT>=d.telegraphFor){ d.state='lunge'; d.stateT=0; d.lungeFrom.copy(d.group.position); d.lungeDur=.33*sm; } }
  else if(d.state==='lunge'){ charge=1.3; energy=1.35; const q=clamp(d.stateT/d.lungeDur,0,1); target=toCam(h.x*.15+d.lungeSide, .02, -.82,_b); target.lerpVectors(d.lungeFrom,target,Math.pow(q,1.5)); snap=true;
    if(d.stateT>=d.lungeDur){ if(d.parried){ d.parried=false; G.parries=(G.parries||0)+1; S.audio.parry(); damageBug(d,2,true); if(!d.alive) return; d.state='stunned'; d.stateT=0; d.knock.addScaledVector(_f.set(0,0,-1).applyQuaternion(S.camera.quaternion),2.4); }
      else { playerHit(); d.state='retreat'; d.stateT=0; } } }
  else if(d.state==='stunned'){ charge=.1; energy=.7; lerpK=2.6; if(d.stateT>.9*sm){ d.state='retreat'; d.stateT=0; } }
  else if(d.state==='retreat'){ charge=.15; lerpK=2.7; if(d.group.position.distanceTo(homeW)<.55){ d.state='hover'; d.stateT=0; d.hoverFor=rr(1.5,2.7)*sm; } }
  if(snap) d.group.position.copy(target); else d.group.position.lerp(target,1-Math.exp(-lerpK*dt));
  d.group.position.addScaledVector(d.knock,dt);
  d.group.lookAt(S.camera.position.x,S.camera.position.y-.06,S.camera.position.z);
  const sideRot=(d.idx%2?1:-1)*(d.state==='lunge'||d.state==='telegraph'?.10:.34); d.group.rotateY(sideRot); d.group.rotateX(.04);
  d.group.rotateZ(Math.sin(d.wingT*1.7+d.bobP)*.07 + (d.state==='telegraph'?Math.sin(d.stateT*26)*.055:0));
  if(d.hitT>0){ d.hitT=Math.max(0,d.hitT-dt); const hu=d.hitT/.24; d.group.rotateZ((d.hitSide||1)*hu*.62); d.group.rotateX(hu*.22); d.group.scale.setScalar(d.size*(1+hu*.10)); } else if(d.scaleDirty){ d.group.scale.setScalar(d.size); d.scaleDirty=false; }
  d.updateWings(d.wingT,dt,energy); d.setCharge(clamp(charge,0,1));
}
function updateBattle(dt,realDt){
  G.playT+=realDt; G.parryT=Math.max(0,G.parryT-dt); G.parryCd=Math.max(0,G.parryCd-dt); G.slashCd=Math.max(0,G.slashCd-dt); G.invulnT=Math.max(0,G.invulnT-dt); if(G.ultBoostT>0) G.ultBoostT=Math.max(0,G.ultBoostT-realDt);
  if(G.comboT>0){ G.comboT-=realDt; if(G.comboT<=0&&G.combo>0){ G.combo=0; updateBattleHud(); } }
  if(G.pendingSlash>=0){ G.pendingSlash-=dt; if(G.pendingSlash<=0){ G.pendingSlash=-1; resolveSlash(); } }
  if(G.slashBuf>0){ G.slashBuf-=realDt; if(G.slashBuf<=0) G.slashBuf=0; else if(G.slashCd<=0&&G.pendingSlash<0&&S.sword.canSlash()){ G.slashBuf=0; doSlash(); } }
  if(G.nextWaveT>0){ G.nextWaveT-=realDt; if(G.nextWaveT<=0){ beginWave(G.wave+1); } }
  if(G.nextWaveT<=0 && G.spawnQueue.length && aliveBugs()<4){ G.spawnCd-=dt; if(G.spawnCd<=0){ spawnBug(G.spawnQueue.shift()); G.spawnCd=.5; } }
  for(let i=S.bugs.length-1;i>=0;i--){ const d=S.bugs[i]; if(d.alive) updateBug(d,dt); }
  if(S.bugs.some(d=>!d.alive)) S.bugs=S.bugs.filter(d=>d.alive);
}

function aimBug(i=0){
  const list=S.bugs.filter(d=>d.alive); const d=list[Math.min(Math.max(0,i),list.length-1)]; if(!d) return false;
  _a.copy(d.group.position).sub(S.camHome); const yaw=Math.atan2(-_a.x,-_a.z), pitch=Math.atan2(_a.y,Math.hypot(_a.x,_a.z)); G.lookYaw=yaw-G.baseYaw; G.lookPitch=pitch-G.basePitch; clampLook(); return true;
}
function info(){ return {mode:G.mode,hp:G.hp,kills:G.kills,alive:aliveBugs(),queue:G.spawnQueue.length,wave:G.wave,meter:+G.meter.toFixed(0),combo:G.combo,bestCombo:G.bestCombo||0,x:+S.camHome.x.toFixed(2),z:+S.camHome.z.toFixed(2),y:+S.camHome.y.toFixed(2),lookYaw:+G.lookYaw.toFixed(2),lookPitch:+G.lookPitch.toFixed(2),locked:G.pointerLocked,test:!!S.testMode,sword:S.sword.raised,time:+S.time.toFixed(2)}; }

// ============================================================ main loop
function loop(now){
  now=now||performance.now(); const realDt=Math.min(.05,Math.max(.001,(now-(S.pPrev||now))/1000)); S.pPrev=now; S.frame++;
  let ts=1; if(G.hitStop>0){ G.hitStop-=realDt; ts=.03; } else if(G.slowT>0){ G.slowT=Math.max(0,G.slowT-realDt); const q=G.slowT/G.slowDur; ts=lerp(.19,1,smooth(1-q,.58,1)); }
  const dt=realDt*ts; S.time+=realDt;
  if(S.ready&&S.post){ const p=G.perf; if(!p.cur){ p.cur=S.renderer.getPixelRatio(); p.max=p.cur; } p.acc+=realDt; p.n++; p.maxDt=Math.max(p.maxDt||0,realDt); if(p.acc>=2.2){ const fps=p.n/p.acc; p.acc=0; p.n=0; if(S.time-(p.lastChange||0)>6 && fps<52 && p.cur>p.min+.01){ p.cur=Math.max(p.min,p.cur-.15); setRenderPR(p.cur); p.lowT=0; p.maxDt=0; p.lastChange=S.time; } else if(fps>118&&p.cur<p.max-.01){ p.lowT+=2.2; if(p.lowT>10){ p.cur=Math.min(p.max,p.cur+.1); setRenderPR(p.cur); p.lowT=0; p.lastChange=S.time; } } else p.lowT=0; } }
  updateMovement(realDt);
  updateCamera(realDt);
  const frozen=(G.mode==='battle' && !G.pointerLocked && !S.testMode);
  if(G.mode==='battle' && !frozen) updateBattle(dt,realDt);
  // real-time battle timers
  if(G.mode==='battle'){
    if(!frozen){ if(G.winPending>0){ G.winPending-=realDt; if(G.winPending<=0) endBattle(true); } else if(G.losePending>0){ G.losePending-=realDt; if(G.losePending<=0) endBattle(false); } }
  } else if(G.mode==='calm'){ G.calmT+=realDt; if(G.bigT>0){ G.bigT-=realDt; if(G.bigT<=0) $('bigTitle').classList.remove('on'); } if(G.calmT>=3.2) finishCalm(); }
  if(G.hurtT>0){ G.hurtT=Math.max(0,G.hurtT-realDt*2.6); }
  if(G.waveMsgT>0){ G.waveMsgT-=realDt; if(G.waveMsgT<=0){ const wm=$('waveMsg'); if(wm) wm.classList.remove('on'); } }
  $('dmg').style.opacity=(G.hurtT*.82).toFixed(3);
  S.sword.update(G.mode==='battle'&&!frozen?dt:realDt,null);
  if(S.water) S.water.material.uniforms.time.value+=dt*.55;
  if(S.dust){ S.dust.rotation.y+=dt*.002; S.dust.position.y=Math.sin(S.time*.1)*.08; }
  if(S.tree) S.tree.rotation.z=Math.sin(S.time*.42)*.004;
  if(S.arch&&S.arch.lights&&S.arch.lights.length){ const L=S.arch.lights[0]; L.intensity=26*(.9+.085*Math.sin(S.time*8.7)+.035*Math.sin(S.time*17.3)); }
  if(S.bridge) S.bridge.update(S.time,realDt);
  if(S.meadow) S.meadow.update(S.time);
  updateAtmosphere(dt,realDt);
  S.ink.update(dt,realDt); if(S.wet) S.wet.update(S.time,realDt); { const it=(G.mode!=='battle'&&S.bridge&&S.bridge.walkable(S.camHome.x,S.camHome.z))?1:(S.camHome.z<4.2&&S.camHome.x>6&&S.camHome.x<14?.5:0); G.industrial=THREE.MathUtils.damp(G.industrial||0,it,2.2,realDt); if(S.audio.setIndustrial) S.audio.setIndustrial(G.industrial); }
  S.audio.update(realDt);
  if(S.post) S.post.render(realDt); else S.renderer.render(S.scene,S.camera);
}
init().catch(e=>{ console.error('INIT ERROR',e); window.__initError=String(e&&(e.stack||e.message||e)); const st=document.querySelector('.ld-status'); if(st) st.textContent='初始化失败：'+(e&&(e.message||e)); });
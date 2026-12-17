import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
// Station Zero steel observation bridge: diamond-plate marches, open steel grating, rusted trestles, radar beacon platform.
function rngf(seed){ let a=seed>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function hazardTexture(){ const c=document.createElement('canvas'); c.width=512; c.height=64; const g=c.getContext('2d'); g.fillStyle='#c98a2b'; g.fillRect(0,0,512,64); g.fillStyle='#15181c'; for(let i=-3;i<13;i++){ g.beginPath(); g.moveTo(i*64,64); g.lineTo(i*64+32,64); g.lineTo(i*64+32+48,0); g.lineTo(i*64+48,0); g.closePath(); g.fill(); } const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=8; return t; }
function signCanvas(title,sub,fs=92){ const c=document.createElement('canvas'); c.width=1024; c.height=256; const g=c.getContext('2d'); g.clearRect(0,0,1024,256); g.strokeStyle='rgba(190,207,218,.55)'; g.lineWidth=5; g.strokeRect(8,8,1008,240); g.fillStyle='rgba(207,221,230,.92)'; g.textBaseline='middle'; g.font='700 '+fs+'px Bahnschrift,"Microsoft YaHei","Noto Sans SC",sans-serif'; g.fillText(title,38,102); g.fillStyle='rgba(190,204,214,.72)'; g.font='500 34px Bahnschrift,"Microsoft YaHei",sans-serif'; g.fillText(sub,42,196); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }
function consoleCanvas(){ const c=document.createElement('canvas'); c.width=512; c.height=320; const g=c.getContext('2d'); g.fillStyle='#041014'; g.fillRect(0,0,512,320); g.strokeStyle='rgba(70,190,205,.18)'; g.lineWidth=1; for(let x=0;x<512;x+=32){ g.beginPath(); g.moveTo(x,0); g.lineTo(x,320); g.stroke(); } for(let y=0;y<320;y+=32){ g.beginPath(); g.moveTo(0,y); g.lineTo(512,y); g.stroke(); } g.fillStyle='#8ee8f0'; g.font='600 30px Bahnschrift,monospace'; g.fillText('STATION ZERO // BEACON 07',24,46); g.fillStyle='#ffbe6c'; g.font='500 24px Bahnschrift,monospace'; g.fillText('LINK ..... LOST',24,92); g.fillStyle='#7ed8e0'; g.fillText('LAKE DRIFT  +0.37 m',24,128); g.fillText('ARRAY TEMP  14.8 C',24,162); g.strokeStyle='rgba(126,216,224,.8)'; g.lineWidth=2; g.beginPath(); for(let i=0;i<=96;i++){ const x=24+i*4.8, y=262-22*Math.sin(i*.19)*Math.exp(-i*.012)-8*Math.sin(i*.7); if(!i) g.moveTo(x,y); else g.lineTo(x,y); } g.stroke(); g.fillStyle='#ff5f42'; g.beginPath(); g.arc(452,232,8,0,6.283); g.fill(); g.fillStyle='rgba(255,190,108,.9)'; g.font='500 21px Bahnschrift,monospace'; g.fillText('NO SIGNAL',392,278); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }

export async function buildSteelBridge(scene,terrainH,shoreZ,pathZ){
  const BASE='assets/textures/industrial/'; const tl=new THREE.TextureLoader();
  const load=async(f,srgb)=>{ const t=await tl.loadAsync(BASE+f); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=8; if(srgb) t.colorSpace=THREE.SRGBColorSpace; return t; };
  const FS={ grateC:['MetalWalkway001_2K-JPG_Color.jpg',1], grateN:['MetalWalkway001_2K-JPG_NormalGL.jpg',0], grateR:['MetalWalkway001_2K-JPG_Roughness.jpg',0], grateM:['MetalWalkway001_2K-JPG_Metalness.jpg',0], grateO:['MetalWalkway001_2K-JPG_Opacity.jpg',0], diaC:['DiamondPlate001_2K-JPG_Color.jpg',1], diaN:['DiamondPlate001_2K-JPG_NormalGL.jpg',0], diaR:['DiamondPlate001_2K-JPG_Roughness.jpg',0], diaM:['DiamondPlate001_2K-JPG_Metalness.jpg',0], plC:['MetalPlates006_2K-JPG_Color.jpg',1], plN:['MetalPlates006_2K-JPG_NormalGL.jpg',0], plR:['MetalPlates006_2K-JPG_Roughness.jpg',0], plM:['MetalPlates006_2K-JPG_Metalness.jpg',0], dkC:['Metal038_2K-JPG_Color.jpg',1], dkN:['Metal038_2K-JPG_NormalGL.jpg',0], dkR:['Metal038_2K-JPG_Roughness.jpg',0], dkM:['Metal038_2K-JPG_Metalness.jpg',0], ptC:['PaintedMetal001_2K-JPG_Color.jpg',1], ptN:['PaintedMetal001_2K-JPG_NormalGL.jpg',0], ptR:['PaintedMetal001_2K-JPG_Roughness.jpg',0], ptM:['PaintedMetal001_2K-JPG_Metalness.jpg',0], coC:['Concrete034_2K-JPG_Color.jpg',1], coN:['Concrete034_2K-JPG_NormalGL.jpg',0], coR:['Concrete034_2K-JPG_Roughness.jpg',0] };
  const T={}; await Promise.all(Object.entries(FS).map(async([k,[f,s]])=>{ T[k]=await load(f,!!s); }));
  const rep=(t,x,y)=>{ const c=t.clone(); c.repeat.set(x,y); c.needsUpdate=true; return c; };
  const P={ x:9.8, deckY:1.25, zRampStart:7.05, zRampEnd:2.4, zEnd:-17.35, hw:1.6, pcx:9.8, pcz:-21.4, pr:4.15, walkR:3.92 }; const rampTop=terrainH(P.x,P.zRampStart)+.065; P.rampTop=rampTop;
  const g=new THREE.Group(); g.name='steelbridge'; scene.add(g);
  // ---------------- materials ----------------
  const dark=new THREE.MeshStandardMaterial({map:rep(T.dkC,2,2),normalMap:rep(T.dkN,2,2),roughnessMap:rep(T.dkR,2,2),metalnessMap:rep(T.dkM,2,2),color:0x859199,roughness:.64,metalness:.86,normalScale:new THREE.Vector2(.9,.9),envMapIntensity:.8});
  const darkFine=new THREE.MeshStandardMaterial({map:rep(T.plC,1.2,2),normalMap:rep(T.plN,1.2,2),roughnessMap:rep(T.plR,1.2,2),metalnessMap:rep(T.plM,1.2,2),color:0x707c84,roughness:.58,metalness:.85,envMapIntensity:.8});
  const orange=new THREE.MeshStandardMaterial({map:rep(T.ptC,1.4,1.8),normalMap:rep(T.ptN,1.4,1.8),roughnessMap:rep(T.ptR,1.4,1.8),metalnessMap:rep(T.ptM,1.4,1.8),color:0xbd7d45,roughness:.68,metalness:.48,envMapIntensity:.6});
  const rust=new THREE.MeshStandardMaterial({map:rep(T.ptC,1.8,1.8),normalMap:rep(T.ptN,1.8,1.8),roughnessMap:rep(T.ptR,1.8,1.8),metalnessMap:rep(T.ptM,1.8,1.8),color:0x9b5a36,roughness:.86,metalness:.55,envMapIntensity:.42});
  const rustDark=new THREE.MeshStandardMaterial({map:rep(T.ptC,1.3,2.4),normalMap:rep(T.ptN,1.3,2.4),roughnessMap:rep(T.ptR,1.3,2.4),metalnessMap:rep(T.ptM,1.3,2.4),color:0x6f4a38,roughness:.9,metalness:.5,envMapIntensity:.38});
  const concrete=new THREE.MeshStandardMaterial({map:rep(T.coC,2,2),normalMap:rep(T.coN,2,2),roughnessMap:rep(T.coR,2,2),color:0x8a908b,roughness:.92,metalness:.03,envMapIntensity:.3});
  const diaMat=new THREE.MeshStandardMaterial({map:rep(T.diaC,1.15,32),normalMap:rep(T.diaN,1.15,32),roughnessMap:rep(T.diaR,1.15,32),metalnessMap:rep(T.diaM,1.15,32),color:0x829096,roughness:.84,metalness:.78,normalScale:new THREE.Vector2(.9,.9),envMapIntensity:.64});
  const diaRamp=new THREE.MeshStandardMaterial({map:rep(T.diaC,1.3,7),normalMap:rep(T.diaN,1.3,7),roughnessMap:rep(T.diaR,1.3,7),metalnessMap:rep(T.diaM,1.3,7),color:0x829096,roughness:.84,metalness:.78,normalScale:new THREE.Vector2(.9,.9),envMapIntensity:.64});
  const diaPlat=new THREE.MeshStandardMaterial({map:rep(T.diaC,5.4,5.4),normalMap:rep(T.diaN,5.4,5.4),roughnessMap:rep(T.diaR,5.4,5.4),metalnessMap:rep(T.diaM,5.4,5.4),color:0x7c8a91,roughness:.84,metalness:.78,normalScale:new THREE.Vector2(.9,.9),envMapIntensity:.64});
  const grate=new THREE.MeshStandardMaterial({map:rep(T.grateC,1.7,15),normalMap:rep(T.grateN,1.7,15),roughnessMap:rep(T.grateR,1.7,15),metalnessMap:rep(T.grateM,1.7,15),alphaMap:rep(T.grateO,1.7,15),alphaTest:.42,transparent:false,side:THREE.DoubleSide,color:0x74828c,roughness:.8,metalness:.86,normalScale:new THREE.Vector2(.85,.85),envMapIntensity:.6});
  const gratePlat=new THREE.MeshStandardMaterial({map:rep(T.grateC,2.5,2.5),normalMap:rep(T.grateN,2.5,2.5),roughnessMap:rep(T.grateR,2.5,2.5),metalnessMap:rep(T.grateM,2.5,2.5),alphaMap:rep(T.grateO,2.5,2.5),alphaTest:.42,transparent:false,side:THREE.DoubleSide,color:0x72818a,roughness:.8,metalness:.86,envMapIntensity:.6});
  const hazardMat=new THREE.MeshStandardMaterial({map:(()=>{const t=hazardTexture(); t.repeat.set(16,1); return t;})(),roughness:.72,metalness:.35,envMapIntensity:.4});
  const steelBare=new THREE.MeshStandardMaterial({color:0x8f9aa0,metalness:.95,roughness:.38,envMapIntensity:1.0});
  const black=new THREE.MeshStandardMaterial({color:0x161a1d,metalness:.4,roughness:.7,envMapIntensity:.35});
  const copper=new THREE.MeshStandardMaterial({color:0xa87648,metalness:1,roughness:.42,envMapIntensity:1.0});
  const glassRed=new THREE.MeshBasicMaterial({color:new THREE.Color(3.0,.32,.14),fog:false});
  const glowRed=glassRed; const radar=new THREE.Group(); const blinkers=[];
  const glowWarm=new THREE.MeshBasicMaterial({color:new THREE.Color(3.4,1.62,.62),fog:false}); const glowCool=new THREE.MeshBasicMaterial({color:new THREE.Color(1.1,2.0,2.9),fog:false}); const glowGreen=new THREE.MeshBasicMaterial({color:new THREE.Color(.3,1.8,.75),fog:false}); const glowAmber=new THREE.MeshBasicMaterial({color:new THREE.Color(3.0,1.55,.35),fog:false});
  // ---------------- helpers ----------------
  function add(mesh,cast=true,rec=true){ mesh.castShadow=cast; mesh.receiveShadow=rec; g.add(mesh); return mesh; }
  const box=(w,h,d,mat,x,y,z,ry=0,rx=0,rz=0,cast=true)=> { const m=add(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat),cast,true); m.position.set(x,y,z); m.rotation.set(rx,ry,rz); return m; };
  const rbox=(w,h,d,r,mat,x,y,z,ry=0,rx=0,rz=0,cast=true)=> { const m=add(new THREE.Mesh(new RoundedBoxGeometry(w,h,d,2,r),mat),cast,true); m.position.set(x,y,z); m.rotation.set(rx,ry,rz); return m; };
  const cyl=(rt,rb,h,mat,x,y,z,rx=0,ry=0,rz=0,seg=12,cast=true)=> { const m=add(new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat),cast,true); m.position.set(x,y,z); m.rotation.set(rx,ry,rz); return m; };
  const _ba=new THREE.Vector3(),_bb=new THREE.Vector3(),_bd=new THREE.Vector3(),_bq=new THREE.Quaternion(),_by=new THREE.Vector3(0,1,0);
  function rod(a,b,r,mat,seg=8,cast=true){ _bd.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]); const len=_bd.length(); const m=add(new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,seg),mat),cast,true); m.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2); _bq.setFromUnitVectors(_by,_bd.normalize()); m.quaternion.copy(_bq); return m; }
  function bolt(x,y,z,r=.035,mat=steelBare){ return add(new THREE.Mesh(new THREE.SphereGeometry(r,8,6),mat),false,false).position.set(x,y,z); }
  function boltAt(x,y,z,r=.035){ const m=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),steelBare); m.position.set(x,y,z); g.add(m); }
  const D=P.deckY, X=P.x, HW=P.hw; const deckLen=P.zRampEnd-P.zEnd; const deckZ=(P.zEnd+P.zRampEnd)/2;
  // ================= deck over the lake =================
  // diamond-plate side marches
  for(const s of [-1,1]){ const p=new THREE.Mesh(new THREE.PlaneGeometry(.66,deckLen),diaMat); p.rotation.x=-Math.PI/2; p.position.set(X+s*1.27,D+.012,deckZ); p.receiveShadow=true; g.add(p); }
  // open steel grating centre (MetalWalkway001 from Station Zero)
  { const p=new THREE.Mesh(new THREE.PlaneGeometry(1.90,deckLen),grate); p.rotation.x=-Math.PI/2; p.position.set(X,D+.016,deckZ); p.receiveShadow=true; p.renderOrder=1; g.add(p); }
  // side girders, cross beams and stringers
  for(const s of [-1,1]){ rbox(.17,.35,deckLen+.2,.035,dark,X+s*1.66,D-.17,deckZ); rbox(.09,.12,deckLen,.03,darkFine,X+s*.55,D-.11,deckZ); box(.045,.11,deckLen,hazardMat,X+s*(HW-.015),D+.09,deckZ); }
  for(let z=P.zRampEnd-.3; z>P.zEnd; z-=2.05){ rbox(3.36,.17,.13,.04,dark,X,D-.115,z); rbox(3.3,.055,.09,.022,darkFine,X,D-.035,z); for(const s of [-1,1]) for(const q of [-1.25,-.55,.55,1.25]) if(Math.abs(q)<1.3) boltAt(X+s*q,D-.025,z,.028); }
  for(let z=P.zRampEnd-.15; z>P.zEnd; z-=1.02){ rbox(1.92,.055,.058,.02,darkFine,X,D-.075,z); }
  // ================= ramp from the bank =================
  { const rampLen=Math.hypot(P.zRampStart-P.zRampEnd,rampTop-D); const ang=Math.atan2(rampTop-D,P.zRampStart-P.zRampEnd); const mz=(P.zRampStart+P.zRampEnd)/2; const my=(rampTop+D)/2;
    const top=box(3.2,.095,rampLen,diaRamp,X,my-.048,mz,0,-ang); const under=box(3.26,.24,rampLen,dark,X,my-.205,mz,0,-ang); for(const s of [-1,1]){ const rb=box(.13,.42,rampLen,dark,X+s*1.63,my-.17,mz,0,-ang); const kb=box(.04,.15,rampLen,hazardMat,X+s*(HW-.02),my+.125,mz,0,-ang); }
    // steel ramp stringers / handrails
    for(const s of [-1,1]){ rod([X+s*1.68,rampTop+.96,P.zRampStart-.05],[X+s*1.68,D+.96,P.zRampEnd],[.042],orange); rod([X+s*1.68,rampTop+.5,P.zRampStart-.05],[X+s*1.68,D+.5,P.zRampEnd],[.034],rust); for(const t of [0,.33,.66,1]){ const z=P.zRampStart+(P.zRampEnd-P.zRampStart)*t; const yy=rampTop+(D-rampTop)*t; const pp=cyl(.04,.05,1.03,dark,X+s*1.68,yy+.48,z,0,0,0,12); cyl(.06,.06,.07,orange,X+s*1.68,yy+.995,z,0,0,0,14); } }
    // concrete threshold & side kerbs
    box(3.6,.22,.5,concrete,X,terrainH(X,P.zRampStart)+.02,P.zRampStart+.1); box(3.5,.03,.16,hazardMat,X,rampTop+.035,P.zRampEnd+.04,0,-ang);
    // entrance bollards
    for(const s of [-1,1]){ cyl(.13,.15,.95,concrete,X+s*2.05,terrainH(X+s*2.05,6.85)+.45,6.85,0,0,0,12); cyl(.135,.135,.22,hazardMat,X+s*2.05,terrainH(X+s*2.05,6.85)+.78,6.85,0,0,0,12); }
  }
  // ================= trestle legs in the lake =================
  for(const z of [1.35,-2.4,-6.3,-10.2,-14.1,-16.9]){ for(const s of [-1,1]){ const lx=X+s*1.22; cyl(.13,.145,D+1.55,dark,lx,(D+1.55)/2-1.55,z,0,0,0,12); cyl(.33,.36,.45,concrete,lx,.12,z,0,0,0,14); cyl(.18,.19,.12,rust,lx,.72,z,0,0,0,12); } box(3.05,.18,.14,dark,X,D-.3,z); box(2.6,.1,.1,rust,X,.78,z); rod([X-1.22,.95,z+.15],[X+1.22,D-.4,z+.15],.05,rustDark,8); rod([X+1.22,.95,z-.15],[X-1.22,D-.4,z-.15],.05,rustDark,8); }
  for(const s of [-1,1]) rod([X+s*1.22,.85,1.5],[X+s*1.22,.8,-16.9],.045,rustDark,8,false);
  // ================= railings + kick plate hazard =================
  for(const s of [-1,1]){ const rx=X+s*1.68; for(let z=P.zRampEnd-.2; z>=P.zEnd-.15; z-=2.15){ cyl(.044,.052,1.08,dark,rx,D+.54,z,0,0,0,12); cyl(.065,.06,.085,orange,rx,D+1.07,z,0,0,0,14); if(rx) boltAt(rx+s*.05,D+.96,z,.035); }
    rod([rx,D+1.04,P.zRampEnd-.15],[rx,D+1.04,P.zEnd-.1],.043,orange,10); rod([rx,D+.53,P.zRampEnd-.15],[rx,D+.53,P.zEnd-.1],.032,rust,8); let k=0; for(let z=P.zRampEnd-.2; z>P.zEnd+1.2; z-=2.15){ const a=[rx,D+.16,z],b=[rx,D+.94,z-1.07]; const c=[rx,D+.94,z],d=[rx,D+.16,z-1.07]; rod(k%2?a:c,k%2?b:d,.024,rustDark,6,false); k++; }
  }
  // ================= overhead portals with lamps, sign, pipes =================
  function portal(z,lightKind,sign){ const top=D+3.55; for(const s of [-1,1]){ rbox(.17,3.6,.17,.052,dark,X+s*1.84,D+1.8,z); rbox(.3,.34,.3,.065,darkFine,X+s*1.84,D+.18,z); rbox(.235,.19,.235,.06,orange,X+s*1.84,D+3.36,z); rod([X+s*1.84,D+1.25,z],[X+s*1.84,D+2.95,z+.82],.035,rustDark,6,false); } rbox(4.02,.25,.23,.075,dark,X,D+3.5,z); rbox(3.95,.125,.125,.055,orange,X,D+3.28,z);
    // hanging lamp cage
    const ly=D+2.08; rod([X,ly+.34,z],[X,D+3.36,z],.018,black,6,false); cyl(.055,.075,.2,darkFine,X,ly+.215,z,0,0,0,14); cyl(.27,.105,.22,darkFine,X,ly+.075,z,0,0,0,20); const guard=new THREE.Mesh(new THREE.TorusGeometry(.245,.016,8,22),dark); guard.rotation.x=Math.PI/2; guard.position.set(X,ly-.035,z); g.add(guard); for(let q=0;q<3;q++){ const aa=q/3*Math.PI*2; rod([X+Math.cos(aa)*.235,ly-.035,z+Math.sin(aa)*.235],[X+Math.cos(aa)*.1,ly+.075,z+Math.sin(aa)*.1],.011,dark,6,false); } const tube=new THREE.Mesh(new THREE.CapsuleGeometry(.05,.28,4,10),lightKind==='warm'?glowWarm:glowCool); tube.rotation.z=Math.PI/2; tube.position.set(X,ly-.015,z); tube.castShadow=false; g.add(tube); const l=new THREE.PointLight(lightKind==='warm'?0xffa85e:0xbfe0ff, lightKind==='warm'?11:9.5, 11.5, 2); l.position.set(X,ly-.15,z+.15); g.add(l); lights.push(l);
    if(sign){ const sm=new THREE.MeshBasicMaterial({map:sign,transparent:true,opacity:.92,depthWrite:false,side:THREE.DoubleSide,fog:true}); sm.color.setRGB(.92,1.0,1.08); const sp=new THREE.Mesh(new THREE.PlaneGeometry(3.25,.81),sm); sp.position.set(X,D+2.98,z+.195); sp.renderOrder=2; g.add(sp); const sb=rbox(3.44,.94,.07,.04,darkFine,X,D+2.98,z+.105); }
  }
  const lights=[];
  portal(1.55,'warm',signCanvas('SECTOR 07 · 湖岸栈桥','LAKE OBSERVATION CAUSEWAY // RESTRICTED ACCESS',82));
  portal(-8.1,'cool',null);
  // overhead conduits along the west (left) side
  rod([X-1.93,D+2.42,1.2],[X-1.93,D+2.42,P.zEnd-.4],.072,rust,10); rod([X-1.78,D+2.16,1.4],[X-1.78,D+2.16,P.zEnd-.2],.034,copper,8); for(let z=.6; z>P.zEnd; z-=2.7){ rbox(.16,.3,.1,.035,dark,X-1.9,D+2.3,z); cyl(.092,.092,.08,steelBare,X-1.93,D+2.42,z,Math.PI/2,0,0,10,false); box(.07,.08,2.7,darkFine,X-1.78,D+2.16,z-1.3,0,Math.PI/2); }
  // ================= offshore beacon platform =================
  const PCX=P.pcx,PCZ=P.pcz,PR=P.pr;
  { const base=cyl(PR,PR+.08,.28,dark,PCX,D-.15,PCZ,0,0,0,48); base.castShadow=true; const floor=new THREE.Mesh(new THREE.CircleGeometry(PR-.06,48),diaPlat); floor.rotation.x=-Math.PI/2; floor.rotation.z=0; floor.position.set(PCX,D+.009,PCZ); floor.receiveShadow=true; g.add(floor); const grat=new THREE.Mesh(new THREE.CircleGeometry(2.05,40),gratePlat); grat.rotation.x=-Math.PI/2; grat.position.set(PCX,D+.02,PCZ); grat.renderOrder=1; grat.receiveShadow=true; g.add(grat); const rim=new THREE.Mesh(new THREE.TorusGeometry(PR-.04,.065,8,72),dark); rim.rotation.x=Math.PI/2; rim.position.set(PCX,D+.03,PCZ); g.add(rim);
    // concrete caisson & legs under platform
    cyl(1.0,1.25,3.1,concrete,PCX,-.32,PCZ,0,0,0,24,false); for(let k=0;k<6;k++){ const a=k/6*Math.PI*2+.3; const lx=PCX+Math.cos(a)*2.7, lz=PCZ+Math.sin(a)*2.7; cyl(.1,.11,D+1.7,dark,lx,(D+1.7)/2-1.7,lz,0,0,0,10,false); rod([lx,.9,lz],[PCX+Math.cos(a+.35)*1.0,D-.3,PCZ+Math.sin(a+.35)*1.0],.055,rustDark,8,false); }
    // perimeter railing with an opening toward the bridge (+Z)
    const rposts=[]; const N=20; for(let k=0;k<N;k++){ const a=-Math.PI+ .0 + k/N*Math.PI*2; const ang=(k+.5)/N*Math.PI*2; const xx=PCX+Math.sin(ang)*(PR-.1), zz=PCZ+Math.cos(ang)*(PR-.1); if(Math.abs(ang)<.30||Math.abs(ang-Math.PI*2)<.30) continue; rposts.push([ang,xx,zz]); cyl(.044,.052,1.08,dark,xx,D+.54,zz,0,0,0,12); cyl(.065,.06,.08,orange,xx,D+1.07,zz,0,0,0,14); }
    for(let k=0;k<rposts.length-1;k++){ const a=rposts[k],b=rposts[k+1]; if(b[0]-a[0]>.7) continue; rod([a[1],D+1.02,a[2]],[b[1],D+1.02,b[2]],.042,orange,8); rod([a[1],D+.55,a[2]],[b[1],D+.55,b[2]],.032,rust,8); rod([a[1],D+.16,a[2]],[b[1],D+.9,b[2]],.022,rustDark,6,false); }
    // entrance gate posts
    for(const s of [-1,1]){ rbox(.17,1.25,.17,.055,dark,PCX+s*1.72,D+.58,PCZ+PR-.55); cyl(.112,.12,.22,hazardMat,PCX+s*1.72,D+.56,PCZ+PR-.55,0,0,0,18); const gl=new THREE.Mesh(new THREE.SphereGeometry(.055,10,8),glowAmber); gl.position.set(PCX+s*1.72,D+1.25,PCZ+PR-.55); g.add(gl); }
  }
  // ---- machinery island at the back of the platform ----
  const TX=PCX-.9, TZ=PCZ-1.85; let fanRotor=null;
  { cyl(.95,1.05,.42,concrete,TX,D+.21,TZ,0,0,0,20); cyl(.62,.72,.5,dark,TX,D+.59,TZ,0,0,0,16);
    // rounded cast-iron generator housing, fan cowl, fuel tank & hose
    rbox(1.85,1.05,1.45,.13,darkFine,TX,D+1.31,TZ+.15);
    rbox(1.93,.14,1.53,.06,orange,TX,D+1.86,TZ+.15);
    rbox(1.7,.08,1.32,.035,dark,TX,D+1.945,TZ+.15);
    for(let k=0;k<5;k++) rbox(.5,.05,.075,.022,black,TX+.47,D+1.065+k*.115,TZ+.878);
    const fcX=TX-.28, fcY=D+1.33, fcZ=TZ+.882;
    const cowl=new THREE.Mesh(new THREE.TorusGeometry(.255,.03,10,30),steelBare); cowl.position.set(fcX,fcY,fcZ+.02); cowl.castShadow=true; g.add(cowl);
    const fanDisc=new THREE.Mesh(new THREE.CircleGeometry(.242,30),black); fanDisc.position.set(fcX,fcY,fcZ-.004); g.add(fanDisc);
    fanRotor=new THREE.Group(); fanRotor.position.set(fcX,fcY,fcZ+.035); g.add(fanRotor); for(let k=0;k<7;k++){ const ang=k/7*Math.PI*2; const bl=new THREE.Mesh(new RoundedBoxGeometry(.085,.175,.026,2,.018),darkFine); bl.position.set(Math.cos(ang)*.105,Math.sin(ang)*.105,0); bl.rotation.z=ang-.42; bl.castShadow=true; fanRotor.add(bl); } const fhub=new THREE.Mesh(new THREE.CylinderGeometry(.056,.062,.06,18),rust); fhub.rotation.x=Math.PI/2; fanRotor.add(fhub);
    for(let k=0;k<8;k++){ const ang=k/8*Math.PI*2; boltAt(fcX+Math.cos(ang)*.318,fcY+Math.sin(ang)*.318,fcZ+.03,.028); }
    rbox(.88,.25,.04,.025,orange,TX+.38,D+1.68,TZ+.892); const hz=new THREE.Mesh(new THREE.PlaneGeometry(.8,.205),new THREE.MeshStandardMaterial({map:(()=>{const t=hazardTexture();t.repeat.set(1.6,1);return t;})(),roughness:.7,metalness:.3})); hz.position.set(TX+.38,D+1.68,TZ+.914); g.add(hz);
    // domed LPG / coolant tank beside the generator with a curved hose to the top
    const tkX=TX-1.14, tkZ=TZ+.08; const tank=new THREE.Mesh(new THREE.CapsuleGeometry(.22,.6,7,22),orange); tank.position.set(tkX,D+1.36,tkZ); tank.castShadow=true; tank.receiveShadow=true; g.add(tank); for(const ty of [D+1.2,D+1.52]) cyl(.228,.228,.048,dark,tkX,ty,tkZ,0,0,0,22); rbox(.52,.16,.52,.06,dark,tkX,D+.81,tkZ); cyl(.06,.07,.1,steelBare,tkX,D+1.99,tkZ,0,0,0,14); const valve=new THREE.Mesh(new THREE.TorusGeometry(.045,.014,8,18),rust); valve.position.set(tkX,D+2.055,tkZ); valve.rotation.x=Math.PI/2; g.add(valve);
    const hose=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(tkX,D+2.04,tkZ),new THREE.Vector3(tkX+.03,D+2.2,tkZ),new THREE.Vector3(tkX+.3,D+2.23,tkZ-.06),new THREE.Vector3(TX-.74,D+2.08,TZ-.15),new THREE.Vector3(TX-.66,D+1.955,TZ-.2)]),32,.037,9,false),black); hose.castShadow=true; g.add(hose);
    // coiled cables on top (two rounded loops)
    for(const q of [0,1]){ const coil=new THREE.Mesh(new THREE.TorusGeometry(.2-q*.035,.042,8,26),black); coil.rotation.x=Math.PI/2; coil.position.set(TX+.52,D+2.025+q*.045,TZ+.1); coil.castShadow=true; g.add(coil); }
    // lattice mast
    for(const sx of [-.26,.26]) for(const sz of [-.26,.26]) rod([TX+sx,D+1.9,TZ+sz],[TX+sx*.5,D+5.35,TZ+sz*.5],.047,dark,8); for(let k=0;k<5;k++){ const y1=D+2.05+k*.72,y2=y1+.72; const f1=1-k*.105,f2=1-(k+1)*.105; for(let s=0;s<4;s++){ const a=s<2?[-.26,.26][s%2]:[-.26,.26][s<3?0:1]; } rod([TX-.26*f1,y1,TZ-.26*f1],[TX+.26*f2,y2,TZ+.26*f2],.022,rustDark,6,false); rod([TX+.26*f1,y1,TZ+.26*f1],[TX-.26*f2,y2,TZ-.26*f2],.022,rustDark,6,false); rod([TX-.26*f1,y1,TZ+.26*f1],[TX+.26*f2,y2,TZ-.26*f2],.022,rustDark,6,false); rod([TX+.26*f1,y1,TZ-.26*f1],[TX-.26*f2,y2,TZ+.26*f2],.022,rustDark,6,false); }
    rbox(.62,.26,.62,.075,darkFine,TX,D+5.42,TZ); cyl(.18,.22,.26,dark,TX,D+5.64,TZ,0,0,0,20); const collar=new THREE.Mesh(new THREE.TorusGeometry(.205,.035,10,26),steelBare); collar.rotation.x=Math.PI/2; collar.position.set(TX,D+5.72,TZ); g.add(collar); cyl(.1,.13,.5,dark,TX,D+5.78,TZ,0,0,0,10); const beacon=new THREE.Mesh(new THREE.SphereGeometry(.115,14,10),glowRed); beacon.position.set(TX,D+6.1,TZ); g.add(beacon); blinkers.push({mat:glowRed,base:[3.0,.32,.14],phase:0,rate:2.1,light:null,intensity:0});
    // rotating radar bowl
    radar.position.set(TX,D+5.12,TZ); g.add(radar); const dishMat=new THREE.MeshStandardMaterial({map:rep(T.plC,2,1),normalMap:rep(T.plN,2,1),roughnessMap:rep(T.plR,2,1),metalnessMap:rep(T.plM,2,1),color:0x9aa5a9,roughness:.52,metalness:.78,envMapIntensity:.85,side:THREE.DoubleSide}); const dish=new THREE.Mesh(new THREE.SphereGeometry(.95,28,14,0,Math.PI*2,0,Math.PI*.36),dishMat); dish.scale.set(1,.55,1); dish.rotation.x=Math.PI*.62; dish.position.set(.35,0,.2); dish.castShadow=true; radar.add(dish); const yoke=new THREE.Group(); radar.add(yoke); const hub=new THREE.Mesh(new THREE.CylinderGeometry(.2,.24,.5,12),darkFine); hub.rotation.z=Math.PI/2; hub.position.set(-.2,0,.2); radar.add(hub); rod([- .05,0,.2],[.35+.2,.55,.2],.022,steelBare,6,false); const feed=new THREE.Mesh(new THREE.SphereGeometry(.085,10,8),orange); feed.position.set(.32, .52, .2); radar.add(feed); for(let k=0;k<3;k++){ const a=k*2.094; rod([.35-.12,.02,.2],[.35+Math.cos(a)*.78,.02,.2+Math.sin(a)*.78],.024,rustDark,6,false); }
  }
  // rounded console cabinet + arched crash hood + illuminated glass + real key deck + cable tails
  { const cxo=PCX+1.4, czo=PCZ-1.45, ry=-.62; const con=new THREE.Group(); con.position.set(cxo,D,czo); con.rotation.y=ry; g.add(con); const addc=(m)=>{ m.castShadow=true; m.receiveShadow=true; con.add(m); return m; };
    const b1=addc(new THREE.Mesh(new RoundedBoxGeometry(1.05,1.18,.56,3,.095),darkFine)); b1.position.set(0,.59,0);
    const top=addc(new THREE.Mesh(new RoundedBoxGeometry(1.14,.1,.65,3,.05),orange)); top.position.set(0,.82+.37,.025);
    const roll=addc(new THREE.Mesh(new THREE.CapsuleGeometry(.085,.88,5,16),orange)); roll.rotation.z=Math.PI/2; roll.position.set(0,1.205,.14);
    const bez=addc(new THREE.Mesh(new RoundedBoxGeometry(.94,.63,.095,3,.045),black)); bez.position.set(0,.865,.283); bez.rotation.x=-.09;
    const sc=addc(new THREE.Mesh(new THREE.PlaneGeometry(.8,.5),new THREE.MeshBasicMaterial({map:consoleCanvas(),toneMapped:true,fog:false}))); sc.material.color.setRGB(1.25,1.3,1.32); sc.position.set(0,.865,.334); sc.rotation.x=-.09;
    const kb=new THREE.Group(); kb.position.set(0,.425,.315); kb.rotation.x=-.52; con.add(kb); const kSlab=new THREE.Mesh(new RoundedBoxGeometry(.84,.07,.3,3,.035),black); kSlab.castShadow=true; kSlab.receiveShadow=true; kb.add(kSlab); const keyMat=new THREE.MeshStandardMaterial({color:0x59656c,metalness:.45,roughness:.58,envMapIntensity:.5});
      for(let r=0;r<3;r++) for(let q=0;q<8;q++){ const key=new THREE.Mesh(new RoundedBoxGeometry(.074,.026,.058,1,.014),keyMat); key.position.set(-.292+q*.0835,.052,-.078+r*.07); kb.add(key); } const space=new THREE.Mesh(new RoundedBoxGeometry(.32,.026,.055,2,.014),keyMat); space.position.set(.02,.052,.132); kb.add(space);
    for(let k=0;k<3;k++){ const led=new THREE.Mesh(new THREE.SphereGeometry(.021,10,8),k===0?glowGreen:k===1?glowAmber:glowRed); led.position.set(-.33+k*.085,.19,.286); con.add(led); }
    for(const s of [-1,1]){ const cable=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(s*.26,.025,-.26),new THREE.Vector3(s*.34,.035,-.4),new THREE.Vector3(s*.12+s*.06,.055,-.5),new THREE.Vector3(-s*.08,.06,-.48),new THREE.Vector3(-s*.2,.025,-.36)]),24,.03,8,false),black); cable.castShadow=true; con.add(cable); }
  }
  // barrels & crate on the platform
  { const bar=(x,z,r,h,mat)=>cyl(r,r,h,mat,x,D+h/2,z,0,0,0,16); bar(PCX-2.55,D,PCZ+1.1, .29,.84,orange); bar(PCX-2.95,D,PCZ+1.75,.27,.8,rust); cyl(.295,.295,.05,dark,PCX-2.55,D+.62,PCZ+1.1,0,0,0,16); cyl(.275,.275,.05,dark,PCX-2.95,D+.58,PCZ+1.75,0,0,0,16); rbox(.72,.52,.62,.06,darkFine,PCX+2.15,D+.27,PCZ+.95,.35); rbox(.78,.075,.67,.035,orange,PCX+2.15,D+.565,PCZ+.95,.35); for(const q of [-.22,.22]){ const strap=rbox(.055,.5,.64,.026,steelBare,PCX+2.15+q*Math.cos(.35),D+.27,PCZ+.95-q*Math.sin(.35),.35); } const lock=cyl(.045,.045,.04,dark,PCX+2.15+.0,D+.41,PCZ+.95+.335,.35,0,0,14); }
  // floating buoys / drums near the bridge legs (water dressing)
  { const bar=(x,z,r,h,mat,ry=0)=>cyl(r,r,h,mat,x,.05+h*.4,z,0,ry,0,14,false); bar(7.05,-4.2,.29,.85,orange,.3); bar(12.6,-10.1,.27,.8,rust,.9); bar(7.9,-13.2,.24,.74,darkFine,1.2); }
  // ================= update: radar, beacons, flicker =================
  let flick=0; function update(t,dt){ radar.rotation.y=t*.55; if(fanRotor) fanRotor.rotation.z=t*1.7; flick+=dt; for(const b of blinkers){ const k=.5+.5*Math.sin(t*b.rate+b.phase); const s=Math.pow(k,3)*.9+.1; b.mat.color.setRGB(b.base[0]*s,b.base[1]*s,b.base[2]*s); if(b.light) b.light.intensity=b.intensity*s; } for(let i=0;i<lights.length;i++){ const L=lights[i]; if(L.userData.base===undefined){ L.userData.base=L.intensity; L.userData.ph=i*1.7; } if(L===lights[1]) L.intensity=L.userData.base*(.82+.18*Math.sin(t*27+i)*Math.sin(t*3.3)); else L.intensity=L.userData.base*(.94+.06*Math.sin(t*4+i*2)); } }
  // ================= walkable =================
  const blockers=[[TX,TZ,1.35],[PCX+1.4,PCZ-1.45,.78],[PCX-2.55,PCZ+1.1,.42],[PCX-2.95,PCZ+1.75,.4],[PCX+2.15,PCZ+.95,.52]];
  function walkable(x,z){ if(x>=X-HW&&x<=X+HW&&z>=P.zEnd-.55&&z<=P.zRampStart) return true; const dx=x-PCX,dz=z-PCZ; if(dx*dx+dz*dz<=P.walkR*P.walkR){ for(const b of blockers){ const ex=x-b[0],ez=z-b[1]; if(ex*ex+ez*ez<b[2]*b[2]) return false; } return true; } return false; }
  function heightAt(x,z){ if(z<=P.zRampEnd) return D; const t=Math.max(0,Math.min(1,(z-P.zRampEnd)/(P.zRampStart-P.zRampEnd))); return D+(rampTop-D)*t; }
  // initialise lights bases
  for(const L of lights){ L.userData.base=L.intensity; }
  return {group:g,walkable,heightAt,update,lights,exclude:[[X,6.0,2.5],[X,4.0,2.45],[X,2.7,2.1]],P,HW};
}
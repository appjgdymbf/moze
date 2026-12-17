import * as THREE from 'three';

function makeWingTexture(kind){
  const W=512,H=192,c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d'); g.clearRect(0,0,W,H);
  // wing outline: root at left center, tapered rounded tip at right
  function outline(){ g.beginPath(); g.moveTo(8,H*.56); g.bezierCurveTo(W*.18,H*.18,W*.62,H*.04,W*.93,H*.34); g.bezierCurveTo(W*.995,H*.44,W*.99,H*.63,W*.92,H*.68); g.bezierCurveTo(W*.62,H*.92,W*.24,H*.84,8,H*.56); g.closePath(); }
  outline(); g.save(); g.clip();
  const gr=g.createLinearGradient(0,0,W,0); gr.addColorStop(0,'rgba(150,182,196,.50)'); gr.addColorStop(.55,'rgba(192,212,217,.36)'); gr.addColorStop(1,kind==='mayfly'?'rgba(232,211,170,.55)':'rgba(220,204,165,.46)'); g.fillStyle=gr; g.fillRect(0,0,W,H);
  // fine vein network: longitudinal veins + cross veins
  g.strokeStyle='rgba(16,23,26,.88)'; g.lineCap='round';
  const long=[[.08,.56],[.55,.24],[.86,.32],[.96,.48],[.9,.66],[.55,.8],[.2,.7]];
  for(let k=0;k<long.length;k++){ const [x,y]=long[k]; g.lineWidth=k===0?3:1.4; g.beginPath(); g.moveTo(8,H*.56); g.quadraticCurveTo(W*.34,H*(.44+(y-.5)*.5), W*x,H*y); g.stroke(); }
  // cross veins
  g.lineWidth=1.25; g.strokeStyle='rgba(18,26,30,.62)';
  for(let i=0;i<26;i++){ const x=W*(.1+i*.033); g.beginPath(); g.moveTo(x,H*(.14+.08*Math.sin(i))); g.quadraticCurveTo(x+W*.025,H*.5,x-W*.01,H*(.9-.05*Math.sin(i*1.7))); g.stroke(); }
  // leading edge dark line
  g.strokeStyle='rgba(16,22,26,.9)'; g.lineWidth=4; g.beginPath(); g.moveTo(8,H*.56); g.bezierCurveTo(W*.18,H*.18,W*.62,H*.04,W*.93,H*.34); g.stroke();
  g.restore(); outline(); g.strokeStyle='rgba(25,34,38,.55)'; g.lineWidth=2; g.stroke();
  // pterostigma (small dark cell near tip)
  g.fillStyle='rgba(20,26,30,.75)'; g.beginPath(); g.ellipse(W*.82,H*.27,12,4,-.35,0,Math.PI*2); g.fill();
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t;
}

const WING_GEO_BASE=(()=>{ const g=new THREE.PlaneGeometry(1,.42,1,1); g.translate(.5,0,0); return g; })();

function buildBugModel(kind){
  const may=kind==='mayfly';
  const body=new THREE.Group();
  const shell=new THREE.MeshPhysicalMaterial({color:may?0x6a4f2e:0x1b4641,metalness:.62,roughness:.24,clearcoat:.8,clearcoatRoughness:.12,envMapIntensity:1.35,emissive:0x000000});
  const shellDark=new THREE.MeshPhysicalMaterial({color:may?0x32261a:0x102c2a,metalness:.55,roughness:.3,clearcoat:.6,envMapIntensity:1.2});
  const gold=new THREE.MeshStandardMaterial({color:may?0xb98a55:0xc7964b,metalness:.9,roughness:.3,envMapIntensity:1.05,emissive:0x000000});
  const eyeMat=new THREE.MeshPhysicalMaterial({color:0x090706,metalness:.1,roughness:.16,clearcoat:.55,clearcoatRoughness:.08,envMapIntensity:.65,emissive:0x160a05,emissiveIntensity:.18});
  const legMat=new THREE.MeshStandardMaterial({color:0x0b0d0e,roughness:.55,metalness:.5});
  const wingMat=new THREE.MeshPhysicalMaterial({map:makeWingTexture(kind),transparent:true,alphaTest:.015,depthWrite:false,side:THREE.DoubleSide,roughness:.15,metalness:0,color:0xaebfbe,envMapIntensity:.7,opacity:.86,clearcoat:.25});
  const add=(parent,geo,mat,x,y,z,sx=1,sy=1,sz=1)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.scale.set(sx,sy,sz); parent.add(m); return m; };
  // thorax
  add(body,new THREE.SphereGeometry(.118,20,14),shell,0,.015,.03,1.0,.95,1.35);
  add(body,new THREE.SphereGeometry(.108,16,10),gold,0,.07,.035,1,.55,.85); // dorsal plate accent
  // abdomen segments
  const n=may?7:9; let az=-.115; const ab=[];
  for(let i=0;i<n;i++){ const t=i/(n-1); const r=(may?.05:.078)*(1-t*.6)-.008; az-=.068*(1-t*.25); const mat=(i===1||i===4||i===7)?gold:shell; const seg=add(body,new THREE.SphereGeometry(1,14,10),mat,0,-.005- t*.025 + Math.sin(i*.8)*.006,az, r*1.05,r*.95,.06); ab.push(seg); }
  // tail filaments for mayfly
  if(may){ for(const [dx,dy] of [[-.02,.07],[0,.08],[.02,.07]]){ const m=add(body,new THREE.CylinderGeometry(.0022,.001,.22,5),shellDark,dx,dy,az-.1); m.rotation.x=Math.PI/2- .15; } } else { add(body,new THREE.ConeGeometry(.02,.055,8),shellDark,-.02,0,az-.045); add(body,new THREE.ConeGeometry(.02,.055,8),shellDark,.02,0,az-.045); }
  // head & compound eyes
  add(body,new THREE.SphereGeometry(.085,18,14),shellDark,0,.02,.205,1,.95,.95);
  const eyeL=add(body,new THREE.SphereGeometry(.056,18,14),eyeMat,-.063,.042,.247,1,.96,1); const eyeR=add(body,new THREE.SphereGeometry(.056,18,14),eyeMat,.063,.042,.247,1,.96,1);
  // mandible / face plate
  add(body,new THREE.SphereGeometry(.04,12,8),gold,0,-.035,.27,1,.7,1.1);
  // antennae
  for(const sx of [-1,1]){ const a=add(body,new THREE.CylinderGeometry(.003,.002,.15,5),legMat,sx*.035,.055,.3); a.rotation.x=1.15; a.rotation.z=-sx*.4; }
  // legs (bent pair)
  for(const sx of [-1,1]) for(let i=0;i<3;i++){ const l=add(body,new THREE.CylinderGeometry(.005,.003,.2,6),legMat,sx*.055,-.07,.075-i*.055); l.rotation.z=sx*(.9+i*.15); l.rotation.x=.5-i*.3; }
  // wings: 4 pivots
  const wings=[];
  function addWing(side, fore, len, zoff, sweep, lift, phase, rate){
    const p=new THREE.Group(); p.position.set(side*.045,.088,zoff); p.rotation.order='YXZ'; body.add(p);
    const m=new THREE.Mesh(WING_GEO_BASE,wingMat); m.rotation.x=-Math.PI/2; m.scale.set(len,1,1); m.renderOrder=3; p.add(m);
    const yaw=side>0?sweep:Math.PI-sweep; p.rotation.set(0,yaw,lift,'YXZ'); wings.push({p,side,yaw,lift,phase,rate,fore,amp:(may?.5:.26)});
  }
  const fLen=may?.52:.74, hLen=may?.46:.66; const baseLift=may?.68:.66;
  addWing(1,true,fLen,.045,.26,baseLift,0,may?17:23); addWing(-1,true,fLen,.045,.26,baseLift,Math.PI*.5,may?17:23);
  addWing(1,false,hLen,-.045,.52,baseLift*.80,.7,may?16:21); addWing(-1,false,hLen,-.045,.52,baseLift*.80,.7+Math.PI*.5,may?16:21);
  const scale=may?.62:1.0; body.scale.setScalar(scale);
  const b={body,shell,shellDark,gold,eyeMat,eyeL,eyeR,wings,kind,scale};
  b.updateWings=(t,dt,energy=1)=>{ for(const w of wings){ const fl=Math.sin(t*w.rate*energy+w.phase); w.p.rotation.set(0,w.yaw,w.lift+w.amp*fl,'YXZ'); } };
  b.setFlash=(v)=>{ b.shell.emissive.setRGB(.9,.55,.22); b.shell.emissiveIntensity=v*2.8; b.gold.emissive.setRGB(.9,.6,.3); b.gold.emissiveIntensity=v*1.5; };
  b.setCharge=(v)=>{ b.eyeMat.emissive.setRGB(.045+v*.62,.018+v*.19,.006+v*.03); b.eyeMat.emissiveIntensity=.32+v*1.55; };
  return b;
}

export function createBug(kind, idx){
  const model=buildBugModel(kind); const group=new THREE.Group(); group.add(model.body);
  group.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=false; } });
  group.userData.bug=true;
  const hp=kind==='mayfly'?1:3;
  return {kind,idx,group,model,hp,maxHp:hp,alive:true,state:'enter',age:0,stateT:0,fireT:2+Math.random()*2.5,home:new THREE.Vector3(),pos:group.position,vel:new THREE.Vector3(),flash:0,stunT:0,deadT:0,radius:kind==='mayfly'?.35:.5,spin:0,
    updateWings(t,dt,energy){ model.updateWings(t,dt,energy); }, setFlash(v){ model.setFlash(v); }, setCharge(v){ model.setCharge(v); } };
}
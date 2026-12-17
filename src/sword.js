import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

function wrapTexture(){ const c=document.createElement('canvas'); c.width=128; c.height=128; const g=c.getContext('2d'); g.fillStyle='#0d1a1c'; g.fillRect(0,0,128,128); g.strokeStyle='#c7a46a'; g.lineWidth=3; for(let i=-128;i<256;i+=32){ g.beginPath(); g.moveTo(i,0); g.lineTo(i+128,128); g.stroke(); g.beginPath(); g.moveTo(i+128,0); g.lineTo(i,128); g.stroke(); } g.fillStyle='#0b1719'; for(let i=0;i<8;i++) for(let j=0;j<8;j++){ if((i+j)%2===0) g.fillRect(i*16+5,j*16+5,7,7); } const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(3,2); return t; }
function makeBladeGeometry(){
  // curved single-edged sabre (dao): belly widens toward the tip, spine bows upward, sharp lower cutting edge
  const seg=34, len=.93, z0=-.095; const pos=[],uv=[],idx=[];
  const widthAt=t=>{ const belly=.030+.028*Math.pow(Math.sin(Math.PI*Math.pow(Math.min(1,t),.82)),.74); const tipCut=1-Math.pow(Math.max(0,Math.min(1,(t-.865)/.135)),1.45)*.972; return belly*Math.max(.03,tipCut); };
  for(let i=0;i<=seg;i++){ const t=i/seg; const z=z0-len*t; const yc=.082*Math.sin(t*Math.PI*.5)+.024*t*t; const w=widthAt(t); const th=.0066*(1-t*.45); const spine=yc+w*.62, edge=yc-w*.38;
    pos.push(th,yc+w*.14,z, -th,yc+w*.14,z, 0,spine,z, 0,edge,z); uv.push(t,.85, t,.15, t,.5, t,.5); }
  for(let i=0;i<seg;i++) for(let k=0;k<4;k++){ const a=i*4+k,b=i*4+(k+1)%4,c=(i+1)*4+k,d=(i+1)*4+(k+1)%4; idx.push(a,c,b,b,c,d); }
  idx.push(0,1,2,0,2,3); const e=seg*4; idx.push(e,e+2,e+1,e,e+3,e+2);
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function addMesh(parent,geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0){ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.rotation.set(rx,ry,rz); parent.add(m); return m; }

const IDLE={p:[.34,-.295,-.46],r:[.56,.32,.14]};
const LOW={p:[.42,-1.08,-.42],r:[1.02,.45,.25]};
const SLASHES={
  slash0:{dur:.46,keys:[
    {t:0,p:[.48,-.24,-.42],r:[.38,.72,.55]},{t:.22,p:[.14,-.18,-.5],r:[.44,.05,.15]},{t:.52,p:[-.24,-.20,-.5],r:[.38,-.75,-.30]},{t:.78,p:[-.30,-.30,-.46],r:[.46,-.95,-.55]},{t:1,p:IDLE.p,r:IDLE.r}]},
  slash1:{dur:.44,keys:[
    {t:0,p:[-.24,-.20,-.44],r:[.40,-.62,-.25]},{t:.24,p:[.05,-.18,-.5],r:[.46,.05,.05]},{t:.54,p:[.40,-.18,-.46],r:[.42,.72,.42]},{t:.80,p:[.44,-.27,-.42],r:[.52,.9,.5]},{t:1,p:IDLE.p,r:IDLE.r}]},
  slash2:{dur:.46,keys:[
    {t:0,p:[.36,-.06,-.44],r:[.95,.48,.35]},{t:.24,p:[.08,-.22,-.50],r:[.50,.02,.08]},{t:.54,p:[-.22,-.42,-.44],r:[.1,-.72,-.45]},{t:.80,p:[-.30,-.5,-.40],r:[.0,-.95,-.6]},{t:1,p:IDLE.p,r:IDLE.r}]},
  parry:{dur:.44,keys:[
    {t:0,p:[.30,-.25,-.44],r:[.60,.30,.15]},{t:.22,p:[.13,-.19,-.47],r:[.96,.12,-.28]},{t:.72,p:[.13,-.19,-.47],r:[.96,.12,-.28]},{t:1,p:IDLE.p,r:IDLE.r}]}
};
function sampleAnim(def,t){ const k=def.keys; let a=k[0], b=k[k.length-1]; for(let i=0;i<k.length-1;i++){ if(t>=k[i].t&&t<=k[i+1].t){ a=k[i]; b=k[i+1]; break; } } const u=THREE.MathUtils.clamp((t-a.t)/Math.max(.0001,b.t-a.t),0,1); const s=u*u*(3-2*u); return { p:[a.p[0]+(b.p[0]-a.p[0])*s,a.p[1]+(b.p[1]-a.p[1])*s,a.p[2]+(b.p[2]-a.p[2])*s], r:[a.r[0]+(b.r[0]-a.r[0])*s,a.r[1]+(b.r[1]-a.r[1])*s,a.r[2]+(b.r[2]-a.r[2])*s] }; }

export function createSword(camera, scene){
  const root=new THREE.Group(); root.name='sword'; camera.add(root); root.visible=false;
  const rig=new THREE.Group(); root.add(rig); rig.rotation.order='YXZ'; rig.position.set(...IDLE.p); rig.rotation.set(...IDLE.r);
  const steel=new THREE.MeshPhysicalMaterial({color:0xd9dfe4,metalness:1,roughness:.13,envMapIntensity:1.35,clearcoat:.4,clearcoatRoughness:.1});
  const darkSteel=new THREE.MeshStandardMaterial({color:0x2b3138,metalness:1,roughness:.32,envMapIntensity:1.0});
  const bronze=new THREE.MeshStandardMaterial({color:0x8d6a3f,metalness:1,roughness:.34,envMapIntensity:1.0});
  const gold=new THREE.MeshStandardMaterial({color:0xc9a45c,metalness:1,roughness:.27,envMapIntensity:1.1});
  const leather=new THREE.MeshStandardMaterial({color:0x17191b,roughness:.72,metalness:.08,envMapIntensity:.45});
  const sleeve=new THREE.MeshStandardMaterial({color:0x121a22,roughness:.86,metalness:.02,envMapIntensity:.35,side:THREE.DoubleSide});
  const wrap=new THREE.MeshStandardMaterial({map:wrapTexture(),roughness:.68,metalness:.15,envMapIntensity:.55});
  const jade=new THREE.MeshPhysicalMaterial({color:0x688f82,roughness:.18,metalness:.05,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.0});
  const cordMat=new THREE.MeshStandardMaterial({color:0x8f2d23,roughness:.82,metalness:.02});
  addMesh(rig,makeBladeGeometry(),steel,0,0,0);
  const guard=addMesh(rig,new THREE.CylinderGeometry(.054,.054,.016,28),bronze,0,0,-.085,Math.PI/2,0,0); guard.scale.set(1.28,1,.78);
  const guardRim=addMesh(rig,new THREE.TorusGeometry(.053,.007,8,28),gold,0,0,-.093); guardRim.scale.set(1.26,1,1);
  addMesh(rig,new THREE.TorusGeometry(.028,.0045,8,20),gold,0,0,-.075);
  addMesh(rig,new THREE.CylinderGeometry(.024,.021,.035,16),gold,0,0,-.062,Math.PI/2);
  addMesh(rig,new THREE.CylinderGeometry(.022,.024,.21,18,1,true),wrap,0,0,.045,Math.PI/2);
  addMesh(rig,new THREE.TorusGeometry(.024,.005,8,20),gold,0,0,-.043); addMesh(rig,new THREE.TorusGeometry(.025,.005,8,20),gold,0,0,.148);
  const pom=addMesh(rig,new THREE.SphereGeometry(.03,18,14),jade,0,0,.176); pom.scale.set(1,.92,.82); addMesh(rig,new THREE.TorusGeometry(.025,.004,8,20),gold,0,0,.158,Math.PI/2);
  const ringP=addMesh(rig,new THREE.TorusGeometry(.026,.006,8,22),bronze,0,0,.212,0,0,0);
  addMesh(rig,new THREE.CylinderGeometry(.0035,.0035,.12,6),cordMat,.012,-.065,.176,.2,0,.15); addMesh(rig,new THREE.ConeGeometry(.016,.075,10),cordMat,.02,-.155,.19,.15,0,.1);
  // gloved hand + sleeve
  const hand=new THREE.Group(); rig.add(hand);
  addMesh(hand,new RoundedBoxGeometry(.078,.076,.105,3,.022),leather,.028,-.04,.02,-.12,0,-.18);
  for(let i=0;i<4;i++){ const f=addMesh(hand,new RoundedBoxGeometry(.08,.017,.022,2,.008),leather,-.015,-.013-i*.018,.02,0,0,.05); f.scale.x=.82+.03*i; }
  addMesh(hand,new RoundedBoxGeometry(.022,.024,.07,2,.011),leather,.032,.012,.045,.35,.25,.3);
  addMesh(hand,new RoundedBoxGeometry(.052,.016,.086,2,.007),darkSteel,.066,-.052,.025,-.1,0,-.3);
  addMesh(hand,new THREE.CylinderGeometry(.047,.057,.16,16),leather,.042,-.085,.085,-.95,-.28,.2);
  addMesh(hand,new THREE.CylinderGeometry(.062,.07,.05,16),darkSteel,.065,-.142,.16,-.95,-.28,.2);
  addMesh(hand,new THREE.CylinderGeometry(.072,.115,.42,18,1,true),sleeve,.105,-.28,.37,-.95,-.28,.2);
  addMesh(hand,new THREE.CylinderGeometry(.066,.07,.014,16),bronze,.07,-.154,.173,-.95,-.28,.2);
  // viewmodel-only layers (excluded from water planar reflection): layer 1
  root.traverse(o=>{ o.layers.set(1); o.castShadow=false; o.receiveShadow=false; }); camera.layers.enable(1);
  // soft view fill for the blade. It is a permanent camera child (never toggled) so summoning the sword does not change the scene light count and recompile every material.
  const fill=new THREE.PointLight(0xdfe6ff,0,2.2,2.0); fill.position.set(.22,.12,.08); camera.add(fill); fill.layers.enableAll();

  // ---------- blade trail in camera space ----------
  const TN=20; const tGeo=new THREE.BufferGeometry(); const tPos=new Float32Array(TN*2*3), tFade=new Float32Array(TN*2), tUv=new Float32Array(TN*2); const tIdx=[]; for(let i=0;i<TN;i++){ tUv[i*2]=i/(TN-1); tUv[i*2+1]=i/(TN-1); if(i<TN-1){ const a=i*2; tIdx.push(a,a+1,a+2,a+2,a+1,a+3); } } tGeo.setAttribute('position',new THREE.BufferAttribute(tPos,3)); tGeo.setAttribute('aFade',new THREE.BufferAttribute(tFade,1)); tGeo.setAttribute('uv',new THREE.BufferAttribute(tUv,2)); tGeo.setIndex(tIdx);
  const tMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uOpacity:{value:0},uColor:{value:new THREE.Color(2.7,2.5,2.2)}},vertexShader:'attribute float aFade; varying float vFade; varying vec2 vUv; void main(){ vUv=uv; vFade=aFade; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',fragmentShader:'uniform float uOpacity; uniform vec3 uColor; varying float vFade; varying vec2 vUv; void main(){ float edge=smoothstep(0.0,.3,vUv.y)*smoothstep(1.0,.7,vUv.y); float streak=.65+.35*sin(vUv.x*34.0+vUv.y*7.0); float a=vFade*edge*uOpacity*streak; gl_FragColor=vec4(uColor,a); }'});
  const trailMesh=new THREE.Mesh(tGeo,tMat); trailMesh.frustumCulled=false; trailMesh.renderOrder=60; trailMesh.layers.set(1); camera.add(trailMesh); trailMesh.visible=false;
  const tipLocal=new THREE.Vector3(0,.0,-1.0), midLocal=new THREE.Vector3(0,0,-.48); const trail=[]; let trailLife=0, pushing=false;
  function pushTrail(){ rig.updateMatrixWorld(true); camera.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(camera.matrixWorld).invert(); const tip=tipLocal.clone().applyMatrix4(rig.matrixWorld).applyMatrix4(inv); const mid=midLocal.clone().applyMatrix4(rig.matrixWorld).applyMatrix4(inv); trail.unshift({tip,mid}); if(trail.length>TN) trail.pop(); trailLife=1; pushing=true; }
  function updateTrail(dt){ if(!pushing) trailLife=Math.max(0,trailLife-dt*2.9); pushing=false;
    if(trailLife<=0||trail.length<2){ trailMesh.visible=false; return; } trailMesh.visible=true; tMat.uniforms.uOpacity.value=Math.min(1,trailLife*1.8)*.84;
    for(let i=0;i<TN;i++){ const s=trail[Math.min(i,trail.length-1)]; const k=i*2*3; tPos[k]=s.tip.x; tPos[k+1]=s.tip.y; tPos[k+2]=s.tip.z; tPos[k+3]=s.mid.x; tPos[k+4]=s.mid.y; tPos[k+5]=s.mid.z; const f=Math.pow(1-i/(TN-1),1.5)*Math.min(1,trailLife*2.2); tFade[i*2]=f; tFade[i*2+1]=f*.85; }
    tGeo.attributes.position.needsUpdate=true; tGeo.attributes.aFade.needsUpdate=true;
  }

  const lerp=(a,b,t)=>a+(b-a)*t;
  // ================= flying sabre-qi auras (camera space, layer 1) =================
  const aShape=new THREE.Shape(); aShape.moveTo(0,.032); aShape.bezierCurveTo(.22,.092,.62,.125,.985,.262); aShape.lineTo(1.045,.246); aShape.bezierCurveTo(.9,.13,.62,.026,.36,-.032); aShape.bezierCurveTo(.22,-.058,.1,-.066,0,-.046); aShape.closePath();
  const auraGeo=new THREE.ShapeGeometry(aShape,14);
  const auraMat=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uOpacity:{value:0},uTime:{value:0},uA:{value:new THREE.Color(1.25,1.62,2.05)},uB:{value:new THREE.Color(2.05,1.55,.82)}},vertexShader:'varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',fragmentShader:'uniform float uOpacity,uTime; uniform vec3 uA,uB; varying vec2 vP; void main(){ float x=clamp(vP.x,0.0,1.05); vec3 col=mix(uA,uB,smoothstep(.28,.98,x)); float streak=.58+.42*sin(x*42.0+vP.y*21.0-uTime*15.0); float tip=smoothstep(.76,1.02,x); float a=uOpacity*(.42+.58*streak)*(1.0-tip*.22)+tip*uOpacity*.28; if(a<.006) discard; gl_FragColor=vec4(col*(.7+streak*.48+tip*.72),a); }'});
  const auraItems=[]; const auraCount=6;
  for(let i=0;i<auraCount;i++){ const grp=new THREE.Group(); grp.visible=false; grp.renderOrder=76; camera.add(grp); const mat=auraMat(); const blade=new THREE.Mesh(auraGeo,mat); blade.renderOrder=76; blade.frustumCulled=false; blade.layers.set(1); grp.add(blade); const hmat=new THREE.MeshBasicMaterial({color:new THREE.Color(1.25,.78,.3),transparent:true,opacity:0,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}); const hilt=new THREE.Mesh(new THREE.CapsuleGeometry(.017,.17,4,8),hmat); hilt.rotation.z=Math.PI/2; hilt.position.x=-.115; hilt.renderOrder=76; hilt.layers.set(1); grp.add(hilt); const guard=new THREE.Mesh(new THREE.TorusGeometry(.045,.009,6,18),hmat); guard.scale.set(.42,1,1); guard.position.x=-.016; guard.renderOrder=76; guard.layers.set(1); grp.add(guard); const gmat=hmat.clone(); const gBlade=new THREE.Mesh(auraGeo,mat); auraItems.push({grp,blade,mat,hmat,hilt,gmat,guard,t:0,dur:0,active:false,echo:false}); }
  let auraIdx=0;
  function playAura(kind,echo){
    const it=auraItems[auraIdx++%auraCount]; it.active=true; it.t=echo?-.045:0; it.dur=echo?.24:.30; it.kind=kind; it.t0=echo?-.045:0; it.echo=!!echo; it.grp.visible=true; return it;
  }
  function spawnSlashAura(kind){
    playAura(kind,false);
    const e=playAura(kind,true); if(e) e.dur=.22;
  }
  function updateAuras(dt){ for(const it of auraItems){ if(!it.active) continue; it.t+=dt; const tt=it.t; if(tt>=it.dur){ it.active=false; it.grp.visible=false; continue; } if(tt<0){ it.grp.visible=false; continue; } const k=Math.max(0,Math.min(1,tt/it.dur)); const e=1-Math.pow(1-k,3); const dir=it.kind==='slash1'?-1:1; let px,py,rz;
      if(it.kind==='slash0'){ px=.58-1.16*e; py=.30-.26*e; rz=lerp(-.32,-2.15,e)+ (it.echo?.08:0); }
      else if(it.kind==='slash1'){ px=-.58+1.16*e; py=.22-.24*e; rz=lerp(2.15,.32,e)+(it.echo?-.08:0); }
      else if(it.kind==='slash2'){ px=.54-1.05*e; py=.62-1.15*e; rz=lerp(-1.30,-2.52,e)+(it.echo?.07:0); }
      else { px=.12-.28*e; py=-.1+.1*e; rz=lerp(-1.58,-1.22,e); } // parry: near-vertical golden guard arc
      it.hilt.visible=!it.echo; it.guard.visible=!it.echo; const sc=(it.kind==='parry'?.95:1.16)*(it.echo?.8:1)*(1+.16*e); it.grp.visible=true; it.grp.position.set(px+(it.echo?.04:0),py-(it.echo?.03:0),-1.32); it.grp.rotation.set(0,dir*.14*(1-e),rz); it.grp.scale.set(sc,sc,1); const env=Math.min(1,k*9)*Math.pow(1-k,.8)*(it.echo?.34:1); it.mat.uniforms.uOpacity.value=env*.62; it.mat.uniforms.uTime.value=performance.now()*.001; it.hmat.opacity=env*.62; if(it.kind==='parry'){ it.mat.uniforms.uA.value.setRGB(1.75,1.35,.7); it.mat.uniforms.uB.value.setRGB(2.05,1.65,.95); } }
  }
  spawnSlashAura._update=updateAuras;

  let up=0, upTarget=0, anim=null, animT=0, animDur=0, comboIdx=0, raised=false;
  function summon(){ upTarget=1; raised=true; root.visible=true; anim=null; }
  function lower(){ upTarget=0; raised=false; anim=null; }
  function slash(){ if(!raised) return false; if(anim&&animT<anim.dur*.62) return false; const name=comboIdx%3===0?'slash0':comboIdx%3===1?'slash1':'slash2'; comboIdx++; anim=SLASHES[name]; animT=0; animDur=anim.dur; spawnSlashAura(name); return true; }
  function parry(){ if(!raised) return false; anim=SLASHES.parry; animT=0; animDur=anim.dur; spawnSlashAura('parry'); return true; }
  let time=0;
  function update(dt, cameraMotion){
    updateAuras(dt); time+=dt; up=THREE.MathUtils.damp(up,upTarget,7.5,dt); fill.intensity=.55*up;
    if(!raised&&up<.015){ root.visible=false; anim=null; updateTrail(dt); return; }
    root.visible=true;
    let pose;
    if(anim){ animT+=dt; const t=animT/animDur; if(t>=1){ anim=null; pose={p:IDLE.p.slice(),r:IDLE.r.slice()}; } else { pose=sampleAnim(anim,t); if(t>.07&&t<.86) pushTrail(); if(t>.92){ // shorten trail fade after swing
        pushing=false; } } }
    if(!anim){ const tt=time; const a=up*up*(3-2*up); pose={ p:[LOW.p[0]+(IDLE.p[0]-LOW.p[0])*a+Math.sin(tt*.8)*.004*up+Math.sin(tt*1.3)*.0025, LOW.p[1]+(IDLE.p[1]-LOW.p[1])*a+Math.sin(tt*1.1)*.005*up, LOW.p[2]+(IDLE.p[2]-LOW.p[2])*a], r:[LOW.r[0]+(IDLE.r[0]-LOW.r[0])*a+Math.sin(tt*1.15)*.012, LOW.r[1]+(IDLE.r[1]-LOW.r[1])*a+Math.sin(tt*.7)*.02, LOW.r[2]+(IDLE.r[2]-LOW.r[2])*a+Math.sin(tt*.9)*.016] }; }
    rig.position.set(pose.p[0],pose.p[1],pose.p[2]); rig.rotation.set(pose.r[0],pose.r[1],pose.r[2]);
    updateTrail(dt);
  }
  function canSlash(){ return raised && (!anim || animT>=anim.dur*.62); }
  return {root,rig,trailMesh,auraItems,summon,lower,slash,parry,update,canSlash,get raised(){return raised;},get busy(){return !!anim;},get animT(){return animT;}};
}
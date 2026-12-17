import * as THREE from 'three';
// 3D colored-ink spirit: a serpentine dragon of luminous ink ribbons and ~1500 particles, born around the kill point.
function C(hex){ return new THREE.Color(hex); }
function lerpC(a,b,t){ return a.clone().lerp(b,t); }
export function createInkSpirit(scene,camera){
  const items=[]; const uScale={value:800};
  const pMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uScale},vertexShader:'attribute vec3 aColor; attribute float aSize; attribute float aAlpha; uniform float uScale; varying vec3 vC; varying float vA; void main(){ vC=aColor; vA=aAlpha; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=max(1.0,aSize*uScale/max(.2,-mv.z)); gl_Position=projectionMatrix*mv; }',fragmentShader:'varying vec3 vC; varying float vA; void main(){ vec2 p=gl_PointCoord-.5; float d=length(p); float a=smoothstep(.5,.08,d)*vA; if(a<.006) discard; gl_FragColor=vec4(vC,a); }'});
  const tubeMat=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uProgress:{value:0},uAlpha:{value:0},uTime:{value:0}},vertexShader:'attribute vec3 aCol; varying vec2 vUv; varying vec3 vCol; void main(){ vUv=uv; vCol=aCol; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',fragmentShader:'uniform float uProgress,uAlpha,uTime; varying vec2 vUv; varying vec3 vCol; void main(){ float reveal=1.0-smoothstep(uProgress-.035,uProgress+.002,vUv.x); float tail=smoothstep(0.0,.10,vUv.x); float nm=.72+.28*sin(vUv.x*180.0+vUv.y*26.0+uTime*4.0); float head=smoothstep(uProgress-.15,uProgress,vUv.x); vec3 c=vCol*(.82+nm*.62+head*1.35); float a=uAlpha*reveal*tail*nm; if(a<.005) discard; gl_FragColor=vec4(c,a); }'});
  function basis(){ camera.updateMatrixWorld(); const m=camera.matrixWorld; const R=new THREE.Vector3().setFromMatrixColumn(m,0).normalize(), U=new THREE.Vector3().setFromMatrixColumn(m,1).normalize(), F=new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion).normalize(); return {R,U,F}; }
  const LOCAL=[[-2.55,-.95,.55],[-2.9,-.10,.50],[-2.35,.78,.42],[-1.30,1.05,.34],[-.42,.68,.26],[.28,.02,.10],[.95,-.62,-.02],[1.78,-.60,-.10],[2.22,.02,-.16],[1.78,.68,-.24],[.95,.86,-.30],[.22,.55,-.34],[-.18,.27,-.36],[-.42,.08,-.36]];
  const ANTL1=[[-.30,.39,-.36],[-.42,.82,-.33],[-.22,1.13,-.30],[.10,1.25,-.27],[.34,1.10,-.24]];
  const ANTL2=[[-.30,.39,-.36],[-.62,.74,-.33],[-.98,.92,-.28],[-1.22,.82,-.24]]; // branch behind
  const WH1=[[-.40,.16,-.36],[.25,-.08,-.34],[.9,-.32,-.30],[1.35,-.08,-.26],[1.5,.3,-.22]];
  const WH2=[[-.40,.16,-.36],[-.9,.0,-.32],[-1.45,.12,-.28],[-1.75,.42,-.24]];
  const RIB1=[[-2.5,-.9,.5],[-2.25,-.3,.45],[-2.45,.4,.4],[-2.05,1.0,.32],[-1.5,1.35,.25]];
  function buildTube(samples, radiusFn, K, colFn, twist){ const rows=samples.length; const pos=[],col=[],uv=[],idx=[]; const {R,U,F}=samples.basis; for(let i=0;i<rows;i++){ const s=i/(rows-1); const p=samples[i].p; const rad=radiusFn(s); const ang0=s*twist; const c=colFn(s); for(let k=0;k<=K;k++){ const a=ang0+k/K*6.283185; const ox=Math.cos(a)*rad, oy=Math.sin(a)*rad; pos.push(p.x+R.x*ox+U.x*oy,p.y+R.y*ox+U.y*oy,p.z+R.z*ox+U.z*oy); col.push(c.r,c.g,c.b); uv.push(s,k/K); } }
    for(let i=0;i<rows-1;i++) for(let k=0;k<K;k++){ const a=i*(K+1)+k,b=a+1,c=a+K+1,d=c+1; idx.push(a,c,b,b,c,d); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('aCol',new THREE.Float32BufferAttribute(col,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); return g; }
  function sampleCurve(ctrl,basis,scale,count){ const pts=ctrl.map(q=>new THREE.Vector3(q[0]*scale,q[1]*scale,q[2]*scale)); const c=new THREE.CatmullRomCurve3(pts,false,'catmullrom',.55); c.arcLengthDivisions=240; const out=[]; out.basis=basis; for(let i=0;i<count;i++){ const s=i/(count-1); const p=c.getPointAt(s); const t=c.getTangentAt(s); out.push({p,t,s}); } return out; }
  function spawn(origin,pal,opts={}){
    const scale=opts.scale||.68, life=opts.life||1.7, rich=!!opts.rich; const b=basis(); const {R,U,F}=b; const group=new THREE.Group(); group.position.copy(origin); scene.add(group);
    const cols=[C(pal.deep),C(pal.violet),C(pal.main),C(pal.accent),C(pal.hot),C(pal.light)];
    const gradCol=(s)=>{ const stops=[cols[0],cols[1],cols[2],cols[3],cols[4],cols[5]]; const x=Math.min(.999,Math.max(0,s))*5; const i=Math.floor(x); return lerpC(stops[i],stops[i+1],x-i); };
    const mainS=sampleCurve(LOCAL,b,scale,92); const mats=[], geos=[];
    // main body ribbon
    const baseR=.125*scale; const radMain=s=>baseR*(.16+.9*Math.pow(Math.max(0,Math.sin(Math.PI*Math.min(1,s*.985+.012))),.62))*(1-.22*s);
    let geo=buildTube(mainS,radMain,7,gradCol,11.0); let mat=tubeMat(); mats.push(mat); geos.push(geo); const mainMesh=new THREE.Mesh(geo,mat); mainMesh.frustumCulled=false; mainMesh.renderOrder=8; group.add(mainMesh);
    // bright inner spine
    geo=buildTube(mainS,s=>radMain(s)*.32,5,s=>lerpC(cols[3],cols[5],Math.min(1,s*1.1)),11.0); mat=tubeMat(); mats.push(mat); geos.push(geo); const core=new THREE.Mesh(geo,mat); core.frustumCulled=false; core.renderOrder=9; group.add(core);
    // dorsal fin ribbons (two flowing manes parallel to body)
    const finDefs=[[1.15,1.08,.40,6.276],[1.78,1.18,.34,4.0]]; for(const [mul,lift,off,ph] of finDefs){ const pts=[]; const cctrl=LOCAL.map((q,i)=>[q[0],q[1]+.14*Math.sin(i*1.3+ph)*lift*0.8+off,q[2]-.06]); const fs=sampleCurve(cctrl,b,scale,64); geo=buildTube(fs,s=>baseR*(.25+.65*Math.pow(Math.sin(Math.PI*Math.min(1,s*.98+.02)),.7))*.32,4,s=>lerpC(cols[3],cols[4],s),7.0); mat=tubeMat(); mats.push(mat); geos.push(geo); const fm=new THREE.Mesh(geo,mat); fm.frustumCulled=false; fm.renderOrder=7; group.add(fm); mats._fin=mats._fin||[]; mats._fin.push(mat); }
    // antlers + whiskers: thin bright ribbons near the head; reveal late
    const thin=[{c:ANTL1,r:.021,col:[cols[3],cols[5]],tw:3},{c:ANTL2,r:.017,col:[cols[3],cols[4]],tw:3},{c:WH1,r:.014,col:[cols[5],cols[4]],tw:2},{c:WH2,r:.014,col:[cols[5],cols[4]],tw:2},{c:RIB1,r:.022,col:[cols[2],cols[3]],tw:4}];
    const thinMats=[]; for(const d of thin){ const ss=sampleCurve(d.c,b,scale,26); geo=buildTube(ss,s=>d.r*scale*(1-.55*s),4,s=>lerpC(d.col[0],d.col[1],s),d.tw); mat=tubeMat(); mats.push(mat); thinMats.push(mat); geos.push(geo); const m=new THREE.Mesh(geo,mat); m.frustumCulled=false; m.renderOrder=9; group.add(m); }
    let item_eye=null;
    // ---- dragon head brush silhouette (camera-facing luminous strokes, appear late) ----
    { const hp=mainS[mainS.length-1].p; const f2=R.clone().multiplyScalar(-.76).addScaledVector(U,-.52).normalize(); const s2=R.clone().multiplyScalar(-.52).addScaledVector(U,.76).normalize(); const HF=(a,bb,dep=0)=>hp.clone().addScaledVector(f2,a*scale).addScaledVector(s2,bb*scale).addScaledVector(F,dep*scale);
      const hs=[ {pts:[[.38,-.02],[.20,.06],[-.02,.11],[-.28,.17],[-.54,.24],[-.82,.31]],r:.040,taper:.45,c0:5,c1:3}, {pts:[[.34,-.10],[.10,-.16],[-.18,-.18],[-.46,-.13]],r:.030,taper:.40,c0:3,c1:4}, {pts:[[.18,.015],[.10,-.045],[.17,-.12]],r:.022,taper:.60,c0:5,c1:5}, {pts:[[.06,-.12],[.015,-.075],[.06,-.035]],r:.019,taper:.60,c0:5,c1:5}, {pts:[[-.68,.30],[-.86,.55],[-1.08,.71],[-1.30,.66]],r:.043,taper:.60,c0:3,c1:5}, {pts:[[-1.00,.62],[-1.09,.86],[-.97,1.00]],r:.032,taper:.70,c0:3,c1:5}, {pts:[[-.58,.23],[-.84,.40],[-1.10,.44],[-1.34,.36]],r:.036,taper:.60,c0:3,c1:4}, {pts:[[-.54,.18],[-.86,.19],[-1.16,.08],[-1.50,.17]],r:.060,taper:.80,c0:4,c1:3}, {pts:[[-.48,.12],[-.78,.00],[-1.06,-.14],[-1.30,-.25]],r:.048,taper:.80,c0:2,c1:4}, {pts:[[.38,-.04],[.62,-.21],[.95,-.20],[1.16,.0]],r:.026,taper:.70,c0:5,c1:4}, {pts:[[.34,-.08],[.46,-.32],[.80,-.44],[1.06,-.36]],r:.020,taper:.70,c0:5,c1:4} ];
      for(const d of hs){ const ctrl=d.pts.map(q=>HF(q[0],q[1],.015)); const c=new THREE.CatmullRomCurve3(ctrl,false,'catmullrom',.5); c.arcLengthDivisions=80; const ss=[]; ss.basis=b; for(let k=0;k<30;k++){ const u=k/29; ss.push({p:c.getPointAt(u),s:u}); } const colA=cols[d.c0],colB=cols[d.c1]; geo=buildTube(ss,u=>d.r*scale*(1-d.taper*u),5,u=>lerpC(colA,colB,u),2.4); mat=tubeMat(); mats.push(mat); thinMats.push(mat); geos.push(geo); const m=new THREE.Mesh(geo,mat); m.frustumCulled=false; m.renderOrder=10; group.add(m); }
      // glowing eye core (small HDR orb revealed with the head)
      const eyeMat=new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,2.0,1.0),fog:false}); const eye=new THREE.Mesh(new THREE.SphereGeometry(.045*scale,10,8),eyeMat); eye.position.copy(HF(-.11,.035,.06)); eye.renderOrder=11; eye.layers.set(1); group.add(eye); geos._eye={geo:eye.geometry,mat:eyeMat}; item_eye=eye; }
    // particles (dense along body + loose sparks + comet head)
    const NP=rich?1900:1250; const pos=new Float32Array(NP*3), pc=new Float32Array(NP*3), psz=new Float32Array(NP), pa=new Float32Array(NP); const parts=[]; const mainPts=mainS.map(q=>q.p); const bR=mainS.map((q,i)=>radMain(i/(mainS.length-1)));
    // build lookup for s by linear interpolation in 92 samples
    function at(s,out){ const x=Math.max(0,Math.min(.9999,s))*(mainS.length-1); const i=Math.floor(x),u=x-i; return out.copy(mainS[i].p).lerp(mainS[i+1].p,u); }
    const _bpV=new THREE.Vector3();
    const palette=[pal.main,pal.accent,pal.hot,pal.violet,pal.light,'#ffffff',pal.main]; const paletteRGB=palette.map(C);
    for(let i=0;i<NP;i++){ const kind=Math.random(); let s=Math.random(); if(i<NP*.2) s=.62+Math.random()*.38; // more near head/neck
      const phi=Math.random()*6.283; const rf=Math.pow(Math.random(),.7)*(kind<.68?1.9:4.2); const jit=(Math.random()-.5)*.16; const size=(.016+Math.random()*.05)*(kind<.12?1.9:1)*scale; const speed=.4+Math.random()*1.6; const c=paletteRGB[Math.floor(Math.random()*paletteRGB.length)];
      parts.push({s,phi,rf,jit,size,speed,c,delay:Math.random()*.04,ph:Math.random()*6.28,drift:Math.random()}); pc[i*3]=c.r*1.15; pc[i*3+1]=c.g*1.15; pc[i*3+2]=c.b*1.15; psz[i]=size; pa[i]=0; }
    const pg=new THREE.BufferGeometry(); pg.setAttribute('position',new THREE.BufferAttribute(pos,3)); pg.setAttribute('aColor',new THREE.BufferAttribute(pc,3)); pg.setAttribute('aSize',new THREE.BufferAttribute(psz,1)); pg.setAttribute('aAlpha',new THREE.BufferAttribute(pa,1)); const pts=new THREE.Points(pg,pMat); pts.frustumCulled=false; pts.renderOrder=10; group.add(pts);
    const item={group,origin:origin.clone(),basis:b,scale,life,rich,mats,thinMats,geos,points:pg,parts,at,radMain,t:0,hold:.86,progDur:.40,finMats:mats._fin||[],baseR,eye:item_eye};
    item.group.traverse(o=>o.layers.set(1));
    item.update=(dt)=>{ item.t+=dt; const t=item.t; const progress=Math.min(1,t/item.progDur); const q=Math.max(0,Math.min(1,(t-item.hold)/(item.life-item.hold))); const fade=Math.max(0,1-q*q*(3-2*q)); item.group.rotation.y=Math.sin(t*5.5)*.018; item.group.rotation.x=Math.sin(t*4.2)*.012; item.group.rotation.z=Math.sin(t*4.8)*.014;
      for(const m of item.mats){ m.uniforms.uProgress.value=progress; m.uniforms.uAlpha.value=fade*(t<.06?t/.06:1); m.uniforms.uTime.value=t; }
      for(const m of item.thinMats){ m.uniforms.uProgress.value=Math.max(.02,Math.min(1,(progress-.74)/.26)); m.uniforms.uAlpha.value=fade*.92; m.uniforms.uTime.value=t; }
      if(item.eye){ item.eye.visible=progress>.84&&fade>.02; const ek=progress>.84?Math.min(1,(progress-.84)/.12):0; item.eye.scale.setScalar(ek*(1+.16*Math.sin(t*36))); item.eye.material.opacity=fade; item.eye.material.transparent=true; }
      for(const m of item.finMats){ /* fins reveal with body but slightly delayed; uses same main progress */ m.uniforms.uProgress.value=progress; m.uniforms.uAlpha.value=fade*.65; m.uniforms.uTime.value=t; }
      // particles
      const posA=item.points.attributes.position.array, alA=item.points.attributes.aAlpha.array; const {R,U,F}=b;
      for(let i=0;i<NP;i++){ const p=item.parts[i]; const s=p.s; const appear=progress-s; if(appear<-.02||fade<=0.001){ alA[i]=0; posA[i*3+1]=99999; continue; }
        const bp=item.at(s,_bpV); const rr=item.radMain(s)*p.rf; const wig=Math.sin(t*8.0+p.ph+s*20.0)*.05*item.scale*(1+q*2.2); const ox=Math.cos(p.phi+t*p.speed*.8)*rr+wig, oy=Math.sin(p.phi+t*p.speed*.8)*rr+wig*.6; const q2=q*q; const spread=q*(.35+p.drift*1.1)*(.4+p.rf*.35);
        // offset in local camera-basis coordinates; geometry lives in group local (origin), points use same basis as tubes
        const lx=bp.x+R.x*ox+U.x*oy+F.x*spread*Math.cos(p.phi), ly=bp.y+R.y*ox+U.y*oy+F.y*spread*Math.sin(p.phi)*.4+q*(.25+p.drift*.7), lz=bp.z+R.z*ox+U.z*oy+F.z*spread*Math.cos(p.phi);
        posA[i*3]=lx; posA[i*3+1]=ly; posA[i*3+2]=lz; alA[i]=Math.min(1,appear*9)*fade*(.55+.45*Math.sin(t*22+p.ph)**2)*(p.s>.97?1.1:.9); }
      item.points.attributes.position.needsUpdate=true; item.points.attributes.aAlpha.needsUpdate=true;
    };
    items.push(item); if(items.length>5){ const old=items.shift(); disposeItem(old); }
    return item;
  }
  function disposeItem(it){ try{ scene.remove(it.group); it.geos.forEach(g=>g.dispose()); it.mats.forEach(m=>m.dispose()); if(it.points) it.points.geometry.dispose(); }catch(e){} }
  function update(dt){ for(let i=items.length-1;i>=0;i--){ const it=items[i]; it.update(dt); if(it.t>=it.life){ disposeItem(it); items.splice(i,1); } } }
  function clear(){ for(const it of items) disposeItem(it); items.length=0; }
  function setScale(v){ uScale.value=v; }
  return {spawn,update,clear,setScale,get count(){return items.length;}};
}
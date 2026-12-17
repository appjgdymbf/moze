import * as THREE from 'three';
// After-rain dressing: terrain-hugging reflective puddles with shimmering ripples + expanding rain rings.
function mulberry(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
export async function buildWetWeather(scene,terrainH){
  const NX=260,NZ=176,X0=-62,X1=62,Z0=-2.4,Z1=64,dxg=(X1-X0)/NX,dzg=(Z1-Z0)/NZ; const gc=new Map(); const gh=(i,j)=>{ const k=i+':'+j; let h=gc.get(k); if(h===undefined){ h=terrainH(X0+i*dxg,Z0+j*dzg); gc.set(k,h); } return h; };
  // exact height on the terrain's triangulated mesh (NOT the analytic height: linear interpolation hides puddles otherwise)
  function meshY(x,z){ const u=Math.max(0,Math.min(NX-.0001,(x-X0)/dxg)), v=Math.max(0,Math.min(NZ-.0001,(z-Z0)/dzg)); const i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j; const a=gh(i,j),b=gh(i+1,j),c=gh(i,j+1),d=gh(i+1,j+1); return fu+fv<=1 ? a+fu*(b-a)+fv*(c-a) : d+(1-fu)*(c-d)+(1-fv)*(b-d); }
  const tex=await new THREE.TextureLoader().loadAsync('assets/textures/waternormals.jpg'); tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.repeat.set(.6,.6); tex.anisotropy=8;
  const pmat=new THREE.MeshPhysicalMaterial({color:0x041118,roughness:.026,metalness:.05,clearcoat:1,clearcoatRoughness:.022,envMapIntensity:1.65,transparent:true,opacity:.965,normalMap:tex,normalScale:new THREE.Vector2(.3,.3),depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  const haloMat=new THREE.MeshBasicMaterial({color:0x26241c,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const spots=[[-.55,8.55,1.22,.3],[.95,8.15,.82,1.4],[-1.9,8.2,.56,2.6],[1.35,7.25,.52,4.2],[-2.6,7.3,.4,.9],[-.25,7.82,.92,6.3],[1.95,7.65,.72,7.1],[-1.35,7.55,.5,8.4],[3.5,7.95,.62,9.2],[2.75,8.65,.72,3.1],[4.3,8.95,.62,.2],[6.1,8.4,.52,2.2],[-4.2,9.1,.78,5.1],[1.2,11.0,.72,1.7],[-1.2,10.5,.5,3.7],[17.85,9.25,.95,.4],[20.7,9.35,.72,2.3],[16.8,8.4,.5,4.7],[11.8,11.2,.8,1.2],[13.3,10.1,.5,3.5],[8.5,10.2,.55,5.5],[-8.6,10.15,.72,2.8]];
  const puddles=[];
  function blobGeo(cx,cz,R,seed){ const N=44; const rnd=mulberry(Math.floor(seed*7919)+13); const ph1=rnd()*6.28, ph2=rnd()*6.28, ph3=rnd()*6.28; const pos=[],uv=[],idx=[]; const yy=(dx,dz)=>meshY(cx+dx,cz+dz)+.024; pos.push(cx,yy(0,0),cz); uv.push(.5,.5); const radial=k=>R*(1+.19*Math.sin(3*k+ph1)+.105*Math.sin(5*k+ph2)+.055*Math.sin(8*k+ph3)); const fracs=[.26,.5,.72,.88,1];
    for(const frac of fracs){ for(let i=0;i<N;i++){ const a=i/N*Math.PI*2; const rr=radial(a)*frac; const dx=Math.cos(a)*rr, dz=Math.sin(a)*rr; pos.push(cx+dx,yy(dx,dz),cz+dz); uv.push(.5+dx*.32,.5+dz*.32); } }
    for(let i=0;i<N;i++){ const a=1+i,b=1+(i+1)%N; idx.push(0,b,a); }
    for(let r=0;r<fracs.length-1;r++){ const o=1+r*N; for(let i=0;i<N;i++){ const a=o+i,b=o+(i+1)%N,a2=a+N,b2=b+N; idx.push(a,b,a2,b,b2,a2); } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); const nn=[]; for(let i=1;i<pos.length;i+=3){ nn.push(0,1,0); } g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3)); return g; }
  for(const [cx,cz,R,seed] of spots){ const halo=new THREE.Mesh(blobGeo(cx,cz,R*1.24,seed+.37),haloMat); halo.layers.set(2); halo.renderOrder=1; scene.add(halo); const m=new THREE.Mesh(blobGeo(cx,cz,R,seed),pmat); m.layers.set(2); m.renderOrder=2; m.frustumCulled=true; scene.add(m); puddles.push({cx,cz,R,seed}); }
  // expanding rain rings (a few lingering drips after the rain)
  const rmat=new THREE.MeshBasicMaterial({color:0xd7ecff,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:true,fog:false});
  const ringGeo=new THREE.RingGeometry(.94,1,44); const rings=[]; const rnd=mulberry(90210);
  for(let i=0;i<14;i++){ const m=new THREE.Mesh(ringGeo,rmat.clone()); m.rotation.x=-Math.PI/2; m.layers.set(2); m.renderOrder=3; m.visible=false; scene.add(m); rings.push({m,t:-rnd()*2.4,dur:1.5+rnd()*.9,ax:0,az:0,rmax:.3}); }
  function seedRing(r,first){ const p=puddles[Math.floor(rnd()*puddles.length)]; const a=rnd()*6.283, rr=Math.sqrt(rnd())*p.R*.62; r.ax=p.cx+Math.cos(a)*rr; r.az=p.cz+Math.sin(a)*rr; r.rmax=.12+rnd()*.32*p.R; r.dur=1.35+rnd()*.85; r.t=first?-rnd()*.8:0; r.m.position.set(r.ax,meshY(r.ax,r.az)+.03,r.az); r.m.visible=true; }
  for(const r of rings){ seedRing(r,true); if(r.t<0) r.m.visible=false; }
  function update(t,dt){ tex.offset.x=t*.0085; tex.offset.y=t*.0052; for(const r of rings){ r.t+=dt; if(r.t<0) continue; if(r.t>=r.dur){ seedRing(r,false); continue; } const k=r.t/r.dur; const sc=.035+r.rmax*(1-Math.pow(1-k,2.1)); r.m.scale.set(sc,sc,sc); r.m.material.opacity=(1-k)*(1-k)*.24; r.m.position.y=meshY(r.ax,r.az)+.032; } }
  return {update,puddles,pmat};
}
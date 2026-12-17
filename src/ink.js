import * as THREE from 'three';
import { createInkPainter, PALETTES } from './inkpaint.js';
import { createInkSpirit } from './ink3d.js';

function mulberry(seed){ let a=seed>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
// white alpha blot: tinted per palette through material color
function blotTexture(size=256,seed=7){ const c=document.createElement('canvas'); c.width=c.height=size; const g=c.getContext('2d'); const r=mulberry(seed); const cx=size/2,cy=size/2; g.clearRect(0,0,size,size); g.fillStyle='rgba(255,255,255,.96)';
  g.beginPath(); for(let i=0;i<=84;i++){ const a=i/84*Math.PI*2; const rad=size*.255*(1+.24*Math.sin(a*3+r()*.0001+seed)+.14*Math.sin(a*5+seed*.7)+.08*Math.sin(a*9+seed*.3)); const x=cx+Math.cos(a)*rad,y=cy+Math.sin(a)*rad; i?g.lineTo(x,y):g.moveTo(x,y); } g.closePath(); g.fill();
  for(let k=0;k<16;k++){ const a=r()*6.283,d=size*(.2+r()*.23),rad=size*(.012+r()*.042)*(1-d/size*1.6); g.beginPath(); g.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d,Math.max(1,rad),0,6.283); g.fill(); if(r()<.4){ g.beginPath(); g.ellipse(cx+Math.cos(a)*d*.78,cy+Math.sin(a)*d*.78,rad*2.2,rad*.5,a,0,6.283); g.fill(); } }
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
function rgbOf(hex){ const c=new THREE.Color(hex); return [c.r,c.g,c.b]; }

class InkDrops{
  constructor(scene,cap=460,blending=THREE.NormalBlending,grav=3.0,opacity=1){ this.cap=cap; this.i=0; this.grav=grav; this.opacity=opacity; this.pos=new Float32Array(cap*3); this.col=new Float32Array(cap*3); this.size=new Float32Array(cap); this.alpha=new Float32Array(cap); this.vel=new Float32Array(cap*3); this.life=new Float32Array(cap); this.max=new Float32Array(cap); for(let k=0;k<cap;k++) this.pos[k*3+1]=-999;
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(this.pos,3)); g.setAttribute('aColor',new THREE.BufferAttribute(this.col,3)); g.setAttribute('aSize',new THREE.BufferAttribute(this.size,1)); g.setAttribute('aAlpha',new THREE.BufferAttribute(this.alpha,1)); this.geo=g;
    this.mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending,uniforms:{uScale:{value:800}},vertexShader:'attribute vec3 aColor; attribute float aSize; attribute float aAlpha; uniform float uScale; varying vec3 vC; varying float vA; void main(){ vC=aColor; vA=aAlpha; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=max(1.0,aSize*uScale/max(.2,-mv.z)); gl_Position=projectionMatrix*mv; }',fragmentShader:'varying vec3 vC; varying float vA; void main(){ vec2 p=gl_PointCoord-.5; float d=length(p); float a=smoothstep(.5,.12,d)*vA; if(a<.008) discard; gl_FragColor=vec4(vC,a); }'});
    this.points=new THREE.Points(g,this.mat); this.points.frustumCulled=false; this.points.renderOrder=6; this.points.layers.set(1); scene.add(this.points); }
  spawn(x,y,z,vx,vy,vz,r,g,b,size,life){ const k=this.i; this.i=(this.i+1)%this.cap; const k3=k*3; this.pos[k3]=x; this.pos[k3+1]=y; this.pos[k3+2]=z; this.vel[k3]=vx; this.vel[k3+1]=vy; this.vel[k3+2]=vz; this.col[k3]=r; this.col[k3+1]=g; this.col[k3+2]=b; this.size[k]=size; this.alpha[k]=1; this.life[k]=life; this.max[k]=life; }
  burst(p,pal,n=64,power=3.6,dark=false,mul=1){ const rnd=Math.random; const cols=dark?[rgbOf(pal.deep),rgbOf(pal.main),rgbOf(pal.deep)]:[rgbOf(pal.main),rgbOf(pal.accent),rgbOf(pal.hot),rgbOf(pal.violet),rgbOf(pal.light),rgbOf(pal.main)]; for(let i=0;i<n;i++){ const a=rnd()*6.283,u=rnd()*1.7-.35,rr=Math.sqrt(Math.max(0,1-u*u*.6)); const dx=rr*Math.cos(a),dy=u*.95+.18,dz=rr*Math.sin(a); const sp=power*(.22+Math.pow(rnd(),.7)*.95)*mul; const sz=(.03+rnd()*.075)*mul; const col=cols[Math.floor(rnd()*cols.length)]; const v=rnd()*.06; const life=.55+rnd()*.85; this.spawn(p.x+dx*.09,p.y+dy*.09,p.z+dz*.09,dx*sp,dy*sp+.75,dz*sp,Math.min(1,col[0]+v),Math.min(1,col[1]+v),Math.min(1,col[2]+v),sz,life); } }
  update(dt){ for(let k=0;k<this.cap;k++){ if(this.life[k]<=0) continue; this.life[k]-=dt; const k3=k*3; if(this.life[k]<=0){ this.alpha[k]=0; this.pos[k3+1]=-999; continue; } this.vel[k3+1]-=this.grav*dt; const dr=Math.exp(-1.55*dt); this.vel[k3]*=dr; this.vel[k3+2]*=dr; this.pos[k3]+=this.vel[k3]*dt; this.pos[k3+1]+=this.vel[k3+1]*dt; this.pos[k3+2]+=this.vel[k3+2]*dt; const q=this.life[k]/this.max[k]; this.alpha[k]=Math.min(1,q*2.3)*(q*.55+.35)*this.opacity; } this.geo.attributes.position.needsUpdate=true; this.geo.attributes.aAlpha.needsUpdate=true; this.geo.attributes.aSize.needsUpdate=true; this.geo.attributes.aColor.needsUpdate=true; }
  reset(){ this.life.fill(0); this.alpha.fill(0); for(let k=0;k<this.cap;k++) this.pos[k*3+1]=-999; this.geo.attributes.position.needsUpdate=true; this.geo.attributes.aAlpha.needsUpdate=true; }
}

export function createInk(scene,camera,domOverlay){
  const drops=new InkDrops(scene,520,THREE.NormalBlending,3.1,1);
  const sparks=new InkDrops(scene,560,THREE.AdditiveBlending,1.35,.95);
  const dark=new InkDrops(scene,220,THREE.NormalBlending,3.4,.82);
  const blotMaps=[blotTexture(256,7),blotTexture(256,19),blotTexture(256,31)];
  const puffs=[]; for(let i=0;i<22;i++){ const mat=new THREE.SpriteMaterial({map:blotMaps[i%3],transparent:true,opacity:0,depthWrite:false,depthTest:true,color:0xffffff,rotation:Math.random()*6}); const s=new THREE.Sprite(mat); s.visible=false; s.renderOrder=5; s.layers.set(1); scene.add(s); puffs.push({s,life:0,max:1,vel:new THREE.Vector3(),sz0:.2,sz1:1.4,rot:0,op:.6}); } let puffIdx=0;
  const ringMaps=[blotTexture(256,41),blotTexture(256,53),blotTexture(256,67)]; const rings=[]; for(let i=0;i<10;i++){ const mat=new THREE.MeshBasicMaterial({map:ringMaps[i%3],transparent:true,opacity:0,depthWrite:false,toneMapped:true,fog:false,color:0xffffff}); const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),mat); m.rotation.x=-Math.PI/2; m.visible=false; m.renderOrder=4; m.layers.set(1); scene.add(m); rings.push({m,life:0,max:1,sz0:.5,sz1:3.2,o0:.8}); } let ringIdx=0;
  const lights=[]; for(let i=0;i<1;i++){ const l=new THREE.PointLight(0xffffff,0,22,2); scene.add(l); lights.push({l,life:0,max:.45,i0:0}); } let lightIdx=0;
  const painter=createInkPainter(domOverlay); let themeI=0; const spirit=createInkSpirit(scene,camera);
  function shoreZApprox(x){ return 2.55+.52*Math.sin(x*.36+.7)+.24*Math.sin(x*.87+1.9)+.08*Math.sin(x*2.3+.2); }
  function burst(worldPos,opts={}){
    const ti=(opts.theme??themeI++)%PALETTES.length; const pal=PALETTES[ti]; const p=worldPos.clone(); const power=(opts.power||3.6)*(opts.ult?1.8:1);
    // vivid colored ink droplets + additive luminous sparks + a little dark ink for weight
    drops.burst(p,pal,opts.drops||78,power,false); sparks.burst(p,pal,opts.sparks||96,power*1.55,false,.8); dark.burst(p,pal,opts.dark||22,power*.75,true);
    const cols=[pal.main,pal.violet,pal.accent,pal.hot,pal.light,pal.main];
    const npuffs=opts.puffs??6; for(let i=0;i<npuffs;i++){ const f=puffs[puffIdx++%puffs.length]; f.s.visible=true; f.s.position.copy(p); f.s.material.map=blotMaps[Math.floor(Math.random()*3)]; f.s.material.rotation=Math.random()*6.28; f.s.material.color.set(cols[i%cols.length]); f.life=f.max=(opts.puffLife||(.9+Math.random()*.55)); f.sz0=(opts.size?opts.size*.22:.2); f.sz1=(opts.ult?1.45:1)*(opts.size||1.1)*(.8+Math.random()*.8); f.vel.set((Math.random()-.5)*.8,(Math.random()-.15)*.6,(Math.random()-.5)*.35); f.rot=(Math.random()-.5)*.8; f.op=opts.puffOpacity??(.6+Math.random()*.15); }
    if(p.z<shoreZApprox(p.x)-.15){ for(let j=0;j<2;j++){ const r=rings[ringIdx++%rings.length]; r.m.visible=true; r.m.position.set(p.x,.025+j*.004,p.z); r.life=r.max=(opts.ringLife||(3.2+j*.4)); r.sz0=opts.ring0||.35; r.sz1=(opts.ring1||3.9)*(j?1.25:1); r.m.material.rotation=Math.random()*6.28; r.m.material.map=ringMaps[Math.floor(Math.random()*ringMaps.length)]; r.m.material.color.set(j?pal.accent:pal.main); r.m.material.opacity=0; r.o0=(opts.ringOpacity??.78)*(j?.6:1); } }
    const L=lights[lightIdx++%lights.length]; L.l.position.copy(p); L.l.color.set(pal.main); L.i0=(opts.ult?46:22); L.l.intensity=L.i0; L.life=L.max=.42;
    if(opts.form) spirit.spawn(p,pal,opts.form);
    return pal;
  }
  function addOverlay(sx,sy,opts={}){ painter.add(sx,sy,opts); }
  function hitSparks(worldPos,dir){ const rnd=Math.random; for(let i=0;i<24;i++){ const a=rnd()*6.283, u=rnd()*2-1, rr=Math.sqrt(1-u*u); const dx=rr*Math.cos(a),dy=u,dz=rr*Math.sin(a); const sp=.9+rnd()*3.2; const warm=rnd()<.45; sparks.spawn(worldPos.x+dx*.06,worldPos.y+dy*.06,worldPos.z+dz*.06,dx*sp+(dir?dir.x*1.4:0),dy*sp+.6,dz*sp+(dir?dir.z*1.4:0), warm?1:.78+rnd()*.25, warm?.78:.88+rnd()*.12, warm?.46:.96, .018+rnd()*.034, .16+rnd()*.22); } }
  function spawnSpirit(worldPos,opts={}){ const pal=PALETTES[(opts.theme??themeI++)%PALETTES.length]; return spirit.spawn(worldPos,pal,opts); }
  function update(dt,realDt){ drops.update(dt); sparks.update(dt); dark.update(dt);
    for(const f of puffs){ if(f.life<=0) continue; f.life-=realDt; if(f.life<=0){ f.s.visible=false; f.s.material.opacity=0; continue; } const q=1-f.life/f.max; const e=1-Math.pow(1-q,2.6); const sz=f.sz0+(f.sz1-f.sz0)*e; f.s.scale.set(sz,sz,1); f.s.material.opacity=f.op*Math.pow(1-q,1.4)*Math.min(1,q*14); f.s.position.addScaledVector(f.vel,realDt); f.s.material.rotation+=f.rot*realDt; }
    for(const r of rings){ if(r.life<=0) continue; r.life-=realDt; if(r.life<=0){ r.m.visible=false; continue; } const q=1-r.life/r.max; const sz=r.sz0+(r.sz1-r.sz0)*(1-Math.pow(1-q,2)); r.m.scale.set(sz,sz,1); r.m.material.opacity=r.o0*Math.pow(1-q,1.5)*Math.min(1,q*22); }
    for(const L of lights){ if(L.life<=0) continue; L.life-=realDt; if(L.life<=0){ L.l.intensity=0; continue; } L.l.intensity=L.i0*Math.pow(L.life/L.max,2.2); }
    spirit.update(realDt);
    painter.update(realDt); }
  function clear(){ drops.reset(); sparks.reset(); dark.reset(); for(const f of puffs){ f.life=0; f.s.visible=false; } for(const r of rings){ r.life=0; r.m.visible=false; } for(const L of lights){ L.life=0; L.l.intensity=0; } spirit.clear(); painter.clear(); }
  return {burst,update,clear,addOverlay,hitSparks,spawnSpirit,resize(){ painter.resize(); },pointScale(v){ drops.mat.uniforms.uScale.value=v; sparks.mat.uniforms.uScale.value=v; dark.mat.uniforms.uScale.value=v; spirit.setScale(v); },painter,spirit};
}
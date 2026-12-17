import * as THREE from 'three';
// Dense instanced-in-one-mesh meadow, wildflowers and lakeside reeds with vertex-shader wind.
function n2(x,z){ return Math.sin(x*.9+Math.sin(z*.6)*1.3)*Math.cos(z*.8+Math.sin(x*.5))*.5+.5; }
function rngf(seed){ let a=seed>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function addWind(mat,uTime,key){ mat.onBeforeCompile=(shader)=>{ shader.uniforms.uTime=uTime; shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nuniform float uTime;\nattribute float aPhase; attribute float aSway; attribute float aHeight;').replace('#include <begin_vertex>','#include <begin_vertex>\n float wv=sin(uTime*1.45+aPhase+position.x*.5+position.z*.35)*.62+sin(uTime*3.05+aPhase*1.7)*.28;\n transformed.x += wv*aSway*aSway*aHeight*.34;\n transformed.z += cos(uTime*1.15+aPhase*1.1)*aSway*aSway*aHeight*.19;'); }; mat.customProgramCacheKey=()=>key; }

export function buildMeadow(scene,terrainH,shoreZ,opts={}){
  const uTime={value:0}; const rnd=rngf(20261217); const cx=opts.cx??.72, cz=opts.cz??9.65; const pathZ=opts.pathZ||(()=>999); const exclude=opts.exclude||[];
  function valid(x,z){ if(z<shoreZ(x)+.42) return false; if(z>30.8||x<-29||x>29) return false; if(x>1.0&&x<3.95&&z>3.0&&z<9.35) return false; if(Math.abs(z-pathZ(x))<.72) return false; if(Math.hypot(x+2.95,z-4.3)<1.08) return false; for(const e of exclude){ const dx=x-e[0],dz=z-e[1]; if(dx*dx+dz*dz<e[2]*e[2]) return false; } return true; }
  const N=120000; const hf=[0,.24,.48,.72,.92,1.0], wf=[1,.94,.82,.69,.44,.08];
  const pos=new Float32Array(N*12*3), col=new Float32Array(N*12*3), aPhase=new Float32Array(N*12), aSway=new Float32Array(N*12), aHeight=new Float32Array(N*12); const idx=new Uint32Array(N*8*3);
  const sunTint=new THREE.Color(); let n=0, guard=0; const rc=rngf(7741);
  while(n<N&&guard<1400000){ guard++; const x=-29+rc()*58, z=3.1+rc()*27.7; if(!valid(x,z)) continue; const weight=(x>-10&&x<11&&z<17.5)?1:.46; if(rc()>weight) continue; const d=z-shoreZ(x); const den=n2(x*.85+4,z*.85+1.5); const patch=n2(x*.31+9,z*.31+3); if(rc()> .28+.72*Math.max(0,Math.min(1,den*.7+.55*patch))) continue; if(rc()>.5+.4*d) { if(rc()>.3) continue; }
    let h=(.050+rc()*.115)*(.68+.78*den); if(rc()<.055) h*=.60; if(rc()<.03) h*=.26; if(d<1.2) h*=.84;
    const w=(.0045+rc()*.0056)*(.9+h*1.0); const yaw=rc()*6.283, lean=(rc()-.5)*.55; const dx=Math.cos(yaw),dz=Math.sin(yaw),px=-dz,pz=dx; const y0=terrainH(x,z)-.01;
    const warm=rc(); let tr,tg,tb; if(warm<.16){ tr=1.0+rc()*.12; tg=.86+rc()*.12; tb=.62; } else if(warm<.32){ tr=.82; tg=1.03; tb=.82; } else { tr=.9+rc()*.18; tg=.92+rc()*.18; tb=.82; }
    const dry=rc()<.075; const phase=rc()*6.283; const bright=.80+rc()*.34;
    for(let r=0;r<6;r++){ const f=hf[r], bw=w*wf[r]; const bendX=dx*lean*h*f*f, bendZ=dz*lean*h*f*f; const yy=y0+h*f; for(const s of [-1,1]){ const k=(n*12+r*2+(s>0?1:0)); const xx=x+bendX+px*bw*s*.5, zz=z+bendZ+pz*bw*s*.5; pos[k*3]=xx; pos[k*3+1]=yy; pos[k*3+2]=zz;
      // colour gradient: darker near roots, lighter / warmer at tips
      let r0=.016+.036*f, g0=.032+.068*f, b0=.010+.018*f; if(dry){ r0=.060+.15*f; g0=.070+.15*f; b0=.022+.044*f; } else { r0=r0*tr*bright; g0=g0*tg*bright; b0=b0*tb*bright; }
      const hl=Math.max(0,f-.72)*1.1; r0+=hl*.045*(dry?.5:1); g0+=hl*.058; b0+=hl*.015;
      col[k*3]=r0; col[k*3+1]=g0; col[k*3+2]=b0; aPhase[k]=phase; aSway[k]=f; aHeight[k]=h; } }
    for(let r=0;r<5;r++){ const a=n*12+r*2,b=a+1,c=a+2,d=a+3; const o=n*24+r*6; idx[o]=a; idx[o+1]=c; idx[o+2]=b; idx[o+3]=b; idx[o+4]=c; idx[o+5]=d; }
    n++;
  }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(pos.subarray(0,n*12*3),3)); geo.setAttribute('color',new THREE.BufferAttribute(col.subarray(0,n*12*3),3)); geo.setAttribute('aPhase',new THREE.BufferAttribute(aPhase.subarray(0,n*12),1)); geo.setAttribute('aSway',new THREE.BufferAttribute(aSway.subarray(0,n*12),1)); geo.setAttribute('aHeight',new THREE.BufferAttribute(aHeight.subarray(0,n*12),1)); geo.setIndex(new THREE.BufferAttribute(idx.subarray(0,n*24),1)); geo.computeVertexNormals(); geo.computeBoundingSphere();
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.86,metalness:0,envMapIntensity:.28}); addWind(mat,uTime,'moze-meadow-v1');
  const grass=new THREE.Mesh(geo,mat); grass.frustumCulled=false; grass.receiveShadow=true; grass.castShadow=false; grass.name='meadow'; grass.layers.set(2); scene.add(grass);

  // ---- wildflowers as tiny soft points ----
  function flowerTex(){ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'); g.clearRect(0,0,64,64); for(let i=0;i<5;i++){ const a=i/5*6.283-1.57; g.fillStyle='rgba(255,252,240,.96)'; g.beginPath(); g.ellipse(32+Math.cos(a)*14,32+Math.sin(a)*14,11,8,a,0,6.283); g.fill(); } g.fillStyle='rgba(255,208,92,.98)'; g.beginPath(); g.arc(32,32,6,0,6.283); g.fill(); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
  const FN=900; const fp=new Float32Array(FN*3), fc=new Float32Array(FN*3); let fn=0; const frng=rngf(3341); const pal=[[1,.97,.88],[1,.89,.78],[1,.82,.90],[1,.83,.36],[.86,.92,1]]; let fg=0; while(fn<FN&&fg<120000){ fg++; const x=-28.5+frng()*57, z=4.2+frng()*26.2; if(!valid(x,z)) continue; const d=z-shoreZ(x); if(d<.7) continue; if(frng()>.42) continue; const h=(.13+frng()*.16); fp[fn*3]=x; fp[fn*3+1]=terrainH(x,z)+h; fp[fn*3+2]=z; const c=pal[Math.floor(frng()*pal.length)]; const v=.78+frng()*.3; fc[fn*3]=c[0]*v; fc[fn*3+1]=c[1]*v; fc[fn*3+2]=c[2]*v; fn++; }
  const fg2=new THREE.BufferGeometry(); fg2.setAttribute('position',new THREE.BufferAttribute(fp.subarray(0,fn*3),3)); fg2.setAttribute('color',new THREE.BufferAttribute(fc.subarray(0,fn*3),3)); const fmat=new THREE.PointsMaterial({map:flowerTex(),size:.070,transparent:true,alphaTest:.28,depthWrite:true,vertexColors:true,sizeAttenuation:true}); const flowers=new THREE.Points(fg2,fmat); flowers.frustumCulled=false; flowers.layers.set(2); scene.add(flowers);

  // ---- reeds / tall shoreline grasses ----
  const rrng=rngf(9921); const rPos=[],rCol=[],rIdx=[],rPhase=[],rSway=[],rHeight=[]; const clusters=[];
  for(const [bx,boff] of clusters){ const stems=11; for(let s=0;s<stems;s++){ const x=bx+(rrng()-.5)*1.05, z=shoreZ(x)+boff+(rrng()-.5)*.5; const y0=terrainH(x,z)-.12; const h=.70+rrng()*.62; const w=.006+rrng()*.005; const yaw=rrng()*6.283, dx=Math.cos(yaw),dz=Math.sin(yaw),px=-dz,pz=dx; const lean=(.10+rrng()*.30)*(rrng()<.5?-1:1); const base=rPos.length/3; const phase=rrng()*6.283; const gold=rrng(); const rows=7;
      for(let r=0;r<rows;r++){ const f=r/(rows-1), ww=w*(1-f*.72); const bend=lean*h*f*f; for(const sg of [-1,1]){ const k=base+r*2+(sg>0?1:0); rPos.push(x+dx*bend+px*ww*sg*.5, y0+h*f, z+dz*bend+pz*ww*sg*.5); const tip=f> .7?(f-.7)/.3:0; rPhase.push(phase); rSway.push(f); rHeight.push(h); if(gold<.35){ rCol.push(.12+tip*.30,.16+tip*.16,.05+tip*.07); } else { rCol.push(.030+tip*.10,.065+tip*.13,.020+tip*.05); } } } for(let r=0;r<rows-1;r++){ const a=base+r*2,b=a+1,c=a+2,d=a+3; rIdx.push(a,c,b,b,c,d); }
      if(gold<.3){ // golden seed plume as small tapered cluster of quads around the tip
        const tx=x+dx*lean*h,ty=y0+h,tz=z+dz*lean*h; const b2=rPos.length/3; for(let q=0;q<10;q++){ const ang=q*.628; const ox=Math.cos(ang)*.035,oz=Math.sin(ang)*.025; rPos.push(tx-ox- .012,ty-.02,tz-oz); rPos.push(tx+ox+.011,ty+.11+rrng()*.035,tz+oz); rPhase.push(phase,phase); rSway.push(.92,.92); rHeight.push(h,h); rCol.push(.36,.22,.08,.62,.40,.14); } for(let q=0;q<10;q++){ const a=b2+q*2; rIdx.push(a,a+1,a+2,a+2,a+1,a+3); } }
    } }
  const rgeo=new THREE.BufferGeometry(); rgeo.setAttribute('position',new THREE.Float32BufferAttribute(rPos,3)); rgeo.setAttribute('color',new THREE.Float32BufferAttribute(rCol,3)); rgeo.setAttribute('aPhase',new THREE.Float32BufferAttribute(rPhase,1)); rgeo.setAttribute('aSway',new THREE.Float32BufferAttribute(rSway,1)); rgeo.setAttribute('aHeight',new THREE.Float32BufferAttribute(rHeight,1)); rgeo.setIndex(rIdx); rgeo.computeVertexNormals(); const rmat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.8,metalness:0,envMapIntensity:.35}); addWind(rmat,uTime,'moze-reeds-v1'); const reeds=new THREE.Mesh(rgeo,rmat); reeds.frustumCulled=false; reeds.receiveShadow=true; reeds.layers.set(2); scene.add(reeds);

  return { grass, flowers, reeds, materials:[mat,rmat], blades:n, update(t){ uTime.value=t; } };
}
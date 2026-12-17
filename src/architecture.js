import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
// Hand-built lakeside pavilion, stone lanterns and a calligraphy stele to make the bank a place worth walking.
function woodTexture(){ const c=document.createElement('canvas'); c.width=256; c.height=256; const g=c.getContext('2d'); g.fillStyle='#4b2e1f'; g.fillRect(0,0,256,256); for(let i=0;i<70;i++){ const x=Math.random()*256; g.strokeStyle='rgba('+(Math.random()<.5?'20,12,8':'110,74,46')+','+(0.06+Math.random()*.18)+')'; g.lineWidth=.5+Math.random()*2; g.beginPath(); g.moveTo(x,0); g.bezierCurveTo(x+Math.sin(i)*8,80,x-Math.sin(i)*10,160,x+Math.cos(i)*6,256); g.stroke(); } for(let i=0;i<500;i++){ g.fillStyle='rgba(15,10,6,'+(Math.random()*.07)+')'; g.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*3,2+Math.random()*10); } const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(1.5,2.5); return t; }
function plaqueTexture(text){ const c=document.createElement('canvas'); c.width=384; c.height=160; const g=c.getContext('2d'); g.fillStyle='#241a15'; g.fillRect(0,0,384,160); g.strokeStyle='#a98452'; g.lineWidth=5; g.strokeRect(8,8,368,144); g.fillStyle='#f1d49a'; g.textAlign='center'; g.textBaseline='middle'; g.font='700 92px "STKaiti","KaiTi","Noto Serif SC",serif'; g.fillText(text,192,86); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
function steleTexture(){ const c=document.createElement('canvas'); c.width=320; c.height=480; const g=c.getContext('2d'); const gr=g.createLinearGradient(0,0,320,480); gr.addColorStop(0,'#39424a'); gr.addColorStop(.5,'#2e363d'); gr.addColorStop(1,'#232a30'); g.fillStyle=gr; g.fillRect(0,0,320,480); for(let i=0;i<1800;i++){ g.fillStyle='rgba(210,220,220,'+(Math.random()*.045)+')'; g.fillRect(Math.random()*320,Math.random()*480,1+Math.random()*2,1+Math.random()*3); } g.strokeStyle='rgba(160,175,180,.25)'; g.lineWidth=3; g.strokeRect(14,14,292,452); g.fillStyle='rgba(232,224,203,.9)'; g.textAlign='center'; g.textBaseline='middle'; g.font='700 116px "STKaiti","KaiTi","Noto Serif SC",serif'; g.fillText('墨',160,142); g.fillText('泽',160,276); g.fillStyle='#a83422'; g.fillRect(214,364,52,52); g.fillStyle='rgba(250,232,205,.92)'; g.font='700 34px "STKaiti","KaiTi",serif'; g.fillText('湖光',240,391); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
function roofTileTexture(){ const c=document.createElement('canvas'); c.width=256; c.height=256; const g=c.getContext('2d'); for(let x=0;x<256;x+=32){ const gr=g.createLinearGradient(x,0,x+32,0); gr.addColorStop(0,'#0b1218'); gr.addColorStop(.18,'#2b3a44'); gr.addColorStop(.46,'#4a5b66'); gr.addColorStop(.68,'#24323b'); gr.addColorStop(1,'#090e13'); g.fillStyle=gr; g.fillRect(x,0,32,256); } for(let y=14;y<256;y+=30){ g.strokeStyle='rgba(5,9,12,.6)'; g.lineWidth=3; g.beginPath(); g.moveTo(0,y); for(let x=0;x<=256;x+=12) g.lineTo(x,y+Math.sin(x*.098)*2.2); g.stroke(); g.fillStyle='rgba(200,220,235,.075)'; for(let x=0;x<256;x+=12) g.fillRect(x,y+3,7,1.5); } const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; t.repeat.set(4,2.2); return t; }
export function buildArchitecture(scene,terrainH,shoreZ,pathZ){
  const colliders=[]; const lights=[]; const woodMap=woodTexture(); const wood=new THREE.MeshStandardMaterial({map:woodMap,color:0x9f806b,roughness:.5,metalness:.05,envMapIntensity:.66}); const darkWood=new THREE.MeshStandardMaterial({map:woodMap,color:0x6c5241,roughness:.52,envMapIntensity:.6});
  const stone=new THREE.MeshStandardMaterial({color:0x5f6c6f,roughness:.55,metalness:.04,envMapIntensity:.55}); const stoneDark=new THREE.MeshStandardMaterial({color:0x3f4a4f,roughness:.58,metalness:.04,envMapIntensity:.5});
  const tile=new THREE.MeshStandardMaterial({color:0x18232b,roughness:.66,metalness:.15,envMapIntensity:.28,flatShading:true,side:THREE.DoubleSide}); const tile2=new THREE.MeshStandardMaterial({color:0x222f39,roughness:.6,metalness:.18,envMapIntensity:.32,flatShading:true,side:THREE.DoubleSide}); const gold=new THREE.MeshStandardMaterial({color:0xb99755,roughness:.38,metalness:.85,envMapIntensity:.9});
  const paper=new THREE.MeshStandardMaterial({color:0xffc27a,emissive:0xff9a3e,emissiveIntensity:4.0,roughness:.75}); const red=new THREE.MeshStandardMaterial({color:0x8e2f25,roughness:.8});
  const rb=(w,h,d,r,seg=2)=>new RoundedBoxGeometry(w,h,d,seg,r);
  // ---------------- curved triple-eave tiled roof (sweeping concave slopes + upturned corners) ----------------
  function curvedRoof(parent){
    const roofMat=new THREE.MeshStandardMaterial({map:roofTileTexture(),color:0xc6d2da,roughness:.38,metalness:.3,envMapIntensity:.9,side:THREE.DoubleSide});
    const ridgeMat=new THREE.MeshStandardMaterial({color:0x2c3a43,roughness:.46,metalness:.35,envMapIntensity:.65});
    const eaveGold=new THREE.MeshStandardMaterial({color:0xa58650,roughness:.42,metalness:.8,envMapIntensity:.8}); const rafterMat=new THREE.MeshStandardMaterial({color:0x241b16,roughness:.62,metalness:.05,envMapIntensity:.38}); const capGeo=new THREE.CylinderGeometry(.058,.064,.065,12); capGeo.rotateX(Math.PI/2); const _up=new THREE.Vector3(0,1,0),_dir=new THREE.Vector3(),_q=new THREE.Quaternion(); const tubeBetween=(A,B,r,mat,par)=>{ _dir.subVectors(B,A); const len=_dir.length(); const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,8),mat); m.position.copy(A).add(B).multiplyScalar(.5); _q.setFromUnitVectors(_up,_dir.normalize()); m.quaternion.copy(_q); m.castShadow=false; par.add(m); return m; };
    const tiers=[{Re:4.16,Rt:2.48,y:3.64,H:.56,lift:.56},{Re:3.46,Rt:1.78,y:3.98,H:.78,lift:.44},{Re:2.42,Rt:.30,y:4.64,H:.94,lift:.40}];
    for(const T of tiers){
      for(let k=0;k<4;k++){
        const ca=Math.cos(k*Math.PI/2), sa=Math.sin(k*Math.PI/2); const Nu=16,Nv=18; const pos=[],uv=[],idx=[];
        for(let i=0;i<=Nu;i++){ const t=i/Nu; const w=T.Rt+(T.Re-T.Rt)*(1-t); for(let j=0;j<=Nv;j++){ const s=j/Nv*2-1; const x0=s*w*(1+.055*Math.pow(Math.abs(s),3)*Math.pow(1-t,2)); const z0=w; const y=T.y+T.H*Math.pow(t,1.62)+T.lift*Math.pow(Math.abs(s),2.9)*Math.pow(1-t,1.55); pos.push(x0*ca+z0*sa,y,x0*sa-z0*ca); uv.push((s+1)/2*.94+.03,t*.96+.02); } }
        for(let i=0;i<Nu;i++) for(let j=0;j<Nv;j++){ const p=i*(Nv+1)+j,q=p+Nv+1; idx.push(p,p+1,q,q,p+1,q+1); }
        const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); geo.setIndex(idx); geo.computeVertexNormals(); const m=new THREE.Mesh(geo,roofMat); m.castShadow=true; m.receiveShadow=true; parent.add(m);
        // curved eave trim following the upturn
        const eTr=[]; for(let j=0;j<=16;j++){ const s=j/16*2-1; const w=T.Re; const x0=s*w; const y=T.y+T.lift*Math.pow(Math.abs(s),2.9)+.012; eTr.push(new THREE.Vector3(x0*ca+w*sa,y,x0*sa-w*ca)); } const eCurve=new THREE.CatmullRomCurve3(eTr); parent.add(new THREE.Mesh(new THREE.TubeGeometry(eCurve,28,.044,8,false),ridgeMat));
        const Ppos=(t,s,dy=0)=>{ const w=T.Rt+(T.Re-T.Rt)*(1-t); const x0=s*w*(1+.055*Math.pow(Math.abs(s),3)*Math.pow(1-t,2)); const z0=w; const y=T.y+T.H*Math.pow(t,1.62)+T.lift*Math.pow(Math.abs(s),2.9)*Math.pow(1-t,1.55)+dy; return new THREE.Vector3(x0*ca+z0*sa,y,x0*sa-z0*ca); };
        for(let j=0;j<9;j++){ const s=-.86+j*.215; tubeBetween(Ppos(.045,s,-.07),Ppos(.33,s,-.055),.036,rafterMat,parent); }
        const caps=new THREE.InstancedMesh(capGeo,ridgeMat,15); const dm=new THREE.Object3D(); for(let j=0;j<15;j++){ const s=-.9+j*(1.8/14); const pt=Ppos(.012,s,-.012); pt.addScaledVector(new THREE.Vector3(sa,0,-ca),.02); dm.position.copy(pt); dm.rotation.set(0,(2-k)*Math.PI/2,0); dm.updateMatrix(); caps.setMatrixAt(j,dm.matrix); } caps.castShadow=false; caps.receiveShadow=true; parent.add(caps);
      }
      // four curved hip ridges ending in an upturned curled tip
      for(const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]]){
        const pts=[]; pts.push(new THREE.Vector3(sx*T.Re*1.095,T.y+T.lift+.24,sz*T.Re*1.095)); pts.push(new THREE.Vector3(sx*T.Re*1.04,T.y+T.lift+.07,sz*T.Re*1.04));
        for(let i=0;i<=10;i++){ const t=i/10; const w=T.Rt+(T.Re-T.Rt)*(1-t); pts.push(new THREE.Vector3(sx*w*(1+.055*Math.pow(1-t,2)),T.y+T.H*Math.pow(t,1.62)+T.lift*Math.pow(1-t,1.55),sz*w*(1+.055*Math.pow(1-t,2)))); }
        const curve=new THREE.CatmullRomCurve3(pts); const m=new THREE.Mesh(new THREE.TubeGeometry(curve,34,.055,7,false),ridgeMat); m.castShadow=true; parent.add(m); const cap=new THREE.Mesh(new THREE.SphereGeometry(.063,10,8),ridgeMat); cap.position.copy(pts[0]); parent.add(cap);
        if(T===tiers[2]){ const bell=new THREE.Mesh(new THREE.ConeGeometry(.05,.12,10),eaveGold); bell.position.set(sx*T.Re*1.075,T.y+T.lift+.11,sz*T.Re*1.075); parent.add(bell); const bead=new THREE.Mesh(new THREE.SphereGeometry(.028,8,6),eaveGold); bead.position.set(sx*T.Re*1.075,T.y+T.lift+.04,sz*T.Re*1.075); parent.add(bead); }
      }
    }
    const topRing=new THREE.Mesh(new THREE.TorusGeometry(.36,.075,10,30),ridgeMat); topRing.rotation.x=Math.PI/2; topRing.position.set(0,5.56,0); parent.add(topRing);
  }


  function mesh(geo,mat,x,y,z,rx=0,ry=0,rz=0,parent){ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.rotation.set(rx,ry,rz); m.castShadow=true; m.receiveShadow=true; if(parent) parent.add(m); return m; }
  // ---------------- Tinghu Pavilion ----------------
  const px=19.0, pz=13.2; const py=terrainH(px,pz); const pav=new THREE.Group(); pav.position.set(px,py,pz); pav.rotation.y=-.16; scene.add(pav);
  mesh(rb(5.0,.36,5.0,.055,3),stone,0,.18,0,0,0,0,pav); mesh(rb(4.48,.09,4.48,.022,2),wood,0,.39,0,0,0,0,pav);
  // steps to the lake
  mesh(rb(2.3,.17,.62,.035,3),stone,0,.08,-2.78,0,0,0,pav); mesh(rb(2.3,.17,.55,.035,3),stone,0,.2,-2.36,0,0,0,pav);
  // pillars + stone bases + capitals
  for(const sx of [-1.78,1.78]) for(const sz of [-1.78,1.78]){
    mesh(new THREE.CylinderGeometry(.2,.23,.2,14),stone,sx,.48,sz,0,0,0,pav); mesh(new THREE.CylinderGeometry(.125,.135,2.95,16),wood,sx,1.95,sz,0,0,0,pav); mesh(new THREE.CylinderGeometry(.2,.24,.17,20),darkWood,sx,3.475,sz,0,0,0,pav); const ech=new THREE.Mesh(new THREE.TorusGeometry(.2,.035,8,22),wood); ech.rotation.x=Math.PI/2; ech.position.set(sx,3.36,sz); pav.add(ech);
    colliders.push([px+pav.rotation.y*0+sx*Math.cos(pav.rotation.y)+sz*Math.sin(pav.rotation.y),pz-sx*Math.sin(pav.rotation.y)+sz*Math.cos(pav.rotation.y),.28]);
  }
  // beams
  for(const sz of [-1.78,1.78]){ mesh(rb(3.95,.2,.2,.075,3),darkWood,0,3.3,sz,0,0,0,pav); mesh(rb(3.95,.1,.15,.05,3),wood,0,2.72,sz,0,0,0,pav); }
  for(const sx of [-1.78,1.78]){ mesh(rb(.2,.2,3.95,.075,3),darkWood,sx,3.3,0,0,0,0,pav); mesh(rb(.15,.1,3.95,.05,3),wood,sx,2.72,0,0,0,0,pav); }
  // low railings on three sides, open at the lake
  for(const [ax,az,len,rot] of [[0,-1.78,3.5,0],[0,1.78,3.5,0],[-1.78,0,3.5,Math.PI/2],[-1.78+3.56,0,3.5,Math.PI/2]]){ if(az===-1.78) continue; mesh(rb(len,.075,.075,.036,3),wood,ax,.85,az,0,rot,0,pav); mesh(rb(len,.06,.06,.029,3),wood,ax,.52,az,0,rot,0,pav); for(let k=-1;k<=1;k++){ const vx=ax+(rot?0:k*1.2), vz=az+(rot?k*1.2:0); mesh(new THREE.CylinderGeometry(.042,.052,.62,12),wood,vx,.58,vz,0,0,0,pav); mesh(new THREE.CylinderGeometry(.06,.06,.05,12),wood,vx,.875,vz,0,0,0,pav); } }
  // roof: stacked four-sided eaves, upturned corner tips
  curvedRoof(pav);

  mesh(new THREE.CylinderGeometry(.075,.11,.42,10),gold,0,5.95,0,0,0,0,pav); mesh(new THREE.SphereGeometry(.16,14,10),gold,0,6.2,0,0,0,0,pav); mesh(new THREE.ConeGeometry(.075,.22,8),gold,0,6.4,0,0,0,0,pav);
  // plaque & hanging lanterns
  const plq=mesh(new THREE.PlaneGeometry(1.42,.58),new THREE.MeshStandardMaterial({map:plaqueTexture('听湖'),roughness:.65,metalness:.15,emissive:0x201408,emissiveIntensity:.3}),0,2.95,-1.99,0,0,0,pav); plq.castShadow=false;
  for(const [lx,ly,lz,r] of [[0,2.74,0,.24],[-1.15,2.96,-1.35,.14],[1.15,2.96,-1.35,.14]]){ mesh(new THREE.CylinderGeometry(r*.55,r*.55,r*.2,12),darkWood,lx,ly+r+.05,lz,0,0,0,pav); const lm=mesh(new THREE.SphereGeometry(r,16,12),paper,lx,ly,lz,0,0,0,pav); lm.scale.y=1.22; mesh(new THREE.CylinderGeometry(r*.45,r*.5,r*.22,12),darkWood,lx,ly-r*.92,lz,0,0,0,pav); mesh(new THREE.CylinderGeometry(.012,.02,r*.9,6),red,lx,ly-r*1.42,lz,0,0,0,pav); }
  const pl=new THREE.PointLight(0xffb36e,26,16,2); pl.position.set(0,2.8,0); pav.add(pl); lights.push(pl);
  colliders.push([px,pz,3.15]); // keep the camera off the raised platform
  // ---------------- stone lanterns along the path ----------------
  const lPositions=[[-11.2,pathZ(-11.2)+.98],[7.2,pathZ(7.2)+.98],[13.8,pathZ(13.8)+.98],[-22.0,pathZ(-22)+.98]];
  for(const [x,z] of lPositions){ const y=terrainH(x,z); const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=Math.random()*3; scene.add(g);
    mesh(new THREE.CylinderGeometry(.345,.385,.12,20),stoneDark,0,.06,0,0,0,0,g); mesh(new THREE.CylinderGeometry(.26,.3,.09,20),stone,0,.165,0,0,0,0,g); mesh(new THREE.CylinderGeometry(.10,.175,.64,16),stone,0,.53,0,0,0,0,g); mesh(new THREE.TorusGeometry(.115,.035,8,20),stone,0,.86,0,Math.PI/2,0,0,g);
    mesh(new THREE.CylinderGeometry(.28,.19,.08,20),stone,0,.9,0,0,0,0,g); const paperLan=mesh(new THREE.CylinderGeometry(.165,.185,.27,8),paper,0,1.13,0,0,0,0,g); paperLan.material=paper; for(let q=0;q<4;q++){ const ang=q/4*Math.PI; mesh(new THREE.CylinderGeometry(.024,.024,.29,8),stoneDark,Math.cos(ang)*.168,1.13,Math.sin(ang)*.168,0,0,0,g); } mesh(new THREE.CylinderGeometry(.205,.205,.045,16),stoneDark,0,1.275,0,0,0,0,g);
    const roofL=mesh(new THREE.ConeGeometry(.47,.28,16,1),stone,0,1.44,0,0,0,0,g); mesh(new THREE.SphereGeometry(.075,12,10),stoneDark,0,1.62,0,0,0,0,g); mesh(new THREE.ConeGeometry(.04,.12,10),stone,0,1.72,0,0,0,0,g);
    colliders.push([x,z,.36]); if(Math.abs(x-7.2)<.2){ const p=new THREE.PointLight(0xffb36e,5.5,6.5,2); p.position.set(0,1.15,0); g.add(p); lights.push(p); } }
  // ---------------- calligraphy stele ----------------
  const sx=-15.2, sz=pathZ(sx)+1.85, sy=terrainH(sx,sz); const sg=new THREE.Group(); sg.position.set(sx,sy,sz); sg.rotation.y=-.12; scene.add(sg);
  mesh(rb(1.15,.24,.68,.07,3),stoneDark,0,.12,0,0,0,0,sg); mesh(rb(.86,.2,.42,.075,3),stone,0,.32,0,0,0,0,sg);
  const faceMat=new THREE.MeshStandardMaterial({map:steleTexture(),roughness:.82,metalness:.04,envMapIntensity:.35});
  const slabMat=new THREE.MeshStandardMaterial({color:0x3d474e,roughness:.9,envMapIntensity:.3}); const slab=new THREE.Mesh(rb(.85,1.32,.15,.03,3),slabMat); slab.castShadow=true; slab.receiveShadow=true; slab.position.set(0,1.08,0); sg.add(slab); const face=new THREE.Mesh(new THREE.PlaneGeometry(.66,.98),faceMat); face.position.set(0,1.08,.077); sg.add(face); mesh(rb(.98,.115,.24,.05,3),stoneDark,0,1.79,0,0,0,0,sg); mesh(new THREE.SphereGeometry(.07,14,10),stone,0,1.875,0,0,0,0,sg);
  colliders.push([sx,sz,.62]);
  const stoneMatAll=[stone,stoneDark];
  return {colliders,lights,pavilion:{x:px,z:pz},lanterns:lPositions,stele:{x:sx,z:sz}};
}
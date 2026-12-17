// Colored-ink kill painting: vivid ink blooms, glowing particles and brush-painted spirit forms.
const clamp01=x=>x<0?0:x>1?1:x;
const easeOut=x=>1-Math.pow(1-clamp01(x),3);
function mulberry(seed){ let a=seed>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
export const PALETTES=[
 {name:'青金',main:'#2bb4c4',deep:'#103c55',light:'#fff0cf',accent:'#efb84d',hot:'#e36343',violet:'#6d5bc7',seal:'#c93422'},
 {name:'朱霞',main:'#e66f40',deep:'#6f1f2b',light:'#ffe8bb',accent:'#f6ce69',hot:'#ff9a56',violet:'#b14789',seal:'#c0281c'},
 {name:'紫电',main:'#8567d8',deep:'#2a2160',light:'#ece4ff',accent:'#59cde0',hot:'#e26bb3',violet:'#3d78c9',seal:'#c93422'},
 {name:'翠玉',main:'#32b98f',deep:'#0d4a44',light:'#e8f7dc',accent:'#e8c664',hot:'#e98f46',violet:'#3f8bc4',seal:'#c93422'},
 {name:'赤焰',main:'#df5159',deep:'#651a2b',light:'#ffe9d0',accent:'#f0c05a',hot:'#ff9b59',violet:'#7a5bc0',seal:'#a8231c'}
];
function blobPath(g,R,rnd,lobes=4){ const p=rnd()*6.28,q=rnd()*6.28; g.beginPath(); for(let i=0;i<=44;i++){ const a=i/44*6.283; const rr=R*(1+.26*Math.sin(a*3+p)+.15*Math.sin(a*(2+lobes)+q)+.08*Math.sin(a*9+p)); const x=Math.cos(a)*rr,y=Math.sin(a)*rr*.84; i?g.lineTo(x,y):g.moveTo(x,y); } g.closePath(); }

// ---------- spirit path ----------
const DC=[[-1.55,.50],[-1.95,.10],[-1.75,-.42],[-1.15,-.72],[-.45,-.68],[.15,-.45],[.48,-.05],[.50,.32],[.28,.55],[-.05,.55],[-.20,.35]];
function cr(p0,p1,p2,p3,t){ const t2=t*t,t3=t2*t; return .5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3); }
const DPATH=(()=>{ const out=[]; for(let i=0;i<DC.length-1;i++){ const a=DC[Math.max(0,i-1)],b=DC[i],c=DC[i+1],d=DC[Math.min(DC.length-1,i+2)]; const steps=11; for(let j=0;j<steps;j++){ const t=j/steps; out.push([cr(a[0],b[0],c[0],d[0],t),cr(a[1],b[1],c[1],d[1],t)]); } } out.push(DC[DC.length-1].slice()); return out; })();
// make the curve evenly dense in arc length
const DRAGON=(()=>{ const src=DPATH, N=132, acc=[0]; for(let i=1;i<src.length;i++) acc.push(acc[i-1]+Math.hypot(src[i][0]-src[i-1][0],src[i][1]-src[i-1][1])); const total=acc[acc.length-1], out=[]; let j=0; for(let k=0;k<N;k++){ const d=total*k/(N-1); while(j<acc.length-2&&acc[j+1]<d) j++; const u=(d-acc[j])/Math.max(1e-6,acc[j+1]-acc[j]); out.push([src[j][0]+(src[j+1][0]-src[j][0])*u,src[j][1]+(src[j+1][1]-src[j][1])*u]); } return out; })();

function drawDragonHead(g,x,y,s,pal,alpha,age){ g.save(); g.translate(x,y); g.rotate(-.06+.035*Math.sin(age*5)); g.scale(s,s); g.globalAlpha=alpha; g.lineCap='round'; g.lineJoin='round';
  const mc=[pal.hot,pal.accent,pal.violet,pal.light,pal.main];
  for(let i=0;i<4;i++){ const oy=(i-1.5)*.21; g.strokeStyle=[pal.accent,pal.violet,pal.hot,pal.accent][i]; g.globalAlpha=alpha*(.37+.08*(i%2)); g.lineWidth=.075-.011*i; g.beginPath(); g.moveTo(-.10,oy*.55-.22); g.bezierCurveTo(-.65,oy-.5+Math.sin(age*6+i)*.08,-1.15,oy*1.12-.25+Math.sin(age*5+i)*.11,-1.78+i*.07,oy*1.5-.02+Math.sin(age*4+i)*.15); g.stroke(); }
  g.strokeStyle=pal.accent; g.globalAlpha=alpha*.9; g.lineWidth=.062; g.beginPath(); g.moveTo(-.08,-.48); g.quadraticCurveTo(-.25,-.86,-.74,-1.06); g.stroke(); g.strokeStyle=pal.light; g.lineWidth=.04; g.beginPath(); g.moveTo(-.34,-.8); g.quadraticCurveTo(-.52,-1.2,-.36,-1.42); g.stroke(); g.beginPath(); g.moveTo(-.52,-.94); g.quadraticCurveTo(-.92,-.96,-1.08,-1.22); g.stroke(); g.strokeStyle=pal.accent; g.lineWidth=.045; g.globalAlpha=alpha*.8; g.beginPath(); g.moveTo(-.24,-.42); g.quadraticCurveTo(-.5,-.67,-.88,-.7); g.stroke(); g.globalAlpha=alpha;
  const grad=g.createLinearGradient(0,-.64,0,.42); grad.addColorStop(0,pal.light); grad.addColorStop(.3,pal.accent); grad.addColorStop(.62,pal.main); grad.addColorStop(1,pal.deep);
  g.fillStyle=grad; g.strokeStyle=pal.deep; g.globalAlpha=alpha*.93; g.lineWidth=.032;
  g.beginPath(); g.moveTo(1.19,.035); g.bezierCurveTo(1.13,-.08,1.0,-.16,.82,-.24); g.bezierCurveTo(.66,-.50,.38,-.63,.06,-.55); g.bezierCurveTo(-.22,-.52,-.43,-.32,-.46,-.04); g.bezierCurveTo(-.40,.22,-.12,.36,.18,.30); g.bezierCurveTo(.42,.27,.68,.24,.9,.19); g.bezierCurveTo(1.06,.16,1.15,.10,1.19,.035); g.closePath(); g.fill(); g.stroke();
  g.globalAlpha=alpha; g.fillStyle='#2a0b16'; g.beginPath(); g.moveTo(1.12,.055); g.bezierCurveTo(.86,-.02,.6,.00,.34,.10); g.bezierCurveTo(.5,.2,.7,.21,.9,.16); g.bezierCurveTo(1.0,.13,1.08,.09,1.12,.055); g.closePath(); g.fill();
  g.fillStyle='#fff7e2'; for(const [tx,ty,tw,th,dir] of [[1.0,.02,.065,.115,1],[.86,.03,.055,.09,1],[.76,.20,.05,.075,-1],[.91,.18,.05,.09,-1]]){ g.beginPath(); g.moveTo(tx-tw/2,ty); g.lineTo(tx+tw/2,ty); g.lineTo(tx,ty+th*dir); g.closePath(); g.fill(); }
  const ex=.5,ey=-.27; g.fillStyle='rgba(255,248,224,.94)'; g.beginPath(); g.moveTo(ex-.17,ey+.02); g.quadraticCurveTo(ex-.02,ey-.12,ex+.17,ey-.075); g.quadraticCurveTo(ex+.06,ey+.065,ex-.17,ey+.02); g.closePath(); g.fill(); g.fillStyle=pal.hot; g.beginPath(); g.ellipse(ex+.02,ey-.02,.04,.052,.3,0,6.283); g.fill(); g.fillStyle='#1a0b10'; g.beginPath(); g.ellipse(ex+.025,ey-.02,.018,.047,.3,0,6.283); g.fill(); g.strokeStyle=pal.light; g.lineWidth=.028; g.beginPath(); g.moveTo(ex-.17,ey+.02); g.quadraticCurveTo(ex-.02,ey-.12,ex+.17,ey-.075); g.stroke(); g.strokeStyle=pal.hot; g.lineWidth=.07; g.globalAlpha=alpha*.85; g.beginPath(); g.moveTo(ex-.22,ey-.10); g.quadraticCurveTo(ex-.02,ey-.24,ex+.22,ey-.12); g.stroke(); g.globalAlpha=alpha;
  g.fillStyle=pal.hot; g.globalAlpha=alpha*.9; g.beginPath(); g.moveTo(.28,-.36); g.quadraticCurveTo(.5,-.62,.88,-.46); g.quadraticCurveTo(.6,-.45,.5,-.3); g.closePath(); g.fill();
  g.globalAlpha=alpha*.55; g.strokeStyle=pal.deep; g.lineWidth=.03; g.beginPath(); g.arc(1.09,.015,.024,.2,4.2); g.stroke(); for(let k=0;k<3;k++){ g.beginPath(); g.moveTo(-.1+k*.1,.19); g.quadraticCurveTo(-.04+k*.1,.27,.08+k*.1,.27); g.stroke(); }
  g.globalAlpha=alpha*.8; g.strokeStyle=pal.light; g.lineWidth=.024; g.beginPath(); g.moveTo(1.08,-.01); g.bezierCurveTo(1.45,-.1,1.65,.25,1.25+.1*Math.sin(age*7),.52); g.stroke(); g.beginPath(); g.moveTo(.95,.14); g.bezierCurveTo(1.4,.35,1.75,.4,1.9,.15+.12*Math.sin(age*6)); g.stroke(); g.lineWidth=.02; g.beginPath(); g.moveTo(.92,-.04); g.bezierCurveTo(1.2,-.26,1.4,-.18,1.55,-.34); g.stroke();
  g.restore();
}
function drawDragon(g,e,pal,R,alpha,age){ const n=DRAGON.length, q=easeOut(clamp01((age-.03)/.36)), upto=Math.max(3,Math.floor(n*q)); const P=i=>[e.x+DRAGON[Math.min(i,n-1)][0]*R,e.y+DRAGON[Math.min(i,n-1)][1]*R+Math.sin(age*3.2+i*.11)*R*.018];
  const grad=g.createLinearGradient(e.x-2*R,e.y+R,e.x+R,e.y-R); grad.addColorStop(0,pal.deep); grad.addColorStop(.25,pal.violet); grad.addColorStop(.5,pal.main); grad.addColorStop(.76,pal.accent); grad.addColorStop(.92,pal.hot); grad.addColorStop(1,pal.light);
  const width=i=>R*(.020+.128*Math.pow(Math.max(0,Math.sin(Math.PI*clamp01(i/(n-1)*.98+.025,0,1))),.78))*(1-.28*clamp01((i/(n-1)-.9)/.1));
  g.save(); g.lineCap='round'; g.lineJoin='round';
  for(let pass=0;pass<4;pass++){ for(let i=1;i<upto;i++){ const [x0,y0]=P(i-1),[x1,y1]=P(i); const w=width(i); g.beginPath(); g.moveTo(x0,y0); g.lineTo(x1,y1); if(pass===0){ g.strokeStyle=pal.deep; g.lineWidth=w+R*.085; g.globalAlpha=alpha*.11; } else if(pass===1){ g.strokeStyle=pal.deep; g.lineWidth=w+R*.022; g.globalAlpha=alpha*.40; } else if(pass===2){ g.strokeStyle=grad; g.lineWidth=w; g.globalAlpha=alpha*.88; } else { g.strokeStyle=pal.light; g.lineWidth=w*.22; g.globalAlpha=alpha*.26; g.translate(-R*.012,-R*.018); } g.stroke(); if(pass===3) g.translate(R*.012,R*.018); } }
  // dorsal flame fins, scales, claws, tail wisps
  for(let i=9;i<upto-2;i+=6){ const [x0,y0]=P(i-1),[x1,y1]=P(i+1),[x,y]=P(i); let tx=x1-x0,ty=y1-y0; const tl=Math.hypot(tx,ty)||1; tx/=tl; ty/=tl; let nx=-ty,ny=tx; if(nx*(x-e.x)+ny*(y-e.y)<0){ nx=-nx; ny=-ny; } const w=width(i); const len=w*(.75+.35*Math.sin(i*1.7+age*4)); g.globalAlpha=alpha*.58; g.fillStyle=(i%18===3)?pal.violet:pal.accent; g.beginPath(); g.moveTo(x+nx*w*.3-tx*w*.5,y+ny*w*.3-ty*w*.5); g.quadraticCurveTo(x+nx*(w*.5+len*.5)-tx*w*.1+Math.sin(age*8+i)*R*.02,y+ny*(w*.5+len*.5)-ty*w*.1,x+nx*(w*.5+len)+tx*w*.55,y+ny*(w*.5+len)+ty*w*.55); g.quadraticCurveTo(x+nx*w*.45+tx*w*.45,y+ny*w*.45+ty*w*.45,x+nx*w*.3+tx*w*.5,y+ny*w*.3+ty*w*.5); g.closePath(); g.fill(); }
  for(let i=10;i<upto-5;i+=4){ const [x,y]=P(i),[x0,y0]=P(i-1),[x1,y1]=P(i+1); const ang=Math.atan2(y1-y0,x1-x0), w=width(i); g.save(); g.translate(x,y); g.rotate(ang); g.globalAlpha=alpha*.5; g.strokeStyle=(i%8===2)?pal.accent:pal.light; g.lineWidth=Math.max(1.1,R*.015); g.beginPath(); g.arc(0,0,w*.4,0.1,Math.PI-0.1); g.stroke(); g.restore(); }
  for(const ci of [Math.floor(n*.32),Math.floor(n*.62)]){ if(ci>=upto) continue; const [x,y]=P(ci),[x0,y0]=P(ci-1); let tx=x-x0,ty=y-y0; const tl=Math.hypot(tx,ty)||1; tx/=tl; ty/=tl; let nx=-ty,ny=tx; if(nx*(x-e.x)+ny*(y-e.y)<0){ nx=-nx; ny=-ny; } for(let k=0;k<3;k++){ const off=(k-1)*R*.085; g.strokeStyle=k===1?pal.light:pal.accent; g.globalAlpha=alpha*.9; g.lineWidth=R*.042; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+nx*R*.16+tx*(off+R*.15),y+ny*R*.16+ty*(off+R*.15),x+nx*R*.33+tx*off-Math.abs(off)*.3*ty,y+ny*R*.33+ty*off+Math.abs(off)*.3*tx); g.stroke(); g.beginPath(); g.moveTo(x+nx*R*.33+tx*off-Math.abs(off)*.3*ty,y+ny*R*.33+ty*off+Math.abs(off)*.3*tx); g.quadraticCurveTo(x+nx*R*.38+tx*(off+R*.10),y+ny*R*.38+ty*(off+R*.10),x+nx*R*.31+tx*(off+R*.16),y+ny*R*.31+ty*(off+R*.16)); g.stroke(); } }
  for(let k=0;k<5;k++){ const [x,y]=P(k*2); g.strokeStyle=k%2?pal.accent:pal.hot; g.globalAlpha=alpha*.6; g.lineWidth=R*.035; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x-R*.16,y+(k-2)*R*.08+Math.sin(age*6+k)*R*.04,x-R*.32,y+(k-2)*R*.14+Math.sin(age*5+k)*R*.07); g.stroke(); }
  const hp=P(n-1); drawDragonHead(g,hp[0]+R*.02,hp[1]+R*.03,R*.60,pal,alpha,age);
  g.restore();
}

function drawTiger(g,e,pal,R,alpha,age){ const pop=easeOut(clamp01((age-.02)/.3)), s=R*.78*pop; g.save(); g.translate(e.x,e.y); g.rotate(Math.sin(age*2.1)*.025); g.scale(s,s); g.globalAlpha=alpha; g.lineCap='round'; g.lineJoin='round';
  // radiating mane/aura strokes
  for(let i=0;i<16;i++){ const a=i/16*6.283+age*.5; const r0=.62+.06*Math.sin(age*6+i), r1=1.05+.25*Math.sin(i*2.1+age*4); g.strokeStyle=[pal.main,pal.violet,pal.hot,pal.accent][i%4]; g.globalAlpha=alpha*(.55+.2*Math.sin(i+age*5)); g.lineWidth=.14-.05*(i%3)*.3; g.beginPath(); g.moveTo(Math.cos(a)*r0,Math.sin(a)*r0); g.quadraticCurveTo(Math.cos(a+.25)*r0*1.28,Math.sin(a+.25)*r0*1.28,Math.cos(a-.05)*r1,Math.sin(a-.05)*r1); g.stroke(); }
  // ears
  for(const sx of [-1,1]){ g.fillStyle=pal.accent; g.strokeStyle=pal.deep; g.lineWidth=.055; g.beginPath(); g.ellipse(sx*.55,-.55,.24,.29,sx*.4,0,6.283); g.fill(); g.stroke(); g.fillStyle=pal.violet; g.beginPath(); g.ellipse(sx*.56,-.55,.12,.17,sx*.4,0,6.283); g.fill(); }
  const grad=g.createLinearGradient(0,-.86,0,.85); grad.addColorStop(0,pal.light); grad.addColorStop(.28,pal.accent); grad.addColorStop(.62,pal.main); grad.addColorStop(1,pal.deep);
  g.fillStyle=grad; g.strokeStyle=pal.deep; g.lineWidth=.06; g.beginPath(); g.moveTo(0,-.86); g.bezierCurveTo(.5,-.88,.74,-.55,.73,-.12); g.bezierCurveTo(.92,.02,.95,.38,.66,.56); g.bezierCurveTo(.45,.74,.2,.8,0,.82); g.bezierCurveTo(-.2,.8,-.45,.74,-.66,.56); g.bezierCurveTo(-.95,.38,-.92,.02,-.73,-.12); g.bezierCurveTo(-.74,-.55,-.5,-.88,0,-.86); g.closePath(); g.fill(); g.stroke();
  // forehead stripes (王)
  g.strokeStyle=pal.deep; g.globalAlpha=alpha*.88; g.lineCap='round'; for(const [y,w,lw] of [[-.64,.34,.085],[-.49,.44,.09],[-.33,.32,.075]]){ g.lineWidth=lw; g.beginPath(); g.moveTo(-w,y); g.quadraticCurveTo(0,y+.07,w,y); g.stroke(); } g.lineWidth=.07; g.beginPath(); g.moveTo(0,-.69); g.lineTo(0,-.27); g.stroke();
  // side stripes
  for(const sx of [-1,1]){ g.strokeStyle=pal.violet; g.lineWidth=.075; for(const [y,l] of [[-.12,.20], [.08,.25], [.28,.19]]){ g.beginPath(); g.moveTo(sx*.72,y); g.quadraticCurveTo(sx*(.72-l*.5),y+.05,sx*(.72-l),y+.13); g.stroke(); } }
  // eyes
  for(const sx of [-1,1]){ g.fillStyle='#f7fff6'; g.strokeStyle=pal.deep; g.lineWidth=.04; g.beginPath(); g.moveTo(sx*.13,-.31); g.quadraticCurveTo(sx*.32,-.43,sx*.52,-.24); g.quadraticCurveTo(sx*.34,-.15,sx*.16,-.21); g.closePath(); g.fill(); g.stroke(); g.fillStyle=pal.hot; g.beginPath(); g.ellipse(sx*.32,-.285,.055,.075,0,0,6.283); g.fill(); g.fillStyle='#190a12'; g.beginPath(); g.ellipse(sx*.32,-.285,.02,.07,0,0,6.283); g.fill(); g.strokeStyle=pal.light; g.lineWidth=.045; g.beginPath(); g.moveTo(sx*.1,-.38); g.quadraticCurveTo(sx*.33,-.51,sx*.55,-.31); g.stroke(); }
  // muzzle & nose
  g.fillStyle='rgba(255,248,225,.94)'; for(const sx of [-1,1]){ g.beginPath(); g.ellipse(sx*.17,.29,.24,.2,0,0,6.283); g.fill(); }
  g.fillStyle=pal.deep; g.beginPath(); g.moveTo(0,.11); g.quadraticCurveTo(.13,.22,.19,.28); g.quadraticCurveTo(0,.4,-.19,.28); g.quadraticCurveTo(-.13,.22,0,.11); g.closePath(); g.fill();
  // open mouth & fangs
  g.fillStyle='#33101d'; g.beginPath(); g.moveTo(-.26,.46); g.quadraticCurveTo(0,.54,.26,.46); g.quadraticCurveTo(.17,.67,0,.69); g.quadraticCurveTo(-.17,.67,-.26,.46); g.closePath(); g.fill(); g.fillStyle='#fff9e5'; for(const sx of [-1,1]){ g.beginPath(); g.moveTo(sx*.2,.5); g.lineTo(sx*.12,.48); g.lineTo(sx*.17,.62); g.closePath(); g.fill(); g.beginPath(); g.moveTo(sx*.07,.565); g.lineTo(sx*.01,.55); g.lineTo(sx*.04,.62); g.closePath(); g.fill(); }
  // whiskers
  g.strokeStyle=pal.light; g.globalAlpha=alpha*.92; g.lineWidth=.034; for(const sx of [-1,1]){ for(let k=0;k<3;k++){ g.beginPath(); g.moveTo(sx*.2,.3+k*.035); g.quadraticCurveTo(sx*(.55+k*.05),.21+k*.14+Math.sin(age*7+k+sx)*.025,sx*(.92+k*.05),.22+k*.15+Math.sin(age*6+k)*.035); g.stroke(); } }
  g.restore();
}

// Colored-ink sabre fan ("悲扇画秋风"): a folding fan of blade-shaped brush strokes painted with ink gradients.
function drawFan(g,e,age){
  const vw=innerWidth,vh=innerHeight; const k=Math.min(vw,vh)/1080; const R=k*335*e.scale; const open=easeOut(clamp01((age-.015)/.34)); const fade=1-clamp01((age-.72)/.62); if(fade<=0) return; const alpha=Math.min(1,age/.06)*fade; if(alpha<=.005) return;
  const pal=e.pal; const rnd=mulberry(e.seed+77); const N=e.fanN||13; const spread=1.36; const rot=(1-open)*-.16+.035*Math.sin(age*2.2); const cols=[pal.deep,pal.violet,pal.main,pal.accent,pal.light,pal.hot];
  g.save(); g.translate(e.x,e.y); g.globalAlpha=alpha;
  // hub glow
  g.save(); g.globalCompositeOperation='lighter'; const hg=g.createRadialGradient(0,0,0,0,0,R*.36); hg.addColorStop(0,'rgba(255,246,225,.55)'); hg.addColorStop(.35,pal.accent+'66'); hg.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=hg; g.beginPath(); g.arc(0,0,R*.36,0,6.283); g.fill(); g.restore();
  // fan ribs first (thin luminous skeleton)
  g.save(); g.strokeStyle=pal.accent; g.globalAlpha=alpha*.42; g.lineWidth=Math.max(1.2,k*2.2); for(let j=0;j<N;j++){ const a=-Math.PI/2+rot+((j/(N-1))-.5)*2*spread; const e2=easeOut(clamp01((open-j/N*.34)/.66)); if(e2<=0) continue; g.beginPath(); g.moveTo(0,0); g.lineTo(Math.cos(a)*R*.78*e2,Math.sin(a)*R*.78*e2); g.stroke(); } g.restore();
  // sabre-shaped ink blades, back to front
  for(let j=N-1;j>=0;j--){
    const u=j/(N-1); const pj=clamp01((open - u*.36)/.64); const e2=easeOut(pj); if(e2<=.01) continue;
    const a=-Math.PI/2+rot+(u-.5)*2*spread; const x0=R*.115*e2; const L=R*(.60+.27*((j%2)?1:.62)+rnd()*.04)*e2; const bend=-L*(.135+.035*Math.sin(j*1.7)); const belly=L*.062*(.82+rnd()*.25);
    const cA=cols[(j+Math.floor(e.seed))%3], cB=cols[2+(j%3)], cC=cols[3+(j%3)]; // deep→main→accent/light variations
    g.save(); g.rotate(a); g.globalAlpha=alpha*(.84+rnd()*.12); g.lineCap='round';
    // slender sabre handle + oval guard at the fan rib, then a curved leaf-shaped sabre blade
    g.strokeStyle=pal.accent; g.globalAlpha=alpha*.72; g.lineWidth=Math.max(1.4,L*.022); g.beginPath(); g.moveTo(x0*.18,0); g.lineTo(x0,0); g.stroke();
    g.fillStyle=pal.accent; g.globalAlpha=alpha*.92; g.beginPath(); g.ellipse(x0,0,Math.max(1.5,L*.017),Math.max(3.4,L*.052),0,0,6.283); g.fill();
    g.globalAlpha=alpha*(.86+rnd()*.1);
    const S=18; g.beginPath(); g.moveTo(x0,0);
    for(let i=1;i<=S;i++){ const f=i/S; const x=x0+L*f; const yc=bend*Math.pow(f,1.72); const th=(.012*L)*Math.pow(Math.sin(Math.PI*f),.5)*(1-f*.55); g.lineTo(x,yc+th); }
    for(let i=S;i>=1;i--){ const f=i/S; const x=x0+L*f; const yc=bend*Math.pow(f,1.72); const w=belly*Math.pow(Math.sin(Math.PI*f),.88)*(1-.18*f); g.lineTo(x,yc-w); }
    g.lineTo(x0,0); g.closePath();
    const gr=g.createLinearGradient(x0,0,x0+L,0); gr.addColorStop(0,pal.deep); gr.addColorStop(.22,cA); gr.addColorStop(.5,pal.deep); gr.addColorStop(.68,cB); gr.addColorStop(.88,cC); gr.addColorStop(1,pal.light); g.fillStyle=gr; g.fill();
    // ink spine, bright cutting edge and dry-brush hairs following the curve
    g.strokeStyle=pal.deep; g.globalAlpha=alpha*.62; g.lineWidth=Math.max(1.2,L*.013); g.beginPath(); for(let i=0;i<=S;i++){ const f=i/S; const x=x0+L*f,yc=bend*Math.pow(f,1.72); const th=(.012*L)*Math.pow(Math.sin(Math.PI*f),.5)*(1-f*.55); if(i===0) g.moveTo(x,yc+th); else g.lineTo(x,yc+th); } g.stroke();
    g.strokeStyle=pal.light; g.globalAlpha=alpha*.94; g.lineWidth=Math.max(1.2,L*.016); g.beginPath(); for(let i=0;i<=S;i++){ const f=i/S; const x=x0+L*f,yc=bend*Math.pow(f,1.72); const w=belly*Math.pow(Math.sin(Math.PI*f),.88)*(1-.18*f); if(i===0) g.moveTo(x,yc-w); else g.lineTo(x,yc-w); } g.stroke();
    for(let q=0;q<3;q++){ const off=(q-1)*belly*.32; g.strokeStyle=q===1?pal.light:pal.accent; g.globalAlpha=alpha*(.24+.1*q); g.lineWidth=Math.max(.8,L*.006); g.beginPath(); for(let i=0;i<=10;i++){ const f=.14+.8*i/10; const x=x0+L*f,yc=bend*Math.pow(f,1.72)+off*Math.sin(Math.PI*f); if(i===0) g.moveTo(x,yc); else g.lineTo(x,yc); } g.stroke(); }
    g.fillStyle=pal.deep; g.globalAlpha=alpha*.5; for(let q=0;q<2;q++){ g.beginPath(); g.ellipse(x0+L*(1.03+rnd()*.07),bend*(1+rnd()*.1)+(rnd()-.5)*belly*.6,2.2*k*e.scale+rnd()*2.2*k,1.2*k,(rnd()-.5)*.8,0,6.283); g.fill(); }
    g.restore();
  }
  // fan hub / pivot ornament
  g.save(); g.strokeStyle=pal.accent; g.globalAlpha=alpha*.8; g.lineWidth=k*3.2; g.beginPath(); g.arc(0,0,R*.16,Math.PI*1.04,Math.PI*1.96); g.stroke(); g.fillStyle=pal.accent; g.globalAlpha=alpha*.85; g.beginPath(); g.arc(0,0,R*.035,0,6.283); g.fill(); g.restore();
  g.restore();
}

export function createInkPainter(canvas){
  const cv=canvas, ctx=cv.getContext('2d'); let vw=innerWidth, vh=innerHeight, dpr=Math.min(devicePixelRatio||1,2); const fx=[]; let themeIdx=0; let active=false; cv.style.opacity='0';
  function resize(){ vw=innerWidth; vh=innerHeight; dpr=Math.min(devicePixelRatio||1,2); cv.width=Math.floor(vw*dpr); cv.height=Math.floor(vh*dpr); cv.style.width=vw+'px'; cv.style.height=vh+'px'; }
  resize();
  function add(sx,sy,opts={}){
    const pal=PALETTES[(opts.theme??themeIdx++)%PALETTES.length]; const seed=Math.floor(Math.random()*1e9); const rnd=mulberry(seed); const scale=opts.scale||1; const shape=opts.shape||null; const k=Math.min(vw,vh)/1080;
    // keep the spirit form comfortably on-screen
    let x=sx,y=sy; if(shape){ const R=Math.min(vw,vh)*.195*scale; x=Math.min(vw-R*.75,Math.max(R*.75,sx)); y=Math.min(vh-R*.55,Math.max(R*.72,sy)); if(x!==sx||y!==sy){ x=sx+(x-sx)*.55; y=sy+(y-sy)*.55; } x=Math.min(vw-R*.65,Math.max(R*.65,x)); y=Math.min(vh-R*.5,Math.max(R*.62,y)); }
    const cols=[pal.main,pal.accent,pal.hot,pal.violet,pal.light,'#ffffff'];
    const parts=[]; const n=opts.particles??120; for(let i=0;i<n;i++){ const a=rnd()*6.283, sp=(60+Math.pow(rnd(),.65)*560)*k*scale*(opts.power||1); parts.push({vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-80*k,delay:rnd()*.07,life:.55+rnd()*.82,r:(1+rnd()*3.9)*k*scale,c:cols[Math.floor(rnd()*cols.length)],streak:rnd()<.3,g:260+rnd()*180}); }
    const splats=[]; for(let i=0;i<24;i++){ const a=rnd()*6.283,d=(.35+rnd()*1.55),rx=(.02+rnd()*.075),ry=(.015+rnd()*.035); splats.push({a,d,rx,ry,rot:rnd()*6.283,c:cols[i%5],delay:rnd()*.06}); }
    fx.push({x,y,sx,sy,age:0,life:opts.life||1.48,seed,pal,shape,parts,splats,scale,dir:opts.dir??(-.5),char:opts.char||'斩',flip:Math.random()<.5,theme:pal.name,fanN:opts.fanN||13}); active=true; cv.style.opacity='1';
    if(fx.length>6) fx.shift();
  }
  function drawSplash(g,e){ const pal=e.pal, k=Math.min(vw,vh)/1080, R=k*74*Math.min(1.28,e.scale); const t=e.age; const grow=easeOut(t/.26); const fade=1-clamp01((t-.25)/(.6)); if(fade<=0) return; const rnd=mulberry(e.seed+5);
    const bc=[pal.deep,pal.main,pal.violet,pal.hot,pal.main,pal.accent];
    for(let i=0;i<6;i++){ const a=rnd()*6.283,d=R*(.12+rnd()*.78)*grow, rr=R*(.46+rnd()*.62)*grow; g.save(); g.translate(e.sx+Math.cos(a)*d*1.15,e.sy+Math.sin(a)*d*.7); g.rotate(rnd()*6.283); g.globalAlpha=fade*(.46-.052*i); g.fillStyle=bc[i]; blobPath(g,rr,rnd,2+i); g.fill(); g.restore(); }
    // dry-brush streaks shooting out from impact
    for(let i=0;i<14;i++){ const a=rnd()*6.283, len=R*(1.0+rnd()*1.8)*grow; g.save(); g.translate(e.sx,e.sy); g.rotate(a); g.globalAlpha=fade*(.22+rnd()*.3); g.fillStyle=bc[1+(i%4)]; g.beginPath(); g.moveTo(R*.15,-R*.025*(1+rnd())); g.quadraticCurveTo(len*.55,-R*(.10+rnd()*.12),len,R*(rnd()-.5)*.25); g.quadraticCurveTo(len*.5,R*(.02+rnd()*.08),R*.15,R*.025); g.closePath(); g.fill(); g.restore(); }
    g.save(); g.translate(e.sx,e.sy); g.globalAlpha=fade*.34; g.fillStyle=pal.deep; blobPath(g,R*.46*grow,rnd,3); g.fill(); g.globalCompositeOperation='lighter'; g.globalAlpha=fade*.36; g.fillStyle=pal.light; g.beginPath(); g.arc(0,0,R*.17*grow,0,6.283); g.fill(); g.restore();
    for(const s of e.splats){ const sd=clamp01((t-s.delay)/.4); if(sd<=0) continue; const grow2=easeOut(sd); g.save(); g.translate(e.sx+Math.cos(s.a)*R*s.d*grow2*2.2,e.sy+Math.sin(s.a)*R*s.d*grow2*1.5); g.rotate(s.rot+s.a); g.globalAlpha=fade*.8; g.fillStyle=(s.c===pal.light)?pal.accent:s.c; g.beginPath(); g.ellipse(0,0,R*s.rx*grow2,R*s.ry*grow2,0,0,6.283); g.fill(); g.restore(); }
  }
  function drawParticles(g,e){ const t=e.age; g.save(); g.globalCompositeOperation='lighter'; g.lineCap='round'; for(const p of e.parts){ const a=t-p.delay; if(a<0||a>p.life) continue; const q=a/p.life; const x=e.sx+p.vx*a, y=e.sy+p.vy*a+.5*p.g*a*a; const al=Math.pow(1-q,1.35)*.95; g.globalAlpha=al; g.fillStyle=p.c; g.strokeStyle=p.c; if(p.streak){ g.lineWidth=p.r*.95; g.beginPath(); g.moveTo(x,y); g.lineTo(x-p.vx*.035,y-(p.vy+p.g*a)*.035); g.stroke(); } else { g.beginPath(); g.arc(x,y,p.r*(1-q*.35),0,6.283); g.fill(); } } g.restore(); }
  function drawSeal(g,e){ const t=e.age; const sa=t<.14?0:easeOut((t-.14)/.16); if(sa<=0) return; const fade=1-clamp01((t-.98)/.3); const k=Math.min(vw,vh)/1080, s=58*k*e.scale; const cx=e.x+e.scale*(e.flip?-1:1)*k*170, cy=e.y-e.scale*k*125; g.save(); g.translate(Math.min(vw-s*.7,Math.max(s*.7,cx)),Math.min(vh-s*.7,Math.max(s*.7,cy))); g.rotate(e.flip?.07:-.07); const sc=(.72+.28*sa); g.scale(sc,sc); g.globalAlpha=sa*fade; g.fillStyle=e.pal.seal; rr(g,-s/2,-s/2,s,s,s*.13); g.fill(); g.strokeStyle='rgba(255,245,225,.9)'; g.lineWidth=Math.max(1.5,s*.05); rr(g,-s*.38,-s*.38,s*.76,s*.76,s*.07); g.stroke(); g.fillStyle='#fff3de'; g.textAlign='center'; g.textBaseline='middle'; g.font='700 '+(s*.6)+'px "STKaiti","KaiTi","Noto Serif SC",serif'; g.fillText(e.char,0,s*.035); g.restore(); }
  function rr(g,x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.lineTo(x+w-r,y); g.quadraticCurveTo(x+w,y,x+w,y+r); g.lineTo(x+w,y+h-r); g.quadraticCurveTo(x+w,y+h,x+w-r,y+h); g.lineTo(x+r,y+h); g.quadraticCurveTo(x,y+h,x,y+h-r); g.lineTo(x,y+r); g.quadraticCurveTo(x,y,x+r,y); g.closePath(); }
  function update(dt){ if(!fx.length){ if(active){ ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,vw,vh); active=false; cv.style.opacity='0'; } return; } active=true; cv.style.opacity='1'; ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,vw,vh);
    for(let i=fx.length-1;i>=0;i--){ const e=fx[i]; e.age+=dt; if(e.age>=e.life){ fx.splice(i,1); continue; }
      const t=e.age; drawSplash(ctx,e);
      if(e.shape){ const R=Math.min(vw,vh)*.195*e.scale; const k=Math.min(1,Math.max(0,t/.15)); const fade=1-clamp01((t-.76)/.42); const alpha=Math.min(1,k*1.4)*fade; if(alpha>.01){ if(e.shape==='fan') drawFan(ctx,e,t); else if(e.shape==='dragon') drawDragon(ctx,e,e.pal,R,alpha,t); else if(e.shape==='tiger') drawTiger(ctx,e,e.pal,R,alpha,t); } }
      drawParticles(ctx,e); drawSeal(ctx,e);
    } }
  function clear(){ fx.length=0; ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,vw,vh); active=false; cv.style.opacity='0'; }
  return {add,update,clear,resize,get count(){return fx.length;}};
}
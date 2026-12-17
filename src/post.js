import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const GodShader={
  uniforms:{ tDiffuse:{value:null}, uSun:{value:new THREE.Vector2(.55,.25)}, uStrength:{value:0}, uAspect:{value:1.777} },
  vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader:[
  'uniform sampler2D tDiffuse; uniform vec2 uSun; uniform float uStrength,uAspect; varying vec2 vUv;',
  'void main(){ vec2 delta=uSun-vUv; vec3 acc=vec3(0.0); float w=1.0, wsum=0.0; vec2 uv=vUv; vec2 stepv=delta/20.0;',
  '  for(int i=0;i<20;i++){ uv+=stepv; vec3 c=texture2D(tDiffuse,clamp(uv,0.001,0.999)).rgb; float lum=dot(c,vec3(.28,.52,.2)); float m=smoothstep(1.15,3.0,lum); acc+=c*m*w; wsum+=w; w*=.935; }',
  '  vec3 base=texture2D(tDiffuse,vUv).rgb; float d=length(delta*vec2(uAspect,1.0)); float fall=exp(-d*1.8); vec3 rays=acc/max(wsum,.001)*(.18+fall);',
  '  gl_FragColor=vec4(base+rays*uStrength*.48,1.0);',
  '}'].join('\n')
};
const GradeShader={
  uniforms:{ tDiffuse:{value:null}, uTime:{value:0}, uGrain:{value:.023}, uVig:{value:.32}, uSat:{value:1.10}, uCon:{value:1.058}, uCA:{value:.0010} },
  vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader:[
  'uniform sampler2D tDiffuse; uniform float uTime,uGrain,uVig,uSat,uCon,uCA; varying vec2 vUv;',
  'float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }',
  'void main(){',
  '  vec2 c=vUv-.5; float r2=dot(c,c);',
  '  vec2 off=c*uCA*r2*4.0;',
  '  vec3 col; col.r=texture2D(tDiffuse,vUv+off).r; col.g=texture2D(tDiffuse,vUv).g; col.b=texture2D(tDiffuse,vUv-off).b;',
  '  float l=dot(col,vec3(.2126,.7152,.0722));',
  '  col=mix(vec3(l),col,uSat); col=(col-.5)*uCon+.5;',
  '  // gentle split-tone: cool shadows, warm highlights',
  '  float sh=1.0-smoothstep(0.0,.5,l); float hi=smoothstep(.5,1.0,l);',
  '  col+=vec3(-.012,.0,.022)*sh + vec3(.025,.012,-.008)*hi;',
  '  // vignette',
  '  float v=1.0-smoothstep(.28,.92,length(c*vec2(1.0,1.05))); col*=mix(1.0,v,uVig);',
  '  // film grain (luma-weighted, very subtle)',
  '  float g=hash(vUv*vec2(1920.0,1080.0)+fract(uTime)*91.7)-.5; col+=g*uGrain*(.35+.65*(1.0-l));',
  '  gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);',
  '}'].join('\n')
};
export function createPost(renderer, scene, camera){
  const pr=renderer.getPixelRatio(); const w=window.innerWidth,h=window.innerHeight;
  const rt=new THREE.WebGLRenderTarget(Math.floor(w*pr),Math.floor(h*pr),{type:THREE.HalfFloatType,samples:4,depthBuffer:true});
  const composer=new EffectComposer(renderer,rt); composer.setPixelRatio(pr); composer.setSize(w,h);
  const renderPass=new RenderPass(scene,camera); composer.addPass(renderPass);
  const bloom=new UnrealBloomPass(new THREE.Vector2(w,h),.19,.46,2.55); composer.addPass(bloom);
  const god=new ShaderPass(GodShader); // disabled: the radial sun-shaft pass washed out the sky and reduced contrast
  const output=new OutputPass(); composer.addPass(output);
  const grade=new ShaderPass(GradeShader); composer.addPass(grade);
  return { composer, bloom, grade, god, renderPass, rt,
    setSize(w,h){ const p=renderer.getPixelRatio(); composer.setPixelRatio(p); composer.setSize(w,h); bloom.setSize(w,h); if(god) god.uniforms.uAspect.value=w/h; },
    render(dt){ grade.uniforms.uTime.value+=dt; composer.render(dt); } };
}
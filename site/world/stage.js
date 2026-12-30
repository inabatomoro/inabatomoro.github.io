// 撮影スタジオの空気: 環境光、主光・逆光、床の映り込み、ほこり、仕上げの画作り
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { U, COL, patch, rng } from './mat.js';

export function makeEnv(renderer) { // ソフトボックスだけを置いた暗い部屋を焼いて環境光にする
  const s = new THREE.Scene(); s.background = new THREE.Color(0x060907);
  const box = (w, h, x, y, z, i, c = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box(9, 6, -5, 9, 5, 9, 0xfff8ec); box(3, 10, 11, 4, -3, 5, 0xe6f2ea); box(3, 9, -12, 3, -5, 3.2, 0xdfeee4); box(16, 2, 0, 8, -12, 3.5); box(14, 14, 0, -9, 0, .10, 0x9db8a4);
  const p = new THREE.PMREMGenerator(renderer); const t = p.fromScene(s, .02, .1, 60).texture; p.dispose(); return t;
}

let SOFT = null;
function softTex() { // 布越しの光: 中央が明るく縁へ落ちる
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), d = g.createImageData(128, 128); for (let i = 0; i < 16384; i++) { const x = Math.abs((i % 128) / 63.5 - 1), y = Math.abs((i >> 7) / 63.5 - 1); const v = (1 - .62 * Math.pow(x, 2.2)) * (1 - .62 * Math.pow(y, 2.2)); const s = 255 * Math.pow(v, .62); d.data.set([s, s, s, 255], i * 4); } g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function softbox(w, h, i = 5, color = 0xfff9ef) {
  const g = new THREE.Group(); const lm = new THREE.MeshBasicMaterial({ map: SOFT || (SOFT = softTex()), color: new THREE.Color(color).multiplyScalar(i) });
  const f = new THREE.Mesh(new THREE.BoxGeometry(w + .5, h + .5, .5), patch(new THREE.MeshStandardMaterial({ color: 0x0c100d, roughness: .7 }))); f.position.z = -.3;
  const l = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lm); g.add(f, l); g.lm = lm; g.base = new THREE.Color(color); g.setI = (v) => lm.color.copy(g.base).multiplyScalar(v); return g;
}

export function makeDome() { // 奥の白ホリ。水平線だけわずかに明るい
  const m = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 24), new THREE.ShaderMaterial({ side: 1, depthWrite: false, fog: false, uniforms: { a: { value: COL.fog }, b: { value: COL.bg } }, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 d; uniform vec3 a,b; void main(){ float y=normalize(d).y; gl_FragColor=vec4(mix(a,b*.6,smoothstep(-.02,.42,y)),1.); }' })); m.frustumCulled = false; m.renderOrder = -1; return m;
}

export class Floor {
  constructor(renderer, cityTex, cityRect) {
    this.rt = new THREE.WebGLRenderTarget(720, 450, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, samples: 0 });
    this.cam = new THREE.PerspectiveCamera(); this.on = true; this.k = 1; this.y = 0; // y: 床の高さ（最初の広間だけ高い）
    this.u = { tRef: { value: this.rt.texture }, uTexM: { value: new THREE.Matrix4() }, uRef: { value: 1 }, tCity: { value: cityTex }, uCity: { value: new THREE.Vector4(...cityRect) } };
    this.mat = patch(new THREE.MeshStandardMaterial({ color: 0x222b24, roughness: .6, metalness: 0, envMapIntensity: .22 }), {
      key: 'floor', uniforms: this.u, dim: '.55', gain: '1.3', ring: '.55',
      fPars: 'uniform sampler2D tRef,tCity; uniform mat4 uTexM; uniform float uRef; uniform vec4 uCity;\nfloat h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}',
      fEnd: `{
        vec4 q=uTexM*vec4(vWp,1.); vec2 uv=q.xy/q.w; float n=vn(vWp.xz*.35)*.6+vn(vWp.xz*1.7)*.4;
        vec3 V=normalize(cameraPosition-vWp); float fr=.17+.74*pow(1.-clamp(V.y,0.,1.),2.7);
        float far=clamp(distance(cameraPosition,vWp)/60.,0.,1.); float b=.9+n*1.5+far*.5; vec3 r=vec3(0.);
        for(int i=0;i<5;i++){ float o=float(i)-1.2; r+=textureLod(tRef,uv+vec2((n-.5)*.004,o*.0065*(1.+n)),b+abs(o)*.55).rgb*(i==1?1.6:.85); } r/=5.;
        r=min(r,vec3(mix(.34,2.2,smoothstep(.62,1.,uRef))));
        outgoingLight=outgoingLight*(1.-fr*.6*uRef)+r*fr*uRef;
        vec2 cu=(vWp.xz-uCity.xy)/uCity.zw; if(uNight>.001&&cu.x>0.&&cu.x<1.&&cu.y>0.&&cu.y<1.){ vec3 ct=texture2D(tCity,vec2(cu.x,1.-cu.y)).rgb; outgoingLight+=ct*_lit*uNight*1.15; }
      }`,
    });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), this.mat); this.mesh.position.set(60, 0, -10); this.mesh.receiveShadow = true;
    this.plane = new THREE.Plane(); this.hide = [];
  }
  size(w, h) { this.rt.setSize(Math.max(64, Math.round(w)), Math.max(64, Math.round(h))); }
  render(renderer, scene, camera) {
    this.u.uRef.value = this.on ? this.k : 0; if (!this.on) return;
    const c = this.cam, p = camera.position; const fy = this.y; this.mesh.position.y = fy; c.position.set(p.x, 2 * fy - p.y, p.z); c.projectionMatrix.copy(camera.projectionMatrix); c.projectionMatrix.elements[8] *= -1; // 右寄せした画角は鏡の中で左右が入れ替わる
    // 床で鏡映した視点
    camera.updateMatrixWorld(); const e = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld); const d = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).add(e); d.y = 2 * fy - d.y;
    c.up.set(0, 1, 0).applyQuaternion(camera.quaternion); c.up.y *= -1; c.lookAt(d); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
    this.u.uTexM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    // 床より下を切る斜め近接面
    this.plane.set(new THREE.Vector3(0, 1, 0), .02 - fy).applyMatrix4(c.matrixWorldInverse); const P = c.projectionMatrix.elements, n = this.plane.normal, k = this.plane.constant;
    const qx = (Math.sign(n.x) + P[8]) / P[0], qy = (Math.sign(n.y) + P[9]) / P[5], qw = (1 + P[10]) / P[14]; const s = 2 / (n.x * qx + n.y * qy - n.z + k * qw);
    P[2] = n.x * s; P[6] = n.y * s; P[10] = n.z * s + 1 - .003; P[14] = k * s;
    this.mesh.visible = false; const v = this.hide.map((o) => o.visible); this.hide.forEach((o) => { o.visible = false; });
    const sh = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; const rt = renderer.getRenderTarget();
    renderer.setRenderTarget(this.rt); renderer.clear(); renderer.render(scene, c); renderer.setRenderTarget(rt);
    renderer.shadowMap.autoUpdate = sh; this.mesh.visible = true; this.hide.forEach((o, i) => { o.visible = v[i]; });
  }
}

export function makeDust() { // 光に浮くほこり。速く進むと線に伸びる
  const N = 520, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = N;
  const r = rng(3), a = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) a[i] = r(); g.setAttribute('aS', new THREE.InstancedBufferAttribute(a, 4));
  const u = { uVel: { value: new THREE.Vector3() }, uC: { value: new THREE.Vector3() }, uTime: U.uTime, uSp: { value: 0 }, uA: { value: 1 }, uGreen: U.uGreen };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aS; uniform vec3 uVel,uC; uniform float uTime,uSp; varying float vA,vG; varying vec2 vQ;
      void main(){ vec3 B=vec3(54.,30.,54.); vec3 p=aS.xyz*B+vec3(sin(uTime*.13+aS.w*40.),uTime*.12*(aS.w-.3),cos(uTime*.11+aS.w*31.))*1.2; p=mod(p-uC+B*.5,B)-B*.5+uC; if(p.y<.1)p.y=-50.;
      vec3 L=uVel*(.9+aS.w); float len=length(L); vec3 q=p+L*(position.y-.5); vec4 mv=viewMatrix*vec4(q,1.); vec3 dv=(viewMatrix*vec4(L,0.)).xyz; vec2 dir=len>.05?normalize(dv.xy+vec2(1e-4)):vec2(0.,1.); float w=.012+.02*aS.w; w*=1.+uSp*.5; mv.xy+=vec2(-dir.y,dir.x)*position.x*w*2.; if(len<.05) mv.y+=(position.y-.5)*w*2.;
      float d=-mv.z; vA=smoothstep(1.5,6.,d)*smoothstep(30.,14.,d)*(.16+.6*uSp)*(.4+aS.w); vG=step(.72,aS.w); vQ=vec2(position.x*2.,position.y*2.-1.); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `varying float vA,vG; varying vec2 vQ; uniform float uA,uSp; uniform vec3 uGreen; void main(){ float a=max(0.,1.-abs(vQ.x))*max(0.,1.-vQ.y*vQ.y); gl_FragColor=vec4(mix(vec3(.9,.95,.88),uGreen,vG*uSp),1.)*a*vA*uA; }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.u = u; o.renderOrder = 5; return o;
}

export class Post {
  constructor(renderer, scene, camera, samples = 4) {
    this.r = renderer; const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples });
    this.c = new EffectComposer(renderer, rt); this.c.addPass(new RenderPass(scene, camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .16, .5, 1.05); this.c.addPass(this.bloom);
    this.f = new ShaderPass(new THREE.ShaderMaterial({
      uniforms: { tDiffuse: { value: null }, uSp: { value: 0 }, uCtr: { value: new THREE.Vector2(.5, .5) }, uSh: { value: new THREE.Vector3() }, uCv: { value: new THREE.Vector3(0, 0, 1) }, uMid: { value: 0 }, uMidY: { value: .46 }, uSoft: { value: .38 }, uT: { value: 0 }, uExp: { value: 1.12 }, uBg: { value: new THREE.Color('#080c0a') }, uAsp: { value: 1.6 } },
      vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `varying vec2 v; uniform sampler2D tDiffuse; uniform float uSp,uT,uExp,uAsp; uniform vec2 uCtr; uniform vec3 uSh,uCv; uniform float uMid,uMidY,uSoft; uniform vec3 uBg;
      vec3 neutral(vec3 c){ const float S=.8-.04,D=.15; c*=uExp; float x=min(c.r,min(c.g,c.b)); float o=x<.08?x-6.25*x*x:.04; c-=o; float p=max(c.r,max(c.g,c.b)); if(p<S)return c; float d=1.-S; float np=1.-d*d/(p+d-S); c*=np/p; float g=1.-1./(D*(p-np)+1.); return mix(c,vec3(np),g); }
      float hs(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      void main(){ vec3 c; float n=hs(gl_FragCoord.xy+fract(uT)*61.);
        if(uSp>.02){ vec2 d=(uCtr-v); float k=uSp*.11*smoothstep(.08,.75,length(d*vec2(uAsp,1.))); c=vec3(0.); for(int i=0;i<9;i++){ c+=texture2D(tDiffuse,v+d*k*((float(i)+n)/9.)).rgb; } c/=9.; } else c=texture2D(tDiffuse,v).rgb;
        c=neutral(c); c=mix(c,c*c*(3.-2.*c),.1);
        vec2 q=(v-.5)*vec2(1.,.92); c*=1.-dot(q,q)*.42;
        float l=1.-smoothstep(uSh.z-.02,uSh.z+.2,v.x), r=smoothstep(.38,.73,v.x); vec2 mq=(v-vec2(.5,uMidY))/vec2(.60,.47); float cv=uCv.x*smoothstep(uCv.y-uSoft,uCv.y-.02,v.y)*(1.-smoothstep(uCv.z+.02,uCv.z+uSoft,v.y)); float s=max(max(l*max(uSh.x,cv),r*uSh.y),uMid*.93*(1.-smoothstep(.55,1.12,length(mq)))); c=mix(c,mix(uBg*.55,vec3(.0032,.0105,.0062),l)+c*.03,s);
        c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c)); c+=(n-.5)*.014; gl_FragColor=vec4(c,1.); }`,
    })); this.c.addPass(this.f); this.u = this.f.uniforms;
  }
  size(w, h, dpr) { this.c.setPixelRatio(dpr); this.c.setSize(w, h); this.u.uAsp.value = w / h; }
}

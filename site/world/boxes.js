// 面取り寸法が一定の箱を大量に描くインスタンス群。
// 1個ごとに「出発位置→据え付け位置」を持ち、uB(0→1) で飛んできて噛み合う。機体が近づくと押しのけられる。
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { patch, PUSH, COL } from './mat.js';

const base = new RoundedBoxGeometry(1, 1, 1, 1, 0.1);
const V_PARS = /* glsl */`${PUSH}
attribute vec3 aP0,aP1,aS,aAx; attribute vec4 aT,aC,aUV,aM;
uniform float uB,uR,uPR,uSpin,uBoom;
varying vec4 vC; varying vec2 vFuv; varying float vFr,vFl; varying vec3 vLp,vLn; varying vec2 vLr;
void inst(vec3 p,vec3 n,out vec3 T,out mat3 R){
  // aT: 遅延, 所要, 押しのけ量, 乱数   aM: z回転, 回転量, 弧, 自転
  float kk=(uB*(1.+aT.y*1.6)-aT.x)/aT.y; float k=clamp(kk,0.,1.); float e=mix(1.-pow(1.-k,3.),k*k*k,uBoom);
  float r=min(uR,min(aS.x,min(aS.y,aS.z))*.49);
  vec3 o=sign(p)*(aS*.5-r)+n*r;
  R=rotA(vec3(0.,0.,1.),aM.x);
  if(k<1.) R=rotA(aAx,aM.y*(1.-e))*R;
  if(aM.w!=0.) R=rotA(aAx,aM.w*uTime+aT.w*6.28)*R;
  vec3 c=mix(aP0,aP1,e); c.y+=sin(k*3.1416)*aM.z;
  if(aT.z>0.){
    vec3 wp=(modelMatrix*vec4(c,1.)).xyz; vec4 q=pushOut(wp,uPR,aT.z);
    c+=transpose(mat3(modelMatrix))*q.xyz; R=rotA(aAx,q.w*(1.1+aT.w)*step(.02,q.w))*R;
  }
  float s=smoothstep(0.,.18,k);
  T=c+R*o*s; vLp=o+aS*.5; vLn=n; vLr=vec2(aT.w,aS.y);
  vFl=smoothstep(.97,1.,kk)*(1.-smoothstep(1.,1.28,kk));
}`;

// 街の建物: 屋根は暗く、壁の窓だけが波のあとに順に灯る
const CITY = /* glsl */`if(vC.a<.01&&vLr.y>1.3){ float side=1.-step(.5,vLn.y); diffuseColor.rgb*=mix(.55,1.,side); vec2 q=vec2(abs(vLn.x)>.5?vLp.z:vLp.x,vLp.y)/vec2(.66,.72); vec2 ce=floor(q),f=fract(q); float r=hh(vec3(ce,vLr.x*97.+floor(vLn.x*2.+vLn.z*5.)*7.)); float w=step(.2,f.x)*step(f.x,.8)*step(.24,f.y)*step(f.y,.78)*step(.42,r)*side; float on=smoothstep(0.,1.,(uWave-_wd-6.-r*46.)/6.); totalEmissiveRadiance+=mix(vec3(1.,.74,.38),r>.9?vec3(.55,1.,.45):vec3(1.,.93,.78),step(.72,r))*w*on*uNight*(.5+1.5*fract(r*17.)); }`;
export function boxes(items, { bevel = 0.05, map = null, mapE = 0, mapD = .16, pushR = 4.2, rough = 0.55, metal = 0, env = 1, flash = 0.5, lampOnly = false, shadow = true, boom = 0 } = {}) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', base.attributes.position); g.setAttribute('normal', base.attributes.normal); g.setAttribute('uv', base.attributes.uv);
  const n = items.length; g.instanceCount = n;
  const A = (k, d) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * d), d); g.setAttribute(k, a); return a.array; };
  const p0 = A('aP0', 3), p1 = A('aP1', 3), S = A('aS', 3), ax = A('aAx', 3), T = A('aT', 4), C = A('aC', 4), uv = A('aUV', 4), M = A('aM', 4);
  items.forEach((it, i) => {
    const p = it.p, q = it.p0 || p;
    p1.set(p, i * 3); p0.set(q, i * 3); S.set(it.s, i * 3);
    const a = it.ax || [Math.sin(i * 12.9), Math.sin(i * 78.2 + 1), Math.sin(i * 37.7 + 2)]; const l = Math.hypot(...a) || 1;
    ax.set(a.map((v) => v / l), i * 3);
    T.set([it.delay || 0, it.dur || 0.2, it.push || 0, it.rnd ?? ((Math.sin(i * 91.7) * 43758.5) % 1 + 1) % 1], i * 4);
    const c = it.c || COL.white; C.set([c.r, c.g, c.b, it.e || 0], i * 4);
    uv.set(it.uv || [0, 0, 0, 0], i * 4);
    M.set([it.rz || 0, it.turn ?? 3, it.arc || 0, it.spin || 0], i * 4);
  });
  const u = { uB: { value: 1 }, uR: { value: bevel }, uPR: { value: pushR }, uSpin: { value: 0 }, uBoom: { value: boom }, uMap: { value: map }, uMapE: { value: mapE }, uMapD: { value: mapD }, uFlash: { value: flash }, uGlow: { value: 1 }, uClay: { value: 0 } };
  const m = patch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: rough, metalness: metal, envMapIntensity: env }), {
    key: 'boxes' + (map ? 'M' : '') + (lampOnly ? 'L' : ''), uniforms: u,
    vPars: V_PARS, vPre: 'vec3 iT; mat3 iR; inst(position,normal,iT,iR); vC=aC; vFr=step(.99,normal.z)*step(.0001,aUV.z); vFuv=aUV.xy+(vLp.xy/aS.xy)*aUV.zw;',
    vNormal: 'objectNormal=iR*objectNormal;', vBegin: 'transformed=iT;',
    fPars: 'varying vec4 vC; varying vec2 vFuv; varying float vFr,vFl; varying vec3 vLp,vLn; varying vec2 vLr; uniform float uMapE,uMapD,uFlash,uGlow,uClay; float hh(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); } uniform sampler2D uMap;',
    fColor: `diffuseColor.rgb*=mix(vC.rgb,vec3(.60,.63,.58),uClay); ${map ? 'vec3 mc=vec3(0.); if(vFr>.5){ mc=texture2D(uMap,vFuv).rgb; diffuseColor.rgb=mc*uMapD; }' : ''}`,
    fEmis: `${lampOnly ? CITY : ''} totalEmissiveRadiance+=vC.rgb*vC.a*uGlow${lampOnly ? '*_lit*uNight' : ''}+uGreen*vFl*uFlash; ${map ? 'if(vFr>.5) totalEmissiveRadiance+=mc*uMapE*uGlow;' : ''}`,
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.castShadow = shadow; mesh.receiveShadow = true;
  if (shadow) {
    const d = new THREE.MeshDepthMaterial();
    d.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u, { uShip: SH.uShip, uCam: SH.uCam, uTime: SH.uTime });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + V_PARS)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 iT; mat3 iR; inst(position,normal,iT,iR); transformed=iT;');
    };
    d.customProgramCacheKey = () => 'boxesD';
    mesh.customDepthMaterial = d;
  }
  mesh.u = u; return mesh;
}
import { U as SH } from './mat.js';

// 長方形の壁を cols×rows のタイルに割る（据え付けると1枚の面に見える）
export function wallItems(W, H, cols, rows, depth, opt = {}) {
  const out = [], w = W / cols, h = H / rows;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const p = [-W / 2 + (i + 0.5) * w + (opt.x || 0), -H / 2 + (j + 0.5) * h + (opt.y || 0), opt.z || 0];
    out.push({ p, s: [w, h, depth], c: opt.c, push: opt.push, uv: opt.uv === false ? null : [i / cols, j / rows, 1 / cols, 1 / rows], ...(opt.each ? opt.each(p, i, j) : {}) });
  }
  return out;
}

// 悩み → 解決: 奥から何百枚もの書類が吹き込んで嵐になる → 機体が突入すると棚に収まる
import * as THREE from 'three';
import { boxes } from './boxes.js';
import { paperTex, label, DOCS } from './tex.js';
import { patch, PUSH, U, clamp, smooth, lin, rng } from './mat.js';
import { POS } from './rig.js';
import { T, STORM } from './time.js';
import { softbox } from './stage.js';
const C = (h) => new THREE.Color(h);

export function create({ scene }) {
  const A = POS.aisle, g = new THREE.Group(); scene.add(g); const r = rng(33);
  const COLS = 24, ROWS = 5, DEEP = 6, pw = 1.72, ph = 2.43, dx = (A.x1 - A.x0) / COLS, dy = 2.84, wall = 6.1, y0 = 2.0;
  const N = COLS * ROWS * 2 * DEEP; // 1440枚
  const pl = new THREE.PlaneGeometry(pw, ph, 5, 7), geo = new THREE.InstancedBufferGeometry(); geo.index = pl.index; for (const k of ['position', 'normal', 'uv']) geo.setAttribute(k, pl.attributes[k]); geo.instanceCount = N;
  const F = (n, d) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * d), d); geo.setAttribute(n, a); return a.array; }; const slot = F('aSlot', 4), sw = F('aSw', 4), ax = F('aAx', 4);
  let n = 0;
  for (let s = 0; s < 2; s++) for (let i = 0; i < COLS; i++) for (let j = 0; j < ROWS; j++) for (let k = 0; k < DEEP; k++, n++) {
    const kind = Math.floor(i / 3) % 8; slot.set([A.x0 + (i + .5) * dx + (k % 3 - 1) * .035, y0 + j * dy + (k % 2) * .03, A.z + (s ? 1 : -1) * (wall + k * .11), s ? 1 : 0], n * 4);
    sw.set([r() * 6.283, 2.7 + Math.pow(r(), .75) * 9.8, r(), r()], n * 4); const a = r() * 6.28, b = Math.acos(2 * r() - 1); ax.set([Math.sin(b) * Math.cos(a), Math.sin(b) * Math.sin(a), Math.cos(b), kind], n * 4);
  }
  const u = { uFront: { value: -999 }, uLo: { value: -118 }, uCome: { value: 1 }, uAx: { value: new THREE.Vector4(A.x0, A.x1 + 3, A.y, A.z) }, tP: { value: paperTex() } };
  const V = /* glsl */`${PUSH} attribute vec4 aSlot,aSw,aAx; uniform float uFront,uLo,uCome; uniform vec4 uAx; varying vec2 vPu; varying float vScan;
  void inst(vec3 p,vec3 nn,vec2 uv0,out vec3 T,out vec3 NN){
    float s=clamp((uFront-aSlot.x-(aSw.w-.5)*7.)/11.,0.,1.); float e=s*s*(3.-2.*s);
    // 嵐: 軸のまわりを回りながら奥へ吸い込まれる
    float lo=clamp(uFront-8.,uLo,uAx.y-16.); float f=fract(aSw.z+uTime*(.010+aSw.w*.016)); float x=mix(lo,uAx.y,pow(f,1.35));
    float a=aSw.x+uTime*(.42+1.25/(1.+aSw.y*.22))+x*.07; float R=aSw.y*(1.+.14*sin(uTime*.6+aSw.w*20.));
    vec3 st=vec3(x,uAx.z+sin(a)*R*.76+sin(uTime*.8+aSw.w*30.)*.5,uAx.w+cos(a)*R); st.y=max(st.y,.5+aSw.w*.8); float sc=smoothstep(0.,.05,f)*smoothstep(1.,.93,f);
    vec4 q=pushOut(st,3.4,3.0); st+=q.xyz*(1.-e);
    // 吹き込み: 奥の1点から、順に手前へ押し寄せる
    float kb=clamp((uCome*1.5-aSw.w*.5)/1.,0.,1.), eb=1.-pow(1.-kb,3.); st=mix(vec3(uAx.y+30.,uAx.z+(st.y-uAx.z)*.12,uAx.w+(st.z-uAx.w)*.12),st,eb); st.y+=sin(eb*3.1416)*(aSw.z-.3)*7.; sc*=smoothstep(0.,.1,kb);
    vec3 c=mix(st,aSlot.xyz,e); float un=sin(e*3.1416); c.yz+=vec2(cos(a),-sin(a))*un*2.4; c.x+=un*1.6;
    float bend=(1.-e)*(.34+.3*aSw.w); float ph=sin(p.y*1.35+uTime*3.2*(.6+aSw.w)+aSw.x*5.); vec3 o=p; o.z+=(ph*.24+p.x*p.x*.22)*bend; vec3 nb=normalize(vec3(-p.x*.44*bend,-cos(p.y*1.35+uTime*3.2*(.6+aSw.w)+aSw.x*5.)*.33*bend,1.));
    mat3 Rs=rotA(aAx.xyz,uTime*(.7+aSw.w*1.5)+aSw.w*20.); float yw=aSlot.w>.5?3.14159:0.; mat3 Rf=mat3(cos(yw),0.,-sin(yw),0.,1.,0.,sin(yw),0.,cos(yw));
    vec3 o1=Rs*o,o2=Rf*p,n1=normalize(Rs*nb+vec3(1e-4)),n2=Rf*vec3(0.,0.,1.); vec3 off=mix(o1,o2,e); NN=normalize(mix(n1,n2,e)+vec3(0.,1e-4,0.));
    T=c+off*sc; float kk=aAx.w; vPu=(vec2(mod(kk,4.),1.-floor(kk/4.))+uv0)*vec2(.25,.5); vScan=smoothstep(.0,.18,s)*(1.-smoothstep(.3,.95,s));
  }`;
  const mat = patch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .82, side: 2, envMapIntensity: .8 }), { key: 'paper', gain: '.85', uniforms: u, vPars: V, vPre: 'vec3 iT,iN; inst(position,normal,uv,iT,iN);', vNormal: 'objectNormal=iN;', vBegin: 'transformed=iT;', fPars: 'varying vec2 vPu; varying float vScan; uniform sampler2D tP;', fColor: 'vec3 pc=texture2D(tP,vPu).rgb; diffuseColor.rgb=(gl_FrontFacing?pc:vec3(.72,.73,.67))*.82;', fEmis: 'totalEmissiveRadiance+=uGreen*vScan*.16*(gl_FrontFacing?pc:vec3(1.))+diffuseColor.rgb*.05;' });
  const paper = new THREE.Mesh(geo, mat); paper.frustumCulled = false; paper.castShadow = paper.receiveShadow = true; g.add(paper);
  const dm = new THREE.MeshDepthMaterial({ side: 2 }); dm.onBeforeCompile = (s) => { Object.assign(s.uniforms, u, { uShip: U.uShip, uCam: U.uCam, uTime: U.uTime }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + V).replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 iT,iN; inst(position,vec3(0.,0.,1.),vec2(0.),iT,iN); transformed=iT;'); }; dm.customProgramCacheKey = () => 'paperD'; paper.customDepthMaterial = dm;
  // 棚（収まる場所）。分類の札は通路を歩く人に向ける
  const it = [], c1 = C('#6a776c'), c2 = C('#465148'), H = ROWS * dy + .5, G = COLS / 3; const fly = (p) => [p[0] + 14, p[1] - 3, p[2] + (p[2] > A.z ? 12 : -12)];
  for (const s of [-1, 1]) { const zc = A.z + s * (wall + .55);
    for (let j = 0; j <= ROWS; j++) for (let i = 0; i < G; i++) { const p = [A.x0 + (i + .5) * dx * 3, y0 - ph / 2 - .2 + j * dy, zc]; it.push({ p, s: [dx * 3 - .02, .14, 1.7], c: c1, p0: fly(p), d: p[0], arc: 2 }); }
    for (let i = 0; i <= COLS; i++) { const p = [A.x0 + i * dx, H / 2 + .1, zc]; it.push({ p, s: [i % 3 ? .08 : .26, H, 1.7], c: i % 3 ? c1 : c2, p0: fly(p), d: p[0], arc: 2 }); }
    for (let i = 0; i < G; i++) { const p = [A.x0 + (i + .5) * dx * 3, y0 - ph / 2 - .2 + ROWS * dy + .5, zc - s * .3]; it.push({ p, s: [dx * 3 - .3, .9, .9], c: c2, p0: fly(p), d: p[0], arc: 2 }); const q = [A.x0 + i * dx * 3 + .1, 14.1, A.z + s * (wall - 1.9)]; it.push({ p: q, s: [.24, 1.7, 3.9], c: C('#1a211c'), p0: fly(q), d: p[0], arc: 2 }, { p: [q[0] - .06, q[1] - .92, q[2]], s: [.2, .12, 3.9], c: C('#8fe57c'), e: 1.1, p0: fly(q), d: p[0] + 5, arc: 2 }); }
    for (let i = 0; i < COLS; i++) { const p = [A.x0 + (i + .5) * dx, .22, zc]; it.push({ p, s: [dx - .03, .42, 2], c: c2, p0: fly(p), d: p[0], arc: 1 }); }
  }
  it.forEach((o) => { o.delay = clamp((o.d - A.x0) / (A.x1 - A.x0 + 8)) * .78; o.dur = .15; o.turn = 1.2; }); const rack = boxes(it, { bevel: .03, rough: .45, env: .85, flash: .35 }); g.add(rack);
  const signs = []; for (const s of [-1, 1]) for (let i = 0; i < G; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 1.5), new THREE.MeshBasicMaterial({ map: label(DOCS[i], { size: 148, w: 560, h: 226, color: '#f3f6f0' }), transparent: true, depthWrite: false })); m.position.set(A.x0 + i * dx * 3 - .06, 14.1, A.z + s * (wall - 1.9)); m.rotation.y = -Math.PI / 2; m.userData.x = m.position.x; g.add(m); signs.push(m); }
  const sb = softbox(40, 4, 1.4); sb.position.set(-68, 25, A.z); sb.rotation.x = Math.PI / 2; g.add(sb);
  const F0 = A.x0 - 8, F1 = A.x1 + 20;
  return {
    group: g, extra: [], vis: (t) => (t > STORM[0] && t < 3.4) || t > T.city,
    update(t, dt, time, st) {
      const far = t > T.city, f = far ? 999 : t < 2.0 ? -999 : F0 + (F1 - F0) * lin(2.0, 2.44, t); u.uFront.value = f; u.uCome.value = far ? 1 : lin(...STORM, t); u.uLo.value = -118 + 6 * smooth(.2, 1, t);
      rack.visible = far || t > 1.98; rack.u.uB.value = far ? 1 : clamp((f + 6 - A.x0) / (A.x1 - A.x0 + 8)); signs.forEach((m) => { m.material.opacity = smooth(2, 9, f - m.userData.x); m.visible = m.material.opacity > .01; });
      sb.visible = !far && t > 2; sb.setI(1.4 * smooth(2.05, 2.4, t));
    },
  };
}

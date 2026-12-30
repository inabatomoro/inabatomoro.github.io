// 床を走る緑の線。棚の通路から、それぞれの仕事場へ。見本市の台どうしはつながず、出口から実績・ゲート・受付・広場まで続く
import * as THREE from 'three';
import { U, smooth } from './mat.js';
import { POS, shipAt, hallAt } from './rig.js';
import { T, ROW, SET, GATE_T, D } from './time.js';
const NG = 8, S = { uOn: { value: new Float32Array(NG) }, uFog: { value: .01 }, uTime: U.uTime, uGreen: U.uGreen, uFlow: { value: 1 }, uMax: { value: 1.15 } };
let M = null; const mat = () => (M ||= new THREE.ShaderMaterial({ uniforms: S, transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4,
  vertexShader: `attribute vec3 aN; attribute vec3 aL; uniform float uOn[${NG}]; uniform float uMax; varying float vS,vX,vO,vD; void main(){ vec4 w=modelMatrix*vec4(position,1.); float d=distance(cameraPosition,w.xyz); float hw=aL.z*clamp(d*.0062,.26,uMax); w.xyz+=mat3(modelMatrix)*aN*hw; vS=aL.x; vX=mod(float(gl_VertexID),2.)*2.-1.; vO=uOn[int(aL.y+.5)]; vD=d; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform float uTime,uFog,uFlow; uniform vec3 uGreen; varying float vS,vX,vO,vD; void main(){ float e=1.-abs(vX), core=smoothstep(.45,.75,e), halo=e*e; float f=fract(vS*.021-uTime*.34), p=smoothstep(.0,.9,f)*smoothstep(1.,.965,f); p=pow(p,5.)*uFlow; vec3 c=uGreen*(core*(.08+vO*.5)+halo*vO*.07)+vec3(.7,1.,.6)*(core*.95+halo*.22)*p*vO; gl_FragColor=vec4(c*exp(-pow(vD*uFog,2.)),1.); }` }));
// 角を丸めた帯。pts: [x,z]、grp: 点灯のまとまり、s0: 流れのつながり
export function ribbon(pts, y, grp, { r = 6, s0 = 0, w = 1 } = {}) {
  const P = pts.map((p) => new THREE.Vector2(...p)), q = [P[0]]; for (let i = 1; i < P.length - 1; i++) { const a = P[i - 1], b = P[i], c = P[i + 1], k = Math.min(r, a.distanceTo(b) / 2, b.distanceTo(c) / 2), u = b.clone().lerp(a, k / a.distanceTo(b)), v = b.clone().lerp(c, k / b.distanceTo(c)); for (let j = 0; j <= 10; j++) { const t = j / 10; q.push(u.clone().multiplyScalar((1 - t) ** 2).addScaledVector(b, 2 * t * (1 - t)).addScaledVector(v, t * t)); } } q.push(P[P.length - 1]);
  const pos = [], nn = [], ll = [], ix = []; let s = s0; q.forEach((p, i) => { if (i) s += p.distanceTo(q[i - 1]); const d = q[Math.min(i + 1, q.length - 1)].clone().sub(q[Math.max(i - 1, 0)]).normalize(); for (const k of [-1, 1]) { pos.push(p.x, y, p.y); nn.push(-d.y * k, 0, d.x * k); ll.push(s, grp, w); } if (i) { const n = i * 2; ix.push(n - 2, n - 1, n, n - 1, n + 1, n); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aN', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('aL', new THREE.Float32BufferAttribute(ll, 3)); g.setIndex(ix); const o = new THREE.Mesh(g, mat()); o.frustumCulled = false; o.renderOrder = 2; o.end = s; return o;
}
const B = POS.base, N0 = -12, MX = 43, OUT = B[0] + 45, Z = [POS.dev[2], POS.site[2], POS.film[2]], h0 = hallAt(0, -16), h1 = hallAt(3, 14);
const spoke = (z) => (z === B[2] ? [[N0, z], [MX, z]] : [[N0, B[2]], [-3, B[2]], [-3, z], [MX, z]]), last = () => { const p = shipAt(T.company[0] - .1).pos; return [[h1[0], h1[1]], [36, -36], ...GATE_T.map((t) => { const p = shipAt(t).pos; return [p.x, p.z]; }), [p.x, p.z], [POS.btn[0] - 15, POS.btn[2] + 13], [POS.btn[0] - 2, POS.btn[2] + 9]]; }, toHall = [[OUT, B[2] + 7], [150, B[2] + 7], [150, h0[1]], [h1[0], h1[1]]];
export const routes = () => [[[-134, -92], [N0, -92]], ...Z.map(spoke), [[MX, B[2]], [MX, B[2] + 13], [OUT, B[2] + 13], [OUT, B[2] + 7]], toHall, last()]; // 街の明かりも同じ道に沿わせる
export function create({ scene }) {
  const g = new THREE.Group(); scene.add(g); const add = (p, k, o) => { const m = ribbon(p, .05, k, o); g.add(m); return m; };
  const a0 = add([[-134, -92], [N0, -92]], 0), e = Z.map((z, i) => add(spoke(z), i + 1, { s0: a0.end, r: 8 })), h = add(toHall, 6, { s0: 60, r: 14 }); add(last(), 7, { r: 7 });
  return {
    group: g, extra: [], vis: (t) => t > .28, S,
    update(t, dt, time, st, cam) {
      const far = t > T.city; S.uFog.value = scene.fog.density * (far ? .45 : .85); S.uMax.value = far ? 1.7 : 1.15; const o = S.uOn.value, nk = far ? .7 + .9 * st.lit(new THREE.Vector3(...POS.site)) : 0, r = (i) => smooth(ROW[i] - .02, ROW[i] + .03, t), map = !far && t > 2.8 && t < 4.16, cur = t < D[1] - .32 ? 1 : t < D[2] - .32 ? 2 : t < 12.2 ? 3 : 0;
      o[0] = far ? nk : Math.max(smooth(2.1, 2.5, t), 1.5 * smooth(.3, .37, t) * (1 - smooth(.62, .9, t))); for (let i = 1; i < 4; i++) o[i] = far ? nk : cur === i || !cur ? 1 : t > SET[i - 1][1] ? .7 : .3; o[4] = r(3); o[5] = r(4); /* 4と5は見取り図の1本の道 */ o[6] = far ? nk : smooth(16.6, 16.85, t) * (1 + .5 * (1 - smooth(17.05, 17.3, t))); o[7] = far ? nk : smooth(17.8, 18.1, t);
      for (const m of [...e, h]) m.visible = !map;
    },
  };
}

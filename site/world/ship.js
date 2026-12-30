// 主人公: 厚みのあるマウスカーソル。外側は白い縁、内側が緑に光る。後ろに光の尾を引く
import * as THREE from 'three';
import { U, clamp, lerp, patch, std } from './mat.js';

function cursorShape(grow = 0, R = .07) { // 一般的な矢印カーソルの輪郭を、先端が+Yを向くように回して角を丸める
  const P = [[0, 0], [0, -16.2], [3.75, -12.7], [6.3, -18.6], [8.8, -17.5], [6.3, -11.75], [11.4, -11.5]];
  const th = -22.4 * Math.PI / 180, c = Math.cos(th), s = Math.sin(th); let q = P.map(([x, y]) => new THREE.Vector2(x * c - y * s, x * s + y * c));
  if (grow) { // 外側へ等幅に広げる
    const n = q.length; q = q.map((p, i) => { const a = q[(i + n - 1) % n], b = q[(i + 1) % n]; const d0 = p.clone().sub(a).normalize(), d1 = b.clone().sub(p).normalize(); const n0 = new THREE.Vector2(-d0.y, d0.x).negate(), n1 = new THREE.Vector2(-d1.y, d1.x).negate(); const m = n0.clone().add(n1).normalize(); return p.clone().add(m.multiplyScalar(Math.min(grow * 2.1, grow / Math.max(.3, m.dot(n1))))); });
  }
  const cy = -8.6, k = 1 / 9.3; q.forEach((p) => { p.y -= cy; p.multiplyScalar(k); });
  const sh = new THREE.Shape(), n = q.length;
  q.forEach((p, i) => { const a = q[(i + n - 1) % n], b = q[(i + 1) % n]; const r = Math.min(R, p.distanceTo(a) * .4, p.distanceTo(b) * .4); const s0 = p.clone().lerp(a, r / p.distanceTo(a)), s1 = p.clone().lerp(b, r / p.distanceTo(b)); i ? sh.lineTo(s0.x, s0.y) : sh.moveTo(s0.x, s0.y); sh.quadraticCurveTo(p.x, p.y, s1.x, s1.y); });
  sh.closePath(); return sh;
}
const extrude = (sh, d, b) => { const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b * .8, bevelSegments: 4, curveSegments: 5, bevelOffset: -b * .8 }); g.translate(0, 0, -d / 2); g.computeVertexNormals(); return g; };

// 白いカーソル＝お客様の会社の人。機体と同じ形で、色だけが違う
let CG = null; export function whiteCursor() {
  CG ||= [extrude(cursorShape(1.55, .16), .2, .075), extrude(cursorShape(.1, .13), .44, .085), std({ color: 0x202822, roughness: .4 }), std({ color: 0xf4f6f0, roughness: .35, emissive: 0xf4f6f0, emissiveIntensity: .28 })];
  const o = new THREE.Group(), a = new THREE.Mesh(CG[0], CG[2]), b = new THREE.Mesh(CG[1], CG[3]); a.castShadow = true; o.add(a, b); return o;
}
export const TIP = new THREE.Vector3(0, .92, 0); // 先端の位置（大きさ1のとき）

const N = 56;
export class Ship {
  constructor(scene, glowTex) {
    this.g = new THREE.Group(); this.body = new THREE.Group(); this.g.add(this.body);
    const shell = new THREE.Mesh(extrude(cursorShape(1.55, .16), .2, .075), patch(new THREE.MeshPhysicalMaterial({ color: 0xb9c0b6, roughness: .3, clearcoat: .8, clearcoatRoughness: .2, envMapIntensity: 1.1 }), { dim: '1.', gain: '1.', self: true, key: 'sh' }));
    this.core = new THREE.Mesh(extrude(cursorShape(.1, .13), .44, .085), patch(new THREE.MeshPhysicalMaterial({ color: 0x67ad5b, emissive: 0x5fb351, emissiveIntensity: .4, roughness: .3, clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: 1.5 }), { dim: '1.', gain: '1.', self: true, key: 'core', vPars: 'varying vec3 vL;', vBegin: 'vL=position;', fPars: 'varying vec3 vL;', fEmis: 'totalEmissiveRadiance*=mix(.25,1.7,smoothstep(-1.,1.05,vL.y));' }));
    shell.castShadow = true; this.body.add(shell, this.core); scene.add(this.g);
    this.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0x5fbf52, transparent: true, opacity: .0, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(this.glow);
    // 尾: 通った跡の帯
    const g = new THREE.BufferGeometry(); this.pos = new Float32Array(N * 2 * 3); this.al = new Float32Array(N * 2 * 2); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('a', new THREE.BufferAttribute(this.al, 2));
    const ix = []; for (let i = 0; i < N - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix);
    this.trail = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending, uniforms: { uI: { value: 1 } },
      vertexShader: 'attribute vec2 a; varying vec2 v; void main(){ v=a; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec2 v; uniform float uI; void main(){ float c=clamp(1.-abs(v.y),0.,1.); float k=v.x*v.x*uI; vec3 col=mix(vec3(.16,.62,.12),vec3(.86,1.,.78),pow(c,5.)*v.x); gl_FragColor=vec4(col*k*(pow(c,1.6)*.75+pow(c,9.)*1.8),1.); }' }));
    this.trail.frustumCulled = false; this.trail.renderOrder = 4; scene.add(this.trail);
    this.hist = []; this.m = new THREE.Vector2(); this.v = new THREE.Vector3(); this.pp = new THREE.Vector3(); this.off = new THREE.Vector3(); this.q = new THREE.Quaternion(); this.first = true; this.squash = 0;
  }
  // base: 道から決まる位置, fwd: 進む向き, cam: 視点の基底, mouse: 操縦
  update(dt, time, base, fwd, cb, mouse, speed, o) {
    const k = 1 - Math.exp(-dt * 5.5), steer = o.steer ?? 1; const mx = lerp(this.m.x, mouse.x, k), my = lerp(this.m.y, mouse.y, k); const dvx = (mx - this.m.x) / Math.max(dt, .004), dvy = (my - this.m.y) / Math.max(dt, .004); this.m.set(mx, my);
    this.bx = lerp(this.bx || 0, clamp(dvx * .28, -1, 1), 1 - Math.exp(-dt * 7)); this.by = lerp(this.by || 0, clamp(dvy * .24, -.7, .7), 1 - Math.exp(-dt * 7));
    const h = o.dist * .3; const bob = Math.sin(time * 1.25) * .11 * o.scale * (1 - speed * .7), sway = Math.sin(time * .83 + 1) * .06 * o.scale;
    const p = this.g.position.copy(base).addScaledVector(cb.r, mx * h * .42 * steer + sway).addScaledVector(cb.u, my * h * .32 * steer + bob); p.y = Math.max(p.y, .9 * o.scale * .6);
    // 向き: 先端=進行方向、面=カメラ側へ起こす
    const face = clamp((o.beta - .95) / .55); const f = fwd.clone().lerp(cb.f, face).normalize(); const up = new THREE.Vector3(0, 1, 0).lerp(cb.u, face); up.addScaledVector(f, -up.dot(f)).normalize();
    const y = f.clone().multiplyScalar(Math.cos(o.beta)).addScaledVector(up, Math.sin(o.beta)); const z = up.clone().multiplyScalar(Math.cos(o.beta)).addScaledVector(f, -Math.sin(o.beta)); const x = new THREE.Vector3().crossVectors(y, z).normalize(); z.crossVectors(x, y).normalize();
    const M = new THREE.Matrix4().makeBasis(x, y, z); const q = new THREE.Quaternion().setFromRotationMatrix(M);
    // カーブでの傾き（進行方向の横変化）
    this.pf = this.pf || f.clone(); const turn = clamp(new THREE.Vector3().crossVectors(this.pf, f).y / Math.max(dt, .004) * .5, -.9, .9); this.pf.copy(f); this.bank = lerp(this.bank || 0, turn, 1 - Math.exp(-dt * 4));
    q.premultiply(new THREE.Quaternion().setFromAxisAngle(f, (this.bank * -1 + this.bx * .9) * (1 - face * .7))); q.premultiply(new THREE.Quaternion().setFromAxisAngle(cb.r, this.by * .5));
    q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), o.roll + Math.sin(time * .7) * .03)); if (face > 0) q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.sin(time * .6) * .16 * face + .22 * face + this.bx * .5 * face));
    if (this.first) { this.g.quaternion.copy(q); this.first = false; this.hist.length = 0; } else this.g.quaternion.slerp(q, 1 - Math.exp(-dt * 10));
    const st = speed * .55; this.body.scale.set(o.scale * (1 - st * .16), o.scale * (1 + st), o.scale * (1 - (this.squash || 0) * .3));
    this.core.material.emissiveIntensity = .4 + speed * .7 + (o.boost || 0);
    U.uShipL.value = (.5 + speed * .9) * (o.lightK ?? 1);
    this.glow.position.copy(p).addScaledVector(cb.f, .4); this.glow.scale.setScalar(o.scale * 5); this.glow.material.opacity = .05 + speed * .16;
    // 尾
    const tail = new THREE.Vector3(.0, -.72, 0).multiplyScalar(o.scale).applyQuaternion(this.g.quaternion).add(p);
    const H = this.hist; if (H.length && H[0].p.distanceTo(tail) > 26 * o.scale) H.length = 0; H.unshift({ p: tail, t: time }); while (H.length > 2 && time - H[H.length - 1].t > .5) H.pop(); if (H.length > 400) H.length = 400;
    const life = .5, up2 = new THREE.Vector3(), tan = new THREE.Vector3(); let j = 0; const W = .3 * o.scale;
    for (let i = 0; i < N; i++) {
      const age = life * i / (N - 1); while (j < H.length - 2 && time - H[j + 1].t < age) j++; const a = H[j], b = H[Math.min(j + 1, H.length - 1)]; const span = Math.max(1e-4, a.t - b.t); const kk = clamp((time - age - b.t) / span); const P = b.p.clone().lerp(a.p, kk);
      tan.subVectors(a.p, b.p); if (tan.lengthSq() < 1e-7) tan.copy(cb.u); tan.normalize(); up2.crossVectors(tan, cb.f).normalize(); const w = W * (1 - i / N * .75);
      P.addScaledVector(up2, w).toArray(this.pos, i * 6); P.addScaledVector(up2, -2 * w).toArray(this.pos, i * 6 + 3); const v = 1 - i / (N - 1); this.al.set([v, 1, v, -1], i * 4);
    }
    this.trail.geometry.attributes.position.needsUpdate = true; this.trail.geometry.attributes.a.needsUpdate = true; this.trail.material.uniforms.uI.value = clamp(speed * 1.8 + .12) * 1.1;
    U.uShip.value.copy(p);
  }
}

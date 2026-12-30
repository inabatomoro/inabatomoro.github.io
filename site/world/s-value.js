// 大切にしていること: ひとつのカーソルが最初から最後まで走る / 部品を寄せて継ぎ目を消す / 言葉で頼んで見出しを直す
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { boxes } from './boxes.js';
import { glyphs, label } from './tex.js';
import { std, phy, clamp, lerp, smooth, lin, outCubic } from './mat.js';
import { POS } from './rig.js';
import { VAL } from './time.js';
import { softbox } from './stage.js';
const C = (h) => new THREE.Color(h), X = [-16, 0, 16], ASK = '見出しを大きく', JOIN = [VAL[1] - .02, VAL[1] + .11], TY = [VAL[2] - .06, VAL[2] + .05], PR = VAL[2] + .075;
export function create({ scene }) {
  const g = new THREE.Group(); g.position.set(...POS.value); scene.add(g); const A = X.map((x) => { const o = new THREE.Group(); o.position.x = x; g.add(o); return o; });
  const text = (s, w, h, c, size = 128) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: label(s, { size, w: Math.round(w / h * 180), h: 180, color: c }), transparent: true, depthWrite: false }));
  // 1 同じ担当が、相談から公開後まで
  const P = [-6.4, 0, 6.4], lamp = []; A[0].add(boxes([{ p: [0, .3, 0], s: [19.6, .6, 7], c: C('#2c352e') }, { p: [0, .62, 0], s: [19, .1, 6.4], c: C('#465148') }, { p: [0, 3.2, 0], s: [16.4, .16, .3], c: C('#39443b') }], { bevel: .1, env: .85 })); const rail = new THREE.Mesh(new THREE.BoxGeometry(1, .14, .34), std({ color: 0x9be68b, emissive: 0x8fe07d, emissiveIntensity: 1.1 })); A[0].add(rail);
  P.forEach((x, i) => { A[0].add(boxes([{ p: [x, 1.9, 0], s: [1, 2.6, 1], c: C('#59655b') }, { p: [x, 1.6, 2.4], s: [4.9, 1.9, .5], c: C('#39443b') }], { bevel: .1, env: .85 })); const t = text(['相談', '制作', '公開後'][i], 4.2, 1.5, '#f0f4ed', 136); t.position.set(x, 1.6, 2.68); A[0].add(t); const m = std({ color: 0x2b342d, emissive: 0x9cf088, emissiveIntensity: 0, roughness: .3 }), k = new THREE.Mesh(new THREE.TorusGeometry(1.05, .17, 14, 48), m); k.position.set(x, 3.2, 0); A[0].add(k); lamp.push(m); });
  // 2 部品の継ぎ目を消す
  const it = [], N = [5, 4, 2], S = [2, 1.8, 1.6]; for (let i = 0; i < N[0]; i++) for (let j = 0; j < N[1]; j++) for (let k = 0; k < N[2]; k++) { const p = [(i - 2) * S[0], 5.6 + (j - 1.5) * S[1], (k - .5) * S[2]], q = [p[0] * 1.42, 5.6 + (p[1] - 5.6) * 1.36, p[2] * 1.9]; it.push({ p, s: S, c: C(['#c9d0c7', '#aeb9ad', '#d9ded6', '#8fbf83'][(i * 3 + j * 5 + k) % 4]), p0: q, delay: (i * 7 + j * 3 + k * 5) % 11 / 11 * .6, dur: .3, turn: 0 }); } const bl = boxes(it, { bevel: .16, rough: .4, env: 1, flash: 0 }); A[1].add(bl);
  const wm = phy({ color: 0x86c477, roughness: .42, clearcoat: .35, clearcoatRoughness: .3, envMapIntensity: 1, transparent: true, opacity: 0 }), whole = new THREE.Mesh(new RoundedBoxGeometry(10.04, 7.24, 3.24, 7, .5), wm); whole.position.y = 5.6; A[1].add(whole); A[1].add(boxes([{ p: [0, .35, 0], s: [13.6, .7, 6.4], c: C('#2c352e') }, { p: [0, 1.15, 0], s: [5, 1, 2.6], c: C('#59655b') }], { bevel: .12, env: .85 }));
  // 3 言葉で頼んで直す
  const W = 14.6, H = 2.9, IP = new THREE.Group(); IP.position.set(0, 11.2, .6); A[2].add(IP); IP.add(boxes([{ p: [0, 0, 0], s: [W + .5, H + .5, .9], c: C('#35403a') }, { p: [0, 0, .4], s: [W, H, .4], c: C('#dfe4db'), e: .08 }], { bevel: .3, env: .8 })); const gm = glyphs([ASK]), CS = 1.5, chars = [...ASK].map((c, i) => { const q = new THREE.PlaneGeometry(CS, CS), uv = q.attributes.uv; for (let k = 0; k < 4; k++) uv.setX(k, (i + uv.getX(k)) / ASK.length); const m = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ map: gm, transparent: true, depthWrite: false })); m.position.set(-W / 2 + 1.2 + i * CS, 0, .68); IP.add(m); return m; }), bt = new THREE.Mesh(new RoundedBoxGeometry(2, 2, .7, 4, .26), phy({ color: 0x7cc46b, roughness: .34, clearcoat: .8, emissive: 0x58b047, emissiveIntensity: .25 })); IP.add(bt); const ar = text('↑', 1.5, 1.5, '#0d1a0c', 160); ar.position.z = .37; bt.add(ar);
  const pgs = [{ p: [0, 4.6, -.3], s: [12.6, 8.2, .5], c: C('#232b25') }, { p: [0, 4.6, 0], s: [12, 7.6, .2], c: C('#e9ece5') }, { p: [0, .3, 0], s: [8, .6, 4], c: C('#39443b') }]; for (let i = 0; i < 3; i++) pgs.push({ p: [-3.8 + i * 3.8, 2.4, .2], s: [3.4, 2.4, .24], c: C(['#6f9468', '#a4b3a4', '#4f6a56'][i]) }); pgs.push({ p: [0, 7.9, .16], s: [12, .7, .2], c: C('#f7f8f4') }, { p: [-4.9, 7.9, .3], s: [1.4, .3, .1], c: C('#5f9a55') }); A[2].add(boxes(pgs, { bevel: .06, env: .8 })); const hm = std({ color: 0x24382a, roughness: .5 }), hd = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, .3), hm); m.castShadow = true; A[2].add(m); return m; });
  const sb = softbox(44, 4, 1.2); sb.position.set(POS.value[0], 24, POS.value[2] + 3); sb.rotation.x = Math.PI / 2; scene.add(sb); const v = new THREE.Vector3(); let rx = -8, pr = 0;
  return {
    group: g, extra: [sb], vis: (t) => t > 18.2 && t < 19.4,
    update(t, dt, time) {
      const up = smooth(18.24, 18.42, t) * (1 - smooth(19.2, 19.36, t)); g.position.y = lerp(-20, 0, up); sb.setI(1.1 * up);
      // 済んだ項目の物は、文字の裏に回る前に床へ沈める
      A[0].position.y = -20 * smooth(18.68, 18.76, t); A[1].position.y = -20 * smooth(18.88, 18.96, t); A[0].visible = A[0].position.y > -19.9; A[1].visible = A[1].position.y > -19.9;
      const k = (time * .2) % 1; rx = lerp(-8.3, 8.3, smooth(.04, .82, k)); this.fade = smooth(.9, 1, k) + 1 - smooth(0, .06, k); rail.scale.x = Math.max(.01, rx + 8.3); rail.position.set((-8.3 + rx) / 2, 3.34, 0); lamp.forEach((m, i) => { m.emissiveIntensity = 1.7 * smooth(P[i] - .8, P[i] + .4, rx); });
      const j = lin(...JOIN, t), w = smooth(.86, 1, j); bl.u.uB.value = j; bl.u.uR.value = lerp(.16, .012, smooth(.5, .95, j)); wm.opacity = w; whole.visible = w > .01; bl.visible = w < .995; A[1].rotation.y = -.42 + Math.sin(time * .4) * .12;
      const n = Math.floor(lin(...TY, t) * ASK.length + .001); chars.forEach((m, i) => { m.visible = i < n; }); const p = smooth(PR - .012, PR, t) * (1 - smooth(PR + .02, PR + .05, t)), b = outCubic(lin(PR + .005, PR + .06, t)); pr = lerp(pr, p, 1 - Math.exp(-dt * 20)); bt.position.set(W / 2 - 1.6, 0, .9 - pr * .35); hd.forEach((m, i) => { const w = lerp([4.2, 3.4][i], [9.6, 7.4][i], b), h = lerp(.36, .96, b); m.scale.set(w, h, 1); m.position.set(-5.4 + w / 2, lerp([6.6, 6.05][i], [6.45, 5.05][i], b), .3); }); A[2].rotation.y = -.16;
    },
    hold(t, o) { const a = smooth(18.4, 18.52, t) * (1 - smooth(18.66, 18.74, t)), b = smooth(18.7, 18.78, t) * (1 - smooth(18.9, 18.96, t)), c = smooth(18.94, 19.02, t) * (1 - smooth(PR + .03, PR + .12, t)); o.near = .5;
      if (a > 0 && a >= b) { o.tip.copy(A[0].localToWorld(v.set(rx, 3.5 - A[0].position.y, .9))); o.scale = 1.6; return a; } if (b > 0 && b >= c) { const j = lin(...JOIN, t); o.tip.copy(A[1].localToWorld(v.set(lerp(6.6, 4.4, j), lerp(4.6, 3.8, j) - A[1].position.y, 2.4))); o.scale = 1.5; return b; } if (c > 0) { o.tip.copy(A[2].localToWorld(v.set(W / 2 - 1.4, 10.8, 1.6 + 1.6 * (1 - smooth(PR - .03, PR, t))))); o.scale = 1.4; return c; } return 0; },
  };
}

// 中央の扉（5つとも同じ型）: 部品が集まって1枚の板になり、問いが載る。機体が押すと板が割れて退き、奥の場所に答えが出る
import * as THREE from 'three';
import { boxes, wallItems } from './boxes.js';
import { smooth, lin, clamp, rng } from './mat.js';
import { D, DC } from './time.js';
import { V } from './view.js';
const C = (h) => new THREE.Color(h), Z = 20;
export function create({ scene }) {
  const g = new THREE.Group(); scene.add(g); const r = rng(91), W = 18.4, H = 7.9, cols = ['#39463c', '#334036', '#3f4c42'];
  const far = (p) => { const a = Math.atan2(p[1] * 1.7, p[0]) + (r() - .5) * .8, R = 9 + r() * 20; return { p0: [p[0] + Math.cos(a) * R, p[1] + Math.sin(a) * R * .62, r() > .45 ? 2 + r() * 13 : -4 - r() * 16], delay: clamp(.6 - Math.hypot(p[0] * .5, p[1]) * .075 + r() * .12, .02, .8), dur: .32 + r() * .16, turn: 3 + r() * 6 }; };
  const it = wallItems(W, H, 14, 6, .55, { uv: false, each: (p, i, j) => ({ c: C(cols[(i * 5 + j * 3) % 3]), e: .12, ...far(p) }) });
  for (let i = 0; i < 14; i++) { const x = -W / 2 + (i + .5) * W / 14; for (const s of [-1, 1]) it.push({ p: [x, s * (H / 2 + .08), .1], s: [W / 14, .06, .5], c: C('#8fe07d'), e: .6, ...far([x, s * H / 2]) }); }
  const m = boxes(it, { bevel: .05, rough: .62, env: .55, flash: 0, boom: 1, shadow: false }); m.receiveShadow = false; g.add(m);
  const at = (t) => { for (let i = 0; i < 5; i++) if (t > D[i] - .2 && t < D[i] + DC + .2) { m.u.uGlow.value = i === 2 ? 2.4 : 1; n = i; return t - D[i]; } return null; }, tip = new THREE.Vector3(); let press = 0, n = 0;
  return {
    group: g, extra: [], vis: (t) => at(t) != null,
    update(t, dt, time, st, cam) {
      const u = at(t), h = Math.tan(cam.fov * Math.PI / 360) * Z, k = Math.min(1.56 * h * Math.min(cam.aspect, 1.78), 3 * h) / W; m.u.uB.value = u < DC ? lin(-.19, -.04, u) : .5 * (1 - lin(DC, DC + .1, u));
      press = smooth(DC - .012, DC, u) * (1 - smooth(DC, DC + .03, u)); g.quaternion.copy(cam.quaternion); g.position.set(0, -.08 * h, -Z - press * .7).applyQuaternion(cam.quaternion).add(cam.position); g.rotateX(-.035 - press * .05); g.rotateY(-.05 + Math.sin(time * .5) * .012); g.scale.setScalar(k);
      if (V.p) { const { px, ox, oy } = V.cam, s = Z / px; g.position.set(-ox * s, -(V.door.cy - V.H / 2 - oy) * s, -Z - press * .7).applyQuaternion(cam.quaternion).add(cam.position); g.scale.set((V.W > 600 ? V.W * .76 : V.W - 20) * s / W, (V.door.h[n] || 210) * s / H, .7 * V.W * s / W); } // 縦長: 問いの文字に合わせた大きさで、画面の上寄りに置く
    },
    hold(t, o) { const u = at(t); if (u == null) return 0; const k = smooth(DC - .085, DC - .02, u) * (1 - smooth(DC + .012, DC + .07, u)); if (k <= 0) return 0; g.updateMatrixWorld(); o.tip.copy(g.localToWorld(tip.set(1.1, -2.5, .5 + 1.9 * (1 - smooth(DC - .03, DC - .002, u))))); o.scale = 1.3; o.near = .3; return k; },
  };
}

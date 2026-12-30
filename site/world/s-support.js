// 場面: 内製化支援。はじめは緑の機体が画面の仕事の札を動かし、やがて白いカーソル（社内の人たち）が集まって自分たちで動かす。機体は一歩下がって見守る
import * as THREE from 'three';
import { boxes } from './boxes.js';
import { boardTex } from './tex.js';
import { std, lerp, smooth, lin, clamp } from './mat.js';
import { POS } from './rig.js';
import { T } from './time.js';
import { whiteCursor } from './ship.js';
const C = (h) => new THREE.Color(h), HAND = [8.36, 8.44];
export function create({ scene }) {
  const g = new THREE.Group(); g.position.set(...POS.turn); scene.add(g);
  const t1 = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 8.4, .7, 96), std({ color: 0x3a443c, roughness: .4, metalness: .2 })); t1.position.y = .35; const t2 = new THREE.Mesh(new THREE.CylinderGeometry(6.9, 7, .5, 96), std({ color: 0x8b958a, roughness: .42 })); t2.position.y = .95; [t1, t2].forEach((m) => { m.castShadow = m.receiveShadow = true; g.add(m); });
  const edge = new THREE.Mesh(new THREE.TorusGeometry(8.35, .07, 8, 128).rotateX(Math.PI / 2), std({ color: 0x8fe07d, emissive: 0x8fe07d, emissiveIntensity: .7 })); edge.position.y = .5; g.add(edge);
  const top = new THREE.Group(); top.position.y = 1.2; g.add(top); const W = 14, H = 8.03, Y = H / 2 + 1.15;
  top.add(boxes([{ p: [0, Y, -.14], s: [W + .6, H + .6, .5], c: C('#2b342d') }, { p: [0, .55, -.3], s: [1.6, 1.3, .5], c: C('#59655b') }, { p: [0, .12, 0], s: [6, .24, 3], c: C('#59655b') }], { bevel: .1, env: .9 }));
  const map = boardTex(), scr = new THREE.Mesh(new THREE.PlaneGeometry(W, H), std({ color: 0x4a554c, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .62, roughness: .4 })); scr.position.set(0, Y, .13); top.add(scr);
  // 仕事の札: 左から右へ、人が動かすと1列ずつ進む
  const X = [-4.57, 0, 4.57], RY = [1.25, -.55, -2.35], cw = 3.8, ch = 1.45, bc = [0x4f8a45, 0xb98136, 0x3f7398], cards = RY.map((y, i) => { const o = new THREE.Group(); top.add(o); const b = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, .22), std({ color: 0xbfc4bb, roughness: .6, emissive: 0xf7f8f4, emissiveIntensity: .16 })); b.castShadow = true; o.add(b); const k = new THREE.Mesh(new THREE.BoxGeometry(.7, .7, .1), std({ color: bc[i], roughness: .5 })); k.position.set(-1.3, 0, .14); o.add(k); [[1.9, .2, .22], [1.4, .14, -.2]].forEach(([w, h, yy], j) => { const l = new THREE.Mesh(new THREE.BoxGeometry(w, h, .06), std({ color: j ? 0x9aa69b : 0x2c382f })); l.position.set(-.6 + w / 2, yy, .13); o.add(l); }); return { o, y: Y + y - .35 }; });
  const men = [0, 1, 2].map(() => { const m = whiteCursor(); m.scale.setScalar(1.35); top.add(m); return m; });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(7.4, .3, 12, 128).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff8ec).multiplyScalar(3.4) })); ring.position.y = 15.4; g.add(ring); const rg = new THREE.Mesh(new THREE.TorusGeometry(7.4, .52, 8, 128).rotateX(Math.PI / 2), std({ color: 0x0f1411, roughness: .7 })); rg.position.y = 15.7; g.add(rg);
  const ph = [0, 0, 0], v = new THREE.Vector3(), P = new THREE.Vector3(), tip = (m, x, y, z) => m.position.set(x + .44, y - 1.16, z); // 先端が札に触れる位置
  const at = (c, i) => { const s = c * 3; let x, z = .2, k = 0; if (s < 2) { const q = s % 1, a = Math.floor(s); k = smooth(.18, .3, q) * (1 - smooth(.74, .84, q)); x = lerp(X[a], X[a + 1], smooth(.3, .74, q)); z = .24 + k * .75; } else { x = X[2]; k = 0; } return { x, y: cards[i].y, z, k, out: smooth(2.35, 2.6, s), inn: smooth(2.72, 2.95, s) }; };
  return {
    group: g, extra: [], vis: (t) => (t > 7.88 && t < 9.12) || t > T.city,
    update(t, dt, time, st) {
      const far = t > T.city, h = far ? 1 : smooth(...HAND, t); scr.material.emissiveIntensity = far ? .1 + .7 * st.lit(g.position) : .62; top.rotation.y = far ? -.35 : -2.35 + Math.sin(time * .22) * .1; ring.material.color.set(0xfff8ec).multiplyScalar(far ? 1 : 1.7 * smooth(7.95, 8.15, t));
      cards.forEach((c, i) => { const act = i === 1 ? 1 : h; ph[i] = (ph[i] + dt * .085 * act) % 1; if (i !== 1 && h < .02) ph[i] = i ? .36 : .02; const a = at(ph[i], i); this['a' + i] = a; let x = a.x, sc = 1; if (a.out > 0) { sc = a.inn > 0 ? a.inn : 1 - a.out; if (a.inn > 0) x = X[0]; } c.o.position.set(x, a.y, a.z); c.o.scale.setScalar(Math.max(.001, sc)); c.o.rotation.set(-a.k * .12, a.k * .1, a.k * -.04);
        const m = men[i], arr = far ? 1 : smooth(HAND[0] - .05 + i * .012, HAND[1] - .03 + i * .012, t); m.visible = arr > .003; P.set([-13, 14, 11][i], [2, 6, -3][i], 11); tip(m, x + 1.2, a.y - .2, a.z + .75); v.copy(m.position); m.position.lerpVectors(P, v, arr); m.rotation.set(-.1, -.25, .36); });
    },
    hold(t, o) { // 引き継ぐまでは真ん中の札を動かし、そのあと下がって見守る
      const k = smooth(8.14, 8.24, t) * (1 - smooth(HAND[0] - .02, HAND[1], t)); if (k <= 0 || !this.a1) return 0; const a = this.a1; v.set((a.inn > 0 ? X[0] : a.x) + 1.2, a.y - .2, a.z + .9); top.localToWorld(v); o.tip.copy(v); o.scale = 1.35; o.near = .3; return k; },
  };
}

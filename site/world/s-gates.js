// 場面J: 5つのゲート。くぐるたびに点灯する（ご相談の流れの5段階）
import * as THREE from 'three';
import { std, lerp } from './mat.js';
import { label } from './tex.js';
import { shipAt, dirAt } from './rig.js';
import { T as TM, GATE_T } from './time.js';
function rrect(P, w, h, r) { const x = -w / 2, y = -h / 2; P.moveTo(x + r, y); P.lineTo(x + w - r, y); P.quadraticCurveTo(x + w, y, x + w, y + r); P.lineTo(x + w, y + h - r); P.quadraticCurveTo(x + w, y + h, x + w - r, y + h); P.lineTo(x + r, y + h); P.quadraticCurveTo(x, y + h, x, y + h - r); P.lineTo(x, y + r); P.quadraticCurveTo(x, y, x + r, y); return P; }
export function create({ scene, lamp }) {
  const g = new THREE.Group(); scene.add(g); const w = 11.4, h = 9.2, T = 1.05, D = 1.7;
  const s = rrect(new THREE.Shape(), w + 2 * T, h + 2 * T, 1.3); s.holes.push(rrect(new THREE.Path(), w, h, .7)); const geo = new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: true, bevelThickness: .1, bevelSize: .1, bevelSegments: 3, curveSegments: 10 }); geo.translate(0, 0, -D / 2);
  const s2 = rrect(new THREE.Shape(), w + .06, h + .06, .72); s2.holes.push(rrect(new THREE.Path(), w - .24, h - .24, .62)); const tube = new THREE.ExtrudeGeometry(s2, { depth: .34, bevelEnabled: false, curveSegments: 10 }); tube.translate(0, 0, -.17);
  const gm = std({ color: 0xc4ccc1, roughness: .46, envMapIntensity: .8 }); const list = GATE_T.map((t, i) => {
    const o = new THREE.Group(), a = shipAt(t), d = dirAt(t); o.position.set(a.pos.x, h / 2 + T + .35, a.pos.z); o.rotation.y = Math.atan2(-d.x, -d.z); const f = new THREE.Mesh(geo, gm); f.castShadow = f.receiveShadow = true;
    const lm = std({ color: 0x3a463c, emissive: 0x9cf088, emissiveIntensity: 0, roughness: .3 }, { key: 'gl', dim: '.6' }); const l = new THREE.Mesh(tube, lm); const base = new THREE.Mesh(new THREE.BoxGeometry(w + 3.4, .36, 3), std({ color: 0x3a453c, roughness: .5 })); base.position.y = -(h / 2 + T + .2); base.receiveShadow = true;
    const nm = new THREE.MeshBasicMaterial({ map: label(String(i + 1), { size: 230, w: 256, h: 256, sp: '0' }), transparent: true, color: 0x59665b, depthWrite: false }); const plate = new THREE.Mesh(new THREE.BoxGeometry(2, 2, .3), std({ color: 0x1b221d, roughness: .4 })); plate.position.set(-w / 2 - .1, h / 2 + .15, D / 2 + .2); const num = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), nm); num.position.set(-w / 2 - .1, h / 2 + .15, D / 2 + .37);
    o.add(f, l, base, plate, num); g.add(o); return { o, lm, nm, plate, t, k: 0, fl: 0 };
  });
  const L = new THREE.PointLight(0xb6ffa2, 0, 26, 1.6); lamp(L); const c0 = new THREE.Color(0x6e7b70), c1 = new THREE.Color(0x0e180d), p0 = new THREE.Color(0x1b221d), p1 = new THREE.Color(0x8fdc7d);
  return {
    group: g, extra: [], gates: list, vis: (t) => (t > 19.14 && t < 20.15) || t > TM.city,
    update(t, dt, time, st) {
      let best = null; list.forEach((q) => { const on = t > TM.city ? st.lit(q.o.position) : t >= q.t ? 1 : 0; if (on > .5 && q.k < .1) q.fl = 1; q.k = lerp(q.k, on, 1 - Math.exp(-dt * 9)); q.fl *= Math.exp(-dt * 2.2); q.lm.emissiveIntensity = q.k * (1.55 + q.fl * 4); q.nm.color.copy(c0).lerp(c1, q.k); q.plate.material.color.copy(p0).lerp(p1, q.k); q.plate.material.emissive.copy(p1).multiplyScalar(q.k * .45); if (on && t < TM.city) best = q; });
      L.intensity = best ? 16 + best.fl * 110 : 0; if (best) { L.position.copy(best.o.position); L.position.y += 2.6; }
    },
  };
}

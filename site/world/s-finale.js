// 場面K・L: ロゴの立体、街の明かり、巨大な「聞いてみる」ボタンと点灯の波
import * as THREE from 'three';
import { boxes } from './boxes.js';
import { label, spot } from './tex.js';
import { std, phy, U, clamp, lerp, smooth, lin, outCubic, rng } from './mat.js';
import { POS, camAt, shipAt, hallAt } from './rig.js';
import { T, GATE_T, HALL_N, OFF } from './time.js';
import { routes } from './s-road.js';
import { logoGeo } from './logo.js';
const C = (h) => new THREE.Color(h);
export const CITY = [-140, -170, 340, 330]; // x0,z0,w,h
const walk = (step, fn) => routes().forEach((q) => { for (let i = 1; i < q.length; i++) { const [a, b] = q[i - 1], [c, d] = q[i], L = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(L / step)); for (let j = 0; j < n; j++) fn(a + (c - a) * j / n, b + (d - b) * j / n, (c - a) / L, (d - b) / L); } });
export function cityTex() { // 通ってきた道と場面の足もとの光だまり
  const c = document.createElement('canvas'); c.width = 1100; c.height = 1000; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1100, 1000); const X = (x) => (x - CITY[0]) / CITY[2] * 1100, Y = (z) => (z - CITY[1]) / CITY[3] * 1000; g.globalCompositeOperation = 'lighter';
  const blob = (x, z, r, a, col = '226,240,216') => { const q = g.createRadialGradient(X(x), Y(z), 0, X(x), Y(z), r * 3.33); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(.5, `rgba(${col},${a * .34})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(0, 0, 1100, 1000); };
  blob(-68, -92, 26, .3); blob(-88, -92, 20, .24); blob(-48, -92, 20, .24); for (const z of [-128, -92, -56]) blob(6, z + 4, 26, .4); blob(66, -90, 28, .44); blob(96, -90, 28, .44); for (let i = 0; i < HALL_N; i++) blob(...hallAt(i, 0, i % 2 ? -5 : 5), 15, .3); for (const q of GATE_T) { const p = shipAt(q).pos; blob(p.x, p.z, 14, .24); } blob(91, 47, 44, .3); blob(98, 10, 26, .34);
  walk(1.2, (x, z) => { g.fillStyle = 'rgba(150,226,130,.06)'; g.beginPath(); g.arc(X(x), Y(z), 7, 0, 7); g.fill(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function create({ scene, lamp }) {
  const g = new THREE.Group(); scene.add(g); const r = rng(77);
  // ロゴ
  const lg = logoGeo();
  const logoM = phy({ color: 0x6f9f65, roughness: .36, clearcoat: .7, clearcoatRoughness: .25, emissive: 0x2f5a29, emissiveIntensity: .0 }, { key: 'lg', gain: '1.05', dim: '.6' }); const logo = new THREE.Mesh(lg, logoM); logo.castShadow = logo.receiveShadow = true; const LG = new THREE.Group(); LG.position.set(...POS.logo); LG.rotation.y = POS.plaza - .32; logo.position.y = 1.5; LG.add(logo); g.add(LG);
  const pl = new THREE.Mesh(new THREE.BoxGeometry(35, 1.4, 8), std({ color: 0x343e36, roughness: .42 })); pl.position.y = .7; pl.receiveShadow = pl.castShadow = true; LG.add(pl);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(92, 56), new THREE.MeshBasicMaterial({ map: spot(0, 1.9), color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); back.position.set(0, 12, -12); back.setI = (v) => back.material.color.set(0xf2ffe9).multiplyScalar(v); LG.add(back);
  // ボタン
  const B = new THREE.Group(); B.position.set(...POS.btn); B.rotation.set(.5, POS.plaza, 0, 'YXZ'); B.position.y = 5.6; g.add(B); const bw = 34, bd = 12.6;
  const house = boxes([{ p: [0, -2.6, 0], s: [bw + 4.6, 5.2, bd + 4.6], c: C('#2c362e') }, { p: [0, .1, bd / 2 + 1.5], s: [bw + 4.6, .7, 1.6], c: C('#465148') }, { p: [0, .1, -bd / 2 - 1.5], s: [bw + 4.6, .7, 1.6], c: C('#465148') }, { p: [bw / 2 + 1.5, .1, 0], s: [1.6, .7, bd + 4.6], c: C('#465148') }, { p: [-bw / 2 - 1.5, .1, 0], s: [1.6, .7, bd + 4.6], c: C('#465148') }], { bevel: .3, env: .8, rough: .42 }); B.add(house);
  const cap = new THREE.Group(); B.add(cap); const cm = phy({ color: 0x8fd37e, roughness: .34, clearcoat: .9, clearcoatRoughness: .18, emissive: 0x6cc75a, emissiveIntensity: .35 }, { key: 'cap', dim: '.9', gain: '.82' });
  const cg = new THREE.Mesh(roundBox(bw, 4.4, bd, .7), cm); cg.position.y = .9; cg.castShadow = cg.receiveShadow = true; cap.add(cg); cg.userData.btn = true;
  const tx = new THREE.Mesh(new THREE.PlaneGeometry(27, 9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: label('聞いてみる', { size: 300, w: 1536, h: 512, color: '#0d1a0c', sp: '0.06em' }), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); tx.position.y = 3.14; cap.add(tx);
  const bl = new THREE.PointLight(0xaef79c, 0, 120, 1.2); bl.position.set(POS.btn[0], 14, POS.btn[2] + 4); lamp(bl);
  // 街灯: 通ってきた道の両脇
  const lamps = [], put = []; walk(7.2, (x, z, dx, dz) => { if (put.some(([a, b]) => Math.hypot(a - x, b - z) < 6)) return; put.push([x, z]); if (x > 50 && x < 116 && Math.abs(z + 92) < 16) return; for (const s of [-1, 1]) { const q = [x - dz * 3.6 * s, 0, z + dx * 3.6 * s]; const dl = clamp(Math.hypot(q[0] - POS.btn[0], q[2] - POS.btn[2]) / 210); lamps.push({ p: [q[0], 1.1, q[2]], s: [.12, 2.2, .12], c: C('#6b776c'), p0: [q[0], -2.6, q[2]], delay: dl * .5, dur: .4, turn: 0 }, { p: [q[0], 2.5, q[2]], s: [.62, .62, .62], c: C('#fff0c4'), e: 4.2, p0: [q[0], -2.6, q[2]], delay: dl * .5, dur: .4, turn: 0 }); } });
  const lampM = boxes(lamps, { bevel: .2, lampOnly: true, flash: 0, shadow: false }); g.add(lampM);
  // 街区: 場面のあいだを埋める低い建物
  const bld = [], keep = [], used = new Set(); walk(3, (x, z) => keep.push([x, z])); for (let t = 19.9; t < 21.6; t += .02) { const q = camAt(t).pos; keep.push([q.x, q.z]); } const zones = [[6, -128, 24], [6, -92, 21], [6, -56, 30], [98, 8, 23], [91, 47, 27]], hx = hallAt(HALL_N - 1)[0] - 12;
  for (let i = 0; i < 2600 && bld.length < 1000; i++) { const x = -128 + r() * 320, z = -160 + r() * 272; const gx = Math.round(x / 4.6) * 4.6, gz = Math.round(z / 4.6) * 4.6, id = gx + ',' + gz; if (used.has(id) || keep.some(([a, b]) => Math.hypot(a - gx, b - gz) < 7.4) || zones.some(([a, b, R]) => Math.hypot(a - gx, b - gz) < R) || (gx > hx && gx < 154 && gz > -54 && gz < -8) || (gx > 40 && gx < 130 && gz > -120 && gz < -70) || (gx > -106 && gx < -32 && gz > -106 && gz < -78)) continue; used.add(id); const dc = Math.hypot(gx - 92, gz - 24), hh = 1.1 + Math.pow(r(), 1.9) * lerp(4.5, 13, smooth(50, 130, dc)), w = 2.7 + r() * 1.5; const dl = clamp(dc / 210) * .6; bld.push({ p: [gx, hh / 2, gz], s: [w, hh, w], c: C(['#4b574e', '#606c62', '#3d4840'][i % 3]), p0: [gx, -hh, gz], delay: dl, dur: .4, turn: 0 }); }
  const city = boxes(bld, { bevel: .1, lampOnly: true, flash: 0, rough: .6, env: .7 }); g.add(city);
  const S = { glow: 0, press: 0, vel: 0, down: false, at: -1, wave: 0 }; const n = new THREE.Vector3(0, 1, 0).applyEuler(B.rotation);
  return {
    group: g, extra: [], S, pick: cg, vis: (t) => t > 10.36 + OFF.tail,
    prewave(t0, dt) { const t = t0 - OFF.tail; // 波は一度押されたら時間で広がる
      if (t > 12.19 && !S.down) { S.down = true; S.at = U.uTime.value; } if (t < 12.06 && S.down) S.down = false;
      const age = U.uTime.value - S.at; S.wave = S.down ? (age > .16 ? 300 * Math.pow(lin(.16, 4.4, age), 1.35) + 2 : 0) : lerp(S.wave, 0, 1 - Math.exp(-dt * 4)); if (!S.down && S.wave < 1) S.wave = 0; U.uWave.value = S.wave; S.glow = clamp((S.wave - 24) / 170);
    },
    update(t0, dt) { const t = t0 - OFF.tail;
      const age = U.uTime.value - S.at; const tgt = S.down ? (age < .34 ? 1 : .42) : 0; S.vel += ((tgt - S.press) * 420 - S.vel * 26) * Math.min(dt, .03); S.press = clamp(S.press + S.vel * Math.min(dt, .03), -.1, 1.1); cap.position.y = -2.5 * S.press; cm.emissiveIntensity = .3 + S.press * .1 + (S.down ? Math.exp(-age * 2.4) * .7 : 0) - (t < 11 ? .22 : 0);
      bl.intensity = (S.down ? 110 * Math.exp(-age * 1.4) + 10 : 0); const fin = smooth(10.9, 11.38, t); lampM.u.uB.value = city.u.uB.value = fin; lampM.visible = city.visible = fin > .01; B.visible = t > 10.84; B.position.y = lerp(-12, 5.6, outCubic(lin(10.84, 11.12, t)));
      const far = t0 > T.city, w = far ? clamp((S.wave - 40) / 30) : 0; back.setI(!far ? .46 * smooth(10.42, 10.66, t) : lerp(.46 * (1 - smooth(10.9, 11.1, t)) + .05, .2, w)); logoM.emissiveIntensity = far ? w * .3 : 0; logoM.roughness = far ? .95 : .36; logoM.clearcoat = far ? .001 : .7;
    },
    // 結末で機体がボタンを押す位置（道の位置から滑らかに引き寄せる）
    touch(t0, out) { const t = t0 - OFF.tail, k = smooth(11.82, 12.1, t); if (k <= 0) return 0; const hov = (1 - smooth(12.1, 12.19, t)) * 7 + (S.down ? 0 : 0); out.set(11, 3.2 - 2.5 * S.press, 4.6).applyEuler(B.rotation).add(B.position); out.addScaledVector(n, hov + .4); return k; },
  };
}
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
function roundBox(w, h, d, r) { return new RoundedBoxGeometry(w, h, d, 5, r); }

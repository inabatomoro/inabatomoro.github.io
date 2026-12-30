// ファーストビュー: 会社のロゴを置いた静かな広間。書類は1枚も出さない。緑のカーソルが下向きに弾んで、下へ誘う
import * as THREE from 'three';
import { boxes } from './boxes.js';
import { logoGeo } from './logo.js';
import { spot } from './tex.js';
import { std, phy, smooth, lin } from './mat.js';
import { POS, HY, shipAt } from './rig.js';
import { softbox } from './stage.js';
const C = (h) => new THREE.Color(h);
export function create({ scene, lamp }) {
  const g = new THREE.Group(); g.position.set(...POS.hero); g.rotation.y = -.7; scene.add(g);
  const m = phy({ color: 0x528f47, roughness: .34, clearcoat: .8, clearcoatRoughness: .2, envMapIntensity: 1, emissive: 0x2f5a29, emissiveIntensity: .06 }, { key: 'lg0' }), logo = new THREE.Mesh(logoGeo(), m); logo.position.y = 1.5; logo.castShadow = logo.receiveShadow = true; g.add(logo);
  const it = [{ p: [0, .35, 0], s: [40, .7, 11], c: C('#2a332c') }, { p: [0, 1.05, 0], s: [35, .7, 7.4], c: C('#39443b') }]; it.push({ p: [0, .74, 5.46], s: [39.2, .08, .1], c: C('#8fe07d'), e: .9 });
  // 受付の壁: 縦の格子を上からの光がなでる
  for (let i = 0; i < 58; i++) it.push({ p: [(i - 28.5) * 2.05, 15, -15 + Math.abs(i - 28.5) * -.02], s: [.95, 30, 1.7], c: C(i % 2 ? '#38433b' : '#303a33') }); it.push({ p: [0, 15, -16.6], s: [122, 30, .6], c: C('#171d19') });
  g.add(boxes(it, { bevel: .08, rough: .5, env: .7 }));
  const up = softbox(76, 1.6, 2.2); up.position.set(0, 27, -9); up.rotation.x = Math.PI / 2; g.add(up);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(84, 46), new THREE.MeshBasicMaterial({ map: spot(0, 1.8), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: C('#dff5d6').multiplyScalar(.2) })); back.position.set(0, 12, -13.4); g.add(back);
  // ゆっくり横切る光
  const L = new THREE.PointLight(0xfff3dd, 0, 70, 1.1); lamp(L); const v = new THREE.Vector3();
  // 飛び込んだ所から床に広がる輪
  const e = shipAt(.245).pos.clone(), rg = [0, 1].map((i) => { const r = new THREE.Mesh(new THREE.RingGeometry(.982, 1, 128).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: C('#8fe07d').multiplyScalar(.8), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: 2 })); r.position.set(e.x, HY + .05, e.z); scene.add(r); return r; });
  return {
    group: g, extra: rg, vis: (t) => t < .5,
    update(t, dt, time, st) { rg.forEach((r, i) => { const k = lin(.222 + i * .016, .33, t); r.visible = k > 0 && k < 1 && t < .32; r.scale.setScalar(.8 + 5.2 * Math.pow(k, .7)); r.material.opacity = Math.pow(1 - k, 1.4) * (.75 - i * .3); }); up.setI(2.2 * (1 - smooth(.14, .26, t)));
      const x = Math.sin(time * .32); v.set(x * 23, 25 + Math.cos(time * .27) * 2, 12); L.position.copy(g.localToWorld(v)); L.intensity = 54 * smooth(0, .5, st.intro) * (1 - smooth(.25, .4, t)); },
  };
}

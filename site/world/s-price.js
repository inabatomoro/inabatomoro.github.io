// 料金の目安: 落ち着いた受付の台に3つの小さな模型が並び、読む行に合わせて1つずつ明るくなる
import * as THREE from 'three';
import { boxes } from './boxes.js';
import { sysItem, siteItem, filmItem, dimmer } from './items.js';
import { std, smooth, lerp } from './mat.js';
import { POS } from './rig.js';
import { FEE } from './time.js';
import { spot } from './tex.js';
import { softbox } from './stage.js';
import { logoGeo } from './logo.js';
import { getFilm } from './film-scene.js';
const C = (h) => new THREE.Color(h), X = [-6.9, 0, 6.9], TOP = 5.2;
export function create({ scene, R, lamp }) {
  const g = new THREE.Group(); g.position.set(...POS.price); g.rotation.y = POS.priceR; scene.add(g); const F = getFilm(R), it = [], add = (p, s, c, e = 0) => it.push({ p, s, c: C(c), e });
  // 受付の台と、奥の壁
  add([0, .2, .4], [30, .4, 13], '#262f29'); add([0, .5, .4], [29.2, .2, 12.2], '#343f37'); add([0, 2.7, 0], [22, 4.2, 4.6], '#2f3a32'); for (let i = 0; i < 36; i++) add([-10.5 + i * .6, 2.75, 2.4], [.34, 3.9, .3], '#46544a'); add([0, TOP - .2, .1], [23.2, .42, 6], '#b7bfb2'); add([0, TOP - .56, 2.75], [22.4, .12, .2], '#fff0cf', .8);
  add([0, 8.4, -7.2], [34, 16.8, .6], '#1f2722'); for (let i = 0; i < 34; i++) add([-16.5 + i, 8.4, -6.8], [.42, 16.4, .4], i % 2 ? '#2f3a32' : '#2a342d'); g.add(boxes(it, { bevel: .06, rough: .62, env: .6 }));
  const lg = new THREE.Mesh(logoGeo(), std({ color: 0x6f9f65, roughness: .45, emissive: 0x2f5a29, emissiveIntensity: .25 })); lg.scale.setScalar(.3); lg.position.set(0, 11.6, -6.4); g.add(lg);
  // 呼び鈴と植木
  const metal = std({ color: 0xc9d0c4, roughness: .24, metalness: .7 }), bell = new THREE.Group(), dome = new THREE.Mesh(new THREE.SphereGeometry(.62, 28, 14, 0, 7, 0, Math.PI / 2), metal), foot = new THREE.Mesh(new THREE.CylinderGeometry(.78, .82, .14, 32), std({ color: 0x2a332c, roughness: .5 })), knob = new THREE.Mesh(new THREE.SphereGeometry(.12, 14, 10), metal); dome.position.y = .14; knob.position.y = .84; bell.add(foot, dome, knob); bell.position.set(3.45, TOP, 2); g.add(bell);
  const pot = new THREE.Group(), leaf = std({ color: 0x5f8f55, roughness: .7, side: 2 }); { const p = new THREE.Mesh(new THREE.CylinderGeometry(1.15, .9, 2.2, 32), std({ color: 0x8d988c, roughness: .8 })); p.position.y = 1.1; p.castShadow = true; pot.add(p); const lf = new THREE.SphereGeometry(1, 12, 8); lf.scale(.34, 1.7, .1); lf.translate(0, 1.6, 0); for (let i = 0; i < 15; i++) { const m = new THREE.Mesh(lf, leaf), a = i * 2.4; m.position.y = 2 + (i % 5) * .35; m.rotation.set(.28 + (i % 4) * .2, a, 0, 'YXZ'); m.scale.setScalar(1.1 - (i % 5) * .08); m.castShadow = true; pot.add(m); } } pot.position.set(13.6, .6, -2.4); pot.scale.setScalar(1.5); g.add(pot);
  // 小さな模型
  const sys = sysItem(), site = siteItem(F.rt.texture), film = new THREE.Group(), scr = filmItem(F.rt.texture); scr.scale.setScalar(.262); scr.position.y = 4.4; film.add(scr, boxes([{ p: [0, .5, .3], s: [8.6, 1, 4], c: C('#39443b') }, { p: [-2.4, 1.4, -.2], s: [.9, 1.2, .9], c: C('#39443b') }, { p: [2.4, 1.4, -.2], s: [.9, 1.2, .9], c: C('#39443b') }], { bevel: .08, env: .85 })); sys.invoice(1);
  const M = [sys, site, film].map((o, i) => { const e = std({ color: 0x3d4a3f, emissive: 0x8fe07d, emissiveIntensity: 0 }), tray = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.2, .3, 56), std({ color: 0x38443b, roughness: .5 })), ring = new THREE.Mesh(new THREE.TorusGeometry(3.12, .05, 8, 72).rotateX(Math.PI / 2), e), pool = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 8), new THREE.MeshBasicMaterial({ map: spot(0, 1.7), color: 0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); tray.scale.z = ring.scale.z = .8; tray.position.set(X[i], TOP + .16, .1); ring.position.set(X[i], TOP + .3, .1); tray.receiveShadow = tray.castShadow = true; pool.rotation.x = -Math.PI / 2; pool.position.set(X[i], TOP + .03, .1); o.scale.setScalar(.5); o.position.set(X[i], TOP + .3, 0); o.rotation.y = -X[i] * .018; g.add(tray, ring, pool, o); return { o, e, pool, k: 0, dim: dimmer(o) }; });
  const L = new THREE.PointLight(0xfff0d2, 0, 26, 1.4); lamp(L); const sb = softbox(26, 3, 1); sb.position.set(POS.price[0], 24, POS.price[2] - 3); sb.rotation.set(Math.PI / 2, 0, POS.priceR); scene.add(sb); const v = new THREE.Vector3(); let n = 0;
  return {
    group: g, extra: [sb], vis: (t) => t > 19.9 && t < 21.09,
    update(t, dt, time) {
      const up = smooth(19.92, 20.1, t) * (1 - smooth(20.98, 21.08, t)); g.position.y = lerp(-22, 0, up); sb.setI(.7 * up); let j = 0; FEE.forEach((a, i) => { if (t >= a) j = i; });
      M.forEach((m, i) => { m.k = lerp(m.k, i === j ? 1 : .12, 1 - Math.exp(-dt * 7)); m.dim(m.k); m.e.emissiveIntensity = .05 + .9 * m.k; m.pool.material.color.set(0xfff3da).multiplyScalar(Math.max(0, m.k - .12) * .34); }); sys.lit(.2 + .8 * M[0].k); site.film(.16 + .84 * M[1].k); scr.lit(.16 + .84 * M[2].k);
      L.intensity = lerp(52, 26, M[1].k) * up; L.position.copy(g.localToWorld(v.set(M.reduce((s, m, i) => s + X[i] * m.k, 0) / M.reduce((s, m) => s + m.k, 0) * 1.15, TOP + 8, 6))); if (n++ % 2 === 0) F.draw(time);
    },
  };
}

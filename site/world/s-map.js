// 弊社でできることの見取り図: 「つくる」という1つの広い場所から、「社内で動かす」「自分たちでつくる」へ1本の道が続く
import * as THREE from 'three';
import { boxes } from './boxes.js';
import { sysItem, siteItem, filmItem, toolItem, cartItem, searchItem, shortItem, dimmer } from './items.js';
import { std, smooth, lerp } from './mat.js';
import { ROW, MORE } from './time.js';
import { V, MSP } from './view.js';
import { whiteCursor } from './ship.js';
import { ribbon } from './s-road.js';
import { getFilm } from './film-scene.js';
const C = (h) => new THREE.Color(h);
export const PLACE = { x0: -10, x1: 63.5, z0: -128, z1: -57, y: 1.2 }, SPOT = { sys: [4.6, -109], site: [47, -109], film: [50, -73], cart: [-2.4, -76], search: [11.2, -76], short: [24.6, -76], inhouse: [81, -90], ai: [108, -90] };
// 縦長の画面では、同じ物を上から下への道に並べ直す: [x, 始まりからの z, 大きさ]
const SPOT_P = { sys: [50.5, 17, 1.75], site: [39.4, 46.5, 1.15], film: [60.6, 45.5, .235], cart: [37.6, 60.2, .5], search: [48.8, 60.2, .5], short: [60.8, 60.2, .5], inhouse: [38, 82.5, .94], ai: [38, 100, 1.14] };
const TAG_P = [[29, -1.2], [50, 26.4], [39.4, 49], [60.6, 49], [50, 61.5], [49.5, 75.8], [49.5, 81], [49.5, 93.3], [49.5, 98.5]]; // 札: つくる、業務、サイト、映像、ほかにも、社内で動かす、内製化、自分たちで、AI
export function create({ scene, R }) {
  const g = new THREE.Group(); scene.add(g); const F = getFilm(R), Y = PLACE.y, cx = (PLACE.x0 + PLACE.x1) / 2, cz = (PLACE.z0 + PLACE.z1) / 2, w = PLACE.x1 - PLACE.x0, d = PLACE.z1 - PLACE.z0, RZ = SPOT.inhouse[1];
  // 1つの広い場所と、そこから続く1本の道
  const pad = (x, z, a, b, top = '#38443b') => boxes([{ p: [x, Y / 2 - .1, z], s: [a, Y - .2, b], c: C('#252e28') }, { p: [x, Y - .1, z], s: [a - 1.4, .24, b - 1.4], c: C(top) }], { bevel: .2, rough: .66, env: .6 });
  const way = boxes([{ p: [(PLACE.x1 + SPOT.ai[0]) / 2, .42, RZ], s: [SPOT.ai[0] - PLACE.x1 + 2, .5, 7], c: C('#2c362f') }], { bevel: .14, rough: .7, env: .5 }); const wide = new THREE.Group(), tall = new THREE.Group(); g.add(wide, tall); wide.add(pad(cx, cz, w, d), pad(SPOT.inhouse[0], RZ, 19, 17), pad(SPOT.ai[0], RZ, 19, 17), way);
  const edge = (to, x, z, a, b) => { const m = std({ color: 0x20281f, emissive: 0x8fe07d, emissiveIntensity: 0, roughness: .5 }), o = new THREE.Group(); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(a - .8, .2, .34), m); p.position.set(x, Y, z + s * (b / 2 - .35)); const q = new THREE.Mesh(new THREE.BoxGeometry(.34, .2, b - .8), m); q.position.set(x + s * (a / 2 - .35), Y, z); o.add(p, q); } to.add(o); return m; };
  const E = [edge(wide, cx, cz, w, d), edge(wide, SPOT.inhouse[0], RZ, 19, 17), edge(wide, SPOT.ai[0], RZ, 19, 17)], ln = [ribbon([[PLACE.x1 - .4, RZ], [SPOT.inhouse[0] - 9.4, RZ]], .74, 4, { s0: 0 }), ribbon([[SPOT.inhouse[0] + 9.4, RZ], [SPOT.ai[0] - 9.4, RZ]], .74, 5, { s0: 32 })]; ln.forEach((m) => wide.add(m));
  const Z = (k) => MSP.z0 + k, px = SPOT_P.inhouse[0], EP = [edge(tall, MSP.cx, Z(36.2), 44, 72.4), edge(tall, px, Z(82.5), 19, 13.4), edge(tall, px, Z(100), 19, 13.4)]; tall.add(pad(MSP.cx, Z(36.2), 44, 72.4), pad(px, Z(82.5), 19, 13.4), pad(px, Z(100), 19, 13.4), boxes([{ p: [px, .42, Z(86)], s: [7, .5, 34], c: C('#2c362f') }], { bevel: .14, rough: .7, env: .5 }), ribbon([[px, Z(72)], [px, Z(76.2)]], .74, 4, { s0: 0 }), ribbon([[px, Z(89)], [px, Z(93.6)]], .74, 5, { s0: 32 }));
  // 代表例は大きく、ほかの物はそのまわりに小さく
  const mk = (o, k, s, ry = .1, y = 0) => { o.position.set(SPOT[k][0], Y + y, SPOT[k][1]); o.scale.setScalar(s); o.rotation.y = ry; g.add(o); return { o, dim: dimmer(o) }; };
  const sys = mk(sysItem(), 'sys', 2.15, .12), site = mk(siteItem(F.rt.texture), 'site', 2, .04), film = mk(filmItem(F.rt.texture), 'film', .4, -.04, 6.9), few = [mk(cartItem(), 'cart', 1.06, .14), mk(searchItem(), 'search', 1.06, .08), mk(shortItem(), 'short', 1.1, .04)], inh = mk(sysItem(), 'inhouse', 1.2, .02), ai = mk(toolItem(), 'ai', 1.5, -.06); ai.o.build(1); sys.o.invoice(1); inh.o.invoice(0);
  const st = boxes([{ p: [0, .4, 1], s: [14, .8, 6], c: C('#39443b') }, { p: [-3.6, 1.5, 0], s: [1.2, 1.8, 1.2], c: C('#39443b') }, { p: [3.6, 1.5, 0], s: [1.2, 1.8, 1.2], c: C('#39443b') }], { bevel: .1, env: .8 }); st.position.set(SPOT.film[0], Y, SPOT.film[1]); g.add(st);
  const men = [[-3.4, 6.2, 5.2], [-4.4, 5.6, 6]].map(([x, y, z], i) => { const m = whiteCursor(); m.userData = { x: SPOT[['inhouse', 'ai'][i]][0] + x, y: y + Y, z: RZ + z }; m.scale.setScalar(3.4); m.rotation.set(-.3, -.2, .36); g.add(m); return m; }); let n = 0;
  const its = [sys, site, film, few[0], few[1], few[2], inh, ai], keys = ['sys', 'site', 'film', 'cart', 'search', 'short', 'inhouse', 'ai'], base = its.map(({ o }) => [o.position.clone(), o.scale.x]), pv = new THREE.Vector3(); let mode = null;
  const lay = (p) => { if (mode === p) return; mode = p; wide.visible = !p; tall.visible = p; its.forEach(({ o }, i) => { const [x, z, s] = SPOT_P[keys[i]]; if (p) { o.position.set(x, Y + (i === 2 ? 4.1 : 0), Z(z)); o.scale.setScalar(s); } else { o.position.copy(base[i][0]); o.scale.setScalar(base[i][1]); } }); st.position.set(...(p ? [SPOT_P.film[0], Y, Z(SPOT_P.film[1])] : [SPOT.film[0], Y, SPOT.film[1]])); st.scale.setScalar(p ? .59 : 1); men.forEach((m) => m.scale.setScalar(p ? 2.7 : 3.4)); };
  return {
    group: g, extra: [], vis: (t) => t > 2.8 && t < 4.16,
    update(t, dt, time, q0, cam) {
      lay(V.p); if (V.p) V.map.pts = TAG_P.map(([x, z]) => { pv.set(x, Y, Z(z)).project(cam); return [(pv.x + 1) / 2 * V.W, (1 - pv.y) / 2 * V.H]; });
      const r = (a) => smooth(a - .02, a + .03, t), k = [r(ROW[0]), r(ROW[1]), r(ROW[2]), r(MORE), r(ROW[3]), r(ROW[4])], all = r(ROW[0] - .06), v = (x) => .12 + .88 * x; g.position.y = -26 * smooth(3.96, 4.12, t);
      E[0].emissiveIntensity = .06 + .8 * all; E[1].emissiveIntensity = .06 + .8 * k[4]; E[2].emissiveIntensity = .06 + .8 * k[5]; EP.forEach((m, i) => { m.emissiveIntensity = E[i].emissiveIntensity; });
      sys.dim(v(k[0])); sys.o.lit(v(k[0])); site.dim(v(k[1])); site.o.film(k[1]); film.dim(v(k[2])); film.o.lit(v(k[2])); few.forEach((q, i) => q.dim(v(r(MORE - .02 + i * .02)))); inh.dim(v(k[4])); inh.o.lit(v(k[4])); ai.dim(v(k[5])); ai.o.lit(v(k[5]));
      men.forEach((m, i) => { const e = k[4 + i], u = m.userData; m.visible = e > .01; m.position.set(u.x + Math.sin(time * .9 + i * 2) * 1.1, lerp(u.y - 9, u.y, e) + Math.cos(time * .7 + i) * .5, u.z); if (V.p) m.position.set(px + 5.4 + Math.sin(time * .9 + i * 2) * .7, lerp(-6, 6.2, e) + Math.cos(time * .7 + i) * .4, Z([86.5, 104][i])); }); if (n++ % 2 === 0) F.draw(time * .6 + 5);
    },
  };
}

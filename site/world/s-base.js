// 見本市のような場所。つくった物は、それぞれ別の台に独立して立つ。機体が近づいた台だけが明るくなる。
// 「ひとつだけのご依頼も」・内製化支援・AI導入支援の3場面も、同じ場所で進む
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { boxes } from './boxes.js';
import { sysItem, siteItem, filmItem, toolItem, cartItem, searchItem, shortItem, dimmer } from './items.js';
import { glyphs, label } from './tex.js';
import { std, phy, U, clamp, lerp, smooth, lin, outCubic } from './mat.js';
import { POS } from './rig.js';
import { T, SET, ONE, PICK, HAND, TYPE, PRESS, BUILD, DOCK } from './time.js';
import { whiteCursor } from './ship.js';
import { softbox } from './stage.js';
import { spot } from './tex.js';
import { getFilm } from './film-scene.js';
const C = (h) => new THREE.Color(h), LINES = ['在庫を確認する', '画面をつくって'], LOW = 1.6, HIGH = 8.8; // 手前の台と、奥の台の高さ
// 台の場所 [x, z, 向き, 高さ, 名札, 幅]。手前に代表例の3つと空いた台、奥にほかの物
export const SLOT = { sys: [-20, 1, .12, LOW, '業務支援システム', 15.4], site: [-2, -.6, .03, LOW, 'ホームページ', 14.4], film: [16, 1, -.08, LOW, '映像', 14.4], tool: [34, .4, -.2, LOW, '', 12.4], search: [-12.3, -17, .06, HIGH, 'SEO対策', 12.6], cart: [7.4, -17, 0, HIGH, 'ECサイト', 12.6], short: [27.6, -17, -.06, HIGH, 'ショート動画', 12.6] };
// どの台が明るいか: [台, 明るくなる時刻, 暗くなる時刻, 強さ]
const LIT = [['sys', 6.52, 6.95], ['site', 9.94, 10.3], ['cart', 9.99, 10.3], ['search', 10.03, 10.3], ['film', 11.84, 12.28], ...PICK.map(([t, n], i) => [n, t, PICK[i + 1]?.[0] ?? ONE[1] + .06]), ['sys', 13.72, 15], ['site', HAND[0], 15], ['cart', HAND[0] + .04, 15], ['tool', 15.7, 17]];
const pic = (k) => { // 差し替える札の絵: 写真、映像、画面の一部
  const c = document.createElement('canvas'), g = c.getContext('2d'), W = c.width = 640, H = c.height = { ph: 256, goods: 548, pane: 606 }[k], R = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
  if (k === 'ph') { R(0, 0, W, H, '#e8b765'); g.fillStyle = '#fff6dd'; g.beginPath(); g.arc(486, 82, 40, 0, 7); g.fill(); g.fillStyle = '#3f7a3a'; g.beginPath(); g.moveTo(0, H); g.lineTo(190, 70); g.lineTo(400, H); g.fill(); g.fillStyle = '#6fb75f'; g.beginPath(); g.moveTo(230, H); g.lineTo(420, 128); g.lineTo(600, H); g.fill(); }
  if (k === 'goods') { R(0, 0, W, H, '#fbfcf9'); g.fillStyle = '#c9803a'; g.beginPath(); g.moveTo(170, 130); g.lineTo(430, 130); g.lineTo(400, 380); g.lineTo(200, 380); g.fill(); g.strokeStyle = '#c9803a'; g.lineWidth = 30; g.beginPath(); g.arc(446, 226, 58, -1.5, 1.7); g.stroke(); R(150, 380, 300, 20, '#8a5a2a'); R(60, 440, 380, 32, '#3b473e'); R(60, 492, 240, 26, '#aab5a9'); }
  if (k === 'pane') { R(0, 0, W, H, '#dfe5dc'); R(34, 34, 250, 30, '#26332a'); R(34, 500, W - 68, 4, '#9aa79b'); [90, 150, 130, 230, 290, 380].forEach((h, i) => R(52 + i * 94, 500 - h, 60, h, i === 5 ? '#d8913a' : '#5fb150')); R(34, 536, 330, 24, '#b9c4b9'); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
export function create({ scene, R, lamp }) {
  const B = POS.base, g = new THREE.Group(); g.position.set(...B); scene.add(g); const F = getFilm(R), top = new THREE.Group(); g.add(top);
  // 別々の台。台どうしはつながない
  top.position.y = LOW; const st = Object.entries(SLOT).map(([n, [x, z, ry, h, name, w]]) => { const o = new THREE.Group(), d = 9.4, body = std({ color: 0x344038, roughness: .7, envMapIntensity: .5 }), deck = std({ color: 0x4c5a50, roughness: .82, envMapIntensity: .5 }), e = std({ color: 0x3d4a3f, emissive: 0x8fe07d, emissiveIntensity: 0 }), box = (g, m, y) => { const q = new THREE.Mesh(g, m); q.position.y = y; q.castShadow = q.receiveShadow = true; o.add(q); return q; };
    box(new RoundedBoxGeometry(w, h - .1, d, 4, .22), body, (h - .1) / 2); box(new RoundedBoxGeometry(w - .7, .2, d - .7, 3, .08), deck, h - .1); for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.BoxGeometry(w - .6, .09, .09), e); a.position.set(0, h - .06, s * (d / 2 - .06)); const b = new THREE.Mesh(new THREE.BoxGeometry(.09, .09, d - .6), e); b.position.set(s * (w / 2 - .06), h - .06, 0); o.add(a, b); }
    let nm = null; if (name) { nm = new THREE.MeshBasicMaterial({ map: label(name, { size: 116, w: 1100, h: 168, color: '#f2f6ef', sp: '0.06em' }), transparent: true, depthWrite: false }); const q = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 1.25), nm); q.position.set(0, h - .86, d / 2 + .03); o.add(q); }
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(w * 2.3, d * 3), new THREE.MeshBasicMaterial({ map: spot(0, 1.7), color: 0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, .04, 1.6); o.add(pool); o.position.set(x, 0, z); o.rotation.y = ry; g.add(o); return { n, o, e, nm, pool, x, z, h, k: 0, mats: [[body, body.color.clone()], [deck, deck.color.clone()]] }; });
  // 台に立つ物
  const sys = sysItem(), site = siteItem(F.rt.texture), film = filmItem(F.rt.texture), tool = toolItem(), cart = cartItem(), search = searchItem(), short = shortItem(), IT = { sys, site, film, tool, cart, search, short }, dim = {}; for (const n in IT) { top.add(IT[n]); dim[n] = dimmer(IT[n]); } for (const n of ['cart', 'search', 'short']) { const s = SLOT[n]; IT[n].position.set(s[0], HIGH - LOW, s[1]); IT[n].rotation.y = s[2]; }
  const FS = .262, FY = 3.35, stand = boxes([{ p: [0, .25, .6], s: [9.4, .5, 4.6], c: C('#39443b') }, { p: [0, .58, .6], s: [9, .16, 4.2], c: C('#5b675d') }, { p: [-2.4, .9, -.2], s: [.9, 1, .9], c: C('#39443b') }, { p: [2.4, .9, -.2], s: [.9, 1, .9], c: C('#39443b') }], { bevel: .08, env: .5, rough: .85 }); stand.position.set(SLOT.film[0], 0, SLOT.film[1]); stand.rotation.y = SLOT.film[2]; top.add(stand); const dimS = dimmer(stand);
  // 近づいた台の上の明かり
  const RL = new THREE.PointLight(0xfff6e2, 0, 30, 1.4); lamp(RL);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // 内製化: 白いカーソルが、それぞれの持ち場で仕事を始める
  const men = [0, 1, 2].map(() => { const m = whiteCursor(); m.visible = false; top.add(m); return m; }), card = (k, w, h) => { const x = pic(k), m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .2), std({ map: x, roughness: .6, emissive: 0xffffff, emissiveMap: x, emissiveIntensity: k === 'pane' ? .24 : .4 })); m.castShadow = true; m.visible = false; top.add(m); return m; }, ph = card('ph', 2.8, 1.12), row = card('pane', 5.8, 5.5), goods = card('goods', 2.8, 2.4);
  const at = (n) => { const s = SLOT[n]; return [s[0], s[3] - LOW, s[1], 1, s[2]]; };
  // AI: 入力欄。白いカーソルが言葉で頼んで、送信ボタンを押す
  const P = new THREE.Group(), PW = 16.4, PH = 5.5, PX = 34.6, PY = 15.4, PZ = 1.2; g.add(P); P.rotation.y = -.1; const body = new THREE.Mesh(new RoundedBoxGeometry(PW + .6, PH + .6, 1.1, 5, .52), std({ color: 0x35403a, roughness: .36, metalness: .2 })), face = new THREE.Mesh(new RoundedBoxGeometry(PW, PH, .5, 5, .22), std({ color: 0xe9ede5, roughness: .6, emissive: 0xe9ede5, emissiveIntensity: .16 })); face.position.z = .42; [body, face].forEach((m) => { m.castShadow = m.receiveShadow = true; P.add(m); });
  const n = Math.max(...LINES.map((l) => l.length)), CS = 1.62, X0 = -PW / 2 + .8, tm = new THREE.MeshBasicMaterial({ map: glyphs(LINES), transparent: true, depthWrite: false }), chars = []; LINES.forEach((l, j) => [...l].forEach((c, i) => { const q = new THREE.PlaneGeometry(CS, CS), uv = q.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, (i + uv.getX(k)) / n, (1 - j + uv.getY(k)) / 2); const m = new THREE.Mesh(q, tm); m.userData = { x: X0 + (i + .5) * CS, y: 1.1 - j * 2.2, k: 0 }; P.add(m); chars.push(m); }));
  const caret = new THREE.Mesh(new THREE.BoxGeometry(.13, 1.6, .12), new THREE.MeshBasicMaterial({ color: 0x3f8d35 })); caret.position.z = .72; P.add(caret); const bm = phy({ color: 0x7cc46b, roughness: .34, clearcoat: .8, clearcoatRoughness: .2, emissive: 0x58b047, emissiveIntensity: .22 }), cap = new THREE.Mesh(new RoundedBoxGeometry(2.9, 2.9, 1, 5, .36), bm); cap.castShadow = true; const BX = PW / 2 - 2; cap.position.set(BX, 0, 1); P.add(cap); const ar = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: label('↑', { size: 200, w: 256, h: 256, color: '#0d1a0c' }), transparent: true, depthWrite: false })); ar.position.z = .52; cap.add(ar); const boss = whiteCursor(); boss.visible = false; g.add(boss);
  const sb = softbox(46, 5, 1.2); sb.position.set(B[0] + 4, 42, B[2] + 4); sb.rotation.x = Math.PI / 2; scene.add(sb);
  const v = V(0, 0, 0), a = V(0, 0, 0), wq = new THREE.Quaternion(), dev = V(...POS.dev), fil = V(...POS.film), tip = (m, x, y, z, s = 1.25) => m.position.set(x + .322 * s, y - .865 * s, z); let press = 0, fr = 0;
  // ある場面の位置から土台の据わる場所へ、弧を描いて運ぶ
  const carry = (o, from, s0, ry0, slot, y1, s1, k, lift) => { const e = k * k * (3 - 2 * k); a.copy(from).sub(g.position); a.y -= top.position.y; o.position.lerpVectors(a, v.set(slot[0], y1, slot[1]), e); o.position.y += Math.sin(k * Math.PI) * lift; o.scale.setScalar(lerp(s0, s1, e)); o.rotation.y = lerp(ry0, slot[2], e); };
  return {
    group: g, extra: [sb], vis: (t) => (t > 6.4 && t < 16.98) || t > T.city, top,
    update(t, dt, time, q0) {
      const far = t > T.city, q = far ? 99 : t, lk = far ? .1 + .9 * q0.lit(g.position) : 1, set = SET.map(([p, r]) => lin(p, r, q)), dk = smooth(...DOCK, q), sink = far ? 1 : 1 - smooth(16.88, 16.99, t); g.position.y = lerp(-26, 0, sink);
      // 近づいた台だけ明るい。最後に見わたす時だけ、全体を少し起こす
      const all = far ? lk : .3 * smooth(16.56, 16.72, t); let best = null; st.forEach((s) => { let k = 0; if (!far) for (const [n, a, b] of LIT) if (n === s.n) k = Math.max(k, smooth(a - .04, a + .02, t) * (1 - smooth(b - .02, b + .04, t))); s.k = Math.max(k, all); const c = .3 + .7 * s.k; s.mats.forEach(([m, c0]) => m.color.copy(c0).multiplyScalar(c)); s.e.emissiveIntensity = .05 + .85 * (far ? lk * .7 : k); if (s.nm) s.nm.color.setScalar(.34 + .66 * s.k); s.pool.material.color.set(0xe9ffe0).multiplyScalar(far ? 0 : .16 * k); dim[s.n](s.k); if (s.n === 'film') dimS(s.k); if (!far && (!best || k > best.v)) best = { v: k, s }; });
      RL.intensity = best && best.v > .02 ? ({ site: 34, tool: 9, cart: 26, search: 26, short: 26 }[best.s.n] || 60) * best.v : 0; if (best) { const s = best.s; RL.position.set(s.x - 3, s.h + 11, s.z + 10).add(g.position); }
      const K = (n) => st.find((s) => s.n === n).k, glo = (n) => .22 + .78 * K(n);
      sb.visible = !far && t > 6.4; sb.setI(.8 * smooth(6.4, 6.6, t) * sink);
      // それぞれの台に立つ
      sys.visible = set[0] > 0; if (sys.visible) carry(sys, v.set(dev.x, 10 - 5.5 * 1.33, dev.z + .3), 1.33, 0, SLOT.sys, 0, 1, set[0], 9); site.visible = set[1] > .62; site.position.set(SLOT.site[0], 0, SLOT.site[1]); site.rotation.y = SLOT.site[2]; site.scale.setScalar(far ? 1 : lerp(.9, 1, smooth(.62, .8, set[1])));
      film.visible = set[2] > 0; if (film.visible) carry(film, v.set(fil.x, 11.2, fil.z + 8 - 26 * .82), 1, 0, SLOT.film, FY + 1, FS, set[2], 6); stand.visible = set[2] > .5; stand.position.y = lerp(-3, 0, smooth(.5, .95, set[2]));
      const onF = film.visible || site.visible; if (onF && (far ? !this.shot : fr++ % 2 === 0)) { F.draw(far ? 3 : time); this.shot = far; } if (!far) this.shot = false; site.film((far ? lk : smooth(SET[1][1] - .03, SET[1][1] + .03, q)) * glo('site')); film.lit((far ? lk : set[2] < 1 ? 1 : glo('film')) * .95); sys.lit(far ? lk : set[0] < 1 ? 1 : glo('sys')); sys.invoice(1);
      // 内製化
      const w = !far && t > HAND[0] - .16 && t < 15.5; men.forEach((m, i) => { m.visible = w && t > HAND[0] - .1 + i * .035; }); const out = smooth(14.9, 15.1, t); if (w) {
        const c = time * .19, act = (i) => { const n = c + i * .33, f = n % 1; return { f, x: smooth(.14, .48, f), hold: f < .54, in: smooth(0, .1, f), out: smooth(.9, 1, f), odd: Math.floor(n) % 2 }; }, CS = 2.5, put = (m, i, x, y, z) => { const e = outCubic(lin(HAND[0] - .1 + i * .035, HAND[1] + i * .02, t)), ex = [15, 15, 15][i]; tip(m, x, y, z, CS); m.scale.setScalar(CS); m.position.x += ex * (1 - e) * .8 + ex * out; m.position.y -= (1 - e) * 7 + out * 12; m.position.z += (1 - e) * 13 + out * 8; m.rotation.set(-.08, -.22, .36); };
        // 札を画面の枠へ運んで、はめて、離れる。from・to は画面の手元の座標
        const job = (m, i, card, n, from, to, k0) => { const k = act(i), [bx, by, bz, bs, ry] = at(n), e = k.x, pop = Math.exp(-Math.pow((k.f - .5) / .03, 2)) * .1, X = lerp(from[0], to[0], e), Y = lerp(from[1], to[1], e) + Math.sin(e * Math.PI) * .5, Z = lerp(from[2], to[2], e) + Math.sin(e * Math.PI) * 1.2, w = (x, y, z) => [bx + (x * Math.cos(ry) + z * Math.sin(ry)) * bs, by + y * bs, bz + (z * Math.cos(ry) - x * Math.sin(ry)) * bs]; card.visible = m.visible && out < .5; card.position.set(...w(X, Y, Z)); card.scale.setScalar(Math.max(.001, k.in * (1 - k.out) * bs * (lerp(k0, 1, e) + pop))); card.rotation.y = ry + (1 - e) * -.2; const back = k.hold ? 0 : smooth(.58, .84, k.f), g = card.geometry.parameters, gx = g.width * lerp(k0, 1, e) * .34, gy = g.height * lerp(k0, 1, e) * -.22, [px, py, pz] = w(lerp(X + gx, from[0] + gx, back), lerp(Y + gy, from[1] + gy, back), lerp(Z, from[2], back) + .5); put(m, i, px, py, pz); return k; };
        job(men[0], 0, ph, 'site', [6.8, .6, 5], [0, site.Y - 1.42, .5], 1.5); job(men[1], 1, row, 'sys', [-2.6, 4, 6.2], [-.84, 5.2, .2], .5); const k = job(men[2], 2, goods, 'cart', [-6.6, 6.4, 3], [0, cart.spot[1] - .25, .62], 1.2);
      } else { ph.visible = row.visible = goods.visible = false; }
      // AI導入支援
      const rise = outCubic(lin(15.6, 15.8, t)), pOn = !far && t > 15.6 && t < 16.99; P.visible = pOn; boss.visible = false; if (pOn) {
        const lv = smooth(16.4, 16.56, t); P.position.set(PX + lv * 3, lerp(36, PY, rise) + Math.sin(time * .6) * .1 + lv * 26, PZ); P.rotation.x = Math.sin(time * .45) * .01; const cnt = Math.floor(lin(...TYPE, t) * chars.length + .001); let cx = X0, cy = 1.1; chars.forEach((m, i) => { const o = i < cnt; m.userData.k = lerp(m.userData.k, o ? 1 : 0, 1 - Math.exp(-dt * (o ? 16 : 30))); const k = m.userData.k; m.visible = k > .02; m.position.set(m.userData.x, m.userData.y, .7 + (1 - k) * 2.4); m.scale.setScalar(.4 + .6 * k); if (o) { cx = m.userData.x + CS * .56; cy = m.userData.y; } }); caret.position.x = cx + .08; caret.position.y = cy; caret.visible = t < PRESS + .02 && ((cnt < chars.length && cnt > 0) || Math.sin(time * 6.5) > -.2);
        const pq = smooth(PRESS - .012, PRESS, t) * (1 - smooth(PRESS + .03, PRESS + .06, t)); press = lerp(press, pq, 1 - Math.exp(-dt * 20)); cap.position.z = 1 - press * .48; bm.emissiveIntensity = .22 + press * .5 + smooth(PRESS, PRESS + .01, t) * (1 - smooth(PRESS + .02, PRESS + .16, t)) * .5;
        // 白いカーソルが自分で押す。緑は離れて見守る（道の位置のまま動かない）
        const en = outCubic(lin(15.74, 15.92, t)), near = smooth(TYPE[1] - .02, PRESS - .03, t), hv = 1 - smooth(PRESS - .025, PRESS - .003, t) + smooth(PRESS + .025, PRESS + .06, t), aw = smooth(PRESS + .05, PRESS + .15, t), s = 2; boss.visible = en > .01; v.set(BX + .25, -.45, 1.6 - press * .4 + hv * 1.7); P.updateMatrix(); v.applyMatrix4(P.matrix); a.set(PX + 3.8 + (1 - en) * 12, 7.4 - (1 - en) * 14, 8 + (1 - en) * 6); a.lerp(v, near * (1 - aw)); const tl = smooth(DOCK[0] - .03, DOCK[1], t); a.lerp(V(SLOT.tool[0] + 3.4, 4.2 + top.position.y, 6), aw * tl); tip(boss, a.x, a.y, a.z, s); boss.scale.setScalar(s); boss.rotation.set(-.08, -.26, .36); }
      // 部品が集まって小さな画面になり、土台の空いた場所へ据わる
      const bd = lin(...BUILD, q); tool.visible = bd > .001; tool.build(bd); tool.lit(far ? lk : 1); if (tool.visible) { const e = dk; tool.position.set(lerp(35.4, SLOT.tool[0], e), lerp(1.6, 0, e) + Math.sin(e * Math.PI) * 1.4, lerp(6.2, SLOT.tool[1], e)); tool.rotation.y = lerp(-.26, SLOT.tool[2], e); }
    },
    // 内製化: はじめは緑のカーソルが業務の画面を動かし、やがて手を離して下がる
    hold(t, o) { const k = smooth(13.86, 14.02, t) * (1 - smooth(...HAND, t)); if (k <= 0) return 0; const u = (U.uTime.value * .3) % 1, x = smooth(.1, .5, u) - smooth(.7, 1, u); const q = at('sys'); v.set(q[0] + (-1.8 + x * 4.4) * q[3], (6.6 - x * 2.2) * q[3], q[2] + 1.4); o.tip.copy(top.localToWorld(v)); o.scale = 1.5; o.near = .4; return k; },
  };
}

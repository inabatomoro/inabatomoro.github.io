// 業務支援システム開発の3つの例。同じ装置の前で「いま」の手作業が「これから」の仕組みに変わる
// 例1: 機体が見積書を押すと装置が組み上がり、見積書が請求書になって出てくる / 例2: 電話・メール・FAXが1つの画面へ / 例3: 日報の山が1本の棒グラフへ
import * as THREE from 'three';
import { boxes, wallItems } from './boxes.js';
import { adminTex, orderTex, dashTex, docTex, paperTex, label, plateTex } from './tex.js';
import { std, smooth, lin, clamp, lerp, outCubic, rng } from './mat.js';
import { POS } from './rig.js';
import { T, D, SW, SET } from './time.js';
import { whiteCursor } from './ship.js';
import { softbox } from './stage.js';
const C = (h) => new THREE.Color(h);

export function create({ scene }) {
  const g = new THREE.Group(); g.position.set(...POS.dev); scene.add(g); const r = rng(21); // 手元の座標の +z が手前
  const QX = -4.7, QY = 5.7, QZ = 9.4, from = () => (r() > .4 ? [QX + (r() - .5) * 6, QY + (r() - .5) * 8, QZ] : [-QX + (r() - .5) * 6, QY + (r() - .5) * 8, QZ]); // 部品は、押された2枚の書類から生まれる
  const it = []; const add = (p, s, c, e = 0, o = {}) => it.push({ p, s, c: C(c), e, p0: from(), delay: clamp((p[1] / 16) * .5 + r() * .22 + (o.d || 0), 0, .84), dur: .26 + r() * .1, turn: 4 + r() * 5, arc: 2 + 5 * r(), push: 0, ...o });
  // 台座（2段）
  for (let i = 0; i < 14; i++) for (let j = 0; j < 9; j++) add([-13 + i * 2, .45, -7 + j * 2 - 1], [1.96, .9, 1.96], ['#4a554c', '#424c44', '#525e55'][(i * 7 + j * 3) % 3]);
  for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) add([-11 + i * 2, 1.35, -5 + j * 2 - 1], [1.96, .9, 1.96], ['#5b675d', '#515c53'][(i + j) % 2]);
  // データの棚（左右）
  for (const sx of [-1, 1]) for (let y = 0; y < 9; y++) for (let k = 0; k < 2; k++) for (let z = 0; z < 2; z++) {
    const p = [sx * (10.3 + k * 2.5), 2.45 + y * 1.28, -4.6 + z * 2.7]; add(p, [2.4, 1.18, 2.6], (y + k) % 3 ? '#c9d0c7' : '#a8b3a8');
    if (z) { add([p[0] - .55, p[1] + .22, p[2] + 1.34], [.9, .13, .1], '#8ae078', r() > .4 ? .7 : .08, { d: .12, push: 0 }); add([p[0], p[1] - .2, p[2] + 1.34], [1.9, .26, .1], '#2b342d', 0, { d: .12, push: 0 }); }
  }
  for (const sx of [-1, 1]) add([sx * 11.55, 13.9, -3.25], [5.3, .4, 5.7], '#39433b', 0, { d: .1 });
  // 画面の額
  const Y = 10, W = 15.4, H = 8.8;
  for (let i = 0; i < 8; i++) { add([-6.9 + i * 1.97, Y + H / 2 + .35, -1], [1.95, .66, 1.1], '#2c352e'); add([-6.9 + i * 1.97, Y - H / 2 - .35, -1], [1.95, .66, 1.1], '#2c352e'); }
  for (let i = 0; i < 5; i++) for (const sx of [-1, 1]) add([sx * (W / 2 + .3), Y - H / 2 + .9 + i * 1.77, -1], [.6, 1.75, 1.1], '#2c352e');
  add([-3, 3.4, -1.2], [1.4, 3.4, 1.2], '#39433b'); add([3, 3.4, -1.2], [1.4, 3.4, 1.2], '#39433b');
  // 手前: 書類の通り道と、真ん中の「発行」の箱
  const main = it.splice(0); const BZ = 6.4, BY = 1.62; for (let i = 0; i < 14; i++) { add([-13 + i * 2, BY - .36, BZ], [1.9, .62, 3.2], i % 2 ? '#39433b' : '#313a33', 0, { d: .22, push: 0 }); add([-13 + i * 2, BY - .06, BZ - 1.68], [1.94, .5, .22], '#7f8c81', 0, { d: .26, push: 0 }); add([-13 + i * 2, BY - .06, BZ + 1.68], [1.94, .5, .22], '#7f8c81', 0, { d: .26, push: 0 }); }
  for (const [x, w, y, h] of [[0, 4.4, BY + 4.35, .9], [-1.9, .6, BY + 1.95, 3.9], [1.9, .6, BY + 1.95, 3.9], [0, 3.2, BY + 1.95, 3.9]]) add([x, y, BZ], [w, h, w === 3.2 ? 2.9 : 3.5], w === 3.2 ? '#1c241e' : '#aab5a9', 0, { d: .3, push: 0 });
  add([0, BY + .14, BZ + 1.7], [3.1, .12, .14], '#8ae078', 1.1, { d: .34, push: 0 }); add([0, BY + 3.78, BZ + 1.7], [3.1, .12, .14], '#8ae078', 1.1, { d: .34, push: 0 });
  const conv = boxes(it, { bevel: .07, rough: .5, env: .8, flash: .45 }), CG = new THREE.Group(); CG.add(conv); g.add(CG); const blocks = boxes(main, { bevel: .07, rough: .5, env: .8, flash: .45 }); g.add(blocks);
  const scr = boxes(wallItems(W, H, 14, 8, .5, { y: Y, z: -.5, c: C('#cfd6cd'), each: (p) => ({ p0: from(), delay: .5 + (p[0] + 8) / 16 * .18 + r() * .14, dur: .24, turn: 6, arc: 3 }) }), { bevel: .012, map: adminTex(), mapE: .84, rough: .32, env: .5, flash: .25 }); g.add(scr);
  // 流れる書類: 左は見積書、箱を抜けると請求書
  const dg = new THREE.PlaneGeometry(2.5, 3.53), ND = 6, docs = []; const mk = (k, tone) => { const map = docTex(k, { big: true, tone }); return std({ map, roughness: .8, side: 2, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .22 }); }; const mq = mk('quote'), mi = mk('invoice', '#eaf5e4');
  for (let i = 0; i < ND; i++) { const o = new THREE.Mesh(dg, mq); o.castShadow = true; CG.add(o); docs.push(o); }
  const arrow = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.5), new THREE.MeshBasicMaterial({ map: label('→', { size: 190, w: 300, h: 180, color: '#c5efb8' }), transparent: true, depthWrite: false })); arrow.position.set(0, BY + 2, BZ + 1.5); CG.add(arrow);
  // 配線と、流れる小さな光
  const P = (...a) => a.map((p) => new THREE.Vector3(...p));
  const routes = [P([-11, 2.3, -.4], [-11, 1.95, 1.8], [-6, 1.95, 2.2], [-3, 1.95, 1.6], [-3, 3.2, -.2]), P([11, 2.3, -.4], [11, 1.95, 1.8], [6, 1.95, 2.2], [3, 1.95, 1.6], [3, 3.2, -.2]), P([0, 2, 4.6], [0, 1.95, 2.6], [0, 2.2, .4], [0, 5.3, -.4])].map((p) => new THREE.CatmullRomCurve3(p, false, 'catmullrom', .3));
  const tm = std({ color: 0x1b231d, roughness: .3, metalness: .5 }), tubes = routes.map((c) => { const m = new THREE.Mesh(new THREE.TubeGeometry(c, 60, .15, 8), tm); m.castShadow = true; g.add(m); return m; });
  const NP = 24, pk = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.16, .34, 4, 10), std({ color: 0xc8ffb8, emissive: 0x9cf586, emissiveIntensity: 1.2 }, { dim: '.5' }), NP); pk.frustumCulled = false; g.add(pk);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), S = new THREE.Vector3();
  const [DX, , DZ] = POS.dev, sb = softbox(12, 4, 1.5); sb.position.set(DX - 7, 22, DZ + 16); sb.lookAt(DX, 5, DZ); scene.add(sb);
  const sb2 = softbox(3.5, 13, 1.2, 0xeaf5ec); sb2.position.set(DX + 22, 8, DZ + 12); sb2.lookAt(DX, 5, DZ); scene.add(sb2);
  // 画面の切り替え: 受注（例2）と集計（例3）。奥からタイルが起き上がって前の画面を覆う
  const face = (map, z) => { const m = boxes(wallItems(W, H, 14, 8, .16, { y: Y, z, c: C('#cfd6cd'), each: (p) => ({ p0: [p[0], p[1] - .3, z - .5], delay: (p[0] + 8) / 16 * .55 + (p[1] - Y + 5) / 10 * .18, dur: .22, turn: 3.14, arc: 0, ax: [1, .1, 0] }) }), { bevel: .012, map, mapE: .84, rough: .32, env: .5, flash: .5 }); g.add(m); return m; }, scr2 = face(orderTex(), -.12), scr3 = face(dashTex(), .1);

  /* --- 例1「いま」: 見積書を見ながら、請求書へ1行ずつ書き写す --- */
  const X1 = new THREE.Group(); g.add(X1); const pg = [5.9, 8.33], tile = (map, x) => boxes(wallItems(...pg, 8, 11, .1, { x, y: QY, z: QZ, c: C('#cfcec6'), each: (p) => { const a = r() * 6.28; return { p0: [p[0] + Math.cos(a) * 7, p[1] + Math.sin(a) * 5, QZ - 4 - r() * 5], delay: clamp(.55 - Math.hypot(p[0] - QX - 1, p[1] - QY + 2) * .05 + r() * .1, 0, .7), dur: .3, turn: 6 }; } }), { bevel: .008, map, mapE: .1, mapD: .86, rough: .8, env: .7, flash: 0, boom: 1 }), q1 = tile(docTex('quote', { big: true }), QX), q2 = tile(docTex('invoice', { big: true }), -QX); X1.add(q1, q2);
  const row = [], RH = .62; for (let i = 0; i < 5; i++) { const o = new THREE.Mesh(new THREE.BoxGeometry(5, RH - .05, .05), std({ color: 0xd3d2c8, roughness: .8, emissive: 0xd3d2c8, emissiveIntensity: .06 })); o.position.set(-QX, QY + (565 - (350 + i * 84 + 42)) / 1130 * pg[1], QZ + .08); X1.add(o); row.push(o); }
  const chip = new THREE.Mesh(new THREE.BoxGeometry(3, .46, .1), std({ color: 0xbfe5b5, emissive: 0x9fdc8f, emissiveIntensity: .35 })); X1.add(chip); const man = whiteCursor(); man.scale.setScalar(1.35); g.add(man);
  const heap = []; for (const [x, z, n, w] of [[-10.6, 5, 60, 3.4], [-8.6, 1.4, 92, 3.4], [-12.6, .6, 74, 3.4], [9.4, 1.6, 84, 3.4], [12.6, 3.4, 48, 3.4], [11.2, -2, 104, 3.4]]) for (let i = 0; i < n; i++) heap.push({ p: [x + (r() - .5) * .34, .06 + i * .075, z + (r() - .5) * .34], s: [w, .06, 2.5], c: C(['#d9d8ce', '#cfd4ca', '#e2e1d6', '#c4c3b6'][i % 4]), p0: [x, -.4, z], delay: i / n * .6, dur: .3, turn: 0, rz: 0 }); const heaps = boxes(heap, { bevel: .01, rough: .85, env: .6, flash: 0 }); X1.add(heaps);

  /* --- 例2: 3つの方法で届く注文 --- */
  const X2 = new THREE.Group(); g.add(X2); const src = [[-10.4, 12.4, .3, '電話'], [0, 14.4, 0, 'メール'], [10.4, 12.4, -.3, 'FAX']], dark = '#39443b', lite = '#c9d0c7';
  src.forEach(([x, z, ry, s], k) => { const o = new THREE.Group(); o.position.set(x, 0, z); o.rotation.y = ry; X2.add(o); const P = [{ p: [0, .85, 0], s: [7, 1.7, 5.2], c: C('#2c352e') }, { p: [0, 1.76, 0], s: [6.8, .12, 5], c: C('#59655b') }];
    if (k === 0) { P.push({ p: [0, 2.5, .2], s: [4.4, 1.2, 3.4], c: C(lite) }, { p: [0, 3.9, -.7], s: [5.2, .7, 1], c: C(dark) }, { p: [-2.1, 3.45, -.7], s: [1.1, .9, 1.3], c: C(dark) }, { p: [2.1, 3.45, -.7], s: [1.1, .9, 1.3], c: C(dark) }); for (let i = 0; i < 12; i++) P.push({ p: [-.95 + (i % 3) * .95, 3.16, .15 + Math.floor(i / 3) * .48], s: [.7, .16, .34], c: C(i === 10 ? '#8fdc7d' : '#7b877d') }); }
    if (k === 1) P.push({ p: [0, 4.35, -.3], s: [6.6, 4.8, .4], c: C(dark) }, { p: [0, 2, -.3], s: [2, .6, 1.4], c: C(dark) });
    if (k === 2) P.push({ p: [0, 2.75, 0], s: [5.2, 1.8, 3.6], c: C(lite) }, { p: [0, 3.72, -.9], s: [4.2, .3, 1.3], c: C(dark) }, { p: [1.7, 3.72, .9], s: [1.2, .16, 1], c: C('#8fdc7d'), e: .3 }, { p: [0, 2.5, 1.82], s: [3.6, .3, .1], c: C('#1b221d') }); o.add(boxes(P, { bevel: .12, rough: .5, env: .8, flash: 0 }));
    if (k === 1) { const mt = docTex('mail'), m = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 4.4), std({ map: mt, color: 0xb9bdb6, emissive: 0xffffff, emissiveMap: mt, emissiveIntensity: .24, roughness: .6 })); m.position.set(0, 4.35, -.08); o.add(m); }
    const lb = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.36), new THREE.MeshBasicMaterial({ map: label(s, { size: 132, w: 560, h: 182, color: '#f0f4ed' }), transparent: true, depthWrite: false })); lb.position.set(0, .86, 2.62); o.add(lb); });
  const sl = [], uvOf = (k) => [(k % 4) / 4, 1 - Math.floor(k / 4) * .5 - .5, .25, .5]; for (let i = 0; i < 42; i++) { const [x, z] = src[i % 3], a = r() * 6.28, R = 1.9 + r() * 2.9; sl.push({ p: [Math.max(-13, x + Math.cos(a) * R), 1.2 + r() * 4.6, z + 1.6 + Math.abs(Math.sin(a)) * R * .7], s: [1.5, 2.1, .04], rz: (r() - .5) * 1.1, c: C('#c9c8bf'), uv: uvOf(2), p0: [(r() - .5) * 12, Y + (r() - .5) * 6, 0], delay: r() * .55, dur: .4, turn: 5, arc: -3 }); } const pt = paperTex(), slips = boxes(sl, { bevel: .005, map: pt, mapE: .1, mapD: .8, rough: .85, env: .7, flash: 0, boom: 1 }); X2.add(slips);
  const rt2 = src.map(([x, z]) => new THREE.CatmullRomCurve3(P([x, 4.2, z - 1.6], [x * .92, 6.6, z - 5], [x * .62, 8.6, 4.4], [x * .36, 10.4, .3]))), tr2 = rt2.map((c) => { const m = new THREE.Mesh(new THREE.TubeGeometry(c, 40, .09, 6), std({ color: 0x8fe07d, emissive: 0x8fe07d, emissiveIntensity: .7 })); X2.add(m); return m; }), NC = 15, cards = new THREE.InstancedMesh(new THREE.BoxGeometry(1.7, 1.15, .1), std({ color: 0xeef3ea, emissive: 0xdff3d6, emissiveIntensity: .3, roughness: .6 }), NC); cards.frustumCulled = false; X2.add(cards);
  /* --- 例3: 散らばった日報が、日ごとの棒になる --- */
  const X3 = new THREE.Group(); g.add(X3); const HT = [6, 9, 7, 12, 10, 15], bars = [], sheets = [], BW = 3, BX = (i) => (i - 2.5) * 4.3, BZ3 = 10; HT.forEach((n, i) => { for (let j = 0; j < n; j++) { const b = [BX(i), 1.55 + j * .56, BZ3], s = [(r() - .5) * 24.5, 2 + r() * 12, BZ3 - 2 + r() * 8]; bars.push({ p: b, s: [BW, .5, 2.6], c: C(i === 5 ? '#8fdc7d' : '#5f9a55').lerp(C('#dfe8da'), .06 * (j % 3)), e: i === 5 ? .22 : .05, p0: s, delay: .1 + (i / 6) * .36 + j / 15 * .24, dur: .26, turn: 4, arc: 2 }); sheets.push({ p: s, s: [2.35, 3.3, .04], rz: (r() - .5) * 1.2, c: C('#c9c8bf'), uv: uvOf(6), p0: b, delay: .1 + (i / 6) * .36 + j / 15 * .24, dur: .3, turn: 4, arc: 0 }); } });
  const barM = boxes(bars, { bevel: .05, rough: .45, env: .9, flash: .7 }), shM = boxes(sheets, { bevel: .006, map: pt, mapE: .1, mapD: .8, rough: .85, env: .7, flash: 0, boom: 1 }); X3.add(barM, shM); X3.add(boxes([{ p: [0, .6, BZ3], s: [28, 1.2, 4.6], c: C('#2c352e') }, { p: [0, 1.22, BZ3], s: [27.6, .1, 4.4], c: C('#59655b') }], { bevel: .1, env: .8 }));
  [...'月火水木金土'].forEach((s, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), new THREE.MeshBasicMaterial({ map: label(s, { size: 150, w: 270, h: 198, color: '#e6eee2' }), transparent: true, depthWrite: false })); m.position.set(BX(i), .62, BZ3 + 2.33); X3.add(m); });

  const v = new THREE.Vector3(), w1 = new THREE.Vector3(), hot = SW[0] + .012; let mx = 0, my = 0;
  return {
    group: g, extra: [sb, sb2], vis: (t) => (t > 4.02 && t < 6.98) || t > T.city,
    update(t, dt, time, st) {
      const far = t > T.city, q = far ? 9 : t, B = far ? 1 : lin(SW[0], SW[0] + .16, t), on = smooth(.86, 1, B), rest = far ? 1 : 1 - smooth(6.62, 6.9, t); // 組み上がり
      const e2 = far ? 0 : smooth(5.42, 5.5, t), e3 = far ? 0 : smooth(6, 6.08, t), s2 = lin(SW[1], SW[1] + .09, q), s3 = lin(SW[2] + .03, SW[2] + .12, q), lk = far ? st.lit(g.position) : 1, gone = far ? 1 : 1 - smooth(6.56, 6.9, t);
      blocks.visible = B > .001; blocks.u.uB.value = B; conv.u.uB.value = B; blocks.u.uGlow.value = conv.u.uGlow.value = .3 + .7 * on; g.position.y = lerp(-26, 0, gone);
      scr.u.uB.value = B; scr.visible = B > .001 && s2 < .99 && !far; scr.u.uGlow.value = (.12 + .88 * on) * (1 - .72 * smooth(5.5, 5.58, q) * (1 - s2)); scr2.visible = s2 > .001 && s3 < .99 && !far; scr2.u.uB.value = s2; scr2.u.uGlow.value = 1 - .72 * smooth(6.04, 6.12, q) * (1 - s3); scr3.visible = s3 > .001 && (far || t < SET[0][0]); scr3.u.uB.value = s3; scr3.u.uGlow.value = far ? .12 + .8 * lk : 1;
      CG.visible = B > .001 && e2 < .99; CG.position.y = -9 * e2; const cy = CG.visible && !far ? 1 : 0;
      docs.forEach((o, i) => { const k = (i / ND + time * .042) % 1, x = -13.4 + 26.8 * k; o.material = x < 0 ? mq : mi; o.position.set(x, BY + 1.88 + Math.abs(Math.sin(k * 60)) * .02, BZ + .1); o.rotation.set(-.1, 0, 0); o.scale.setScalar(Math.max(.001, on * smooth(0, .035, k) * smooth(1, .965, k))); o.visible = cy && on > .01 && Math.abs(x) > .7; }); arrow.material.opacity = on;
      const tb = smooth(.8, 1, B); tubes.forEach((m) => { m.visible = tb > .01; m.geometry.setDrawRange(0, Math.floor(tb * m.geometry.index.count / 48) * 48); }); pk.visible = on > .01;
      if (pk.visible) { for (let i = 0; i < NP; i++) { const c = routes[i % routes.length], k = (i / NP * 3.13 + time * (.13 + (i % routes.length) * .02)) % 1; c.getPointAt(k, V); c.getTangentAt(k, S); Q.setFromUnitVectors(up, S); const s = on * smooth(0, .06, k) * smooth(1, .94, k); M.compose(V, Q, S.setScalar(Math.max(.001, s))); pk.setMatrixAt(i, M); } pk.instanceMatrix.needsUpdate = true; }
      sb.visible = sb2.visible = !far && t > 4.6; sb.setI(far ? .9 : 1.5 * smooth(4.1, 4.6, t) * rest); sb2.setI(far ? .8 : 1.2 * smooth(4.7, 5, t) * rest);
      // 例1「いま」
      X1.visible = !far && t < 5.3; man.visible = false; if (X1.visible) {
        const en = smooth(4.62, 4.76, t), sm = lin(SW[0], SW[0] + .1, t); q1.u.uB.value = q2.u.uB.value = 1 - sm; q1.visible = q2.visible = sm < .97 && en > .01; q1.position.y = q2.position.y = (1 - en) * -12; const hd = smooth(4.02, 4.2, t); heaps.u.uB.value = hd; heaps.position.y = -9 * smooth(SW[0] + .02, SW[0] + .12, t);
        const c = (time * .62) % 6.4, n = Math.min(5, Math.floor(c)), f = c - Math.floor(c), wr = t < SW[0] && en > .9; row.forEach((o, i) => { o.visible = !(i < n || (i === n && f > .82)) && sm < .01 && en > .01; o.position.y = o.position.y; o.position.z = QZ + .08; }); X1.position.y = 0; const yy = (i) => row[Math.min(4, i)].position.y, go = n < 5 ? smooth(.3, .8, f) : 1 - smooth(0, .5, f), x = lerp(QX + .6, -QX + .4, go), y = n < 5 ? yy(n) : lerp(yy(4), yy(0), f);
        chip.visible = wr && n < 5 && f > .26 && f < .84; chip.position.set(x - .9, y + Math.sin(go * Math.PI) * .7, QZ + .5 + Math.sin(go * Math.PI) * 1.1); mx = lerp(mx, x + .5, 1 - Math.exp(-dt * 12)); my = lerp(my, y - .1 + Math.sin(go * Math.PI) * .7, 1 - Math.exp(-dt * 12)); const lv = smooth(SW[0] - .03, SW[0] + .05, t); man.visible = en > .2 && lv < .99; man.position.set(mx + .44 + lv * 9, my - 1.2 - lv * 10, QZ + 1.5 + lv * 6); man.rotation.set(-.08, -.22, .36); }
      // 例2
      X2.visible = e2 > .001 && e3 < .999; if (X2.visible) { X2.position.y = -16 * (1 - outCubic(e2)) - 16 * e3 * e3; const k2 = lin(SW[1] - .01, SW[1] + .08, t), run = smooth(SW[1] + .02, SW[1] + .08, t); slips.u.uB.value = 1 - k2; slips.visible = k2 < .99; tr2.forEach((m) => { m.geometry.setDrawRange(0, Math.floor(run * m.geometry.index.count / 36) * 36); m.visible = run > .01; });
        for (let i = 0; i < NC; i++) { const c = rt2[i % 3], k = (i / NC * 5 + time * .3) % 1; c.getPointAt(k, V); const s = run * smooth(0, .08, k) * smooth(1, .9, k); Q.setFromAxisAngle(up, (i % 3 - 1) * -.3 * (1 - k)); M.compose(V, Q, S.setScalar(Math.max(.001, s))); cards.setMatrixAt(i, M); } cards.instanceMatrix.needsUpdate = true; cards.visible = run > .01; }
      // 例3
      X3.visible = e3 > .001 && !far; if (X3.visible) { const k3 = lin(SW[2], SW[2] + .13, t); shM.u.uB.value = 1 - k3; shM.visible = k3 < .99; barM.u.uB.value = k3; barM.visible = k3 > .001; X3.position.y = -18 * (1 - outCubic(e3)); const wr = t < SW[2] + .03, lv = smooth(SW[2] - .01, SW[2] + .05, t), a = time * .9; if (wr) { man.visible = e3 > .5; man.position.set(-3 + Math.sin(a) * 8 + lv * 8, 8 + Math.sin(a * 1.7) * 3.6 - lv * 10, BZ3 + 7); man.rotation.set(-.08, -.22, .36); } }
    },
    // 例1: 機体が見積書を押すと、画面が組み上がる（AI導入支援では、白いカーソルが同じことをする）
    hold(t, o) { const k = smooth(SW[0] - .09, SW[0] - .02, t) * (1 - smooth(SW[0] + .015, SW[0] + .09, t)); if (k <= 0) return 0; o.tip.set(QX + 1.6, QY - 1.9, QZ + .3 + 2.6 * (1 - smooth(SW[0] - .03, SW[0] - .002, t))); g.localToWorld(o.tip); o.scale = 1.5; o.near = .4; return k; },
  };
}

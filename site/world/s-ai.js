// 場面E: 大きな入力欄に言葉で頼むと、奥から書類が書き上がって出てくる。最後に人が確かめて、受け皿に重なる
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { docTex, glyphs, label } from './tex.js';
import { std, phy, lerp, smooth, lin, outCubic } from './mat.js';
import { POS } from './rig.js';
import { T } from './time.js';
import { whiteCursor } from './ship.js';
import { softbox } from './stage.js';
const LINES = ['先月の見積書から、', '請求書をつくって'], TY = [3.99, 4.2], PRESS = 4.27, OUT = (i) => 4.30 + i * .05, CHK = (i) => 4.49 + i * .04, PUT = (i) => 4.635 + i * .03;

export function create({ scene }) {
  const g = new THREE.Group(); g.position.set(...POS.ai); g.rotation.y = -Math.PI / 2; scene.add(g);
  const W = 21, H = 6.6, Y = 12, P = new THREE.Group(); P.position.y = Y; g.add(P);
  const body = new THREE.Mesh(new RoundedBoxGeometry(W + .7, H + .7, 1.3, 5, .64), std({ color: 0x35403a, roughness: .36, metalness: .2 })), face = new THREE.Mesh(new RoundedBoxGeometry(W, H, .5, 5, .24), std({ color: 0xe9ede5, roughness: .6, emissive: 0xe9ede5, emissiveIntensity: .16 })); face.position.z = .52; [body, face].forEach((m) => { m.castShadow = m.receiveShadow = true; P.add(m); });
  // 1文字ずつ打ち込まれる
  const map = glyphs(LINES), n = Math.max(...LINES.map((l) => l.length)), S = 1.66, X0 = -W / 2 + 1.05, tm = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }), chars = [];
  LINES.forEach((l, j) => [...l].forEach((c, i) => { const q = new THREE.PlaneGeometry(S, S), uv = q.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, (i + uv.getX(k)) / n, (1 - j + uv.getY(k)) / 2); const m = new THREE.Mesh(q, tm); m.userData = { x: X0 + (i + .5) * S, y: 1.25 - j * 2.5, k: 0 }; P.add(m); chars.push(m); }));
  const caret = new THREE.Mesh(new THREE.BoxGeometry(.14, 1.7, .12), new THREE.MeshBasicMaterial({ color: 0x3f8d35 })); caret.position.z = .85; P.add(caret);
  // 送信ボタン
  const btn = new THREE.Group(); btn.position.set(W / 2 - 2.45, 0, .78); P.add(btn); const bm = phy({ color: 0x7cc46b, roughness: .34, clearcoat: .8, clearcoatRoughness: .2, emissive: 0x58b047, emissiveIntensity: .22 }), cap = new THREE.Mesh(new RoundedBoxGeometry(3.4, 3.4, 1.1, 5, .42), bm); cap.position.z = .4; cap.castShadow = true; btn.add(cap); const ar = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: label('↑', { size: 200, w: 256, h: 256, color: '#0d1a0c' }), transparent: true, depthWrite: false })); ar.position.z = .97; btn.add(ar);
  // 書き上がった書類
  const dg = new THREE.PlaneGeometry(3.7, 5.23), docs = [0, 1, 2].map((i) => { const mp = docTex('invoice', { n: i + 6, big: true }); const o = new THREE.Mesh(dg, std({ map: mp, roughness: .8, side: 2, emissive: 0xffffff, emissiveMap: mp, emissiveIntensity: .06, color: 0xd8dad4 })); o.castShadow = o.receiveShadow = true; g.add(o);
    const c = new THREE.Group(), dk = new THREE.Mesh(new THREE.CylinderGeometry(.92, .92, .16, 40).rotateX(Math.PI / 2), std({ color: 0x4f9a43, roughness: .4, emissive: 0x4f9a43, emissiveIntensity: .35 })), sh = new THREE.Shape(); [[-.5, .02], [-.32, .2], [-.12, 0], [.36, .46], [.52, .29], [-.12, -.36]].forEach(([x, y], k) => (k ? sh.lineTo(x, y) : sh.moveTo(x, y))); const ck = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .1, bevelEnabled: false }), std({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: .5 })); ck.position.z = .08; c.add(dk, ck); c.position.set(1.05, -1.75, .12); o.add(c); return { o, c, x: -7.7 + i * 4.3 }; });
  // 受け皿
  const tr = new THREE.Group(), tilt = -1.02; tr.position.set(7.2, 1.5, 4.6); g.add(tr); const tb = std({ color: 0x4a564d, roughness: .4, metalness: .2 }); const slab = (x, y, z, w, h, d) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, .08), tb); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; tr.add(m); }; tr.rotation.x = tilt; slab(0, 0, -.2, 4.7, 6.2, .3); slab(0, -3.1, .22, 4.7, .3, 1.1); slab(-2.35, 0, .1, .26, 6.2, .8); slab(2.35, 0, .1, .26, 6.2, .8);
  const foot = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.3, 2.6), tb); foot.position.set(7.2, .65, 3.6); foot.castShadow = true; g.add(foot);
  const man = whiteCursor(); g.add(man);
  const sb = softbox(16, 4, 1.4); sb.position.set(72, 22, -86); sb.lookAt(66, 8, -97); scene.add(sb);
  const v = new THREE.Vector3(), slot = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, 0, 0)); let press = 0, mx = -9, my = 2;
  return {
    group: g, extra: [sb], vis: (t) => (t > 3.76 && t < 5.03) || t > T.city,
    update(t, dt, time, st) {
      const far = t > T.city, q = far ? 9 : t; g.rotation.y = far ? -.3 : -Math.PI / 2; const rise = far ? 1 : outCubic(lin(3.76, 3.95, t)); P.position.y = lerp(-6, Y, rise) + Math.sin(time * .6) * .12; P.rotation.x = Math.sin(time * .45) * .012;
      const cnt = Math.floor(lin(TY[0], TY[1], q) * chars.length + .001); let cx = X0, cy = 1.25; chars.forEach((m, i) => { const on = i < cnt; m.userData.k = far ? 1 : lerp(m.userData.k, on ? 1 : 0, 1 - Math.exp(-dt * (on ? 16 : 30))); const k = m.userData.k; m.visible = k > .02; m.position.set(m.userData.x, m.userData.y, .82 + (1 - k) * 2.6); m.scale.setScalar(.4 + .6 * k); if (on) { cx = m.userData.x + S * .56; cy = m.userData.y; } });
      caret.position.x = cx + .08; caret.position.y = cy; caret.visible = !far && t < PRESS + .02 && ((cnt < chars.length && cnt > 0) || Math.sin(time * 6.5) > -.2);
      const pt = far ? 0 : smooth(PRESS - .012, PRESS, t) * (1 - smooth(PRESS + .03, PRESS + .06, t)); press = lerp(press, pt, 1 - Math.exp(-dt * 20)); cap.position.z = .4 - press * .52; ar.position.z = .97 - press * .52; bm.emissiveIntensity = .22 + press * .5 + (far ? 0 : smooth(PRESS, PRESS + .01, t) * (1 - smooth(PRESS + .02, PRESS + .16, t)) * .5);
      let target = null; docs.forEach((d, i) => {
        const a = outCubic(lin(OUT(i), OUT(i) + .06, q)), b = smooth(PUT(i), PUT(i) + .045, q), c = outCubic(lin(CHK(i), CHK(i) + .02, q)); d.o.visible = a > .002;
        v.set(lerp(d.x * .8, d.x, a), lerp(Y - .5, 5.35, a) + (1 - b) * Math.sin(time * .8 + i) * .07, lerp(-1.6, 2.4, smooth(.35, 1, a))); slot.set(7.2 + (i - 1) * .1, 1.52 + (.06 + i * .09) * Math.cos(tilt), 4.6 + (.06 + i * .09) * Math.sin(-tilt)); v.lerp(slot, b); v.y += Math.sin(b * Math.PI) * 3; v.z += Math.sin(b * Math.PI) * 2.2; d.o.position.copy(v);
        qa.setFromEuler(new THREE.Euler(-.06, Math.sin(time * .5 + i) * .05 * (1 - b), (1 - a) * .1)); d.o.quaternion.copy(qa).slerp(qb, b); d.o.rotateZ((i - 1) * .02 * b); d.c.scale.setScalar(Math.max(.001, c * (1 + .5 * (1 - c)))); d.c.visible = c > .01;
        if (q > CHK(i) - .03 && q < CHK(i) + .03) target = d;
      });
      const show = far ? 1 : smooth(4.43, 4.47, t), tx = target && !far ? target.o.position.x + 1.5 : 10.6, ty = target && !far ? target.o.position.y - 2.6 : 4.2; man.visible = show > .01; mx = far ? 10.6 : lerp(mx, tx, 1 - Math.exp(-dt * 8)); my = far ? 4.2 : lerp(my, ty, 1 - Math.exp(-dt * 8)); man.position.set(lerp(12, mx, show), lerp(-2, my, show) + Math.sin(time) * .06, 4.4); man.rotation.set(-.08, -.28, .36); man.scale.setScalar(1.25);
      sb.visible = !far; sb.setI(1.3 * smooth(3.8, 4.1, t));
    },
    // 機体が送信ボタンを押す
    hold(t, o) { const k = smooth(PRESS - .075, PRESS - .012, t) * (1 - smooth(PRESS + .035, PRESS + .13, t)); if (k <= 0) return 0; const h = 1 - smooth(PRESS - .03, PRESS - .004, t) + smooth(PRESS + .02, PRESS + .06, t); o.tip.set(W / 2 - 2.2, P.position.y - .5, 2 + h * 2.4 - press * .5); g.localToWorld(o.tip); o.scale = 1.5; return k; },
  };
}

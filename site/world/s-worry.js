// 悩み: 嵐の中の「読める書類」。項目を読み進めると、その実物が勢いよく目の前に飛び出してくる
import * as THREE from 'three';
import { docTex } from './tex.js';
import { std, U, lerp, smooth, rng } from './mat.js';
import { POS } from './rig.js';
import { WORRY } from './time.js';

export function create({ scene }) {
  const g = new THREE.Group(); scene.add(g); const r = rng(8), A = POS.aisle, list = [];
  // [絵柄, 幅, 高さ, どの悩み, 手前での位置(右,上,近さ), 傾き, 大きさ]
  const F = [['見積書_最新', '12/03 18:42'], ['見積書_最新2', '12/03 18:55'], ['見積書_最終', '12/04 09:10'], ['見積書_最終_修正', '12/04 11:28'], ['見積書_最終_確定', '12/04 11:30']];
  const D = [
    [docTex('sheet'), 5.2, 3.6, 0, [-.2, .5, 0], -.05, 1.28], [docTex('sheet', { name: '顧客一覧_12月', n: 2 }), 5.2, 3.6, 0, [1.5, -2.1, 1.1], .09, .98],
    [docTex('invoice'), 3.1, 4.38, 1, [-1.75, .25, 0], .07, 1.32], [docTex('quote'), 3.1, 4.38, 1, [2.15, -.25, .5], -.08, 1.24],
    [docTex('order'), 3.1, 4.38, 2, [-1.6, .1, 0], -.07, 1.36], [docTex('mail'), 4.3, 3.06, 2, [2.0, -.9, .9], .08, 1.12],
    ...F.map(([name, date], i) => [docTex('file', { name, date }), 4.9, 1.225, 3, [(i % 2 ? .5 : -.35) + i * .05, 2.75 - i * 1.4, i % 2 ? .5 : 0], [-.03, .045, -.02, .05, -.04][i], 1.12]),
    [docTex('memo'), 3.3, 4.1, 4, [.1, 0, 0], .045, 1.5],
    [docTex('invoice', { n: 3 }), 3.1, 4.38, -1], [docTex('quote', { n: 4 }), 3.1, 4.38, -1], [docTex('order', { n: 5 }), 3.1, 4.38, -1],
  ];
  // 嵐の中での定位置（軸まわりの角度, 半径, 奥行き）。読める距離に散らす
  const O = [[2.5, 5.0, -109], [.2, 8.6, -103], [.75, 5.2, -112], [3.6, 8.4, -106], [5.2, 6.2, -108], [1.6, 8.8, -104], [4.3, 9.8, -101], [2.0, 10.4, -99], [5.8, 10, -100], [3.0, 11, -98], [1.1, 11, -98], [4.8, 9.4, -103], [4.5, 5.6, -113.5], [5.9, 8.2, -106], [1.35, 6.4, -107]];
  D.forEach(([map, w, h, q, hold, rz, s], i) => {
    const uP = { value: r() * 6 }, uW = { value: 1 }, geo = new THREE.PlaneGeometry(w, h, 10, 12);
    const m = std({ map, color: 0xd6d8d2, roughness: .8, side: 2, envMapIntensity: .7, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .1 }, { key: 'doc', uniforms: { uP, uW }, vPars: 'uniform float uTime,uP,uW;', vBegin: 'transformed.z+=(sin(position.y*.9+uTime*1.5+uP)*.16+position.x*position.x*.045)*uW;', vNormal: 'objectNormal=normalize(vec3(-position.x*.09*uW,-cos(position.y*.9+uTime*1.5+uP)*.144*uW,1.));' });
    const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; g.add(o); list.push({ o, m, uW, q, hold, rz, s, orb: O[i], ph: r() * 6.28, k: 0, sp: .13 + r() * .06 });
  });
  const P = new THREE.Vector3(), Qc = new THREE.Quaternion(), Q = new THREE.Quaternion(), E = new THREE.Euler(), M = new THREE.Matrix4(), Z = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3();
  return {
    group: g, extra: [], vis: (t) => t > .62 && t < 2.2,
    update(t, dt, time, st, cam, cb) {
      const grow = smooth(.66, .96, t), gone = 1 - smooth(2.0, 2.16, t);
      list.forEach((d) => {
        const on = d.q < 0 ? 0 : smooth(WORRY[d.q] - .036, WORRY[d.q] + .012, t) * (1 - smooth(WORRY[d.q] + .108, WORRY[d.q] + .142, t)); d.k = lerp(d.k, on, 1 - Math.exp(-dt * (on > d.k ? 12 : 8))); const k = d.k * d.k * (3 - 2 * d.k), [a0, R, x] = d.orb, a = a0 + time * d.sp;
        P.set(x + smooth(.3, 1, t) * 4 + Math.sin(time * .3 + d.ph) * 1.2, A.y + Math.sin(a) * R * .74, A.z + Math.cos(a) * R); P.y = Math.max(P.y, 2.4);
        // 嵐の中でもこちらを向き気味に揺れる
        M.lookAt(cam.position, P, Y.set(0, 1, 0)); Qc.setFromRotationMatrix(M); E.set(Math.sin(time * .53 + d.ph) * .5, Math.sin(time * .41 + d.ph * 2) * .75, Math.sin(time * .37 + d.ph * 3) * .5); Q.setFromEuler(E); d.o.quaternion.copy(Qc).multiply(Q);
        let sc = grow * gone; if (k > .001) { // 手前の定位置
          X.copy(cam.position).addScaledVector(cb.f, 11.6 - d.hold[2]).addScaledVector(cb.r, d.hold[0]).addScaledVector(cb.u, d.hold[1] + Math.sin(time * .9 + d.ph) * .06); P.lerp(X, k); P.addScaledVector(cb.u, Math.sin(k * Math.PI) * 1.2);
          M.makeBasis(cb.r, cb.u, Z.copy(cb.f).negate()); Qc.setFromRotationMatrix(M); E.set(-.05 + Math.sin(time * .7 + d.ph) * .02, -.14 + Math.sin(time * .5 + d.ph) * .04, d.rz); Q.setFromEuler(E); Qc.multiply(Q); d.o.quaternion.slerp(Qc, k); sc = lerp(sc, d.s * gone * (1 + .2 * Math.sin(Math.min(1, k * 1.05) * Math.PI)), k); }
        d.o.position.copy(P); d.o.scale.setScalar(Math.max(.001, sc)); d.o.visible = sc > .01; d.uW.value = 1 - k * .72; d.m.emissiveIntensity = .06 + .05 * k;
      });
    },
  };
}

// 世界の組み立てと毎フレームの更新
import * as THREE from 'three';
import { U, COL, clamp, lerp, smooth, lin, outBack } from './mat.js';
import { camAt, shipAt, lightAt, dirAt, basis, POS, HY } from './rig.js';
import { Floor, Post, makeEnv, makeDust, makeDome } from './stage.js';
import { fontsReady, spot } from './tex.js';
import { Ship } from './ship.js';
import { T, OFF, DIVE } from './time.js';
import { V, view } from './view.js';
import { reframe } from './portrait.js';
import * as Hero from './s-hero.js'; import * as Papers from './s-papers.js'; import * as Worry from './s-worry.js'; import * as Road from './s-road.js'; import * as Map3 from './s-map.js'; import * as Price from './s-price.js'; import * as Door from './s-door.js'; import * as Sys from './s-system.js'; import * as Base from './s-base.js'; import * as Site from './s-site.js'; import * as Film from './s-film.js'; import * as Works from './s-works.js'; import * as Value from './s-value.js'; import * as Gates from './s-gates.js'; import * as Finale from './s-finale.js';

const TIERS = [ // 自動で下げる段階
  { dpr: 1.5, ref: .5, bloom: true, shadow: 2048 }, { dpr: 1.2, ref: .4, bloom: true, shadow: 2048 }, { dpr: 1, ref: .3, bloom: true, shadow: 1024 }, { dpr: .85, ref: 0, bloom: false, shadow: 1024 },
];
const TIERS_M = [ // スマホ・タブレットは、はじめから軽くしておく
  { dpr: 1.5, ref: .35, bloom: false, shadow: 1024 }, { dpr: 1.25, ref: .3, bloom: false, shadow: 1024 }, { dpr: 1, ref: .25, bloom: false, shadow: 1024 }, { dpr: .8, ref: 0, bloom: false, shadow: 512 },
];
export async function createWorld(canvas, works) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.info.autoReset = false; R.debug.checkShaderErrors = /[?&]dev/.test(location.search); R.setPixelRatio(1);
  const scene = new THREE.Scene(); scene.background = COL.bg.clone(); scene.fog = new THREE.FogExp2(COL.fog.getHex(), .014); scene.environment = makeEnv(R); scene.environmentIntensity = .42;
  const cam = new THREE.PerspectiveCamera(38, 1.6, .3, 520);
  await fontsReady();
  const key = new THREE.SpotLight(0xfcfbf5, 3, 0, .6, .85, 0), rim = new THREE.SpotLight(0xdff0e4, 2, 0, .8, .9, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .05; key.shadow.radius = 2.6; key.shadow.camera.near = 4; key.shadow.camera.far = 90; scene.add(key, key.target, rim, rim.target);
  const floor = new Floor(R, Finale.cityTex(), Finale.CITY); scene.add(floor.mesh); const dome = makeDome(); scene.add(dome); const dust = makeDust(); scene.add(dust);
  const ship = new Ship(scene, spot(0, 2.4)); floor.hide.push(dust, ship.trail, ship.glow);
  // 光源の数が途中で変わると全部の見え方が作り直しになり画面が止まる。実物は2つだけ最初に置き、いま見えている場面の光をそこへ写す
  const lampR = [0, 1].map(() => { const l = new THREE.PointLight(0xffffff, 0, 30, 1.3); scene.add(l); return l; }), lamps = []; let own = 0; const ctx = { scene, R, lamp: (l) => lamps.push([l, own]) }; const st = { intro: 0, settled: false, shipBase: new THREE.Vector3(), lit: (p) => smooth(-14, 2, U.uWave.value - Math.hypot(p.x - POS.btn[0], p.z - POS.btn[2])) }; U.uWaveC.value.set(POS.btn[0], POS.btn[2]);
  const mods = [Hero.create(ctx)]; const post = new Post(R, scene, cam, V.m ? 2 : 4); let tier = 0, W = 0, H = 0, works_, fin;
  const size = () => { view(); W = V.W; H = V.H; const q = (V.m ? TIERS_M : TIERS)[tier], d = Math.min(devicePixelRatio || 1, q.dpr) * (devicePixelRatio < 1.2 && tier === 0 ? 1 : 1); R.setPixelRatio(d); R.setSize(W, H, false); post.size(W, H, d); if (q.ref) floor.size(W * d * q.ref, H * d * q.ref); floor.on = !!q.ref; post.bloom.enabled = q.bloom; if (key.shadow.mapSize.x !== q.shadow) { key.shadow.mapSize.set(q.shadow, q.shadow); key.shadow.map?.dispose(); key.shadow.map = null; } };
  size(); addEventListener('resize', () => { view(); if (!V.m || W !== V.W || H !== V.H) size(); }); // スマホはアドレスバーの出入りだけなら作り直さない
  // 残りの場面は最初の描画のあと、手の空いた時に組み立てる
  const idle = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(() => r(), { timeout: 300 }) : setTimeout(r, 30)));
  // 場面に入った瞬間に止まらないよう、本番と同じ条件で先に1度だけ小さく描いておく
  const warmRT = new THREE.WebGLRenderTarget(32, 20, { type: THREE.HalfFloatType });
  const warm = async (m) => {
    const inRT = (f) => { const o = R.getRenderTarget(); R.setRenderTarget(warmRT); const r = f(); R.setRenderTarget(o); return r; };
    await inRT(() => R.compileAsync(m.group, cam, scene)).catch(() => {}); const tex = new Set(), objs = []; m.group.traverse((o) => { objs.push([o, o.visible, o.frustumCulled]); for (const q of [o.material, o.customDepthMaterial].flat()) if (q) for (const v of [...Object.values(q), ...Object.values(q.uniforms || {}).map((u) => u?.value)]) if (v?.isTexture && v.image && !v.isRenderTargetTexture) tex.add(v); });
    for (const x of tex) { await idle(); R.initTexture(x); }
    await idle(); const vis = mods.map((q) => q.group.visible); mods.forEach((q) => { q.group.visible = q === m; }); objs.forEach(([o]) => { o.visible = true; o.frustumCulled = false; }); inRT(() => R.render(scene, cam)); objs.forEach(([o, v, f]) => { o.visible = v; o.frustumCulled = f; }); mods.forEach((q, i) => { q.group.visible = vis[i]; });
  };
  const ready = (async () => { while (st.intro < .5) await new Promise((r) => setTimeout(r, 60)); for (const f of [() => Papers.create(ctx), () => Worry.create(ctx), () => Road.create(ctx), () => Map3.create(ctx), () => Door.create(ctx), () => Sys.create(ctx), () => Base.create(ctx), () => Site.create(ctx), () => Film.create(ctx), () => (works_ = Works.create(ctx, works)), () => Value.create(ctx), () => Gates.create(ctx), () => Price.create(ctx), () => (fin = Finale.create(ctx))]) { await idle(); own = mods.length; const m = f(); m.group.visible = false; mods.push(m); m.warm?.(); await warm(m); } st.settled = true; api.ready = true; })();

  const mouse = new THREE.Vector2(), ray = new THREE.Raycaster(); addEventListener('pointermove', (e) => e.pointerType !== 'touch' && mouse.set(e.clientX / W * 2 - 1, -(e.clientY / H * 2 - 1)), { passive: true });
  const c = {}, sh = {}, L = [], hd = { tip: new THREE.Vector3(), scale: 1, near: 1.2 }; let time = 0, start = -1, speed = 0, lastShip = new THREE.Vector3(), mx = 0, my = 0, cvL = 0, cvR = 0, cvW = 0, cvM = 0; const TL = OFF.tail; const F = new THREE.Vector3(), Rr = new THREE.Vector3(), Uu = new THREE.Vector3(), cb = { f: F, r: Rr, u: Uu }, fwd = new THREE.Vector3(), tmp = new THREE.Vector3(), vel = new THREE.Vector3(), camPrev = new THREE.Vector3();
  const api = {
    ready: false, cover: { l: 0, r: 0, w: 0, m: 0, y: 0, b: 0, t: 1 }, tier: () => tier, setTier(n) { tier = clamp(n, 0, TIERS.length - 1); size(); }, renderer: R, cam, scene, ship, st, get mods() { return mods; }, readyP: ready, info: R.info,
    frame(t, dt, { draw = true } = {}) {
      time += dt; U.uTime.value = time; if (start < 0) start = time; st.intro = Math.max(st.intro, clamp((time - start) / 2.5)); const it = st.intro < 1 ? 1 - Math.pow(1 - st.intro, 1.5) : 1; const real = st.intro; st.intro = it;
      camAt(t, c); shipAt(t, sh); if (V.p) reframe(t, c, sh, speed * 13); const k = 1 - Math.exp(-dt * 3); mx = lerp(mx, mouse.x, k); my = lerp(my, mouse.y, k);
      // 速さ: 道の上を進んだ距離から
      const v = lastShip.distanceTo(sh.pos) / Math.max(dt, .001) / (sh.scale > 2 ? 5 : 1); lastShip.copy(sh.pos); speed = lerp(speed, clamp(v / 95), 1 - Math.exp(-dt * (v / 95 > speed ? 7 : 3.2)));
      const nar = Math.max(1, 1.6 / (W / H)); cam.fov = Math.atan(Math.tan((c.fov + speed * 13) * Math.PI / 360) * nar) * 360 / Math.PI; // 横幅の狭い窓でも左右の構図を保つ
      if (V.p) cam.fov = c.fovP;
      const par = t > 11 + TL ? .3 : 1; basis(c.yaw + mx * .035 * par, c.pitch + my * .02 * par, F, Rr, Uu); cam.position.copy(c.pos).addScaledVector(Rr, mx * .55 * par).addScaledVector(Uu, my * .3 * par); if (speed > .3) cam.position.addScaledVector(Uu, Math.sin(time * 31) * .025 * speed); if (st.intro < 1) cam.position.addScaledVector(F, -5 * Math.pow(1 - it, 2)); cam.position.y = Math.max(cam.position.y, .8);
      cam.up.set(0, 1, 0); cam.lookAt(tmp.copy(cam.position).add(F)); const roll = clamp((ship.bank || 0) * .1, -.09, .09); cam.rotateZ(roll); cam.aspect = W / H; const s = c.shift * (1 + (nar - 1) * .9); if (V.p) cam.setViewOffset(W, H, -c.ox, -c.oy, W, H); else cam.setViewOffset(W, H, -s * W, 0, W, H); cam.updateMatrixWorld();
      scene.fog.density = c.fog; dome.position.copy(cam.position); U.uNight.value = smooth(10.9 + TL, 11.35 + TL, t); floor.y = t < .6 && cam.position.y > HY + .4 ? HY : 0; floor.mesh.position.y = floor.y; floor.k = floor.y ? .62 : 1; fin?.prewave(t, dt);
      // 機体
      dirAt(t, fwd); fwd.addScaledVector(F, Math.max(0, .5 - fwd.dot(F)) * 1.7).normalize(); /* 止まり際に後ろ向き・真横にならない */ let steer = 1; const base = tmp.copy(sh.pos); if (t < .5) { // 最初の画面: 上から下りてきて、下へ誘うように弾む（すっと沈む → 戻る → 少し間を置く）
        if (it < 1) base.addScaledVector(Uu, (V.p ? sh.amp * 14 : 15) * Math.pow(1 - lin(.2, .95, it), 3)); const p = (time * .34) % 1, d = p < .26 ? smooth(0, .26, p) : 1 - outBack(lin(.26, .58, p), .7); base.addScaledVector(Uu, -(V.p ? sh.amp : 1.05) * d * smooth(.9, 1, st.intro) * (1 - smooth(.01, DIVE[0] + .04, t))); steer = .3 + .7 * smooth(.1, .5, t); } st.shipBase.copy(sh.pos);
      for (const m of mods) if (m.hold && m.group.visible && t < T.city) { // 場面ごとの見せ場で、先端を部品やボタンに触れさせる
        hd.scale = sh.scale; hd.near = 1.2; const w = m.hold(t, hd); if (w > 0) { sh.scale = lerp(sh.scale, hd.scale, w); sh.beta = lerp(sh.beta, 1.45, w); sh.roll = lerp(sh.roll, .36, w); hd.tip.addScaledVector(Rr, .322 * hd.scale).addScaledVector(Uu, -.865 * hd.scale); hd.tip.addScaledVector(vel.copy(cam.position).sub(hd.tip).normalize(), hd.near); base.lerp(hd.tip, w); steer = Math.min(steer, 1 - w * .92); break; } }
      if (fin && t > 11.8 + TL) { const w = fin.touch(t, vel); if (w > 0) { const o = vel.clone(); sh.scale *= 1 - .2 * w; // 先端がボタンに重なって見える視線の上に置く（床に沈まないよう手前へ）
        o.addScaledVector(camPrev.copy(cam.position).sub(o).normalize(), 13).addScaledVector(Uu, -sh.scale * .82).addScaledVector(Rr, sh.scale * .34); base.lerp(o, w); steer = 1 - w * .85; } }
      sh.steer = steer; ship.update(dt, time, base, fwd, cb, { x: mx, y: my }, speed, { ...sh, steer, lightK: t > 11 + TL ? 0 : 1 }); U.uCam.value.copy(cam.position);
      // 照明
      lightAt(t, L); const nk = U.uNight.value, gl = (fin?.S.glow || 0) * nk, iK = (st.intro < 1 ? smooth(0, .5, it) : 1) * (1 + gl * .3); scene.environmentIntensity = .42 + gl * .22; scene.fog.color.copy(COL.fog).lerp(COL.dawn, gl * .8); dome.material.uniforms.a.value = scene.fog.color; key.position.set(L[0], L[1], L[2]); key.target.position.set(L[3], L[4], L[5]); key.intensity = L[6] * iK * (1 - .2 * smooth(.3, .6, t) * (1 - smooth(16.8, 17.2, t))); key.angle = L[7]; rim.position.set(L[8], L[9], L[10]); rim.target.position.set(L[3], L[4], L[5]); rim.intensity = L[11] * iK; rim.angle = .95; key.shadow.bias = t < 3 ? -.0014 : -.0004; key.shadow.camera.far = nk > .02 ? 320 : 95; key.target.updateMatrixWorld(); rim.target.updateMatrixWorld();
      if (works_ && st.settled) works_.prefetch(t); for (const m of mods) { const v = !!m.vis(t); m.group.visible = v; m.extra.forEach((e) => { e.visible = v && t <= T.city; }); if (v) m.update(t, dt, time, st, cam, cb, mouse); }
      { const a = lamps.filter(([l, o]) => l.intensity > .01 && mods[o]?.group.visible).sort((x, y) => y[0].intensity - x[0].intensity); lampR.forEach((r, i) => { const l = a[i]?.[0]; r.intensity = l ? l.intensity : 0; if (l) { r.color.copy(l.color); r.position.copy(l.position); r.distance = l.distance; r.decay = l.decay; } }); }
      vel.copy(cam.position).sub(camPrev); camPrev.copy(cam.position); dust.u.uC.value.copy(cam.position); dust.u.uVel.value.lerp(tmp.copy(vel).divideScalar(Math.max(dt, .004)).multiplyScalar(.05).clampLength(0, 7), .3); dust.u.uSp.value = speed; dust.u.uA.value = 1 - nk; dust.visible = nk < .98;
      const pu = post.u; pu.uSp.value = speed * smooth(.25, .8, speed) * (1 - nk * .8); { const w = nar > 1.06 || V.m ? 1 : smooth(.3, .6, t), q = 1 - Math.exp(-dt * 14); cvL = lerp(cvL, api.cover.l * (t > 3.1 && t < 17 ? .86 : t > 18.2 && t < 19.3 ? .98 : t < 2.2 ? .965 : .94) * w, q); cvR = lerp(cvR, api.cover.r * .9 * w, q); cvW = lerp(cvW, api.cover.w || cvW, q); cvM = lerp(cvM, api.cover.m, 1 - Math.exp(-dt * 18)); pu.uSh.value.set(Math.min(c.sl, .34), Math.max(c.sr, cvR), cvW); pu.uCv.value.set(cvL, lerp(pu.uCv.value.y, api.cover.b, q), lerp(pu.uCv.value.z, api.cover.t, q)); /* 左の陰は文字のある高さだけに落とし、文字が抜けた所から3Dを見せる */ pu.uMid.value = Math.max(c.mid, cvM); pu.uMidY.value = .46 + api.cover.y; pu.uSoft.value = V.p ? .1 : .38; if (V.p) { pu.uSh.value.set(0, 0, 2); pu.uMid.value = 0; pu.uCv.value.x = Math.min(.985, cvL * 1.06); } } pu.uT.value = time; tmp.copy(ship.g.position).project(cam); pu.uCtr.value.set(clamp(.5 + s * .8, 0, 1), clamp(.5 + tmp.y * .2, .2, .8)); if (V.p) pu.uCtr.value.set(clamp(.5 + c.ox / W, 0, 1), clamp(.5 - c.oy / H, 0, 1)); st.intro = real;
      if (draw) { R.info.reset(); if (key.shadow.map) floor.render(R, scene, cam); post.c.render(dt); }
      return { speed, cam: c };
    },
    resetIntro() { start = -1; st.intro = 0; },
    pick(x, y, t) { // 画面・ボタンのクリック判定
      ray.setFromCamera(new THREE.Vector2(x / W * 2 - 1, -(y / H * 2 - 1)), cam); if (works_ && t > 17.42 && t < 17.94) { const h = ray.intersectObjects(works_.screens.map((s) => s.p), false)[0]; const s = h && works_.screens.find((s) => s.p === h.object); works_.hover = s && s.lit > .25 ? s : null; return works_.hover ? { url: s.w.url, name: s.w.name, tag: s.w.tag } : null; } if (works_) works_.hover = null; if (fin && t > 11.3 + TL) { const h = ray.intersectObject(fin.pick, false)[0]; if (h) return { contact: true }; } return null;
    },
  };
  return api;
}

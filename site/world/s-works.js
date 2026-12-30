// 場面H: 映り込む床の上に、実績サイトの大きな画面が左右交互に立つ通路。近づくと1枚ずつ明かりが入る
import * as THREE from 'three';
import { boxes } from './boxes.js';
import { std, lerp, smooth, U } from './mat.js';
import { POS, hallAt } from './rig.js';
import { T, HALL_N, HALL_BIG, hallT } from './time.js';
const C = (h) => new THREE.Color(h), W = 11.2, H = 6.4;
export function create({ scene, R, lamp }, works) {
  const g = new THREE.Group(); scene.add(g); const h = POS.hall, it = [], scr = [], black = new THREE.DataTexture(new Uint8Array([10, 14, 11, 255]), 1, 1); black.colorSpace = THREE.SRGBColorSpace; black.needsUpdate = true;
  works.forEach((w, i) => {
    const r = i % 2 === 0, s = new THREE.Group(), q = hallAt(i, 0, r ? 8.4 : -8.4); s.position.set(q[0], 0, q[1]); s.rotation.y = Math.atan2(-h.d[0], -h.d[1]) + (r ? -.5 : .5); s.scale.setScalar(i < HALL_BIG ? 1.25 : 1); g.add(s);
    s.add(boxes([{ p: [0, H / 2 + 1.15, -.2], s: [W + .44, H + .44, .5], c: C('#1f2621') }, { p: [0, .5, -.25], s: [W * .5, 1, 1], c: C('#2b342d') }, { p: [0, .12, -.1], s: [W * .72, .24, 3], c: C('#39443b') }], { bevel: .07, env: .9, rough: .38, metal: .35 }));
    const m = std({ color: 0x0d120f, roughness: .8, metalness: 0, emissive: 0xffffff, emissiveMap: black, emissiveIntensity: 0, envMapIntensity: .5 }, { key: 'scr' }); const p = new THREE.Mesh(new THREE.PlaneGeometry(W, H), m); p.position.set(0, H / 2 + 1.15, .07); p.userData.work = w; s.add(p);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(W * .72, .06, .06), std({ color: 0x8fe07d, emissive: 0x8fe07d, emissiveIntensity: 0 })); foot.position.set(0, .28, 1.42); s.add(foot);
    scr.push({ g: s, ry: s.rotation.y, p, m, foot, w, lit: 0, tex: null, asked: false, col: C('#cfd8cc'), pos: s.position, r, n: new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), s.rotation.y) });
  });
  // 通路の柱: 画面の光を受けて奥行きを刻む
  for (let i = 0; i < HALL_N; i++) for (const s of [-1, 1]) for (const k of [-8]) { const q = hallAt(i, k, s * 17); it.push({ p: [q[0], 6, q[1]], s: [1.1, 12, 1.1], c: C('#4a554c') }); }
  const pil = boxes(it, { bevel: .06, rough: .5, env: .5 }); g.add(pil);
  const L = [0, 1].map(() => { const l = new THREE.PointLight(0xffffff, 0, 26, 1.5); lamp(l); return l; });
  // 画像の読み込み・縮小・平均色の計算は別の処理系で行い、画面の動きを止めない
  const src = `onmessage=async(e)=>{const {id,url,a}=e.data;try{const b=await createImageBitmap(await (await fetch(url,{mode:'cors'})).blob()),w=b.width,h=Math.min(b.height,w/a),sw=Math.min(w,h*a),W=1024,H=Math.round(1024/a),c=new OffscreenCanvas(W,H),x=c.getContext('2d');x.imageSmoothingQuality='high';x.translate(0,H);x.scale(1,-1);x.drawImage(b,(w-sw)/2,0,sw,h,0,0,W,H);const q=new OffscreenCanvas(1,1).getContext('2d',{willReadFrequently:true});q.drawImage(c,0,0,1,1);const d=[...q.getImageData(0,0,1,1).data],m=c.transferToImageBitmap();postMessage({id,m,d},[m]);}catch(x){postMessage({id})}}`;
  let wk = null, no = 0; const wait = {}; const ask = (url) => new Promise((ok) => { if (!wk) { wk = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); wk.onmessage = (e) => { wait[e.data.id]?.(e.data); delete wait[e.data.id]; }; } wait[++no] = ok; wk.postMessage({ id: no, url: new URL(url, location.href).href, a: W / H }); });
  async function load(s) {
    s.asked = true; try {
      const { m, d } = await ask(s.w.image); if (!m) throw 0; s.col.setRGB(d[0] / 255, d[1] / 255, d[2] / 255, THREE.SRGBColorSpace).lerp(C('#dfe6dc'), .25);
      const t = new THREE.Texture(m); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; R.initTexture(t); s.tex = t; s.m.emissiveMap = t; s.at = U.uTime.value;
    } catch (e) { s.failed = true; }
  }
  return {
    group: g, extra: [], screens: scr, vis: (t) => (t > 16.89 && t < 18.3) || t > T.city, hover: null,
    prefetch(t) { if (!this.q && t > 12) { this.q = 1; const run = async () => { for (const s of scr) if (!s.asked) await load(s); }; run(); run(); } }, // 近づく前に2枚ずつ順番に読む
    update(t, dt, time, st) {
      const near = [];
      const far = t > T.city; pil.visible = !far; scr.forEach((s, i) => { s.g.rotation.y = far ? -.38 : s.ry;
        const ti = hallT(i)[0] + (i < HALL_BIG ? .02 : 0);
        let on = far ? st.lit(s.pos) : i ? smooth(ti - .13, ti - .06, t) * (i === HALL_N - 1 ? 1 - smooth(17.89, 17.93, t) : 1) : smooth(17.32, 17.48, t); if (!far && i < HALL_BIG) on = Math.max(on, smooth(16.86, 16.93, t) * (.34 - .2 * smooth(17.3, 17.44, t))); s.lit = lerp(s.lit, on * (s.tex ? 1 : 0), 1 - Math.exp(-dt * 5));
        s.m.emissiveIntensity = s.lit * (this.hover === s ? 1.04 : .9); s.foot.material.emissiveIntensity = s.lit * .7; near.push([s.lit * Math.max(0, 1 - Math.abs(t - ti) * 6), s]);
      });
      near.sort((a, b) => b[0] - a[0]); L.forEach((l, i) => { const [k, s] = near[i] || [0]; l.intensity = far ? 0 : (k || 0) * 50; if (s) { l.position.copy(s.pos).addScaledVector(s.n, 5.5); l.position.y = 5; l.color.copy(s.col); } });
    },
  };
}

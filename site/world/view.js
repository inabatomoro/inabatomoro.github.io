// 画面の組み方の状態。main.js と world/index.js が view() で測り、3Dの側は読むだけ（three.js に依存しない）
// m: スマホ・タブレット（縦長 p、または横向きで低い画面 l）。どちらでもなければPCで、ここの値は使われない
export const V = {
  m: false, p: false, l: false, W: 0, H: 0, svh: 0, head: 72, safe: 0,
  stage: [[0, 400], [30, 400]], // [場面の時間, 3Dの主役を収める範囲の下端(px)]
  door: { cy: 0, h: [] }, // 扉の板の中心の高さと、5つの板の高さ(px)
  fv: { y: 0, s: 52 }, // 最初の画面で弾むカーソルの中心(px)と大きさ
  map: { top: 0, pan: 0, pts: [] }, // 見取り図の題名の下端(px)と、下へ送った分(px)、札の位置
  cam: {}, // いまの画角（portrait.js が書く）
};
const P = matchMedia('(orientation:portrait) and (max-width:1199px),(max-width:767px) and (min-height:431px)'), L = matchMedia('(orientation:landscape) and (max-height:430px)'); // sp.css と同じ条件
const pr = [['100svh', 's'], ['100lvh', 'l'], ['env(safe-area-inset-bottom,0px)', 'b']].map(([h]) => { const e = document.createElement('i'); e.style.cssText = `position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none;height:${h}`; e.setAttribute('aria-hidden', 'true'); document.body.append(e); return e; });
// スマホの高さは、アドレスバーの出入りで変わらない値（svh・lvh）で持つ。変わったかどうかを返す
export function view() {
  const o = [V.p, V.l, V.W, V.H, V.svh, V.safe].join(); V.p = P.matches; V.l = !V.p && L.matches; V.m = V.p || V.l;
  V.W = V.m ? document.documentElement.clientWidth : innerWidth; [V.svh, V.H, V.safe] = V.m ? pr.map((e) => e.offsetHeight) : [innerHeight, innerHeight, 0]; V.head = V.m ? document.querySelector('.head').offsetHeight : 72;
  return o !== [V.p, V.l, V.W, V.H, V.svh, V.safe].join();
}
export function stageAt(t) {
  const S = V.stage; let i = 0; while (i < S.length - 2 && t > S[i + 1][0]) i++;
  const [a, p] = S[i], [b, q] = S[i + 1], k = Math.min(1, Math.max(0, (t - a) / Math.max(1e-6, b - a))); return p + (q - p) * k * k * (3 - 2 * k);
}
// 見取り図（縦長）: x の中心、始まりの z、道の幅、画面で見た長さ（どちらも m）、題名との間(px)
export const MSP = { cx: 50, z0: -130, y: 1.2, w: 47, len: 76, tag: 52 };
export function mapFit() { const free = V.svh - V.map.top - MSP.tag - 14, s = Math.min((V.W - 16) / (MSP.w + 1), free * 1.3 / MSP.len); return { s, pan: Math.max(0, MSP.len * s - free) }; }
view();

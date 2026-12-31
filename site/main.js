// 文字の層（実績・お知らせ・ナビ）と、スクロール位置→場面の時間 t の変換
import { V, view, mapFit } from './world/view.js';
import { T, WORRY, WORRY_END, KIND, GATE_T, NAV, hallT, D, DC, DO, CAN, ROW, ONE, WK, PANE, VAL, FEE } from './world/time.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const el = (t, p = {}, ...c) => { const e = Object.assign(document.createElement(t), p); e.append(...c); return e; };

/* ---------- 実績 ---------- */
const HALL = ['daiyon.jp', 'femtech-shinsaibashi.com/home', 'femtech-shinsaibashi.com/', 'www.smart-engineer.co.jp'];
const FIRST = [...HALL, 'www.h-o-m-e-y.com', 'kyoshin-kogyo.net', 'mirai-kobe', 'kamigou-ah.com']; // 一覧で最初から見せる8件。残りはボタンで開く
const NAMES = { 'www.h-o-m-e-y.com': '株式会社HOMEY', 'remote-sales': '未経験から始める在宅セールス', 'leala.ai': 'LEALA（製品紹介サイト）', 'lifes-home.com': 'Life’s Home', 'hayashi-komon2': '林顧問-2軍-', 'skill-hacks.co.jp/vigor': 'Vigor' };
const nameOf = (w) => { for (const k in NAMES) if (w.url.includes(k)) return NAMES[k]; return w.title.split(/[|｜]/)[0].trim(); };
const noteOf = (w) => [w.design, w.notes].filter((s) => /のみ/.test(s || '')).join('、');
const data = async (u) => (await fetch(u)).json();
const same = (w) => !w.client || w.client.replace(/'/g, '’') === w.name;
async function works() {
  const [a, b] = await Promise.all([data('site/works-latest.json').catch(() => []), data('works.json')]);
  const all = [...a.map((w) => ({ ...w, image: 'site/' + w.image })), ...b.filter((w) => !w.hidden).map((w) => ({ ...w, image: w.thumb || w.image }))].map((w) => ({ ...w, name: nameOf(w), note: noteOf(w) }));
  const tagOf = (w) => w.name + (w.kind && all.filter((x) => x.name === w.name).length > 1 ? `（${w.kind}）` : ''); all.forEach((w) => { w.tag = tagOf(w); }); // 計測の目印。同じ名前の実績が2件ある時だけ種類も付ける
  const pick = (ks) => ks.map((k) => all.find((w) => (k.endsWith('/') ? w.url.endsWith(k) : w.url.includes(k)))).filter(Boolean), hall = pick(HALL), first = pick(FIRST);
  // 通路: 画面の反対側に名前を置く。画面の前に来た時だけ出す
  const pin = $('#hall .hall__pin'); let y = 0; hall.forEach((w, i) => {
    const cap = el('div', { className: 'cap' + (i % 2 ? ' cap--r' : '') }, el('h3', {}, ...w.name.split(/(?=フェムテック)/).flatMap((s, i) => (i ? [el('span', { className: 'wb wb--on' }), s] : [s])))); if (w.kind) cap.append(el('p', { className: 'cap__kind', textContent: w.kind })); if (!same(w)) cap.append(el('p', { textContent: w.client })); const go = el('a', { href: w.url, target: '_blank', rel: 'noopener', textContent: 'サイトを見る' }); go.dataset.work = tagOf(w); cap.append(go); pin.append(cap);
    const [t0, t1] = hallT(i), big = i < 3; for (const [t, d] of [[t0, 0], [t1, big ? 32 : 17]]) { const m = el('i', { className: 'mk' }); m.dataset.t = t; m.style.setProperty('--y', y + d + 'vh'); $('#hall').append(m); } y += big ? 66 : 55;
  }); $('#hall').style.height = y + 32 + 'vh';
  const view = $('#works-view'), ul = $('#works-list'), more = $('#works-more'), btn = $('#works-btn'); let cur = null;
  const show = (a, w) => { if (cur === a) return; cur?.classList.remove('on'); cur = a; a.classList.add('on'); view.classList.remove('ok'); const s = w.image; view.onload = () => { if (view.dataset.s === s) view.classList.add('ok'); }; view.dataset.s = s; view.src = s; };
  const row = (w, to) => { const a = el('a', { href: w.url, target: '_blank', rel: 'noopener' }, el('b', { textContent: w.name }), el('span', { textContent: w.kind || (same(w) ? '' : w.client) })); a.dataset.work = w.tag; if (w.note) a.firstChild.append(el('small', { textContent: w.note })); a.addEventListener('pointerenter', () => show(a, w)); a.addEventListener('focus', () => show(a, w)); to.append(el('li', {}, a)); };
  first.forEach((w) => row(w, ul)); all.filter((w) => !first.includes(w)).forEach((w) => row(w, more));
  btn.addEventListener('click', () => { const o = more.hidden; more.hidden = !o; btn.setAttribute('aria-expanded', o); btn.textContent = o ? '一覧を閉じる' : 'すべての実績を見る'; if (!o && btn.getBoundingClientRect().top < 0) ul.scrollIntoView({ block: 'center' }); measure(); tCur = mapT(scrollY); });
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); if (!cur) show(ul.querySelector('a'), first[0]); } }, { rootMargin: '300px' }).observe(ul);
  return hall;
}
async function news() {
  const say = (s) => s.replace(/Webサイト|WEBサイト|ウェブサイト/g, 'ホームページ'), list = (await data('news.json')).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 2);
  list.forEach((n) => { const d = el('details', {}, el('summary', {}, el('time', { textContent: n.date, dateTime: n.date.replace(/\./g, '-') }), el('span', { textContent: say(n.title) }))); const b = el('div', { className: 'news__body' }); b.innerHTML = say(n.content); d.append(b); d.addEventListener('toggle', () => measure()); $('#news-list').append(d); });
}

/* ---------- 位置→t ---------- */
// 中央の扉: 文字は画面に固定し、場面の時間で出し入れする。目印の高さは扉の上端から（vh）
const mk = (e, t, y) => { const m = el('i', { className: 'mk' }); m.dataset.t = t; m.style.setProperty('--y', y + 'vh'); e.append(m); }, doors = $$('.door[data-door]'), bigs = $$('.door--big');
doors.forEach((e, i) => { mk(e, D[i], -27); mk(e, D[i] + DC, 14); mk(e, D[i] + DO, 52); }); const BIG = { can: [CAN, -28, 110], one: [ONE, -26, 74], works: [WK, -26, 44] }; bigs.forEach((e) => { const [t, a, b] = BIG[e.dataset.big]; mk(e, t[0], a); mk(e, t[1], b); });
for (const b of $$('[data-s]')) [b.dataset.t, b.dataset.t2] = T[b.dataset.s]; for (const m of $$('[data-k]')) m.dataset.t = T[m.dataset.k][m.dataset.j];
let K = [[0, 0], [1, 13]], pageH = 0;
function measure() { // 各ブロックの実測位置をキーフレームにする。文章量が変わってもずれない
  layout(); const vh = V.svh, max = root.scrollHeight - V.H, top = (e) => e.getBoundingClientRect().top + scrollY; const k = []; pageH = root.scrollHeight;
  for (const b of $$('[data-t]')) { const y = top(b); k.push([y, +b.dataset.t]); if (b.dataset.t2) k.push([Math.max(y + 1, y + b.offsetHeight - vh), +b.dataset.t2]); }
  if (V.p && world) fee.forEach((e, i) => { if (i) k.push([top(e) - vh * .66, FEE[i] + .03]); }); // 料金の目安: 読んでいる行に合わせて、窓口を1つずつ
  k.sort((a, b) => a[1] - b[1]); K = [[0, 0]]; for (const [y, t] of k) { const l = K[K.length - 1]; if (t <= l[1]) continue; K.push([clamp(Math.max(y, l[0] + 1), 0, max), t]); } K[K.length - 1][0] = Math.min(K[K.length - 1][0], max); if (world) reach();
}
const mapT = (y) => { let i = 0; while (i < K.length - 2 && y > K[i + 1][0]) i++; const [a, s] = K[i], [b, e] = K[i + 1]; return s + (e - s) * clamp((y - a) / Math.max(1, b - a)); };

const yOf = (t) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][1]) i++; const [a, s] = K[i], [b, e] = K[i + 1]; return a + (b - a) * clamp((t - s) / (e - s)); };

/* ---------- ナビと、読み進めた所の強調 ---------- */
const DOOR = ['system', 'site', 'film', 'inhouse', 'ai'], HEADS = ['can', ...DOOR, 'works', 'value', 'flow', 'price', 'company', 'contact'].map((id) => document.getElementById(id));
let footIn = false; new IntersectionObserver(([e]) => { footIn = e.isIntersecting; if (footIn) progEl.classList.remove('show'); }).observe($('.foot')); // 右の現在地の名前を、フッターのリンクに重ねない
const progEl = $('.prog'), prog = $$('.prog a'), navs = $$('.head__nav a'), steps = $$('#steps li'), wl = $$('#worry-list li'), we = $('#worry-end'), panes = $$('.panes').map((e) => ({ e, a: [...e.children], t: PANE[e.dataset.p], i: -2 })), kinds = $$('#kinds > article'), tabsEl = $('#kind-tabs'), tabs = $$('#kind-tabs a'), rows = $$('#map li'), fee = $$('#fee > li'), why = $$('#why > div'), scr = $('.scroll'); let caps = [], cur = -1;
const now = (as, i) => as.forEach((a, j) => (j === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
const tags = $$('#map h3, #map li, #map .map__more'); let tagH = 34;
const pins = doors.map((e) => ({ pin: $('.door__pin', e), q: $('.door__q', e), a: $('.door__a', e) })), bpins = bigs.map((e) => [$('.door__pin', e), BIG[e.dataset.big][0]]);
function shards() { // 問いの文字を1字ずつに分けておき、押された所から外へ飛ばす。読み上げ用の文はそのまま残す
  let n = 7; const r = () => ((n = (n * 16807) % 2147483647) / 2147483647); pins.forEach(({ q }) => { const say = el('span', { className: 'vh', textContent: q.textContent }), v = el('span'); v.setAttribute('aria-hidden', 'true'); for (const c of [...q.childNodes]) if (c.nodeType === 3) for (const x of c.data.trim()) { const s = el('b', { textContent: x }); s.style.cssText = `--x:${(r() - .5).toFixed(2)};--y:${(r() - .6).toFixed(2)};--r:${((r() - .5) * 260).toFixed(0)}deg;--z:${(.6 + r() * 2.2).toFixed(2)}`; v.append(s); } else v.append(c); q.replaceChildren(say, v); const w = v.getBoundingClientRect(); $$('b', v).forEach((b) => { const k = b.getBoundingClientRect(); b.style.setProperty('--x', (((k.left + k.width / 2) - (w.left + w.width / 2)) / Math.max(1, w.width) * 1.7 + +b.style.getPropertyValue('--x') * .5).toFixed(2)); }); });
}
const set = (e, c, v) => { if (e['_' + c] !== v) { e['_' + c] = v; e.classList.toggle(c, v); } };
function mark(t) {
  let i = 0; while (i < NAV.length - 1 && t >= NAV[i + 1][1]) i++; if (i !== cur) { cur = i; now(prog, i); progEl.classList.toggle('show', !footIn); clearTimeout(mark.p); mark.p = setTimeout(() => progEl.classList.remove('show'), 1700); }
  const y = scrollY + V.svh * .4; let h = ''; for (const e of HEADS) if (e.offsetTop <= y) h = e.id; h = DOOR.includes(h) ? 'can' : h; if (mark.h !== h) { mark.h = h; now(navs, navs.findIndex((a) => a.getAttribute('href') === '#' + h)); }
  let g = 0; steps.forEach((s, i) => { const d = t >= GATE_T[i]; if (d) g = i; s.classList.toggle('done', d); }); steps.forEach((s, i) => set(s, 'now', i === g));
  let w = V.m ? 0 : -1; WORRY.forEach((a, i) => { if (t >= a - .03) w = i; }); if (t >= WORRY_END) w = 5; wl.forEach((e, i) => { e.classList.toggle('on', i === w); e.classList.toggle('past', i < w); }); we.classList.toggle('on', w === 5);
  for (const p of panes) { let k = -1; p.t.forEach((a, i) => { if (t >= a) k = i; }); if (k !== p.i) { p.i = k; p.a.forEach((e, i) => e.classList.toggle('on', i === k)); if (p.e.id === 'kinds') { now(tabs, k - 2); tabsEl.classList.toggle('on', k > 0 && k < 7); if (V.m) p.e.style.setProperty('--at', tabs[k - 2] ? k - 2 : -4); if (V.m && tabs[k - 2]) { const a = tabs[k - 2]; tabsEl.scrollTo({ left: a.offsetLeft - tabsEl.offsetLeft - (tabsEl.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' }); } } } }
  caps.forEach((e, i) => { const [a, b] = hallT(i); e.classList.toggle('on', t > a - .014 && t < b + .014); });
  rows.forEach((e, i) => set(e, 'on', t >= ROW[i])); const nth = (a, d) => a.reduce((v, x, i) => (t >= x - d ? i : v), 0); [[why, Math.max(V.m ? 0 : -1, nth(VAL, .06))], [fee, nth(FEE, 0)]].forEach(([l, v]) => l.forEach((e, i) => set(e, 'on', i === v))); set(scr, 'off', t > .03);
  if (!world) return; const yn = yOf(t), up = (e, t1) => { const d = Math.max(0, yn - yOf(t1)); if (e._d !== d) { e._d = d; e.style.transform = d ? `translate3d(0,${-d.toFixed(1)}px,0)` : ''; } }; mid = midY = 0;
  pins.forEach(({ pin, q, a }, i) => { const u = t - D[i], on = u > -.035 && u < DO + .3; set(pin, 'on', on); if (!on) return; const k = clamp((u - DC) / .085); if (q._k !== k) { q._k = k; q.style.setProperty('--k', (1 - (1 - k) ** 2).toFixed(3)); } set(q, 'on', u > -.02 && k < 1); const v = u > DC + .028; set(a, 'on', v); up(pin, D[i] + DO); midY = pin._d / V.H; if (V.p) pin.style.opacity = clamp(1 - pin._d / 170).toFixed(2); mid = v ? clamp((.78 - midY) / .2) : .35 * clamp((u + .035) / .03); });
  bpins.forEach(([pin, [t0, t1]]) => { const on = t > t0 - .02 && t < t1 + .3; set(pin, 'on', on); if (on) { up(pin, t1); const big = pin.parentElement.dataset.big; if (big === 'can') pin.style.opacity = clamp(1 - (t - 3.935) / .02).toFixed(2); else if (V.p) pin.style.opacity = clamp(1 - pin._d / 170).toFixed(2); if (big === 'can' && V.p) { V.map.pts.forEach(([x, y], i, a) => { if (i === 6 || i === 8) y = a[i - 1][1] + tagH; tags[i].style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; }); $('.big__in', pin).style.transform = V.map.pan > .5 ? `translate3d(0,${-V.map.pan.toFixed(1)}px,0)` : ''; } if (big === 'works') { midY = pin._d / V.H; mid = clamp((.78 - midY) / .2); } } });
}
let mid = 0, midY = 0;
let warp = 0; const stop = () => { if (warp) cancelAnimationFrame(warp); warp = 0; }; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((e) => addEventListener(e, stop, { passive: true }));
function go(id, focus = true) { // 目的の場面まで道の上を高速で飛ぶ
  const s = document.getElementById(id); if (!s) return; stop(); const kn = kinds.indexOf(s), dn = DOOR.indexOf(id), to = kn >= 0 ? PANE.site[kn + 2] + .05 : dn >= 0 ? D[dn] + DC + .08 : id === 'can' ? 3.84 : id === 'works' ? WK[0] + .08 : 0, y1 = id === 'top' ? 0 : to && world ? yOf(to) : Math.min(s.getBoundingClientRect().top + scrollY + 1, root.scrollHeight - V.H), y0 = scrollY; const end = () => { warp = 0; if (focus) ((kn < 0 && s.querySelector('[tabindex="-1"]')) || $('#main'))?.focus?.({ preventScroll: true }); history.replaceState(null, '', id === 'top' ? location.pathname : '#' + id); };
  if (!world || reduce) { scrollTo(0, y1); return end(); } const d = clamp(700 + 620 * Math.sqrt(Math.abs(mapT(y1) - mapT(y0))), 700, 2700), t0 = performance.now(); const f = (n) => { const k = clamp((n - t0) / d), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; scrollTo(0, y0 + (y1 - y0) * e); if (k < 1) warp = requestAnimationFrame(f); else end(); }; warp = requestAnimationFrame(f);
}
/* ---------- メニュー（スマホ・タブレット） ---------- */
const mb = $('#menu-btn'), menu = $('#menu'), rest = [$('#main'), $('.foot'), $('.prog')]; function nav(o, back = true) {
  if (root.classList.contains('menu') === o) return; root.classList.toggle('menu', o); mb.setAttribute('aria-expanded', o); mb.setAttribute('aria-label', o ? 'メニューを閉じる' : 'メニューを開く'); rest.forEach((e) => { e.inert = o; }); if (o) $('a', menu).focus({ preventScroll: true }); else if (back) mb.focus({ preventScroll: true });
}
mb.addEventListener('click', () => nav(!root.classList.contains('menu'))); menu.addEventListener('click', (e) => { if (e.target.closest('a')) nav(false, false); });
addEventListener('keydown', (e) => { if (!root.classList.contains('menu')) return; if (e.key === 'Escape') nav(false); if (e.key === 'Tab') { const f = [...$$('.head a, .head button')].filter((x) => x.offsetParent), i = f.indexOf(document.activeElement), n = e.shiftKey ? i - 1 : i + 1; if (n < 0 || n >= f.length) { e.preventDefault(); f[(n + f.length) % f.length].focus(); } } });
matchMedia('(max-width:1023px)').addEventListener('change', (e) => { if (!e.matches) nav(false, false); });

/* ---------- メール ---------- */
const ADDR = 'info@studio-works.jp', MAIL = `mailto:${ADDR}?subject=${encodeURIComponent('お問い合わせ')}`, tbox = $('#toast'); let tt = 0;
async function copy(b) { let ok = false; try { await navigator.clipboard.writeText(ADDR); ok = true; } catch { const i = el('textarea', { value: ADDR, readOnly: true }); i.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(i); i.select(); ok = document.execCommand('copy'); i.remove(); b.focus({ preventScroll: true }); } if (!ok) return; b.classList.add('ok'); b.textContent = $('#say').textContent = 'コピーしました'; clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove('ok'); b.textContent = 'コピー'; $('#say').textContent = ''; }, 2200); }
function toast() { // メールソフトが開かない人への案内。下に出し、文字やボタンに重なる時だけ上へ移す
  const cp = el('button', { type: 'button', className: 'copy', textContent: 'コピー' }); cp.dataset.copy = 'toast'; const x = el('button', { type: 'button', className: 'toast__x' }); x.setAttribute('aria-label', '案内を閉じる'); const off = () => { clearTimeout(tt); tbox.replaceChildren(); tbox.classList.remove('up'); }, wait = (ms) => { clearTimeout(tt); tt = setTimeout(off, ms); }; x.addEventListener('click', off);
  tbox.classList.remove('up'); tbox.replaceChildren(el('p', {}, 'メールが開かないときは', el('span', { className: 'wb wb--on' }), ADDR, el('span', { className: 'wb wb--on' }), 'へお送りください。'), cp, x); const r = tbox.getBoundingClientRect(), hit = $$('main h1, main h2, main h3, main p, main li, main small, main a, main button, .foot a, .foot small').some((e) => { const q = e.getBoundingClientRect(); return q.width && q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top && getComputedStyle(e).visibility !== 'hidden'; }); tbox.classList.toggle('up', hit); wait(9000); tbox.onpointerenter = tbox.onfocusin = () => clearTimeout(tt); tbox.onpointerleave = tbox.onfocusout = () => wait(5000);
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-copy]'); if (b) return copy(b); if (e.target.closest('a[href^="mailto:"]')) toast(); });
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a && !e.metaKey && !e.ctrlKey) { e.preventDefault(); go(a.getAttribute('href').slice(1) === 'main' ? 'top' : a.getAttribute('href').slice(1)); } });

/* ---------- 3D ---------- */
// 文字が画面に残っている間は、その側だけ3Dを暗く落として読みやすさを保つ
let blocks = null; function reach() { // 文字が実際に届いている右端（左端からの幅）。陰はそこまでにする
  const rg = document.createRange(); blocks = $$('.beat__in > .col, .flow__pin > .col, .list__rows, .beat--flow > .col, .hall__pin').map((e) => ({ e, parts: [...e.children].flatMap((c) => (c.matches('.panes') ? [...c.children] : [c])).filter((c) => !c.hidden).map((c) => { rg.selectNodeContents(c); const x = c.getBoundingClientRect().left; let r = 0; for (const q of rg.getClientRects()) if (q.width) r = Math.max(r, q.right - x); return [c, e.matches('.list__rows') ? e.offsetWidth : V.m && c === tabsEl ? c.offsetWidth : c.matches('.cap') ? r - innerWidth * .035 : r]; }) }));
}
function cover() {
  if (V.p) return veil(); if (!blocks) reach(); let l = 0, w = 0, top = 1e4, bot = 0; const vh = V.H; for (const { e, parts } of blocks) { const b = e.getBoundingClientRect(); if (b.bottom < V.head || b.top > vh) continue; for (const [c, r] of parts) { if ((c.matches('.pane, .cap') && !c.matches('.on')) || (c === tabsEl && !c.matches('.on'))) continue; const q = c.getBoundingClientRect(); if (q.left > innerWidth / 2) continue; const t = Math.max(V.head, q.top), u = Math.min(vh, q.bottom), k = clamp((u - t) / 22); if (!k) continue; l = Math.max(l, k); top = Math.min(top, t); bot = Math.max(bot, u); w = Math.max(w, k * (q.left + r) / innerWidth); } }
  Object.assign(world.cover, { l, r: 0, w, m: mid, y: midY, ...(bot ? { b: 1 - bot / vh, t: 1 - top / vh } : {}) });
}
// 縦長の画面: 文字は下、3Dは上。文字の帯だけを幅いっぱいに暗くし、上へ抜ける文字は3Dに重なる前に消す
function veil() {
  let l = 0, top = 1e4, bot = 0; const fade = 72; for (const { e, line, u } of bands) { const b = e.getBoundingClientRect(); if (b.bottom < V.head - 200 || b.top > V.H) continue; for (const c of u) { if (c.matches('.cap:not(.on)')) continue; const q = c.getBoundingClientRect(); if (!q.height || (e === bands[0].e && c.matches('.btn--sub, li') && q.top > V.svh - 60)) continue; /* 最初の画面: 下で弾むカーソルは暗くしない */ const tall = line && q.height > 110, o = tall ? clamp((q.bottom - line + fade - 30) / 40) : line ? clamp((q.top - line + fade) / fade) : 1; if (tall) { const a = Math.round(line - q.top); if (c._m !== a) { c._m = a; for (const x of c.matches('tr') ? c.children : [c]) x.style.webkitMaskImage = x.style.maskImage = a > 0 ? `linear-gradient(transparent ${a - fade}px,#000 ${a}px)` : ''; } } /* 背の高い行は、行ごと消さずに上の端だけを薄くする */ if (c._o !== o) { c._o = o; c.style.opacity = o < 1 ? o.toFixed(2) : ''; c.style.visibility = o < .02 ? 'hidden' : ''; } if (q.top > V.H || q.bottom < V.head || o < .05) continue; l = Math.max(l, o * clamp((V.H - q.top) / 50)); top = Math.min(top, tall ? Math.max(q.top, line - fade * .6) : q.top + (1 - o) * 70); bot = Math.max(bot, q.bottom); } }
  for (const p of [...pins.map((p) => [p.pin, p.a, p.a]), ...bpins.map(([p]) => [p, $('.big__in', p), p])]) if (p[0]._on && (p[2]._on)) { const q = p[1].getBoundingClientRect(), o = +(p[0].style.opacity || 1); if (o > .05 && p[0].parentElement.dataset.big !== 'can') { l = Math.max(l, o); top = Math.min(top, q.top); bot = V.H; } }
  Object.assign(world.cover, { l, r: 0, w: 2, m: 0, y: 0, ...(bot ? { b: tCur < .3 ? 1 - (bot - (tCur < .02 ? 62 : 0)) / V.H : -.2, t: 1 - (top - 10) / V.H } : {}) });
}
let bands = [], laid = ''; function layout() { // 縦長・横向きのスマホ: 文字の始まる高さと、画面より長い文章の送り方を決める
  const put = (e, o) => { for (const k in o) e.style.setProperty(k, o[k]); }, bs = $$('.beat__in, .flow__pin'), ds = $$('.door__a, .big__in'), mode = root.classList.contains('no3d') ? '' : V.p ? 'p' : V.l ? 'l' : ''; if (mode !== laid) { if (laid) { [...bs, ...ds].forEach((e) => put(e, { '--y0': '', '--stick': '' })); bands.forEach(({ u }) => u.forEach((c) => { c._o = 1; c.style.opacity = c.style.visibility = ''; })); bands = []; [...tags, ...$$('.big__in'), ...pins.map((p) => p.pin), ...bpins.map(([p]) => p)].forEach((e) => { e.style.transform = e.style.opacity = ''; e._d = 0; }); } laid = mode; blocks = null; } if (!mode) return;
  { const p = steps.map((s) => { const e = $('p', s); e.style.cssText = 'height:auto;position:relative'; const h = e.offsetHeight; e.style.cssText = ''; return h; }); put(root, { '--step': Math.max(...p) + 6 + 'px' }); }
  const { svh, head } = V, pad = 24 + V.safe, S = []; bands = []; const lo = V.p ? head + (svh - head) * .31 : head + 8, hi = V.p ? svh * .61 : svh; for (const e of bs) {
    const c = $('.col', e); if (!c) continue; const host = e.parentElement, k = host.dataset.s || 'flow', h = c.offsetHeight; let y = clamp(svh - pad - h, V.p && c.contains(tabsEl) ? head + (svh - head) * .17 : lo, hi); /* 切り替えボタンは送らずに、いつも全部見せる */ if (V.l) y = Math.max(lo, (svh + head - h) / 2 - 4);
    if (k === 'top' && V.p) { const g = $('small', c).getBoundingClientRect().bottom - c.getBoundingClientRect().top; y = Math.max(head + 100, svh - g - 104 - V.safe); V.fv.y = y + g + 47; put($('.scroll', e), { top: V.fv.y - 14 + 'px' }); }
    if (k === 'price' && V.p) y = Math.max(y, svh * .42); put(e, { '--y0': y + 'px', '--stick': Math.min(0, svh - y - h - pad) + 'px' }); if (!V.p) continue;
    const line = y - 6; bands.push({ e: c, line: c.contains(tabsEl) ? line + Math.min(0, svh - y - h - pad) : line, u: [...c.children].flatMap((q) => (q.matches('.fee,.news,.biz') ? [...q.children] : q.matches('table') ? $$('tr', q) : q.matches('.acts') ? [...q.children] : [q])) }); const [a, b] = T[k]; S.push([a, line], [b, line]);
  }
  if (!V.p) return; const fit = (e) => { const y = clamp(svh - pad - e.offsetHeight - (svh - head) * .06, lo, svh * .58); put(e, { '--y0': y + 'px' }); return y - 10; };
  pins.forEach(({ q, a }, i) => { V.door.h[i] = q.offsetHeight + 84; const y = fit(a); S.push([D[i] + .02, y], [D[i] + DO, y]); }); V.door.cy = Math.round(head + (svh - head) * .42); put(root, { '--door': V.door.cy + 'px' });
  bpins.forEach(([p, [a, b]]) => { const e = $('.big__in', p); if (p.parentElement.dataset.big === 'can') { V.map.top = head + 14 + e.offsetHeight; put(root, { '--mu': mapFit().s.toFixed(2) }); tagH = tags[5].offsetHeight + 2; S.push([a, svh * .9], [b, svh * .9]); } else { const y = fit(e); S.push([a, y], [b, y]); } });
  caps.forEach((c, i) => { const y = svh - pad - c.offsetHeight - 16; hallT(i).forEach((t) => S.push([t, y])); }); bands.push({ e: $('.hall__pin'), line: 0, u: caps }, { e: $('.list__rows'), line: 0, u: [$('.list__rows')] }); S.push([T.list[0], svh * .5], [.4, bands[0].line], [.52, svh * .72], [.7, svh * .72]);
  V.stage = S.sort((a, b) => a[0] - b[0]);
}
let world = null, tCur = 0, raf = 0, last = 0, fpsN = [], over = null;
const canGL = () => { try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch { return false; } };
function loop(n) {
  raf = requestAnimationFrame(loop); const raw = last ? (n - last) / 1000 : 1 / 60, dt = clamp(raw, .001, .05); last = n; if (root.scrollHeight !== pageH) measure();
  const T = mapT(scrollY); const j = Math.abs(T - tCur); tCur += (T - tCur) * (1 - Math.exp(-dt * (j > 1.2 ? 9 : 5.2))); if (Math.abs(T - tCur) < 1e-5) tCur = T; cover(); world.frame(tCur, dt); mark(tCur);
  if (raw < .25) { fpsN.push(raw); if (fpsN.length > 90) fpsN.shift(); } tune();
}
let hot = 0, tuned = 0, was = null; function tune() { // 重い時だけ段階的に画質を下げる
  if (was?.lock || fpsN.length < 90 || !world.ready || performance.now() < tuned || document.hidden) return; const a = [...fpsN].sort((x, y) => x - y)[45]; if (V.m && was && a > 1 / 48 && a > was.a * .92) { world.setTier(was.tier); was.lock = true; return; } /* 低電力モードなど、画質を下げても速くならない時は元に戻してやめる */ if (a > 1 / 48) { if (++hot > 45 && world.tier() < 3) { was = { a, tier: world.tier() }; world.setTier(world.tier() + 1); hot = 0; fpsN = []; tuned = performance.now() + 2500; } } else hot = 0;
}
let resized = false, turn = null; addEventListener('resize', () => { const m = V.m; if (view()) { resized = true; if (m || V.m) turn ??= tCur; } }); // 3Dの側も同じ値を見るので、ここで先に測る
function flat() { // 3Dが出せない・途中で止まった時: 文字だけの表示に切り替え、読んでいた所へ戻す
  cancelAnimationFrame(raf); stop(); const at = world && $$('h2').filter((e) => e.closest('.sec').getBoundingClientRect().top < V.svh * .5).pop(); world = null; root.style.cursor = ''; root.classList.remove('has3d'); root.classList.add('no3d'); measure(); pins.forEach(({ pin, q }) => { pin.style.cssText = ''; q.style.removeProperty('--k'); }); bpins.forEach(([p]) => { p.style.cssText = ''; }); mark(0); if (at) at.scrollIntoView({ block: 'start' });
}
async function boot() {
  const hall = await works().catch(() => { $('#works-btn').style.display = 'none'; $('#works-list').replaceChildren(el('li', { textContent: '実績を読み込めませんでした。時間をおいて、もう一度お開きください。' })); return []; }); await news().catch(() => {}); measure();
  if (reduce || !canGL()) return flat();
  try {
    const { createWorld } = await Promise.race([import('./world/index.js'), new Promise((_, no) => setTimeout(no, 15000, new Error('3Dの読み込みが15秒で終わらなかった')))]); caps = $$('.cap'); shards(); world = await createWorld($('#world'), hall); root.classList.add('has3d'); measure(); tCur = mapT(scrollY); if (tCur > .4) world.st.intro = 1; world.frame(tCur, 1 / 60); mark(tCur); raf = requestAnimationFrame(loop);
    if (location.hash.length > 1) { const s = document.getElementById(location.hash.slice(1)); if (s) go(s.id, false); }
  } catch (e) { console.error(e); flat(); return; }
  $('#world').addEventListener('webglcontextlost', (e) => { e.preventDefault(); flat(); });
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); last = 0; if (world && !document.hidden) raf = requestAnimationFrame(loop); });
  addEventListener('resize', () => { if (view() || !V.m || resized) { resized = false; measure(); } if (turn !== null) { const t = turn; turn = null; requestAnimationFrame(() => { if (!world) return; measure(); scrollTo({ top: yOf(t), behavior: 'instant' }); }); } /* 向きを変えても、読んでいた場面にとどまる */ }); document.fonts?.ready.then(measure);
  const free = (e) => !e.target.closest('a,button,summary,input,.cap,.list,.head,.prog,.foot');
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' || !world) return; over = free(e) ? world.pick(e.clientX, e.clientY, tCur) : null; root.style.cursor = over ? 'pointer' : ''; }, { passive: true });
  addEventListener('click', (e) => { if (!world || !free(e)) return; const h = world.pick(e.clientX, e.clientY, tCur); if (h?.url) { document.dispatchEvent(new CustomEvent('sw:work', { detail: h.tag })); open(h.url, '_blank', 'noopener'); } else if (h?.contact) { document.dispatchEvent(new CustomEvent('sw:cta', { detail: '3d' })); location.href = MAIL; toast(); } });
}
window.__sw = {
  jump: (id) => { const s = document.getElementById(id); scrollTo(0, id === 'top' ? 0 : s.getBoundingClientRect().top + scrollY + 1); tCur = mapT(scrollY); }, setProgress: (p) => { scrollTo(0, p * (root.scrollHeight - V.H)); tCur = mapT(scrollY); },
  fps: () => { const a = fpsN.reduce((x, y) => x + y, 0) / Math.max(1, fpsN.length); return { fps: +(1 / a).toFixed(1), worst: +(1 / Math.max(...fpsN)).toFixed(1), tier: world?.tier(), n: fpsN.length }; },
  // 検証用: 場面の時間 t に合わせてスクロールし、落ち着くまで進める
  at: (t, n = 40) => { scrollTo(0, yOf(t)); tCur = mapT(scrollY); cover(); for (let j = 0; j < n; j++) world.frame(tCur, 1 / 60, { draw: j === n - 1 }); mark(tCur); return tCur; },
  t: () => tCur, get world() { return world; }, keys: () => K,
};
boot();

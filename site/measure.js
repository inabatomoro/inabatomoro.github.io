// 計測の目印を dataLayer に送るだけのファイル。送り先（GA4、Clarity）はタグマネージャー側で決める。
// 個人を特定する情報（名前、メールの本文、入力内容）は送らない。
const dl = (window.dataLayer = window.dataLayer || []);
const send = (event, detail) => dl.push({ event, ...detail });

// メールのボタン・リンク、アドレスのコピー、実績のリンク
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('[data-cta],[data-copy],[data-work]');
  if (!a) return;
  const { cta, copy, work } = a.dataset;
  if (cta) send('mail_click', { place: cta });
  else if (copy) send('mail_copy', { place: copy });
  else if (work) send('work_click', { work_name: work });
});
// 3Dのボタンはリンクではないので、ページ側から知らせてもらう
document.addEventListener('sw:cta', (e) => send('mail_click', { place: e.detail || '3d' }));
document.addEventListener('sw:work', (e) => send('work_click', { work_name: e.detail }));

// どの節まで読まれたか。画面の中央に1秒以上あった節だけを、1回の表示につき1度ずつ数える
// （メニューで飛ばした途中の節は数えない）
const seen = new Set(), wait = new Map(), here = new Set();
const start = (target) => {
  const id = target.id;
  clearTimeout(wait.get(id));
  if (seen.has(id) || document.hidden) return;
  wait.set(id, setTimeout(() => {
    if (document.hidden || !here.has(target)) return;
    seen.add(id); send('section_view', { section: id, order: seen.size }); io.unobserve(target); here.delete(target);
  }, 1000));
};
const io = new IntersectionObserver((list) => {
  for (const { target, isIntersecting } of list) {
    if (isIntersecting) { here.add(target); start(target); } else { here.delete(target); clearTimeout(wait.get(target.id)); }
  }
}, { rootMargin: '-50% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach((s) => io.observe(s));
document.addEventListener('visibilitychange', () => here.forEach(start)); // 別のタブから戻ったら数え直す

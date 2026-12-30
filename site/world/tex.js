// 画面の中身・書類・札の絵柄（すべてコードで描く。外部画像は使わない）
import * as THREE from 'three';
import { rng } from './mat.js';
const FONT = '"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN",sans-serif';
const MONO = 'ui-monospace,Menlo,Consolas,monospace';

const GLYPHS = '-./0123456789:_↑→▲★　、。あいうおかがきくげこごさしすずせそたっつてでとどなにのはひぶへほまみむめもよらりるれろわをんイカクコサシジスッテトバビペホミムメュョリルン・ー一上下世中事人今仕付以件企休会佐作信修個備像先入公内再処出制前創力努動務募協印厳取受号合名向告品員問図土在地型域報場売変外大始守定実客容対導届工年広店庫引当形後御悩情成手担指採掲援撻支数文料新方日映更書最月期木未末本来板案棚業概様正歩残水求決沿法注済火理用由申画番発目相知確示社神積第策精納終絵績考聞荷藤行表製要見覧観解計記証話認談請質足車込近送道選部量金鍵長開集電面革鞭順額願顧駐！';
export async function fontsReady() {
  const t = new Promise((r) => setTimeout(r, 3000));
  const f = Promise.all(['500 20px', '700 20px', '900 20px'].map((s) => document.fonts.load(`${s} "Zen Kaku Gothic New"`, GLYPHS)));
  await Promise.race([t, f]).catch(() => {});
}
function canvas(w, h, draw, { srgb = true, aniso = 8 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t;
}
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const txt = (g, s, x, y, font, fill, align = 'left') => { g.font = font; g.fillStyle = fill; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); };

/* ---- 1枚のページの部品割り（単位は3Dの長さ。中心が原点） ---- */
export const SITE = { W: 12, H: 7.2 };

/* ---- 古びたホームページ ---- */
export function oldTex() {
  const M = '"Hiragino Mincho ProN","Yu Mincho","MS PMincho",serif', r = rng(4);
  return canvas(1700, 960, (g, W, H) => {
    g.fillStyle = '#b9b294'; g.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${r() > .5 ? '90,84,60' : '214,208,180'},.10)`; g.fillRect((i % 15) * 114, Math.floor(i / 15) * 160, 114, 160); }
    g.fillStyle = '#4f5c70'; g.fillRect(0, 0, W, 128); g.fillStyle = '#71809a'; g.fillRect(0, 0, W, 20); txt(g, 'ようこそ！　当社のホームページへ', 46, 74, `700 56px ${M}`, '#e6dfb8'); txt(g, '最終更新日　2009年3月2日', W - 40, 84, `400 26px ${M}`, '#d2cda9', 'right');
    g.fillStyle = '#8d8763'; g.fillRect(0, 128, W, 40); txt(g, '★お知らせ★　年末年始の休業について　　★お知らせ★　電話番号が変わりました　　★お知らせ★　駐車場のご案内', 20, 149, `400 24px ${M}`, '#2c2a1c');
    g.fillStyle = '#a49d7c'; g.fillRect(0, 168, 300, H - 168); ['会社概要', '社長あいさつ', '沿革', '製品一覧', '工場案内', '採用情報', '地図', 'リンク集', '掲示板', 'お問い合わせ'].forEach((s, i) => { g.fillStyle = i % 2 ? '#8f8a6c' : '#969071'; g.fillRect(14, 186 + i * 68, 272, 58); g.strokeStyle = '#6d6850'; g.lineWidth = 3; g.strokeRect(14, 186 + i * 68, 272, 58); txt(g, s, 34, 216 + i * 68, `700 30px ${M}`, '#2f3d63'); g.fillStyle = '#2f3d63'; g.fillRect(34, 236 + i * 68, s.length * 30, 2); });
    txt(g, '当社は創業以来、地域のみなさまとともに歩んでまいりました。', 330, 206, `700 30px ${M}`, '#3b2f2a'); const L = 'お客様第一の精神で、品質の向上と、納期の厳守に努めております。今後とも、ご指導ご鞭撻のほど、よろしくお願い申し上げます。';
    for (let i = 0; i < 9; i++) txt(g, (L.slice(i * 5) + L).slice(0, 35), 330, 250 + i * 31, `400 22px ${M}`, '#4a4433');
    g.strokeStyle = '#6d6850'; g.lineWidth = 2; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const x = 330 + j * 196, y = 556 + i * 46; g.fillStyle = i ? (i % 2 ? '#c6c0a4' : '#bbb496') : '#7f8798'; g.fillRect(x, y, 196, 46); g.strokeRect(x, y, 196, 46); txt(g, i ? ['部品', '型番', '仕様', '備考'][j] + '-' + (100 + Math.floor(r() * 800)) : ['品名', '型番', '仕様', '備考'][j], x + 12, y + 24, `400 22px ${M}`, i ? '#3c3829' : '#efe9ca'); }
    // 小さくぼけた写真
    g.fillStyle = '#8b8f7c'; g.fillRect(1160, 190, 300, 190); g.fillStyle = '#6f7466'; g.fillRect(1200, 250, 180, 130); g.fillStyle = '#9ea290'; for (let i = 0; i < 12; i++) g.fillRect(1212 + (i % 4) * 42, 262 + Math.floor(i / 4) * 38, 26, 20); g.strokeStyle = '#e4dfc4'; g.lineWidth = 8; g.strokeRect(1160, 190, 300, 190); txt(g, '▲本社外観', 1160, 404, `400 24px ${M}`, '#3c3829');
    g.fillStyle = '#5c5a50'; g.fillRect(1160, 640, 300, 60); txt(g, '人目のお客様です', 1310, 722, `400 24px ${M}`, '#3c3829', 'center'); '0012873'.split('').forEach((c, i) => txt(g, c, 1186 + i * 42, 672, `700 44px ${MONO}`, '#c9c88a', 'center'));
    g.fillStyle = '#a39c7a'; g.fillRect(1490, 168, 210, H - 168); for (let i = 0; i < 6; i++) { g.fillStyle = ['#7d6f5a', '#6a7280', '#877b52', '#6f7a66', '#80685c', '#6b6f7c'][i]; g.fillRect(1506, 188 + i * 124, 178, 108); txt(g, ['広告', '工事中', '募集中', '新製品', '協力会社', '広告'][i], 1595, 242 + i * 124, `700 34px ${M}`, '#d9d3b2', 'center'); }
    const v = g.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, W * .62); v.addColorStop(0, 'rgba(40,36,20,0)'); v.addColorStop(1, 'rgba(40,36,20,.5)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  });
}
/* ---- 業務の画面: 見積りから入金までが1つの表で見える ---- */
export function adminTex() {
  return canvas(1540, 880, (g, W, H) => {
    g.fillStyle = '#dfe5dc'; g.fillRect(0, 0, W, H); g.fillStyle = '#2b3b30'; g.fillRect(0, 0, 250, H);
    ['見積・請求', '受注', '在庫', '入金', '集計'].forEach((s, i) => { if (!i) { g.fillStyle = '#6fa862'; g.fillRect(0, 118, 250, 76); } txt(g, s, 70, 157 + i * 82, `700 32px ${FONT}`, i ? '#c3d0c4' : '#fff'); g.fillStyle = i ? '#7f9484' : '#fff'; rr(g, 28, 146 + i * 82, 22, 22, 4); });
    txt(g, '見積・請求', 292, 66, `900 46px ${FONT}`, '#18211b'); g.fillStyle = '#5d9a52'; rr(g, 1262, 34, 236, 64, 8); txt(g, '請求書を発行', 1380, 67, `700 30px ${FONT}`, '#fff', 'center');
    g.fillStyle = '#fff'; rr(g, 288, 126, 1212, 716, 10); g.fillStyle = '#eef2ec'; g.fillRect(288, 126, 1212, 70); const X = [322, 660, 960, 1260];
    ['取引先', '見積書', '請求書', '入金'].forEach((s, i) => txt(g, s, X[i], 162, `700 30px ${FONT}`, '#445248'));
    const G = ['#bfe5b5', '#1e4d1a'], Y = ['#ffe7b0', '#6b4a00'], N = ['#e3e9e1', '#33413a'], r = rng(5);
    [[1, 1, 1], [1, 1, 1], [1, 1, 0], [1, 1, 1], [1, 2, 0], [1, 2, 0], [2, 0, 0]].forEach((st, i) => { const y = 244 + i * 90; g.fillStyle = '#e2e8e0'; g.fillRect(314, y + 45, 1160, 2); txt(g, 'ABCDEFG'[i] + '社', 322, y, `700 32px ${FONT}`, '#26332b'); g.fillStyle = '#aab6ac'; rr(g, 400, y - 9, 90 + r() * 90, 18, 5); st.forEach((v, j) => { const c = v === 1 ? G : v === 2 ? Y : N, s = [['未作成', '発行済み', '作成中'], ['未発行', '発行済み', '作成中'], ['確認前', '入金済み', '確認中']][j][v]; g.fillStyle = c[0]; rr(g, X[j + 1] - 8, y - 27, 168, 54, 8); txt(g, s, X[j + 1] + 76, y + 1, `700 29px ${FONT}`, c[1], 'center'); }); });
  });
}
/* ---- 書類 ---- */
export const DOCS = ['請求書', '見積書', '注文書', '売上表', '納品書', '在庫表', '日報', '手順書'];
function sheetRows(g, x, y, w, rows, rh, cols, heads, r) { // 表計算ソフトの表
  const cw = w / cols; g.fillStyle = '#dfe6dc'; g.fillRect(x, y, w, rh); g.strokeStyle = '#a7b3a6'; g.lineWidth = 2; for (let i = 0; i <= rows; i++) for (let j = 0; j < cols; j++) { g.strokeRect(x + j * cw, y + i * rh, cw, rh); if (!i) txt(g, heads[j] || '', x + (j + .5) * cw, y + rh * .52, `700 ${rh * .5}px ${FONT}`, '#3a4a3e', 'center'); else { g.fillStyle = '#7d897f'; g.fillRect(x + j * cw + cw * .14, y + i * rh + rh * .34, cw * (.3 + r() * .42), rh * .32); } }
}
export function paperTex() { // 嵐と棚の書類。4×2 の絵柄
  const w = 384, h = 542; return canvas(w * 4, h * 2, (g) => {
    const r = rng(9);
    for (let k = 0; k < 8; k++) {
      const X = (k % 4) * w, Y = (k >> 2) * h, c = '#222c25', sh = k === 3 || k === 5; g.save(); g.beginPath(); g.rect(X, Y, w, h); g.clip(); g.fillStyle = sh ? '#eef3ea' : '#f4f3ea'; g.fillRect(X, Y, w, h);
      if (sh) { g.fillStyle = '#4e8a45'; g.fillRect(X, Y, w, 84); txt(g, DOCS[k], X + 24, Y + 45, `900 58px ${FONT}`, '#fff'); sheetRows(g, X, Y + 84, w, 14, 32, 4, k === 3 ? ['日付', '品名', '数量', '金額'] : ['品名', '数量', '棚', '入荷'], r); }
      else {
        txt(g, DOCS[k], X + w / 2, Y + 62, `900 ${k === 6 ? 72 : 76}px ${FONT}`, c, 'center'); g.fillStyle = '#7d897f';
        if (k < 3 || k === 4) { txt(g, '御中', X + 190, Y + 134, `700 26px ${FONT}`, '#39453c'); g.fillStyle = '#7d897f'; rr(g, X + 32, Y + 126, 146, 14, 3); g.fillStyle = ['#5d9a52', '#4c5b50', '#8a6d3c', '#50687a', '#50687a'][k]; g.fillRect(X + 32, Y + 176, w - 64, 46); txt(g, k === 2 ? '注文内容' : '合計', X + 46, Y + 200, `700 26px ${FONT}`, '#fff'); g.strokeStyle = '#98a49a'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.strokeRect(X + 32, Y + 222 + i * 32, w - 64, 32); g.fillStyle = '#7d897f'; g.fillRect(X + 44, Y + 233 + i * 32, 70 + r() * 90, 11); g.fillRect(X + 276, Y + 233 + i * 32, 56, 11); } g.strokeRect(X + 246, Y + 176, 1, 302); if (k < 2) { g.strokeStyle = '#b3543f'; g.lineWidth = 5; g.beginPath(); g.arc(X + 318, Y + 134, 27, 0, 7); g.stroke(); } }
        else for (let i = 0; i < 15; i++) { if (i % 5 === 4) continue; if (k === 7) { g.strokeStyle = '#7d897f'; g.lineWidth = 3; g.strokeRect(X + 34, Y + 122 + i * 26, 16, 16); } g.fillStyle = '#7d897f'; rr(g, X + (k === 7 ? 64 : 34), Y + 124 + i * 26, (w - 100) * (.5 + r() * .45), 12, 3); }
      } g.restore();
    }
  });
}
// 悩みの場面で手前に出る、読める大きさの書類
const MEMO = '"Klee","YuKyokasho","UD Digi Kyokasho NP-R",' + FONT;
export function docTex(k, o = {}) {
  const r = rng(k.length * 7 + (o.n || 0));
  if (k === 'sheet') return canvas(1100, 760, (g, W, H) => {
    g.fillStyle = '#eef2eb'; g.fillRect(0, 0, W, H); g.fillStyle = '#3d4a45'; g.fillRect(0, 0, W, 78); txt(g, o.name || '売上表_12月', 26, 41, `900 42px ${FONT}`, '#fff'); g.fillStyle = '#d5dcd2'; g.fillRect(0, 78, W, 44); g.fillRect(0, 78, 62, H); const C = [150, 210, 260, 130, 288], hd = 'ABCDE'; let x = 62; C.forEach((w, j) => { txt(g, hd[j], x + w / 2, 101, `700 25px ${FONT}`, '#5b685d', 'center'); x += w; });
    const rows = [['日付', '取引先', '品名', '数量', '備考'], ...Array.from({ length: 10 }, (_, i) => i < 6 ? ['12/' + (3 + (i >> 1)), 'A社', '部品A', '12', i % 2 ? '再入力' : ''] : i === 6 ? ['12/6', 'A社', '部', '', ''] : ['', '', '', '', ''])];
    rows.forEach((q, i) => { const y = 122 + i * 58; txt(g, String(i + 1), 31, y + 30, `700 24px ${FONT}`, '#5b685d', 'center'); let x = 62; q.forEach((s, j) => { g.fillStyle = i ? (i === 7 ? '#fff' : '#fbfcf9') : '#e2ebde'; g.fillRect(x, y, C[j], 58); g.strokeStyle = '#b6c1b5'; g.lineWidth = 2; g.strokeRect(x, y, C[j], 58); txt(g, s, x + 14, y + 30, `${i ? 500 : 700} 31px ${FONT}`, '#26332b'); x += C[j]; }); });
    g.strokeStyle = '#2f8f25'; g.lineWidth = 7; g.strokeRect(62 + 150 + 210, 122 + 7 * 58, 260, 58); g.fillStyle = '#1d2a20'; g.fillRect(62 + 360 + 52, 122 + 7 * 58 + 10, 4, 38);
  });
  if (k === 'file') return canvas(1000, 250, (g, W, H) => { g.fillStyle = '#eef1ea'; g.fillRect(0, 0, W, H); g.fillStyle = '#56645c'; rr(g, 34, 40, 138, 170, 12); g.fillStyle = '#eef1ea'; for (let i = 0; i < 4; i++) g.fillRect(58, 76 + i * 30, i % 2 ? 66 : 90, 12); txt(g, o.name, 206, 92, `900 62px ${FONT}`, '#1c261f'); txt(g, '更新　' + o.date, 208, 176, `500 38px ${FONT}`, '#5a675d'); });
  if (k === 'mail') return canvas(900, 640, (g, W, H) => { g.fillStyle = '#eef0ea'; g.fillRect(0, 0, W, H); g.fillStyle = '#3d4a41'; g.fillRect(0, 0, W, 74); txt(g, '受信メール', 30, 39, `700 34px ${FONT}`, '#eef2ec'); txt(g, '件名', 34, 126, `500 32px ${FONT}`, '#66736a'); txt(g, '注文の件です', 128, 126, `900 46px ${FONT}`, '#1f2a22'); g.fillStyle = '#c4ccc2'; g.fillRect(30, 172, W - 60, 3); ['いつもお世話になっております。', '下記のとおり注文します。', '　部品A　　　12個', '　部品B　　　40個', '　納期　　　12月20日'].forEach((s, i) => txt(g, s, 34, 224 + i * 74, `${i > 1 ? 700 : 500} 40px ${FONT}`, '#2a362d')); });
  if (k === 'memo') return canvas(820, 1020, (g, W, H) => { g.fillStyle = '#eee7cd'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(150,135,90,.25)'; for (let i = 0; i < 10; i++) g.fillRect(50, 236 + i * 78, W - 100, 3); g.save(); g.rotate(-.014); txt(g, '月末の処理', 60, 118, `700 84px ${MEMO}`, '#27302a'); txt(g, '担当　佐藤さん', 74, 284, `600 76px ${MEMO}`, '#27302a'); txt(g, '手順は 佐藤さんに聞く', 74, 442, `600 60px ${MEMO}`, '#33402f'); g.strokeStyle = '#a4442f'; g.lineWidth = 7; g.beginPath(); for (let x = 0; x < 590; x += 12) g.lineTo(76 + x, 488 + Math.sin(x * .05) * 5); g.stroke(); g.restore(); });
  return canvas(800, 1130, (g, W, H) => { // 請求書・見積書・注文書
    const t = { invoice: '請求書', quote: '見積書', order: '注文書' }[k]; g.fillStyle = o.tone || '#f5f4ec'; g.fillRect(0, 0, W, H); txt(g, t, W / 2, 128, `900 ${o.big ? 200 : 150}px ${FONT}`, '#1f2922', 'center'); txt(g, 'A社　御中', 60, 262, `700 48px ${FONT}`, '#2c382f'); g.fillStyle = '#2c382f'; g.fillRect(60, 296, 330, 3);
    if (k !== 'order') { g.strokeStyle = '#b3543f'; g.lineWidth = 8; g.beginPath(); g.arc(690, 262, 52, 0, 7); g.stroke(); txt(g, '印', 690, 264, `700 50px ${FONT}`, '#b3543f', 'center'); } else { txt(g, 'FAXで受信', 746, 262, `500 32px ${FONT}`, '#5f6b62', 'right'); }
    g.fillStyle = { invoice: '#4e8a45', quote: '#4c5b50', order: '#7c6236' }[k]; g.fillRect(56, 350, W - 112, 84); txt(g, k === 'order' ? '注文内容' : '合計', 84, 394, `900 48px ${FONT}`, '#fff'); txt(g, '数量', 706, 394, `700 38px ${FONT}`, '#fff', 'right');
    ['部品A', '部品B', '部品C', '送料', '', '', ''].forEach((s, i) => { const y = 434 + i * 84; g.strokeStyle = '#98a49a'; g.lineWidth = 3; g.strokeRect(56, y, W - 112, 84); g.beginPath(); g.moveTo(560, y); g.lineTo(560, y + 84); g.stroke(); txt(g, s, 84, y + 44, `500 42px ${k === 'order' ? MEMO : FONT}`, '#2c382f'); if (s) txt(g, ['12', '40', '8', '1'][i], 706, y + 44, `500 42px ${k === 'order' ? MEMO : FONT}`, '#2c382f', 'right'); }); g.fillStyle = '#a4aea4'; rr(g, 60, 1060, 420, 18, 4);
  });
}
/* ---- AIへの頼みごと: 1文字ずつの札にする ---- */
export function glyphs(lines) { // 等幅の升目に1文字ずつ描く。[テクスチャ, 列数, 行数]
  const n = Math.max(...lines.map((l) => l.length)), S = 160; return canvas(n * S, lines.length * S, (g) => lines.forEach((l, j) => [...l].forEach((c, i) => txt(g, c, (i + .5) * S, (j + .52) * S, `700 ${S * .92}px ${FONT}`, '#16201a', 'center'))));
}
/* ---- 業務の画面の仲間: 受注（例2）、集計（例3と土台の上）、在庫（社内でつくる小さな画面） ---- */
const shell = (g, W, H, on, title) => { g.fillStyle = '#dfe5dc'; g.fillRect(0, 0, W, H); g.fillStyle = '#2b3b30'; g.fillRect(0, 0, 250, H); ['見積・請求', '受注', '在庫', '入金', '集計'].forEach((s, i) => { const o = i === on; if (o) { g.fillStyle = '#6fa862'; g.fillRect(0, 118 + i * 82, 250, 76); } txt(g, s, 70, 157 + i * 82, `700 32px ${FONT}`, o ? '#fff' : '#c3d0c4'); g.fillStyle = o ? '#fff' : '#7f9484'; rr(g, 28, 146 + i * 82, 22, 22, 4); }); txt(g, title, 292, 66, `900 46px ${FONT}`, '#18211b'); };
export function orderTex() {
  return canvas(1540, 880, (g, W, H) => {
    shell(g, W, H, 1, '受注と在庫'); g.fillStyle = '#fff'; rr(g, 288, 126, 690, 716, 10); rr(g, 1004, 126, 496, 716, 10); g.fillStyle = '#eef2ec'; g.fillRect(288, 126, 690, 70); g.fillRect(1004, 126, 496, 70);
    ['届いた方法', '取引先', '品名', '数量'].forEach((s, i) => txt(g, s, [314, 534, 690, 880][i], 162, `700 28px ${FONT}`, '#445248')); txt(g, '在庫', 1032, 162, `700 28px ${FONT}`, '#445248');
    const C = { 電話: '#c9e6c0', メール: '#dfe7dc', FAX: '#ffe7b0' }; [['電話', 'A社', '部品A', '12'], ['メール', 'B社', '部品B', '40'], ['FAX', 'C社', '部品A', '8'], ['メール', 'D社', '部品C', '24'], ['電話', 'E社', '部品B', '16'], ['FAX', 'F社', '部品C', '30'], ['メール', 'G社', '部品A', '6']].forEach((q, i) => { const y = 244 + i * 90; g.fillStyle = '#e2e8e0'; g.fillRect(308, y + 45, 650, 2); g.fillStyle = C[q[0]]; rr(g, 312, y - 25, 142, 50, 8); txt(g, q[0], 383, y + 1, `700 28px ${FONT}`, '#24352a', 'center'); txt(g, q[1], 534, y, `700 30px ${FONT}`, '#26332b'); txt(g, q[2], 690, y, `500 30px ${FONT}`, '#26332b'); txt(g, q[3], 946, y, `700 32px ${FONT}`, '#26332b', 'right'); });
    [['部品A', .62], ['部品B', .34], ['部品C', .78], ['部品D', .52]].forEach(([s, k], i) => { const y = 256 + i * 150; txt(g, s, 1032, y, `700 30px ${FONT}`, '#26332b'); txt(g, String(Math.round(k * 200)), 1472, y, `900 40px ${FONT}`, '#26332b', 'right'); g.fillStyle = '#e3e9e1'; rr(g, 1032, y + 34, 440, 30, 6); g.fillStyle = k < .4 ? '#c98f2e' : '#5d9a52'; rr(g, 1032, y + 34, 440 * k, 30, 6); });
  });
}
export function dashTex() {
  return canvas(1540, 880, (g, W, H) => {
    shell(g, W, H, 4, '今月の集計'); g.fillStyle = '#fff'; rr(g, 288, 126, 760, 716, 10); rr(g, 1074, 126, 426, 716, 10); txt(g, '日ごとの売上', 320, 172, `700 30px ${FONT}`, '#445248'); txt(g, '注文から請求まで', 1104, 172, `700 30px ${FONT}`, '#445248');
    for (let i = 0; i < 4; i++) { g.fillStyle = '#e2e8e0'; g.fillRect(320, 280 + i * 130, 700, 3); } [.38, .6, .47, .76, .68, .94].forEach((k, i) => { g.fillStyle = i === 5 ? '#4e8f42' : '#8fbf83'; g.fillRect(340 + i * 114, 780 - k * 520, 76, k * 520); txt(g, '月火水木金土'[i], 378 + i * 114, 812, `700 28px ${FONT}`, '#445248', 'center'); }); g.fillStyle = '#3c4a40'; g.fillRect(320, 780, 700, 4);
    [['注文', 1], ['納品', 1], ['請求', 1], ['入金', 0]].forEach(([s, on], i) => { const y = 270 + i * 148; if (i < 3) { g.fillStyle = '#8fbf83'; g.fillRect(1141, y + 30, 6, 90); } g.fillStyle = on ? '#4e8f42' : '#dbe2d8'; g.beginPath(); g.arc(1144, y, 34, 0, 7); g.fill(); if (on) { g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.moveTo(1129, y + 1); g.lineTo(1140, y + 13); g.lineTo(1160, y - 11); g.stroke(); } txt(g, s, 1204, y, `900 42px ${FONT}`, '#26332b'); txt(g, on ? '済み' : 'これから', 1470, y, `700 28px ${FONT}`, on ? '#3c7a32' : '#66736a', 'right'); });
  });
}
export function stockTex() {
  return canvas(1040, 720, (g, W, H) => { g.fillStyle = '#e6ebe3'; g.fillRect(0, 0, W, H); g.fillStyle = '#3f7a36'; g.fillRect(0, 0, W, 130); txt(g, '在庫の確認', 44, 68, `900 66px ${FONT}`, '#fff'); [['部品A', '124', 1], ['部品B', '68', 0], ['部品C', '156', 1]].forEach(([s, n, ok], i) => { const y = 226 + i * 176; g.fillStyle = '#fff'; rr(g, 34, y - 72, W - 68, 148, 12); txt(g, s, 76, y, `900 62px ${FONT}`, '#26332b'); txt(g, n, 610, y, `900 84px ${FONT}`, '#26332b', 'right'); g.fillStyle = ok ? '#cfe9c6' : '#ffe2a3'; rr(g, 690, y - 42, 280, 84, 10); txt(g, ok ? '足りています' : '残りわずか', 830, y + 2, `700 40px ${FONT}`, ok ? '#24501d' : '#6b4a00', 'center'); }); });
}
/* ---- つくれるものの代表例の仲間: 買い物かご、検索、縦長のショート動画 ---- */
export const cartIcon = () => canvas(256, 256, (g) => { g.strokeStyle = g.fillStyle = '#0d1a0c'; g.lineWidth = 17; g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.moveTo(40, 66); g.lineTo(76, 66); g.lineTo(100, 160); g.lineTo(196, 160); g.lineTo(216, 92); g.lineTo(84, 92); g.stroke(); for (const x of [112, 184]) { g.beginPath(); g.arc(x, 198, 15, 0, 7); g.fill(); } });
export function shortTex(i) { // 9:16 の3本。職人の手仕事、湯気の立つ椀、山の宿
  return canvas(540, 960, (g, W, H) => {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, O = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, L = (p, c) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); };
    if (i === 0) { R(0, 0, W, H, '#f0d9a6'); R(0, 0, W, 350, '#e8c988'); O(400, 190, 96, '#fff3d0'); R(0, 620, W, 340, '#8a5f34'); R(0, 620, W, 26, '#a97a48'); L([[96, 620], [444, 620], [404, 470], [136, 470]], '#5f8f52'); L([[136, 470], [404, 470], [380, 430], [160, 430]], '#7cb56c'); R(250, 250, 40, 190, '#6b4a2a'); L([[170, 250], [370, 250], [350, 180], [190, 180]], '#46515a'); R(60, 700, 250, 30, '#c79a63'); R(200, 760, 280, 30, '#6f4b28'); }
    if (i === 1) { R(0, 0, W, H, '#2f4a35'); O(270, 520, 250, '#3c5d43'); L([[70, 500], [470, 500], [400, 700], [140, 700]], '#e9e4d4'); g.fillStyle = '#d9913a'; g.beginPath(); g.ellipse(270, 500, 200, 54, 0, 0, 7); g.fill(); O(210, 492, 34, '#f3e3b0'); O(320, 506, 30, '#79b468'); R(190, 700, 160, 34, '#c9c3b0'); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 16; g.lineCap = 'round'; for (const x of [180, 270, 360]) { g.beginPath(); g.moveTo(x, 410); g.bezierCurveTo(x - 40, 350, x + 40, 300, x, 230); g.stroke(); } }
    if (i === 2) { R(0, 0, W, H, '#cfe3d2'); L([[0, 560], [170, 250], [330, 560]], '#6f9a78'); L([[200, 600], [390, 300], [560, 600]], '#547f60'); R(0, 560, W, 400, '#3f6a47'); L([[120, 560], [420, 560], [270, 430]], '#a8543a'); R(160, 560, 220, 150, '#f3ead2'); R(244, 610, 60, 100, '#6b4a2a'); R(180, 600, 44, 44, '#ffcf6a'); R(322, 600, 44, 44, '#ffcf6a'); }
    R(0, 0, W, 6, 'rgba(0,0,0,.2)'); const x = W - 62; for (let k = 0; k < 3; k++) O(x, 560 + k * 104, 38, 'rgba(12,20,14,.62)'); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, 582); g.bezierCurveTo(x - 40, 556, x - 16, 528, x, 548); g.bezierCurveTo(x + 16, 528, x + 40, 556, x, 582); g.fill(); g.beginPath(); g.roundRect(x - 19, 646, 38, 27, 8); g.fill(); L([[x - 16, 782], [x + 20, 768], [x - 16, 754]], '#fff'); R(34, 846, 300, 22, '#fff'); R(34, 884, 210, 16, 'rgba(255,255,255,.7)'); R(0, H - 14, W, 14, 'rgba(255,255,255,.3)'); R(0, H - 14, W * [.62, .34, .8][i], 14, '#a3d596');
  });
}
/* ---- 名前だけの仕事の札 ---- */
export const plateTex = (s, o = {}) => label(s, { size: 130, w: o.w || 520, h: 190, color: '#eef3ea', bg: '#263029', sp: '0.08em', ...o });
/* ---- 絵コンテの線画の余白に付く書き込み ---- */
export function noteTex(i) { return canvas(920, 580, (g, W, H) => { g.fillStyle = '#efede2'; g.fillRect(0, 0, W, H); g.strokeStyle = '#3a453d'; g.lineWidth = 6; g.strokeRect(24, 24, W - 48, H - 116); g.fillStyle = '#9aa598'; for (let k = 0; k < 2; k++) rr(g, 110, H - 68 + k * 26, 480 - k * 160, 10, 4); txt(g, String(i + 1), 60, H - 46, `900 50px ${FONT}`, '#2b362e', 'center'); }); }

export function label(s, { size = 120, w = 900, h = 200, color = '#fff', bg = null, weight = 900, sp = '0.04em' } = {}) {
  return canvas(w, h, (g) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } g.letterSpacing = sp; txt(g, s, w / 2, h / 2 + size * .04, `${weight} ${size}px ${FONT}`, color, 'center'); });
}
export const spot = (inner = 0, pow = 1.6) => canvas(256, 256, (g) => { const d = g.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const x = (i % 256 - 127.5) / 127.5, y = ((i >> 8) - 127.5) / 127.5, r = Math.min(1, Math.hypot(x, y)); const v = Math.pow(1 - Math.max(0, (r - inner) / (1 - inner)), pow) * 255; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = 255; d.data[i * 4 + 3] = v; } g.putImageData(d, 0, 0); }, { aniso: 1 });

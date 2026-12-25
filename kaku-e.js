// 英語の「書く」単元。お手本の線（自作）、書いた字のしらべ方、問題。eigo.js のあとに読む。
// 4本の線: 上 y=8 / まん中 y=39 / 下（赤い線） y=70 / いちばん下 y=101。書き順は1つの例で、見ないで書くときは順番を見ない。
(function (G) {
const AB = {
A: 'M54 8L30 70|M54 8L78 70|M39 48L69 48', B: 'M34 8L34 70|M34 8L50 8C71 8 71 37 50 37L36 37L52 37C78 37 78 70 52 70L34 70', C: 'M76 21C66 2 28 2 28 39C28 76 66 76 76 57',
D: 'M32 8L32 70|M32 8L46 8C86 8 86 70 46 70L32 70', E: 'M36 8L36 70|M36 8L72 8|M36 38L68 38|M36 70L72 70', F: 'M36 8L36 70|M36 8L72 8|M36 38L68 38', G: 'M75 20C65 2 27 2 27 39C27 76 62 78 76 62|M54 44L76 44L76 70',
H: 'M32 8L32 70|M76 8L76 70|M32 39L76 39', I: 'M54 8L54 70|M42 8L66 8|M42 70L66 70', J: 'M66 8L66 52C66 76 36 76 36 54', K: 'M34 8L34 70|M74 8L36 42L76 70', L: 'M36 8L36 70L74 70',
M: 'M26 8L26 70|M26 8L54 54L82 8L82 70', N: 'M32 8L32 70|M32 8L76 70L76 8', O: 'M54 8C18 8 18 70 54 70C90 70 90 8 54 8', P: 'M34 8L34 70|M34 8L50 8C78 8 78 42 50 42L34 42',
Q: 'M54 8C18 8 18 70 54 70C90 70 90 8 54 8|M58 52L80 76', R: 'M34 8L34 70|M34 8L50 8C76 8 76 40 50 40L34 40|M50 40L76 70', S: 'M74 18C64 2 32 4 34 24C36 42 76 34 76 54C76 76 38 76 32 58',
T: 'M28 8L80 8|M54 8L54 70', U: 'M32 8L32 46C32 78 76 78 76 46L76 8', V: 'M30 8L54 70L78 8', W: 'M18 8L36 70L54 14L72 70L90 8', X: 'M32 8L76 70|M76 8L32 70', Y: 'M30 8L54 40|M78 8L54 40L54 70', Z: 'M32 8L76 8L32 70L76 70',
a: 'M69 46C58 34 38 38 38 55C38 74 64 74 69 56L69 39L69 70', b: 'M40 8L40 70L40 52C46 34 72 36 72 55C72 74 46 74 40 60', c: 'M70 46C60 34 38 38 38 55C38 72 60 76 70 64', d: 'M69 46C58 34 38 38 38 55C38 74 64 74 69 56L69 8L69 70',
e: 'M39 55L70 55C70 34 38 34 38 55C38 74 62 75 70 64', f: 'M70 14C64 4 52 8 52 22L52 70|M38 39L66 39', g: 'M69 46C58 34 38 38 38 55C38 74 64 74 69 56L69 39L69 86C69 104 46 104 40 92', h: 'M40 8L40 70L40 54C46 34 68 34 68 52L68 70',
i: 'M54 39L54 70|M54 24L54 25', j: 'M58 39L58 88C58 104 42 104 38 94|M58 24L58 25', k: 'M42 8L42 70|M66 39L43 56L70 70', l: 'M54 8L54 70', m: 'M30 39L30 70L30 52C34 34 54 34 54 52L54 70L54 52C58 34 78 34 78 52L78 70',
n: 'M40 39L40 70L40 54C46 34 68 34 68 52L68 70', o: 'M54 39C33 39 33 70 54 70C75 70 75 39 54 39', p: 'M40 39L40 101|M40 52C46 34 72 36 72 55C72 74 46 74 40 60', q: 'M69 46C58 34 38 38 38 55C38 74 64 74 69 56L69 39L69 101',
r: 'M44 39L44 70L44 54C48 40 58 37 66 42', s: 'M67 45C60 36 42 37 42 46C42 56 68 52 68 62C68 73 46 73 40 64', t: 'M52 20L52 60C52 71 62 72 68 66|M38 39L66 39', u: 'M40 39L40 56C40 76 64 74 68 56L68 39L68 70',
v: 'M38 39L54 70L70 39', w: 'M30 39L42 70L54 42L66 70L78 39', x: 'M40 39L68 70|M68 39L40 70', y: 'M40 39L55 69|M70 39L42 101', z: 'M40 39L68 39L40 70L68 70',
};
// ほかの教え方の形も、正かいにする
const ALT = { I: ['M54 8L54 70'], J: ['M66 8L66 52C66 76 36 76 36 54|M50 8L80 8'], G: ['M75 20C65 2 27 2 27 39C27 76 76 80 76 44L56 44'], l: ['M50 8L50 58C50 71 58 72 64 67'], t: ['M54 20L54 70|M40 39L68 39'], y: ['M40 39L40 56C40 76 64 74 68 56L68 39L68 86C68 104 46 104 40 92'],
  u: ['M40 39L40 54C40 76 68 76 68 54L68 39'], q: ['M69 46C58 34 38 38 38 55C38 74 64 74 69 56L69 39L69 101L77 93'], a: ['M42 44C52 34 69 38 69 50L69 70|M69 52C40 50 34 58 40 66C48 74 66 70 69 60'] };
const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), up = c => c < 'a', isDot = d => /L(54|58) 25$/.test(d);
const mem = {}, model = c => mem[c] ??= AB[c].split('|').map(d => ({ d, dot: isDot(d), p: KAKI.even(KAKI.points(d), isDot(d) ? 2 : 24) }));
const LINES = '<path d="M0 8H109M0 39H109M0 101H109" stroke="#bcd9e4" stroke-width="1" stroke-dasharray="3 3"/><path d="M0 70H109" stroke="#ff8fa0" stroke-width="1.4"/>';

/* ---------- 見ないで書いた字を、形で調べる ---------- */
// 線の数や順番に左右されないよう、字ぜんたいを点のあつまりにして、おたがいの近さをくらべる
const cloud = L => { const out = []; for (const s of L) { let l = 0; for (let i = 1; i < s.length; i++) l += len(s[i - 1], s[i]); out.push(...KAKI.even(s, Math.max(2, Math.round(l / 2)))); } return out; };
const box = P => { const x = P.map(p => p[0]), y = P.map(p => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
const near = (A, B) => A.map(a => { let m = 1e9; for (const b of B) { const d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2; if (d < m) m = d; } return Math.sqrt(m); }).sort((a, b) => a - b);
const cm = {}, forms = c => cm[c] ??= [AB[c], ...(ALT[c] || [])].map(s => { const P = cloud(s.split('|').filter(d => !isDot(d)).map(KAKI.points)); return { P, b: box(P) }; });
function dist(P, m) {
  const a = box(P), b = m.b, w = a[2] - a[0], h = a[3] - a[1], W = b[2] - b[0], H = b[3] - b[1], g = Math.max(W, H) / Math.max(w, h, 1), lim = v => Math.max(g / 1.35, Math.min(g * 1.35, v));
  const sx = lim(W / Math.max(w, 1)), sy = lim(H / Math.max(h, 1)), Q = P.map(([x, y]) => [(x - (a[0] + a[2]) / 2) * sx + (b[0] + b[2]) / 2, (y - (a[1] + a[3]) / 2) * sy + (b[1] + b[3]) / 2]);
  const u = near(Q, m.P), v = near(m.P, Q), av = l => l.reduce((s, x) => s + x, 0) / l.length, top = l => l[Math.floor(l.length * .95)], k = Math.max(W, H);
  return { mean: (av(u) + av(v)) / 2 / k, far: Math.max(top(u), top(v)) / k };
}
const score = d => d.mean + d.far * .25;
const best = (P, c) => forms(c).map(m => dist(P, m)).sort((a, b) => score(a) - score(b))[0];
const [MEAN, FAR] = [.085, .24];
// 書いた線の列 → { ok } か { why, k }
function grade(c, L) {
  L = L.filter(s => s.length); if (!L.length) return { why: 'off' };
  let D = null, B = L;
  if (c === 'i' || c === 'j') { // 点は、べつに見る
    const tall = Math.max(...L.map(s => { const b = box(s); return b[3] - b[1]; }));
    D = L.find(s => { const b = box(s); return b[2] - b[0] < 14 && b[3] - b[1] < Math.min(14, tall * .5); }); B = L.filter(s => s !== D);
    if (!B.length) return { why: 'off' };
  }
  B = B.filter(s => { const b = box(s); return Math.max(b[2] - b[0], b[3] - b[1]) > 2; }); if (!B.length) return { why: 'off' };
  const P = cloud(B), d = best(P, c), s = score(d), pass = d.mean < MEAN && d.far < FAR;
  const all = Object.keys(AB).filter(k => k !== c && (k.toLowerCase() !== c.toLowerCase() || c === 'l') && !('Ilij'.includes(c) && 'Ilij'.includes(k) && up(k) !== up(c))).map(k => [k, score(best(P, k)) * (up(k) === up(c) ? 1 : 1.2)]).sort((a, b) => a[1] - b[1]);
  const two = L.length > 1 ? cloud(L) : P, flip = score(best(two.map(([x, y]) => [109 - x, y]), c)), like = all.find(x => up(x[0]) === up(c));
  if (flip < s * ({ B: .62, e: .92 }[c] || .8) && flip < .1) return like[1] < flip ? { why: 'like', k: like[0] } : { why: 'flip' };
  if (all[0][1] < s * (pass ? (c === 'a' ? .75 : .85) : .8) && all[0][1] < .1) return { why: 'like', k: all[0][0] };
  if (!pass) return { why: 'off' };
  if (D === undefined) return { why: 'dot' };
  if (D && box(D)[3] > box(P)[1] + 6) return { why: 'dot' };
  const a = box(P), hs = forms(c).map(m => m.b).sort((x, y) => Math.abs(a[1] - x[1]) + Math.abs(a[3] - x[3]) - Math.abs(a[1] - y[1]) - Math.abs(a[3] - y[3]))[0], t = a[1] - hs[1], u = a[3] - hs[3], T = 13;
  if (Math.abs(t) > T || Math.abs(u) > T) { const g = (a[3] - a[1]) / (hs[3] - hs[1]); return { why: g < .74 ? 'small' : g > 1.35 ? 'big' : t + u > 0 ? 'down' : 'up' }; }
  return { ok: true };
}

/* ---------- なぞる ---------- */
// 1画のとちゅうで指をはなしても、つづきから書ける。part: ここまでに書いた分 → 'ok' / 'part' / 'back' / 'order' / 'off'
function step(M, n, part, P) {
  const m = M[n].p, T = part.concat(P), e = m[m.length - 1], z = T[T.length - 1];
  if (M[n].dot) return { r: P.every(p => len(p, m[0]) < 14) ? 'ok' : 'off' };
  if (P.length < 2) return { r: 'off' };
  const fine = KAKI.even(m, 70), A = near(KAKI.even(T, 60), fine), on = A[56] < 9, C = near(fine, KAKI.even(T, 90)), all = C[66] < 9, start = len(T[0], m[0]) < 15;
  const k = KAKI.check(M.filter(x => !x.dot), n, T), loop = len(m[0], e) < 12;
  if ((k.r === 'back' && !(on && start && len(T[0], m[m.length - 1]) > 8 && len(T[0], z) > 8 && !part.length && len(z, m[0]) > 15)) || (!part.length && k.r === 'order')) return k;
  if (on && start && all && len(z, e) < 15) return { r: 'ok' };
  if (on && start && !loop && T.some(p => len(T[0], p) > 8)) return { r: 'part' };
  if (on && start && loop && !all) return { r: 'part' };
  return { r: 'off' };
}

/* ---------- 字をならべた絵 ---------- */
// see(i): 0 かくす / 1 うすく / 2 こく / 線の列なら自分の字
function word(w, see = () => 2, on = -1) {
  let x = 6; const out = [...w].map((c, i) => {
    const b = box(model(c).flatMap(m => m.p)), dx = x - b[0], W = b[2] - b[0], s = see(i), x0 = x; x += W + 15;
    const ink = Array.isArray(s) ? s.map(l => `<polyline class="ks me" points="${l.map(p => p.map(v => v.toFixed(1)).join()).join(' ')}"/>`).join('') : s ? model(c).map(m => `<path class="ks ${s > 1 ? 'me' : ''}" d="${m.d}"/>`).join('') : '';
    return `${i === on ? `<rect x="${x0 - 7}" y="1" width="${W + 14}" height="106" rx="7" fill="#fff1b0"/>` : !s ? `<rect x="${x0 - 5}" y="12" width="${W + 10}" height="58" rx="6" fill="#eef6f9"/>` : ''}<g transform="translate(${dx} 0)">${ink}</g>`;
  }).join('');
  return { w: x - 6, svg: `<path d="M0 8H${x}M0 39H${x}M0 101H${x}" stroke="#bcd9e4" stroke-dasharray="3 3"/>${out}<path d="M0 70H${x}" stroke="#ff8fa0" stroke-width="1.2"/>` };
}
G.MOJI = { AB, model, grade, step, word, LINES };

/* ---------- 問題 ---------- */
const { R, pick } = G.MK, { cyc, MIX } = G;
const UP = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], KANA = 'エー ビー シー ディー イー エフ ジー エイチ アイ ジェイ ケイ エル エム エヌ オー ピー キュー アール エス ティー ユー ブイ ダブリュー エックス ワイ ズィー'.split(' ');
const pen = (q, w, h, e, o) => ({ t: 'pen', q, w, a: w, h, e, ...o });
const letters = big => {
  const nm = big ? '大文字' : '小文字', ot = big ? '小文字' : '大文字', nx = cyc(UP.map((_, i) => i)), ny = cyc(UP.map((_, i) => i)), mine = i => big ? UP[i] : UP[i].toLowerCase(), other = i => big ? UP[i].toLowerCase() : UP[i], o = i => ({ say: UP[i], v: UP[i] }), e = i => `${nm}の「${KANA[i]}」が書けた！`;
  return {
    trace: () => { const i = nx(); return pen(`${nm}の「${KANA[i]}」を、なぞって書こう。`, mine(i), '赤い丸から書こう。', e(i), { ...o(i), g: 1, fig: { k: 'hear' } }); },
    free: () => { const i = ny(); return pen(`${nm}の「${KANA[i]}」を、見ないで書こう。`, mine(i), '形を思い出そう。', e(i), { ...o(i), fig: { k: 'hear' } }); },
    pair: () => { const i = ny(); return pen(`この${ot}（${KANA[i]}）を、${nm}で書こう。`, mine(i), '形を思い出そう。', e(i), { ...o(i), fig: { k: 'abc', w: other(i) } }); },
    gap: () => { const i = ny(), s = Math.max(0, Math.min(22, i - R(1, 2))); return pen(`□に入る${nm}を書こう。\n${[0, 1, 2, 3].map(k => s + k === i ? '□' : mine(s + k)).join('  ')}`, mine(i), 'A, B, C …と、歌ってたしかめよう。', `${UP.slice(s, s + 4).map((_, k) => mine(s + k)).join(' → ')}`, { v: UP.slice(s, s + 4).join(', '), big: 1 }); },
  };
};
const A = letters(true), a = letters(false);
G.EPIC.wr = Object.fromEntries('sun:太陽:☀️ box:箱:📦 pen:ペン:🖊️ bag:かばん:👜 bed:ベッド:🛏️ hat:ぼうし:👒 fox:キツネ:🦊 ant:アリ:🐜 map:地図:🗺️ bee:ハチ:🐝 jet:ジェット機:✈️ leg:あし:🦵'.split(' ').map(s => { const [en, ja, p] = s.split(':'); return [en, { en, ja, p }]; }));
const WD = [...'dog cat pig cow'.split(' ').map(w => ['an', w]), ...'bus car key cup'.split(' ').map(w => ['th', w]), ['fd', 'egg'], ['co', 'red'], ...'sun box pen bag bed hat fox ant map bee jet leg'.split(' ').map(w => ['wr', w])].map(([k, en]) => ({ k, en, ja: G.EPIC[k][en].ja }));
const ws = cyc(WD), wt = cyc(WD), wf = (x, o) => ({ say: x.en, v: x.en, fig: { k: 'hear', s: x.k, p: x.en }, ...o }), we = x => `「${x.ja}」は ${x.en}。`;
const wtr = () => { const x = ws(); return pen(`「${x.ja}」を、なぞって書こう。`, x.en, '赤い丸から書こう。', we(x), wf(x, { g: 1 })); };
const wcp = () => { const x = ws(); return pen(`「${x.ja}」を、見本を見て書こう。`, x.en, '見本を、よく見てみよう。', we(x), wf(x, { see: 1 })); };
const wgp = () => { const x = wt(), i = R(0, x.en.length - 1); return pen(`「${x.ja}」の、ぬけている文字を書こう。`, x.en, 'もう一度きいてみよう。', we(x), wf(x, { ask: [i] })); };
const wfr = () => { const x = wt(); return pen(`「${x.ja}」を、英語で書いてみよう。`, x.en, 'もう一度きいてみよう。', we(x), wf(x)); };
const first = (easy, hard) => lv => lv < 2 ? easy() : hard(); // はじめのうちは、なぞる問題を多くする
[['e9', '大文字を書く', 'A B C を手で書こう', 'カキゴン', [A.trace, A.free], [first(A.trace, A.free), A.pair, A.gap]], ['e10', '小文字を書く', 'a b c を手で書こう', 'クレヨリス', [a.trace, a.free], [first(a.trace, a.free), a.pair, a.gap]], ['e11', '単語を書く', 'cat, dog, sun', 'ノートン', [wtr, wcp, wgp], [wcp, wgp, first(wtr, wfr)]],
].forEach(([id, name, sub, mon, x, y]) => G.STAGES.push({ id, name, sub, mon, gen: MIX(id, x, y, 3), i: G.STAGES.length, subj: 'e' }));
})(globalThis);

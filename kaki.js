// 書いた線が、お手本の「つぎの1画」と合っているかを調べる。画面にはさわらない計算だけのファイル。
(function (G) {
const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// 点の列を、同じ間かくの n 点に直す
function even(P, n = 24) {
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + len(P[i - 1], P[i]));
  const all = L[L.length - 1]; if (!all) return Array.from({ length: n }, () => P[0]);
  let j = 1; return Array.from({ length: n }, (_, k) => { const t = all * k / (n - 1); while (j < L.length - 1 && L[j] < t) j++; const u = (t - L[j - 1]) / (L[j] - L[j - 1] || 1); return [0, 1].map(d => P[j - 1][d] + (P[j][d] - P[j - 1][d]) * u); });
}
// SVGパス（M L C S だけ）を点の列にする
function points(d) {
  const T = d.match(/[MLCScslm]|-?\d*\.?\d+/g); let i = 0, c = '', p = [0, 0], h = null; const out = [];
  const two = rel => { const a = [+T[i++], +T[i++]]; return rel ? [a[0] + p[0], a[1] + p[1]] : a; };
  while (i < T.length) {
    if (/[a-z]/i.test(T[i])) c = T[i++];
    const rel = c === c.toLowerCase();
    if (/m/i.test(c)) { p = two(rel); out.push(p); h = null; continue; }
    if (/l/i.test(c)) { p = two(rel); out.push(p); h = null; continue; }
    const a = /s/i.test(c) ? (h ? [2 * p[0] - h[0], 2 * p[1] - h[1]] : p) : two(rel), b = two(rel), e = two(rel), s = p;
    for (let k = 1; k <= 12; k++) { const t = k / 12, u = 1 - t; out.push([0, 1].map(z => u ** 3 * s[z] + 3 * u * u * t * a[z] + 3 * u * t * t * b[z] + t ** 3 * e[z])); }
    h = b; p = e;
  }
  return out;
}
const gap = (A, B) => A.reduce((s, a, i) => s + len(a, B[i]), 0) / A.length;
const model = k => STROKES[k].split('|').map(d => ({ d, p: even(points(d)) }));
// M: お手本の全画  n: つぎに書く画の番号  P: 書いた点の列 → 'ok' / 'back'(向きがぎゃく) / 'order'(ほかの画) / 'off'(場所や形)
function check(M, n, P) {
  const u = even(P), r = u.slice().reverse(), m = M[n].p, d = gap(u, m), b = gap(r, m);
  let o = -1, best = 1e9; M.forEach((x, i) => { if (i > n) { const g = Math.min(gap(u, x.p), gap(r, x.p)); if (g < best) { best = g; o = i; } } });
  const near = Math.min(d, b);
  if (best < 11 && best < near * .6 && near > 5) return { r: 'order', at: o };
  if (b < 13 && b < d * .7) return { r: 'back' };
  return { r: d < 13 && len(u[0], m[0]) < 22 && len(u[u.length - 1], m[m.length - 1]) < 24 ? 'ok' : 'off' };
}

/* ---------- 見ないで書いた字を、丸ごと調べる ---------- */
const box = L => { const P = L.flat(), x = P.map(p => p[0]), y = P.map(p => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
// 大きさと場所を、お手本にそろえる（たてと横ののびちぢみは少しだけゆるす）
function fit(U, M) {
  const a = box(U), b = box(M), w = Math.max(a[2] - a[0], 1), h = Math.max(a[3] - a[1], 1);
  let sx = (b[2] - b[0]) / w, sy = (b[3] - b[1]) / h; const g = Math.sqrt(sx * sy), lim = v => Math.max(g / 1.3, Math.min(g * 1.3, v)); sx = lim(sx); sy = lim(sy);
  return U.map(s => s.map(([x, y]) => [(x - (a[0] + a[2]) / 2) * sx + (b[0] + b[2]) / 2, (y - (a[1] + a[3]) / 2) * sy + (b[1] + b[3]) / 2]));
}
// 線どうしの組み合わせのうち、ずれの合計がいちばん小さいもの（ハンガリー法）
function pair(C) {
  const n = C.length, u = Array(n + 1).fill(0), v = Array(n + 1).fill(0), p = Array(n + 1).fill(0), way = Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    p[0] = i; let j0 = 0; const mn = Array(n + 1).fill(Infinity), used = Array(n + 1).fill(false);
    do {
      used[j0] = true; const i0 = p[j0]; let d = Infinity, j1 = 0;
      for (let j = 1; j <= n; j++) if (!used[j]) { const c = C[i0 - 1][j - 1] - u[i0] - v[j]; if (c < mn[j]) { mn[j] = c; way[j] = j0; } if (mn[j] < d) { d = mn[j]; j1 = j; } }
      for (let j = 0; j <= n; j++) if (used[j]) { u[p[j]] += d; v[j] -= d; } else mn[j] -= d;
      j0 = j1;
    } while (p[j0]);
    do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  const r = Array(n); for (let j = 1; j <= n; j++) r[p[j] - 1] = j - 1; return r;
}
const EACH = 17, MEAN = 8.2; // 1画のずれ、全体のずれの上限（109×109 の中で）
// L: 書いた線の列 → { shape: 字の形, bad: ちがう線の番号, order: はじめに順番がちがった画(-1ならよい), back: 向きがぎゃくの画 }
// others: 画数が同じほかの字。そちらの方がずっと近ければ、にている別の字を書いたとみる
function grade(M, L, others = []) {
  const U0 = L.filter(s => s.length > 1 && s.some(p => len(p, s[0]) > 1.5)), n = M.length;
  if (U0.length !== n) return { shape: false, count: U0.length, bad: [], order: -1, back: [] };
  const mm = M.map(m => m.p), U = fit(U0.map(s => even(s)), mm), rev = U.map(s => s.slice().reverse());
  const F = U.map(a => mm.map(b => gap(a, b))), C = U.map((a, i) => mm.map((b, j) => Math.min(F[i][j], gap(rev[i], b))));
  const good = P => { const c = P.map((j, i) => C[i][j]); return { c, mean: c.reduce((a, b) => a + b, 0) / n, ok: c.every(x => x < EACH) }; };
  const same = M.map((_, i) => i), id = good(same); let P = same, g = id;
  if (!(id.ok && id.mean < MEAN)) { P = pair(C); g = good(P); }
  else { // 順番どおりでも形は合うが、入れかえた方がずっと合うときは「順番ちがい」とみる
    const Q = pair(C), h = good(Q), D = Q.map((j, i) => i).filter(i => Q[i] !== i), sum = c => D.reduce((a, i) => a + c[i], 0);
    if (D.length && sum(id.c) > sum(h.c) * 1.9 && sum(id.c) / D.length > 6) { P = Q; g = h; }
  }
  let shape = g.ok && g.mean < MEAN; const back = [];
  if (shape) for (const o of others) if (o.k !== undefined && o.M.length === n) {
    const V = fit(U0.map(s => even(s)), o.M.map(m => m.p)), c = V.map(a => { const r = a.slice().reverse(); return o.M.map(m => Math.min(gap(a, m.p), gap(r, m.p))); });
    if (pair(c).reduce((a, j, i) => a + c[i][j], 0) / n < g.mean * .72) return { shape: false, like: o.k, bad: [], order: -1, back: [] };
  }
  P.forEach((j, i) => { const L2 = gap(mm[j], mm[j].slice().reverse()); if (L2 > 9 && C[i][j] < F[i][j] * .6) back.push(j); });
  return { shape, mean: g.mean, bad: shape ? [] : g.c.map((x, i) => [x, i]).filter(x => x[0] > Math.min(EACH, g.mean * 1.5)).map(x => x[1]), order: P.findIndex((j, i) => j !== i), back };
}
G.KAKI = { model, check, grade, even, points };
})(globalThis);

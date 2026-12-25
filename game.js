{
const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const rich = s => esc(s).replace(/［(.+?)］/g, '<u>$1</u>').replace(/(\d+)\/(\d+)/g, '<span class="fr"><span>$1</span><span>$2</span></span>');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));
const day = (o = 0) => { const d = new Date(); d.setDate(d.getDate() + o); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/* ---------- 記録 ---------- */
// g: ガチャ（own: 持っている数  tk: チケット  drop: しずく  hat・sky・pal: いま使っている物）
// isl: 島に出す子（えらんだ順の id。図かんの子は m1 など、ガチャの子は mofu-hou など）
// look: 見た目を前の段階にもどしている子（単元id: 1赤ちゃん 2大人）
// kj: 漢字ごとの[なぞった回数, 見ないで書けた回数]  en: 単元ごとの成長ポイント  st: 単元ごとの[1回で正かい, とりくんだ数]  miss: まちがえた問題
const DEF = { v: 1, gen: 0, rev: 0, xp: 0, coins: 0, en: {}, st: {}, items: [], days: {}, stamps: 0, miss: [], snd: true, tab: 'm', kj: {}, km: 'blind', isl: [], look: {}, g: { own: {}, n: 0, pity: 0, drop: 0, tk: 1, hat: '', sky: '', pal: '' } };
const KEY = 'mofu-quest-1', fresh = () => JSON.parse(JSON.stringify(DEF));
let S = fresh(), ref = null, cloud = 'wait', busy = false, dirty = false;
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
// 貼りつけた記録を調べてから使う。形がおかしいものは読みこまない
function restore(t) {
  try {
    if (/[<>]/.test(t)) return null; const T = JSON.parse(t), o = x => x && typeof x === 'object' && !Array.isArray(x), n = x => Number.isFinite(x) && x >= 0;
    if (!o(T) || T.v !== 1 || !['gen', 'rev', 'xp', 'coins', 'stamps'].every(k => n(T[k])) || !['en', 'st', 'days'].every(k => o(T[k])) || !Object.values(T.en).every(n) || !Array.isArray(T.items) || !Array.isArray(T.miss) || !T.items.every(n)) return null;
    if (!Object.values(T.st).every(a => Array.isArray(a) && a.every(n)) || !Object.values(T.days).every(x => o(x) && Object.values(x).every(v => n(v) || typeof v === 'boolean')) || (T.kj && !(o(T.kj) && Object.values(T.kj).every(a => Array.isArray(a) && a.every(n))))) return null;
    const g = T.g; if (g !== undefined && !(o(g) && o(g.own) && Object.entries(g.own).every(([k, v]) => prize(k) && n(v)) && ['n', 'pity', 'drop', 'tk'].every(k => n(g[k])) && ['hat', 'sky', 'pal'].every(k => g[k] === '' || (prize(g[k]) && g.own[g[k]])))) return null;
    if (T.isl !== undefined && !(Array.isArray(T.isl) && T.isl.length <= 7 && T.isl.every(k => typeof k === 'string'))) return null;
    if (T.look !== undefined && !(o(T.look) && Object.values(T.look).every(x => x === 1 || x === 2))) return null;
    const out = fresh(); for (const k in out) if (k in T) out[k] = T[k]; out.gen = Math.max(S.gen, T.gen) + 1; return out;
  } catch { return null; }
}
const newer = (a, b) => a.gen - b.gen || a.xp - b.xp || a.rev - b.rev;
async function push() {
  if (!ref || busy) { dirty = true; return; }
  busy = true; dirty = false;
  try { await ref.set(JSON.parse(JSON.stringify(S))); cloud = 'ok'; } catch { cloud = 'err'; }
  busy = false; if (dirty && cloud === 'ok') push();
}
function save() { S.rev++; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} push(); }
async function sync() {
  try {
    const use = window.claude?.use; if (!use) { cloud = 'none'; return; }
    const [db, user] = await Promise.all([use('db'), use('user')]);
    const id = user && await user.id(); if (!db || !id) { cloud = 'none'; return; }
    const r = db.doc(`data/users/${id}/quest`), s = await r.get();
    if (s.metadata?.fromCache) { cloud = 'err'; return; }
    const old = s.exists ? { ...fresh(), ...JSON.parse(JSON.stringify(s.data())) } : null;
    ref = r; cloud = 'ok';
    if (old && newer(old, S) > 0) { S = old; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} if (!Q) show(view); }
    else if (S.rev) push();
  } catch { cloud = 'err'; }
}
const D = () => S.days[day()] ??= { q: 0, c: 0, n: 0, m: 0, k: 0, e: 0, st: 0 };
const GROW = [8, 28, 56]; // かえる → 大きくなる → 王さま
const stageOf = e => GROW.filter(g => e >= g).length;
const shape = (id, t = stageOf(en(id))) => S.look[id] < t ? S.look[id] : t; // 絵に出す段階。成長の計算には使わない
const STEP = ['', '赤ちゃん', '大きくなった', '王さま'];
const en = id => S.en[id] || 0, born = () => STAGES.filter(s => stageOf(en(s.id)) > 0);
const level = () => Math.floor(Math.sqrt(S.xp / 14)) + 1;
const TITLE = ['たまご見ならい', 'ひよっこ たんけん家', '元気な たんけん家', 'ひらめき名人', '島の人気者', 'ちえの ゆうしゃ', '星あつめ名人', '大ぼうけん家', 'もふもふ博士', '星島の王さま'];
const title = () => TITLE[Math.min(TITLE.length - 1, Math.floor((level() - 1) / 2))];

/* ---------- 音と紙ふぶき ---------- */
let AC, quiet;
function wav() { // 無音の短い音声
  const n = 4410, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt()));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 44100, true); v.setUint32(28, 88200, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
function wake() { // iPadでは、さわったときに音の準備をしないと鳴らない
  if (!S.snd) { quiet?.pause(); return; }
  try {
    AC ??= new (window.AudioContext || window.webkitAudioContext)(); if (AC.state !== 'running') AC.resume()?.catch?.(() => {});
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    else if (/iPad|iPhone|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document) { if (!quiet) { quiet = document.createElement('audio'); quiet.setAttribute('playsinline', ''); quiet.loop = true; quiet.src = wav(); } if (quiet.paused) quiet.play()?.catch?.(() => {}); }
  } catch {}
}
for (const t of ['pointerdown', 'touchend', 'click']) addEventListener(t, wake, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) quiet?.pause(); else if (AC && AC.state !== 'running') AC.resume()?.catch?.(() => {}); });
for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('contextmenu', e => { if (e.target.id !== 'bk') e.preventDefault(); });
navigator.storage?.persist?.().catch(() => {});
const tone = (f, t = 0, d = .14, type = 'triangle', v = .16) => {
  if (!S.snd) return;
  try {
    AC ??= new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime + t;
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + d);
    o.connect(g).connect(AC.destination); o.start(n); o.stop(n + d);
  } catch {}
};
const sfx = {
  tap: () => tone(620, 0, .05, 'sine', .08),
  ok: c => [0, 4, 7, 12].forEach((s, i) => tone(440 * 2 ** ((s + Math.min(c, 8)) / 12), i * .06)),
  no: () => { tone(260, 0, .16, 'sine'); tone(220, .12, .2, 'sine'); },
  win: () => [0, 0, 0, 5, 9, 12, 9, 12].forEach((s, i) => tone(523 * 2 ** (s / 12), i * .12, .3)),
  egg: () => [0, 2, 4, 7, 9, 12, 16, 19, 24].forEach((s, i) => tone(392 * 2 ** (s / 12), i * .07, .35)),
  coin: () => { tone(988, 0, .08, 'square', .06); tone(1319, .08, .25, 'square', .06); },
};
const fx = $('#fx'), g2 = fx.getContext('2d'); let bits = [], raf = 0;
function burst(n = 40, x = .5, y = .4) {
  if (calm) return;
  if (!bits.length) { fx.width = innerWidth; fx.height = innerHeight; }
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 3 + Math.random() * 11; bits.push({ x: x * fx.width, y: y * fx.height, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, r: 5 + Math.random() * 8, a, l: 70 + Math.random() * 40, c: pick(['#e23b52', '#ffd53d', '#5dbb3f', '#ffffff', '#2f9fd0', '#ff9db0']) }); }
  bits = bits.slice(-300); raf ||= requestAnimationFrame(fly);
}
function fly() {
  g2.clearRect(0, 0, fx.width, fx.height);
  bits = bits.filter(b => b.l-- > 0);
  for (const b of bits) { b.x += b.vx; b.y += b.vy; b.vy += .32; b.vx *= .98; b.a += .15; g2.save(); g2.translate(b.x, b.y); g2.rotate(b.a); g2.globalAlpha = Math.min(1, b.l / 20); g2.fillStyle = b.c; g2.fillRect(-b.r / 2, -b.r / 3, b.r, b.r / 1.6); g2.restore(); }
  raf = bits.length ? requestAnimationFrame(fly) : 0;
}
let sayT; const say = t => { $('#say').textContent = t; clearTimeout(sayT); sayT = setTimeout(() => $('#say').textContent = '', 2600); };

/* ---------- 絵 ---------- */
const PAL = [['#ff8fa3', '#e0607c', '#ffe3e8'], ['#ffc83d', '#e09a1c', '#fff3c9'], ['#6fcf5c', '#43a340', '#e2f8d4'], ['#59b8f0', '#2f88c9', '#dcf2ff'], ['#ff9a57', '#dc6c2c', '#ffe9d6'], ['#b58cf0', '#8a5fcc', '#efe4ff'], ['#f7f3ea', '#cfc4b0', '#ffffff']];
const spots = (k, c) => [`<circle cx="34" cy="48" r="5"/><circle cx="68" cy="42" r="6"/><circle cx="72" cy="58" r="3.5"/>`, `<path d="M44 26q6 10 12 0l-2 12h-8zM24 58l12 3-12 5zM76 58l-12 3 12 5z"/>`, '', `<path d="M50 24q12 2 14 16-14 2-14-16z"/>`][k].replace(/^(.+)$/, `<g fill="${c}">$1</g>`);
// 100×100 の中にかく。s: 0たまご 1赤ちゃん 2大人 3王さま
function mon(i, s) {
  const id = STAGES[i].id; if (s && SODACHI[id]) return sodachi(id, s);
  const [c, d, l] = PAL[i % 7], e = i % 6, k = i % 4;
  if (!s) return `<ellipse cx="50" cy="94" rx="26" ry="5" fill="#0002"/><path d="M50 14c18 0 31 28 31 47a31 31 0 0 1-62 0c0-19 13-47 31-47z" fill="${l}"/><path d="M81 61a31 31 0 0 1-60 11c18 10 46 6 53-34 4 8 7 16 7 23z" fill="${c}" opacity=".45"/><g fill="${c}"><circle cx="38" cy="42" r="6"/><circle cx="62" cy="54" r="8"/><circle cx="36" cy="68" r="7"/><circle cx="58" cy="28" r="4"/><circle cx="60" cy="79" r="5"/></g><path d="M36 32q5-10 11-12" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>`;
  const ears = [
    `<path d="M24 42L22 14l22 14zM76 42l2-28-22 14z" fill="${c}"/><path d="M28 32l-2-11 9 6zM72 32l2-11-9 6z" fill="${l}"/>`,
    `<path d="M36 34C22 20 26 0 33 0s13 16 11 32zM64 34C78 20 74 0 67 0S54 16 56 32z" fill="${c}"/><path d="M36 26c-6-10-5-19-3-19s7 9 6 18zM64 26c6-10 5-19 3-19s-7 9-6 18z" fill="${l}"/>`,
    `<path d="M32 34Q18 26 22 10q6 10 18 15zM68 34q14-8 10-24-6 10-18 15z" fill="#fff4d6"/><path d="M32 34q-7-4-9-11l9 6z" fill="#e0cfa0"/>`,
    `<path d="M50 26V14" stroke="#43a340" stroke-width="4"/><path d="M50 16Q34 18 32 4q16-2 18 12zM50 16q16 2 18-12-16-2-18 12z" fill="#6fcf5c"/>`,
    `<path d="M40 28Q36 12 26 10M60 28q4-16 14-18" stroke="${d}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="25" cy="10" r="6" fill="#ffd53d"/><circle cx="75" cy="10" r="6" fill="#ffd53d"/>`,
    `<circle cx="26" cy="28" r="12" fill="${c}"/><circle cx="74" cy="28" r="12" fill="${c}"/><circle cx="26" cy="28" r="6" fill="${l}"/><circle cx="74" cy="28" r="6" fill="${l}"/>`][e];
  const big = s > 1;
  const back = big ? (i % 2 ? `<path d="M22 60Q0 34 2 62q0 14 20 14zM78 60q22-26 20 2 0 14-20 14z" fill="${l}" stroke="${d}" stroke-width="2"/>` : `<path d="M74 78q24 4 22-20-10-2-12 8-4 6-12 4z" fill="${d}"/>`) : '';
  const body = `<path d="M50 24c22 0 33 15 33 35S70 92 50 92 17 79 17 59s11-35 33-35z" fill="${c}"/><path d="M83 59c0 20-13 33-33 33-14 0-25-6-30-17 22 10 50 4 56-37 5 6 7 13 7 21z" fill="${d}" opacity=".45"/><ellipse cx="50" cy="76" rx="18" ry="13" fill="${l}"/>`;
  const face = `<g class="eye" fill="#16324a"><ellipse cx="37" cy="54" rx="${big ? 5 : 6}" ry="${big ? 7 : 8}"/><ellipse cx="63" cy="54" rx="${big ? 5 : 6}" ry="${big ? 7 : 8}"/></g><g fill="#fff"><circle cx="39" cy="50" r="2.4"/><circle cx="65" cy="50" r="2.4"/></g><path d="M44 62q6 7 12 0" stroke="#16324a" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="#ff5a78" opacity=".45"><ellipse cx="27" cy="64" rx="5" ry="3.4"/><ellipse cx="73" cy="64" rx="5" ry="3.4"/></g>`;
  const limbs = `<g fill="${d}"><ellipse cx="38" cy="92" rx="9" ry="5"/><ellipse cx="62" cy="92" rx="9" ry="5"/>${big ? '<ellipse cx="18" cy="70" rx="6" ry="9" transform="rotate(24 18 70)"/><ellipse cx="82" cy="70" rx="6" ry="9" transform="rotate(-24 82 70)"/>' : ''}</g>`;
  const crown = s > 2 ? `<path d="M34 28l-4-20 12 8 8-13 8 13 12-8-4 20z" fill="#ffd53d" stroke="#c98a10" stroke-width="2" stroke-linejoin="round"/><circle cx="50" cy="20" r="3.5" fill="#e23b52"/>` : '';
  const g = back + ears + limbs + body + spots(k, d) + face + crown;
  return `<ellipse cx="50" cy="96" rx="30" ry="4" fill="#0002"/>` + (big ? g : `<g transform="translate(11 21) scale(.78)">${g}</g>`);
}
const pic = (i, s, at = '') => `<svg viewBox="${s && SODACHI[STAGES[i].id] ? '-9 -17 118 118' : '0 0 100 100'}" aria-hidden="true" ${at}>${mon(i, s)}</svg>`;
// 敵。[名前, 絵, ふつうの顔, やられた顔]。クエストごとに、同じ敵がつづかないように出す
const FOES = [
  ['ゴロゴロ岩', `<path d="M12 88 6 66 18 46 28 26 52 16 74 25 88 46 95 68 88 88z" fill="#8595b5"/><path d="M74 25 88 46 95 68 88 88H58l14-22-6-20z" fill="#5f6d92" stroke="none"/><path d="M28 26 52 16l8 10-22 10-16 14z" fill="#b4c0d8" stroke="none"/><path d="M12 88 6 66 18 46 28 26 52 16 74 25 88 46 95 68 88 88z" fill="none"/><path d="M46 17q-1 11 8 11t8 7 9 1 9-1L74 25 52 16z" fill="#6cc04a"/><path d="M80 62l-6 8 6 5-4 8M16 70l7 4-3 7" fill="none" stroke-width="2.5"/>`,
    `<g fill="#ffe45c"><path d="M26 50l18 7q-1 9-9 8t-9-15z"/><path d="M70 50l-18 7q1 9 9 8t9-15z"/></g><path d="M36 60v1M59 60v1" stroke-width="5"/><path d="M32 76l6-4 6 5 6-5 6 5 6-4" fill="none"/>`,
    `<path d="M28 52l12 6-12 6M68 52l-12 6 12 6" fill="none" stroke-width="4"/><ellipse cx="48" cy="76" rx="7" ry="5" fill="#16324a"/>`],
  ['あっかんべーおばけ', `<path d="M20 58C8 56 3 47 6 39q6-4 9 3l8 6zM80 60c10 0 16-6 15-15q-6-4-9 3l-8 4z" fill="#a98bea"/><path d="M50 7C25 7 18 30 18 52l-3 32q7 9 13 0 7-8 13 0 7 9 14 0 7-8 13 0 8 8 15-2l-1-30C82 28 74 7 50 7z" fill="#a98bea"/><path d="M66 11c12 8 16 24 16 41l1 30q-7 10-15 2 9-36-2-73z" fill="#8262cf" stroke="none"/><path d="M27 32q3-13 13-17" stroke="#d9c9ff" stroke-width="5" fill="none"/><path d="M50 7C25 7 18 30 18 52l-3 32q7 9 13 0 7-8 13 0 7 9 14 0 7-8 13 0 8 8 15-2l-1-30C82 28 74 7 50 7z" fill="none"/>`,
    `<ellipse cx="34" cy="38" rx="8" ry="10" fill="#fff"/><circle cx="31" cy="40" r="2.5" fill="#16324a"/><path d="M52 47q0 11 8 11t8-11z" fill="#ff5d7a"/><circle cx="60" cy="40" r="8" fill="#fff"/><circle cx="57" cy="40" r="2.5" fill="#16324a"/><path d="M28 60q17 8 32 3" fill="none"/><path d="M36 63c-2 20 16 22 16 1z" fill="#ff7fa0"/><path d="M44 66v7" stroke-width="2"/>`,
    `<g fill="none"><path d="M42 40a7 7 0 1 0-7 7 5 5 0 0 0 5-5 3 3 0 0 0-5-2M67 40a7 7 0 1 0-7 7 5 5 0 0 0 5-5 3 3 0 0 0-5-2"/><path d="M34 64q4-6 8 0t8 0 8 0"/></g>`],
  ['どくどくキノコ', `<path d="M33 54c-4 18-6 28-2 35q19 7 38 0c4-7 2-17-2-35z" fill="#fff0cf"/><path d="M58 56l9-2c4 18 6 28 2 35q-7 3-13 3 8-18 2-36z" fill="#e8c795" stroke="none"/><path d="M7 54C3 24 28 7 51 7c26 0 46 19 42 47-14 10-72 10-86 0z" fill="#d92f73"/><path d="M76 16c13 8 19 22 17 38-9 6-28 8-46 7 27-5 38-23 29-45z" fill="#a81c5c" stroke="none"/><g fill="#c8f24e" stroke-width="2.5"><ellipse cx="33" cy="26" rx="10" ry="8" transform="rotate(-24 33 26)"/><ellipse cx="62" cy="20" rx="7" ry="5"/><ellipse cx="56" cy="43" rx="9" ry="7"/><circle cx="18" cy="46" r="5"/><ellipse cx="81" cy="42" rx="5" ry="8"/></g><path d="M7 54C3 24 28 7 51 7c26 0 46 19 42 47-14 10-72 10-86 0z" fill="none"/><g fill="#b58af0" stroke-width="2"><circle cx="12" cy="74" r="4"/><circle cx="20" cy="84" r="2.5"/><circle cx="88" cy="70" r="3"/></g>`,
    `<path d="M34 69h13q0 8-6.5 8t-6.5-8zM52 69h13q0 8-6.5 8t-6.5-8z" fill="#fff"/><path d="M39 72v1M57 72v1" stroke-width="4"/><path d="M32 69h16M51 69h16" stroke-width="4"/><path d="M41 84q8-5 17 0" fill="none"/><path d="M45 82.5l2 6 3-6.5z" fill="#fff" stroke-width="2"/>`,
    `<path d="M35 68l10 8M45 68l-10 8M54 68l10 8M64 68l-10 8" stroke-width="4"/><path d="M43 85h14" fill="none"/>`],
  ['パックン宝ばこ', `<path d="M12 64 17 26 89 35 88 64z" fill="#31143f"/><g transform="rotate(8 89 36)"><path d="M11 36C9 15 26 7 50 7s41 8 39 29z" fill="#c9793a"/><path d="M70 9c14 4 20 12 19 27H72q4-14-2-27z" fill="#9d5523" stroke="none"/><path d="M26 11h10v25H26zM66 9h10v27H66z" fill="#ffcf3f" stroke-width="2.5"/><path d="M11 36C9 15 26 7 50 7s41 8 39 29z" fill="none"/><path d="M14 36l6 10 6-10 6 10 6-10 6 10 6-10 6 10 6-10 6 10 6-10z" fill="#fff" stroke-width="2.5"/></g><path d="M12 64l6-9 6 9 6-9 6 9 6-9 6 9 6-9 6 9 6-9 6 9 6-9 6 9z" fill="#fff" stroke-width="2.5"/><path d="M12 63h76v23q0 4-4 4H16q-4 0-4-4z" fill="#c9793a"/><path d="M68 64h20v22q0 4-4 4H68z" fill="#9d5523" stroke="none"/><path d="M22 63h10v27H22zM70 63h10v27H70z" fill="#ffcf3f" stroke-width="2.5"/><path d="M12 63h76v23q0 4-4 4H16q-4 0-4-4z" fill="none"/>`,
    `<ellipse cx="42" cy="48" rx="10" ry="8" fill="#ffe92e"/><ellipse cx="39" cy="48" rx="2" ry="6" fill="#16324a" stroke="none"/><path d="M46 60c-3 24 18 26 17 0z" fill="#ff5d8a"/><path d="M54 64v9" stroke-width="2"/>`,
    `<path d="M36 43l12 5-12 5" fill="none" stroke="#ffe92e" stroke-width="4"/><path d="M42 60c-10 30 24 34 20 0z" fill="#ff5d8a"/><path d="M51 64v11" stroke-width="2"/>`],
].map(([n, body, a, b]) => ({ n, svg: `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="94" rx="34" ry="4" fill="#0002"/><g class="b" stroke="#16324a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}<g class="n">${a}</g><g class="x">${b}</g></g></svg>` }));
let foeL = [], foeB = -1;
function nextFoe() { if (!foeL.length) do foeL = shuf(FOES.map((_, i) => i)); while (foeL[foeL.length - 1] === foeB); return foeB = foeL.pop(); }
const STAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9z" fill="#ffd53d" stroke="#c98a10" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const ic = p => `<svg viewBox="0 0 24 24" fill="none" stroke="#16324a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC = { home: ic('<path d="M3 12l9-8 9 8M6 10v10h12V10"/>'), map: ic('<path d="M6 21V4l12 5-12 5"/>'), kan: ic('<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3M12 20h8"/>'), dex: ic('<path d="M4 4h7v16H4zM13 4h7v16h-7z"/>'), gacha: ic('<path d="M12 3c5 0 8 7 8 11a8 7 0 0 1-16 0c0-4 3-11 8-11zM5 12l4 2 3-3 3 3 4-2"/>'), shop: ic('<path d="M12 21v-6M12 15a6 6 0 1 1 0-12 6 6 0 0 1 0 12zM12 12l3-3M4 21h16"/>'), on: ic('<path d="M4 9v6h4l5 4V5L8 9zM17 9q2 3 0 6"/>'), off: ic('<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>'), x: ic('<path d="M5 5l14 14M19 5L5 19"/>'), adult: ic('<path d="M5 20V10M12 20V4M19 20v-7"/>') };
// 島のかざり。x,y は島の絵での左上、w は大きさ
const ITEMS = [
  ['花ばたけ', 362, 254, 72, '<g stroke="#43a340" stroke-width="3"><path d="M20 94V72M42 96V66M64 95V74M84 96V68"/></g><g fill="#ff6b86"><circle cx="20" cy="66" r="10"/><circle cx="64" cy="68" r="10"/></g><g fill="#fff"><circle cx="42" cy="60" r="10"/><circle cx="84" cy="62" r="10"/></g><g fill="#ffd53d"><circle cx="20" cy="66" r="4"/><circle cx="42" cy="60" r="4"/><circle cx="64" cy="68" r="4"/><circle cx="84" cy="62" r="4"/></g>'],
  ['りんごの木', 100, 130, 135, '<path d="M44 96V60h12v36z" fill="#9a6237"/><circle cx="50" cy="38" r="32" fill="#5dbb3f"/><path d="M81 32a32 32 0 0 1-58 23c20 8 48 2 58-23z" fill="#3f9a35"/><g fill="#e23b52"><circle cx="36" cy="32" r="6"/><circle cx="60" cy="24" r="6"/><circle cx="58" cy="50" r="6"/></g>'],
  ['まるいお池', 212, 176, 116, '<ellipse cx="50" cy="78" rx="46" ry="16" fill="#e6d3a3"/><ellipse cx="50" cy="77" rx="41" ry="13" fill="#46bfe8"/><path d="M22 74q8-4 16 0M52 82q8-4 18 0" stroke="#fff" stroke-width="3" fill="none"/>'],
  ['赤いやねの家', 455, 122, 145, '<path d="M18 46h64v50H18z" fill="#fff4d6"/><path d="M66 46h16v50H66z" fill="#ecd8a4"/><path d="M8 50L50 12l42 38z" fill="#e23b52"/><path d="M50 12l42 38H72z" fill="#a8213a"/><path d="M42 96V68h18v28z" fill="#9a6237"/><circle cx="32" cy="60" r="7" fill="#46bfe8"/>'],
  ['にじ', 205, 30, 300, '<g fill="none" stroke-width="5"><path d="M8 92a42 42 0 0 1 84 0" stroke="#e23b52"/><path d="M13 92a37 37 0 0 1 74 0" stroke="#ff9a57"/><path d="M18 92a32 32 0 0 1 64 0" stroke="#ffd53d"/><path d="M23 92a27 27 0 0 1 54 0" stroke="#6fcf5c"/><path d="M28 92a22 22 0 0 1 44 0" stroke="#59b8f0"/></g>'],
  ['ふうしゃ', 230, 105, 140, '<path d="M38 96l6-54h12l6 54z" fill="#fff"/><path d="M54 42l8 54H50z" fill="#cfe6ee"/><g fill="#ff9a57" stroke="#dc6c2c" stroke-width="2"><path d="M50 42L42 8h14zM50 42l34-8v14zM50 42l8 34H44zM50 42l-34 8V36z"/></g><circle cx="50" cy="42" r="5" fill="#16324a"/>'],
  ['ききゅう', 560, 66, 130, '<path d="M50 6c22 0 32 16 32 30S64 66 58 72H42C36 66 18 50 18 36S28 6 50 6z" fill="#ffd53d"/><path d="M50 6c10 0 14 16 14 30s-5 30-8 36H44c-3-6-8-22-8-36S40 6 50 6z" fill="#e23b52"/><path d="M42 72l2 10M58 72l-2 10" stroke="#16324a" stroke-width="2"/><path d="M41 82h18l-2 13H43z" fill="#9a6237"/>'],
  ['星のとう', 335, 78, 155, '<path d="M36 96V36h28v60z" fill="#ffe3e8"/><path d="M54 36h10v60H54z" fill="#ff9db0"/><path d="M30 38L50 14l20 24z" fill="#2f9fd0"/><path d="M50 0l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd53d"/><circle cx="50" cy="52" r="6" fill="#16324a"/><path d="M43 96V78h14v18z" fill="#a8213a"/>'],
].map(([n, x, y, w, svg], i) => ({ i, n, x, y, w, svg }));
// かざりがもらえる もくひょう（かんたんな順）: [かざりの番号, もくひょう, いくつで, いまの数]
const kings = () => STAGES.filter(s => stageOf(en(s.id)) > 2).length;
const WAY = [
  [0, 'もふもふを1ぴき かえす', 1, () => born().length],
  [1, 'スタンプを1こ あつめる', 1, () => S.stamps],
  [2, '1回で正かいを50問', 50, () => Object.values(S.st).reduce((a, x) => a + x[0], 0)],
  [3, 'もふもふを5ひき かえす', 5, () => born().length],
  [6, '王さまを1ぴき 育てる', 1, kings],
  [4, 'スタンプを5こ あつめる', 5, () => S.stamps],
  [5, '漢字30字を 見ないで書く', 30, () => Object.values(S.kj).filter(a => a[1] > 0).length],
  [7, '王さまを5ひき 育てる', 5, kings],
];
// もくひょうをこえたかざりを島に足して、新しくもらった番号を返す
function grant() { const L = WAY.filter(([k, , need, f]) => !S.items.includes(k) && f() >= need).map(w => w[0]); if (L.length) { S.items.push(...L); save(); } return L; }

const friends = () => [...born().map(s => s.id), ...GACHA.PRIZES.filter(p => p.kind === 'mofu' && S.g.own[p.id]).map(p => p.id)]; // 島に出られる子みんな
const isle = () => { const L = friends(); return [...new Set([S.g.pal, ...S.isl])].filter(k => L.includes(k)).slice(0, 7); }; // かならず島にいる子。つれている子が先頭
function island() {
  const got = S.items.map(i => ITEMS[i]).filter(Boolean).sort((a, b) => a.y + a.w - b.y - b.w);
  const sky = S.g.sky && GACHA.SKY[S.g.sky.slice(4)];
  const fix = isle(), b = [...fix, ...shuf(friends().filter(k => !fix.includes(k)))].slice(0, 7), slots = [[291, 232, 118], [176, 240, 104], [420, 238, 104], [528, 212, 98], [74, 210, 98], [240, 160, 90], [370, 158, 90]];
  const list = b.length ? b.map(k => { const s = STAGES.find(x => x.id === k); return s ? [s.i, shape(k)] : [k]; }) : [[0, 0], [15, 0], [3, 0]];
  return `<svg id="isle" viewBox="0 62 700 380" role="img" aria-label="もふもふたちがくらす空の島">${sky ? sky.svg : ''}
  <g fill="#fff" opacity=".85"><path d="M20 110a22 22 0 0 1 34-20 30 30 0 0 1 56 6 18 18 0 0 1 6 34H34a20 20 0 0 1-14-20z"/><path d="M590 190a18 18 0 0 1 28-14 26 26 0 0 1 46 8 15 15 0 0 1 2 28h-62a16 16 0 0 1-14-22z"/></g>
  <g opacity=".55"><path d="M30 268h110q-20 40-55 52-38-12-55-52z" fill="#8fb9a5"/><ellipse cx="85" cy="268" rx="56" ry="13" fill="#a8dc8a"/></g>
  ${got.filter(i => i.n === 'にじ').map(item).join('')}
  <path d="M64 296q36 60 116 76 40 46 96 32 60 40 118-4 82 8 112-46 98 0 130-62z" fill="#a8744a"/><path d="M350 404q24 6 44-4 82 8 112-46 98 0 130-62l-200 10q20 60-86 102z" fill="#83552f"/>
  <path d="M180 340l22 14-10 14zM300 360l30 8-16 18zM470 336l28 4-18 18z" fill="#c99667"/>
  <ellipse cx="350" cy="290" rx="290" ry="66" fill="#5dbb3f"/><ellipse cx="350" cy="280" rx="288" ry="60" fill="#86d35f"/><path d="M280 334q40-34 26-66 34 6 66-2-30 30 14 72-60 8-106-4z" fill="#f3dfae"/>
  ${got.filter(i => i.n !== 'にじ').map(item).join('')}
  ${list.map(([i, s], n) => { const [x, y, w] = slots[n]; return [y + w, `<svg class="hop" data-a="hop" data-v="${i}" x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 100 100" overflow="visible"><g style="animation-delay:-${n * .4}s">${typeof i === 'string' ? palArt(i, n ? '' : hat()) : n ? mon(i, s) : wear(i, s)}</g></svg>`]; }).sort((a, b) => a[0] - b[0]).map(a => a[1]).join('')}</svg>`;
}
const item = i => `<svg x="${i.x}" y="${i.y}" width="${i.w}" height="${i.w}" viewBox="0 0 100 100">${i.svg}</svg>`;

/* ---------- 英語の読み上げ ---------- */
const SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16.500 9q2 3 0 6M19.500 6.500q4 5.500 0 11"/></svg>';
const SAYB = `<div class="sayb"><button class="big" data-a="hear">${SPK}きく</button><button class="sub" data-a="hear" data-v="slow">ゆっくり</button><button class="sub" data-a="moji">文字を見る</button></div><p id="moji" lang="en"></p>`;
const speak = (t, slow) => { if (!EIGO.say(t, slow) && cur()?.t !== 'pen') say('英語の声が出ないときは「文字を見る」をおしてね'); };

/* ---------- 問題の図 ---------- */
const T = (x, y, t, z = 15, a = 'middle') => `<text x="${x}" y="${y}" font-size="${z}" font-weight="800" text-anchor="${a}" fill="#16324a">${esc(t)}</text>`;
const FIG = {
  say: () => SAYB,
  hear: f => `<div class="hw">${f.p ? `<div class="epic">${epic(f.s, f.p)}</div>` : ''}${SAYB.replace(/<button[^>]*data-a="moji".*?<\/button>/, '')}</div>`,
  abc: f => { const r = MOJI.word(f.w); return `<svg class="abc" viewBox="0 0 ${r.w} 109" role="img" aria-label="${esc(f.w)}">${r.svg}</svg>`; },
  pic: f => `<div class="epic">${epic(f.s, f.w)}</div>${f.say ? SAYB : ''}`,
  cnt: f => `<div class="cnt" role="img" aria-label="絵がならんでいるところ">${Array.from({ length: f.n }, () => `<span>${esc(f.p)}</span>`).join('')}</div>`,
  none: () => '',
  col: f => { const w = Math.max(String(f.a).length, String(f.b).length + 1, String(f.r ?? '').length), c = `<div class="col">${String(f.a).padStart(w)}\n${esc(f.o)}${String(f.b).padStart(w - 1)}</div>`; return f.r === undefined ? c : `<div class="colr">${c}<div class="col" style="border:0">${f.r}</div></div>`; },
  tbl: f => `<table class="tbl">${f.c ? `<caption>${esc(f.c)}</caption>` : ''}<tr>${f.h.map(x => `<th>${esc(x)}</th>`).join('')}</tr>${f.r.map(r => `<tr>${r.map((x, i) => i || typeof x === 'number' || x === '□' ? `<td>${esc(x)}</td>` : `<th>${esc(x)}</th>`).join('')}</tr>`).join('')}</table>`,
  dots: f => `<svg width="${f.c * 26 + 14}" viewBox="0 0 ${f.c * 26 + 14} ${f.r * 26 + 6}" role="img" aria-label="たてに${f.r}こ、横に${f.c}こならんだ丸">${Array.from({ length: f.r * f.c }, (_, i) => { const x = i % f.c; return `<circle cx="${16 + x * 26 + (x > 9 ? 8 : 0) - 4}" cy="${16 + Math.floor(i / f.c) * 26}" r="10" fill="${x > 9 ? '#ff9a57' : '#2f9fd0'}"/>`; }).join('')}</svg>`,
  line: f => { const x = i => 40 + i * 340 / f.n; return `<svg width="420" viewBox="0 0 420 104" role="img" aria-label="数直線"><path d="M24 62H400" stroke="#16324a" stroke-width="3"/>${Array.from({ length: f.n + 1 }, (_, i) => { const L = f.lab.find(l => l[0] === i); return `<path d="M${x(i)} ${L ? 48 : 54}V${L ? 76 : 70}" stroke="#16324a" stroke-width="${L ? 3 : 2}"/>${L ? T(x(i), 97, L[1], 17) : ''}`; }).join('')}<path d="M${x(f.p)} 46l-8-14h5V8h6v24h5z" fill="#e23b52"/></svg>`; },
  pie: f => { const p = i => { const a = i / f.d * Math.PI * 2; return `${95 + Math.sin(a) * 85} ${95 - Math.cos(a) * 85}`; }; return `<svg width="190" viewBox="0 0 190 190" role="img" aria-label="同じ大きさに分けた円"><circle cx="95" cy="95" r="85" fill="#fff"/><path d="M95 95L${p(0)}A85 85 0 ${f.n * 2 > f.d ? 1 : 0} 1 ${p(f.n)}z" fill="#ff9db0"/><circle cx="95" cy="95" r="85" fill="none" stroke="#16324a" stroke-width="4"/>${Array.from({ length: f.d }, (_, i) => `<path d="M95 95L${p(i)}" stroke="#16324a" stroke-width="3"/>`).join('')}</svg>`; },
  seg: f => { const m = 20 + 380 * Math.min(.75, Math.max(.25, f.r)); return `<svg width="420" viewBox="0 0 420 104" role="img" aria-label="テープ図。全体は${f.t}"><path d="M20 34V26H400V34" stroke="#16324a" stroke-width="2" fill="none"/><path d="M175 8h70v30h-70z" fill="#fff"/>${T(210, 32, f.t, 20)}<path d="M20 44H${m}V88H20z" fill="#bfe8f7" stroke="#16324a" stroke-width="3"/><path d="M${m} 44H400V88H${m}z" fill="#ffe08a" stroke="#16324a" stroke-width="3"/>${T((20 + m) / 2, 73, f.a, 21)}${T((m + 400) / 2, 73, f.b, 21)}</svg>`; },
  tri: f => { const [a, b, c] = f.s, x = (a * a - b * b + c * c) / (2 * c), h = Math.sqrt(a * a - x * x), k = Math.min(190 / c, 130 / h), o = 125 - c * k / 2, X = o + x * k, Y = 158 - h * k; return `<svg width="250" viewBox="0 0 250 190" role="img" aria-label="辺の長さが${f.s.join('cm、')}cmの三角形"><path d="M${o} 158H${o + c * k}L${X} ${Y}z" fill="#d9f3c6" stroke="#16324a" stroke-width="4" stroke-linejoin="round"/>${T((o + X) / 2 - 10, (158 + Y) / 2, a + 'cm', 17, 'end')}${T((o + c * k + X) / 2 + 10, (158 + Y) / 2, b + 'cm', 17, 'start')}${T(125, 182, c + 'cm', 17)}</svg>`; },
  sq: f => `<svg width="190" viewBox="0 0 190 200" role="img" aria-label="正方形の中にぴったり入った円"><path d="M20 10H170V160H20z" fill="#fff" stroke="#16324a" stroke-width="4"/><circle cx="95" cy="85" r="75" fill="#fff1b0" stroke="#e23b52" stroke-width="4"/><circle cx="95" cy="85" r="4"/>${T(95, 187, f.s + 'cm', 18)}</svg>`,
  clock: f => { const p = (a, r) => `${100 + Math.sin(a) * r} ${100 - Math.cos(a) * r}`, u = Math.PI / 30, h = (f.h % 12 + f.m / 60) * 5 * u; return `<svg width="200" viewBox="0 0 200 200" role="img" aria-label="時計"><circle cx="100" cy="100" r="94" fill="#fff" stroke="#46bfe8" stroke-width="9"/>${Array.from({ length: 60 }, (_, i) => `<path d="M${p(i * u, 87)}L${p(i * u, i % 5 ? 83 : 78)}" stroke="#16324a" stroke-width="${i % 5 ? 1.3 : 3}"/>`).join('')}${Array.from({ length: 12 }, (_, i) => { const [x, y] = p((i + 1) * 5 * u, 65).split(' '); return T(x, +y + 7, i + 1, 19); }).join('')}<path d="M100 100L${p(h, 42)}" stroke="#16324a" stroke-width="8" stroke-linecap="round"/><path d="M100 100L${p(f.m * u, 74)}" stroke="#e23b52" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="7" fill="#16324a"/></svg>`; },
  scale: f => { const p = (g, r) => { const a = g / 1000 * Math.PI * 2; return `${110 + Math.sin(a) * r} ${110 - Math.cos(a) * r}`; }; return `<svg width="230" viewBox="0 0 220 220" role="img" aria-label="1kgまではかれるはかり"><circle cx="110" cy="110" r="104" fill="#fff" stroke="#ff9a57" stroke-width="8"/>${Array.from({ length: 100 }, (_, i) => `<path d="M${p(i * 10, 97)}L${p(i * 10, i % 10 ? i % 5 ? 91 : 87 : 82)}" stroke="#16324a" stroke-width="${i % 10 ? 1.2 : 3.2}"/>`).join('')}${Array.from({ length: 10 }, (_, i) => { const [x, y] = p(i * 100, 66).split(' '); return T(x, +y + 5, i ? i * 100 : '0', 14); }).join('')}<path d="M110 110L${p(f.g, 80)}" stroke="#e23b52" stroke-width="4" stroke-linecap="round"/><circle cx="110" cy="110" r="8" fill="#e23b52"/>${T(110, 146, '1めもり10g', 12)}</svg>`; },
  cup: f => `<svg width="150" viewBox="0 0 150 190" role="img" aria-label="1Lのますに入った水"><path d="M30 ${175 - f.n * 15}h80v${f.n * 15}H30z" fill="#7ed7f3"/><path d="M30 15v160h80V15" fill="none" stroke="#16324a" stroke-width="5"/>${Array.from({ length: 10 }, (_, i) => `<path d="M30 ${160 - i * 15}h${i === 9 ? 80 : 22}" stroke="#16324a" stroke-width="2.5"/>`).join('')}${T(130, 31, '1L', 19)}</svg>`,
  tape: f => `<svg width="420" viewBox="0 0 420 92" role="img" aria-label="1mのテープ図">${Array.from({ length: f.d }, (_, i) => `<path d="M${10 + i * 400 / f.d} 36h${400 / f.d}v44H${10 + i * 400 / f.d}z" fill="${i < f.n ? '#ff9db0' : '#fff'}" stroke="#16324a" stroke-width="3"/>`).join('')}<path d="M10 28V20H410V28" stroke="#16324a" stroke-width="2" fill="none"/><path d="M190 8h40v24h-40z" fill="#fff"/>${T(210, 27, '1m', 19)}</svg>`,
  circ: f => `<svg width="190" viewBox="0 0 190 190" role="img" aria-label="円"><circle cx="95" cy="95" r="85" fill="#fff1b0" stroke="#16324a" stroke-width="4"/><path d="M95 95h85" stroke="#e23b52" stroke-width="5"/><circle cx="95" cy="95" r="5"/>${T(138, 86, f.r + 'cm', 18)}${T(84, 120, '中心', 15)}</svg>`,
  balls: f => `<svg width="${f.n * 62 + 16}" viewBox="0 0 ${f.n * 62 + 16} 78" role="img" aria-label="箱にならんだボール"><path d="M6 6h${f.n * 62 + 4}v66H6z" fill="#fff4d6" stroke="#9a6237" stroke-width="5"/>${Array.from({ length: f.n }, (_, i) => `<circle cx="${39 + i * 62}" cy="39" r="30" fill="#59b8f0"/><circle cx="${30 + i * 62}" cy="29" r="7" fill="#fff" opacity=".7"/>`).join('')}</svg>`,
  bar: f => { const y = n => 206 - n * 17; return `<svg width="380" viewBox="0 0 380 240" role="img" aria-label="${esc(f.name)}のぼうグラフ">${T(200, 18, f.name, 16)}${T(30, 20, `(${f.unit})`, 13)}${Array.from({ length: 11 }, (_, i) => `<path d="M52 ${y(i)}H370" stroke="${i % 5 ? '#c5dbe3' : '#16324a'}" stroke-width="${i % 5 ? 1 : 1.8}"/>${i % 5 ? '' : T(44, y(i) + 5, i * f.step, 15, 'end')}`).join('')}${f.lab.map((l, i) => { const h = f.v[i] / f.step; return `<path d="M${74 + i * 76} ${y(h)}h40V206h-40z" fill="${['#e23b52', '#ff9a57', '#5dbb3f', '#2f9fd0'][i]}"/>${T(94 + i * 76, 226, l, 14)}`; }).join('')}<path d="M52 30V206H370" stroke="#16324a" stroke-width="3" fill="none"/></svg>`; },
};

/* ---------- 画面 ---------- */
let view = 'home', Q = null, sure = false, picking = false;
const chips = () => `<span class="chip" aria-label="星のかけら">${STAR}${S.coins}</span><button class="ib" data-a="snd" aria-label="${S.snd ? '音を消す' : '音を出す'}">${S.snd ? IC.on : IC.off}</button>`;
const head = t => `<header><h1>${t}</h1>${chips()}<button class="ib" data-a="go" data-v="adult" aria-label="おうちの人へ">${IC.adult}</button></header>`;
const nextStage = tab => { const d = D(), L = STAGES.filter(s => s.subj === (tab || (d.m + d.k + (d.e || 0) !== 1 ? S.tab : d.m ? 'k' : 'm'))); return L.find(s => en(s.id) && stageOf(en(s.id)) < 2) || L.find(s => !en(s.id)) || L.slice().sort((a, b) => en(a.id) - en(b.id))[0]; };
const bar = (v, a, b) => `<div class="bar"><i style="width:${Math.max(0, Math.min(100, (v - a) / (b - a) * 100))}%"></i></div>`;
const growBar = e => { const s = stageOf(e); return s > 2 ? bar(1, 0, 1) : bar(e, GROW[s - 1] || 0, GROW[s]); };
const MIS = d => [['クエストを1回クリア', d.q > 0, `${Math.min(d.q, 1)}/1`], ['1回で正かいを10問', d.c >= 10, `${Math.min(d.c, 10)}/10`], ['ちがう教科を2つやる', !!d.m + !!d.k + !!d.e > 1, `${Math.min(2, !!d.m + !!d.k + !!d.e)}/2`]];
const missions = () => `<ul class="mis">${MIS(D()).map(([t, ok, n]) => `<li><span class="${ok ? '' : 'off'}">${STAR}</span>${t}<b>${ok ? 'できた！' : n.replace('/', ' / ')}</b></li>`).join('')}</ul>`;
const V = {
  home() {
    const n = nextStage(), lv = level(), a = 14 * (lv - 1) ** 2, b = 14 * lv ** 2, s5 = S.stamps % 5, full = S.stamps && !s5 && D().st;
    return `${head('もふもふ星島クエスト')}${island()}
    <div class="go"><button class="big" data-a="play" data-v="${n.id}">${S.xp ? 'つづきの' : 'さいしょの'}ぼうけんへ</button>${S.miss.length ? `<button class="sub" data-a="play" data-v="rv">まちがい直し ${S.miss.length}問</button>` : ''}${canPull() ? '<button class="sub gold" data-a="go" data-v="gacha">ガチャがひける！</button>' : ''}</div>
    <div class="two"><div class="panel"><h2>きょうのミッション</h2>${missions()}</div>
    <div class="panel"><h2>スタンプ ${S.stamps}こ</h2><div class="stamps" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= s5 || full ? 'on' : ''}">${i <= s5 || full ? STAR : ''}</i>`).join('')}</div><p style="margin-top:8px">ミッションを3つクリアで1こ。5こで宝箱！ ガチャチケットも1まいもらえるよ。休んだ日があっても、へらないよ。</p></div>
    <div class="panel"><h2>レベル ${lv}　${title()}</h2>${bar(S.xp, a, b)}<p style="margin-top:8px">つぎのレベルまで、あと${b - S.xp}ポイント。かえったもふもふは ${born().length} / ${STAGES.length}ひき。</p></div></div>`;
  },
  map() {
    const n = nextStage(S.tab);
    return `${head('どこへ行く？')}<div class="tabs"><button data-a="tab" data-v="m" aria-pressed="${S.tab === 'm'}">算数</button><button data-a="tab" data-v="k" aria-pressed="${S.tab === 'k'}">国語</button><button data-a="tab" data-v="e" aria-pressed="${S.tab === 'e'}">英語</button></div>
    <div class="map">${STAGES.filter(s => s.subj === S.tab).map(s => { const e = en(s.id), t = stageOf(e); return `<button class="st ${s.subj} ${s === n ? 'next' : ''}" data-a="play" data-v="${s.id}"><span class="pic">${pic(s.i, shape(s.id))}</span><b>${s.name}</b><small>${s.sub}</small>${growBar(e)}</button>`; }).join('')}</div>`;
  },
  kan() {
    const did = i => KANJI.filter(x => S.kj[x.k]?.[i]).length, t = S.km === 'trace';
    return `${head('漢字ノート')}<p style="margin-top:8px;font-weight:800">見ないで書けた ${did(1)} / ${KANJI.length}字　なぞった ${did(0)}字</p>
    <div class="tabs"><button data-a="km" data-v="blind" aria-pressed="${!t}">見ないで書く</button><button data-a="km" data-v="trace" aria-pressed="${t}">なぞる</button></div>
    <div class="kans">${Array.from({ length: 20 }, (_, g) => { const L = KANJI.slice(g * 10, g * 10 + 10); return `<section class="panel"><div class="kt"><h2>${g + 1}</h2><button class="sub" data-a="note" data-v="${L.map(x => x.k).join('')}">10字まとめて</button></div><div class="kg">${L.map(x => { const [a, b] = S.kj[x.k] || [0, 0]; return `<button class="klee ${b ? 'b' : a ? 'a' : ''}" data-a="note" data-v="${x.k}" aria-label="${x.k}${b ? '、見ないで書けた' : a ? '、なぞった' : ''}">${x.k}${b ? STAR : ''}</button>`; }).join('')}</div></section>`; }).join('')}</div>`;
  },
  dex: () => picking ? V.pick() : `${head(`もふもふ図かん　${born().length} / ${STAGES.length}`)}${friends().length ? '<div class="row" style="margin-top:14px"><button class="sub gold" data-a="pick">島に出す子をえらぶ</button></div>' : ''}<div class="map" style="margin-top:14px">${STAGES.map(s => { const e = en(s.id), t = stageOf(e); return `<button class="st ${s.subj}" data-a="${t ? 'meet' : 'play'}" data-v="${s.id}"><span class="pic">${pic(s.i, shape(s.id) || 1, t ? '' : 'class="sil"')}</span><b>${t ? s.mon : '？？？'}</b><small>${t ? STEP[t] : `「${s.name}」にいるよ`}</small>${growBar(e)}</button>`; }).join('')}</div>`,
  pick() {
    const L = isle(), all = friends(), card = k => {
      const s = STAGES.find(x => x.id === k), n = L.indexOf(k) + 1;
      return `<button class="st ${s ? s.subj : ''} ${n ? 'on' : ''}" data-a="put" data-v="${k}" aria-pressed="${!!n}"><span class="pic">${n ? `<em class="pop">${n}</em>` : ''}${s ? pic(s.i, shape(k)) : art(prize(k))}</span><b>${s ? s.mon : prize(k).name}</b><small>${k === S.g.pal ? 'つれている子' : n ? '島にいるよ' : 'タッチでえらぶ'}</small></button>`;
    };
    return `${head('島に出す子をえらぶ')}<div class="pk"><b class="pop">${L.length} / 7ひき</b>${S.isl.length ? '<button class="sub" data-a="omakase">おまかせにもどす</button>' : ''}<button class="big" data-a="picked">できた！</button></div>
    <p style="font-weight:800">1番の子がまん中に来て、ぼうしをかぶるよ。あいている場所には、ほかの子があそびに来るよ。</p>
    ${[['図かんのもふもふ', all.filter(k => !prize(k))], ['ガチャのもふもふ', all.filter(prize)]].filter(x => x[1].length).map(([t, l]) => `<section><h2>${t}</h2><div class="map">${l.map(card).join('')}</div></section>`).join('')}`;
  },
  gacha() {
    const g = S.g, A = GACHA, got = A.PRIZES.filter(p => g.own[p.id]).length;
    const card = p => { const n = g.own[p.id], on = g[SLOT[p.kind]] === p.id; return `<button class="st gc r${p.rank} ${on ? 'use' : ''}" data-a="use" data-v="${p.id}" ${n ? `aria-pressed="${on}"` : ''}><span class="pic"><em class="pop">${RK[p.rank]}</em>${n ? art(p) : art(p).replace('<svg', '<svg class="sil"')}</span><b>${n ? p.name : '？？？'}</b><small>${on ? { mofu: 'つれている', hat: 'かぶっている', sky: '今の空' }[p.kind] : n ? `タッチで ${USE[p.kind]}` : `しずく${A.SWAP[p.rank]}こで こうかん`}</small></button>`; };
    return `${head('星よびガチャ')}<div class="gm"><div class="gu" aria-hidden="true">${A.PRIZES.filter(p => p.rank > 2).map(art).join('')}</div>
    <p class="pop gq">あと${A.LIMIT - g.pity}回までに、かならずウルトラレア！</p>
    <div class="row"><button class="big" data-a="pull" data-v="1">1回ひく<small>${g.tk ? `チケット ${g.tk}まい` : `星のかけら ${PRICE}こ`}</small></button><button class="big gold" data-a="pull" data-v="10">10回ひく<small>星のかけら ${PRICE * 10}こ</small></button></div>
    <p>${g.n ? '10回ひくと、スーパーレアより上が1つは出るよ。' : 'さいしょの1回は、スーパーレアより上が出るよ！'}</p>
    <details><summary>出やすさを見る</summary><p>1回ごとに、${A.RANK.map((r, i) => `${r} ${A.RATE[i]}%`).join('、')}。${A.LIMIT}回つづけてウルトラレアが出なかったときは、かならず出ます。同じランクの中では、まだ持っていないものが出やすくなっています。</p></details></div>
    <p class="gd"><b>あつめたもの ${got} / ${A.PRIZES.length}</b><b>星のしずく ${g.drop}こ</b><span>同じものが出たら、しずくになるよ。ためると、ほしいものとこうかんできる。</span></p>
    ${[['mofu', 'ガチャのもふもふ'], ['hat', 'ぼうし・かざり'], ['sky', '島の空']].map(([k, t]) => `<section><h2>${t}</h2><div class="map">${A.PRIZES.filter(p => p.kind === k).sort((a, b) => b.rank - a.rank).map(card).join('')}</div></section>`).join('')}`;
  },
  shop: () => `${head(`島のかざり　${S.items.length} / ${ITEMS.length}`)}<p style="margin-top:8px;font-weight:800">もくひょうをクリアすると、島にかざりがふえるよ！ 星のかけらは、つかわないよ。</p><div class="map shop" style="margin-top:14px">${WAY.map(([k, t, need, f]) => { const i = ITEMS[k], h = S.items.includes(k), v = Math.min(f(), need); return `<button class="st ${h ? 'has' : ''}" data-a="deco" data-v="${k}"><span class="pic"><svg viewBox="0 0 100 100" aria-hidden="true">${i.svg}</svg></span><b>${i.n}</b><small>${h ? '島にあるよ' : `${t}<br><b>${v} / ${need}</b>`}</small>${bar(h ? 1 : v, 0, h ? 1 : need)}</button>`; }).join('')}</div>`,
  adult() {
    const w = [-6, -5, -4, -3, -2, -1, 0].map(o => [day(o), S.days[day(o)]?.n || 0]), mx = Math.max(8, ...w.map(x => x[1]));
    const L = STAGES.filter(s => S.st[s.id]?.[1]).map(s => ({ s, p: Math.round(S.st[s.id][0] / S.st[s.id][1] * 100), n: S.st[s.id][1] })).sort((a, b) => a.p - b.p);
    return `${head('おうちの人へ')}<section class="panel"><h2>この1週間に解いた問題数</h2><div class="week">${w.map(([d, n]) => `<div>${n}<i style="height:${n / mx * 90 + 3}px"></i>${+d.slice(5, 7)}/${+d.slice(8)}</div>`).join('')}</div></section>
    <section class="panel"><h2>単元ごとの、1回目で正解した割合</h2>${L.length ? `<p style="margin-bottom:10px">低い順に並べています。上にある単元から一緒に見てあげてください。</p><div class="rep">${L.map(({ s, p, n }) => `<span>${s.name}</span>${bar(p, 0, 100)}<b>${p}%（${n}問）</b>`).join('')}</div>` : '<p>クエストを1回クリアすると、ここに表示されます。</p>'}</section>
    <section class="panel"><h2>このアプリのしくみ</h2><p>1回は8問です。まちがえるとヒントが出て、2回まちがえた問題は解説のあと、最後にもう一度出ます。単元はどれでも選べるので、学校の進み方に合わせて使えます。英語は、端末に入っている英語の音声で読み上げます。音声がない端末では「文字を見る」で進められます。英語の字は、なぞるときは書き順の1つの例を案内し、見ないで書くときは形と高さだけを見ます（英語の書き順は、教科書によってちがうため）。漢字がわからないときは、「なぞっておぼえる」をやると先へ進み、その字は「まちがい直し」に入ります。漢字の「見ないで書く」は、字の形と書き順を別々に見ます。形が合っていれば正解とし、書き順がちがうときはお手本を見せます。「なぞる」は1画ずつ順番と向きを見ます。とめ、はね、はらいは判定しません。形の判定は目安なので、正しく書けているのに×になったときは「お手本と同じに書けていた」を押してください。</p><p style="margin-top:8px"><b>ガチャについて：</b>問題を解いてもらえる「星のかけら」（1回${PRICE}こ）か、毎日のミッションとレベルアップでもらえるチケットだけで引けます。お金を使うところはありません。期間限定の品はなく、出る割合はガチャの画面に書いてあります。${GACHA.LIMIT}回までに必ず最高ランクが出て、同じ品が出たときは交換用の「しずく」になります。</p><p style="margin-top:8px"><b>記録の保存先：</b>${{ ok: 'お使いのClaudeアカウント（ほかの端末でも続きから遊べます）', none: 'この端末の中（ホーム画面に追加して使うのがおすすめです）', err: '今はこのブラウザの中だけ（アカウントへの保存に失敗しました。開き直すと再度試します）', wait: '確認しています' }[cloud]}</p><p style="margin-top:8px"><b>書き順データ：</b><a href="https://kanjivg.tagaini.net/">KanjiVG</a>（© Ulrich Apel、<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>）から3年生の200字を取り出して使っています。教科書や学校で習う書き順とちがう場合は、学校のほうに合わせてください。</p></section>
    <section class="panel"><h2>記録のバックアップと引っこし</h2><p>記録を文字にしてコピーし、メモなどに貼っておけます。新しい端末では、その文字を貼って読みこみます。今の記録は置きかわります。</p><textarea id="bk" rows="3" aria-label="記録の文字" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea><div class="row"><button class="sub" data-a="copy">記録をコピー</button><button class="sub" data-a="load">貼った記録を読みこむ</button></div></section>
    <section class="row"><button class="sub" data-a="reset">${sure ? '本当に全部消す（元に戻せません）' : '記録を消して最初から'}</button>${sure ? '<button class="sub" data-a="go" data-v="adult">やめる</button>' : ''}</section>`;
  },
};
function nav() { $('#nav').innerHTML = Q ? '' : `<nav>${[['home', 'しま'], ['map', 'ぼうけん'], ['kan', '漢字'], ['dex', '図かん'], ['gacha', 'ガチャ'], ['shop', 'かざり']].map(([v, t]) => `<button data-a="go" data-v="${v}" ${v === view ? 'aria-current="page"' : ''}>${IC[v]}${t}${v === 'gacha' && S.g.tk ? '<i aria-label="チケットあり"></i>' : ''}</button>`).join('')}</nav>`; }
// 図かんでタッチした子の大きな絵と、見た目のきりかえ
function card(v) {
  const s = STAGES.find(x => x.id === v), e = en(v), t = stageOf(e), l = shape(v), y = $('#md'); y?.remove();
  document.body.insertAdjacentHTML('beforeend', `<div id="md" data-a="mdx"><div class="panel ${y ? '' : 'in'}" data-a="nop" role="dialog" aria-modal="true" aria-label="${s.mon}"><button class="ib" data-a="mdx" aria-label="とじる">${IC.x}</button>
  <h2>${s.mon}</h2><div class="hero">${pic(s.i, l)}</div><p>${t > 2 ? '「さいこうのなかまだよ！」' : `「あと${GROW[t] - e}ポイントで、大きくなるよ！」`}</p>${growBar(e)}
  <h3>見た目をえらぶ</h3><div class="lk">${[1, 2, 3].map(n => `<button class="st ${s.subj} ${n === l ? 'on' : ''}" data-a="look" data-v="${v}:${n}" ${n > t ? 'disabled' : `aria-pressed="${n === l}"`}><span class="pic">${pic(s.i, n, n > t ? 'class="sil"' : '')}</span><b>${n > t ? 'まだだよ' : ['', '赤ちゃん', '大きいすがた', '王さま'][n]}</b></button>`).join('')}</div><p><small>見た目をかえても、育てた分はへらないよ。</small></p></div></div>`);
  $('#md .ib').focus({ preventScroll: true });
}
function show(v) {
  const L = v === 'home' ? grant() : []; if (L.length) setTimeout(() => { if (view === 'home' && !Q) { say(`島に「${L.map(k => ITEMS[k].n).join('」「')}」ができたよ！`); burst(80); } }, 400); // とちゅうでやめた分や、前からの記録の分
  $('#gs')?.remove(); $('#md')?.remove(); skin(v === 'home'); EIGO.stop(); view = v; Q = null; bits = []; app.className = ''; app.innerHTML = V[v](); nav(); scrollTo(0, 0); }

/* ---------- クエスト ---------- */
function start(id) {
  const rv = id === 'rv', s = STAGES.find(x => x.id === id);
  S.miss = S.miss.filter(q => q && q.sid);
  const L = rv ? shuf(S.miss).slice(0, 8) : s.gen(Math.min(3, stageOf(en(id)) + 1)).map(q => ({ ...q, sid: id }));
  if (!L.length) return show('home');
  if (s) S.tab = s.subj;
  Q = { id, L, i: 0, goal: L.length, done: 0, first: 0, combo: 0, best: 0, coins: 0, tries: 0 };
  draw();
}
// 漢字ノートから: えらんだ漢字だけを練習する
function note(ks, mode) {
  const L = shuf([...ks]).map(k => { const i = KANJI.findIndex(x => x.k === k); return { ...KQ[mode](KANJI[i]), sid: 'k' + (Math.floor(i / 50) + 1) }; });
  Q = { id: L[0].sid, note: ks, mode, L, i: 0, goal: L.length, done: 0, first: 0, combo: 0, best: 0, coins: 0, tries: 0 }; draw();
}
const cur = () => Q.L[Q.i];
function draw() {
  skin(false);
  bits = []; if (Q.foe === undefined) Q.foe = nextFoe();
  const q = cur(), rv = Q.id === 'rv', s = STAGES.find(x => x.id === (rv ? q.sid : Q.id)); Q.tries = 0; Q.lock = false; Q.hold = ''; Q.perfect = false; Q.in = q.t === 'num' ? q.a.map(() => '') : []; Q.sl = 0; Q.bad = [];
  app.className = 'play';
  app.innerHTML = `<header><button class="ib" data-a="go" data-v="${Q.note ? 'kan' : 'map'}" aria-label="やめてもどる">${IC.x}</button><h1>${rv ? 'まちがい直し' : Q.note ? '漢字ノート' : s.name}</h1>${chips()}</header>
  <div id="scene" class="${q.t === 'trace' || q.t === 'blind' || q.t === 'pen' ? 'low' : ''} ${Q.combo >= 5 ? 'fever' : ''}"><div id="hp" aria-label="${Q.goal}問のうち${Q.done}問できた">${Array.from({ length: Q.goal }, (_, i) => `<i class="${i < Q.done ? 'on' : ''}"></i>`).join('')}</div><div id="combo" class="pop"></div><div id="me">${mate(s.i, shape(s.id))}</div><div id="foe" class="f${Q.foe}">${FOES[Q.foe].svg}</div></div>
  <div id="card" class="${q.t === 'pen' ? 'pen' : ''}">${q.p ? `<div class="pas">${rich(q.p)}</div>` : ''}<div id="q" class="${q.big || q.t === 'trace' || q.t === 'blind' ? 'klee' : ''}">${rich(q.q)}</div><div class="fig">${q.fig && FIG[q.fig.k] ? FIG[q.fig.k](q.fig) : ''}</div><div id="in"></div><div id="fb" role="status"></div></div>`;
  if (q.aux) $('#combo').textContent = 'なぞっておぼえよう'; else if (q.rv) $('#combo').textContent = 'リベンジ！'; else if (!Q.i) $('#combo').innerHTML = `<small>${FOES[Q.foe].n}が<br>あらわれた！</small>`;
  nav(); input(); scrollTo(0, 0); EIGO.stop();
  if (q.say && S.snd) { const me = Q; wait(350).then(() => Q === me && cur() === q && !Q.lock && speak(q.say)); }
}
function input() {
  const q = cur(), box = $('#in');
  if (q.t === 'num') {
    let n = 0; const f = esc(q.f).replace(/□/g, () => { const i = n++; return `<button class="slot ${i === Q.sl ? 'on' : ''}" data-a="slot" data-v="${i}" aria-label="答え${i + 1}">${esc(Q.in[i])}</button>`; });
    box.innerHTML = `<div class="ans">${q.f === '□' ? '答え ' : ''}${f}</div><div class="pad">${[1, 2, 3, 4, 5, 'けす', 6, 7, 8, 9, 0, q.dot ? '.' : 'つぎ'].map(k => k === 'つぎ' && q.a.length < 2 ? '<span></span>' : `<button class="key" data-a="key" data-v="${k}" ${isNaN(k) && k !== '.' ? 'style="font-size:17px"' : ''}>${k}</button>`).join('')}<button class="key ok" data-a="key" data-v="ok">こたえる</button></div>`;
  } else if (q.t === 'ch' && (q.pics || q.ear)) {
    const b = (o, i) => `class="opt ${q.pics ? 'pico' : ''} ${Q.lock && o === q.a ? 'yes' : ''}" data-a="opt" data-v="${i}" ${Q.bad.includes(i) || Q.lock ? 'disabled' : ''}`;
    box.innerHTML = q.pics ? `<div class="opts pics">${q.opts.map((o, i) => { const x = EPIC[q.pics]?.[o] || {}; return `<button ${b(o, i)} aria-label="${esc(x.ja || o)}">${epic(q.pics, o)}${Q.lock ? `<small lang="en">${esc(o)}</small>` : q.cap ? `<small>${esc(x.ja)}</small>` : ''}</button>`; }).join('')}</div>`
      : `<div class="opts">${q.opts.map((o, i) => `<div class="ow"><button ${b(o, i)} lang="en">${rich(o)}</button><button class="ear" data-a="ear" data-v="${i}" aria-label="${esc(o)}をきく">${SPK}<small>きく</small></button></div>`).join('')}</div>`;
  } else if (q.t === 'ch') {
    box.innerHTML = `<div class="opts">${q.opts.map((o, i) => `<button class="opt ${q.big ? 'klee' : ''} ${Q.lock && o === q.a ? 'yes' : ''}" data-a="opt" data-v="${i}" ${Q.bad.includes(i) || Q.lock ? 'disabled' : ''}>${rich(o)}</button>`).join('')}</div>`;
  } else if (q.t === 'tile') {
    box.innerHTML = `<div class="tiles put" aria-label="ならべたところ">${Q.in.map((t, i) => `<button data-a="back" data-v="${i}">${rich(q.tiles[t])}</button>`).join('') || '下のカードをじゅんにタッチ'}</div><div class="tiles">${q.tiles.map((t, i) => `<button data-a="tile" data-v="${i}" ${Q.in.includes(i) ? 'disabled' : ''}>${rich(t)}</button>`).join('')}</div><div class="row"><button class="big" data-a="tok">こたえる</button></div>`;
  } else if (!Q.lock) (q.t === 'pen' ? moji : q.t === 'blind' ? blind : trace)(q, box);
}
function key(k) {
  const q = cur(); if (Q.lock || q.t !== 'num') return; sfx.tap();
  if (k === 'ok') {
    const e = Q.in.findIndex(x => x === '' || x === '.'); if (e >= 0) { Q.sl = e; input(); return say(e || Q.in.some(Boolean) ? 'もう1つの□にも、数字を入れてね' : '数字を入れてね'); }
    return judge(Q.in.every((x, i) => +x === +q.a[i]));
  }
  if (k === 'つぎ') Q.sl = (Q.sl + 1) % q.a.length;
  else if (k === 'けす') Q.in[Q.sl] = Q.in[Q.sl].slice(0, -1);
  else if (Q.in[Q.sl].length < 8 && !(k === '.' && (Q.in[Q.sl].includes('.') || !q.dot))) Q.in[Q.sl] += k;
  input();
}
/* ---------- 漢字を書く ---------- */
let pen = null, pencil = 0;
const GRID = '<path d="M54.5 2V107M2 54.5H107" stroke="#d5e9ef" stroke-dasharray="3 3"/>';
const mark = (M, i, arrow) => { const [x, y] = M[i].p[0], [a, b] = M[i].p[arrow ? 7 : 0], t = Math.atan2(b - y, a - x); return `${arrow ? `<path d="M${x} ${y}L${a} ${b}M${a - 6 * Math.cos(t - .6)} ${b - 6 * Math.sin(t - .6)}L${a} ${b}L${a - 6 * Math.cos(t + .6)} ${b - 6 * Math.sin(t + .6)}" class="ka"/>` : ''}<circle cx="${x}" cy="${y}" r="5.5" fill="#e23b52"/><text x="${x}" y="${y + 2.8}" font-size="8" font-weight="800" text-anchor="middle" fill="#fff">${i + 1}</text>`; };
async function ink(p) { // 1画ぶんの線を、書くように動かす
  const L = p.getTotalLength(), ms = calm ? 0 : 200 + L * 6; p.classList.add('demo');
  if (ms) p.animate([{ strokeDasharray: `${L} ${L}`, strokeDashoffset: L }, { strokeDasharray: `${L} ${L}`, strokeDashoffset: 0 }], { duration: ms, easing: 'ease-in-out' });
  await wait(ms + (calm ? 600 : 160));
}
const pts = P => P.map(p => p.map(v => v.toFixed(1)).join()).join(' ');
// 指とApple Pencilの入力。Pencilを使っているあいだは、画面にふれた手のひらを無視する
function board(cv, line, start, end) {
  let P = null, id;
  const at = e => { const r = cv.getBoundingClientRect(), b = cv.clientLeft; return [(e.clientX - r.left - b) / cv.clientWidth * 109, (e.clientY - r.top - b) / cv.clientHeight * 109]; };
  const paint = () => line.setAttribute('points', P ? pts(P) : '');
  cv.onpointerdown = e => {
    e.preventDefault(); if (e.pointerType === 'pen') { pencil = Date.now(); if (P && id !== e.pointerId) P = null; } else if (Date.now() - pencil < 4000) return;
    if (P || start() === false) return; id = e.pointerId; try { cv.setPointerCapture(id); } catch {} P = [at(e)]; paint();
  };
  cv.onpointermove = e => { if (!P || e.pointerId !== id) return; if (e.pointerType === 'pen') pencil = Date.now(); const L = e.getCoalescedEvents?.() || []; for (const x of L.length ? L : [e]) P.push(at(x)); paint(); };
  cv.onpointercancel = e => { if (e.pointerId === id) { P = null; paint(); } };
  cv.onpointerup = e => { if (!P || e.pointerId !== id) return; const L = P; P = null; paint(); end(L); };
}
const kjAdd = (k, i) => { const a = S.kj[k] ??= [0, 0]; a[i]++; };

// なぞる: 1画ずつ、書き順どおりに。n: つぎの画  bad: この画でまちがえた回数  slip: 字ぜんたいでまちがえた回数
function trace(q, box) {
  const M = KAKI.model(q.a), me = Q;
  box.innerHTML = `<p id="kn" class="pop"></p><svg id="cv" viewBox="0 0 109 109" role="img" aria-label="${esc(q.a)}を書くところ">${GRID}${M.map(s => `<path class="ks" d="${s.d}"/>`).join('')}<g id="kh"></g><polyline id="kp" class="ks me"/></svg><div class="row kb"><button class="sub" data-a="demo">書き順を見る</button><button class="sub" data-a="wipe">さいしょから</button><button class="sub" data-a="skip">とばす</button></div>`;
  const cv = $('#cv'), line = $('#kp'), ks = [...cv.querySelectorAll('path.ks')], alive = () => Q === me && cv.isConnected;
  const count = () => { $('#kn').textContent = `${Math.min(pen.n + 1, M.length)}画目　（ぜんぶで${M.length}画）`; };
  pen = { n: 0, bad: 0, slip: 0, busy: false, run: 0,
    stop() { this.run++; this.busy = false; ks.forEach((p, i) => { p.getAnimations().forEach(a => a.cancel()); p.classList.remove('demo'); p.classList.toggle('done', i < this.n); }); $('#kh').innerHTML = ''; },
    reset() { this.stop(); this.n = this.bad = 0; ks.forEach(p => p.classList.remove('done')); $('#fb').textContent = ''; count(); },
    async demo(from = 0, to = M.length) {
      if (this.busy) return this.stop(); this.busy = true; const run = ++this.run, go = () => alive() && this.run === run; line.setAttribute('points', ''); const h = $('#kh'); h.innerHTML = '';
      const all = !from && to === M.length; if (all) ks.forEach(p => p.classList.remove('done'));
      for (let i = from; i < to && go(); i++) { h.innerHTML += mark(M, i); await ink(ks[i]); }
      if (!go()) return; await wait(all ? 900 : 300); if (!go()) return;
      ks.forEach((p, i) => { p.classList.remove('demo'); p.classList.toggle('done', i < this.n); }); h.innerHTML = all ? '' : mark(M, this.n, true); this.busy = false;
    } };
  count();
  board(cv, line, () => { if (Q?.lock) return false; if (pen.busy) pen.stop(); }, S1 => {
    const { r, at: o } = KAKI.check(M, pen.n, S1), fb = $('#fb'); fb.className = '';
    if (r === 'ok') {
      ks[pen.n].classList.add('done'); tone(440 * 2 ** ([0, 2, 4, 7, 9][pen.n % 5] / 12 + Math.floor(pen.n / 5) % 3), 0, .16);
      pen.n++; pen.bad = 0; $('#kh').innerHTML = ''; fb.textContent = '';
      if (pen.n < M.length) return count();
      Q.tries = pen.slip > 2 ? 1 : 0; Q.perfect = !pen.slip; kjAdd(q.a, 0); return judge(true);
    }
    pen.bad++; pen.slip++; sfx.no(); $('#kh').innerHTML = mark(M, pen.n, true);
    const n = pen.n + 1; fb.textContent = r === 'order' ? `それは${o + 1}画目。先に${n}画目を書くよ。` : r === 'back' ? `${n}画目は、むきがぎゃくだよ。赤い丸から書こう。` : `${n}画目は、赤い丸からやじるしの方へ。うすい線の上を書こう。`;
    if (pen.bad > 1) pen.demo(pen.n, pen.n + 1);
  });
}

// 見ないで書く: 白いますに字を丸ごと書いて、「できた」で字の形と書き順を見る
const allM = {}; const modelOf = k => allM[k] ??= KAKI.model(k);
function blind(q, box) {
  const M = modelOf(q.a), me = Q;
  box.innerHTML = `<svg id="cv" viewBox="0 0 109 109" role="img" aria-label="漢字を書くところ">${GRID}<g id="ku"></g><g id="kh"></g><polyline id="kp" class="ks me"/></svg><div class="row kb" id="kb"><button class="sub" data-a="undo">1画もどす</button><button class="sub" data-a="wipe">ぜんぶ消す</button><button class="sub" data-a="giveup">わからない</button><button class="big" data-a="done">できた！</button></div>`;
  const cv = $('#cv'), paint = (bad = []) => { $('#ku').innerHTML = pen.L.map((s, i) => `<polyline class="ks ${bad.includes(i) ? 'demo' : 'me'}" points="${pts(s)}"/>`).join(''); };
  pen = { L: [], paint,
    reset() { this.L = []; paint(); $('#fb').textContent = ''; },
    undo() { this.L.pop(); paint(); },
    // お手本を動かして見せる。自分が書いた字は小さく横にのこす
    async model() {
      if (Q !== me || !cv.isConnected) return; const mine = this.L; cv.onpointerdown = null; $('#kb').style.visibility = '';
      cv.innerHTML = `${GRID}${M.map(s => `<path class="ks" d="${s.d}"/>`).join('')}<g id="kh"></g>`; const ks = [...cv.querySelectorAll('path')].slice(1);
      $('#kb').innerHTML = mine.length ? `<figure class="mine"><svg viewBox="0 0 109 109" aria-hidden="true">${mine.map(s => `<polyline class="ks me" points="${pts(s)}"/>`).join('')}</svg><figcaption>きみの字</figcaption></figure>` : '';
      for (let i = 0; i < M.length && Q === me && cv.isConnected; i++) { cv.querySelector('#kh').innerHTML += mark(M, i); await ink(ks[i]); }
    } };
  board(cv, $('#kp'), () => !Q?.lock, s => { if (s.length < 2) return; pen.L.push(s); paint(); $('#fb').textContent = ''; tone(520, 0, .05, 'sine', .05); });
}
function check() {
  const q = cur(), fb = $('#fb'); if (Q.lock || q.t !== 'blind') return;
  if (!pen.L.length) return say('ますの中に、漢字を書いてね');
  const M = modelOf(q.a), r = KAKI.grade(M, pen.L, KANJI.filter(x => x.k !== q.a && modelOf(x.k).length === M.length).map(x => ({ k: x.k, M: modelOf(x.k) })));
  if (r.shape) {
    const slip = r.order >= 0 || r.back.length; Q.perfect = !slip; kjAdd(q.a, 1);
    $('#kh').innerHTML = `<path class="maru" d="M50 7a47.5 47.5 0 1 0 9 0"/>`;
    Q.hold = slip ? `字の形はばっちり！ でも、${r.order >= 0 ? `${r.order + 1}画目からの書き順がちがうみたい。` : `${r.back[0] + 1}画目を書くむきがぎゃくみたい。`}お手本の動きを見ておこう。` : '';
    $('#kb').style.visibility = 'hidden'; judge(true); if (slip) wait(900).then(() => cur() === q && pen.model()); return;
  }
  if (++Q.tries > 1) return answer();
  sfx.no(); pen.paint(r.bad); fb.className = '';
  fb.textContent = r.count != null ? `おしい！ この漢字は${M.length}画。きみの字は${r.count}画だよ。線をたしかめてみよう。` : r.like ? `「${r.like}」に、にているよ。書きたいのは「${q.r}」の字。ちがうところを思い出そう。` : 'おしい！ 赤い線のあたりを、もう一度考えてみよう。書き直しても、線を足してもいいよ。';
}
function answer() { // 2回まちがえたとき、「わからない」のとき
  const q = cur(), fb = $('#fb'), wrote = pen.L.length > 0; Q.lock = true; sfx.no(); fb.className = '';
  fb.innerHTML = `答えは <b class="klee" style="font-size:30px">${esc(q.w)}</b>（${esc(q.wr)}）<div class="row" style="margin-top:8px"><button class="big" data-a="learn">なぞっておぼえる</button>${wrote ? '<button class="sub" data-a="same">お手本と同じに書けていた</button>' : ''}</div>`;
  pen.model(); fb.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
}
/* ---------- 英語の字を書く（MOJI は kaku-e.js） ---------- */
// q.w: 書くことば  q.g: なぞる  q.see: お手本を見て書く  q.ask: 書く文字の番号（なければ全部）
function moji(q, box) {
  const W = [...q.w], ask = q.ask || W.map((_, i) => i), me = Q, mine = {}, many = W.length > 1; let k = 0, slip = 0;
  box.innerHTML = `<p id="kn" class="pop"></p>${many ? '<svg id="ws" role="img" aria-label="書いているたんご"></svg>' : ''}<svg id="cv" viewBox="0 0 109 109" role="img" aria-label="英語の字を書くところ"></svg><div class="row kb" id="kb"></div>`;
  const cv = $('#cv'), alive = () => Q === me && cv.isConnected, lines = L => L.map((s, i) => `<polyline class="ks me" points="${pts(s.length > 1 ? s : [s[0], s[0]])}"/>`).join('');
  const strip = () => { if (!many) return; const r = MOJI.word(q.w, i => mine[i] || (!ask.includes(i) ? 2 : q.g || q.see ? 1 : 0), ask[k] ?? -1), w = $('#ws'); w.setAttribute('viewBox', `0 0 ${r.w} 109`); w.innerHTML = r.svg; };
  const good = L => { // 1文字書けた
    mine[ask[k++]] = L; pen = null; cv.onpointerdown = null; strip();
    if (k < ask.length) { tone(660, 0, .12); tone(880, .1, .16); $('#fb').textContent = ''; return wait(calm ? 200 : 450).then(() => alive() && letter(q.g)); }
    $('#kb').style.visibility = 'hidden'; if (slip > 2 * ask.length) Q.tries ||= 1; Q.perfect = !slip; judge(true);
  };
  const letter = guide => (guide ? lead : free)(W[ask[k]]);
  // なぞる: 1画ずつ
  const lead = c => {
    const M = MOJI.model(c); let n = 0, bad = 0, part = [], run = 0, busy = false; const L = [];
    cv.innerHTML = `${MOJI.LINES}${M.map(s => `<path class="ks" d="${s.d}"/>`).join('')}<g id="ku"></g><g id="kh"></g><polyline id="kp" class="ks me"/>`;
    $('#kb').innerHTML = '<button class="sub" data-a="demo">書き順を見る</button><button class="sub" data-a="wipe">さいしょから</button><button class="sub" data-a="skip">とばす</button>';
    const ks = [...cv.querySelectorAll('path.ks')], kh = cv.querySelector('#kh'), ku = cv.querySelector('#ku'), near = M.map(m => { const p = m.p[0], e = m.p.find(x => Math.hypot(x[0] - p[0], x[1] - p[1]) > 15) || p; return { p: Array(8).fill(p).fill(e, 7) }; }), mk = (i, a) => mark(near, i, a && !M[i].dot); // 矢印は、書きはじめの近くだけ
    const now = () => { $('#kn').textContent = `${n + 1}画目　（ぜんぶで${M.length}画）`; kh.innerHTML = mk(n, true); ku.innerHTML = part.length ? lines([part]) : ''; };
    const stop = () => { run++; busy = false; ks.forEach((p, i) => { p.getAnimations().forEach(a => a.cancel()); p.classList.remove('demo'); p.classList.toggle('done', i < n); }); };
    const demo = async (a = 0, b = M.length) => {
      if (busy) { stop(); return now(); } busy = true; const r = ++run, go = () => alive() && run === r; kh.innerHTML = ku.innerHTML = ''; ks.forEach((p, i) => p.classList.toggle('done', i < a));
      for (let i = a; i < b && go(); i++) { kh.innerHTML += mk(i); await ink(ks[i]); }
      if (!go()) return; await wait(500); if (!go()) return; stop(); now();
    };
    pen = { demo, reset() { stop(); n = bad = 0; part = []; L.length = 0; ks.forEach(p => p.classList.remove('done')); $('#fb').textContent = ''; now(); } }; const self = pen;
    now();
    board(cv, cv.querySelector('#kp'), () => { if (Q?.lock || pen !== self) return false; if (busy) { stop(); now(); } }, P => {
      const { r, at } = MOJI.step(M, n, part, P), fb = $('#fb'); fb.className = '';
      if (r === 'part') { part = part.concat(P); now(); fb.textContent = 'いいね！ そのまま、つづきを書こう。'; return; }
      if (r === 'ok') { L.push(part.concat(P)); part = []; bad = 0; ks[n++].classList.add('done'); tone(440 * 2 ** ([0, 2, 4, 7][n % 4] / 12), 0, .16); fb.textContent = ''; if (n < M.length) return now(); kh.innerHTML = ku.innerHTML = ''; return good(L); }
      bad++; slip++; part = []; sfx.no(); now();
      fb.textContent = r === 'order' ? `それは${at + 1}画目。先に${n + 1}画目を書こう。` : r === 'back' ? 'むきがぎゃくだよ。赤い丸から書こう。' : M[n].dot ? '赤い丸のところに、ちょんと点をうとう。' : '赤い丸から、うすい線の上を書こう。';
      if (bad > 1) demo(n, n + 1);
    });
  };
  // 見ないで（または、上のお手本を見て）書く
  const free = c => {
    const L = []; let miss = 0; cv.innerHTML = `${MOJI.LINES}<g id="ku"></g><polyline id="kp" class="ks me"/>`; const ku = cv.querySelector('#ku'), paint = () => { ku.innerHTML = lines(L); };
    $('#kn').textContent = many ? `${ask.length > 1 ? `${k + 1}文字目を` : 'ぬけている文字を'}書こう` : ''; strip();
    $('#kb').innerHTML = '<button class="sub" data-a="undo">もどす</button><button class="sub" data-a="wipe">消す</button><button class="sub" data-a="giveup">わからない</button><button class="big" data-a="done">できた！</button>'; if (calm) paint();
    const help = t => { Q.tries ||= 1; Q.combo = 0; slip++; const fb = $('#fb'); fb.className = ''; fb.textContent = t; lead(c); };
    pen = { undo() { L.pop(); paint(); }, reset() { L.length = 0; paint(); $('#fb').textContent = ''; }, help: () => help('だいじょうぶ。いっしょになぞって、おぼえよう。'),
      done() {
        if (!L.length) return say('4本の線の中に、字を書いてね');
        const r = MOJI.grade(c, L), up = c < 'a', fb = $('#fb'); if (r.ok) return good(L.slice());
        sfx.no(); Q.tries ||= 1; Q.combo = 0; slip++; if (++miss > 1) return help('おしい！ お手本をなぞって、形をたしかめよう。');
        const hid = !q.see && c; fb.className = '';
        fb.textContent = { flip: 'かがみにうつしたみたいに、左と右がぎゃくだよ。', like: `「${r.k}」に、にているよ。${hid ? 'ちがうところを思い出そう。' : 'お手本とくらべてみよう。'}`, small: '形はいいね！ もっと大きく、線いっぱいに書こう。', big: '形はいいね！ もう少し小さく書こう。', up: `形はいいね！ もう少し下に書こう。${up ? '大文字は、赤い線の上に立つよ。' : ''}`, down: `形はいいね！ もう少し上に書こう。${up ? '大文字は、赤い線の上に立つよ。' : ''}`, dot: '点をわすれていないかな。線の上に、ちょんとうとう。', off: q.see ? 'おしい！ お手本をよく見て、もう一度書いてみよう。' : 'おしい！ 形を思い出して、もう一度書いてみよう。' }[r.why];
      } };
    const self = pen; board(cv, cv.querySelector('#kp'), () => !Q?.lock && pen === self, s => { L.push(s); paint(); $('#fb').textContent = ''; tone(520, 0, .05, 'sine', .05); });
  };
  strip(); letter(q.g);
}
const dots = () => document.querySelectorAll('#hp i').forEach((x, i) => x.classList.toggle('on', i < Q.done));
async function judge(ok, opt) {
  const q = cur(), me = Q, fb = $('#fb'); if (Q.lock) return;
  if (q.aux) { Q.lock = true; sfx.ok(1); Q.coins++; Q.done++; save(); dots(); $('#me').classList.add('hit'); $('#foe').classList.add(Q.done >= Q.goal ? 'gone' : 'hit'); fb.className = 'good'; fb.textContent = 'おぼえたかな？ こんどは「まちがい直し」で、見ないで書いてみよう。　星のかけら＋1'; await wait(1300); if (Q === me && cur() === q) next(); return; }
  if (!ok) {
    Q.tries++; sfx.no(); if (opt != null) Q.bad.push(opt);
    const only = q.t === 'ch' && q.opts.length - Q.bad.length < 2;
    if (Q.tries < 2 && !only) {
      if (q.t !== 'trace') Q.combo = 0;
      if (q.t === "num") { Q.in = q.a.map(() => ""); Q.sl = 0; } $('#scene').classList.remove('fever'); input();
      fb.className = ''; fb.innerHTML = `おしい！ ヒント：${rich(q.h || 'もう一度、よく見てみよう。')}`; if (q.say && S.snd) wait(500).then(() => Q === me && cur() === q && !Q.lock && speak(q.say, 1)); return;
    }
    Q.lock = true; Q.combo = 0; tally(q, 0);
    if ((q.rv || 0) < 2) Q.L.push({ ...q, rv: (q.rv || 0) + 1, ...(q.opts && { opts: shuf(q.opts) }) }); else { Q.done++; }
    input();
    fb.className = ''; fb.innerHTML = `答えは <b class="${q.big ? 'klee' : ''}">${rich(show1(q))}</b><br>${rich(q.e)}<br>${(q.rv || 0) < 2 ? 'あとで、もう一度ちょうせんしよう。' : 'きょうは、ここまで。また見直そうね。'}<button class="big" data-a="next">つぎへ</button>`;
    if (q.v && S.snd) wait(500).then(() => Q === me && cur() === q && speak(q.v)); fb.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); save(); return;
  }
  const kaki = q.t === 'trace' || q.t === 'blind' || q.t === 'pen', hold = q.t === 'blind' && Q.hold, first = !Q.tries && !q.rv; Q.lock = true; Q.done++;
  if (!Q.tries) Q.combo++; Q.best = Math.max(Q.best, Q.combo);
  const c = Q.combo, gain = (first ? 2 : 1) * (c >= 5 ? 2 : 1) + (q.rv || Q.id === 'rv' ? 2 : 0) + (kaki && Q.perfect && !Q.tries ? 3 : 0); Q.coins += gain; if (first) Q.first++;
  tally(q, first ? 1 : 0, !!q.rv); if (Q.id === 'rv' && first) S.miss = S.miss.filter(m => m.q + m.a !== q.q + q.a);
  save(); sfx.ok(c); burst(c >= 5 ? 60 : 22, .5, .25); input();
  dots();
  $('#me').classList.add('hit'); $('#foe').classList.add(Q.done >= Q.goal ? 'gone' : 'hit'); if (c >= 5) $('#scene').classList.add('fever');
  const cb = $('#combo'); cb.textContent = kaki && Q.perfect && !Q.tries ? (q.t === 'pen' ? 'きれいに書けた！' : q.t === 'blind' ? '見ないでパーフェクト！' : '書き順パーフェクト！') : q.rv ? 'リベンジせいこう！' : c >= 5 ? `フィーバー！ ${c}れんぞく` : c >= 2 ? `${c}れんぞく！` : pick(['せいかい！', 'その調子！', 'やったね！']); cb.classList.add('in');
  fb.className = 'good'; fb.innerHTML = `${rich(q.e)}　星のかけら＋${gain}`;
  if (hold) { fb.className = ''; fb.innerHTML = `${rich(hold)}<button class="big" data-a="next">つぎへ</button>`; return; }
  if (q.v && S.snd) wait(350).then(() => Q === me && cur() === q && speak(q.v));
  await wait(q.v ? 1700 + Math.min(1800, q.v.length * 45) : q.t === 'tile' || kaki ? 1500 : 1100); if (Q === me && cur() === q) next();
}
const show1 = q => q.t === 'num' ? (n => q.f.replace(/□/g, () => q.a[n++]))(0) : q.fig?.w ? q.e : q.a;
function tally(q, right, again) {
  if (again || (q.rv && !right)) return;
  const t = S.st[q.sid] ??= [0, 0], d = D(); t[1]++; t[0] += right; d.n++; d.c += right;
  if (!right && q.t !== 'trace' && !q.g && !S.miss.some(m => m.q + m.a === q.q + q.a)) { const { rv, ...m } = q; S.miss = [...S.miss, m].slice(-40); }
}
function next() { Q.i++; Q.i >= Q.L.length ? finish() : draw(); }
async function finish() {
  const rv = Q.id === 'rv', s = STAGES.find(x => x.id === Q.id), me = Q, d = D(), pts = Q.done + Q.first, all = Q.done >= Q.goal, cut = Q.goal - Q.done, lv = level(), old = rv ? 0 : en(Q.id), oldS = stageOf(old), was = d.st;
  if (!rv && Q.done) { S.en[Q.id] = old + pts; d[s.subj] = 1; }
  const whole = all && (Q.goal > 4 || rv); S.xp += pts; if (whole) d.q++; if (whole && Q.first === Q.goal) Q.coins += 10;
  let got = Q.coins + (whole ? 5 : 0), box = 0, tk = level() - lv; if (Q.done && !was && MIS(d).every(m => m[1])) { d.st = 1; S.stamps++; tk++; got += 20; if (S.stamps % 5 === 0) { box = 100; got += box; } }
  S.coins += got; S.g.tk += tk;
  const ks = Object.keys(S.days).sort(); while (ks.length > 60) delete S.days[ks.shift()];
  save();
  const deco = grant(), aim = WAY.filter(w => !S.items.includes(w[0])).map(([k, t, need, f]) => ({ k, t, need, v: f() })).sort((a, b) => b.v / b.need - a.v / a.need)[0];
  const nowS = rv ? 0 : stageOf(en(Q.id)), up = nowS > oldS, i = rv ? (born()[0]?.i ?? 0) : s.i, face = rv ? (born()[0] ? shape(born()[0].id) : 0) : shape(Q.id, oldS);
  if (up && S.look[Q.id]) { delete S.look[Q.id]; save(); } // 育ったら、新しいすがたを見せる
  const left = nowS < 3 && !rv ? GROW[nowS] - en(Q.id) : 0;
  app.innerHTML = `<div class="res"><h2 id="rt">${all ? 'クエストクリア！' : Q.done ? `${Q.done}問できたよ！` : 'また、ちょうせんしてね'}</h2><div id="hero">${pic(i, face)}</div><p id="rm" style="font-weight:800"></p>${cut > 0 ? `<p class="tk" style="font-size:17px;font-weight:800">とばした${cut}問は、ごほうびに入っていないよ。${Q.goal > 4 || rv ? 'ぜんぶやると、クエストクリア！' : ''}</p>` : ''}
  ${rv ? '' : `<div style="width:min(420px,100%)"><div class="bar" style="height:22px"><i id="gb" style="width:${(old - (GROW[oldS - 1] || 0)) / ((GROW[oldS] || old || 1) - (GROW[oldS - 1] || 0)) * 100}%"></i></div></div>`}
  <div class="nums"><div><b>${Q.first} / ${Q.goal}</b>1回で正かい</div><div><b>${Q.best}</b>さいこう れんぞく</div><div><b>＋${got}</b>星のかけら</div></div>
  ${level() > lv ? `<p class="pop" style="font-size:24px">レベル${level()}になった！ ${title()}</p>` : ''}
  ${deco.map(k => `<div class="panel deco"><svg viewBox="0 0 100 100" aria-hidden="true">${ITEMS[k].svg}</svg><p><b class="pop">${ITEMS[k].n}</b>が、島にできたよ！<br><small>${WAY.find(w => w[0] === k)[1]}：クリア！</small></p></div>`).join('')}
  ${!deco.length && aim && Q.done ? `<div class="panel deco next"><svg viewBox="0 0 100 100" aria-hidden="true">${ITEMS[aim.k].svg}</svg><p><small>つぎのかざり「${ITEMS[aim.k].n}」</small><br>${aim.t}　<b>${aim.v} / ${aim.need}</b>${bar(aim.v, 0, aim.need)}</p></div>` : ''}
  <div class="panel"><h3>きょうのミッション</h3>${missions()}${d.st && !was ? `<p class="pop" style="margin-top:10px">スタンプをゲット！${box ? ' 宝箱から星のかけら＋100！' : ''}</p>` : ''}</div>
  ${tk ? `<p class="pop tk">ガチャチケットを${tk}まいゲット！</p>` : ''}
  <div class="row">${canPull() ? '<button class="big gold" data-a="go" data-v="gacha">ガチャをひく</button>' : ''}<button class="big" data-a="go" data-v="${Q.note ? 'kan' : 'home'}">${Q.note ? '漢字ノートへ' : '島にもどる'}</button>${Q.note ? '<button class="sub" data-a="again">もう1回</button>' : S.miss.length && rv ? '<button class="sub" data-a="play" data-v="rv">もっと直す</button>' : rv ? '' : `<button class="sub" data-a="play" data-v="${Q.id}">もう1回</button>`}</div>
  ${d.q >= 3 ? `<p>きょうは${d.q}回もがんばったね。目を休めて、つづきは明日でもだいじょうぶ。</p>` : ''}</div>`;
  scrollTo(0, 0); if (Q.done) { sfx.win(); burst(90, .5, .3); }
  const msg = $('#rm'), hero = $('#hero');
  msg.textContent = !Q.done ? '' : rv ? 'まちがえた問題に、もう一度むき合えたね。' : up ? '' : left ? `${oldS ? s.mon : 'たまご'}に${pts}ポイント！ つぎの成長まで、あと${left}ポイント。` : `${s.mon}は、とてもうれしそう！`;
  await wait(500); if (Q !== me || !hero.isConnected) return;
  const gb = $('#gb'); if (gb) gb.style.width = up || nowS > 2 ? '100%' : `${(en(me.id) - (GROW[nowS - 1] || 0)) / (GROW[nowS] - (GROW[nowS - 1] || 0)) * 100}%`;
  if (up) {
    msg.textContent = oldS ? 'おや、ようすが…？' : 'たまごが、うごいた…！'; hero.classList.add('wob'); [0, .3, .6, .9].forEach(t => tone(180, t, .08, 'square', .06));
    await wait(1500); if (!hero.isConnected) return;
    hero.className = 'born'; hero.innerHTML = pic(i, nowS); sfx.egg(); burst(150, .5, .35);
    $('#rt').textContent = ['', `${s.mon}がうまれた！`, `${s.mon}が大きくなった！`, `${s.mon}が王さまになった！`][nowS];
    msg.textContent = ['', '図かんに登ろくしたよ。島でまっているよ。', 'たくさんがんばった、しょうこだね。', '「' + s.name + '」のたつ人だ！'][nowS];
  }
}

/* ---------- ガチャ ---------- */
// 引いた結果は、演出の前に決めて保存する。とちゅうで閉じても、もらった物はなくならない
const PRICE = 30, RK = ['N', 'R', 'SR', 'UR'], SLOT = { mofu: 'pal', hat: 'hat', sky: 'sky' }, USE = { mofu: 'つれていく', hat: 'かぶる', sky: '空をかえる' };
const prize = id => GACHA.PRIZES.find(p => p.id === id), art = p => `<svg viewBox="${p.kind === 'hat' ? { uchu: '6 26 88 88', phone: '12 40 76 56' }[p.key] || '12 26 76 46' : '-6 -14 112 116'}" aria-hidden="true">${GACHA.art(p)}</svg>`;
const canPull = () => S.g.tk > 0 || S.coins >= PRICE;
const hat = () => S.g.hat ? GACHA.HAT[S.g.hat.slice(4)] : '';
const palArt = (id, h = '') => { const m = GACHA.MOFU[id.slice(5)], [x, y, s] = m.h; return m.svg + (h && `<g transform="translate(${x - 50 * s} ${y - 28 * s}) scale(${s})">${h}</g>`); }; // h: ぼうしをのせる所
function wear(i, s) { // 図かんのもふもふに、ぼうしをかぶせる
  const h = hat(), id = STAGES[i].id; if (!h) return mon(i, s); if (s && SODACHI[id]) return sodachi(id, s, h);
  return mon(i, Math.min(s, 2)) + (s > 1 ? h : `<g transform="${s ? 'translate(11 21) scale(.78)' : 'translate(10 3) scale(.8)'}">${h}</g>`);
}
const mate = (i, s) => `<svg viewBox="0 0 100 100" aria-hidden="true">${!S.g.pal ? wear(i, s) : /dino|yuni/.test(S.g.pal) ? `<g transform="matrix(-1 0 0 1 100 0)">${palArt(S.g.pal, hat())}</g>` : palArt(S.g.pal, hat())}</svg>`; // 左むきの絵は、敵のほうへ向ける
function skin(on) { const s = on && S.g.sky && GACHA.SKY[S.g.sky.slice(4)], b = document.body; b.classList.toggle('dark', !!(s && s.dark)); if (s) b.style.setProperty('--bg', `linear-gradient(${s.c[0]},${s.c[1]})`); else b.style.removeProperty('--bg'); }

const slide = (a, b, t, d, type = 'sine', v = .16) => { if (!S.snd || !AC) return; try { const o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime + t; o.type = type; o.frequency.setValueAtTime(a, n); o.frequency.exponentialRampToValueAtTime(b, n + d); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g).connect(AC.destination); o.start(n); o.stop(n + d); } catch {} };
const hiss = (t, d, f, v = .2) => { if (!S.snd || !AC) return; try { const b = AC.createBuffer(1, Math.ceil(AC.sampleRate * d), AC.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 2; const s = AC.createBufferSource(), q = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = .6; g.gain.value = v; s.connect(q).connect(g).connect(AC.destination); s.start(AC.currentTime + t); } catch {} };
const gfx = {
  charge: k => { slide(220 * 1.4 ** k, 440 * 1.4 ** k, 0, .35, 'triangle'); [0, 4, 7].forEach((s, i) => tone(523 * 2 ** ((s + k * 3) / 12), .05 + i * .05, .3, 'sine', .1)); },
  fall: () => { slide(1800, 90, 0, .9, 'sine', .14); hiss(0, 1, 1400, .16); slide(130, 38, .85, .7, 'sine', .4); hiss(.85, .7, 300, .4); },
  knock: b => { slide(150 + b * 30, 70, 0, .14, 'square', .1); tone(300 * 1.19 ** b, .04, .12, 'triangle', .1); },
  up: () => [0, 5, 10, 15, 20].forEach((s, i) => tone(587 * 2 ** (s / 12), i * .05, .4, 'triangle', .12)),
  open: k => {
    slide(160, 40, 0, .5, 'sine', .3); hiss(0, .3 + k * .3, 3500, .1 + k * .05);
    if (k < 2) return [0, 4, 7, 12].slice(0, 3 + k).forEach((s, i) => tone(523 * 2 ** (s / 12), i * .07, .35));
    const L = k > 2 ? [[0, 0], [0, .14], [0, .28], [4, .42], [2, .7], [4, .84], [7, .98], [12, 1.26], [16, 1.26], [19, 1.26]] : [[0, 0], [4, .1], [7, .2], [12, .34], [16, .34]];
    for (const [s, t] of L) { tone(523 * 2 ** (s / 12), t, .55, 'triangle', .15); tone(261.6 * 2 ** (s / 12), t, .5, 'square', .035); }
    if (k > 2) for (let i = 0; i < 14; i++) tone(1568 * 2 ** ([0, 4, 7, 12][i % 4] / 12), 1.5 + i * .07, .25, 'sine', .05);
  },
  star: i => tone(880 * 2 ** ([0, 4, 7, 12][i] / 12), .25 + i * .16, .3, 'sine', .12),
};
const EGGC = [['#f4fbff', '#8fd0ff', '#3f86d0'], ['#fffbe0', '#ffd53d', '#d48c0c'], ['#fff0fa', '#ff8fd0', '#b83390']];
const egg = k => `<svg viewBox="0 0 100 104" aria-hidden="true"><defs>${k > 2 ? `<linearGradient id="gg-3" x2="1" y2="1"><stop stop-color="#ff7f9c"/><stop offset=".25" stop-color="#ffc25c"/><stop offset=".45" stop-color="#fff07a"/><stop offset=".65" stop-color="#7be8a8"/><stop offset=".82" stop-color="#74c4ff"/><stop offset="1" stop-color="#b68cff"/></linearGradient>` : `<radialGradient id="gg-${k}" cx=".35" cy=".28" r=".85"><stop offset="0" stop-color="${EGGC[k][0]}"/><stop offset=".5" stop-color="${EGGC[k][1]}"/><stop offset="1" stop-color="${EGGC[k][2]}"/></radialGradient>`}</defs><path d="M50 3c21 0 37 34 37 59a37 38 0 0 1-74 0C13 37 29 3 50 3z" fill="url(#gg-${k})" stroke="#fff" stroke-width="2.5"/>${GACHA.spark(50, 56, 20, '#fff')}${GACHA.spark(29, 76, 7, '#fff')}${GACHA.spark(71, 34, 7, '#fff')}<path d="M29 38q5-16 14-21" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/></svg>`;
const shy = k => k > 1 && Math.random() < .35 ? k - 1 : k; // ときどき1つ下の色で出てきて、とちゅうで色が変わる
const badge = r => r.dup ? `<i class="dp">しずく＋${GACHA.BACK[r.p.rank]}</i>` : '<i class="nw">NEW!</i>';
let poke = null, fast = false; // poke: タッチでつぎへ進む  fast: とばしているとき
const nap = ms => ms && fast ? Promise.resolve() : new Promise(r => { let t; const end = () => { clearTimeout(t); poke = null; r(); }; poke = end; if (ms) t = setTimeout(end, ms); });

async function reveal(el, r, sh, last) { // たまごが1つわれて、大きく出てくる
  const k = r.p.rank, c = document.createElement('div'), live = () => c.isConnected; c.className = `ci r${sh}`; el.append(c);
  c.innerHTML = `<div class="rays"></div><div class="egg">${egg(sh)}</div><p class="gt pop"></p>`;
  const e = c.querySelector('.egg'), t = c.querySelector('.gt'), beats = [1, 2, 3, 4][k], up = sh < k;
  for (let b = 0; b < beats && !fast; b++) {
    e.classList.remove('wob'); e.getBoundingClientRect(); e.classList.add('wob');
    if (up && b === beats - 1) { c.className = `ci r${k}`; e.innerHTML = egg(k); t.textContent = '色が かわった！！'; gfx.up(); burst(50, .5, .45); }
    else { t.textContent = k > 1 ? ['…！', 'うごいた！', 'もしかして…', 'これは…！！'][b] : ''; gfx.knock(b); }
    await nap(up && b === beats - 1 ? 1000 : k > 1 ? 640 : 420); if (!live()) return;
  }
  if (k > 2 && !fast) { t.textContent = ''; c.classList.add('hush'); await nap(750); if (!live()) return; }
  c.className = `ci r${k} open`; const own = S.g.own[r.p.id];
  c.innerHTML = `<div class="rays"></div><div class="fl"></div><div class="rk pop">${RK[k]}<small>${GACHA.RANK[k]}</small></div><div class="pz">${art(r.p)}</div><div class="nm"><div class="ss">${STAR.repeat(k + 1)}</div><b class="pop">${r.p.name}</b><p>${badge(r)}${r.dup ? ` ${own}こ目` : { mofu: `「${GACHA.SAY[r.p.key]}」`, hat: 'もふもふに かぶせよう', sky: '島の空が かわるよ' }[r.p.kind]}</p></div><div class="gb">${last ?? '<p>タッチで つぎへ</p>'}</div>`;
  gfx.open(k); for (let i = 0; i <= k; i++) gfx.star(i);
  if (k > 1) { el.classList.add('shk'); setTimeout(() => el.classList.remove('shk'), 600); }
  burst([20, 40, 110, 200][k], .5, .42); if (k > 2) [700, 1400, 2100].forEach((ms, i) => setTimeout(() => live() && burst(70, [.2, .8, .5][i], .3), ms));
  if (last != null) return;
  await nap(0); c.remove();
}
async function gacha(res, swap) {
  if ($('#gs')) return; fast = false; bits = [];
  const el = document.createElement('div'), many = res.length > 1, top = Math.max(...res.map(r => r.p.rank)), live = () => el.isConnected; let seen = swap ? 9 : 0; el.id = 'gs'; el.dataset.a = 'poke'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'ガチャ');
  el.innerHTML = `<svg class="bg" viewBox="0 62 700 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${GACHA.SKY.hoshi.svg}</svg><div id="gx"></div><button class="gk" data-a="gskip">とばす</button>`; document.body.append(el);
  const x = $('#gx'), again = swap ? '' : `<button class="sub" data-a="pull" data-v="${res.length}">もう${many ? 10 : 1}回</button>`;
  if (!swap) {
    // 3回タッチして、星に力をためる。色は、いちばんよい物をこえて見せない
    const path = [[0, 0, 0], [0, 0, 1], pick([[0, 1, 2], [0, 0, 2], [0, 1, 1]]), pick([[0, 1, 3], [1, 2, 3], [0, 2, 2], [0, 0, 3]])][top]; seen = path[2];
    x.innerHTML = `<div class="orb o0"><div class="rg"></div><div class="rg b"></div>${STAR}</div><p class="gt pop">星を 3回タッチ！</p>`;
    const orb = x.querySelector('.orb'), t = x.querySelector('.gt');
    for (let i = 0; i < 3 && !fast; i++) {
      await nap(0); if (!live()) return; if (fast) break;
      orb.className = `orb o${path[i]} t${i + 1}`; orb.getBoundingClientRect(); orb.classList.add('hit'); gfx.charge(i + path[i]); burst(12 + path[i] * 14, .5, .45);
      t.textContent = path[i] > 2 ? 'に、にじ色…！？' : path[i] > 1 ? 'ピンクに光った！' : path[i] ? '金色に光った！' : ['いいぞ！', 'もっと！', ''][i];
    }
    if (!fast) {
      await nap(path[2] > 1 ? 1100 : 650); if (!live()) return; t.textContent = ''; orb.classList.add('up'); await nap(420); if (!live()) return;
      x.innerHTML = res.map((r, i) => `<i class="mt m${Math.min(r.p.rank, path[2])}" style="left:${many ? 8 + i * 9.5 : 58}%;animation-delay:${many ? (i * 37 % 10) * .06 : 0}s"></i>`).join('') + '<div class="fl late"></div>'; gfx.fall(); el.classList.add('shk2');
      await nap(1250); el.classList.remove('shk2'); if (!live()) return;
    }
  }
  x.innerHTML = '';
  if (!many) { const r = res[0], act = `<button class="big" data-a="guse" data-v="${r.p.id}">${USE[r.p.kind]}</button>${again}<button class="sub" data-a="gend">とじる</button>`; await reveal(x, r, seen < r.p.rank ? r.p.rank - 1 : r.p.rank, act); el.querySelector('.gk').remove(); return; }
  const sh = res.map(r => shy(r.p.rank));
  x.innerHTML = `<div class="ten">${sh.map(k => `<div class="c r${k}"><div class="egg">${egg(k)}</div></div>`).join('')}</div><div class="gb"></div>`; const cs = [...x.querySelectorAll('.c')]; await nap(700);
  for (let i = 0; i < res.length && live(); i++) {
    const r = res[i], k = r.p.rank; if (!fast && k > 1) { cs[i].firstChild.classList.add('wob'); gfx.knock(k); await nap(500); if (!live()) return; if (!fast) await reveal(x, r, sh[i]); if (!live()) return; }
    cs[i].className = `c r${k} on`; cs[i].innerHTML = `<em class="pop">${RK[k]}</em>${art(r.p)}<b>${r.p.name}</b>${badge(r)}`; if (!fast) { tone(523 * 2 ** (i / 12), 0, .2); await nap(260); }
  }
  if (!live()) return; el.querySelector('.gk').remove(); if (fast) gfx.open(top); burst(80, .5, .3);
  x.querySelector('.gb').innerHTML = `${again}<button class="big" data-a="gend">とじる</button>`;
}

/* ---------- そうさ ---------- */
let want = '';
const LINES = ['きょうも会えたね！', 'いっしょにぼうけんしよう！', 'きみのがんばり、見てるよ。', 'まちがえても、だいじょうぶ！', 'ぴょーん！', 'もふもふ〜'];
const ACT = {
  go: v => { sure = picking = false; sfx.tap(); show(v); },
  tab: v => { S.tab = v; sfx.tap(); save(); show('map'); },
  play: v => { sfx.tap(); start(v); },
  snd: (v, b) => { S.snd = !S.snd; save(); sfx.ok(0); b.innerHTML = S.snd ? IC.on : IC.off; b.setAttribute('aria-label', S.snd ? '音を消す' : '音を出す'); },
  nop: () => {}, mdx: () => { const y = scrollY; sfx.tap(); show('dex'); scrollTo(0, y); },
  look: v => { const [id, n] = v.split(':'), t = stageOf(en(id)); if (+n > t) return; if (+n === t) delete S.look[id]; else S.look[id] = +n; save(); sfx.ok(+n); card(id); },
  hop: (v, b) => { b.classList.remove('jump'); b.getBoundingClientRect(); b.classList.add('jump'); setTimeout(() => b.classList.remove('jump'), 700); sfx.ok(2); if (prize(v)) return say(`${prize(v).name}「${GACHA.SAY[prize(v).key]}」`); const s = STAGES[v]; say(en(s.id) >= 8 ? `${s.mon}「${pick(LINES)}」` : 'たまごが、ぼうけんをまっている…'); },
  pick: () => { picking = true; sfx.tap(); show('dex'); },
  put: v => {
    if (v === S.g.pal) { sfx.no(); return say('つれている子は、いつも島にいるよ。ガチャの画面でかえられるよ'); }
    const L = isle(), on = L.includes(v), y = scrollY; if (!on && L.length > 6) { sfx.no(); return say('7ひきまでだよ。だれかをタッチして、はずしてね'); }
    S.isl = (on ? L.filter(k => k !== v) : [...L, v]).filter(k => k !== S.g.pal); sfx.ok(on ? 0 : 3); save(); show('dex'); scrollTo(0, y);
  },
  omakase: () => { S.isl = []; sfx.tap(); save(); show('dex'); say('おまかせにもどしたよ'); },
  picked: () => { picking = false; sfx.ok(4); show('home'); burst(60); },
  meet: v => { sfx.ok(3); burst(20, .5, .5); card(v); },
  hear: v => speak(cur().say, v === 'slow'),
  ear: v => speak(cur().opts[v]),
  moji: () => { const q = cur(), m = $('#moji'); if (m) m.textContent = q.say; },
  deco: v => { sfx.tap(); if (S.items.includes(+v)) return show('home'); const [, t, need, f] = WAY.find(w => w[0] === +v); say(`「${t}」で、${ITEMS[v].n}がもらえるよ。いま ${Math.min(f(), need)} / ${need}`); },
  poke: () => poke?.(), gskip: () => { fast = true; poke?.(); },
  pull: v => {
    const n = +v, g = S.g, old = $('#gs'); if (old && !old.querySelector('[data-a=gend]')) return;
    if (n === 1 && g.tk > 0) g.tk--; else if (S.coins < PRICE * n) { sfx.no(); return say(`星のかけらが、あと${PRICE * n - S.coins}こ。クエストで集めよう！`); } else S.coins -= PRICE * n;
    let best = 0; const res = Array.from({ length: n }, (_, i) => { const r = GACHA.pull(g, g.n === 0 || (n === 10 && i === 9 && best < 2)); best = Math.max(best, r.p.rank); return r; });
    save(); sfx.coin(); old?.remove(); gacha(res); // うしろの一覧は、見終わってから新しくする
  },
  gend: () => { sfx.tap(); show('gacha'); },
  guse: v => { S.g[SLOT[prize(v).kind]] = v; save(); show('home'); sfx.ok(4); burst(60); },
  use: v => {
    const p = prize(v), g = S.g, f = SLOT[p.kind], y = scrollY, cost = GACHA.SWAP[p.rank];
    if (g.own[v]) { g[f] = g[f] === v ? '' : v; sfx.ok(g[f] ? 3 : 0); save(); show('gacha'); scrollTo(0, y); return say(g[f] ? { mofu: `${p.name}「${GACHA.SAY[p.key]}」`, hat: `${p.name}を、かぶったよ！`, sky: `島が「${p.name}」になったよ！` }[p.kind] : 'もとにもどしたよ'); }
    if (g.drop < cost) { sfx.no(); return say(`しずくが、あと${cost - g.drop}こで こうかんできるよ`); }
    if (want !== v) { want = v; sfx.tap(); return say(`もう一度タッチすると、しずく${cost}こで こうかんするよ`); }
    want = ''; g.drop -= cost; g.own[v] = 1; save(); gacha([{ p, dup: false }], true);
  },
  reset: () => { if (!sure) { sure = true; const y = scrollY; show('adult'); return scrollTo(0, y); } const g = S.gen + 1; S = { ...fresh(), gen: g }; sure = false; save(); show('home'); },
  slot: v => { if (!Q.lock) { Q.sl = +v; input(); } },
  key, opt: v => judge(cur().opts[v] === cur().a, +v),
  tile: v => { if (Q.lock || Q.in.length >= cur().n) return; Q.in.push(+v); sfx.tap(); input(); },
  back: v => { if (Q.lock) return; Q.in.splice(+v, 1); sfx.tap(); input(); },
  tok: () => { const q = cur(); if (Q.lock) return; if (Q.in.length < q.n) return say(`${q.n}まい ならべてね`); const ok = Q.in.map(i => q.tiles[i]).join('') === q.a; if (!ok) Q.in = []; judge(ok); },
  done: () => cur().t === 'pen' ? !Q.lock && pen?.done?.() : check(), undo: () => { if (pen?.undo && !Q.lock) pen.undo(); }, giveup: () => { if (cur().t === 'pen') return !Q.lock && pen?.help?.(); if (!Q.lock) { pen.L = []; answer(); } },
  same: () => { Q.lock = false; Q.tries = 1; Q.hold = ''; kjAdd(cur().a, 1); judge(true); },
  learn: () => { const q = cur(), x = KANJI.find(x => x.k === q.a); sfx.tap(); Q.combo = 0; tally(q, 0); Q.L.splice(Q.i + 1, 0, { ...KQ.trace(x), sid: q.sid, aux: 1, from: q }); save(); next(); },
  km: v => { S.km = v; sfx.tap(); const y = scrollY; save(); show('kan'); scrollTo(0, y); },
  note: v => { sfx.tap(); note(v, S.km); }, again: () => { sfx.tap(); note(Q.note, Q.mode); },
  copy: async () => { const t = $('#bk'); t.value = JSON.stringify(S); t.select(); try { await navigator.clipboard.writeText(t.value); say('コピーしました。メモなどに貼って保存してください'); } catch { say('文字を長押しして、コピーしてください'); } },
  load: () => { const T = restore($('#bk').value); if (!T) return say('記録の文字を読みとれませんでした'); S = T; save(); show('home'); say('記録を読みこみました'); },
  wipe: () => { if (pen && !Q.lock) pen.reset(); },
  demo: () => { if (pen && !Q.lock) { sfx.tap(); $('#fb').textContent = ''; pen.demo(); } },
  skip: () => { if (Q.lock) return; Q.lock = true; const q = cur(); sfx.tap(); if (q.from && (q.from.rv || 0) < 2) Q.L.push({ ...q.from, rv: (q.from.rv || 0) + 1 }); else say('とばした問題は、やった数に入らないよ'); next(); }, // なぞる練習をとばしたら、同じ漢字をあとでもう一度出す。 // Q.done をふやさないので、ごほうびにも成長にも入らない
  next: () => { sfx.tap(); Q.done >= Q.goal && Q.i + 1 >= Q.L.length ? finish() : next(); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) ACT[b.dataset.a](b.dataset.v, b); });
document.addEventListener('keydown', e => {
  if ($('#gs') && !e.target.closest?.('button') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return poke?.(); }
  if (e.key === 'Escape' && $('#md')) return ACT.mdx();
  if (!Q || e.ctrlKey || e.metaKey || e.altKey || !$('#q')) return; const nx = $('[data-a=next]');
  if (nx) { if (e.key === 'Enter') { e.preventDefault(); ACT.next(); } return; }
  const q = cur();
  if (q.t === 'num') { const k = { Enter: 'ok', Backspace: 'けす', Tab: q.a.length > 1 ? 'つぎ' : '' }[e.key] || (/^[\d.]$/.test(e.key) ? e.key : ''); if (k) { e.preventDefault(); key(k); } }
  else if (q.t === 'ch' && /^[1-4]$/.test(e.key) && q.opts[e.key - 1] && !Q.bad.includes(e.key - 1) && !Q.lock) judge(q.opts[e.key - 1] === q.a, e.key - 1);
});
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ view, Q: Q && $('#q') ? { ...Q, L: Q.L } : null }));
const boot = d => { if (d?.Q?.L && d.Q.i < d.Q.L.length) { Q = d.Q; if (Q.lock) Q.i++; if (Q.i < Q.L.length) draw(); else show('home'); } else show(V[d?.view] ? d.view : 'home'); sync(); };
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}

// 英語の単元。mondai-m.js と mondai-k.js のあとに読む。3年生の外国語活動に合わせて「きく」を中心にしてある。
// say: 出題のときに読み上げる英語  v: 答え合わせのあとに読み上げる英語
// pics: えらぶカードを絵にする（EPIC のどの組か）  cap: 絵の下に日本語も出す  ear: えらぶカードごとに「きく」ボタンをつける
(function (G) {
const { R, pick, shuf, ch, tile } = G.MK, { cyc, MIX } = G;
const L = t => t.trim().split(' ').map(x => { const [en, ja, p] = x.split(':'); return { en: en.replace(/_/g, ' '), ja, p }; });
const AN = L('dog:犬:🐶 cat:ネコ:🐱 rabbit:ウサギ:🐰 bear:クマ:🐻 lion:ライオン:🦁 tiger:トラ:🐯 monkey:サル:🐵 panda:パンダ:🐼 elephant:ゾウ:🐘 pig:ブタ:🐷 horse:馬:🐴 cow:牛:🐮 sheep:ヒツジ:🐑 mouse:ネズミ:🐭 bird:鳥:🐦 fish:魚:🐟 snake:ヘビ:🐍 koala:コアラ:🐨 penguin:ペンギン:🐧 frog:カエル:🐸');
const FD = L('apple:りんご:🍎 banana:バナナ:🍌 orange:オレンジ:🍊 grapes:ぶどう:🍇 strawberry:いちご:🍓 peach:もも:🍑 melon:メロン:🍈 lemon:レモン:🍋 pineapple:パイナップル:🍍 cherry:さくらんぼ:🍒 tomato:トマト:🍅 carrot:にんじん:🥕 corn:とうもろこし:🌽 egg:たまご:🥚 bread:パン:🍞 pizza:ピザ:🍕 hamburger:ハンバーガー:🍔 cake:ケーキ:🍰 ice_cream:アイスクリーム:🍦 milk:牛にゅう:🥛 rice_ball:おにぎり:🍙');
const TH = L('book:本:📖 pencil:えんぴつ:✏️ clock:時計:⏰ umbrella:かさ:☂️ key:かぎ:🔑 car:車:🚗 bus:バス:🚌 train:電車:🚃 cup:カップ:☕ flower:花:🌷 tree:木:🌳 guitar:ギター:🎸');
const SP = L('soccer:サッカー:⚽ baseball:野球:⚾ basketball:バスケットボール:🏀 tennis:テニス:🎾 swimming:水泳:🏊');
const FE = L('happy:うれしい:😄 sad:かなしい:😢 angry:おこっている:😠 sleepy:ねむい:😪 hungry:おなかがすいた:🍽️ tired:つかれた:😩 good:元気:🙂 hot:あつい:🥵 cold:さむい:🥶');
const CO = L('red:赤:#e5323e blue:青:#2467d6 yellow:黄色:#ffd91f green:緑:#35a845 pink:ピンク:#ff9dc4 orange:オレンジ色:#ff8a1f purple:むらさき:#8a45c9 brown:茶色:#8a5530 black:黒:#222222 white:白:#ffffff');
const SH = L('circle:円:M50_12a38_38_0_1_0_.1_0z triangle:三角形:M50_12L92_86H8z square:正方形:M16_16H84V84H16z rectangle:長方形:M6_28H94V72H6z star:星:M50_8L62_37_94_39_69_59_77_90_50_73_23_90_31_59_6_39_38_37z heart:ハート:M50_88C-6_50_12_10_36_14Q46_16_50_28_54_16_64_14C88_10_106_50_50_88z diamond:ひし形:M50_8L84_50_50_92_16_50z');
const SET = { an: AN, fd: FD, th: TH, sp: SP, fe: FE, co: CO, sh: SH };
const NUM = 'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
G.EPIC = {}; for (const k in SET) G.EPIC[k] = Object.fromEntries(SET[k].map(x => [x.en, x]));
const emo = p => `<svg viewBox="0 0 100 100" aria-hidden="true"><text x="50" y="78" font-size="80" text-anchor="middle">${p}</text></svg>`;
G.epic = (set, w) => { const x = G.EPIC[set]?.[w]; if (!x) return ''; return set === 'co' ? `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6C66 32 84 46 84 64A34 32 0 0 1 16 64C16 46 34 32 50 6z" fill="${x.p}" stroke="#16324a" stroke-width="4"/><path d="M29 66q1 12 11 17" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".7"/></svg>` : set === 'sh' ? `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${x.p.replace(/_/g, ' ')}" fill="#ffd53d" stroke="#16324a" stroke-width="5" stroke-linejoin="round"/></svg>` : emo(x.p); };

const oth = (l, x, n = 3) => shuf(l.filter(y => y.en !== x.en)).slice(0, n);
const cap = s => s[0].toUpperCase() + s.slice(1);
const an = w => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
const SAY = { fig: { k: 'say' } }, EAR = '「きく」ボタンで、音をたしかめよう。';

/* ---------- ことばの単元に共通の出し方 ---------- */
const words = (keys, what) => {
  const all = keys.flatMap(k => SET[k].map(x => ({ ...x, k }))), nx = cyc(all), same = x => SET[x.k], o = x => ({ v: x.en, cap: x.k === 'fe' ? 1 : 0 });
  const hear = () => { const x = nx(); return ch('英語をきいて、合う絵をえらぼう。', x.en, oth(same(x), x).map(y => y.en), `もう一度きいてみよう。さいしょの文字は「${cap(x.en)[0]}」だよ。`, `${x.en} は「${x.ja}」。`, { ...o(x), ...SAY, say: x.en, pics: x.k }); };
  const name = () => { const x = nx(); return ch(x.k === 'fe' ? `「${x.ja}」は、英語で何という？` : 'この絵は、英語で何という？', x.en, oth(same(x), x).map(y => y.en), EAR, `「${x.ja}」は ${x.en}。`, { ...o(x), ear: 1, fig: { k: 'pic', s: x.k, w: x.en } }); };
  const mean = () => { const x = nx(); return ch('英語をきいて、意味をえらぼう。', x.ja, oth(same(x), x).map(y => y.ja), 'もう一度きいて、ゆっくりまねして言ってみよう。', `${x.en} は「${x.ja}」。`, { ...o(x), ...SAY, say: x.en }); };
  const find = () => { const x = nx(); return ch(`「${x.ja}」は、どれ？`, x.en, oth(same(x), x).map(y => y.en), EAR, `「${x.ja}」は ${x.en}。`, { ...o(x), ear: 1 }); };
  const yes = () => { const x = nx(), ok = R(0, 1), y = ok ? x : oth(same(x), x)[0]; return ch(`絵は「${x.ja}」。きこえた英語は、合っている？`, ok ? '合っている' : 'ちがう', ['合っている', 'ちがう'], '絵を英語で言うと、どうなるかな。', ok ? `${x.en} は「${x.ja}」。` : `きこえたのは ${y.en}（${y.ja}）。絵は ${x.en}。`, { v: x.en, say: y.en, fig: { k: 'pic', s: x.k, w: x.en, say: 1 } }); };
  const head = () => { const x = nx(); const a = cap(x.en)[0]; return ch(`きこえた「${what}」の、さいしょの文字は？`, a, shuf([...'ABCDEFGHLMOPRSTY'].filter(c => c !== a)).slice(0, 3), 'さいしょの音に、耳をすませてみよう。', `${x.en}（${x.ja}）は「${a}」から始まるよ。`, { ...o(x), ...SAY, say: x.en }); };
  return { hear, name, mean, find, yes, head };
};
const std = w => [[w.hear, w.hear, w.name], [w.hear, w.mean, w.name, w.find, w.yes]];

/* ---------- あいさつ ---------- */
// 英語|意味|使うとき|場面の問題で、いっしょにえらばせない英語
const HI = `Hello.|こんにちは|友だちに会って、声をかけるとき|Good morning.,Nice to meet you.,Excuse me.
Good morning.|おはよう|朝、先生に会ったとき|Hello.,Nice to meet you.,Excuse me.
Good night.|おやすみなさい|夜、ねる前|Goodbye.,See you.
Goodbye.|さようなら|学校から帰るとき|See you.,Good night.
See you.|またね|友だちとわかれるとき|Goodbye.,Good night.
Thank you.|ありがとう|けしゴムをひろってもらったとき|
You're welcome.|どういたしまして|「ありがとう」と言われたとき|
I'm sorry.|ごめんなさい|友だちの足をふんでしまったとき|Excuse me.
Nice to meet you.|会えてうれしいです|はじめて会った人と話すとき|Hello.,Good morning.,Excuse me.
Here you are.|はい、どうぞ|友だちにプリントをわたすとき|`.split('\n').map(l => { const [en, ja, w, no] = l.split('|'); return { en, ja, w, no: no.split(',') }; });
const REP = [['How are you?', "I'm good.", ["I'm Ken.", 'Goodbye.', 'Thank you.'], '「元気ですか」と、きかれているよ。'], ['Thank you.', "You're welcome.", ['Good morning.', "I'm hungry.", "I'm Ken."], '「ありがとう」と言われているよ。'], ['Nice to meet you.', 'Nice to meet you, too.', ['Good night.', "You're welcome.", "I'm sorry."], '「会えてうれしいです」と言われているよ。'], ["What's your name?", "I'm Ken.", ["I'm good.", 'See you.', "I'm sleepy."], '「お名前は何ですか」と、きかれているよ。'], ['Goodbye.', 'See you.', ['Good morning.', "I'm good.", 'Here you are.'], '「さようなら」と言われているよ。'], ['Good morning.', 'Good morning.', ['Good night.', 'Goodbye.', "You're welcome."], '朝のあいさつだよ。']];
const hi = cyc(HI), rep = cyc(REP);
const greet = [
  () => { const x = hi(); return ch('英語のあいさつをきいて、意味をえらぼう。', x.ja, oth(HI, x).map(y => y.ja), `「${x.w}」に使うよ。`, `${x.en} は「${x.ja}」。`, { ...SAY, say: x.en, v: x.en }); },
  () => { const x = hi(); return ch(`${x.w}、英語で何と言う？`, x.en, shuf(HI.filter(y => y !== x && !x.no.includes(y.en))).slice(0, 3).map(y => y.en), `「${x.ja}」と言いたいときだね。${EAR}`, `「${x.ja}」は ${x.en}`, { ear: 1, v: x.en }); },
  () => { const x = hi(); return ch(`「${x.ja}」は、英語でどれ？`, x.en, oth(HI, x).map(y => y.en), EAR, `「${x.ja}」は ${x.en}`, { ear: 1, v: x.en }); },
];
const greet2 = [
  () => { const [q, a, w, h] = rep(); return ch('話しかけられたよ。何と答える？', a, w, h, `${q} — ${a}`, { ...SAY, say: q, ear: 1, v: a }); },
  () => { const x = hi(); return ch('この英語は、いつ使う？', x.w, shuf(HI.filter(y => y !== x && !x.no.includes(y.en))).slice(0, 3).map(y => y.w), `「${x.ja}」という意味だよ。`, `${x.en}（${x.ja}）は、${x.w}に使う。`, { ...SAY, say: x.en, v: x.en }); },
  greet[0],
];

/* ---------- 気もち ---------- */
const fw = words(['fe'], '気もち'), fe = cyc(FE.map(x => ({ ...x, k: 'fe' })));
const WHY = { sad: '大切なおもちゃが、こわれてしまった', sleepy: 'きのう、おそくまで起きていた', hungry: '朝ごはんを食べていない', hot: '夏の日に、外で走った', cold: '雪の日に、コートをわすれた', happy: 'たんじょう日に、プレゼントをもらった' };
const why = cyc(Object.keys(WHY));
const NOG = { sad: ['angry', 'tired', 'good'], sleepy: ['tired', 'sad', 'good'], hungry: ['sad', 'angry', 'tired', 'good'], hot: ['tired', 'happy', 'good'], cold: ['sad', 'angry', 'good'], happy: ['good'] };
const feel = [
  () => { const x = fe(); return ch('How are you? とたずねたよ。どんな気もち？', x.en, oth(FE, x).map(y => y.en), `I'm のあとを、よくきいてみよう。`, `I'm ${x.en}. は「${x.ja}」。`, { ...SAY, say: `I'm ${x.en}.`, v: `I'm ${x.en}.`, pics: 'fe', cap: 1 }); },
  fw.name,
  () => { const w = why(), x = G.EPIC.fe[w]; return ch(`${WHY[w]}。どんな気もち？`, `I'm ${w}.`, shuf(FE.filter(y => y.en !== w && !NOG[w].includes(y.en))).slice(0, 3).map(y => `I'm ${y.en}.`), EAR, `I'm ${w}. は「${x.ja}」。`, { ear: 1, v: `I'm ${w}.` }); },
];

/* ---------- 数 ---------- */
const n20 = lv => R(1, lv > 1 ? 20 : 12), nws = (n, m = 20) => { const c = shuf([n - 1, n + 1, n + 2, n - 2, n + 10, n - 10].filter(x => x > 0 && x <= m && x !== n)); return c.slice(0, 3); };
const cnt = cyc(['🍎', '🐟', '⚽', '⭐', '🍓', '🐸', '🌷']);
const kazu = [
  lv => { const n = n20(lv); return ch('英語をきいて、数字をえらぼう。', n, nws(n), 'one, two, three …と、じゅんに言ってみよう。', `${NUM[n - 1]} は ${n}。`, { ...SAY, say: NUM[n - 1], v: NUM[n - 1] }); },
  lv => { const n = R(3, lv > 1 ? 15 : 10); return ch('How many? いくつある？', NUM[n - 1], nws(n).map(x => NUM[x - 1]), 'ゆびでさしながら、英語で数えてみよう。', `${n}こは ${NUM[n - 1]}。`, { ear: 1, v: NUM[n - 1], fig: { k: 'cnt', n, p: cnt() } }); },
  lv => { const n = n20(lv); return ch(`「${n}」は、英語で何という？`, NUM[n - 1], nws(n).map(x => NUM[x - 1]), EAR, `${n} は ${NUM[n - 1]}。`, { ear: 1, v: NUM[n - 1] }); },
];
const kazu2 = [
  lv => { const n = R(1, lv > 1 ? 17 : 9), s = NUM.slice(n - 1, n + 2); return ch(`□に入る数は？\n${s.join(', ')}, □`, NUM[n + 2], nws(n + 3).map(x => NUM[x - 1]), '1から英語で数えてみよう。', `${[...s, NUM[n + 2]].join(', ')}。`, { ear: 1, v: [...s, NUM[n + 2]].join(', ') }); },
  lv => { const n = R(1, lv > 1 ? 13 : 7), s = shuf([0, 1, 2, 3, 4, 5, 6]).slice(0, 4).map(i => n + i).sort((a, b) => a - b).map(i => NUM[i - 1]); return tile('小さい数からじゅんに、ならべよう。', s, [], '1から英語で数えてみよう。', s.join(', '), { sep: 1, v: s.join(', '), fig: { k: 'none', w: s } }); },
  () => { const a = R(1, 9), b = R(1, 9), s = a + b; return ch('きこえた2つの数を、合わせるといくつ？', s, nws(s), '1つ目と2つ目の数を、メモしてみよう。', `${NUM[a - 1]}（${a}）と ${NUM[b - 1]}（${b}）で、${s}。`, { ...SAY, say: `${cap(NUM[a - 1])} and ${NUM[b - 1]}.`, v: NUM[s - 1] }); },
  lv => { const n = R(2, lv > 1 ? 19 : 11), up = R(0, 1), a = up ? n + 1 : n - 1; return ch(`きこえた数より、1${up ? '大きい' : '小さい'}数は？`, a, nws(a), 'まず、きこえた数を数字にしてみよう。', `${NUM[n - 1]} は ${n}。1${up ? '大きい' : '小さい'}数は${a}。`, { ...SAY, say: NUM[n - 1], v: NUM[a - 1] }); },
];

/* ---------- 色と形 ---------- */
const cw = words(['co'], '色'), sw = words(['sh'], '形');
const THC = L('banana:バナナ:yellow tomato:トマト:red carrot:にんじん:orange frog:カエル:green snow:雪:white strawberry:いちご:red lemon:レモン:yellow grapes:ぶどう:purple night_sky:夜の空:black');
const thc = cyc(THC);
const iro = [cw.hear, sw.hear, cw.name];
const iro2 = [cw.mean, sw.name, cw.yes, sw.mean, cw.find, sw.find, () => { const x = thc(), b = x.p === 'black' ? ['blue', 'purple'] : x.p === 'purple' ? ['green', 'black', 'red', 'pink'] : x.p === 'red' ? ['pink', 'orange'] : x.p === 'orange' ? ['red', 'yellow'] : x.p === 'yellow' ? ['green', 'orange'] : []; return ch(`${x.ja}は、ふつう何色？`, x.p, shuf(CO.filter(c => c.en !== x.p && !b.includes(c.en))).slice(0, 3).map(c => c.en), EAR, `${x.ja}は ${x.p}（${G.EPIC.co[x.p].ja}）。`, { ear: 1, v: x.p }); }];

/* ---------- アルファベット ---------- */
const AZ = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], az = cyc(AZ), NEAR = ['BDPV', 'CEGZ', 'MNW', 'AHJK', 'FLSX', 'IYLE', 'QUOW', 'RAIY', 'TDPE'];
const nl = c => { const n = NEAR.filter(g => g.includes(c)).flatMap(g => [...g]).filter(x => x !== c); return [...new Set([...shuf(n), ...shuf(AZ.filter(x => x !== c))])].slice(0, 3); };
const LOOK = ['MWNH', 'PRBD', 'OQCG', 'EFLT', 'VUYX', 'IJTL', 'KXHR', 'SZNC', 'AVHK'];
const abc = [
  () => { const c = az(); return ch('きこえたアルファベットは、どれ？', c, nl(c), '口の形をまねして、言ってみよう。', `きこえたのは「${c}」。`, { ...SAY, say: c, v: c, big: 1 }); },
  () => { const i = R(0, 22), s = AZ.slice(i, i + 4), k = R(1, 3), a = s[k]; s[k] = '□'; return ch(`□に入る文字は？\n${s.join('  ')}`, a, nl(a), 'A, B, C …と、歌ってたしかめよう。', `${AZ.slice(i, i + 4).join(' → ')}`, { v: AZ.slice(i, i + 4).join(', '), big: 1 }); },
  () => { const i = R(0, 21), s = AZ.slice(i, i + 5); return tile('アルファベットのじゅんに、ならべよう。', s, [], 'A, B, C …と、歌ってたしかめよう。', s.join(' → '), { sep: 1, v: s.join(', '), fig: { k: 'none', w: s } }); },
];
const kin = words(['an', 'fd'], 'ことば');
const abc2 = [
  abc[0],
  () => { const g = [...pick(LOOK)], c = pick(g); return ch('よくにた文字の中から、きこえた文字をさがそう。', c, g.filter(x => x !== c), '形がにている文字だよ。もう一度きいてみよう。', `きこえたのは「${c}」。`, { ...SAY, say: c, v: c, big: 1 }); },
  kin.head,
  () => { const w = pick(['cat', 'dog', 'pig', 'sun', 'bus', 'red', 'six', 'ten', 'cup', 'pen']).toUpperCase(); return tile('きこえたじゅんに、文字をならべよう。', [...w], shuf(AZ.filter(c => !w.includes(c))).slice(0, 2), 'もう一度、1文字ずつきいてみよう。', `${[...w].join(' - ')} で ${w.toLowerCase()}。`, { ...SAY, say: [...w].join(', '), v: w.toLowerCase() }); },
];

/* ---------- 食べもの、動物 ---------- */
const fdw = words(['fd'], '食べもの'), anw = words(['an'], '動物');
const CRY = L('cow:モーモー:x dog:ワンワン:x cat:ニャーニャー:x frog:ケロケロ:x sheep:メエメエ:x mouse:チューチュー:x pig:ブーブー:x'), cry = cyc(CRY);
const food2 = [...std(fdw)[1], () => { const F = 'apple banana peach melon lemon pineapple cherry strawberry'.split(' '), N = 'pizza bread cake milk hamburger egg'.split(' '), a = pick(N); return ch('1つだけ、くだものではないものは？', a, shuf(F).slice(0, 3), EAR, `${a}（${G.EPIC.fd[a].ja}）は、くだものではない。`, { ear: 1, v: a }); }];
const anim2 = [...std(anw)[1], () => { const x = cry(); return ch(`「${x.ja}」と鳴くのは、どれ？`, x.en, oth(CRY, x).map(y => y.en), EAR, `「${x.ja}」と鳴くのは ${x.en}（${G.EPIC.an[x.en].ja}）。`, { ear: 1, v: x.en }); }];

/* ---------- すき？ これは何？ ---------- */
// すきな物の言い方（ふつうは2つより多い形にする）
const LK = [...'dogs:dog:an cats:cat:an rabbits:rabbit:an pandas:panda:an lions:lion:an apples:apple:fd bananas:banana:fd strawberries:strawberry:fd tomatoes:tomato:fd carrots:carrot:fd'.split(' '), 'milk:milk:fd', 'pizza:pizza:fd', ...SP.map(x => `${x.en}:${x.en}:sp`), ...['red', 'blue', 'pink', 'green'].map(c => `${c}:${c}:co`)].map(s => { const [t, w, k] = s.split(':'); return { t, en: w, k, ja: SET[k].find(x => x.en === w).ja }; });
const lk = cyc(LK), side = x => shuf(LK.filter(y => y.k === x.k && y.en !== x.en)).slice(0, 3);
const itw = cyc([...AN.filter(x => x.en !== 'fish').map(x => ({ ...x, k: 'an' })), ...TH.map(x => ({ ...x, k: 'th' })), ...'apple banana orange peach melon lemon tomato carrot egg'.split(' ').map(w => ({ ...G.EPIC.fd[w], k: 'fd' }))]);
const like = [
  () => { const x = lk(); return ch('何がすきと言っているかな？', x.en, side(x).map(y => y.en), 'I like のあとを、よくきいてみよう。', `I like ${x.t}. は「${x.ja}がすきです」。`, { ...SAY, say: `I like ${x.t}.`, v: `I like ${x.t}.`, pics: x.k }); },
  () => { const x = itw(), l = SET[x.k].filter(y => y.en !== x.en && (x.k !== 'fd' || 'apple banana orange peach melon lemon tomato carrot egg'.includes(y.en)) && y.en !== 'fish'); return ch("What's this? これは何？", `It's ${an(x.en)}.`, shuf(l).slice(0, 3).map(y => `It's ${an(y.en)}.`), EAR, `It's ${an(x.en)}. は「${x.ja}です」。`, { ear: 1, v: `It's ${an(x.en)}.`, fig: { k: 'pic', s: x.k, w: x.en } }); },
  () => { const x = lk(), y = side(x)[0], no = R(0, 1), f = (z, n) => `${z.ja}が、すき${n ? 'ではない' : ''}`; return ch('英語をきいて、合う文をえらぼう。', f(x, no), [f(x, !no), f(y, no), f(y, !no)], `don't が入っていると「〜ではない」になるよ。`, `${no ? "I don't like" : 'I like'} ${x.t}. は「${f(x, no)}」。`, { ...SAY, say: `${no ? "I don't like" : 'I like'} ${x.t}.`, v: `${no ? "I don't like" : 'I like'} ${x.t}.` }); },
];
const like2 = [
  () => { const x = lk(), no = R(0, 1), a = no ? "No, I don't." : 'Yes, I do.'; return ch(`きみは、${x.ja}がすき${no ? 'ではない' : ''}とするよ。何と答える？`, a, [no ? 'Yes, I do.' : "No, I don't.", "I'm good.", 'Thank you.'], `「${x.ja}はすき？」と、きかれているよ。`, `Do you like ${x.t}? — ${a}`, { ...SAY, say: `Do you like ${x.t}?`, ear: 1, v: a }); },
  () => { const x = lk(); return tile(`「わたしは、${x.ja}がすきです。」と言おう。`, ['I', 'like', `${x.t}.`], [pick(["I'm", 'you'])], '「わたしは」「すきです」「何が」のじゅんだよ。', `I like ${x.t}.`, { sep: 1, v: `I like ${x.t}.`, fig: { k: 'none', w: x.t } }); },
  () => { const c = pick(CO), s = pick(SP), a = pick(AN); return pick([() => ch('どんなしつもんかな？', '何色がすき？', ['何の動物がすき？', '何のスポーツがすき？', '元気ですか？'], 'color（色）ということばが、きこえるかな。', 'What color do you like? は「何色がすき？」。', { ...SAY, say: 'What color do you like?', v: `I like ${c.en}.` }), () => ch('どんなしつもんかな？', '何のスポーツがすき？', ['何色がすき？', '何の食べものがすき？', 'これは何？'], 'sport（スポーツ）ということばが、きこえるかな。', 'What sport do you like? は「何のスポーツがすき？」。', { ...SAY, say: 'What sport do you like?', v: `I like ${s.en}.` }), () => ch('どんなしつもんかな？', 'これは何？', ['何色がすき？', '元気ですか？', 'お名前は？'], 'this は「これ」という意味だよ。', "What's this? は「これは何？」。", { ...SAY, say: "What's this?", v: `It's ${an(a.en)}.` })])(); },
  () => { const x = lk(); return ch('何がすきか、きかれているよ。どれのこと？', x.en, side(x).map(y => y.en), 'Do you like のあとを、よくきいてみよう。', `Do you like ${x.t}? は「${x.ja}はすき？」。`, { ...SAY, say: `Do you like ${x.t}?`, v: `Do you like ${x.t}?`, pics: x.k }); },
];

/* ---------- 単元をふやす ---------- */
[['e1', 'あいさつ', 'Hello! と言ってみよう', 'ハロリン', greet, greet2], ['e2', '気もち', 'How are you?', 'キモッチ', feel, [fw.mean, fw.hear, fw.yes, fw.find, feel[2]]], ['e3', '数', '1から20まで', 'カゾエル', kazu, kazu2], ['e4', '色と形', 'red, blue, circle', 'イロメレ', iro, iro2],
  ['e5', '食べもの', 'apple, pizza, milk', 'パクパン', std(fdw)[0], food2], ['e6', '動物', 'dog, cat, lion', 'ガオレオ', std(anw)[0], anim2], ['e7', 'アルファベット', 'AからZまで', 'エービー', abc, abc2], ['e8', 'すき？ これは何？', 'I like …', 'ナニソレ', like, like2],
].forEach(([id, name, sub, mon, a, b]) => G.STAGES.push({ id, name, sub, mon, gen: MIX(id, a, b, 3), i: G.STAGES.length, subj: 'e' }));

/* ---------- 読み上げ ---------- */
// 端末に入っている英語の声を使う。声がない端末でも、「文字を見る」で進められる
const syn = G.speechSynthesis; let voice = null;
const GOOD = ['Samantha', 'Ava', 'Allison', 'Google US English', 'Aria', 'Jenny', 'Zira', 'Karen', 'Daniel'];
const find = () => { const v = (syn?.getVoices() || []).filter(x => /^en/i.test(x.lang)); voice = GOOD.map(n => v.find(x => x.name.includes(n))).find(Boolean) || v.find(x => /US/i.test(x.lang) && x.default) || v.find(x => /US/i.test(x.lang)) || v[0] || null; };
if (syn) { find(); syn.addEventListener?.('voiceschanged', find); }
G.EIGO = {
  stop() { G.EIGO.u = null; try { if (syn && (syn.speaking || syn.pending)) syn.cancel(); } catch {} },
  say(t, slow) { // 読み上げられないときは false
    if (!syn || !G.SpeechSynthesisUtterance) return false; if (!voice) find();
    try { const on = syn.speaking || syn.pending; if (on) syn.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = voice?.lang || 'en-US'; if (voice) u.voice = voice; u.rate = slow ? .5 : .82; G.EIGO.u = u; const go = () => { if (G.EIGO.u === u) { syn.resume(); syn.speak(u); } }; on ? setTimeout(go, 80) : go(); /* 止めた直後に話させると、声が消えるブラウザがある */ return !!voice; } catch { return false; }
  },
};
})(globalThis);

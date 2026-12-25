// ガチャの景品（絵と名前）と、抽選の計算。画面の動きは game.js にある。
(function (G) {
const RANK = ['ノーマル', 'レア', 'スーパーレア', 'ウルトラレア'];
const RATE = [45, 37, 15, 3];          // 出る割合（％）
const BACK = [1, 2, 5, 20];            // かぶったときにもらえる「星のしずく」
const SWAP = [10, 20, 60, 150];        // しずくで交換するときの数
const LIMIT = 40;                      // この回数までに、かならずウルトラレアが出る

const MOFU = G.MOFU_ART; // 絵は mofu.js
const spark = (x, y, r, c = '#fff6b8') => `<path d="M${x} ${y - r}q${r * .16} ${r * .84} ${r} ${r}q-${r * .84} ${r * .16}-${r} ${r}q-${r * .16}-${r * .84}-${r}-${r}q${r * .84}-${r * .16} ${r}-${r}z" fill="${c}"/>`;
// ぼうし。もふもふの頭（中心50、上のはし24あたり）に合わせてかく
const HAT = {
  ribbon: '<path d="M50 24Q30 6 26 16t4 18q10 2 20-6 10 8 20 6 8-8 4-18T50 24z" fill="#ff5a7d"/><path d="M50 24q-10-6-18-6M50 28q-8 2-14 1M50 24q10-6 18-6M50 28q8 2 14 1" stroke="#c22a52" stroke-width="2" fill="none"/><circle cx="50" cy="26" r="6" fill="#ff8fa9"/>',
  mugi: '<ellipse cx="50" cy="30" rx="40" ry="9" fill="#e8bf5a"/><path d="M28 28q0-24 22-24t22 24q-22 8-44 0z" fill="#ffdf85"/><path d="M28 28q22 8 44 0v-6q-22 8-44 0z" fill="#e23b52"/><path d="M36 14q14-6 28 0" stroke="#d9a63a" stroke-width="2" fill="none"/>',
  happa: '<path d="M50 28V18" stroke="#3f9a35" stroke-width="4" stroke-linecap="round"/><path d="M50 20Q28 24 20 4q24-6 30 16zM50 20q22 4 30-16-24-6-30 16z" fill="#7ed35c"/><path d="M26 8q14 3 22 11M74 8q-14 3-22 11" stroke="#3f9a35" stroke-width="2" fill="none"/>',
  bere: '<path d="M22 28C16 12 38 4 54 6s32 10 24 22q-28-6-56 0z" fill="#8a5fd0"/><path d="M22 28q28-7 56 0-1 5-4 5-24-6-48 0-3-1-4-5z" fill="#5f3da0"/><path d="M52 7l3-6" stroke="#5f3da0" stroke-width="4" stroke-linecap="round"/>',
  hana: `<path d="M20 34q30-16 60 0" stroke="#4fa53c" stroke-width="5" fill="none"/>${[[23, 31, '#ff8fb0'], [36, 25, '#fff'], [50, 22, '#ffd53d'], [64, 25, '#fff'], [77, 31, '#ff8fb0']].map(([x, y, c]) => `<g fill="${c}">${[0, 72, 144, 216, 288].map(a => `<circle cx="${x + 4.500 * Math.cos(a / 57.3)}" cy="${y + 4.500 * Math.sin(a / 57.3)}" r="3.600"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="2.800" fill="#ff9d2e"/>`).join('')}`,
  knit: '<circle cx="50" cy="3" r="7" fill="#fff"/><path d="M22 28q0-22 28-22t28 22z" fill="#3fa7d6"/><path d="M31 14l6 5 6-5 7 5 7-5 6 5 6-5" stroke="#fff" stroke-width="2.600" fill="none"/><path d="M19 26q31-9 62 0v8q-31-9-62 0z" fill="#fff"/><path d="M28 25v6M38 23v6M50 22v6M62 23v6M72 25v6" stroke="#c6dbe5" stroke-width="2"/>',
  tamago: '<path d="M18 30c-4-9 10-8 13-15s13-9 20-7 11 3 17 6 17 4 14 14-16 4-22 7-10 1-16 0-22 5-26-5z" fill="#fff" stroke="#dfe6ea" stroke-width="1.600"/><circle cx="50" cy="20" r="10" fill="#ffc21f"/><path d="M44 16q3-4 7-4" stroke="#fff" stroke-width="2.600" fill="none" stroke-linecap="round"/>',
  party: '<path d="M32 30L50-6l18 36q-18 6-36 0z" fill="#46bfe8"/><path d="M36 22l27-3M41 12l14-2" stroke="#ffd53d" stroke-width="4"/><path d="M32 30q18 6 36 0" stroke="#e23b52" stroke-width="4" fill="none"/><circle cx="50" cy="-5" r="6" fill="#ff8fa9"/>',
  kaizoku: '<path d="M10 28Q20 2 50 2t40 26q-10-6-20-4-20-10-40 0-10-2-20 4z" fill="#2b2d3d"/><path d="M10 28Q20 2 50 2t40 26" stroke="#ffd53d" stroke-width="3" fill="none"/><circle cx="50" cy="12" r="5.500" fill="#fff"/><path d="M46.500 16h7v4h-7z" fill="#fff"/><g fill="#2b2d3d"><circle cx="48" cy="12" r="1.400"/><circle cx="52" cy="12" r="1.400"/></g>',
  mahou: '<path d="M30 26Q38 0 66-6q-6 8 4 32z" fill="#5a3fb0"/><ellipse cx="50" cy="29" rx="38" ry="7.500" fill="#7355cf"/><path d="M29 27q21 7 42 0l-2-6q-19 6-38 0z" fill="#ffd53d"/>' + spark(50, 12, 5) + spark(59, 3, 3),
  uchu: '<circle cx="50" cy="48" r="42" fill="#bfeaff" opacity=".32" stroke="#fff" stroke-width="5"/><path d="M20 32q6-14 18-19" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M50 6V-4" stroke="#8595b5" stroke-width="3"/><circle cx="50" cy="-4" r="4" fill="#e23b52"/>',
  cook: '<path d="M30 28V16C16 14 20-4 34 0q6-10 16-6 12-6 17 6c14-4 16 14 3 16v12q-20 6-40 0z" fill="#fff" stroke="#d7e0e6" stroke-width="1.800"/><path d="M30 28q20 6 40 0v-7q-20 6-40 0z" fill="#e8eef2"/>',
  santa: '<path d="M24 28Q30 0 62 0q18 2 24 20l-10 2q-4-8-10-8 6 6 8 14z" fill="#e23b52"/><path d="M20 26q30-9 60 0 3 8-3 8-27-8-54 0-6 0-3-8z" fill="#fff"/><circle cx="82" cy="22" r="6.500" fill="#fff"/>',
  tantei: '<path d="M22 28q2-22 28-22t28 22z" fill="#b58a5a"/><path d="M36 9q-4 10-4 18M50 6v20M64 9q4 10 4 18" stroke="#8a6238" stroke-width="2" fill="none"/><path d="M12 32q8-8 22-6 16-4 32 0 14-2 22 6-14 4-22 0-16-4-32 0-8 4-22 0z" fill="#9a7044"/><path d="M42 5h16" stroke="#e23b52" stroke-width="4" stroke-linecap="round"/>',
  phone: '<path d="M16 50Q14 12 50 12t34 38" stroke="#2b2d3d" stroke-width="6" fill="none"/><rect x="8" y="42" width="14" height="24" rx="7" fill="#ff5a7d"/><rect x="78" y="42" width="14" height="24" rx="7" fill="#ff5a7d"/><path d="M12 48v11M88 48v11" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>',
  tenshi: '<ellipse cx="50" cy="8" rx="20" ry="6" fill="none" stroke="#fff3a0" stroke-width="7" opacity=".6"/><ellipse cx="50" cy="8" rx="20" ry="6" fill="none" stroke="#ffd53d" stroke-width="3.600"/>' + spark(76, 0, 5) + spark(24, 0, 4),
};
// 空。c: 上と下の色  dark: 文字を白くする  svg: 700×380 の空にかくもの
const dots = (n, f) => Array.from({ length: n }, (_, i) => f((i * 137.5) % 700, 64 + (i * 61.8) % 190, i)).join('');
const SKY = {
  yuyake: { c: ['#ff7e6b', '#ffd08a'], svg: '<circle cx="560" cy="190" r="46" fill="#fff0b0"/><circle cx="560" cy="190" r="64" fill="#fff0b0" opacity=".3"/><g fill="#ffb199" opacity=".9"><ellipse cx="150" cy="120" rx="90" ry="9"/><ellipse cx="210" cy="136" rx="70" ry="7"/><ellipse cx="470" cy="110" rx="80" ry="8"/></g>' },
  sakura: { c: ['#ffc4dc', '#fff1f6'], svg: dots(26, (x, y, i) => `<path d="M${x} ${y}q7-9 11 0-1 8-9 9-5-3-2-9z" fill="${i % 2 ? '#ff8fb8' : '#fff'}" transform="rotate(${i * 47} ${x} ${y})"/>`) },
  yuki: { c: ['#8fb8dc', '#eaf6ff'], svg: dots(38, (x, y, i) => `<circle cx="${x}" cy="${y}" r="${2 + i % 4}" fill="#fff"/>`) },
  okashi: { c: ['#a8e6e0', '#ffe0f0'], svg: '<g><circle cx="110" cy="130" r="30" fill="#ff9dc0"/><path d="M110 130m-20 0a20 20 0 1 1 20 20a13 13 0 1 1-13-13" stroke="#fff" stroke-width="6" fill="none"/><path d="M110 160v50" stroke="#fff" stroke-width="7"/><path d="M560 120h54l-27 66z" fill="#e8a85a"/><circle cx="574" cy="112" r="20" fill="#fff3c4"/><circle cx="600" cy="112" r="20" fill="#ffb3cf"/><circle cx="587" cy="92" r="20" fill="#b9f0d8"/></g>' },
  hoshi: { c: ['#141a4a', '#4b4fa8'], dark: 1, svg: dots(60, (x, y, i) => i % 6 ? `<circle cx="${x}" cy="${y}" r="${1 + i % 3 * .7}" fill="#fff"/>` : spark(x, y, 7)) + '<path d="M150 86a34 34 0 1 0 26 54 28 28 0 0 1-26-54z" fill="#ffe89a"/><path d="M640 80l-90 44" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><circle cx="550" cy="124" r="4" fill="#fff"/>' },
  aurora: { c: ['#0b1f3f', '#1d5a78'], dark: 1, svg: '<defs><linearGradient id="g-aur" x2="0" y2="1"><stop stop-color="#7dffcf" stop-opacity="0"/><stop offset=".6" stop-color="#5dffc0" stop-opacity=".75"/><stop offset="1" stop-color="#b07dff" stop-opacity="0"/></linearGradient></defs>' + dots(34, (x, y, i) => `<circle cx="${x}" cy="${y}" r="${1 + i % 3 * .6}" fill="#fff"/>`) + '<g transform="translate(-350 0) scale(2 1)"><path d="M0 90q90-50 180 0t180 0 180 0 160-10v110q-80 30-160 0t-180 10-180-10-180 20z" fill="url(#g-aur)"/><path d="M60 80q120 40 260-6t380 20v90q-160-50-330 0T60 170z" fill="url(#g-aur)" opacity=".7"/></g>' },
};
const swatch = k => { const s = SKY[k]; return `<defs><linearGradient id="gs-${k}" x2="0" y2="1"><stop stop-color="${s.c[0]}"/><stop offset="1" stop-color="${s.c[1]}"/></linearGradient><clipPath id="gc-${k}"><rect x="6" y="12" width="88" height="76" rx="14"/></clipPath></defs><g clip-path="url(#gc-${k})"><rect x="6" y="12" width="88" height="76" fill="url(#gs-${k})"/><svg x="6" y="12" width="88" height="76" viewBox="${k === 'hoshi' ? 60 : k === 'okashi' ? 40 : k === 'yuyake' ? 420 : 60} 62 230 200" preserveAspectRatio="xMidYMid slice">${s.svg}</svg><ellipse cx="50" cy="90" rx="42" ry="12" fill="#86d35f"/></g><rect x="6" y="12" width="88" height="76" rx="14" fill="none" stroke="#fff" stroke-width="4"/>`; };

const P = (rank, kind, L) => L.split(' ').map(x => { const [id, name] = x.split(':'); return { id: kind + '-' + id, key: id, kind, name, rank }; });
const PRIZES = [
  ...P(0, 'hat', 'ribbon:大きなリボン mugi:むぎわらぼうし happa:ふたばの葉っぱ bere:ベレーぼう hana:花かんむり knit:ニットぼう tamago:目玉やきぼうし party:パーティーぼうし'),
  ...P(0, 'mofu', 'hiyoko:カラヒヨ hitsuji:モコネムリ onigiri:オニギリン purin:プルプリン tako:テレダコ sabo:サボテル kumo:モクモン hamu:ハムポッケ'),
  ...P(1, 'hat', 'kaizoku:かいぞくぼうし mahou:まほうのぼうし uchu:うちゅうヘルメット cook:シェフのぼうし santa:サンタぼうし tantei:名たんていぼうし phone:ヘッドホン tenshi:天使のわ'),
  ...P(1, 'mofu', 'kani:チョキガニ kappa:カッパチ daruma:コロダルマ tanuki:ポンポコタ hari:ハリトゲル fugu:プクフグ ufo:ユーフォン miira:ミイラリン'),
  ...P(1, 'sky', 'yuyake:夕やけの空 sakura:さくらの空 yuki:雪の空 okashi:おかしの空'),
  ...P(2, 'sky', 'hoshi:流れ星の夜空 aurora:オーロラの空'),
  ...P(2, 'mofu', 'kitsune:コンタン pengin:ペンタロ panda:パンモチ obake:オバケモ kinoko:キノポン same:サメルン hachi:ハチミル yuki:ユキポヨ dino:ガオザウルス robo:ドリルニャー ninja:カゲマル cake:カジリケーキ takara:タカラバコン kurage:クラゲリーナ'),
  ...P(3, 'mofu', 'ryu:リュウガオン yuni:ユニキララ tsuki:ツキウサヒメ hou:ホウオウン ookami:ギンガロウ koumori:ノクターナ'),
];
// つれているときに話すことば
const SAY = {
  hiyoko: 'からが、おちつくんだピヨ。', hitsuji: 'ひつじが1ぴき、2ひき…… ぐう。', onigiri: 'おなかがすいたら、がんばれないよ！', purin: 'ぷるぷるが、とまらな〜い！', tako: 'そ、そんなに見ないでよ……。', sabo: 'だっこ…… そ〜っとなら、いい？', kumo: 'きょうの気分は、はれ！', hamu: 'もぐもぐ。まだ入るよ！',
  kani: 'じゃんけん、チョキ！ また、あいこ？', kappa: 'きゅうり1本で、力もち！', daruma: '7回ころんでも、8回おきる！', tanuki: 'ポンポコ、ポン！ おどろうよ！', hari: 'べ、べつに心配してないし！', fugu: 'ぷくーっ！ おこってないもん！', ufo: 'チキュウノ シュクダイ、オモシロイ。', miira: 'あっ、また ほどけちゃった……。',
  kitsune: 'ばかされたい？ くくくっ。', pengin: 'おう、おれについてきな！', panda: 'あと5分だけ…… むにゃ。', obake: 'べろべろ、ばあ〜！', kinoko: '……がんばるの？ えらいね……。', same: 'まちがいも、かみくだくぜ！', hachi: 'けいれい！ おまもりします！', yuki: '前が、見えないモフ。',
  dino: 'ガオーッ！！ ……びっくりした？', robo: 'モンダイ ハッケン。ドリル、カイシ！', ninja: '……見つかったか。やるな。', cake: 'ぼくを食べる？ ぼくが食べるよ！', takara: 'お宝だと思った？ ざんねん！', kurage: 'くるくる、ふわり。いっしょにおどろ？',
  ryu: 'わが ほのおを、おまえの力に！', yuni: 'にじの上を、かけぬけよう！', tsuki: '月から、ずっと見ておりました。', hou: '何度でも、よみがえる！', ookami: '星よりはやく、走れるか？', koumori: 'ふふん、ほめてあげてもよくってよ。',
};
const art = p => p.kind === 'mofu' ? MOFU[p.key].svg : p.kind === 'sky' ? swatch(p.key) : `<g transform="translate(9 36) scale(.82)">${HAT[p.key]}</g>`;
// g: { own: {id: 個数}, n: 引いた回数, pity: ウルトラレアが出ていない回数, drop: しずく }
function pull(g, sure) {
  g.n++; g.pity++;
  const r = Math.random() * 100; let k = r < RATE[3] ? 3 : r < RATE[3] + RATE[2] ? 2 : r < 100 - RATE[0] ? 1 : 0;
  if (sure && k < 2) k = 2; if (g.pity >= LIMIT) k = 3; if (k === 3) g.pity = 0;
  const all = PRIZES.filter(p => p.rank === k), un = all.filter(p => !g.own[p.id]), L = un.length && Math.random() < .6 ? un : all; // 持っていないものが出やすい
  const p = L[Math.floor(Math.random() * L.length)], dup = !!g.own[p.id]; g.own[p.id] = (g.own[p.id] || 0) + 1; if (dup) g.drop += BACK[k];
  return { p, dup };
}
G.GACHA = { RANK, RATE, BACK, SWAP, LIMIT, PRIZES, HAT, SKY, MOFU, SAY, art, pull, spark };
})(globalThis);

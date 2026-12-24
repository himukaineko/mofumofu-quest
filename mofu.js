// ガチャのもふもふの絵（100×100）。1ぴきずつ、体の形・目・性格を変えてかく。
(function (G) {
const O = '#2a1b3d'; // 線の色
const rad = (id, a, b, c) => `<radialGradient id="${id}" cx=".36" cy=".24" r=".9"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
const lin = (id, ...c) => `<linearGradient id="${id}" x2="0" y2="1">${c.map((x, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${x}"/>`).join('')}</linearGradient>`;
const mir = s => s + `<g transform="matrix(-1 0 0 1 100 0)">${s}</g>`;           // 左右に同じ物
const ln = (s, w = 2.2) => `<g stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${s}</g>`; // ふちどり
const at = (x, y, s, r, svg) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${svg}</g>`;
const shade = (rx = 28) => `<ellipse cx="50" cy="96" rx="${rx}" ry="3.6" fill="#0003"/>`;
const spark = (x, y, r, c = '#fff6b8') => `<path d="M${x} ${y - r}q${r * .16} ${r * .84} ${r} ${r}q-${r * .84} ${r * .16}-${r} ${r}q-${r * .16}-${r * .84}-${r}-${r}q${r * .84}-${r * .16} ${r}-${r}z" fill="${c}"/>`;
const fluff = (cx, cy, rx, ry, n, d, a0 = 0) => { const p = (i, k) => { const a = a0 + i / n * Math.PI * 2; return `${(cx + Math.cos(a) * rx * k).toFixed(1)} ${(cy + Math.sin(a) * ry * k).toFixed(1)}`; }; let s = `M${p(0, 1)}`; for (let i = 0; i < n; i++) s += `Q${p(i + .5, 1 + d)} ${p(i + 1, 1)}`; return s + 'z'; };
const FIRE = 'M0 12C-9 11-11 2-5-4-5 1-2 1-2-3-2-9 1-12 4-15 3-9 10-5 9 3 9 9 5 12 0 12z';

const MOFU = {
/* ずるがしこい九尾のきつね。細い目、にやり */
kitsune: { h: [50, 27, .8], svg: `<defs>${rad('m-ki', '#ffb867', '#ff7f2a', '#cf4714')}${lin('m-ki2', '#8df0ff', '#ffb05c', '#e85e1c')}</defs>${shade(30)}
${ln([-84, 84, -63, 63, -42, 42, -22, 22, 0].map(a => `<path transform="rotate(${a} 50 84) translate(-7 -11.8) scale(1.14)" d="M50 86C36 68 36 44 51 24 64 44 64 68 50 86z" fill="url(#m-ki2)"/>`).join(''), 2)}
${ln(`<path d="M50 60c13 0 18 14 18 24 0 8-6 11-18 11s-18-3-18-11c0-10 5-24 18-24z" fill="url(#m-ki)"/><path d="M40 68l5 6 5-3 5 3 5-6q3 14-10 19-13-5-10-19z" fill="#fff"/><path d="M36 95q0-9 7-9t7 9zM50 95q0-9 7-9t7 9z" fill="#4a2330"/>
${mir('<path d="M27 42L19 8 46 28z" fill="url(#m-ki)"/><path d="M28 32l-4-14 12 11z" fill="#4a2330" stroke="none"/>')}<path d="M50 25C61 25 69 30 75 40L87 55 69 63Q60 72 50 73 40 72 31 63L13 55 25 40C31 30 39 25 50 25z" fill="url(#m-ki)"/>`)}
<path d="M16 55.500L32 62Q41 70.500 50 71.500 59 70.500 68 62L84 55.500Q66 52 59 57L50 63 41 57Q34 52 16 55.500z" fill="#fff"/>${mir(`<path d="M28 47Q38 42 45 52 35 55 28 47z" fill="#ffe14d" stroke="${O}" stroke-width="1.800"/><path d="M37.500 45.500v7" stroke="${O}" stroke-width="2.600" stroke-linecap="round"/><path d="M23 44Q36 36 46 48" stroke="#d81e3f" stroke-width="3" fill="none" stroke-linecap="round"/>`)}
<path d="M46.500 60h7l-3.500 4z" fill="${O}"/><path d="M42 66q8 4 17-3" stroke="${O}" stroke-width="2.200" fill="none" stroke-linecap="round"/><path d="M54 65.500l1.500 4 2-5z" fill="#fff" stroke="${O}" stroke-width="1"/><path d="M50 30l3.500 5-3.500 7-3.500-7z" fill="#d81e3f"/>
${at(4, 28, .8, -8, `<path d="${FIRE}" fill="#38c8f4"/><path d="${FIRE}" transform="translate(0 4) scale(.5)" fill="#e6fdff"/>`)}${at(96, 28, .8, 8, `<path d="${FIRE}" fill="#38c8f4"/><path d="${FIRE}" transform="translate(0 4) scale(.5)" fill="#e6fdff"/>`)}` },

/* リーゼントにサングラスの番長ペンギン */
pengin: { h: [50, 21, .82], svg: `<defs>${rad('m-pe', '#6a86d8', '#2f4390', '#17204f')}${lin('m-pe2', '#ff5fa2', '#ffb13d')}</defs>${shade()}
${ln(`<ellipse cx="38" cy="93" rx="11" ry="4.500" fill="#ff9d1f"/><ellipse cx="62" cy="93" rx="11" ry="4.500" fill="#ff9d1f"/><path d="M50 13C70 13 76 32 79 56 81 80 70 92 50 92S19 80 21 56C24 32 30 13 50 13z" fill="url(#m-pe)"/><path d="M50 43c15 0 22 11 21 26-1 14-9 20-21 20s-20-6-21-20c-1-15 6-26 21-26z" fill="#fff"/>
<path d="M23 52Q3 58 5 78q14 2 24-12z" fill="url(#m-pe)"/><path d="M77 52q19 0 21-18-14-4-24 8z" fill="url(#m-pe)"/>
<path d="M28 22C18 6 32-6 54-5 76-6 88 4 80 14 74 20 60 12 50 18 42 24 34 26 28 22z" fill="#231a33"/>`)}<path d="M35 6Q48-1 66 1" stroke="#8d7bc0" stroke-width="3.500" stroke-linecap="round" fill="none"/>
${ln(`<path d="M36 46Q50 38 64 46 60 57 50 59 40 57 36 46z" fill="#ffb02e"/><path d="M38 49q12 4 24 0" fill="none"/><path d="M22 28H78L74 40Q64 47 56 39L53 33H47L44 39Q36 47 26 40z" fill="url(#m-pe2)"/>`)}<path d="M29 32l8 9M34 31l6 7M61 32l7 9" stroke="#fff" stroke-width="2.400" stroke-linecap="round" opacity=".8"/>
<path d="M31 62Q50 86 69 62" stroke="${O}" stroke-width="6.500" fill="none"/><path d="M31 62Q50 86 69 62" stroke="#ffd53d" stroke-width="4" stroke-dasharray="4 1.500" fill="none"/>${ln('<path d="M50 70l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd53d"/>', 1.6)}` },

/* とけかけのかがみもちパンダ。ずっとねむい */
panda: { h: [50, 21, .85], svg: `<defs>${rad('m-pa', '#fff', '#fbf6ec', '#d9cdbb')}</defs>${shade(42)}
${ln(`<path d="M50 60C80 58 95 70 96 82 98 96 80 95 50 95S2 96 4 82C5 70 20 58 50 60z" fill="url(#m-pa)"/>${mir('<path d="M22 72Q12 86 28 90 40 90 38 78z" fill="#2c2840"/><circle cx="20" cy="29" r="10" fill="#2c2840"/>')}<path d="M50 21C76 20 87 36 88 50 90 66 74 71 50 71S10 66 12 50C13 36 24 20 50 21z" fill="url(#m-pa)"/>`)}
${mir('<path d="M24 42Q38 36 43 48 45 62 33 64 20 64 24 42z" fill="#2c2840"/><path d="M27 52q6 4 12 0" stroke="#fff" stroke-width="2.600" fill="none" stroke-linecap="round"/>')}
<ellipse cx="50" cy="54" rx="3.600" ry="2.400" fill="#2c2840"/><path d="M44 60q6 5 12 0" stroke="${O}" stroke-width="2.200" fill="none" stroke-linecap="round"/><path d="M55 61q4 4 2 10-5 0-5-5z" fill="#9fe3ff" stroke="${O}" stroke-width="1.300"/>
${ln('<circle cx="50" cy="13" r="11" fill="#ff9a2e"/><path d="M50 4Q56-8 68-5 64 6 50 4z" fill="#5fbf3a"/><path d="M50 5V1"/>')}<g fill="#d9720f"><circle cx="45" cy="15" r="1"/><circle cx="51" cy="19" r="1"/><circle cx="55" cy="13" r="1"/></g><path d="M43 10q2-4 6-5" stroke="#fff" stroke-width="2.400" stroke-linecap="round" fill="none"/>
<g fill="none" stroke="#5a7fd8" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"><path d="M80 14h8l-8 9h8"/><path d="M92 0h6l-6 7h6"/></g><path d="M50 74v9M44 78q6 5 12 0" stroke="#e9b7a0" stroke-width="2" fill="none" stroke-linecap="round"/>` },

/* べろを出しておどかすおばけ */
obake: { h: [50, 14, .8], svg: `<defs>${lin('m-ob', '#f3ecff', '#c8b4ff', '#6be0d2')}</defs><ellipse cx="50" cy="98" rx="24" ry="2.600" fill="#0002"/>
${ln(`${mir('<path d="M24 54Q2 50 2 28 1 20 7 22 11 24 11 30 13 22 19 26 22 30 19 36 22 42 28 42z" fill="url(#m-ob)"/>')}<path d="M50 5C74 5 82 26 82 48 82 66 88 76 90 88 82 94 78 84 71 84 66 84 66 94 58 93 52 92 54 84 46 85 40 86 42 95 33 94 26 92 28 84 21 84 16 84 14 90 10 88 14 76 18 66 18 48 18 26 26 5 50 5z" fill="url(#m-ob)"/>
<ellipse cx="35" cy="30" rx="10" ry="13" fill="#2a1450"/><ellipse cx="66" cy="33" rx="6.500" ry="8.500" fill="#2a1450"/><path d="M23 50Q50 62 77 50 78 76 50 79 22 76 23 50z" fill="#4a1560"/>`)}
<circle cx="37" cy="33" r="3.600" fill="#7dffb0"/><circle cx="65" cy="35" r="2.200" fill="#7dffb0"/><path d="M27 52.500l5 7 5-5.500zM41 56l5 7 5-6.500zM56 56.500l5 6 5-7.500z" fill="#fff"/>
${ln('<path d="M44 68Q42 98 54 102 66 102 62 66 53 62 44 68z" fill="#ff5f9e"/>', 2)}<path d="M53 70q-1 14 2 24" stroke="#c22f6d" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M35 14q5-4 11-4" stroke="#fff" stroke-width="3.500" fill="none" stroke-linecap="round"/>` },

/* 毒々しくて、やる気のない夜光きのこ */
kinoko: { h: [50, 9, .85], svg: `<defs>${rad('m-kn', '#d08bff', '#7a35cf', '#33136f')}${lin('m-kn2', '#fff7e2', '#e8cfe8')}</defs>${shade(26)}
${ln(`<path d="M33 50h34q2 20 8 32 4 13-25 13T25 82q6-12 8-32z" fill="url(#m-kn2)"/>${mir('<path d="M31 72q-10 2-11 12 8 2 14-5z" fill="url(#m-kn2)"/>')}
<path d="M50 3C82 3 100 26 99 44 98 54 89 48 86 56 85 68 78 68 78 58 77 50 70 52 66 56 60 60 56 54 50 54S40 60 34 56C30 52 23 50 22 58 22 64 16 64 15 56 12 48 2 54 1 44 0 26 18 3 50 3z" fill="url(#m-kn)"/>`)}
<g fill="#c9ff5e"><ellipse cx="50" cy="19" rx="11" ry="8"/><ellipse cx="20" cy="33" rx="8" ry="7"/><ellipse cx="80" cy="31" rx="9" ry="7"/><circle cx="35" cy="37" r="4.500"/><circle cx="64" cy="40" r="3.600"/><circle cx="33" cy="12" r="3"/></g><g fill="#f4ffd0"><ellipse cx="47" cy="17" rx="4" ry="2.500"/><circle cx="18" cy="31" r="2.400"/><circle cx="77" cy="29" r="2.800"/></g>
${mir(`<circle cx="41" cy="67" r="6.500" fill="#fff" stroke="${O}" stroke-width="1.800"/><circle cx="42" cy="69" r="2.800" fill="${O}"/><path d="M34 67a7 7 0 0 1 14 0z" fill="#b48ad8" stroke="${O}" stroke-width="1.800"/>`)}<path d="M44 81q3-3 6 0t6 0" stroke="${O}" stroke-width="2.200" fill="none" stroke-linecap="round"/>
${ln('<path d="M86 95q-2-9 0-14h5q2 6 0 14z" fill="#fff3df"/><path d="M78 84q1-12 11-12t11 12q-11 4-22 0z" fill="#39d0b0"/>', 1.8)}<g fill="#c9ff5e"><circle cx="8" cy="72" r="2"/><circle cx="14" cy="84" r="1.400"/><circle cx="95" cy="62" r="1.800"/></g>` },

/* なんでもかじるサメ。口がからだの半分 */
same: { h: [50, 16, .78], svg: `<defs>${rad('m-sa', '#8fd6f5', '#3a86bd', '#17456f')}</defs>${shade()}
${ln(`<path d="M72 74Q92 76 98 58 103 74 96 80 104 86 102 94 84 96 68 88z" fill="url(#m-sa)"/><path d="M64 14L92 2Q82 16 86 34z" fill="url(#m-sa)"/><path d="M50 6C72 8 83 30 82 58 80 84 68 94 50 94S20 84 18 58C17 30 28 8 50 6z" fill="url(#m-sa)"/>${mir('<path d="M20 58Q2 62 0 80q16 2 26-8z" fill="url(#m-sa)"/><path d="M30 95q0-8 9-8t9 8z" fill="#3a86bd"/>')}
<path d="M31 72Q50 80 69 72 68 90 50 91 32 90 31 72z" fill="#f4fbff" stroke="none"/><path d="M15 43Q50 30 85 43 86 74 50 77 14 74 15 43z" fill="#7a1232"/>`)}
<path d="M28 70Q50 52 72 70 62 76 50 76T28 70z" fill="#ff6f8c"/>
${ln(`<path d="M16 42.500l6 13 6-16 6 15 6-17 5 16 5-16.500 5 16.500 5-16 6 17 6-15 6 16 6-13Q50 30 16 42.500z" fill="#fff"/><path d="M21 63l7-8 6 13 6-9 5 13 5-9 5 9 5-13 6 9 6-13 7 8Q74 77 50 77T21 63z" fill="#fff"/>`, 1.5)}
${mir(`<path d="M23 22L42 29Q39 36 31 34 25 31 23 22z" fill="#ffe94d" stroke="${O}" stroke-width="2"/><circle cx="35" cy="30" r="2.400" fill="${O}"/>`)}<path d="M66 14l6 10M64 20l9-2" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
<path d="M44 14h12M46 19h8" stroke="#17456f" stroke-width="2" stroke-linecap="round"/>` },

/* はちみつのやりを持つ、ハチの近えい兵 */
hachi: { h: [48, 24, .74], svg: `<defs>${rad('m-ha', '#fff3a0', '#ffc81f', '#d98500')}${lin('m-ha2', '#fff', '#c9d6ea', '#7f8fb5')}<pattern id="m-hx" width="4" height="7" patternUnits="userSpaceOnUse"><path d="M2 0l2 1.200v2.300L2 4.700 0 3.500V1.200zM0 3.500V7M4 3.500V7" fill="none" stroke="#ff7a4d" stroke-width=".7"/></pattern></defs>${shade(24)}
${ln(mir('<path d="M34 58Q4 30 2 50 2 68 34 66z" fill="#d8f6ff" fill-opacity=".9"/><path d="M34 66Q8 66 12 80 20 88 36 74z" fill="#b5eaff" fill-opacity=".9"/>'), 1.8)}
${ln(`<path d="M38 92h9M53 92h9" stroke-width="5"/><path d="M48 55c14 0 19 11 18 21S58 92 48 95 30 86 30 76s4-21 18-21z" fill="url(#m-ha)"/>`)}<path d="M31 70q17 7 34 0l1 7q-18 7-36 0zM33 84q15 6 30 0l-5 7q-10 4-20 0z" fill="#33203a"/>
${ln(`<circle cx="48" cy="37" r="23" fill="url(#m-ha)"/><path d="M48 14Q46-10 70-10 88-8 84 8 76 0 68 4 58 8 52 16z" fill="#e8274f"/><path d="M24 36C20 6 76 6 72 36L62 28 48 34 34 28z" fill="url(#m-ha2)"/><path d="M48 14v20" stroke-width="3.500"/><path d="M44 17h8l-4 13z" fill="#ffd53d"/>`)}
${ln(`<path d="M28 34Q40 32 43 44 41 54 34 53 25 48 28 34z" fill="#7a1f3a"/><path d="M68 34Q56 32 53 44 55 54 62 53 71 48 68 34z" fill="#7a1f3a"/>`)}<path d="M28 34Q40 32 43 44 41 54 34 53 25 48 28 34zM68 34Q56 32 53 44 55 54 62 53 71 48 68 34z" fill="url(#m-hx)"/><path d="M31 38q4-1 6 2M65 38q-4-1-6 2" stroke="#ffc2a8" stroke-width="2.600" stroke-linecap="round" fill="none"/><path d="M45 55h6" stroke="${O}" stroke-width="2.600" stroke-linecap="round"/>
${ln(`<path d="M80 96L84 40" stroke="${O}" stroke-width="6"/><path d="M80 96L84 40" stroke="#8a4a1e" stroke-width="2.600"/><path d="M76 42L87-8 93 43Q84 48 76 42z" fill="#ffb11f"/><path d="M75 42q9 6 19 1l-1 6q-3 6-5 0-2 11-5 0-3 7-5 1z" fill="#ff8f0f"/><circle cx="80" cy="70" r="5.500" fill="url(#m-ha)"/><path d="M18 58l13 7v15L18 88 5 80V65z" fill="#ffd53d"/><path d="M18 65l7 4v8l-7 4-7-4v-8z" fill="#ff8f0f"/>`, 2)}<path d="M83 34l3-22" stroke="#fff2b8" stroke-width="2.400" stroke-linecap="round"/>` },

/* 前がみで目が見えない、大きなイエティ */
yuki: { h: [50, 15, .85], svg: `<defs>${rad('m-yu', '#fff', '#dff2ff', '#86bfe6')}${lin('m-yu2', '#e8fbff', '#4fc0f0')}</defs>${shade(38)}
${ln(`${mir('<path d="M30 22Q8 22 6-4 16-4 20 6 28 12 38 12z" fill="url(#m-yu2)"/><ellipse cx="33" cy="93" rx="12" ry="5" fill="#5ab4e6"/>')}<path d="${fluff(50, 54, 36, 38, 17, .16, .2)}" fill="url(#m-yu)"/><path d="M28 44Q50 34 72 44 78 70 50 72 22 70 28 44z" fill="#6fc3ee"/>
<path d="M32 58Q50 52 68 58 66 69 50 70 34 69 32 58z" fill="#1d2f5c"/><path d="M36 68l3-9 5 10zM64 68l-3-9-5 10z" fill="#fff"/><path d="M22 42Q28 26 50 26T78 42Q74 52 69 45 66 56 60 47 57 60 51 48 46 59 41 47 36 55 31 45 27 51 22 42z" fill="url(#m-yu)"/>
${mir(`<path d="${fluff(14, 66, 11, 17, 9, .2, .4)}" fill="url(#m-yu)"/><path d="M7 82q7-6 14 0 1 8-7 8t-7-8z" fill="#5ab4e6"/>`)}`)}
<ellipse cx="50" cy="54" rx="4.500" ry="3" fill="#1d2f5c"/><path d="M40 80l3 4 3-4M54 84l3 4 3-4M48 76l2 3 2-3" stroke="#9accec" stroke-width="2" fill="none" stroke-linecap="round"/>${spark(94, 24, 6, '#fff')}${spark(4, 40, 4, '#fff')}<path d="M16 2l2 7M84 2l-2 7" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/>` },

/* 溶岩のひびが光る黒竜 */
ryu: { h: [50, 21, .68], svg: `<defs>${rad('m-ry', '#6d4668', '#37213f', '#150b1f')}${lin('m-ry2', '#ffd23d', '#ff5a1f', '#a5102f')}${rad('m-ry3', '#fff7b0', '#ff9a1f', '#d42a12')}</defs>${shade(32)}
${ln(`${mir('<path d="M40 62L22 34 2 6Q0 22-5 30L2 38Q-4 46-6 56L6 56Q6 66 10 74L22 68 34 78z" fill="url(#m-ry2)"/><path d="M40 62L22 34 2 6M24 38L2 38M27 44L6 56M32 52L12 72" fill="none" stroke="#37213f" stroke-width="3.400"/>')}
<path d="M62 84Q86 96 94 78" fill="none" stroke-width="10"/><path d="M62 84Q86 96 94 78" fill="none" stroke="#4a2d52" stroke-width="5.500"/><path d="M88 82L90 62 102 72 98 86z" fill="url(#m-ry3)"/>
<path d="M50 54C68 54 74 70 72 82L74 95H56L50 90 44 95H26L28 82C26 70 32 54 50 54z" fill="url(#m-ry)"/><path d="M50 62L62 66 60 78 50 88 40 78 38 66z" fill="url(#m-ry3)"/>${mir('<path d="M30 66Q16 70 18 82l3 5 3-4 3 5 3-5 4 3z" fill="url(#m-ry)"/><path d="M28 95l3-5 4 5 4-5 4 5z" fill="#ffe9b0"/>')}<path d="M39 70h22M42 78h16" stroke-width="1.800"/>
${mir('<path d="M34 28Q12 22 10-6 24-2 28 8 34 14 44 18z" fill="url(#m-ry3)"/><path d="M25 42L8 38 18 50 12 58 30 54z" fill="#55344f"/>')}<path d="M50 14L62 18 76 32 74 48 64 54 61 66 50 71 39 66 36 54 26 48 24 32 38 18z" fill="url(#m-ry)"/><path d="M50 8l5 14-5 12-5-12z" fill="url(#m-ry3)"/>`)}
${mir(`<path d="M27 37L46 46 42 51Q32 51 27 37z" fill="#ffe94d" stroke="#ff5a1f" stroke-width="1.800"/><path d="M38 43l-1 7" stroke="#150b1f" stroke-width="2.600"/><path d="M40 63l2.500 6 3-5z" fill="#fff"/><circle cx="46" cy="56" r="1.400" fill="#ff9a1f"/>`)}<path d="M37 61Q50 68 63 61" stroke="#ff9a1f" stroke-width="2.200" fill="none"/>
<path d="M30 28l7 4-2 6M68 26l-5 5 3 4M60 60l5-3" stroke="#ff7a1f" stroke-width="1.700" fill="none"/>` },

/* 走るペガサスのようなユニコーン。横向き */
yuni: { h: [43, 19, .5], svg: `<defs>${rad('m-un', '#fff', '#fdf0ff', '#cfa9ee')}${lin('m-un2', '#fffbd0', '#ffd53d', '#ff9ec4')}</defs>${shade(34)}
<g fill="none" stroke-linecap="round">${[['#ff5f9e', 0], ['#ffa23d', 5], ['#ffe14d', 10], ['#4fdc9a', 15], ['#5aa8ff', 20]].map(([c, d]) => `<path d="M76 62C${92 - d * .3} ${50 + d * .5} ${104 - d * .3} ${64 + d * .6} ${100 - d * .8} ${92 - d * .3}" stroke="${c}" stroke-width="5.500"/>`).join('')}</g>
${ln(`<path d="M66 66l10 14-4 13h8l6-15-8-18zM40 72l-16 6-4 11 7 2 6-8 14-5z" fill="#d9b9f0"/><path d="M36 54Q56 50 74 55 84 62 78 76L74 95H65L64 78Q54 82 47 79L50 95H41L36 76Q30 64 36 54z" fill="url(#m-un)"/><path d="M64.500 89h10L74 95H65zM41 89h8.500l.8 6H41zM20 86l8 2-1 3-7-2zM73 89h8l-1.500 4H72z" fill="#ffd53d"/>
<path d="M62 60Q60 34 92 12 90 24 98 26 88 32 92 38 82 40 84 48 74 48 72 60z" fill="#fff"/><path d="M66 56Q70 40 86 26M70 57Q76 48 84 42" fill="none" stroke="#e5c4f5"/>
<path d="M46 18C34 12 22 22 12 38 6 46 10 53 18 53 26 54 30 49 37 49 38 58 32 62 36 70L58 66C64 44 60 26 46 18z" fill="url(#m-un)"/><path d="M42 20Q42 8 52 4 56 14 50 24z" fill="#fff"/><path d="M29 24L14-10 41 18z" fill="url(#m-un2)"/><path d="M26 15l7-3M22 7l6-3" stroke-width="1.600"/>`)}
<g fill="none" stroke-linecap="round">${[['#ff5f9e', 0], ['#ffa23d', 1], ['#ffe14d', 2], ['#4fdc9a', 3], ['#5aa8ff', 4]].map(([c, i]) => `<path d="M${42 + i * 2} ${15 + i * 1.5}C${66 - i * 2} ${8 + i * 4} ${62 - i * 1.5} ${36 + i * 2} ${80 - i * 6} ${46 + i * 5}" stroke="${c}" stroke-width="5.200"/>`).join('')}<path d="M41 17Q30 16 31 28" stroke="#ff5f9e" stroke-width="5"/></g>
<ellipse cx="29" cy="35" rx="4.600" ry="6" fill="#5a2a9a"/><circle cx="27.500" cy="32.500" r="2" fill="#fff"/><path d="M25 29q5-4 9 0l5-2M34 31l5 0" stroke="${O}" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="31" cy="44" r="3" fill="#ff7fb0" opacity=".5"/><path d="M12 47q4 2 7-1" stroke="${O}" stroke-width="1.800" fill="none" stroke-linecap="round"/><circle cx="13" cy="42" r="1.200" fill="${O}"/>${spark(8, 14, 5)}${spark(92, 4, 5)}${spark(8, 74, 4)}` },

/* 月にすわる、うさぎのおひめさま。着物は夜空 */
tsuki: { h: [47, 24, .6], svg: `<defs>${lin('m-ts', '#2a2f8a', '#6a49c8', '#f08fc8')}${rad('m-ts2', '#fffde0', '#ffe27a', '#e89b2e')}${rad('m-ts3', '#fff', '#fdf4ff', '#d8c4ee')}</defs>
${ln('<path d="M70 0A50 50 0 1 0 100 66 42 42 0 0 1 70 0z" fill="url(#m-ts2)"/>')}<g fill="#e89b2e" opacity=".45"><circle cx="16" cy="44" r="4"/><circle cx="22" cy="72" r="5"/><circle cx="60" cy="94" r="3.500"/></g>
<path d="M6 62C-8 40 22 30 26 50S70 70 88 50 104 20 92 16" stroke="#9ff0ff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>
${ln(`<path d="M47 48C60 50 66 60 74 74 80 84 92 86 94 92 70 98 34 96 22 88 28 80 28 56 47 48z" fill="url(#m-ts)"/><path d="M36 60Q22 66 18 80 26 86 34 82L46 70z" fill="#4a3cb0"/><path d="M58 60Q70 64 74 76 66 82 58 78L48 70z" fill="#4a3cb0"/><path d="M39 52L48 72 57 52 53 48H43z" fill="#fff"/><path d="M41 52l7 14 7-14" fill="none" stroke="#ff6fa8" stroke-width="2.600"/><path d="M34 74h26l1 7H33z" fill="#ffd53d"/>
<path d="M36 24Q18 10 20-10 34-10 42 16z" fill="url(#m-ts3)"/><path d="M58 20Q66-2 82 2 88 14 82 26 78 16 72 14 68 18 64 28z" fill="url(#m-ts3)"/><path d="M48 14C64 14 70 25 70 35S62 54 48 54 26 45 26 35 32 14 48 14z" fill="url(#m-ts3)"/>`)}
<path d="M33 16Q26 5 26-3 33 2 38 15z" fill="#ffb3d2"/><g stroke="${O}" stroke-width="2.200" fill="none" stroke-linecap="round"><path d="M32 36q5 5 10 0M31 39l-3 2M34 41l-2 3M53 36q5 5 10 0M64 39l3 2M61 41l2 3"/></g><path d="M45.500 43q2.500 2 5 0" stroke="#d8245e" stroke-width="3" stroke-linecap="round" fill="none"/><g fill="#ff7fa8" opacity=".5"><ellipse cx="33" cy="44" rx="4" ry="2.400"/><ellipse cx="62" cy="44" rx="4" ry="2.400"/></g><g fill="#d8245e"><circle cx="43" cy="27" r="1.900"/><circle cx="52" cy="27" r="1.900"/></g>
${ln('<path d="M34 18Q48 8 62 18L56 20 53 12 48 19 43 12 40 20z" fill="#ffd53d"/>', 1.6)}${spark(60, 88, 4)}${spark(40, 90, 3)}${spark(70, 82, 2.6)}${spark(28, 78, 2.6)}${spark(94, 38, 6)}${spark(80, 72, 3)}` },

/* つばさを広げる火の鳥。金のするどい目 */
hou: { h: [50, 21, .46], svg: `<defs>${lin('m-ho', '#fff08a', '#ff8a1f', '#d81e4a')}${lin('m-ho2', '#ff5a2e', '#c2185b', '#6a1b9a')}${rad('m-ho3', '#fff6b0', '#ffb01f', '#e8461f')}</defs><g transform="translate(6.500 5) scale(.87)">
${ln(`${[-26, 26, -13, 13, 0].map(a => `<g transform="rotate(${a} 50 62)"><path d="M46 66Q40 90 50 106 60 90 54 66z" fill="url(#m-ho2)"/><circle cx="50" cy="93" r="3.600" fill="#4fe8f0"/></g>`).join('')}
${mir([[-112, 48], [-94, 56], [-76, 60], [-58, 58], [-40, 50]].map(([a, l]) => `<path transform="rotate(${a} 42 54)" d="M37 56Q32 ${54 - l * .6} 42 ${54 - l} 52 ${54 - l * .6} 47 56z" fill="url(#m-ho2)"/>`).join('') + [[-104, 32], [-82, 38], [-58, 36]].map(([a, l]) => `<path transform="rotate(${a} 42 54)" d="M37 56Q34 ${54 - l * .6} 42 ${54 - l} 50 ${54 - l * .6} 47 56z" fill="url(#m-ho)"/>`).join(''))}
<path d="M50 34C64 38 68 54 62 66 58 74 54 78 50 80 46 78 42 74 38 66 32 54 36 38 50 34z" fill="url(#m-ho3)"/><path d="M42 54q4 4 8 0 4 4 8 0M43 62q3.500 4 7 0 3.500 4 7 0" fill="none" stroke="#e8461f"/>
${[-34, 34, 0].map(a => `<path transform="rotate(${a} 50 22)" d="M50 18Q40 6 50-12 60 6 50 18z" fill="url(#m-ho)"/>`).join('')}<path d="M50 11C62 11 67 20 66 29 64 38 58 44 50 46 42 44 36 38 34 29 33 20 38 11 50 11z" fill="url(#m-ho3)"/><path d="M43 31L50 28 57 31 50 45z" fill="#ffe14d"/>`, 2)}
${mir(`<path d="M35 23L47 29Q43 34 38 31z" fill="#fff"/><path d="M41 26.500l3 1.500-2 3.500-2-1z" fill="#c2185b"/><path d="M33 20L48 28" stroke="${O}" stroke-width="3" stroke-linecap="round"/><path d="M36 33l-5 8" stroke="#c2185b" stroke-width="2.200" stroke-linecap="round"/>`)}<path d="M50 14l3 5-3 5-3-5z" fill="#4fe8f0" stroke="#fff" stroke-width="1"/><path d="M50 32v8" stroke="#d98a10" stroke-width="1.400"/></g>` },

/* 頭でっかちのティラノ。横向きでほえる */
dino: { h: [50, 13, .75], svg: `<defs>${rad('m-di', '#d2f76a', '#5fbf2a', '#1d6b2f')}</defs>${shade(34)}
${ln(`<path d="M60 12L70 2 74 15 86 10 84 26 97 28 89 42 100 50 88 56 98 68 86 70z" fill="#ff7a1f"/><path d="M58 46Q84 46 86 70 90 84 104 86 92 97 74 90L74 95H56L56 86 48 95H34L38 78Q40 60 58 46z" fill="url(#m-di)"/><path d="M44 72Q50 62 60 64 62 82 52 88 44 84 44 72z" fill="#fff2b8"/><path d="M46 68L32 74l-1 5 5-2 1 5 4-4 9-3z" fill="url(#m-di)"/>
<path d="M10 45L46 43 56 56 18 66z" fill="#8a1236"/><path d="M12 60Q32 62 50 52L68 56Q62 74 36 75 16 74 12 60z" fill="url(#m-di)"/><path d="M4 40Q2 22 28 16 40 6 60 11 82 18 80 40 80 54 68 60 56 60 50 48L46 45Q26 50 8 47z" fill="url(#m-di)"/>`)}
<path d="M24 62Q34 54 46 56 42 64 30 65z" fill="#ff7d96"/>${ln('<path d="M9 47l4 9 4-9 4 9 4-10 4 9 4-10 4 8 4-9zM16 62l3-7 4 8 4-8 4 8 4-8 4 6" fill="#fff"/>', 1.4)}
<path d="M42 23L62 30Q59 39 51 38 44 34 42 23z" fill="#ffe94d" stroke="${O}" stroke-width="2"/><path d="M54 28.500l-1 9" stroke="${O}" stroke-width="3" stroke-linecap="round"/><path d="M38 18L64 27" stroke="#1d6b2f" stroke-width="5" stroke-linecap="round"/><ellipse cx="13" cy="33" rx="2.200" ry="1.600" fill="${O}"/><path d="M70 26l8 3M71 35l7 0M80 66l-9 3M83 76l-9 1" stroke="#1d6b2f" stroke-width="3.500" stroke-linecap="round"/><path d="M36 95l3-4 3 4M58 95l3-4 3 4 3-4 3 4" fill="#fff" stroke="${O}" stroke-width="1.400"/>` },

/* ドリルとキャノンの猫型ロボ。目は光のもよう */
robo: { h: [50, 15, .78], svg: `<defs>${lin('m-ro', '#fff', '#c4cfe6', '#7382ad')}${lin('m-ro2', '#ff7a6b', '#d81e3f', '#7d0f33')}</defs>${shade(34)}
${ln(`<path d="M24 82h52q9 0 9 6.500T76 95H24q-9 0-9-6.500T24 82z" fill="#333a5c"/><g fill="#8f9cc4"><circle cx="26" cy="88.500" r="3.600"/><circle cx="42" cy="88.500" r="3.600"/><circle cx="58" cy="88.500" r="3.600"/><circle cx="74" cy="88.500" r="3.600"/></g><path d="M32 56h36l6 26H26z" fill="url(#m-ro2)"/>
<path d="M31 60H19v11h11z" fill="url(#m-ro)"/><path d="M19 54v24L-8 66z" fill="#ffc21f"/><path d="M14 57l-3 18M7 60l-2 11M0 63v6" stroke-width="1.800"/><path d="M69 60h10v12H70z" fill="url(#m-ro)"/><path d="M78 54h20v22H78z" fill="url(#m-ro2)"/><path d="M98 52h5v26h-5z" fill="#333a5c"/>
<path d="M24 22L22-2 42 13zM76 22L78-2 58 13z" fill="url(#m-ro2)"/><path d="M26 14h48q9 0 9 9v22q0 10-10 10H27q-10 0-10-10V23q0-9 9-9z" fill="url(#m-ro)"/><path d="M27 23h46q4 0 4 4v13q0 6-6 6H29q-6 0-6-6V27q0-4 4-4z" fill="#141a38"/><circle cx="50" cy="69" r="8" fill="#141a38"/>`)}
<path d="M31 30l9 5-9 5M69 30l-9 5 9 5" stroke="#4dfff0" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M46 40h2v2h4v-2h2" stroke="#4dfff0" stroke-width="2" fill="none"/><circle cx="50" cy="69" r="5" fill="#4dfff0"/><circle cx="48.500" cy="67.500" r="1.800" fill="#fff"/><circle cx="88" cy="65" r="5" fill="#ffc21f" stroke="${O}" stroke-width="1.800"/><path d="M27 18h14" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/><g fill="#7382ad"><circle cx="21" cy="50" r="1.500"/><circle cx="79" cy="50" r="1.500"/></g><path d="M34 76l3 4M40 76l3 4M60 76l-3 4M66 76l-3 4" stroke="#ffc21f" stroke-width="2.200"/>` },

/* まっ黒なしのびネコ。目だけ光る */
ninja: { h: [50, 24, .74], svg: `<defs>${rad('m-ni', '#5a5688', '#2b2850', '#100e26')}</defs>${shade(30)}
${ln(`<path d="M18 4L78 70" stroke-width="8"/><path d="M18 4L78 70" stroke="#c9d6ea" stroke-width="3.500"/><path d="M20 20l12-11" stroke-width="7"/><path d="M20 20l12-11" stroke="#ffc21f" stroke-width="3"/><path d="M66 82Q92 88 90 66 88 52 98 46" fill="none" stroke-width="10"/><path d="M66 82Q92 88 90 66 88 52 98 46" fill="none" stroke="#35315f" stroke-width="5.500"/>
<path d="M68 60Q88 54 104 64 96 66 102 74 88 70 70 70z" fill="#e8274f"/><path d="M50 56C66 56 72 72 70 82L76 95H56L50 88 44 95H24L30 82C28 72 34 56 50 56z" fill="url(#m-ni)"/><path d="M36 64l14 12 14-12" fill="none" stroke="#8a85c0"/><path d="M31 80h38" stroke="#e8274f" stroke-width="4.500"/>
<path d="M22 42L16 8 38 23Q50 19 62 23L84 8 78 42Q80 66 50 66T22 42z" fill="url(#m-ni)"/>${mir('<path d="M24 28l-3-11 10 8z" fill="#e8274f" stroke="none"/>')}<path d="M23 36Q50 28 77 36 78 48 76 50 50 58 24 50 22 46 23 36z" fill="#ffd9b0"/><path d="M27 61Q50 72 73 61L70 69Q50 78 30 69z" fill="#e8274f"/>`)}
${mir(`<path d="M27 37L46 43Q42 51 34 49 28 46 27 37z" fill="#8dff4d" stroke="${O}" stroke-width="2"/><path d="M37 40.500l-1 8" stroke="${O}" stroke-width="2.800" stroke-linecap="round"/>`)}${ln('<path d="M36 26h28v8H36z" fill="#aab8d6"/>', 1.8)}<path d="M50 27l1.500 2.500 3 .5-3 .5-1.500 2.500-1.500-2.500-3-.5 3-.5z" fill="${O}"/>
${at(12, 70, 1, 18, ln('<path d="M0-13L3-3 13 0 3 3 0 13-3 3-13 0-3-3z" fill="#c9d6ea"/><circle r="2" fill="#2b2850"/>', 1.8))}<path d="M-6 58l8 4M-8 68h6" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>` },

/* かわいいのに、かみつくケーキ */
cake: { h: [50, 16, .78], svg: `<defs>${lin('m-ca', '#fff', '#ffe0ee')}${lin('m-ca2', '#ffdf9a', '#e8a04a')}${rad('m-ca3', '#ff9aa8', '#ee2f50', '#a00f36')}</defs>${shade(40)}
${ln(`<path d="M4 88h92q-4 8-18 8H22Q8 96 4 88z" fill="#9fe6ee"/><path d="M12 66h76v22H12z" fill="url(#m-ca2)"/><path d="M12 64Q50 74 88 64L90 48H10z" fill="#7a1240"/><path d="M13 80h74" stroke="#fff" stroke-width="4"/><path d="M26 66Q48 54 70 66L66 84Q58 98 48 90 40 82 26 66z" fill="#ff6f9a"/><path d="M48 68q2 10 8 16" fill="none" stroke="#c22f6d"/>
<path d="M12 30h76v20H12z" fill="url(#m-ca2)"/><path d="M10 26Q10 16 50 16T90 26V36Q88 46 82 38 76 32 72 42 66 52 60 40 54 32 48 42 42 50 36 40 30 32 26 42 20 50 16 40 10 40 10 26z" fill="url(#m-ca)"/>`)}
${ln('<path d="M12 49l6 12 6-12 6 12 6-12 6 12 6-12 6 12 6-12 6 12 6-12 6 12 6-12zM12 68l5-9 5 10 4-9M88 68l-5-9-5 10-4-9" fill="#fff"/>', 1.5)}
${ln(`<circle cx="30" cy="16" r="12" fill="#fff"/><circle cx="66" cy="14" r="9" fill="#fff"/><path d="M48 14Q38 0 48-10 58-12 60-2 58 8 48 14z" fill="url(#m-ca3)"/><path d="M46-9l-5-5M50-11l0-3M54-10l6-4" stroke="#3f9a35" stroke-width="3.500"/>`)}<circle cx="33" cy="18" r="5.500" fill="#5b2fd0"/><circle cx="64" cy="11" r="3" fill="#5b2fd0"/><circle cx="34.500" cy="16" r="1.600" fill="#fff"/><g fill="#ffe9a0"><circle cx="50" cy="-3" r=".9"/><circle cx="54" cy="-5" r=".9"/><circle cx="52" cy="2" r=".9"/></g>
<g stroke-width="2.800" stroke-linecap="round"><path d="M20 28l4 2" stroke="#4fc0f0"/><path d="M44 28l3-3" stroke="#ffc21f"/><path d="M58 30l4-1" stroke="#8a5fd0"/><path d="M78 26l3 3" stroke="#ff6f9a"/></g>` },

/* 宝箱にばけるモンスター。暗やみに目が3つ */
takara: { h: [50, 9, .85], svg: `<defs>${lin('m-ta', '#c8783a', '#7a3b1a')}${lin('m-ta2', '#fff09a', '#f0a81f')}</defs>${shade(42)}
${ln(`<path d="M10 40Q50 22 90 40V66H10z" fill="#1a0f33"/><path d="M8 30Q6 4 50 3T92 30L88 40Q50 24 12 40z" fill="url(#m-ta)"/><path d="M8 30Q50 12 92 30L88 40Q50 24 12 40z" fill="url(#m-ta2)"/><path d="M26 6q-6 8-5 18l8-3Q28 12 34 4zM74 6q6 8 5 18l-8-3Q72 12 66 4z" fill="url(#m-ta2)"/>`)}
<g stroke="#ff9a1f" stroke-width="1.600"><path d="M22 44Q34 42 38 52 28 58 22 44z" fill="#ffe94d"/><path d="M78 44Q66 42 62 52 72 58 78 44z" fill="#ffe94d"/><path d="M50 32l7 8-7 8-7-8z" fill="#ff5f7a"/></g><g fill="#1a0f33"><ellipse cx="31" cy="50" rx="1.700" ry="3.600"/><ellipse cx="69" cy="50" rx="1.700" ry="3.600"/><ellipse cx="50" cy="40" rx="1.700" ry="4"/></g>
${ln(`<path d="M13 39l5 11 6-14 6 11 6-14M87 39l-5 11-6-14-6 11-6-14" fill="#fff"/><path d="M8 62h84v30q0 4-5 4H13q-5 0-5-4z" fill="url(#m-ta)"/><path d="M10 62l6-10 7 10 7-10 7 10M90 62l-6-10-7 10-7-10-7 10" fill="#fff"/><path d="M6 60h88v10H6zM20 70h9v26h-9zM71 70h9v26h-9z" fill="url(#m-ta2)"/><path d="M38 58Q50 52 62 58 66 74 80 80 92 86 88 97 74 102 62 92 44 82 38 58z" fill="#ff5f8f"/>`)}<path d="M50 62q6 18 26 28" stroke="#b8245e" stroke-width="2.200" fill="none" stroke-linecap="round"/>
${ln('<circle cx="14" cy="92" r="6" fill="#ffd53d"/><circle cx="4" cy="95" r="5" fill="#ffd53d"/><path d="M34 90l5-6 6 6-6 8z" fill="#4fe8f0"/>', 1.8)}${spark(96, 48, 5)}${spark(2, 20, 5)}` },

/* バレリーナみたいにおどるクラゲ */
kurage: { h: [50, 9, .8], svg: `<defs>${rad('m-ku', '#fff', '#ff9fdc', '#7a5cf0')}${lin('m-ku2', '#ff9fdc', '#7ae6ff')}</defs><ellipse cx="50" cy="99" rx="18" ry="2.400" fill="#0002"/>
<g fill="none" stroke-linecap="round" stroke="url(#m-ku2)"><path d="M26 58C10 70 34 78 18 96" stroke-width="5"/><path d="M36 60C28 76 44 82 34 100" stroke-width="4"/><path d="M74 58C92 66 68 78 86 92" stroke-width="5"/><path d="M64 60C74 76 58 84 68 100" stroke-width="4"/><path d="M50 62C44 78 56 86 50 104" stroke-width="5"/></g>
${ln(`<path d="M50 3C80 3 92 26 90 50 88 60 82 52 78 58 74 66 68 56 62 61 56 68 52 58 50 58S44 68 38 61C32 56 26 66 22 58 18 52 12 60 10 50 8 26 20 3 50 3z" fill="url(#m-ku)"/><path d="M14 54Q50 40 86 54 98 60 92 66 86 60 82 68 76 60 70 71 62 62 56 72 50 64 44 72 38 62 30 71 24 60 18 68 14 60 8 66 2 60 14 54z" fill="#fff" fill-opacity=".9"/>`)}
<ellipse cx="33" cy="16" rx="10" ry="5" transform="rotate(-34 33 16)" fill="#fff" opacity=".85"/><g fill="#fff" opacity=".55"><circle cx="70" cy="18" r="3"/><circle cx="78" cy="28" r="2"/><circle cx="62" cy="12" r="1.800"/></g>
<g stroke="${O}" stroke-width="2.300" fill="none" stroke-linecap="round"><path d="M27 34q7 7 14 0M27 37l-4 2M31 40l-3 4M36 41l0 4M59 34q7 7 14 0M73 37l4 2M69 40l3 4M64 41v4"/></g><path d="M46 43q4 4 8 0" stroke="#c2185b" stroke-width="2.600" fill="none" stroke-linecap="round"/><g fill="#ff4f8f" opacity=".5"><ellipse cx="24" cy="46" rx="4.500" ry="2.600"/><ellipse cx="76" cy="46" rx="4.500" ry="2.600"/></g>
${ln('<path d="M50 6l4 6 8-2-4 9H42l-4-9 8 2z" fill="#ffe14d"/>', 1.6)}<g fill="#fff" stroke="#9fdcff" stroke-width="1.500"><circle cx="6" cy="30" r="3.500"/><circle cx="96" cy="40" r="4.500"/><circle cx="93" cy="16" r="2.500"/></g>` },

/* 銀河の毛なみのオオカミ */
ookami: { h: [50, 21, .72], svg: `<defs>${lin('m-oo', '#1b1f5e', '#5a2fb0', '#e84fb0')}${rad('m-oo2', '#f4fbff', '#aebfe8', '#5a6aa8')}</defs>${shade(34)}
${ln(`<path d="M66 82C96 92 106 66 92 40 90 50 84 50 84 58 78 54 74 62 70 68z" fill="url(#m-oo)"/><path d="M50 44C72 44 76 66 74 82L78 95H58L50 86 42 95H22L26 82C24 66 28 44 50 44z" fill="url(#m-oo)"/><path d="M22 95l4-7h14l3 7zM57 95l3-7h14l4 7z" fill="url(#m-oo2)"/>
<path d="M14 44L4 62 16 60 12 76 26 70 28 84 40 74 50 90 60 74 72 84 74 70 88 76 84 60 96 62 86 44z" fill="url(#m-oo)"/>${mir('<path d="M24 38L16-6 46 20z" fill="url(#m-oo)"/><path d="M27 26L22 6l14 14z" fill="#ff7fd0" stroke="none"/>')}
<path d="M50 14L66 20 80 36 92 50 76 54 68 62 58 72H42L32 62 24 54 8 50 20 36 34 20z" fill="url(#m-oo)"/><path d="M50 34L60 46 74 50 64 60 57 72H43L36 60 26 50 40 46z" fill="url(#m-oo2)"/><path d="M44 60h12l-3 6h-6z" fill="${O}"/>`)}
${mir('<path d="M25 37L45 46 40 51Q30 50 25 37z" fill="#5dfff2"/><path d="M25 37L45 46 40 51Q30 50 25 37z" fill="none" stroke="#fff" stroke-width="1.200"/><path d="M22 32L45 42" stroke="#1b1f5e" stroke-width="3.500" stroke-linecap="round"/>')}<path d="M50 66v3M43 70q7 3 14 0" stroke="${O}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M44 70l1.500 4 2-3zM56 70l-1.500 4-2-3z" fill="#fff"/>
<path d="M50 16a7 7 0 1 0 6 11 5.500 5.500 0 0 1-6-11z" fill="#ffe89a"/><g fill="#fff"><circle cx="34" cy="28" r="1.200"/><circle cx="66" cy="26" r="1.400"/><circle cx="20" cy="56" r="1.300"/><circle cx="80" cy="64" r="1.400"/><circle cx="38" cy="76" r="1.200"/><circle cx="90" cy="60" r="1.300"/><circle cx="62" cy="82" r="1.100"/><circle cx="86" cy="76" r="1"/></g>${spark(28, 66, 4, '#fff')}${spark(70, 72, 5, '#fff')}${spark(92, 74, 4, '#fff')}${spark(6, 14, 5)}${spark(95, 18, 6)}` },

/* いじわるそうに笑う、夜の城のコウモリひめ */
koumori: { h: [50, 20, .68], svg: `<defs>${lin('m-kk', '#3a1f5e', '#170b2b')}${rad('m-kk2', '#fff4fb', '#f2d3ea', '#c08bcf')}${lin('m-kk3', '#5e2a8a', '#ff4f9a')}</defs>${shade(30)}
${ln(`${mir('<path d="M38 60Q24 40 0 30 4 42-4 50 6 50 6 62 14 58 18 70 26 64 38 74z" fill="url(#m-kk3)"/><path d="M38 62Q20 50 0 30M30 56L6 60M34 62L18 69" fill="none" stroke-width="1.700"/><path d="M27 26C2 20-2 44 8 52 2 58 6 70 14 72 10 64 20 62 18 54 26 52 26 42 30 40z" fill="url(#m-kk3)"/>')}
<path d="M42 82h6v13h-7zM52 82h6l1 13h-7z" fill="#f2d3ea"/><path d="M38 95q0-5 5-5h5v5zM52 95v-5h5q5 0 5 5z" fill="#170b2b"/><path d="M50 54L62 58 66 70 78 84 70 82 66 90 58 84 50 91 42 84 34 90 30 82 22 84 34 70 38 58z" fill="url(#m-kk)"/><path d="M27 82l5-2 4 6 6-6 8 7 8-7 6 6 4-6 5 2" fill="none" stroke="#ff7fb8" stroke-width="2.600"/><path d="M42 58h16l-3 14H45z" fill="#fff"/><path d="M50 60L40 55v11zM50 60l10-5v11z" fill="#e8274f"/><circle cx="50" cy="60" r="2.800" fill="#ffd53d"/>
${mir('<path d="M30 22Q10 14 14-8 28-6 42 12z" fill="url(#m-kk)"/><path d="M29 16Q20 10 20 0 28 4 35 12z" fill="#ff7fb8" stroke="none"/>')}<path d="M50 12C70 12 76 24 75 36S64 57 50 57 26 48 25 36 30 12 50 12z" fill="url(#m-kk2)"/><path d="M50 9C72 9 80 24 78 40 74 34 72 30 68 26 58 32 46 26 42 20 40 28 32 30 30 32 26 34 24 38 22 42 18 24 28 9 50 9z" fill="url(#m-kk)"/>`)}
${mir(`<path d="M30 38Q38 33 45 39 44 47 37 47 31 46 30 38z" fill="#ff2f5a" stroke="${O}" stroke-width="1.600"/><path d="M38 38v8" stroke="${O}" stroke-width="2.400" stroke-linecap="round"/><path d="M27 36Q37 32 46 39" stroke="${O}" stroke-width="3.200" fill="none" stroke-linecap="round"/><path d="M28 36l-4-2M28 40l-4 0" stroke="${O}" stroke-width="1.900" stroke-linecap="round"/>`)}<path d="M43 51Q51 55 58 48" stroke="${O}" stroke-width="2.200" fill="none" stroke-linecap="round"/><path d="M53 51.500l1.500 4 2-5.500z" fill="#fff" stroke="${O}" stroke-width=".9"/>
${ln('<path d="M36 12L38 0 45 7 50-5 55 7 62 0 64 12Q50 6 36 12z" fill="#ffd53d"/><circle cx="50" cy="5" r="2.500" fill="#e8274f"/>', 1.7)}${spark(94, 14, 5)}${spark(6, 88, 4)}` },
};
G.MOFU_ART = MOFU;
G.KAKU = { O, rad, lin, mir, ln, at, shade, spark, fluff, FIRE }; // sodachi.js でも使う部品
})(globalThis);
// 育つもふもふ用の、短く書くための部品
(function (G) {
const { O } = G.KAKU;
const P = (d, f = 'none') => `<path d="${d}" fill="${f}"/>`, C = (x, y, r, f = O) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`, E = (x, y, a, b, f = O) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
const S = (d, w = 2.2, c = O) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const cheek = (y, a = 27, c = '#ff5a7d', r = 4) => `<g opacity=".45">${E(a, y, r, r * .62, c)}${E(100 - a, y, r, r * .62, c)}</g>`;
const w3 = (x, y, k = 1) => S(`M${x - 5 * k} ${y}q${2.5 * k} ${3.6 * k} ${5 * k} 0q${2.5 * k} ${3.6 * k} ${5 * k} 0`, 2);
const heart = (x, y, r, c = '#ff5f9e') => `<path d="M${x} ${y + r}C${x - r * 1.7} ${y - r * .2} ${x - r * .7} ${y - r * 1.2} ${x} ${y - r * .35}C${x + r * .7} ${y - r * 1.2} ${x + r * 1.7} ${y - r * .2} ${x} ${y + r}z" fill="${c}"/>`;
const flower = (x, y, r, c = '#ff9dc4', m = '#ffe14d') => [0, 72, 144, 216, 288].map(a => C((x + Math.sin(a / 57.3) * r * .62).toFixed(1), (y - Math.cos(a / 57.3) * r * .62).toFixed(1), (r * .48).toFixed(1), c)).join('') + C(x, y, (r * .36).toFixed(1), m);
const crown = (x, y, k = 1, f = '#ffd53d', j = '#ff4f8f') => G.KAKU.at(x, y, k, 0, `<path d="M-15 8L-18-8-8-1 0-14 8-1 18-8 15 8Q0 3-15 8z" fill="${f}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><circle cx="0" cy="0" r="2.600" fill="${j}"/><circle cx="-9" cy="3" r="1.500" fill="#fff"/><circle cx="9" cy="3" r="1.500" fill="#fff"/>`);
G.KAKU2 = { P, C, E, S, cheek, w3, heart, flower, crown };
})(globalThis);

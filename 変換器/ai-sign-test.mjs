// 標準の記号の試験：node 変換器/ai-sign-test.mjs
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const S = require('./ai-sign.js');
const L = require('./ai-lang-convert.js');
const D = require('./ai-lang-dict.json');
let n = 0, ng = 0;
const t = (name, ok, more) => { n++; if (!ok) { ng++; console.log('NG ' + name + (more ? '  → ' + more : '')); } };
const refuse = (f) => { try { f(); return null; } catch (e) { return e; } };

// 1. 表の決まり
t('名前・番号・文字が2つの意味に付いていない', !S.dup.length, S.dup.join('／'));
const taken = new Map();
for (const w of D.words) for (const x of [w.ja, ...(w.also || []), w.un && w.un.ja].filter(Boolean)) taken.set(x, w.copy);
for (const w of [...D.names.map((x) => ({ ...x, copy: '@' + x.code })), ...D.phrases]) for (const x of [w.ja, ...(w.also || [])]) taken.set(x, w.copy);
for (const s of S.D.signs) {
  t(s.key + '：鍵の形', /^[a-z]+(-[a-z]+)*$/.test(s.key) && s.key.length <= 40);
  t(s.key + '：外の形は ⬡・□・⬭', ['pl', 'th', 'qu'].includes(s.kind));
  for (const x of [s.ja, ...(s.also || [])]) t(s.key + '：決まり9（辞書の語と重ならない）「' + x + '」', !taken.has(x), taken.get(x));
  t(s.key + '：絵がある', s.draw.length && s.draw.every(([c, d]) => 'flnbk'.includes(c) && /^[-MLHVCSQTAZaz@\d., ]+$/.test(d)));
  t(s.key + '：出典', s.v.every((x) => S.D.regions[x[0]] && S.D.rel[x[2]] && S.D.sources[x[3]] && (x[2] === '=' || x[4])));
}
for (const o of S.D.other) t('ほかの意味の出典 ' + o[0], S.D.regions[o[1]] && S.D.sources[o[3]]);
const parts = [...D.kinds, ...D.strokes, ...D.aspects, ...D.moods, ...D.evidence, ...D.acts].map((x) => x.code).concat(['not', 'and', 'or', 'then', 'if', 'all', 'some', 'yes', 'no', 'unk', 're', 'un', 'er', 'able', 'tm', 'th', 'pl', 'ja', 'si', 'chem', 'math', 'txt']);
t('決まり10（sign は写しの部品の名前と重ならない）', !parts.includes('sign'));

for (const [ja, c] of S.D.examples) t('例の往復 ' + ja, (() => { const r = L.roundTrip(c); return r.same && r.canonSame; })());

// 2. 寄せる：すべての国・地域の記号と番号が、表の鍵に行く
for (const s of S.D.signs) {
  for (const [r, f, rel] of s.v) {
    const e = refuse(() => S.resolve(r + ':' + f));
    if (e) t(r + ':' + f + ' は候補を返して断る', r === 'us' && f === '■' && e.candidates.length === 2, e.message);
    else { const z = S.resolve(r + ':' + f); t(r + ':' + f, z.key === s.key && !!z.note === (rel !== '='), z.key); }
  }
  for (const i of s.iso || []) t('iso:' + i, S.resolve('iso:' + i).key === s.key);
  for (const x of [s.key, s.ja, s.en, ...(s.also || [])]) t('名前 ' + x, S.resolve(x).key === s.key);
}
// 3. 国の印なしでは断る形と、通る形
for (const f of ['×', '✕', '⊗', '⊙', '◎', '○', '■', '⚑', '+', 'H', 'P', 'i', 'PO', 'M', '㉆', '●', '✚']) { const e = refuse(() => S.resolve(f)); t('印なしの「' + f + '」を断り候補を出す', e && e.candidates.length > 0, e ? e.message : '通った'); }
for (const [f, k] of [['♨', 'hot-spring'], ['♨️', 'hot-spring'], ['⛩', 'shinto-shrine'], ['〒', 'post-office'], ['文', 'school'], ['卍', 'buddhist-temple'], ['△', 'triangulation-point'], ['⚠️', 'warning'], ['🏥', 'hospital'], ['iso:PI PF 002', 'hospital']]) t('「' + f + '」→ ' + k, S.resolve(f).key === k);
for (const f of ['', 'jp:', 'de:文', 'iso:ZZ999', 'hospitals', 'ch:×', 'jp:H']) t('ない記号「' + f + '」を断る', refuse(() => S.resolve(f)));

// 国・地域を足したとき（韓国・台湾・ドイツ・フランス）：同じ形でも国の印で行き先が分かれる
for (const [f, k] of [['jp:㉆', 'school'], ['tw:㉆', 'museum'], ['tw:✚', 'hospital'], ['de:✚', 'church'], ['kr:◎', 'town-hall'], ['fr:△', 'triangulation-point'], ['de:Hbf', 'railway-station'], ['tw:119', 'fire-station'], ['⚒', 'mine'], ['⚓', 'port']]) t('「' + f + '」→ ' + k, S.resolve(f).key === k);
for (const f of ['kr:×', 'fr:×', 'fr:●', 'de:☆', 'kr:〒', 'tw:×', 'cn:文']) t('国の印つきでも断る「' + f + '」', refuse(() => S.resolve(f)));
for (const r of Object.keys(S.D.regions)) t(r + '：記号が1つ以上ある', S.D.signs.some((s) => s.v.some((x) => x[0] === r)));

// 4. 変換器：すべての記号が、どこに書いても 写し → 図 → 写し で同じに戻る
const rt = (c) => { try { const r = L.roundTrip(c); return r.same && r.canonSame ? null : r.back; } catch (e) { return e.message; } };
for (const s of S.D.signs) {
  const g = 'sign"' + s.key + '"';
  for (const c of [`#1 say (ac.eye.did ag:ag.voice th:${g}) !see %100`, `#1 say (${g} is:qu.fit) !see %100`, `#1 say (th.list of:${g} is:qu.fit) !see %100`, `#1 say (${g} of:@jp) !doc %80`, `#1 req @Dots (ac.eye th:[${g}; th.list])`, `#1 req @Dots if(not(${g} is:qu.fit); ac.halt)`]) { const e = rt(c); t(c, !e, e); }
}
const svg = (c) => L.toSVG(L.layout(L.parse(c)), { G: () => '<G/>', ln: () => '', tab: () => '', evf: () => '', cert: () => '', ref: () => '', brk: () => '', reading: () => '' }).svg;
for (const c of ['(sign"hospital")', '(th.list of:sign"hospital")', '(ac.eye th:[sign"hospital"; th.list])']) t('絵が1つ描かれる ' + c, (svg('#1 say ' + c + ' !see %100').match(/class="sg"/g) || []).length === 1);
for (const [a, b, note] of [['jp:×', 'police-box', 0], ['jp:㉆', 'school', 1], ['🏥', 'hospital', 0], ['病院', 'hospital', 0]]) { const u = L.parse(`#1 say (sign"${a}") !see %100`); t('写しの中で寄せる ' + a, L.serialize(u) === `#1 say (sign"${b}") !see %100` && (u[0].notes || []).length === note, L.serialize(u)); }
t('様子の記号は than: で比べられる', !rt('#1 say (pl"A" is:sign"slippery" than:pl"B") !see %100'));
for (const c of ['(sign"×")', '(sign"hospital".did)', '(sign"hospital"-able)', '(sign"nothing")', '(sign"hospital)']) t('断る ' + c, refuse(() => L.parse('#1 say ' + c + ' !see %100')));
t('変数の種類には書けない', refuse(() => L.parse('#1 say all(x:sign"hospital"; x is:qu.fit) !see %100')));
console.log(`${ng ? 'NG' : 'OK'} ${n - ng}/${n} 件`);
process.exit(ng ? 1 : 0);

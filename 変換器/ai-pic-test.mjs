// ふだんの物の絵の試験：node 変換器/ai-pic-test.mjs（正本に入れる前は、tools/pic-release.mjs が作る試験の場所で動かす）
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const P = require('./ai-pic.js');
const S = require('./ai-sign.js');
const L = require('./ai-lang-convert.js');
const D = require('./ai-lang-dict.json');
let n = 0, ng = 0;
const t = (name, ok, more) => { n++; if (!ok) { ng++; console.log('NG ' + name + (more ? '  → ' + more : '')); } };
const refuse = (f) => { try { f(); return null; } catch (e) { return e; } };

// 1. 表の決まり
t('名前が2つの絵に付いていない', !P.dup.length, P.dup.join('／'));
const taken = new Map();
for (const w of D.words) for (const x of [w.ja, ...(w.also || []), w.un && w.un.ja].filter(Boolean)) taken.set(x, w.copy);
for (const w of [...D.names.map((x) => ({ ...x, copy: '@' + x.code })), ...D.phrases]) for (const x of [w.ja, ...(w.also || [])]) taken.set(x, w.copy);
for (const p of P.D.pics) {
  t(p.key + '：鍵の形', /^[a-z]+(-[a-z]+)*$/.test(p.key) && p.key.length <= 40);
  t(p.key + '：外の形は ○・□・⬡', ['ag', 'th', 'pl'].includes(p.kind));
  t(p.key + '：標準の記号と鍵が重ならない', !S.get(p.key));
  for (const x of [p.ja, p.en, ...(p.also || [])]) {
    t(p.key + '：決まり9（辞書の語と重ならない）「' + x + '」', !taken.has(x), taken.get(x));
    t(p.key + '：決まり9（標準の記号で書ける物は入れない）「' + x + '」', refuse(() => S.resolve(x)), (() => { try { return S.resolve(x).key; } catch { return ''; } })());
  }
  t(p.key + '：絵がある', p.draw.length && p.draw.every(([c, d]) => 'flnbk'.includes(c) && /^[-MLHVCSQTAZaz@\d., ]+$/.test(d)));
}
const parts = [...D.kinds, ...D.strokes, ...D.aspects, ...D.moods, ...D.evidence, ...D.acts].map((x) => x.code).concat(['not', 'and', 'or', 'then', 'if', 'all', 'some', 'yes', 'no', 'unk', 're', 'un', 'er', 'able', 'tm', 'th', 'pl', 'ja', 'si', 'chem', 'math', 'txt', 'sign']);
t('決まり10（pic は写しの部品の名前と重ならない）', !parts.includes('pic'));

// 2. 寄せる：鍵・日本語・英語・言い換えのどれでも、表の鍵に行く
for (const p of P.D.pics) for (const x of [p.key, p.ja, p.en, ...(p.also || [])]) t('名前 ' + x, P.resolve(x).key === p.key);
for (const f of ['', '猫', 'doors', 'hospital', '病院']) t('ない絵「' + f + '」を断る', refuse(() => P.resolve(f)));

// 3. 変換器：すべての絵が、どこに書いても 写し → 図 → 写し で同じに戻る
const rt = (c) => { try { const r = L.roundTrip(c); return r.same && r.canonSame ? null : r.back; } catch (e) { return e.message; } };
for (const p of P.D.pics) {
  const g = 'pic"' + p.key + '"';
  for (const c of [`#1 say (ac.eye.did ag:ag.voice th:${g}) !see %100`, `#1 say (${g} is:qu.fit) !see %100`, `#1 say (th.list of:${g} is:qu.fit) !see %100`, `#1 say (${g} of:ja"黒") !doc %80`, `#1 req @Dots (ac.eye th:[${g}; sign"hospital"])`, `#1 req @Dots if(not(${g} is:qu.fit); ac.halt)`]) { const e = rt(c); t(c, !e, e); }
}
const svg = (c) => L.toSVG(L.layout(L.parse(c)), { G: () => '<G/>', ln: () => '', tab: () => '', evf: () => '', cert: () => '', ref: () => '', brk: () => '', reading: () => '' }).svg;
for (const c of ['(pic"door")', '(th.list of:pic"door")', '(ac.eye th:[pic"door"; th.list])']) t('絵が1つ描かれる ' + c, (svg('#1 say ' + c + ' !see %100').match(/class="sg"/g) || []).length === 1);
t('絵は pic の表の絵', svg('#1 say (pic"door") !see %100').includes(P.art('door')));
for (const [a, b] of [['扉', 'door'], ['戸', 'door'], ['木の葉', 'leaf'], ['Dog', 'dog']]) { const u = L.parse(`#1 say (pic"${a}") !see %100`); t('写しの中で寄せる ' + a, L.serialize(u) === `#1 say (pic"${b}") !see %100`, L.serialize(u)); }
t('sign と pic は別の値として残る', L.serialize(L.parse('#1 say (pic"house" is:sign"hotel") !see %100')) === '#1 say (pic"house" is:sign"hotel") !see %100');
for (const c of ['(pic"猫")', '(pic"door".did)', '(pic"door"-able)', '(sign"door")', '(pic"door)']) t('断る ' + c, refuse(() => L.parse('#1 say ' + c + ' !see %100')));
t('変数の種類には書けない', refuse(() => L.parse('#1 say all(x:pic"door"; x is:qu.fit) !see %100')));
t('今の写しの読みは変わらない（sign）', rt('#1 say (ac.eye.did ag:ag.voice th:sign"hospital") !see %100') === null);
console.log(`${ng ? 'NG' : 'OK'} ${n - ng}/${n} 件`);
process.exit(ng ? 1 : 0);

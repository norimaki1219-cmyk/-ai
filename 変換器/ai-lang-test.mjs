// 変換器の往復の確かめ：node 変換器/ai-lang-test.mjs
// 試作のページの翻訳の例7つを、写し → 図のデータ → 写し と回して、同じ形に戻るかを見る。
import { createRequire } from 'module';
import { readFileSync } from 'fs';
const require = createRequire(import.meta.url);
const AILang = require('./ai-lang-convert.js');
const EXAMPLES = JSON.parse(readFileSync(new URL('./ai-lang-examples.json', import.meta.url), 'utf8'));

let ng = 0;
for (const [ja, copy] of EXAMPLES) {
  const r = AILang.roundTrip(copy);
  const ok = r.same && r.canonSame;
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + ja);
  if (!ok) console.log('  元   ' + copy.replace(/\n/g, ' / ') + '\n  戻り ' + r.back.replace(/\n/g, ' / '));
}

// 図が先の場合：図の宛先が「あなた」→ 送り先の名前を渡すと @名前 になる（8.1）
const you = AILang.layout(AILang.parse('#1 req ag.take (ac.loop+take t:tm"2026-12-11")'));
const noCtx = AILang.serialize(AILang.fromScene(you));
const withCtx = AILang.serialize(AILang.fromScene(you, { to: 'Dots' }));
const okYou = noCtx === '#1 req ag.take (ac.loop+take t:tm"2026-12-11")' && withCtx === '#1 req @Dots (ac.loop+take t:tm"2026-12-11")';
if (!okYou) ng++;
console.log((okYou ? 'OK ' : 'NG ') + '図の「あなた」→ 送り先 Dots → ' + withCtx);

// 相・できる の往復
for (const c of ['#1 say (ac.eye+list.did ag:ag.voice) !see %100', '#1 say (ac.eye+list.must.plan ag:ag.voice) !rule(ag.voice) %100', '#1 say (ac.link.can ag:ag.voice) !test %80', '#1 say (th.link-able as:th.box) !doc %70', '#1 say (th.voice as:@ai) !rule(Owner) %100']) {
  const r = AILang.roundTrip(c);
  const ok = r.same && r.canonSame;
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + c + (ok ? '' : '  → ' + r.back));
}

// 値・^n・re:（12/11〜）：ai-lang-value-examples.json の例は progress の変換器（ai-note read）で並べ直した形と同じ
const VAL_EX = JSON.parse(readFileSync(new URL('./ai-lang-value-examples.json', import.meta.url), 'utf8'));
for (const [ja, copy] of VAL_EX) {
  const r = AILang.roundTrip(copy);
  const ok = r.same && r.canonSame;
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + '値：' + ja + (ok ? '' : '\n  元   ' + copy.replace(/\n/g, ' / ') + '\n  戻り ' + r.back.replace(/\n/g, ' / ')));
}
// 依頼の項目の上限（公開 Issue #20）：依頼のいちばん外の and・then だけ12個まで
{
  const items = (n) => Array.from({ length: n }, (_, i) => 'ac.eye th:th"i' + (i + 1) + '"').join('; ');
  const cases = [];
  for (const op of ['and', 'then']) for (const by of ['', 'by:tm"2026-12-26" ']) { for (const n of [6, 7, 12]) cases.push(['#1 req @Dots ' + by + op + '(' + items(n) + ')', null]); cases.push(['#1 req @Dots ' + by + op + '(' + items(13) + ')', '2〜12個']); }
  for (const c of ['#1 req @Dots or(' + items(7) + ')', '#1 say and(' + items(7) + ') !see %100', '#1 req @Dots and(ac.halt; and(' + items(7) + '))', '#1 req @Dots if(ac.halt; then(' + items(7) + '))', '#1 req @Dots (ac.voice th:(and(' + items(7) + ')))']) cases.push([c, '2〜6個']);
  for (const [c, want] of cases) {
    let msg = null, same = false;
    try { const r = AILang.roundTrip(c); same = r.same && r.canonSame; } catch (e) { msg = String(e.message || e); }
    const ok = want ? !!msg && msg.includes(want) : same;
    if (!ok) ng++;
    console.log((ok ? 'OK ' : 'NG ') + '項目の数：' + c.slice(0, 48) + '…' + (ok ? '' : '  → ' + msg));
  }
}
// 得点・順位・差の語と、数の差の than:（2026-12-26。公開 Issue #42）。progress の differences_of_numbers と同じ写し
for (const [c, want] of [
  // 位置・向き・速さの語とゲームの語（2026-12-26。公開 Issue #54・#83）
  ['(pl.box+fit is:3)', null], ['(pl.box+open is:3)', null], ['(pl.box+rise is:3)', null], ['(pl.box+halt is:3)', null], ['(pl.box+eye is:3)', null], ['(pl.box+loop is:3)', null], ['(pl.box+link is:3)', null], ['(pl.box+take is:3)', null], ['(pl.box+swap is:3)', null], ['(pl.fit is:3)', null], ['(th.eye+link is:3)', null], ['(th.rise+loop is:3)', null], ['(th.life+many is:3)', null], ['(ag.bad+link is:3)', null], ['(ac.rise+take.did ag:ag.voice)', null], ['(ac.bad+rise.did ag:ag.voice)', null], ['(ac.box+rise.did ag:ag.voice)', null], ['(ac.loop+life.did ag:ag.voice)', null], ['(ac.take+fit.did ag:ag.voice)', null], ['(ac.loop+swap.did ag:ag.voice)', null], ['(ac.rise+halt.did ag:ag.voice)', null],
  ['(th.fit+many is:8373)', null], ['(th.list+rise of:@KAGARI is:3)', null], ['(th.part+swap of:th.fit+many is:120)', null],
  ['(th.part+swap of:th.fit+many is:120 than:th.copy+swap"v1")', null], ['(th.part+swap of:(th.fit+many of:@KAGARI) is:-120 than:@progress)', null],
  ['(th.part+swap is:0 than:@progress)', null], ['(th.part+swap is:~120 than:@progress)', null], ['(th.part+swap is:si"3 s" than:@progress)', null],
  ['(th.part+swap is:qu.many than:@progress)', null], ['(th.fit+many is:qu.rise than:@progress)', null],
  ['(th.fit+many is:8373 than:@progress)', '頭を「差」にする'], ['(ja"得点" is:8373 than:@progress)', '頭を「差」にする'], ['(ja"長さ" is:si"3 m" than:@progress)', '頭を「差」にする'], ['(qu.rise is:5 than:@progress)', '頭を「差」にする'],
  ['(th.part+swap than:@progress)', 'than:'], ['(ja"差" than:@progress)', 'than:'], ['(th.part+swap is:th.eye than:@progress)', 'than:'],
]) {
  const x = '#1 say ' + c + ' !test %100';
  let msg = null, back = null;
  try { back = AILang.serialize(AILang.fromScene(AILang.layout(AILang.parse(x)))); } catch (e) { msg = String(e.message || e); }
  const ok = want ? !!msg && msg.includes(want) : back === x;
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + '数の差：' + c + (ok ? '' : '  → ' + (msg || back)));
}
// 画「分」と、分 で作る語（2026-12-16。設計書 14.1 の G8）：写し → 図 → 写し で変わらない
for (const c of ['#1 say (ac.part.did ag:ag.voice th:th.part n:3) !see %100', '#1 say (th.part+halt n:~5) !see %100', '#1 say (ac.eye.did th:(pl.part"feature/n8" of:@KAGARI)) !see %100', '#1 say (qu.part th:th.list) !see %100']) {
  let r; try { r = AILang.serialize(AILang.fromScene(AILang.layout(AILang.parse(c)))); } catch (e) { r = String(e.message || e); }
  if (r !== c) ng++;
  console.log((r === c ? 'OK ' : 'NG ') + '画「分」：' + c + (r === c ? '' : '  → ' + r));
}
// 数・量の頭の印・負の数・than:・様子の un-（2026-12-16。設計書 14.）
for (const c of ['#1 say (ac.eye.did th:th.eye n:~52000) !test %100', '#1 say (th.halt+rise is:<=24) !doc %90', '#1 say (th.halt+rise is:>=-3) !doc %90', '#1 say (ac.halt+take.did dur:>si"30 min") !see %100', '#1 say (th.halt+rise is:<5) !doc %90', '#1 say (th.tune is:[~5; >=6; -7]) !see %100', '#1 req @Dots if(th.halt+rise is:>5; ac.halt)', '#1 say (qu.life+rise th:@KAGARI than:@progress) !see %100', '#1 say (@KAGARI is:un-qu.life+rise than:@progress) !see %100', '#1 say (@KAGARI is:qu.copy) !see %100', '#1 say (@KAGARI is:qu.many than:@progress) !see %100', '#1 say (@KAGARI is:un-qu.many than:@progress) !see %100', '#1 say (@KAGARI is:qu.rise than:@progress) !see %100', '#1 say (@KAGARI is:un-qu.rise than:@progress) !see %100', '#1 say (@KAGARI is:qu.link+take than:@progress) !see %100', '#1 say (@KAGARI is:un-qu.link+take than:@progress) !see %100', '#1 say (@KAGARI is:qu.rise+loop than:@progress) !see %100', '#1 say (@KAGARI is:un-qu.rise+loop than:@progress) !see %100', '#1 say (@KAGARI is:qu.box+many than:@progress) !see %100', '#1 say (@KAGARI is:un-qu.box+many than:@progress) !see %100', '#1 say (@KAGARI is:qu.link+many than:@progress) !see %100', '#1 say (@KAGARI is:un-qu.link+many than:@progress) !see %100', '#1 say (@KAGARI is:qu.life+fit than:@progress) !see %100', '#1 say (@KAGARI is:un-qu.life+fit than:@progress) !see %100']) {
  const r = AILang.roundTrip(c);
  const ok = r.same && r.canonSame;
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + '印：' + c + (ok ? '' : '  → ' + r.back));
}
for (const c of ['(th.eye n:~)', '(th.eye n:~<=3)', '(th.eye n:<= 3)', '(th.eye n:-0)', '(th.eye n:-03)', '(th.eye is:~si"kg")', '(un-qu.fit)', '(un-qu.copy)', '(un-qu.halt+fit)', '(un-th.eye)', '(un-qu.life+rise-able)', '(ac.rise than:@progress)']) {
  let refused = false;
  try { AILang.parse('#1 say ' + c + ' !see %100'); } catch { refused = true; }
  if (!refused) ng++;
  console.log((refused ? 'OK ' : 'NG ') + '断る：' + c);
}
// どのように・お金・色・移の画（2026-12-29。公開 Issue #100・#108・#116・#112）：往復と断る所
for (const [c, back] of [['(ac.link+rise.did ag:ag.voice th:th.list how:ja"自動")'], ['(ja"料金" is:money"2400 JPY")'], ['(ja"料金" is:<=money"12.5 usd")', '(ja"料金" is:<=money"12.5 USD")'], ['(pic"gun" is:color"黒")', '(pic"gun" is:color"black")'], ['(ac.eye.did th:(pic"door" of:color"gold"))'], ['(ac.go.did ag:(2 of:ag.life) to:pic"room")']]) {
  const r = AILang.roundTrip('#1 say ' + c + ' !see %100'), ok = r.back.includes(back || c) && (back ? AILang.roundTrip(r.back).canonSame : r.canonSame);
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + '新しい書き方：' + c + (ok ? '' : ' → ' + r.back));
}
for (const c of ['(th.box how:ja"自動")', '(ac.eye.did how:[ja"自動"; ja"早い"])', '(ja"料金" is:si"2400 JPY")', '(ja"料金" is:money"¥2400")', '(ja"料金" is:money"2400.5 JPY")', '(ac.eye.did dur:money"2400 JPY")', '(pic"gun" is:color"虹色")']) {
  let refused = false;
  try { AILang.parse('#1 say ' + c + ' !see %100'); } catch { refused = true; }
  if (!refused) ng++;
  console.log((refused ? 'OK ' : 'NG ') + '新しい書き方を断る：' + c);
}
// 続いていた .ing.did・過去の様子（2026-12-29。公開 Issue #102・#98）：往復と断る所
for (const c of ['(ja"歩く".ing.did ag:ja"二人")', '(ac.eye.ing.did ag:ag.voice th:@progress)', '(ja"そこ" is:ja"山奥".did)', '(qu.bad.did th:th.box)']) {
  const r = AILang.roundTrip('#1 say ' + c + ' !see %100');
  if (!(r.same && r.canonSame)) ng++;
  console.log((r.same && r.canonSame ? 'OK ' : 'NG ') + '過去と続いていた：' + c);
}
for (const c of ['(ja"歩く".did.ing ag:ja"二人")', '(ac.eye.ing.did.did th:th.list)', '(qu.bad.ing.did th:th.box)', '(th.box is:qu.bad.did)', '(ac.eye.must.ing.did th:th.list)']) {
  let refused = false;
  try { AILang.parse('#1 say ' + c + ' !see %100'); } catch { refused = true; }
  if (!refused) ng++;
  console.log((refused ? 'OK ' : 'NG ') + '過去と続いていたを断る：' + c);
}
// 最大・最小の印 max:・min:（2026-12-24。設計書 17.4。公開 Issue #23）：往復・図の字・断る所（progress の Rust の試験と同じ写し）
for (const [c, text] of [['(ac.rise.did th:@progress took:max:si"20 s")', '最長 20 s'], ['(ac.halt+take.did dur:min:si"30 min")', '最短 30 min'], ['(th.halt+rise is:max:-3)', '最大 −3'], ['(th.halt+rise is:max:si"4 m")', '最大 4 m'], ['(th.bad n:max:5)', '最大 5'], ['(ac.rise.did th:@progress took:avg:si"20 s")', '平均 20 s'], ['(ac.eye+rise.did th:@progress times:avg:2.4)', '平均 2.4'], ['(ac.eye+rise.did th:@progress times:min:1)', '最小 1'], ['and(ja"倒れる".did times:14; ja"復活".did took:max:si"20 s")', '最長 20 s']]) {
  const copy = '#1 say ' + c + ' !see %100';
  const H = { G: () => '<g/>', ln: () => '', evf: () => '', tab: () => '', cert: () => '', ref: () => '', brk: () => '', reading: () => '' };
  const r = AILang.roundTrip(copy), svg = AILang.toSVG(AILang.layout(AILang.parse(copy)), H).svg;
  const ok = r.same && r.canonSame && svg.includes('>' + text + '<');
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + '最大・最小：' + c + (ok ? '' : '  → ' + r.back));
}
for (const c of ['(ac.rise.did took:avg:<=si"20 s")', '(th.voice of:avg:3)', '(ac.eye+rise.did th:@progress times:2.4)', '(ac.rise.did took:max:<=si"20 s")', '(ac.rise.did took:max:@progress)', '(th.halt+rise is:max:si"kg")', '(th.tune is:[max:5; 3])', '(th.voice of:max:3)', '(ac.eye.did th:max:3)', 'dur:max:si"20 s" and(ac.eye; ac.halt)']) {
  let refused = false;
  try { AILang.parse('#1 say ' + c + ' !see %100'); } catch { refused = true; }
  if (!refused) ng++;
  console.log((refused ? 'OK ' : 'NG ') + '最大・最小を断る：' + c);
}
// 割合 6/16（2026-12-26。設計書 17.9。公開 Issue #37）：往復・図の字・断る所（progress の Rust の試験と同じ写し）
for (const [c, text] of [['(th.eye n:6/16)', '6/16'], ['(pl.part is:6/16)', '6/16'], ['(ac.eye.did ag:ag.voice th:th.eye n:6/16)', '6/16'], ['(ja"犬" n:6/16)', '6/16'], ['not(th.eye n:0/16)', '0/16'], ['and(th.eye n:16/16; th.bad n:3)', '16/16'], ['(ac.eye.did th:@progress) is:{th.eye:6/16}', '16 のうち 6']]) {
  const copy = '#1 say ' + c + ' !see %100', r = AILang.roundTrip(copy);
  const ok = r.same && r.canonSame && r.back === copy && JSON.stringify(AILang.layout(AILang.parse(copy))).includes(text);
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + '割合：' + c + (ok ? '' : '  → ' + r.back));
}
for (const v of ['n:6/0', 'n:17/16', 'n:6/1.5', 'n:1.5/6', 'n:-1/16', 'n:~6/16', 'n:<=6/16', 'is:max:6/16', 'n:6/', 'n:6 /16', 'n:6/ 16', 'n:06/16', 'n:6/016', 'n:2026/12/13', 'n:1/1234567890123', 'as:6/16', 'times:6/16', 'dur:6/16', 'is:[6/16; 3]', 'is:(6/16 of:16)', 'is:(3 of:6/16)', 'on:(th.eye of:6/16)', 'is:3) is:{th.eye:[6/16; 3]}', 'is:3) is:{th.eye:<=6/16}']) {
  let refused = false;
  try { AILang.parse('#1 say (th.eye ' + v + (v.includes('{') ? '' : ')') + ' !see %100'); } catch { refused = true; }
  if (!refused) ng++;
  console.log((refused ? 'OK ' : 'NG ') + '割合を断る：' + v);
}
// 数の幅 3..12（2026-12-26。設計書 17.10。公開 Issue #38）：往復・図の字・断る所（progress の Rust の試験と同じ写し）
const RH = { G: () => '<g/>', ln: () => '', evf: () => '', tab: () => '', cert: () => '', ref: () => '', brk: () => '', reading: () => '' };
for (const [c, text] of [['(ja"得点" is:3..12)', '3〜12'], ['(th.bad n:3..12)', '3〜12'], ['(ac.eye.did th:th.eye n:0..9)', '0〜9'], ['(ac.eye+rise.did th:@progress times:2..4)', '2〜4'], ['(th.halt+rise is:-5..-2)', '−5〜−2'], ['(th.halt+rise is:-1.5..2.25)', '−1.5〜2.25'], ['(ja"犬" n:3..12)', '3〜12'], ['not(th.bad n:3..12)', '3〜12'], ['(th.rise+link on:^1) is:{th.bad:3..12}', '3〜12']]) {
  const copy = '#1 say ' + c + ' !see %100', r = AILang.roundTrip(copy), us = AILang.parse(copy);
  const ok = r.same && r.canonSame && r.back === copy && AILang.toSVG(AILang.layout(us), RH).svg.includes(text);
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + '数の幅：' + c + (ok ? '' : '  → ' + r.back));
}
for (const v of ['n:12..3', 'n:3..3', 'n:3...12', 'n:3..', 'n:..12', 'n:03..12', 'n:3..012', 'n:3..12..20', 'n:3..6/16', 'n:3/16..6', 'n:3 ..12', 'n:3〜12', 'n:3~12', 'n:-0..3', 'n:~3..12', 'n:<=3..12', 'n:max:3..12', 'n:3..~12', 'n:3..@Dots', 'n:1..1234567890123', 'as:3..12', 'on:3..12', 'is:[3..12; 5]', 'is:(3..12 of:th.bad)', 'is:3) is:{th.eye:[3..12; 5]}', 'is:3) is:{th.eye:<=3..12}']) {
  let refused = false;
  try { AILang.parse('#1 say (th.bad ' + v + (v.includes('{') ? '' : ')') + ' !see %100'); } catch { refused = true; }
  if (!refused) ng++;
  console.log((refused ? 'OK ' : 'NG ') + '数の幅を断る：' + v);
}
for (const c of ['#1 say (ac.eye.did times:-1..3) !see %100', '#1 say (ac.eye.did times:1.5..3) !see %100', '#1 req @Duet (ac.eye) ok:th.bad:3..12', '#1 req @Duet (ac.eye) ok:th.bad:<=3..12']) {
  let refused = false;
  try { AILang.parse(c); } catch { refused = true; }
  if (!refused) ng++;
  console.log((refused ? 'OK ' : 'NG ') + '数の幅を断る：' + c);
}
// 座標 pos"…"（2026-12-26。設計書 17.12。公開 Issue #39）：そろえ・往復・図の字・断る所（progress の Rust の試験と同じ形）
for (const [v, c] of [['34,-38', '34,-38'], ['30.13, -32.48', '30.13,-32.48'], ['1,2,3', '1,2,3'], ['0,0', '0,0'], ['x:30.2,z:-11.3', 'x:30.2,z:-11.3'], ['x30.2,z-11.3', 'x:30.2,z:-11.3'], ['z=-11.3, x=30.2', 'x:30.2,z:-11.3'], ['x:1,y:2,z:3', 'x:1,y:2,z:3']]) {
  for (const at of [(g) => '(ac.eye.did th:@progress at:' + g + ')', (g) => '(ac.rise.did ag:ag.voice to:' + g + ' from:pos"0,0")', (g) => '(th.list at:[' + g + '; pos"5,6"])', (g) => 'not(ac.eye.did at:' + g + ')', (g) => '(th.rise+link on:^1) is:{ja"位置":' + g + '}']) {
    const copy = (g) => '#1 say ' + at('pos"' + g + '"') + ' !see %100', us = AILang.parse(copy(v)), r = AILang.roundTrip(copy(c)), sc = AILang.layout(us);
    // 図の字：記号の横は書いたまま（長ければ頭だけ）、報告の値の行は読み
    const text = at('').includes('is:{') ? '座標(' + c.replaceAll(':', ' ').replaceAll(',', ', ') + ')' : c.slice(0, 7);
    const ok = r.same && r.canonSame && r.back === copy(c) && AILang.serialize(us) === copy(c) && AILang.toSVG(sc, RH).svg.includes(text);
    if (!ok) ng++;
    console.log((ok ? 'OK ' : 'NG ') + '座標：' + copy(v) + (ok ? '' : '  → ' + r.back));
  }
}
for (const v of ['', '34', '1,2,3,4', '34,', 'x:30.2,-11.3', 'x:1,x:2', 'w:1,x:2', 'X:1,Y:2', '034,1', '1.,2', '1.2.3,4', '-0,1', '+3,4', '1e3,2', '1234567890123,1', '34,-38 m', '(34,-38)', '34;-38', '34、-38', '34 -38', '34,-38..30,-32', '~34,-38', '入口,3', '--3,4', 'x,y']) {
  let refused = false;
  try { AILang.parse('#1 say (ac.eye.did at:pos"' + v + '") !see %100'); } catch { refused = true; }
  if (!refused) ng++;
  console.log((refused ? 'OK ' : 'NG ') + '座標を断る：' + v);
}
for (const c of [...['t', 'by', 'until', 'dur', 'n', 'times', 'took'].map((k) => '#1 say (ac.eye.did ag:ag.voice ' + k + ':pos"1,2") !see %100'), ...['pos"1,2', 'pos"1,2".did', 'pos"1,2"-able', '~pos"1,2"', 'pos'].map((g) => '#1 say (ac.eye.did at:' + g + ') !see %100'), '#1 req @Dots by:pos"1,2" and(ac.eye; ac.halt)', '#1 say all(x:pos"1,2"; x is:qu.fit) !see %100', '#1 say (th.rise+link on:^1) is:{pos"1,2":3} !see %100']) {
  let refused = false;
  try { AILang.parse(c); } catch { refused = true; }
  if (!refused) ng++;
  console.log((refused ? 'OK ' : 'NG ') + '座標を断る：' + c);
}
// 状態 st"…"（2026-12-26。公開 Issue #55）：そろえ・往復・図の字・断る所（progress の Rust の試験と同じ形）
for (const [v, c] of [['busy', 'busy'], [' BUSY ', 'busy'], ['expired', 'expired'], ['launch_required', 'launch_required'], ['protected-wait', 'protected-wait'], ['step2', 'step2'], ['constructor', 'constructor']]) {
  for (const at of [(g) => 'say (@KAGARI is:' + g + ') !see %100', (g) => 'say (ac.swap.did th:th.take to:st"expired" from:' + g + ') !see %100', (g) => 'say not(@KAGARI is:' + g + ') !see %100', (g) => 'say (ac.eye.did th:(@KAGARI is:' + g + ')) !see %100', (g) => 'say (ac.eye.did th:@KAGARI) is:{ja"状態":' + g + '} !test %100', (g) => 'ask (@KAGARI is:' + g + ')', (g) => 'req @Dots if(or(@KAGARI is:' + g + '; @KAGARI is:st"manual"); ac.halt)', (g) => 'say (@KAGARI is:' + g + ') !unk']) {
    const copy = (g) => '#1 ' + at('st"' + g + '"'), us = AILang.parse(copy(v)), r = AILang.roundTrip(copy(c));
    const text = at('').includes('is:{') ? (c === 'busy' ? '作業中（busy）' : c === 'expired' ? '期限切れ（expired）' : '状態 ' + c) : c.slice(0, 7);
    const ok = r.same && r.canonSame && r.back === copy(c) && AILang.serialize(us) === copy(c) && AILang.toSVG(AILang.layout(us), RH).svg.includes(text);
    if (!ok) ng++;
    console.log((ok ? 'OK ' : 'NG ') + '状態：' + copy(v) + (ok ? '' : '  → ' + r.back));
  }
}
for (const c of [...['st""', 'st" "', 'st"unknown"', 'st"UNKNOWN"', 'st"unk"', 'st"queued -> expired"', 'st"queued→expired"', 'st"screen unavailable"', 'st"作業中"', 'st"15"', 'st"1st"', 'st"_busy"', 'st"busy_"', 'st"a__b"', 'st"busy!"', 'st"' + 'a'.repeat(41) + '"', 'st"abcd1234efgh5678ijkl9012"', 'st"busy', 'st"busy".did', 'st"busy"-able', '~st"busy"', 'un-st"busy"', 'st', 'st"busy" of:@KAGARI', '[st"busy"; st"manual"]'].map((g) => '#1 say (@KAGARI is:' + g + ') !see %100'),
  ...['t', 'by', 'until', 'dur', 'n', 'times', 'took', 'at', 'ag', 'th', 'why', 'as', 'on', 'than'].map((k) => '#1 say (ac.eye.did ag:ag.voice ' + k + ':st"busy") !see %100'),
  '#1 say (st"busy" ag:@KAGARI) !see %100', '#1 say (th.list of:st"busy" is:qu.fit) !see %100', '#1 say (ac.eye.did th:@KAGARI) is:{ja"状態":[st"busy"; st"manual"]} !test %100', '#1 say (ac.eye.did th:@KAGARI) is:{st"busy":1} !test %100', '#1 req @Dots from:st"busy" and(ac.eye; ac.halt)', '#1 req @Dots (ac.eye th:@KAGARI) ok:has:st"busy"', '#1 say all(x:st"busy"; x is:qu.fit) !see %100']) {
  let refused = false;
  try { AILang.parse(c); } catch { refused = true; }
  if (!refused) ng++;
  console.log((refused ? 'OK ' : 'NG ') + '状態を断る：' + c);
}
// 操作 op"…"（2026-12-26。公開 Issue #57）：そろえ・往復・図の字・断る所（progress の Rust の試験と同じ形）
for (const [v, c] of [['observe', 'observe'], [' observe ', 'observe'], ['getState', 'getState'], ['browser.observe', 'browser.observe'], ['mcp__computer__observe', 'mcp__computer__observe'], ['tools/call', 'tools/call'], ['computer:observe', 'computer:observe'], ['ai-note', 'ai-note']]) {
  for (const at of [(g) => 'say (ja"実行".did ag:@KAGARI th:' + g + ') !see %100', (g) => 'say not(ja"実行".did th:' + g + ') !see %100', (g) => 'say (ac.eye.did th:[' + g + '; op"finish"]) !see %100', (g) => 'say (ac.eye.did th:@KAGARI with:' + g + ') !see %100', (g) => 'say (th.bad on:' + g + ' is:th"PermissionError") !see %100', (g) => 'say (th.list of:' + g + ' is:qu.fit) !see %100', (g) => 'say (' + g + ' is:qu.fit) !see %100', (g) => 'say (ac.eye.did th:@KAGARI) is:{ja"操作":' + g + '} !test %100', (g) => 'ask (ac.eye.did th:' + g + ')', (g) => 'req @Dots if(ac.halt th:' + g + '; ac.eye)']) {
    const copy = (g) => '#1 ' + at('op"' + g + '"'), us = AILang.parse(copy(v)), r = AILang.roundTrip(copy(c));
    const ok = r.same && r.canonSame && r.back === copy(c) && AILang.serialize(us) === copy(c) && AILang.toSVG(AILang.layout(us), RH).svg.includes(c.slice(0, 4));
    if (!ok) ng++;
    console.log((ok ? 'OK ' : 'NG ') + '操作：' + copy(v) + (ok ? '' : '  → ' + r.back));
  }
}
if (JSON.stringify(AILang.parse('#1 say (ac.halt.did th:th"deploy") !see %100')) === JSON.stringify(AILang.parse('#1 say (ac.halt.did th:op"deploy") !see %100'))) { ng++; console.log('NG 操作：物の名前と区別する'); } else console.log('OK 操作：物の名前と区別する');
for (const c of [...['op""', 'op" "', 'op"observe -> finish"', 'op"launch;observe"', 'op"launch,observe"', 'op"observe()"', 'op"observe(app=1)"', 'op"git push"', 'op"https://example.com/x"', 'op"C:/x"', 'op"/usr/bin/x"', 'op"./run"', 'op"操作"', 'op"123"', 'op"_x"', 'op"x_"', 'op"a..b"', 'op"a___b"', 'op"PermissionError"', 'op"IOException"', 'op"' + 'a'.repeat(61) + '"', 'op"abcd1234efgh5678ijkl9012"', 'op"observe', 'op"observe".did', 'op"observe"-able', '~op"observe"', 're-op"observe"', 'op'].map((g) => '#1 say (ac.eye.did th:' + g + ') !see %100'),
  ...['t', 'by', 'until', 'dur', 'n', 'times', 'took', 'at', 'ag'].map((k) => '#1 say (ac.eye.did th:@KAGARI ' + k + ':op"observe") !see %100'),
  '#1 say (ac.eye.did at:[op"observe"; op"finish"]) !see %100', '#1 say (op"observe" ag:@KAGARI) !see %100', '#1 say (op"observe") !see %100', '#1 req @Dots (op"deploy")', '#1 req @Dots and(op"launch"; op"deploy")']) {
  let refused = false;
  try { AILang.parse(c); } catch { refused = true; }
  if (!refused) ng++;
  console.log((refused ? 'OK ' : 'NG ') + '操作を断る：' + c);
}
// エラー err"…"（2026-12-26。公開 Issue #56）：そろえ・往復・図の字・断る所（progress の Rust の試験と同じ形）
for (const [v, c] of [['PermissionError', 'PermissionError'], [' Bad  Gateway ', 'Bad Gateway'], ['HTTP 502', 'HTTP 502'], ['HTTP 502: Bad Gateway', 'HTTP 502: Bad Gateway'], ['ENOENT', 'ENOENT'], ['Enoent', 'Enoent'], ['exit 1', 'exit 1'], ['I/O error', 'I/O error'], ['Syntax Error', 'Syntax Error'], ['System.IO.IOException', 'System.IO.IOException'], ['a'.repeat(60), 'a'.repeat(60)]]) {
  for (const at of [(g) => 'say (' + g + ' on:th"observe") !test %100', (g) => 'say (' + g + ') !see %100', (g) => 'say not(' + g + ' on:th"deploy") !see %100', (g) => 'say (ac.halt.did th:th"deploy" why:(' + g + ' on:th"observe")) !see %100', (g) => 'say (ac.eye.did th:@KAGARI) is:{ja"エラー":' + g + '} !test %100', (g) => 'ask (' + g + ' on:th"observe")', (g) => 'req @Dots if(' + g + ' on:th"observe"; ac.halt)', (g) => 'say (' + g + ' on:th"observe") !unk']) {
    const copy = (g) => '#1 ' + at('err"' + g + '"'), us = AILang.parse(copy(v)), r = AILang.roundTrip(copy(c));
    const svg = AILang.toSVG(AILang.layout(us), RH).svg;
    const ok = r.same && r.canonSame && r.back === copy(c) && AILang.serialize(us) === copy(c) && svg.includes(c.slice(0, 7)) && !svg.includes('エラー：エラー');
    if (!ok) ng++;
    console.log((ok ? 'OK ' : 'NG ') + 'エラー：' + copy(v) + (ok ? '' : '  → ' + r.back));
  }
}
for (const c of [...['err""', 'err" "', 'err"502"', 'err"権限がない"', 'err"observe PermissionError"', 'err"open System.IO.IOException"', 'err"https://example.com/x"', 'err"C:/Users/x"', 'err"open /etc/passwd"', 'err"' + 'a'.repeat(61) + '"', 'err"abcd1234efgh5678ijkl9012"', 'err"HTTP 502', 'err"HTTP 502".did', 'err"HTTP 502"-able', '~err"HTTP 502"', 'un-err"HTTP 502"', 'err'].map((g) => '#1 say (' + g + ' on:th"deploy") !see %100'),
  ...['t', 'by', 'until', 'dur', 'n', 'times', 'took', 'at'].map((k) => '#1 say (ac.eye.did ag:ag.voice ' + k + ':err"HTTP 502") !see %100')]) {
  let refused = false;
  try { AILang.parse(c); } catch { refused = true; }
  if (!refused) ng++;
  console.log((refused ? 'OK ' : 'NG ') + 'エラーを断る：' + c);
}
// 依頼の番号 th.take"t-…"（2026-12-26。設計書 17.18。公開 Issue #60・#90）：往復・新しく書くときの検査・取り違えの案内（progress の Rust の試験と同じ形）
{
  const say = (g) => '#1 say (ac.eye.did th:' + g + ') !see %100', put = (ok, name) => { if (!ok) ng++; console.log((ok ? 'OK ' : 'NG ') + '依頼の番号：' + name); };
  const msg = (f) => { try { f(); return null; } catch (e) { return e.message; } };
  for (const v of ['t-261217-011', 't-261226-001', 't-261209-1234']) for (const w of ['th.take', 'th.voice+take']) {
    const c = say(w + '"' + v + '"'), r = AILang.roundTrip(c);
    put(r.same && r.canonSame && r.back === c && AILang.taskIdProblem(AILang.parse(c)) === null, c);
  }
  for (const v of ['t-', 't-183', 't-183/3', 't-183/3.1', 't-26120-001', 't-261209-01', 't-261399-001', 't-260132-001', 't-261200-001', 't-261217-011/3', 't-261217-011b', 't-261217-011 ', 't-あ']) {
    const c = say('th.take"' + v + '"'), p = AILang.taskIdProblem(AILang.parse(c));
    put(!!p && p.includes(/^t-183\//.test(v) ? '^' + v + ' と書く' : 't-年月日6けた'), '新しく書くときだけ断る ' + c);
  }
  for (const g of ['th.take"#60"', 'th.take"T-261217-011"', 'th.swap+take"t-1"', 'th"t-183"', 'th.take', '^t-183/3']) put(AILang.taskIdProblem(AILang.parse(say(g))) === null, '今までどおり ' + g);
  for (const c of ['#1 say and(ac.fit; not(ac.eye th:th.take"t-1")) !see %100', '#1 say (ac.eye th:[th.list; th.take"t-1"]) !see %100', '#1 say (ac.eye.did) is:{th.list:th.take"t-1"} !see %100']) put(!!AILang.taskIdProblem(AILang.parse(c)), '中も見る ' + c);
  put((msg(() => AILang.parse(say('^t-261217-011'))) || '').includes('th.take"t-261217-011"'), '^t-261217-011 に正しい書き方を案内する');
}
// ID id"…"（2026-12-26。公開 Issue #63）：そろえ・往復・図の字・断る所（progress の Rust の試験と同じ形）
for (const [v, c] of [['m-0042', 'm-0042'], [' m-0042 ', 'm-0042'], ['0042', '0042'], ['M0042', 'M0042'], ['0251baa', '0251baa'], ['chromarch-20261226-003', 'chromarch-20261226-003'], ['run-2026-12-26-a1', 'run-2026-12-26-a1']]) {
  for (const at of [(g) => 'say (ac.eye.did th:(' + g + ' of:ja"試合")) !see %100', (g) => 'say (ac.eye.did th:' + g + ') !see %100', (g) => 'say not(ac.eye.did th:' + g + ') !see %100', (g) => 'say (ac.eye.did th:[' + g + '; id"m-0043"]) !see %100', (g) => 'say (ja"番号" of:ja"試合" is:' + g + ') !see %100', (g) => 'say (' + g + ' is:qu.fit) !see %100', (g) => 'say (ac.eye.did th:ja"試合") is:{ja"番号":' + g + '} !test %100', (g) => 'ask (ac.eye.did th:' + g + ')', (g) => 'req @Dots (ac.eye th:(' + g + ' of:ja"試合"))']) {
    const copy = (g) => '#1 ' + at('id"' + g + '"'), us = AILang.parse(copy(v)), r = AILang.roundTrip(copy(c));
    const ok = r.same && r.canonSame && r.back === copy(c) && AILang.serialize(us) === copy(c) && AILang.toSVG(AILang.layout(us), RH).svg.includes(c.slice(0, 7));
    if (!ok) ng++;
    console.log((ok ? 'OK ' : 'NG ') + 'ID：' + copy(v) + (ok ? '' : '  → ' + r.back));
  }
}
for (const c of [...['id""', 'id" "', 'id"m-1 m-2"', 'id"m-1,m-2"', 'id"m-1->m-2"', 'id"試合:m-1"', 'id"#23"', 'id"a/b"', 'id"a.txt"', 'id"user@example.com"', 'id"-a"', 'id"a--b"', 'id"2026-12-26"', 'id"090-1234-5678"', 'id"09012345678"', 'id"t-261217-011"', 'id"sk-abcdefghij1234567890XYZ"', 'id"sk-proj-abcdefgh-1234"', 'id"AKIAABCDEFGH1234"', 'id"bb5d4d6fff5f6e85429642e244ecd80d"', 'id"3f2b8c1e-9a4d-4c7b-8e21-5d6f7a8b9c0d"', 'id"' + 'a'.repeat(61) + '"', 'id"m-0042', 'id"m-0042".did', 'id"m-0042"-able', '~id"m-0042"', 're-id"m-0042"', 'id', 'th"chromarch-20261226-003"'].map((g) => '#1 say (ac.eye.did th:' + g + ') !see %100'),
  ...['t', 'by', 'until', 'dur', 'n', 'times', 'took', 'at', 'ag'].map((k) => '#1 say (ac.eye.did th:@KAGARI ' + k + ':id"m-0042") !see %100'), '#1 say (ac.eye.did at:[id"m-1"; id"m-2"]) !see %100']) {
  let refused = false;
  try { AILang.parse(c); } catch { refused = true; }
  if (!refused) ng++;
  console.log((refused ? 'OK ' : 'NG ') + 'ID を断る：' + c);
}
// ならびの中の座標（2026-12-26。公開 Issue #39）：切らずに全部出し、ならびと枠の幅をいちばん長い座標に合わせる。見せない4つ目・座標でない値では広げない（progress の Rust の試験と同じ数）
{
  const LONG = 'x:1234.56,y:-1234.56,z:1234.56', scene = (xs) => AILang.layout(AILang.parse('#1 say (th.list at:[' + xs + ']) !see %100'));
  const base = scene('th.list; th.tune')[0].frame.w;
  for (const [xs, wide, shown] of [['pos"1,2,3"; pos"x:30.2,z:-11.3"', 0, ['1,2,3', 'x:30.2,z:-11.3']], ['pos"5,6"; pos"' + LONG + '"', 48 + 8 * 30 - 170, ['5,6', LONG]], ['th.list; th.tune; th.eye; pos"' + LONG + '"', 0, []], ['pl"' + LONG + '"; th.tune', 0, ['x:1234.5…']]]) {
    const sc = scene(xs), svg = AILang.toSVG(sc, RH).svg, ok = sc[0].frame.w - base === wide && shown.every((x) => svg.includes('>' + x + '</text>'));
    if (!ok) ng++;
    console.log((ok ? 'OK ' : 'NG ') + 'ならびの中の座標：' + xs + (ok ? '' : ' → 幅 ' + (sc[0].frame.w - base)));
  }
}
// 登録されていない相手 ag"…"（2026-12-26。公開 Issue #61）：そろえ・往復・図の字・断る所（progress の Rust の試験と同じ形）
for (const [v, c] of [['GrokBot', 'GrokBot'], [' GrokBot ', 'GrokBot'], ['Grok Bot', 'Grok Bot'], ['renovate[bot]', 'renovate[bot]'], ['お客さま', 'お客さま'], ['県教委', '県教委'], ['Codex 2号', 'Codex 2号'], ['GPT-5', 'GPT-5'], ['ジョン・スミス', 'ジョン・スミス']]) {
  for (const at of [(g) => 'say (ac.eye.did ag:' + g + ' th:th"x") !see %100', (g) => 'say (ac.link.did ag:ag.voice th:th"x" to:' + g + ') !see %100', (g) => 'say (ac.eye.did ag:[' + g + '; @Codex]) !see %100', (g) => 'say (' + g + ' is:qu.fit) !see %100', (g) => 'say (ac.eye.did th:(th.list of:' + g + ')) !see %60', (g) => 'say (ac.eye.did th:@progress) is:{ja"担当":' + g + '} !test %100', (g) => 'req @Dots if(not(ac.eye.did ag:' + g + '); ac.halt)', (g) => 'ask (ac.eye.did ag:' + g + ')']) {
    const copy = (g) => '#1 ' + at('ag"' + g + '"'), us = AILang.parse(copy(v)), r = AILang.roundTrip(copy(c));
    const ok = r.same && r.canonSame && r.back === copy(c) && AILang.serialize(us) === copy(c) && AILang.toSVG(AILang.layout(us), RH).svg.includes(c.slice(0, 4));
    if (!ok) ng++;
    console.log((ok ? 'OK ' : 'NG ') + '相手：' + copy(v) + (ok ? '' : '  → ' + r.back));
  }
}
for (const [c, ja] of [['#1 say (ac.eye.did th:@progress) is:{ja"担当":ag"GrokBot"} !test %100', '担当：相手 GrokBot'], ['#1 say (ac.eye.did th:@progress) is:{ja"場所":pl"静岡市"} !test %100', '場所：静岡市']]) {
  const ok = AILang.layout(AILang.parse(c))[0].goal.rows[0].ja === ja;
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + '相手の読み：' + c);
}
{ const c = '#1 say (ac.eye.did th:th.list) !hear(ag"GrokBot") %60', r = AILang.roundTrip(c), ok = r.same && r.back === c; if (!ok) ng++; console.log((ok ? 'OK ' : 'NG ') + '相手から聞いた：' + c); }
for (const c of [...['ag""', 'ag" "', 'ag"@GrokBot"', 'ag"a@example.com"', 'ag"A;B"', 'ag"A、B"', 'ag"A,B"', 'ag"A -> B"', 'ag"https://example.com/x"', 'ag"a/b"', 'ag"123"', 'ag"…"', 'ag"来ました。"', 'ag"' + 'x'.repeat(41) + '"', 'ag"codex"', 'ag"Ｃｏｄｅｘ"', 'ag"オーナー"', 'ag"KAGARI"', 'ag"GrokBot', 'ag"GrokBot".did', 'ag"GrokBot"-er', 'ag.voice"GrokBot"', '~ag"GrokBot"'].map((g) => '#1 say (ac.eye.did ag:' + g + ') !see %100'),
  ...['at', 't', 'by', 'until', 'dur', 'n', 'times', 'took', 'why'].flatMap((k) => ['ag"GrokBot"', '[ag"A"; ag"B"]'].map((g) => '#1 say (ac.eye.did ' + k + ':' + g + ') !see %100')),
  '#1 req ag"GrokBot" (ac.eye th:th.list)', '#1 say ag"GrokBot" (ac.eye.did th:th.list) !see %100', '#1 say (ac.eye.did ag:ag.voice) !rule(ag"GrokBot") %100', '#1 say and(ac.eye.did !rule(ag"GrokBot") %100; ac.halt.did !see %100)']) {
  let refused = false;
  try { AILang.parse(c); } catch { refused = true; }
  if (!refused) ng++;
  console.log((refused ? 'OK ' : 'NG ') + '相手を断る：' + c);
}
// 断りに書き方の候補が出る（公開 Issue #66。設計書 17.24）：文は progress の変換器と同じ
for (const [c, key] of [
  ['#1 req @Muse (ac.eye foo:th.link)', '「foo:」という格はない。書き方の候補：for:（〜のために）。使える格は ag・th・'],
  ['#1 req @Muse (ac.eye deadline:tm"2026-12-27")', '書き方の候補：by:（〜までに）。'],
  ['#1 req @Muse (ac.eye th:th.link xyzzy:th.part)', '書き方の候補：on:'],
  ['#1 req @Muse (ac.eye th.link)', '書き方の候補：th:th.link（〜を）・on:th.link'],
  ['#1 req @Muse (ac.eye th：th.link)', '半角の : で書く（th:）'],
  ['#1 req @Dots (ac.eye prio:high of:@progress)', 'かかる語のすぐ後'],
  ['#1 req @Muse (ac.eye n:16/6)', '書き方の候補：6/16'],
  ['#1 req @Muse (ac.eye n:2026/12/3)', '/ を1つだけ書く'],
  ['#1 req @Muse (ac.eye) th:th.link', 'th: は、中身のかっこの中に書く'],
  ['#1 req @Muse and(ac.eye; ac.halt) by:tm"2026-12-27"', '式の前に書く'],
  ['#1 say (ac.eye.did) !see %100 is:{ja"得点":1200}', 'is:{…} は、中身のかっこのすぐ後ろ'],
  ['#1 req @Muse (ac.eye) (ac.halt)', 'and(…; …) で書く'],
  ['#1 req @Muse (ac.eye))', '「)」が多い'],
  ['#1 say (ac.eye.did) %100 !see', '確かさの前に書く'],
  ['#1 say (ac.eye.did) !see %100 です', '中身の後ろに書けるのは'],
  ['#1 req @Muse (ac.eye) / #2 req @Muse (ac.halt)', '行を変えて'],
]) {
  let e = ''; try { AILang.parse(c); } catch (x) { e = String(x.message || x); }
  const ok = e.includes(key);
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + '断りの候補：' + c + (ok ? '' : '  → ' + (e || '断らなかった')));
}
// 引用の中の " は "" と重ねる（公開 Issue #27）：往復・図の字・断る所（progress の Rust の試験と同じ写し）
for (const [c, want] of [['(th.voice is:txt"彼は""OK""と言った")', '彼は"OK"と言った'], ['(ac.eye.did th:th"""OK"" ボタン")', '"OK" ボタン'], ['(ac.eye.did th:th"echo ""a b""")', 'echo "a b"'], ['(ac.eye.did at:pl"a/""b""/c")', 'a/"b"/c'], ['(ac.eye.did th:th.swap+take"""x"" #23")', '"x" #23'], ['(ac.eye.did th:th"x" at:pl"D:\\dir\\")', 'D:\\dir\\']]) {
  const copy = '#1 say ' + c + ' !see %100', r = AILang.roundTrip(copy);
  const ok = r.same && r.canonSame && r.back === copy && JSON.stringify(AILang.layout(AILang.parse(copy))).includes(JSON.stringify(want).slice(1, -1));
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + '引用の中の "：' + c + (ok ? '' : '  → ' + r.back));
}
for (const c of ['th:th""', 'th:th"""', 'th:txt"a""', 'th:ja"""犬"""', 'th:txt"彼は"OK"と"']) {
  let refused = false;
  try { AILang.parse('#1 say (ac.eye.did ' + c + ') !see %100'); } catch { refused = true; }
  if (!refused) ng++;
  console.log((refused ? 'OK ' : 'NG ') + '引用の中の " を断る：' + c);
}
// re: は最後に書いても、並べ直すと中身の前に来る
{
  const out = AILang.serialize(AILang.parse('#2 ans (qu.fit) !see %100 re:^1'));
  const ok = out === '#2 ans re:^1 (qu.fit) !see %100';
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + 're: を前へ並べ直す → ' + out);
}
// 答え yes・no・unk（2026-12-13）：返事の札に付いて往復し、札の右に印を描く
for (const [c, mark] of [['#2 ans re:^1 yes !test %100', '<circle'], ['#2 ans re:^1 no !see %90', '<path'], ['#2 ans re:^1.2 unk !doc %50', '>?<']]) {
  const r = AILang.roundTrip(c);
  const H = { G: () => '<g/>', ln: () => '', evf: () => '', tab: () => '', cert: () => '', ref: (x, y, t) => `<ref ${t}>`, reading: () => '' };
  const svg = AILang.toSVG(AILang.layout(AILang.parse(c)), H).svg;
  const ok = r.same && r.canonSame && svg.includes('class="ans"') && svg.includes(mark);
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + '答え：' + c + (ok ? '' : '  → ' + r.back));
}
{
  let refused = false;
  try { AILang.parse('#2 ans re:^1 yes (qu.fit) !see %100'); } catch { refused = true; }
  if (!refused) ng++;
  console.log((refused ? 'OK ' : 'NG ') + '答えと中身は一緒に書かない');
}

// 図に値の記号が描かれる（引用の札・数の下線・返事の青丸）
{
  const H = { G: () => '<g/>', ln: () => '', evf: () => '', tab: () => '', cert: () => '', ref: (x, y, t) => `<ref ${t}>`, reading: () => '' };
  const svg = AILang.toSVG(AILang.layout(AILang.parse('#2 ans re:^1 (ja"ありがとう" as:si"2.5 kg") !see %100')), H).svg;
  const ok = svg.includes('class="qt"') && svg.includes('class="nm') && svg.includes('<ref 1>');
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + '値の記号を描く');
}

// 9.13（論理語・節の値・接辞・変数・def）：progress の変換器（core の試験）と同じ写しが往復する
for (const c of [
  '#1 req @Dots by:tm"2026-11-14T23:59" and(ac.eye th:(th.link of:pl"https://example.com/mcp"); ac.eye th:(ac.link ag:@Codex to:@EDA from:pl.box))',
  '#2 req @Dots if(or(not(ac.fit th:^1.1); not(ac.fit th:^1.2)); then(ac.halt; ac.voice th:(ac.bad th:^1 why:(not(ac.take))) to:@Owner))',
  '#3 req @Dots not(or(ac.swap th:(th.tune of:th.box); ac.loop+box th:(th.box of:@Owner)))',
  '#1 req @Dots (re-ac.link th:pl.box)',
  '#1 req @Dots (un-ac.link th:pl.box)',
  '#1 say (ac.eye-er as:@Dots) !rule(Owner) %100',
  '#1 say all(x:th.copy; ac.fit th:x) !test %80',
  '#1 say some(y:th.box; not(ac.fit th:y)) !test %60',
  '#1 say (ac.halt+fit th:^1 why:(ac.fit th:^1.1)) !see %100',
  // 例の組は辞書にない組にする（ac.many+voice・th.loop+voice は 2026-12-19 に辞書に入った＝def では断られる。2026-12-22 に直した）
  '#1 def ac.voice+many ja"聞き回る" en"ask around" : (ac.voice th:qu.fit)',
  '#1 def th.loop+many ja"いきさつ" en"background" : and(th.voice; ac.link th:th.voice)',
]) {
  let r;
  try { r = AILang.roundTrip(c); } catch (e) { r = { same: false, canonSame: false, back: 'エラー：' + e.message }; }
  const ok = r.same && r.canonSame;
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + '9.13：' + c + (ok ? '' : '\n  戻り ' + r.back));
}
// 範囲の図：箱が描かれ、図の高さは中身で変わる
{
  const H = { G: (k) => `<g ${k}/>`, ln: (t) => `<ln ${t}/>`, brk: (x, a, b, k) => `<brk ${k}/>`, evf: () => '', tab: () => '', cert: () => '', ref: (x, y, t) => `<ref ${t}>`, reading: () => '' };
  const v = AILang.toSVG(AILang.layout(AILang.parse('#2 req @Dots if(or(not(ac.fit th:^1.1); not(ac.fit th:^1.2)); then(ac.halt; ac.voice th:(ac.bad th:^1 why:(not(ac.take))) to:@Owner))')), H);
  const ok = v.svg.includes('<g if/>') && v.svg.includes('<brk or/>') && v.svg.includes('class="frn"') && v.svg.includes('class="fr2"') && v.svg.includes('<ln then/>') && v.height > 290;
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + '範囲の図を描く（ひし形・括弧・赤い枠・値の枠・太い矢印）' + (ok ? '' : ' 高さ ' + v.height));
  const plain = AILang.toSVG(AILang.layout(AILang.parse('#1 say (ac.eye ag:ag.voice) !see %100')), H);
  const ok2 = plain.width === 690 && plain.height === 290;
  if (!ok2) ng++;
  console.log((ok2 ? 'OK ' : 'NG ') + '範囲のない図は今までの大きさ（690×290）');
}
// 9.13 で断るもの
for (const bad of ['#1 say not(not(not(not(not(ac.fit))))) !test %50', '#1 say (ac.fit th:x) !test %50', '#1 say all(x:th.copy; some(x:th.box; ac.fit th:x)) !test %50',
  '#1 say all(xy:th.copy; ac.fit th:xy) !test %50', '#1 req @Dots (re-th.box)', '#1 say (ac.link-able-er as:th.box) !doc %50', '#1 say not(ac.fit; ac.bad) !test %50',
  '#1 say and(ac.fit) !test %50', '#1 say if(ac.fit) !test %50', '#1 def ac.many+voice ja"質問する" en"ask a question" : (ac.voice th:qu.fit) !see %100',
  '#1 req @Dots by:tm"2026-12-12" (ac.fit)', '#1 def ac.eye ja"見る" en"look" : (ac.eye)']) {
  let threw = false;
  try { AILang.parse(bad); } catch { threw = true; }
  if (!threw) ng++;
  console.log((threw ? 'OK ' : 'NG ') + '断る：' + bad);
}

// 読めない写しは断る
for (const bad of ['#1 say (ag.voice as:ag.life)', '#1 req (ac.loop)', '#1 say (ag.loop+loop as:ag) !see %1', '#1 say (zz.eye as:ag) !see %1',
  '#1 feel (ja"")', '#1 feel (ja"あり がとう")', '#1 feel (ja"ありがとう)', '#1 feel (ja"sk-abcdefghij1234567890XYZ")',
  '#1 say (th n:017) !see %100', '#1 say (th n:2.) !see %100', '#1 say (th n:1234567890123) !see %100',
  '#2 will', '#2 ans (qu.fit) !see %100', '#1 say !see %100', '#1 def (ag.eye)', '#1 say (th as:th n:1 as:th) !see %100',
  '#1 say (th as:math"' + 'x'.repeat(121) + '") !see %100', '#1 say (th) !see %101']) {
  let threw = false;
  try { AILang.parse(bad); } catch { threw = true; }
  if (!threw) ng++;
  console.log((threw ? 'OK ' : 'NG ') + '断る：' + bad);
}

// N7 その1（2026-12-14。設計書 13.）：is:（A は B です）・txt"…"（訳していない文）・種類つきの値。progress の変換器と同じ形に往復する
for (const c of ['#1 say (th.copy+swap of:@progress is:th"0251baa") !see %100', '#1 req @Dots if(not(th.link is:qu.fit); ac.halt th:(th.link is:qu.bad))',
  '#1 say (ac.eye.did ag:ag.voice th:txt"直す前の記述が入っている") !see %100', '#1 say (th.list of:txt"訳せない題") !see %100',
  '#1 req @Owner (ac.link+fit th:(th.swap+take"#23" of:@KAGARI))', '#1 say (ac.rise.did th:th.copy+swap"0251baa" at:pl.list+copy"progress") !see %100']) {
  const r = AILang.roundTrip(c);
  const ok = r.same && r.canonSame;
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + 'N7：' + c + (ok ? '' : '  → ' + r.back));
}
{
  // 図：is: は is の線・txt はかぎかっこの枠・種類つきの値は語の記号の下に語の読み
  const H = { G: (k, m, x, y, o) => `<G ${k} ${m} ${o.sub || ''} [${o.g}]>`, ln: (c) => `<ln ${c}>`, evf: () => '', tab: () => '', cert: () => '', ref: () => '', reading: () => 'よみ' };
  const svg = (c) => AILang.toSVG(AILang.layout(AILang.parse(c)), H).svg;
  const a = svg('#1 say (th.copy+swap of:@progress is:th"0251baa") !see %100');
  const b = svg('#1 say (ac.eye.did ag:ag.voice th:txt"直す前の記述が入っている") !see %100');
  const c = svg('#1 req @Owner (ac.link+fit th:th.swap+take"#23")');
  const ok = a.includes('<ln is>') && b.includes('class="qt tx"') && b.includes('（訳していない）') && c.includes('<G th swap take [PR]>') && c.includes('#23');
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + 'N7：図（is の線・txt の枠・種類つきの値の読み）');
}
for (const bad of ['#1 say (ac.eye is:th.link) !see %100', '#1 say (ac.eye th:txt"") !see %100', '#1 say (ac.eye th:txt"sk-abcdefghij1234567890XYZ") !see %100',
  '#1 say (ac.eye th:ac.eye"x") !see %100', '#1 say (ac.eye th:th.swap+take.did"#23") !see %100', '#1 say (ac.eye th:th.swap+take"#23".did) !see %100',
  '#1 say (ac.eye th:th.swap+take"") !see %100', '#1 say (ac.eye th:th.bad+eye"x") !see %100']) {
  let threw = false;
  try { AILang.parse(bad); } catch { threw = true; }
  if (!threw) ng++;
  console.log((threw ? 'OK ' : 'NG ') + '断る：' + bad);
}

// N7 その1 の B（2026-12-14。設計書 13.）：ならび [a; b]・〜するか ?( … )／?or( … )・名札 def $pr : 語。progress の変換器と同じ形に往復する
for (const c of ['#1 say (ac.eye.did ag:ag.voice th:[@KAGARI; @progress; th.swap+take"#18"]) !test %100', '#1 say (th.copy+swap of:[@KAGARI; @progress] is:qu.fit) !see %100',
  '#1 say (ac.eye.did th:[@KAGARI; @progress; @EDA; @Owner; th.list]) !see %100',
  '#1 req @Owner (ac.halt+swap th:?(ac.link+fit th:(th.swap+take"#23" of:@KAGARI)))', '#1 req @Owner (ac.halt+swap th:?or(ac.rise; ac.halt+take))', '#1 req @Owner (ac.halt+swap th:?(and(ac.rise; ac.eye)))',
  '#1 def $pr : th.swap+take"#23" of:@KAGARI\n#2 req @Owner (ac.halt+swap th:?(ac.link+fit th:$pr))\n#3 say (ac.eye.did ag:ag.voice th:[$pr; @progress]) !test %100']) {
  const r = AILang.roundTrip(c);
  const ok = r.same && r.canonSame;
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + 'N7 B：' + c.replace(/\n/g, ' ⏎ ') + (ok ? '' : '  → ' + r.back));
}
{
  // 図：ならびは角かっこと「ほか n」・〜するか はひし形と「?」・名札は点線の名前の枠に $pr、定義は is の線
  const H = { G: (k, m, x, y, o) => `<G ${k} ${m} ${o.sub || ''} [${o.g}]${o.nt ? ' nt=' + o.nt : ''}>`, ln: (c) => `<ln ${c}>`, evf: () => '', tab: () => '', cert: () => '', ref: () => '', reading: () => 'よみ' };
  const svg = (c) => AILang.toSVG(AILang.layout(AILang.parse(c)), H).svg;
  const a = svg('#1 say (ac.eye.did th:[@KAGARI; @progress; @EDA; @Owner; th.swap+take"#18"]) !see %100');
  const b = svg('#1 req @Owner (ac.halt+swap th:?or(ac.rise; ac.halt+take))');
  const c = svg('#1 def $pr : th.swap+take"#23" of:@KAGARI\n#2 req @Owner (ac.eye th:$pr)');
  const ok = a.includes('class="lst"') && a.includes('ほか 2') && b.includes('<G if none') && b.includes('>?</text>') && (b.match(/V\d+H\d+"/g) || []).length >= 2
    && c.includes('<ln is>') && (c.match(/nt=\$pr/g) || []).length === 2;
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + 'N7 B：図（ならびの角かっこ・ほか n・ひし形の ?・名札の枠）');
}
{
  // 件数の図（2026-12-17。設計書 15.9 の案A）：ただの数の n: は線にせず、述語の記号の下に添える。単位つきの値の n: は線のまま。どれも写しへ戻る
  const H = { G: (k, m) => `<G ${k} ${m}>`, ln: (c) => `<ln ${c}>`, evf: () => '', tab: () => '', cert: () => '', ref: () => '', reading: () => 'よみ' };
  const cs = ['#1 say (th.eye n:~178 is:qu.fit) !test %100', '#1 say (ac.eye.did th:th.swap+take n:3) !see %100', '#1 say and(ac.halt+fit.did; th.eye n:178 is:qu.fit) !test %100', '#1 say (th.eye n:-3) !see %100', '#1 say (th.eye n:si"3 kg") !see %100'];
  const r = cs.map((c) => AILang.roundTrip(c));
  const svg = (c) => AILang.toSVG(AILang.layout(AILang.parse(c)), H).svg;
  const a = svg(cs[0]), e = svg(cs[4]);
  const ok = r.every((x) => x.same) && !a.includes('<ln n>') && a.includes('class="cnt"') && a.includes('≈178') && a.includes('<ln is>')
    && r[2].scenes[0].glyphs.some((g) => g.count && g.count.num === '178') && e.includes('<ln n>') && !e.includes('class="cnt"');
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + '件数の図：ただの数は記号に添え、単位つきは線のまま（往復も同じ）');
}

// N4 の1本目（2026-12-17。設計書 15.1・15.2・15.4）：ほかの囲み・ほかのスレッドの参照と、見出し。progress の変換器（core）と同じ形
{
  const refs = ['#1 ans re:^h-261212-0810/3 yes !hear(@Owner) %100', '#1 will re:^t-12/3', '#2 say (ac.halt+fit th:^h-261212-0810b/1.2) !see %100', '#2 say (ac.eye th:^t-7/1) !see %100'];
  const head = '##h-261217-1140 from:@Claude on:@KAGARI\n#1 say (ac.link+fit.did ag:ag.voice th:th.swap+take"#68") !see %100';
  const rs = [...refs, head].map((c) => AILang.roundTrip(c));
  const H = { G: (k, m) => `<G ${k} ${m}>`, ln: (c) => `<ln ${c}>`, evf: () => '', tab: () => '', cert: () => '', ref: (x, y, t) => `<ref ${t}>`, reading: (g) => g.name || 'よみ' };
  const v = AILang.toSVG(AILang.layout(AILang.parse(head)), H);
  const plain = AILang.toSVG(AILang.layout(AILang.parse(refs[0])), H);
  const noId = AILang.parse('## from:@Duet\n#1 will re:^1');
  const ok = rs.every((x) => x.same && x.canonSame) && v.svg.includes('12/17 11:40') && v.svg.includes('<ln on>') && v.svg.includes('KAGARI') && v.height === AILang.sceneSize(AILang.layout(AILang.parse(head))) [1] + 48
    && plain.svg.includes('<ref h-261212-0810/3>') && AILang.serialize(noId) === '## from:@Duet\n#1 will re:^1';
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + 'N4：^h-…/n・^t-…/n と見出しの往復・見出しの紙と札' + (ok ? '' : '\n  ' + rs.map((x) => x.back).join(' / ')));
}

// N4 回B（2026-12-18。設計書 15.3・15.4）：問いの穴 ?ag・?pl.part・n:?・why:?。progress の変換器（core）と同じ形に往復し、図は案A
{
  const cs = ['#1 ask @Owner (ac.rise ag:?ag th:@progress)', '#3 req @Owner (ac.halt+swap th:?(ac.rise th:@progress from:?pl.part))', '#1 ask (ac.eye.did ag:@Claude th:th.voice+take n:?)',
    '#1 ask (ac.halt.did ag:@Claude th:@progress why:?)', '#1 ask (ac.rise ag:@Claude th:@progress t:?tm)', '#1 ask (ac.voice ag:@Claude to:?tm.voice)', '#1 ask (ac.rise ag:?ag th:?th)'];
  const rs = cs.map((c) => AILang.roundTrip(c));
  const H = { G: (k, m, x, y, o) => `<G ${k} ${m} [${o.g}]>`, ln: (c) => `<ln ${c}>`, evf: () => '', tab: () => '', cert: () => '', ref: () => '', reading: () => 'よみ' };
  const svg = (c) => AILang.toSVG(AILang.layout(AILang.parse(c)), H).svg;
  const a = svg(cs[0]), b = svg(cs[1]), n = svg(cs[2]), y = svg(cs[3]);
  const ok = rs.every((x) => x.same && x.canonSame) && a.includes('<G ag none [だれ]>') && a.includes('class="hl"') && b.includes('<G pl part [どの枝]>') && b.includes('<circle')
    && n.includes('いくつ（問いの穴）') && !n.includes('<ln n>') && y.includes('<ln why>') && y.includes('class="hl"')
    && AILang.serialize(AILang.parse('#1 ask (ac.rise ag:?ag  th:?pl.part)')) === '#1 ask (ac.rise ag:?ag th:?pl.part)';
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + 'N4 回B：問いの穴の往復と図（外の形の中に ?・どの〜は右上の丸・何件は数の所）' + (ok ? '' : '\n  ' + rs.map((x) => x.back).join(' / ')));
  let okAns = false;
  try { AILang.parse('#1 ask @Owner (ac.rise ag:?ag th:@progress)\n#2 ans re:^1 yes !see %100'); } catch (e) { okAns = /yes・no で答えない/.test(e.message); }
  okAns = okAns && !!AILang.parse('#1 ask @Owner (ac.rise ag:?ag th:@progress)\n#2 ans re:^1 unk !see %50') && !!AILang.parse('#1 ask @Owner (ac.rise ag:@Owner th:@progress)\n#2 ans re:^1 yes !see %100');
  if (!okAns) ng++;
  console.log((okAns ? 'OK ' : 'NG ') + 'N4 回B：穴のある問いに yes・no では答えない（unk はよい）');
}

for (const bad of ['#1 say (ac.rise ag:?ag th:@progress) !see %100', '#1 req @Owner (ac.rise ag:?ag th:@progress)', '#1 ask (ac.rise ag:?ag th:?th from:?pl)', '#1 ask (ac.rise ag:?ac)', '#1 ask (ac.rise ag:?qu)',
  '#1 ask (ac.rise from:?pl.halt)', '#1 ask (ac.eye th:@progress n:?ag)', '#1 ask (ac.halt th:@progress why:?th)', '#1 ask (ac.voice to:?)', '#1 ask (?ag th:@progress)', '#1 ask (ac.eye th:@progress of:?pl)',
  '#1 ask (ac.eye th:[?pl; @progress])', '#1 ask (ac.eye th:?pl"x")', '#1 ask (ac.eye th:?pl.part of:@KAGARI)',
  '#1 will re:^h-261312-0810/3', '#1 will re:^h-2612-0810/3', '#1 will re:^h-261212-0810a/3', '#1 will re:^h-261212-0810', '#1 will re:^t-012/3', '#1 will re:^x-1/3',
  '##h-261217-1140 on:@KAGARI\n#1 say (qu.fit) !see %100', '## from:@Claude t:tm"2026-12-17"\n#1 say (qu.fit) !see %100', '##x from:@Claude\n#1 say (qu.fit) !see %100', '## from:@Nobody\n#1 say (qu.fit) !see %100',
  '#1 say (ac.eye th:[@KAGARI]) !see %100', '#1 say (ac.eye th:[@KAGARI; [@progress; @EDA]]) !see %100', '#1 say (ac.eye th:[@KAGARI; (ac.eye th:@EDA)]) !see %100',
  '#1 say (ac.eye th:[@KAGARI; @progress] of:@EDA) !see %100', '#1 say ([@KAGARI; @progress] is:qu.fit) !see %100', '#1 ask ?(ac.rise)', '#1 ask (ac.halt+swap th:?(ac.rise; ac.eye))',
  '#1 ask (ac.halt+swap th:?or(ac.rise))', '#1 req @Owner (ac.eye th:$pr)', '#1 def $pr : @KAGARI\n#2 def $pr : @progress', '#1 def $Pr : @KAGARI', '#1 def $pr : (ac.eye th:@KAGARI)',
  '#1 def $pr : @KAGARI !see %100', '#1 def $pr : @KAGARI\n#2 req @Owner (ac.eye th:$pr of:@progress)']) {
  let threw = false;
  try { AILang.parse(bad); } catch { threw = true; }
  if (!threw) ng++;
  console.log((threw ? 'OK ' : 'NG ') + '断る：' + bad.replace(/\n/g, ' ⏎ '));
}

// until:・times:・took:（2026-12-22。設計書 17.1）：progress の変換器（core/src/ailang.rs）の試験と同じ写しが往復し、同じ形を断る
{
  const good = [
    '#1 req @Duet (ac.eye+rise th:@GitHub from:tm"2026-12-21T11:00" by:tm"2026-12-21T11:30" until:tm"2026-12-21T11:50" dur:<=si"30 min" times:<=3)',
    '#1 req @Duet from:tm"2026-12-21" by:tm"2026-12-22" until:tm"2026-12-23" and(ac.eye th:th.part n:3 times:2; ac.halt times:~2)',
    '#1 say (ac.eye.did th:th.part n:3 times:2) !see %100',
    '#1 say (ac.eye.did times:0) !see %100',
    '#1 say and(ac.rise.did th:@progress took:si"2 min"; ac.halt.did times:2) !see %100',
    '#1 say (ac.voice.did th:(ac.rise.did th:@progress took:~si"2 min" times:3)) !see %100',
    '#1 ask (ac.eye.did n:? times:2)',
    '#1 say (ac.rise.did th:@progress took:<=si"30 min") !see %100',
    '#1 req @Duet (ac.eye from:tm"2026-12-21T11:00" by:tm"2026-12-21" until:tm"2026-12-21")',
    '#1 req @Duet (ac.eye by:tm"2026-12-21T11:30" until:tm"2026-12-21T11:30")',
    '#1 req @Duet (ac.eye from:tm"23:00" until:tm"00:30")',
    '#1 req @Duet (ac.eye th:(ac.rise.did th:@progress took:si"2 min"))',
  ];
  for (const c of good) {
    let r; try { r = AILang.roundTrip(c); } catch (e) { r = { back: String(e.message || e) }; }
    const ok = !!r.same && !!r.canonSame;
    if (!ok) ng++;
    console.log((ok ? 'OK ' : 'NG ') + '格 until・times・took：' + c + (ok ? '' : '  → ' + r.back));
  }
  // 並びは辞書の順（until は by の後、took は dur の後、times は n の後）
  const sorted = AILang.serialize(AILang.parse('#1 say (ac.eye.did times:2 took:si"2 min" n:3 until:tm"11:50" by:tm"11:30" th:th.part) !see %100'));
  const okSort = sorted === '#1 say (ac.eye.did th:th.part by:tm"11:30" until:tm"11:50" took:si"2 min" n:3 times:2) !see %100';
  if (!okSort) ng++;
  console.log((okSort ? 'OK ' : 'NG ') + '格 until・times・took：辞書の順に並ぶ' + (okSort ? '' : '  → ' + sorted));
  // 図：times: は線にせず、件数の下に「回る矢印＋数」。until:・took: は線（印つき）
  const H = { G: (k, m) => `<G ${k} ${m}>`, ln: (c) => `<ln ${c}>`, evf: () => '', tab: () => '', cert: () => '', ref: () => '', reading: () => 'よみ' };
  const svg = (c) => AILang.toSVG(AILang.layout(AILang.parse(c)), H).svg;
  const a = svg(good[2]), b = svg(good[0]);
  const sc = AILang.layout(AILang.parse(good[2]))[0];
  const okFig = a.includes('<title>数 3</title>') && a.includes('<title>2回</title>') && !a.includes('<ln times>') && !a.includes('<ln n>')
    && b.includes('<ln until>') && b.includes('<ln dur>') && b.includes('<title>≦3回</title>') && sc.glyphs.some((g) => g.count && g.times && g.times.num === '2');
  if (!okFig) ng++;
  console.log((okFig ? 'OK ' : 'NG ') + '格 until・times・took：図（回数は件数の下の行・until は線）' + (okFig ? '' : '\n  ' + a.slice(0, 300)));
  // 試作のページの線：until は by の線＋止める短い線、took は dur の線＋終わりの点
  const page = readFileSync(new URL('./ai-language-glyphs.html', import.meta.url), 'utf8');
  const okLn = /if\(t==='until'\)/.test(page) && /if\(t==='took'\)/.test(page);
  if (!okLn) ng++;
  console.log((okLn ? 'OK ' : 'NG ') + '格 until・times・took：試作のページの線に until・took がある');
}
for (const [c, key] of [
  ['#1 say (th.bad times:3) !see %100', 'ものの数は n:'],
  ['#1 say (qu.bad.did th:@progress times:3) !see %100', '動き'],
  ['#1 say (th.rise+link took:si"2 min" is:qu.fit) !see %100', '動き'],
  ['#1 say (ac.eye.did times:si"3 min") !see %100', 'ただの数'],
  ['#1 say (ac.eye.did times:-3) !see %100', 'ただの数'],
  ['#1 say (ac.eye.did times:2.5) !see %100', 'ただの数'],
  ['#1 say (ac.eye.did times:th.part) !see %100', 'ただの数'],
  ['#1 say (ac.eye.did took:si"2 kg") !see %100', '時間の量'],
  ['#1 say (ac.eye.did took:2) !see %100', '時間の量'],
  ['#1 req @Duet (ac.eye took:si"2 min")', 'ok:took:<='],
  ['#1 req @Duet (ac.eye until:si"30 min")', '終える時刻'],
  ['#1 req @Duet until:@Duet and(ac.eye; ac.halt)', '終える時刻'],
  ['#1 req @Duet times:3 and(ac.eye; ac.halt)', '動きごと'],
  ['#1 req @Duet (ac.eye from:tm"2026-12-21T12:00" by:tm"2026-12-21T11:30")', '順がおかしい'],
  ['#1 req @Duet (ac.eye from:tm"2026-12-22" until:tm"2026-12-21T11:30")', '順がおかしい'],
  ['#1 req @Duet by:tm"2026-12-22" until:tm"2026-12-21" and(ac.eye; ac.halt)', '順がおかしい'],
  ['#1 req @Duet and(ac.eye by:tm"2026-12-22" until:tm"2026-12-21"; ac.halt)', '順がおかしい'],
  ['#1 ask (ac.eye.did times:?)', ''],
]) {
  let e = '';
  try { AILang.parse(c); } catch (x) { e = String(x.message || x); }
  const ok = !!e && e.includes(key);
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + '断る（格 until・times・took）：' + c + (ok ? '' : '  → ' + (e || '断らなかった')));
}

// 引用の語の相と重なった「〜の」（公開 Issue #110。2026-12-22）：図にでき、図から写しに戻しても同じ。重なった「〜の」は図にすべて出る
{
  const H = { G: (k, m) => `<G ${k} ${m}>`, ln: (c) => `<ln ${c}>`, evf: () => '', tab: () => '', cert: () => '', ref: () => '', reading: () => 'よみ' };
  const cs = ['#1 say (ja"歩く".did ag:ag.voice) !see %100', '#1 say (ja"見る".did th:(ja"横っ腹" of:(ja"黄色" of:ja"鹿"))) !see %100',
    '#1 say (ja"歩く".must.plan ag:ag.voice) !see %100', '#1 say (th.eye is:ja"直す"-able) !see %100', '#1 say (ac.eye.did th:(th.eye of:(th.copy of:@KAGARI))) !see %100',
    '#1 say (ja"撃つ".did ag:ag.voice times:3) !see %100', '#1 say (ja"歩く".want ag:ag.voice) !see %100', '#1 say (ac.eye.want.did ag:ag.voice) !see %100'];
  const rs = cs.map((c) => { try { return AILang.roundTrip(c); } catch (e) { return { same: false, back: 'エラー：' + e.message }; } });
  let a = '', b = '', e = '';
  try { a = AILang.toSVG(AILang.layout(AILang.parse(cs[0])), H).svg; b = AILang.toSVG(AILang.layout(AILang.parse(cs[1])), H).svg; e = AILang.toSVG(AILang.layout(AILang.parse(cs[4])), H).svg; } catch (x) { a = 'エラー：' + x.message; }
  const ok = rs.every((x) => x.same && x.canonSame) && a.includes('ja.did') && ['横っ腹', '黄色', '鹿'].every((w) => b.includes(w)) && b.includes('鹿の黄色') && e.includes('KAGARIの');
  if (!ok) ng++;
  console.log((ok ? 'OK ' : 'NG ') + '#110：引用の語の相・重なった「〜の」の往復と図' + (ok ? '' : '\n  ' + rs.map((x) => x.back).join(' / ') + '\n  ' + a.slice(0, 200)));
}
for (const bad of ['#1 say (ja"歩く".did.did ag:ag.voice) !see %100', '#1 say (ja"歩く".xyz ag:ag.voice) !see %100', '#1 say (ja"歩く".must.must ag:ag.voice) !see %100', '#1 say (ja"歩く".want.plan ag:ag.voice) !see %100', '#1 say (ac.eye.plan.want ag:ag.voice) !see %100']) {
  let threw = false;
  try { AILang.parse(bad); } catch { threw = true; }
  if (!threw) ng++;
  console.log((threw ? 'OK ' : 'NG ') + '断る（#110）：' + bad);
}

// 主張ごとの根拠と未確認（公開 Issue #10。2026-12-24。設計書 17.3）：progress の変換器（core の試験）と同じ写しを読み、同じ形を断る
{
  const say = (name, ok, d) => { if (!ok) ng++; console.log((ok ? 'OK ' : 'NG ') + '#10：' + name + (ok ? '' : '  → ' + d)); };
  const it = [['ac.eye.did th:th"架空の装置A" !test %100', { ev: 'test', cert: 100 }], ['ac.halt.did th:th"架空の装置B" !hear(@Duet) %65', { ev: 'hear', who: '@Duet', cert: 65 }], ['ac.rise.did th:th"架空の装置C" !unk', { ev: 'unk' }]];
  const j = (x) => JSON.stringify(x, ['ev', 'who', 'cert']);
  for (const o of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) {
    const c = '#1 say and(' + o.map((i) => it[i][0]).join('; ') + ')', r = AILang.roundTrip(c), sc = r.scenes[0];
    const got = o.map((_, k) => { const b = sc.boxes.find((x) => x.k === k + 1); return { name: sc.glyphs.find((g) => g.box === b.id && g.value).value, m: b.mark }; });
    say('並べ替え ' + o.join(''), r.same && r.canonSame && sc.frame.ev == null && o.every((i, k) => it[i][0].includes(got[k].name) && j(got[k].m) === j(it[i][1])), JSON.stringify(got));
  }
  for (const [ja, copy, read] of JSON.parse(readFileSync(new URL('./ai-lang-claim-examples.json', import.meta.url), 'utf8'))) {
    const r = AILang.roundTrip(copy), ms = r.scenes[0].boxes ? r.scenes[0].boxes.filter((b) => b.mark).map((b) => '［' + b.mark.gl + (b.mark.cert != null ? '・' + b.mark.cert + '%' : '') + '］') : [];
    say('例 ' + ja, r.same && r.canonSame && (!ms.length || ms.join() === (read.match(/［[^［］]*］/g) || []).join()), r.back + ' ' + ms);
  }
  // 未確認と0%：図のデータも絵も別。確かさは丸めない。cert のない前の図は目盛りから読む
  const H = { G: () => '<g/>', ln: () => '', brk: () => '', evf: (x, y, w, h, e) => '<evf ' + e + '>', tab: () => '', cert: (x, y, n) => '<cert ' + n + '>', ref: () => '', reading: () => '' };
  const draw = (c) => AILang.toSVG(AILang.layout(AILang.parse(c)), H).svg;
  for (const body of ['(ac.eye th:th.link)', 'not(ac.eye th:th.link)']) {
    const u = draw('#1 say ' + body + ' !unk'), z = draw('#1 say ' + body + ' !guess %0');
    say('未確認と0% ' + body, u.includes('？ 未確認') && !u.includes('<cert') && !/\d%</.test(u) && z.includes('<cert 0>') && z.includes('>0%<') && !z.includes('未確認'), u + z);
    for (const e of ['!unk', '!guess %0', '!guess %4', '!hear(@Duet) %65']) { const r = AILang.roundTrip('#1 say ' + body + ' ' + e); say('丸めない ' + body + ' ' + e, r.same && r.canonSame, r.back); }
  }
  const old = AILang.layout(AILang.parse('#1 say (ac.eye th:th.link) !see %70')); delete old[0].cert;
  say('前の図の目盛り', AILang.fromScene(old)[0].cert === 70, '');
  const lost = AILang.layout(AILang.parse('#1 say and(ac.halt !see %90; ac.rise !unk)')); delete lost[0].boxes.find((b) => b.k === 2).mark;
  let e0 = ''; try { AILang.fromScene(lost); } catch (e) { e0 = e.message; }
  say('根拠の消えた主張を補わない', e0.includes('根拠のない主張'), e0);
  for (const [c, key] of [['say and(ac.halt !see %90; ac.rise)', '2つ目の主張に根拠がない'], ['say and(ac.halt; ac.rise !unk) !see %90', '1つ目の主張に根拠がない'], ['say and(ac.halt !see %90; ac.rise !unk) !see %90', 'どちらか一方'], ['say and(ac.halt !see; ac.rise !unk)', '両方が要る'],
    ['say and(ac.halt !see %90; ac.rise !unk %0)', 'だれ・確かさを付けない'], ['say (ac.halt) !unk %0', 'だれ・確かさを付けない'], ['say (ac.halt) !unk(@Duet)', 'だれ・確かさを付けない'], ['say or(ac.halt !see %90; ac.rise !unk)', 'ここに根拠'],
    ['say and(not(ac.halt !see %90); ac.rise !unk)', 'ここに根拠'], ['req @Duet and(ac.halt !see %90; ac.rise !unk)', 'ここに根拠'], ['say (ac.halt+fit th:^3) !unk', '確かめてから'], ['say (ac.bad th:^3) !unk', '確かめてから'], ['say and(ac.halt; ac.rise)', '出どころ'], ['say (ac.halt) !hear(@Nobody) %50', '読めない']]) {
    let e1 = ''; try { AILang.parse('#1 ' + c); } catch (e) { e1 = e.message; }
    say('断る：' + c, e1.includes(key), e1 || '断らなかった');
  }
}

// 報告の値 is:{…} と、完了報告のかっこの後ろの took:（公開 Issue #22・#95。2026-12-25。設計書 17.5）：progress の変換器（core/src/ailang_ok.rs）の試験と同じ写しが往復し、同じ形を断る
{
  const say = (name, ok, d) => { if (!ok) ng++; console.log((ok ? 'OK ' : 'NG ') + '報告の値：' + name + (ok ? '' : '  → ' + d)); };
  for (const c of [
    '#1 say (ac.eye.did th:@progress) is:{ja"得点":8373; ja"順位":3} !test %100',
    '#1 say (ac.rise.did th:@progress took:si"2 min") is:{ja"得点":1} !see %100',
    '#1 say (th.rise+link of:@progress) is:{ja"得点":~8000; ja"長さ":si"2.5 kg"} !unk',
    '#1 say @Duet (th.voice is:@ai) is:{ja"得点":1} !hear(@Muse) %60',
    '#2 say (ac.bad th:^1 why:th.link) is:{ja"得点":1} !see %100',
    '#2 say (ac.halt+take th:^1 why:ag.open) is:{ja"得点":1} !see %100',
    '#1 say and(ac.eye.did th:@progress; ac.halt.did) is:{ja"得点":1; ja"順位":2} !see %100',
    '#1 say if(not(ac.halt); ac.rise) is:{ja"得点":1} !guess %40',
    '#2 say (ac.halt+fit.did th:^1) is:{ja"得点":1200; ja"順位":~2; th.link:pl"a/b"; th.list:(th.list of:@progress)} took:si"28 min" !test %100',
    '#2 say (ac.halt+fit th:^1) took:si"28 min" !see(@Duet) %90',
    '#2 say (ac.halt+fit th:^1) is:{ja"得点":txt"まだ数えていない"} !see %90',
    '#1 say (ac.eye.did) is:{ja"得点":1} !see %100\n#2 say (ac.rise.did) is:{ja"順位":2} !see %100',
    // ならびの値（公開 Issue #24）と、分からない値 unk（公開 Issue #58）
    '#2 say (th.rise+link on:^1 is:[txt"い"; txt"ろ"]) is:{ja"得点":8373; ja"順位":3} !test %100',
    '#2 say (ac.halt+fit.did th:^1) is:{ja"得点":8373; th.rise+link:[txt"い"; txt"ろ"; th.tune]; ja"順位":3} took:si"28 min" !test %100',
    '#2 say (ac.eye.did) is:{th.bad:[txt"い"; txt"ろ"]; ja"得点":1} !see %100',
    '#1 say (ac.eye.did) is:{ja"得点":[1; ~2; @progress; th.list of:@KAGARI]} !see %100',
    '#2 say (ac.halt+fit.did th:^1) is:{ja"得点":unk; ja"順位":3} !test %100',
  ]) {
    let r; try { r = AILang.roundTrip(c); } catch (e) { r = { back: String(e.message || e) }; }
    say(c.replace(/\n/g, ' ⏎ '), r.same && r.canonSame, r.back);
  }
  const sorted = AILang.serialize(AILang.parse('#2 say (ac.halt+fit th:^1) took:si"5 min" is:{ja"得点":1} !see %90'));
  say('is: → took: の順に並べ直す', sorted === '#2 say (ac.halt+fit th:^1) is:{ja"得点":1} took:si"5 min" !see %90', sorted);
  const n = (k) => AILang.parse('#1 say (ac.eye.did) is:{' + Array.from({ length: k }, (_, j) => 'ja"項目' + j + '":' + j).join('; ') + '} !see %100');
  let e13 = ''; try { n(13); } catch (e) { e13 = e.message; }
  say('12組まで', n(12)[0].rec.length === 12 && e13.includes('12個まで'), e13);
  // 図：枠を行の分だけ下へのばす。値のない発言の図は変わらない
  const H = { G: () => '<G>', ln: () => '', evf: () => '', tab: () => '', cert: () => '', ref: () => '', brk: () => '', reading: () => 'よみ' };
  const one = (c) => AILang.layout(AILang.parse(c))[0];
  const a = one('#1 say (ac.eye.did th:@progress) is:{ja"得点":8373; ja"順位":3} !test %100'), b = one('#2 say (ac.halt+fit.did th:^1) is:{ja"順位":~2; th.link:pl"a/b"} took:si"28 min" !test %100'), none = one('#1 say (ac.eye.did th:@progress) !test %100');
  const ja = (sc) => sc.goal.rows.map((x) => x.ja).join('／'), v = AILang.toSVG([a], H);
  say('図の行・高さ', a.goal.kind === 'report' && ja(a) === '得点：8373／順位：3' && a.goal.y === 270 && a.frame.h === 230 + 30 + 44 && ja(b) === '順位：約 2／接続先：a/b／かかった時間：28分'
    && !none.goal && none.frame.h === 230 && v.svg.includes('>報告の値</text>') && v.svg.includes('得点：8373') && v.height === 364, ja(a) + ' ' + ja(b) + ' ' + v.height);
  const rows = (c) => one('#2 say (ac.eye.did) is:{' + c + '} !see %100').goal.rows.map((x) => x.op + ' ' + x.ja).join('／');
  for (const [c, want] of [['th.bad:[txt"い"; txt"ろ"]; ja"得点":1', 'is 不具合：1. 「い」／more 2. 「ろ」／more 〔訳していない〕／is 得点：1'],
    ['ja"得点":[txt"い"; @progress; txt"ろ"]', 'is 得点：1. 「い」／more 2. progress／more 3. 「ろ」／more 〔1・3 は訳していない〕'], ['ja"得点":[1; 2]; ja"順位":unk', 'is 得点：1. 1／more 2. 2／is 順位：分からない']]) say('ならび・unk の行 ' + c, rows(c) === want, rows(c));
  say('ならびの行の分も枠をのばす', one('#2 say (ac.eye.did) is:{ja"得点":[1; 2]} !see %100').frame.h === 230 + 30 + 44, '');
  const lost = one('#1 say (ac.eye.did) is:{ja"得点":1} !see %100'); delete lost.goal.rows[0].value;
  let e0 = ''; try { AILang.fromScene([lost]); } catch (e) { e0 = e.message; }
  say('値の消えた行を黙って落とさない', e0.includes('報告の値の行'), e0);
  for (const [c, key] of [
    ['#1 req @Duet (ac.eye) is:{ja"得点":1}', '報告 say にだけ'],
    ['#1 ask @Duet (ac.eye) is:{ja"得点":1}', '報告 say にだけ'],
    ['#2 ans re:^1 (ac.eye.did) is:{ja"得点":1} !see %100', '報告 say にだけ'],
    ['#2 will re:^1 (ac.take) is:{ja"得点":1}', '報告 say にだけ'],
    ['#1 say and(ac.eye.did !see %100; ac.halt.did !unk) is:{ja"得点":1}', '主張ごとの根拠'],
    ['#1 say (th.rise+link is:{ja"得点":1}) !see %100', 'かっこの外'],
    ['#1 say (ac.rise.did th:@progress) took:si"2 min" !see %100', 'かっこの中'],
    ['#1 say (ac.rise.did th:@progress) is:{ja"得点":1} took:si"2 min" !see %100', 'かっこの中'],
    ['#1 say (ac.eye.did) is:{ja"得点":1} is:{ja"順位":1} !see %100', '1つずつ'],
    ['#2 say (ac.halt+fit th:@progress) took:si"1 h" !see %100', '完了報告'],
    ['#2 say (ac.halt+fit th:^1 took:si"1 h") !see %100', 'かっこの外'],
    ['#2 say (ac.halt+fit th:^1) is:{ja"得点":1; ja"得点":2} !see %100', '同じラベル'],
    ['#2 say (ac.halt+fit th:^1) is:{ja"版":1; th.copy+swap:2} !see %100', '同じラベル'],
    ['#2 say (ac.halt+fit th:^1) is:{ja"得点":[1; (ac.eye th:^1)]} !see %100', 'ならびの中に'],
    ['#2 say (ac.halt+fit th:^1) is:{ja"得点":[1; ?th]} !see %100', 'ならびの中に'],
    ['#1 say (ac.eye.did) is:{th.bad:[max:3; 1]} !see %100', 'max:'],
    ['#1 say (ac.eye.did) is:{th.bad:[1; 2; 3; 4; 5; 6; 7; 8; 9; 10; 11; 12; 13]} !see %100', '2〜12個'],
    ['#1 say (ac.eye th:unk) !see %100', ''],
    ['#1 say (ac.eye.did) is:{ja"得点":~unk} !see %100', ''],
    ['#1 say (ac.eye.did) is:{ja"得点":unk.did} !see %100', ''],
    ['#1 say (ac.eye.did) is:{ja"得点":[unk; 1]} !see %100', ''],
    ['#1 say (ac.eye.did) is:{unk:1} !see %100', ''],
    ['#1 say (th.rise+link is:txt"' + 'あ'.repeat(161) + '") !see %100', '分けて並べる'],
    ['#2 say (ac.halt+fit th:^1) is:{ja"得点":(ac.eye th:^1)} !see %100', '報告の値は'],
    ['#2 say (ac.halt+fit th:^1) is:{} !see %100', '語が読めない'],
    ['#2 say (ac.halt+fit th:^1) took:si"min" !see %100', '時間の量'],
    ['#2 say (ac.halt+fit th:^1) took:si"1 h" took:si"2 h" !see %100', '1つずつ'],
    ['#1 say (ac.eye.did) is:{ja"得点".did:1} !see %100', 'ラベルは'],
    ['#1 say (ac.eye.did) is:{@progress:1} !see %100', 'ラベルは'],
    ['#1 say (ac.eye.did) is:{ja"得点":max:3} !see %100', 'max:'],
    ['#2 say (ac.halt+fit.did th:^1) took:max:si"3 min" !see %100', 'max:'],
  ]) {
    let e = ''; try { AILang.parse(c); } catch (x) { e = String(x.message || x); }
    say('断る：' + c, !!e && e.includes(key), e || '断らなかった');
  }
}

// 依頼の完了条件 ok:（公開 Issue #95。2026-12-26。設計書 17.5）：progress の変換器（core/src/ailang_ok.rs）の試験と同じ写しが往復し、同じ形を断る
{
  const say = (name, ok, d) => { if (!ok) ng++; console.log((ok ? 'OK ' : 'NG ') + '完了条件：' + name + (ok ? '' : '  → ' + d)); };
  const good = [
    '#1 req @Duet (ac.eye th:@progress) ok:and(has:ja"得点"; has:ja"順位"; took:<=si"30 min")',
    '#1 req @Duet (ac.eye th:@progress) ok:has:ja"得点"',
    '#1 req @Duet (ac.eye th:@progress) ok:th.part+halt:<=3',
    '#1 req @Duet and(ac.eye th:@progress; ac.halt) ok:and(ja"得点":>=1000; ja"得点":<=2000; has:sign"hospital")',
    '#1 req @Duet (ac.eye th:[@progress; @KAGARI]) ok:took:>=si"1 h"',
    '#1 req @Duet (ac.eye) ok:and(has:ja"得点"; ja"得点":>=1)',
  ];
  for (const c of [...good, good[0] + '\n#2 say (ac.halt+fit th:^1) is:{ja"得点":1} took:si"28 min" !see %100']) {
    let r; try { r = AILang.roundTrip(c); } catch (e) { r = { back: String(e.message || e) }; }
    say(c.replace(/\n/g, ' ⏎ '), r.same && r.canonSame, r.back);
  }
  const many = (k) => AILang.parse('#1 req @Duet (ac.eye) ok:and(' + Array.from({ length: k }, (_, j) => 'ja"順位":<=' + (j + 1)).join('; ') + ')');
  let e13 = ''; try { many(13); } catch (e) { e13 = e.message; }
  say('12個まで', many(12)[0].ok.length === 12 && e13.includes('2〜12個'), e13);
  // 図：枠を行の分だけ下へのばす。完了条件のない依頼の図は変わらない
  const H = { G: () => '<G>', ln: () => '', evf: () => '', tab: () => '', cert: () => '', ref: () => '', brk: () => '', reading: () => 'よみ' };
  const one = (c) => AILang.layout(AILang.parse(c))[0], rows = (sc) => sc.goal.rows.map((x) => x.op + ' ' + x.ja).join('／');
  const a = one(good[0]), d = one(good[3]), none = one('#1 req @Duet (ac.eye th:@progress)'), v = AILang.toSVG([a], H);
  say('図の行・高さ', a.goal.kind === 'promise' && rows(a) === 'has 得点：あり／has 順位：あり／took かかった時間：30分以内' && rows(d) === 'cmp 得点：1000 以上／cmp 得点：2000 以内／has 病院：あり'
    && a.goal.y === 270 && a.frame.h === 230 + 30 + 66 && !none.goal && none.frame.h === 230 && v.svg.includes('>完了条件</text>') && !v.svg.includes('>報告の値</text>'), rows(a) + ' ' + rows(d));
  for (const [k, f] of [[0, 'label'], [2, 'value']]) {
    const lost = one(good[0]); delete lost.goal.rows[k][f];
    let e0 = ''; try { AILang.fromScene([lost]); } catch (e) { e0 = e.message; }
    say(f + ' の消えた行を黙って落とさない', e0.includes('完了条件の行'), e0);
  }
  for (const [c, key] of [
    ['#1 say (ac.eye) ok:has:ja"得点" !see %100', '依頼（req）にだけ'],
    ['#1 ask @Duet (ac.eye) ok:has:ja"得点"', '依頼（req）にだけ'],
    ['#1 req @Duet ok:has:ja"得点" (ac.eye)', '中身の後ろ'],
    ['#1 req @Duet (ac.eye ok:has:ja"得点")', 'かっこの外'],
    ['#1 req @Duet (ac.eye) ok:or(has:ja"得点"; has:ja"順位")', 'and'],
    ['#1 req @Duet (ac.eye) ok:and(has:ja"得点")', '2〜12個'],
    ['#1 req @Duet (ac.eye) ok:and(has:ja"得点"; has:ja"順位"', '「)」がない'],
    ['#1 req @Duet (ac.eye) ok:and(has:ja"得点"; has:ja"得点")', '同じ完了条件'],
    ['#1 req @Duet (ac.eye) ok:and(has:ja"版"; has:th.copy+swap)', '同じ完了条件'],
    ['#1 req @Duet (ac.eye) ok:and(has:ja"病院"; has:sign"hospital")', '同じ完了条件'],
    ['#1 req @Duet (ac.eye) ok:ja"得点"', 'の形で書く'],
    ['#1 req @Duet (ac.eye) ok:ja"得点":1000', '<='],
    ['#1 req @Duet (ac.eye) ok:ja"得点":<1000', '<='],
    ['#1 req @Duet (ac.eye) ok:ja"得点":>=unk', ''],
    ['#1 req @Duet (ac.eye) ok:th.halt+rise:max:3', '<='],
    ['#1 req @Duet (ac.eye) ok:took:max:si"20 s"', '<='],
    ['#1 req @Duet (ac.eye) ok:took:<=30', '時間の量'],
    ['#1 req @Duet (ac.eye) ok:took:<=si"30 kg"', '時間の量'],
    ['#1 req @Duet (ac.eye) ok:has:@progress', 'ラベルは'],
    ['#1 req @Duet (ac.eye) ok:has:ja"得点".did', 'ラベルは'],
    ['#1 req @Duet (ac.eye) ok:has:ja"得点" ok:has:ja"順位"', '余分な文字'],
    ['#1 req @Duet (ac.eye) ok:has:ja"得点" is:{ja"得点":1}', '余分な文字'],
  ]) {
    let e = ''; try { AILang.parse(c); } catch (x) { e = String(x.message || x); }
    say('断る：' + c, !!e && e.includes(key), e || '断らなかった');
  }
}

// 依頼の優先度 prio:（公開 Issue #46。2026-12-26。設計書 17.8）：progress の変換器（core/src/ailang.rs の a_request_can_carry_a_priority）と同じ写しが往復し、同じ形を断る
{
  const say = (name, ok, d) => { if (!ok) ng++; console.log((ok ? 'OK ' : 'NG ') + '優先度：' + name + (ok ? '' : '  → ' + d)); };
  for (const c of [
    '#1 req @Dots (ac.eye th:@progress by:tm"2026-12-27" prio:high)',
    '#1 req @Dots (ac.eye th:@progress prio:normal)',
    '#1 req @Dots by:tm"2026-12-27" prio:low and(ac.eye th:@progress; ac.halt)',
    '#1 req @Dots prio:high if(qu.bad th:@progress; ac.halt)',
    '#1 req @Dots (ac.halt prio:high) ok:has:ja"得点"',
  ]) {
    let r; try { r = AILang.roundTrip(c); } catch (e) { r = { back: String(e.message || e) }; }
    say(c, r.same && r.canonSame, r.back);
  }
  const sorted = AILang.serialize(AILang.parse('#1 req @Dots (ac.eye prio:low th:@progress)'));
  say('格の最後に並べ直す', sorted === '#1 req @Dots (ac.eye th:@progress prio:low)', sorted);
  const H = { G: () => '<G>', ln: () => '', evf: () => '', tab: () => '', cert: () => '', ref: () => '', brk: () => '', reading: () => 'よみ' };
  const one = (c) => AILang.layout(AILang.parse(c))[0];
  const a = one('#1 req @Dots (ac.halt prio:high) ok:has:ja"得点"'), b = one('#1 req @Dots (ac.halt prio:low)'), none = one('#1 req @Dots (ac.halt)');
  const va = AILang.toSVG([a], H).svg, vb = AILang.toSVG([b], H).svg;
  say('図の行', a.goal.rows.map((r) => r.op + ' ' + r.ja).join('／') === 'has 得点：あり／prio 優先度：高' && va.includes('>完了条件</text>') && va.includes('>依頼</text>') && vb.includes('>依頼</text>') && !vb.includes('>完了条件</text>') && !none.goal, JSON.stringify(a.goal));
  b.goal.rows[0].prio = 'mid';
  let e0 = ''; try { AILang.fromScene([b]); } catch (e) { e0 = e.message; }
  say('形の違う図の行を断る', e0.includes('優先度の行'), e0);
  for (const [c, key] of [
    ['#1 req @Dots (ac.eye prio:mid)', 'のどれか'],
    ['#1 req @Dots (ac.eye prio:qu.rise)', 'のどれか'],
    ['#1 req @Dots (ac.eye prio:highest)', 'のどれか'],
    ['#1 req @Dots (ac.eye prio:high of:@progress)', '格が読めない'],
    ['#1 req @Dots (ac.eye prio:high prio:low)', '2つある'],
    ['#1 req @Dots prio:high (ac.eye)', '式'],
    ['#1 req @Dots and(ac.eye prio:high; ac.halt)', '依頼（req）全体に1つだけ'],
    ['#1 req @Dots (ac.eye th:(ac.halt th:@progress prio:high))', '依頼（req）全体に1つだけ'],
    ['#1 say (ac.eye.did th:@progress prio:high) !see %100', '依頼（req）全体に1つだけ'],
    ['#1 ask @Dots (ac.eye th:@progress prio:high)', '依頼（req）全体に1つだけ'],
  ]) {
    let e = ''; try { AILang.parse(c); } catch (x) { e = String(x.message || x); }
    say('断る：' + c, !!e && e.includes(key), e || '断らなかった');
  }
}

// ひな形 def tpl.…・tpl:・ok:tpl:（公開 Issue #84。2026-12-29。設計書 17.22）：広げた全文は、手で書いた写しと同じ。断りは progress の変換器（core/src/ailang_tpl.rs）と同じ
{
  const say = (name, ok, d) => { if (!ok) ng++; console.log((ok ? 'OK ' : 'NG ') + 'ひな形：' + name + (ok ? '' : '  → ' + d)); };
  const PLAY = '#1 def tpl.play ja"遊びの報告" en"play report" : say is:{ja"得点":$score(n); ja"順位":$rank(n); ja"改善":$fix(txt)}';
  const STAGE = '#2 def tpl.stage ja"段の作業" en"stage work" : req (ac.rise th:th"stage-a$x" until:$end(tm)) ok:and(tpl:play.1; took:<=si"30 min")';
  const HAS = 'has:ja"得点"; has:ja"順位"; has:ja"改善"';
  const full = (c, book) => { try { return AILang.serialize(AILang.parse(c, book)); } catch (e) { return '断った：' + e.message; } };
  const book = AILang.parse(PLAY + '\n' + STAGE).templates;
  for (const [c, want] of [
    ['#1 req @Duet tpl:stage end:tm"2026-12-25T12:00"', '#1 req @Duet (ac.rise th:th"stage-a$x" until:tm"2026-12-25T12:00") ok:and(' + HAS + '; took:<=si"30 min")'],
    ['#1 req @Duet tpl:stage.2 end:tm"2026-12-25T12:00"', '#1 req @Duet (ac.rise th:th"stage-a$x" until:tm"2026-12-25T12:00") ok:and(' + HAS + '; took:<=si"30 min")'],
    ['#3 req @Duet (ac.eye th:@progress) ok:tpl:play', '#3 req @Duet (ac.eye th:@progress) ok:and(' + HAS + ')'],
    ['#2 say tpl:play th:^1 score:1200 rank:unk fix:txt"a ""b c""" took:si"28 min" !test %100', '#2 say (ac.halt+fit.did th:^1) is:{ja"得点":1200; ja"順位":unk; ja"改善":txt"a ""b c"""} took:si"28 min" !test %100'],
    ['#2 say @Owner tpl:play th:^1 score:-3 rank:2 fix:txt"見本" !see(@Duet) %90', '#2 say @Owner (ac.halt+fit.did th:^1) is:{ja"得点":-3; ja"順位":2; ja"改善":txt"見本"} !see(@Duet) %90'],
  ]) {
    const got = full(c, book);
    say(c, got === want && AILang.roundTrip(got).same && AILang.roundTrip(got).canonSame, got);
  }
  // 版（公開 Issue #128）：版1と版2は別の本体、ない版は断る
  const VER = '#1 def tpl.look ja"見る" en"look" : req (ac.eye th:th.link)\n#2 def tpl.look ja"見る" en"look" : req (ac.eye th:th.list)\n#3 def tpl.sum ja"まとめ" en"sum" : say is:{ja"得点":$a(n)}\n#4 def tpl.sum ja"まとめ" en"sum" : say is:{ja"順位":$a(n)}';
  const vers = AILang.parse(VER).templates;
  for (const [c, want] of [
    ['#1 req @Duet tpl:look.1', '#1 req @Duet (ac.eye th:th.link)'],
    ['#1 req @Duet tpl:look.2', '#1 req @Duet (ac.eye th:th.list)'],
    ['#1 req @Duet tpl:look', '#1 req @Duet (ac.eye th:th.list)'],
    ['#1 req @Duet (ac.eye) ok:tpl:sum.1', '#1 req @Duet (ac.eye) ok:has:ja"得点"'],
    ['#1 req @Duet (ac.eye) ok:tpl:sum.2', '#1 req @Duet (ac.eye) ok:has:ja"順位"'],
  ]) { const got = full(c, vers); say('版：' + c, got === want, got); }
  for (const c of ['#1 req @Duet tpl:look.99', '#1 req @Duet (ac.eye) ok:tpl:sum.99']) { const got = full(c, vers); say('版：ない版は断る：' + c, got.includes('版 99 の本体が、この写しにない（書いてあるのは 2 つ）'), got); }
  const mixed = full(PLAY + '\n#2 say (ac.eye.did th:txt"tpl:play ok:tpl:none") !see %100\n#3 say tpl:play th:^1 score:1 rank:1 fix:unk !see %100');
  say('登録は発言に数えない・引用の中の tpl: は使わない', mixed.split('\n').length === 2 && mixed.startsWith('#2 say (ac.eye.did th:txt"tpl:play ok:tpl:none")'), mixed);
  const only = AILang.parse(PLAY);
  say('登録だけの写し', only.length === 0 && only.templates[0].name === 'play' && book.length === 2 && AILang.parse('#1 say (ac.eye) !see %100').templates === undefined, JSON.stringify(only));
  for (const [c, key] of [
    ['#1 req @Duet tpl:none', '本体が、この写しの前の方にない'],
    ['#1 req @Duet (ac.eye th:@progress) ok:tpl:none', '本体が、この写しの前の方にない'],
    ['#1 req @Duet (ac.eye th:@progress) ok:and(tpl:play; tpl:play)', '1つだけ'],
    ['#1 req tpl:stage', '宛先'],
    ['#1 req @Nobody tpl:stage', '読めない'],
    ['#1 req @Duet tpl:stage', '値が足りない：end（tm）'],
    ['#1 req @Duet tpl:stage end:tm"2026-12-25" x:1', '穴はない'],
    ['#1 req @Duet tpl:stage end:3', '合わない'],
    ['#1 req @Duet tpl:stage end:tm"2026-12-25" end:tm"2026-12-26"', '2つある'],
    ['#1 req @Duet tpl:stage.0 end:tm"2026-12-25"', '版'],
    ['#1 req @Duet tpl:play score:1', '報告のひな形'],
    ['#2 say tpl:play th:^1 score:1 !test %100', 'ja"順位" rank（n）・ja"改善" fix（txt）。分からない値は rank:unk'],
    ['#2 say tpl:play score:1 rank:1 fix:unk !test %100', 'th:^番号'],
    ['#2 say tpl:play th:^1 score:1 rank:1 fix:unk', '根拠'],
    ['#1 def tpl.play ja"a" en"a" : req (ac.eye)', '別の種類'],
    ['#1 def tpl.Bad ja"a" en"a" : req (ac.eye)', '名前'],
    ['#1 def tpl.a ja"a" en"a" : req @Duet (ac.eye)', '宛先は書かない'],
    ['#1 def tpl.a ja"a" en"a" : req (ac.eye th:$x(ja))', '種類は'],
    ['#1 def tpl.a ja"a" en"a" : req (ac.eye th:$x(txt))', '報告のひな形だけ'],
    ['#1 def tpl.a ja"a" en"a" : req (ac.eye th:^1)', '^番号'],
    ['#1 def tpl.a ja"a" en"a" : req (ac.eye) ok:tpl:play', '版まで書く'],
    ['#1 def tpl.a ja"a" en"a" : say (ac.eye)', 'is:{'],
    ['#1 def tpl.a ja"a" en"a" : say is:{ja"得点":1}', 'is:{'],
    ['#1 def tpl.a ja"a" en"a" : say is:{ja"得点":$a(n); ja"順位":$a(n)}', '同じ穴'],
    ['#1 def tpl.a ja"a" en"a" : say is:{ja"得点":$th(n)}', '使えない'],
  ]) { const got = full(c, book); say('断る：' + c, got.startsWith('断った：') && got.includes(key), got); }
}

// 依頼の中止条件 stop:（公開 Issue #15。2026-12-26）：progress の変換器（core/src/ailang.rs の a_request_can_carry_stop_conditions）と同じ写しが往復し、同じ形を断る
{
  const say = (name, ok, d) => { if (!ok) ng++; console.log((ok ? 'OK ' : 'NG ') + '中止条件：' + name + (ok ? '' : '  → ' + d)); };
  const H = { G: () => '<G>', ln: () => '', evf: () => '', tab: () => '', cert: () => '', ref: () => '', brk: () => '', reading: () => 'よみ' };
  for (const [c, n] of [
    ['#1 req @Dots (ac.rise th:@progress stop:(@KAGARI is:st"busy"))', 1],
    ['#1 req @Dots (ac.rise th:@progress prio:high stop:(or(@KAGARI is:st"busy"; @KAGARI is:st"manual")))', 2],
    ['#1 req @Dots (ac.rise th:@progress stop:(or(and(@KAGARI is:st"busy"; qu.bad th:@progress); not(ac.link.did th:th.list))))', 2],
    ['#1 req @Dots (ac.rise th:@progress stop:(and(@KAGARI is:st"busy"; qu.bad th:@progress)))', 1],
    ['#1 req @Dots stop:(ac.halt.did ag:@Muse) and(ac.eye th:@progress; ac.halt)', 1],
    ['#1 req @Dots by:tm"2026-12-27" prio:low stop:(qu.bad th:@progress) if(ac.halt.ing ag:@Muse; ac.eye th:th.link)', 1],
    ['#1 req @Dots (ac.halt stop:(qu.bad th:@progress)) ok:has:ja"得点"', 1],
  ]) {
    let r, rows = [], svg = '';
    try {
      r = AILang.roundTrip(c);
      const sc = AILang.layout(AILang.parse(c))[0];
      rows = sc.goal.rows.filter((x) => x.op === 'stop'); svg = AILang.toSVG([sc], H).svg;
    } catch (e) { r = { back: String(e.message || e) }; }
    say(c, r.same && r.canonSame && r.back === c && rows.length === n && svg.includes('>中止条件</text>'), r.back);
  }
  const sorted = AILang.serialize(AILang.parse('#1 req @Dots (ac.rise stop:(@KAGARI is:st"BUSY") prio:low th:@progress)'));
  say('格の最後に、優先度の後ろへ並べ直す', sorted === '#1 req @Dots (ac.rise th:@progress prio:low stop:(@KAGARI is:st"busy"))', sorted);
  say('書いていない依頼の図は変わらない', !AILang.layout(AILang.parse('#1 req @Dots (ac.rise th:@progress)'))[0].goal, '行がある');
  for (const copy of ['@KAGARI', 'qu.bad) th:(ac.halt', '', 5]) {
    const sc = AILang.layout(AILang.parse('#1 req @Dots (ac.rise stop:(qu.bad))'))[0];
    sc.goal.rows[0].copy = copy;
    let e = ''; try { AILang.fromScene([sc]); } catch (x) { e = String(x.message || x); }
    say('形の違う図の行を断る：' + copy, !!e, '断らなかった');
  }
  for (const [c, key] of [
    ['#1 req @Dots (ac.rise stop:@KAGARI)', 'かっこで囲む'],
    ['#1 req @Dots (ac.rise stop:(@KAGARI))', 'どうなったら中止か'],
    ['#1 req @Dots (ac.rise stop:(th.list))', 'どうなったら中止か'],
    ['#1 req @Dots (ac.rise stop:(@KAGARI is:st"busy") stop:(qu.bad))', '2つある'],
    ['#1 req @Dots (ac.rise stop:(if(qu.bad; ac.halt)))', '使えるのは'],
    ['#1 req @Dots (ac.rise stop:(then(qu.bad; ac.halt)))', '使えるのは'],
    ['#1 req @Dots (ac.rise stop:(and(or(qu.bad; ac.halt); ac.eye)))', '使えるのは'],
    ['#1 req @Dots (ac.rise stop:(all(x:th.list; qu.bad th:x)))', '使えるのは'],
    ['#1 req @Dots (ac.rise stop:(@KAGARI is:st"busy" !see %100))', '根拠'],
    ['#1 req @Dots (ac.rise) stop:(@KAGARI is:st"busy")', '依頼（req）全体に1つだけ'],
    ['#1 req @Dots and(ac.rise stop:(qu.bad); ac.halt)', '依頼（req）全体に1つだけ'],
    ['#1 say (ac.rise.did th:@progress stop:(qu.bad)) !see %100', '依頼（req）全体に1つだけ'],
    ['#1 ask @Dots (ac.rise th:@progress stop:(qu.bad))', '依頼（req）全体に1つだけ'],
    ['#1 req @Dots (ac.rise stop:(@KAGARI is:?th))', ''],
    ['#1 req @Dots (ac.rise stop:(ac.eye t:pos"1,2"))', '座標'],
    ['#1 req @Dots (ac.rise stop:(ac.halt is:st"busy"))', 'is:'],
  ]) {
    let e = ''; try { AILang.parse(c); } catch (x) { e = String(x.message || x); }
    say('断る：' + c, !!e && e.includes(key), e || '断らなかった');
  }
}

console.log(ng ? `NG ${ng}` : 'すべて OK');
process.exit(ng ? 1 : 0);

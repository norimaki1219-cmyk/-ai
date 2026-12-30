// 新しい言語（候補名 'AI）の変換器の試作：写し（文字の形）⇔ 図のデータ（描く元）⇔ SVG。
// 試作のページ（ai-language-glyphs.html）に ai-lang-build.mjs で埋め込み、ai-lang-test.mjs で往復を確かめる。
// 対応している範囲：発言1つ＝「#番号 働き [@宛先] [re:^n] (中心の語 格:語 …) [!出どころ(だれ)] [%確かさ]」、
// 語＝外の形[.画[+副画]][.相…][-able]・@名前・tm"値"・前の発言 ^n、「〜の」＝ of:（右上の添え字）。
// 値（2026-12-11〜）：引用の語 ja"…"・もの th"…"・場所 pl"…"・数 17・量 si"…"・化学 chem"…"・数式 math"…"。
//   ここでは形（閉じた "・長さ・数の形・鍵らしい並び）だけを確かめ、書いたまま往復して描く。
//   語彙表・単位の表・元素の表・決まった形へのそろえ・計算は progress の変換器（Rust）だけが持つ（表を2か所に持たない）。
// 9.13（2026-12-11〜）：論理語の式 not・and・or・then・if・all(x:種類; …)・some(…)、節を値にする th:(ac.link ag:@Codex)、
//   接辞 re-・un-・-er、def（登録の提案）。範囲・節の値・def のある発言は箱を入れ子にした図（boxes・body）にする。
//   書き方・図の形・読み戻しは progress の変換器（core/src/ailang.rs）と同じ。日本語・英語の読みはここでは作らない。
// 2026-12-14（設計書 13.）：is:・txt"…"・種類つきの値（A）、ならび [a; b]・〜するか ?( … )／?or( … )・名札 def $pr : 語（B）。
// 2026-12-16（設計書 14.）：数・量の頭の印 ~ <= >= > <・負の数・than:・⬭ の un-（反対の読みのある語だけ）。
// 2026-12-22（設計書 17.1）：格 until:（終える時刻）・took:（かかった時間）・times:（動きの回数）。付く所・値・時の順は progress の変換器と同じ決まりで断る。
// 2026-12-22（公開 Issue #110）：引用の語の相・気持ち・-able（ja"歩く".did。progress の N3-2 と同じ）・重なった「〜の」の図。
// 2026-12-24（公開 Issue #10。設計書 17.3）：主張ごとの根拠 say and(節 !test %100; 節 !hear(@Duet) %60; 節 !unk) と、未確認 !unk。progress の変換器と同じ決まり・同じ断りの文。
// 2026-12-25（公開 Issue #22・#95。設計書 17.5）：報告の値 say (…) is:{ラベル:値; …} と、完了報告のかっこの後ろの took:。書き方・断りの文・図の行は progress の変換器と同じ。
//   値は、ならび [a; b]（公開 Issue #24）でも、分からない unk（公開 Issue #58）でもよい。
// 2026-12-26（公開 Issue #95。設計書 17.5）：依頼の完了条件 req @名前 (…) ok:and(has:ラベル; ラベル:<=数; took:<=si"30 min")。
// 2026-12-26（公開 Issue #46。設計書 17.8）：依頼の優先度 prio:high・normal・low（req だけ。依頼全体に1つ）。決まり・断りの文・図の行は progress の変換器と同じ。
// 2026-12-26（公開 Issue #39。設計書 17.12）：座標 pos"34,-38"・pos"x:30.2,z:-11.3"。中では場所の値（kind pl・value）に印 pos を付けて持つ。そろえ方・断りの文は progress の変換器（core/src/pos.rs）と同じ。
// 2026-12-26（公開 Issue #55）：状態の値 st"busy"・st"launch_required"。中ではものの値（kind th・value）に印 st を付けて持つ。そろえ方・断りの文は progress の変換器（core/src/state.rs）と同じ。
// 2026-12-26（公開 Issue #57）：操作の値 op"observe"・op"browser.observe"。中ではものの値（kind th・value）に印 opn を付けて持つ（op は式の論理語に使っているため）。そろえ方・断りの文は progress の変換器（core/src/op.rs）と同じ。
// 2026-12-26（公開 Issue #56）：エラーの値 err"PermissionError"・err"HTTP 502"。中ではものの値（kind th・value）に印 err を付けて持つ。そろえ方・断りの文は progress の変換器（core/src/err.rs）と同じ。
// 2026-12-26（公開 Issue #60・#90。設計書 17.18）：依頼の番号 th.take"t-261217-011"。形の検査 taskIdProblem は新しく書くときだけ使う（parse は保存済みの写しを読めるまま）。決まり・断りの文は progress の変換器（core/src/task_ref.rs）と同じ。
// 2026-12-26（公開 Issue #63）：ID の値 id"m-0042"。中ではものの値（kind th・value）に印 id_value を付けて持つ。そろえ方・断りの文は progress の変換器（core/src/id.rs）と同じ。
// 2026-12-26（公開 Issue #61）：登録されていない相手の値 ag"GrokBot"。中では外の形 ag と value で持つ。そろえ方・断りの文は progress の変換器（core/src/agent.rs）と同じ。
// 2026-12-29（公開 Issue #84。設計書 17.22）：ひな形。同じ写しで先に def tpl.名前 … と登録したものを、tpl:名前・ok:tpl:名前 で使える。parse が全文に広げ、図・写しは全文で作る（登録は us.templates）。
//   決まり・断りの文は progress の変換器（core/src/ailang_tpl.rs）と同じ。progress に登録した物・認めたかどうかは見ない。版を書いていれば、この写しで何番目の登録かで選ぶ（登録が1つだけなら、その1つ。版は確かめていない。公開 Issue #128）。
// 2026-12-26（公開 Issue #15）：依頼の中止条件 stop:(節)・stop:(or(節; 節))（req だけ。依頼全体に1つ）。決まり・断りの文・図の行は progress の変換器と同じ。日本語の読みは作らないので、図の行には写しを出す。
var AILang = (function () {
  'use strict';
  // 辞書の正本（ai-lang-dict.json）。ページでは ai-lang-build.mjs が AIL_DICT として先に埋め込む
  const D = typeof AIL_DICT !== 'undefined' ? AIL_DICT : require('./ai-lang-dict.json');
  // 標準の記号 sign"…"（表と絵は ai-sign.js）
  const SIGN0 = typeof AISign !== 'undefined' ? AISign : require('./ai-sign.js');
  // ふだんの物の絵 pic"…"（2026-12-22〜。表と絵は ai-pic.js）。中では sign の値に「pic:」を付けて持ち、写しでは pic"鍵" に戻す
  const PIC = typeof AIPic !== 'undefined' ? AIPic : require('./ai-pic.js');
  // 色 color"…"（2026-12-29〜。公開 Issue #116。表と絵は ai-color.js）。中では「color:」を付けて持つ
  const COLOR = typeof AIColor !== 'undefined' ? AIColor : require('./ai-color.js');
  const ofKey = (k) => (PIC.is(k) ? PIC : COLOR.is(k) ? COLOR : SIGN0);
  const SIGN = Object.assign({}, SIGN0, {
    ja: (k) => ofKey(k).ja(k), en: (k) => ofKey(k).en(k), kind: (k) => ofKey(k).kind(k), get: (k) => ofKey(k).get(k), mark: (k, x, y, r) => ofKey(k).mark(k, x, y, r),
  });
  // お金 money"2400 JPY"（2026-12-29〜。公開 Issue #108）：si と同じ所に「2400 JPY」の形で持つ。決まりは progress の units.rs と同じ
  const MONEY = { JPY: ['円', 0], USD: ['ドル', 2], EUR: ['ユーロ', 2] };
  const isMoney = (v) => / (JPY|USD|EUR)$/.test(String(v || ''));
  const moneyJa = (v) => { const [n, c] = String(v).split(' '); return n.replace('-', '−') + MONEY[c][0]; };
  const moneyCanon = (v) => {
    const FORM = 'お金は money"2400 JPY" の形で書く（数、空白、通貨の3文字の符号 JPY・USD・EUR）';
    if (v.includes(',')) throw new Error('お金の数に「,」は入れない（money"2400 JPY"）');
    const x = /^(-?)((?:0|[1-9]\d*)(?:\.(\d+))?) *([A-Za-z]{3})$/.exec(v.trim()), m = x && MONEY[x[4].toUpperCase()];
    if (!m) throw new Error(FORM);
    if ((x[3] || '').length > m[1]) throw new Error(m[1] ? m[0] + ' の小数は ' + m[1] + ' けたまで' : m[0] + ' に小数は書かない');
    return x[1] + x[2] + ' ' + x[4].toUpperCase();
  };
  const codes = (xs) => xs.map((x) => x.code);
  const KINDS = codes(D.kinds);
  const STROKES = codes(D.strokes);
  const ACTS = codes(D.acts);
  const CASES = codes(D.cases);
  // 見出しの番号（h-年月日6けた-時分4けた。重なりは後ろに b〜z の1字）と、^ の後のほかの囲み・ほかのスレッドの部分（N4。2026-12-17〜。progress の変換器と同じ）
  const headingIdOk = (id) => { const x = /^h-(\d\d)(\d\d)(\d\d)-(\d\d)(\d\d)([b-z]?)$/.exec(id); return !!x && +x[2] >= 1 && +x[2] <= 12 && +x[3] >= 1 && +x[3] <= 31 && +x[4] < 24 && +x[5] < 60; };
  // 依頼の番号（t-年月日6けた-番号3けた以上。月は1〜12・日は1〜31）か
  const taskIdOk = (v) => { const x = /^t-\d\d(\d\d)(\d\d)-\d{3,}$/.exec(v); return !!x && +x[1] >= 1 && +x[1] <= 12 && +x[2] >= 1 && +x[2] <= 31; };
  const refBaseError = (b) => (b.startsWith('t-')
    ? taskIdOk(b) ? '^' + b + ' は依頼の番号。依頼を値で指すなら th.take"' + b + '"、ほかのスレッドの発言なら ^t-スレッドの番号/発言の番号（^t-12/3）'
    : (/^t-[1-9]\d{0,11}$/.test(b) ? null : '^t- の後は progress のスレッドの番号（^t-12/3）')
    : headingIdOk(b) ? null : '^h- の後は 年月日6けた-時分4けた（^h-261212-0810/3。同じ分の2つ目からは後ろに b・c…：^h-261212-0810b/1）');
  const ASP = codes(D.aspects);
  const MOOD = codes(D.moods);
  // 時の相を1つ足す。重ねられるのは .ing.did（続いていた。公開 Issue #102）の順だけ
  const aspect = (was, part, err) => {
    if (!was) return part;
    if (was === 'ing' && part === 'did') return 'ing.did';
    err('時の相が2つある' + (was === 'did' && part === 'ing' ? '。続いていた動き（〜していた）は .ing.did の順に書く（例：(ja"歩く".ing.did ag:ja"二人")）' : ''));
  };
  // 願いと予定は一緒に付けない（公開 Issue #105）
  const wantPlan = (t) => { if (t.mood === 'want' && t.asp === 'plan') throw new Error('.want（〜したい）と .plan（これから〜する）は一緒に付けない。願いなら .want、予定なら .plan だけにする'); };
  const EVS = codes(D.evidence);
  // 未確認の印 !unk（公開 Issue #10）：まだ確かめていない。確かさ・だれは付けない。0%（!guess %0 など）とは別の物で、互いに読み替えない
  const UNK = 'unk';
  const EV_JA = Object.assign(Object.fromEntries(D.evidence.map((e) => [e.code, e.ja])), { [UNK]: '未確認' });
  const MARK_PLACE = 'ここに根拠（!出どころ %確かさ・!unk）は書けない。主張ごとに書けるのは say・ans のいちばん外の and( … ) の項目だけ。ほかは発言の最後に1つ書く';
  // 反対の読み un のある ⬭ の語（un-qu.life+rise → 古い。設計書 14.1 の G7）
  const UN_WORDS = D.words.filter((w) => w.un).map((w) => w.copy);
  const NAME_MARK = Object.fromEntries(D.names.map((x) => [x.code, x.mark]));
  const NAME_KIND = Object.fromEntries(D.names.map((x) => [x.code, x.kind]));
  // 紋（mark）のない名前（決まり6の2。2026-12-14）：名前の枠の中に書く字（名前の字の頭の4字まで。空白は数えない）。紋のある名前は ''
  const NAME_TEXT = Object.fromEntries(D.names.map((x) => [x.code, x.mark ? '' : [...String(x.ja).replace(/\s/g, '')].slice(0, 4).join('')]));
  const nameOpt = (code) => (NAME_TEXT[code] ? { name: 1, nt: NAME_TEXT[code] } : { name: 1 });

  // 値の長さの上限（progress の変換器と同じ）
  const VALUE_MAX = { tm: 64, th: 160, pl: 160, ja: 32, si: 40, chem: 120, math: 120, txt: 160, sign: 40, pic: 40, color: 40, money: 40 };
  // txt"…"＝訳していない文（2026-12-14。設計書 13.1 の G9）
  const VALUE_KEY = { ja: 'quote', si: 'si', chem: 'chem', math: 'math', txt: 'txt' };
  // 図のデータに載せる値の項目
  const VALUE_FIELDS = ['quote', 'txt', 'sign', 'num', 'cmp', 'si', 'chem', 'math', 'ref'];
  // 鍵らしい並び（英字と数字が混ざった20文字以上）は書かない
  const keyLike = (v) => String(v).split(/[^A-Za-z0-9_-]/).some((r) => r.length >= 20 && /[A-Za-z]/.test(r) && /\d/.test(r));
  // 座標 pos"…" を決まった形にそろえる：空白なし・軸の名前は「x:」・x y z の順。名前のない値の軸は推測しない（progress の pos.rs の canonical と同じ）
  const POS_HOW = '座標は数を2つか3つ「,」で区切る（pos"34,-38"）。軸の名前を付けるなら全部に付ける（pos"x:30.2,z:-11.3"）';
  function posCanon(v) {
    if (v.includes('..')) throw new Error('座標に幅「..」は書けない。移動は from:pos"34,-38" to:pos"30,-32" と書く');
    const ps = v.split(',').map((p) => p.trim());
    if (ps.length < 2 || ps.length > 3) throw new Error(POS_HOW);
    const xs = ps.map((p) => {
      const r = /^(?:([xyz])\s*[:=]?\s*)?(-?)([\d.]+)$/.exec(p);
      if (!r) throw new Error('座標の「' + p + '」が読めない。' + POS_HOW + '。軸の名前は x・y・z だけで、単位は付けない');
      if (!/^(0|[1-9]\d*)(\.\d+)?$/.test(r[3])) throw new Error('数「' + r[3] + '」は 17・2.5 の形で書く（頭に 0 を付けない・点は1つ）');
      if (r[3].replace('.', '').length > 12) throw new Error('数は 12 けたまで');
      if (r[2] && /^[0.]+$/.test(r[3])) throw new Error('-0 は書かない（0 と書く）');
      return [r[1] || '', r[2] + r[3]];
    });
    const named = xs.filter((x) => x[0]).length;
    if (named && named !== xs.length) throw new Error('座標の軸の名前は、全部に付けるか、全部に付けない。' + POS_HOW);
    if (named) {
      xs.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
      if (new Set(xs.map((x) => x[0])).size !== xs.length) throw new Error('座標に同じ軸の名前が2つある');
    }
    return xs.map(([a, n]) => (a ? a + ':' : '') + n).join(',');
  }
  const posJa = (v) => '座標(' + v.replaceAll(':', ' ').replaceAll(',', ', ') + ')';
  // 状態 st"…"：小文字の名前1つにそろえる（progress の state.rs の canonical と同じ）。よく使う6つだけ日本語で読む
  const STATE_JA = { busy: '作業中', queued: '順番待ち', running: '実行中', manual: '手動', expired: '期限切れ', unavailable: '利用不可' };
  const MAX_STATE = 40;
  function stateCanon(v) {
    const s = v.trim().toLowerCase();
    if (s === 'unknown' || s === 'unk') throw new Error('分からない状態は st"…" に書かない。発言の根拠を !unk（未確認）にするか、報告の値の欄なら ja"状態":unk と書く');
    if (s.includes('->') || s.includes('→')) throw new Error('状態の変化は1つの値にしない。from:st"queued" to:st"expired" と分けて書く');
    if (!/^[a-z][a-z0-9]*(?:[_-][a-z0-9]+)*$/.test(s)) throw new Error('状態の名前は、英小文字で始まる英小文字・数字を _ か - でつないだもの1つ（st"busy"・st"launch_required"）。文なら txt"…"、日本語の語なら ja"…"');
    if (s.length > MAX_STATE) throw new Error('状態の名前は ' + MAX_STATE + ' 字まで');
    if (keyLike(s)) throw new Error('鍵・ログイン情報らしい文字の並びは書かない');
    return s;
  }
  const stateJa = (v) => (Object.hasOwn(STATE_JA, v) ? STATE_JA[v] + '（' + v + '）' : '状態 ' + v);
  // 操作 op"…"：道具が決めた名前1つ。大文字・小文字は変えない（progress の op.rs の canonical と同じ）
  const MAX_OP = 60;
  function opCanon(v) {
    const s = v.trim();
    if (!s) throw new Error('操作の名前が空。op"observe"・op"browser.observe" のように書く');
    if (/->|[→;,、・]/.test(s)) throw new Error('1つの値に操作は1つ。続けて書くときは [op"launch"; op"observe"] とならべる');
    if (/[()=]/.test(s)) throw new Error('操作の引数は書かない。op"observe" と名前だけにし、相手は th: などの格に分ける');
    if (/^[A-Za-z]:|\/\/|\\|^[\/.~]/.test(s)) throw new Error('操作の名前に URL・ファイルの場所は書かない');
    if (!/^[A-Za-z][A-Za-z0-9]*(?:(?:__|[_.:\/-])[A-Za-z0-9]+)*$/.test(s)) throw new Error('操作の名前は、英字で始まる英数字を _ . : / - でつないだもの1つ（op"observe"・op"browser.observe"）。命令の全文は txt"…"、日本語の語なら ja"…"');
    if (s.length > MAX_OP) throw new Error('操作の名前は ' + MAX_OP + ' 字まで');
    if (/(Error|Exception)$/.test(s)) throw new Error('op"…" は操作の名前だけ。エラーの名前は書かない');
    if (keyLike(s)) throw new Error('鍵・ログイン情報らしい文字の並びは書かない');
    return s;
  }
  // エラー err"…"：道具が返した名前か短い文言（progress の err.rs の canonical と同じ）。大文字・小文字は変えない
  const MAX_ERR = 60;
  function errCanon(v) {
    const s = v.split(' ').filter(Boolean).join(' ');
    if (!s) throw new Error('エラーの名前が空。err"PermissionError"・err"HTTP 502" のように書く');
    if (!/^[A-Za-z0-9 _.:\-\/()#]+$/.test(s)) throw new Error('err"…" は、道具が返した半角の名前か短い文言だけ（err"PermissionError"・err"Bad Gateway"）。説明の文は txt"…"');
    if (s.length > MAX_ERR) throw new Error('エラーは ' + MAX_ERR + ' 字まで。長い文は txt"…" に書く');
    if (/(^|[ (:])\//.test(s)) throw new Error('エラーに URL・ファイルの場所は書かない。エラーの名前だけにする');
    if (!/[A-Za-z]/.test(s)) throw new Error('番号だけのエラーは書かない。err"HTTP 502"・err"exit 1" のように種類を付ける');
    const mix = /^(\S*[^ :]) ([A-Za-z_.]+(?:Error|Exception))$/.exec(s);
    if (mix) throw new Error('操作とエラーを1つの値にしない。(err"' + mix[2] + '" on:th"' + mix[1] + '") と分けて書く');
    if (keyLike(s)) throw new Error('鍵・ログイン情報らしい文字の並びは書かない');
    return s;
  }
  // ID id"…"：前後の空白だけ除く。大文字・小文字と頭の 0 は変えない（progress の id.rs の canonical と同じ）
  const MAX_ID = 60, ID_MIXED = 8, ID_CASES = ['th', 'on', 'with', 'of', 'is', 'from', 'to', 'than'];
  const KEY_HEAD = ['sk-', 'sk_', 'pk_', 'rk_', 'ghp_', 'gho_', 'ghs_', 'ghu_', 'ghr_', 'github_pat_', 'glpat-', 'xoxa-', 'xoxb-', 'xoxp-', 'xoxr-', 'xoxs-', 'xapp-', 'AKIA', 'ASIA', 'AIza'];
  // 鍵らしい並び。ほかの値（keyLike）と違い、- と _ の区切りごとに見る
  function idKeyLike(s) {
    const mixed = (x) => /[A-Za-z]/.test(x) && /\d/.test(x);
    if (s.length >= 12 && KEY_HEAD.some((k) => s.startsWith(k))) return true;
    return s.length >= 20 && mixed(s) && s.split(/[-_]/).some((p) => p.length >= 20 || (p.length > ID_MIXED && mixed(p)));
  }
  function idCanon(v) {
    const s = v.trim(), ps = s.split('-');
    if (!s) throw new Error('ID が空。id"m-0042" のように書く');
    if (/->|[→;,、・\s]/.test(s)) throw new Error('1つの値に ID は1つ。続けて書くときは [id"m-0042"; id"m-0043"] とならべる');
    if (!/^[A-Za-z0-9]+(?:[-_][A-Za-z0-9]+)*$/.test(s)) throw new Error('ID は半角の英数字を - か _ でつないだもの1つ（id"m-0042"）。何の ID かは外に書く（id"m-0042" of:ja"試合"）');
    if (s.length > MAX_ID) throw new Error('ID は ' + MAX_ID + ' 字まで');
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new Error('日付は ID でなく tm"…" で書く');
    if (/^0\d+-\d+-\d+$/.test(s) && ps.every((p) => p.length >= 2 && p.length <= 4) && [10, 11].includes(ps.join('').length)) throw new Error('電話番号らしい並びは書かない');
    if (/^0[5789]0\d{8}$/.test(s)) throw new Error('電話番号らしい並びは書かない');
    if (/^t-\d{6}-\d{3,}$/.test(s)) throw new Error('依頼の番号は th.take"' + s + '" と書く');
    if (idKeyLike(s)) throw new Error('鍵・ログイン情報と見分けられない長い並びは書かない。ID なら頭の8字だけ書く（id"bb5d4d6f"）');
    return s;
  }
  // 相手 ag"…"：登録されていない相手の名前1つ（progress の agent.rs の canonical と同じ）
  const MAX_AGENT = 40;
  // 比べる形：全角の英数字は半角に、大文字は小文字に、空白・_・-・・ は除く
  const agentFold = (v) => v.replace(/[\uff01-\uff5e]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/[\s_\-・]/g, '').toLowerCase();
  const isAgent = (t) => !!t && t.kind === 'ag' && t.value != null;
  function agentCanon(v) {
    const s = v.trim(), no = (m) => { throw new Error('ag"' + s + '"：' + m); };
    if (!s) throw new Error('ag"…" の名前が空');
    if (/[@＠]/.test(s)) no('@ は書かない（登録済みの相手は @名前。メールアドレスは書かない）');
    if (/[\/\\]/.test(s)) no('URL・ファイルの場所は pl"…" に書く');
    if (/->|[→;,、，"。]/.test(s)) no('1つの値に相手の名前を1つだけ書く。何人も書くときはならび [ag"A"; ag"B"]');
    if ([...s].length > MAX_AGENT) throw new Error('ag"…" の名前は ' + MAX_AGENT + ' 文字まで');
    if (!/\p{Alphabetic}/u.test(s)) no('字のある名前を書く');
    const n = D.names.find((x) => [x.code, x.ja, x.en].some((y) => agentFold(String(y)) === agentFold(s)));
    if (n) no('登録済みの名前なので @' + n.code + ' と書く');
    if (keyLike(s)) throw new Error('鍵・ログイン情報らしい文字の並びは書かない');
    return s;
  }
  // 論理語（9.13）と入れ子の上限（progress の変換器と同じ）
  const LOGIC = ['not', 'and', 'or', 'then', 'if', 'all', 'some'];
  const MAX_DEPTH = 4, MAX_ITEMS = 6;
  // 依頼（req）のいちばん外の and・then だけ12個まで（公開 Issue #20）
  const MAX_REQ_ITEMS = 12;
  // then の図は6つごとに次の段へ折り返す（段のあいだに矢印と番号）
  const THEN_ROW = 6, THEN_ROW_GAP = 56;
  // ならび（G3）：2〜12個、図で見せるのは3つまで（4つ目からは「ほか n」）。名札（G2）の名前は12字まで
  const MAX_LIST = 12, LIST_SHOW = 3, MAX_TAG = 12, LIST_W = 170;
  const isAsk = (n) => !!n && n.nt === 'e' && (n.op === '?' || n.op === '?or');
  // 問いの穴（N4 回B。2026-12-18〜。設計書 15.3）：答えの種類と読み。?ac・?qu は入れない（15.5）。1つの発言に MAX_HOLES まで
  const HOLE_KINDS = { ag: 'だれ', th: '何', pl: 'どこ', tm: 'いつ' };
  const MAX_HOLES = 2;
  const HOLE_YES_NO = '穴のある問い（?ag など）には yes・no で答えない。穴を埋めた節で答える。分からなければ unk';
  function holeLabel(t) {
    if (!t.kind) return '？';
    if (t.stroke) return 'どの' + (WORD_JA[t.kind + '.' + t.stroke + (t.sub ? '+' + t.sub : '')] || '');
    return HOLE_KINDS[t.kind] || '？';
  }
  // 依頼の優先度（公開 Issue #46）：写し（progress の依頼の表の priority と同じ名前）と日本語。辞書の格ではなく、ok: と同じ依頼全体の欄
  const PRIO_JA = { high: '高', normal: '通常', low: '低' };
  const isPrio = (v) => Object.prototype.hasOwnProperty.call(PRIO_JA, v);
  // 依頼の中止条件（公開 Issue #15）：項目は、いちばん外の or( … ) の中身。1つでも当てはまれば中止
  const stopItems = (u) => (!u.stop ? [] : u.stop.nt === 'e' && u.stop.op === 'or' ? u.stop.items : [u.stop]);
  const STOP_PLACE = 'stop:（中止条件）は依頼（req）全体に1つだけ書ける。中身が1つなら ( … ) の中、式なら式の前に書く（req @Dots (ac.rise th:@progress stop:(@KAGARI is:st"busy"))・req @Dots stop:(@KAGARI is:st"busy") and(…; …)）';
  // 中止条件に書けない形があれば、その断り。受け手が項目ごとに「はい・いいえ」で答えられる形だけ
  function stopProblem(n, top) {
    const odd = (t) => !!t && (!!t.tag || !!t.hole || !!t.var || (!!t.clause && !!stopProblem(t.clause, false)) || odd(t.of) || (t.list || []).some(odd));
    if (n.nt === 'e') {
      if (!(n.op === 'and' || n.op === 'not' || (top && n.op === 'or'))) return 'stop:（中止条件）の中で使えるのは、いちばん外の or( … ) と、項目の中の and( … )・not( … ) だけ（if・then・all・some・中の or は書けない）';
      return n.items.map((x) => stopProblem(x, false)).find(Boolean) || '';
    }
    const h = n.head;
    if (h.clause) return 'stop:（中止条件）のかっこは1重で書く（stop:(@KAGARI is:st"busy")）';
    if (odd(h) || n.cases.some((c) => odd(c.v))) return 'stop:（中止条件）には、名札 $・問いの穴・〜するか・if などを書けない（受け手が、はい・いいえ で答えられる節だけ）';
    const act = h.quote != null || (!!h.stroke && h.value == null && (h.kind === 'ac' || h.kind === 'qu'));
    return n.cases.length || act ? '' : 'stop:（中止条件）は「何が・どうなら」を節で書く（stop:(@KAGARI is:st"busy")）。名前や物だけでは、どうなったら中止かが分からない';
  }
  const caseIdx = (c) => CASES.indexOf(c);
  // 格でない語を書いたときの候補（公開 Issue #66。設計書 17.24。progress の case_hints と同じ）：言い換え → つづりの近い格 → 値の形に合う格
  const CASE_JA = Object.fromEntries(D.cases.map((c) => [c.code, c.ja]));
  const CASE_ALIASES = { who: ['ag'], agent: ['ag'], what: ['th'], obj: ['th'], object: ['th'], where: ['at'], place: ['at'], in: ['at'], when: ['t'], date: ['t'], time: ['t'], tm: ['t', 'by'], deadline: ['by'], due: ['by'], because: ['why'], reason: ['why'], count: ['n'], num: ['n'], about: ['on'], using: ['with'], goal: ['for'], purpose: ['for'] };
  function distance(a, b) {
    let row = Array.from({ length: b.length + 1 }, (_, k) => k);
    for (let x = 0; x < a.length; x++) {
      const next = [x + 1];
      for (let y = 0; y < b.length; y++) next.push(Math.min(row[y] + (a[x] !== b[y] ? 1 : 0), row[y + 1] + 1, next[y] + 1));
      row = next;
    }
    return row[b.length];
  }
  function caseHints(word, value) {
    word = word.toLowerCase();
    if (word === 'of' || word === 're') return [];
    if (CASES.includes(word)) return [word];
    if (Object.prototype.hasOwnProperty.call(CASE_ALIASES, word)) return CASE_ALIASES[word];
    if (word) {
      const near = CASES.map((c) => [distance(word, c), c]).filter(([d, c]) => d <= 1 || (d === 2 && word.length >= 4 && c.length >= 3));
      near.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1));
      if (near.length) return near.slice(0, 3).map((x) => x[1]);
    }
    const first = value.replace(/^[~<>=-]+/, '')[0] || '';
    if (/\d/.test(first)) return ['n', 'times'];
    if (!first) return [];
    if (value.startsWith('tm')) return ['t', 'by', 'until'];
    if (value.includes('si"')) return ['dur', 'took', 'n'];
    if (value.startsWith('pl')) return ['at', 'to', 'from'];
    if (value.startsWith('qu.')) return ['is'];
    if (first === '@') return ['ag', 'th', 'to'];
    return /[a-z^$[(]/.test(first) ? ['th', 'on', 'with'] : [];
  }
  // 格が読めない所の断り。rest は残りの写し、cases はもう読んだ格
  function caseHelp(rest, cases) {
    const word = /^\w*/.exec(rest)[0], next = rest[word.length];
    const upto = (from) => [...rest.slice(from)].slice(0, 24).join('').replace(/[\s;)][^]*$/, '');
    const fresh = (c) => !cases.some((x) => x.c === c);
    if (next === '：' && CASES.includes(word)) return '格が読めない。「：」は半角の : で書く（' + word + ':）';
    if (next !== ':' || !word) {
      const v = upto(0), list = caseHints('', v).filter(fresh).map((c) => c + ':' + v + '（' + CASE_JA[c] + '）');
      return '格が読めない。語の前に格を付けて「格:語」と書く。書き方の候補：' + (list.join('・') || 'th:th.link・at:@progress');
    }
    if (word === 'of') return '格が読めない。of: は、かかる語のすぐ後に書く（th:th.part of:@progress）';
    if (word === 're') return '格が読めない。re:^番号 は、中身のかっこの外に書く';
    const list = caseHints(word, upto(word.length + 1)).filter(fresh).map((c) => c + ':（' + CASE_JA[c] + '）');
    return '格が読めない。「' + word + ':」という格はない。' + (list.length ? '書き方の候補：' + list.join('・') + '。' : '') + '使える格は ' + CASES.join('・');
  }
  // 発言を読み終えた後に残った字の断り（progress の extra_help と同じ）
  function extraHelp(rest, u) {
    if (/^\/?\s*#\d/.test(rest)) return '余分な文字がある。発言は1行に1つで、次の発言は行を変えて「#番号」から書く（送るときは1回に1つ）';
    const word = /^\w*/.exec(rest)[0], named = !!word && rest[word.length] === ':';
    if (named && u.expr && CASES.includes(word)) return '余分な文字がある。発言全体の格（by: など）は式の前に書く（req @Dots by:tm"2026-12-12" and( … )）';
    const place = u.expr ? '式の前に書く（req @Dots by:tm"2026-12-12" and( … )）' : '中身のかっこの中に書く（(ac.eye th:th.link)）';
    const say = () => {
      if (named) {
        if (word === 'of') return 'of: は、かかる語のすぐ後に書く（th:th.part of:@progress）';
        if (word === 're') return 're:^番号 は1つだけ書く';
        if (word === 'ok' || word === 'took') return word + ': は、中身のかっこのすぐ後ろ（!出どころ・re: より前）に書く';
        if (word === 'is' && rest[3] === '{') return 'is:{…} は、中身のかっこのすぐ後ろ（!出どころ・re: より前）に書く';
        if (word === 'prio' || CASES.includes(word)) return word + ': は、' + place;
        const list = caseHints(word, /^\S*/.exec(rest.slice(word.length + 1))[0]).map((c) => c + ':（' + CASE_JA[c] + '）');
        return '「' + word + ':」という格はない。' + (list.length ? '書き方の候補：' + list.join('・') + '。' : '') + '格は、' + place;
      }
      if (rest[0] === '(') return '中身のかっこは1つだけ。2つ以上のことは and(…; …) で書く';
      if (rest[0] === ')') return '「)」が多い';
      if (rest[0] === '@') return '宛先（@名前）は、働きのすぐ後に1つだけ書く（req @Dots (…)）';
      if (rest[0] === '!' && !u.ev && u.cert != null) return '出どころは確かさの前に書く（!see %100）';
      if (rest[0] === '!' || rest[0] === '%') return '出どころと確かさは、最後に1組だけ書く（!see %100）';
      return '中身の後ろに書けるのは、順に ok:（依頼）か is:{…}・took:（報告）、!出どころ %確かさ、re:^番号 だけ';
    };
    return '余分な文字がある。' + say();
  }
  const sortCases = (cs) => [...cs].sort((a, b) => caseIdx(a.c) - caseIdx(b.c));

  // ---- 写し → 構文 ----
  // 節＝{ nt: 'c', head, cases }、式＝{ nt: 'e', op, v: { x, k } | null, items }。節の値は語の clause に入る
  function parseOne(s, tags) {
    tags = tags || [];
    let i = 0, depth = 0;
    const vars = [], notes = [];
    // prio: を書ける所（依頼全体の格の並び）を読み始めるときだけ true。その並びが受け取って false に戻す
    let prioTop = false, prio = null, stopIf = null;
    let marks = null; // 主張ごとの根拠を読むあいだだけ配列（項目と同じ数。書いていない項目は null）
    const err = (m) => { throw new Error(m + '（' + (i + 1) + '文字目：' + s.slice(i, i + 16) + '）'); };
    const ws = () => { while (i < s.length && /\s/.test(s[i])) i++; };
    const m = (re) => { re.lastIndex = i; const r = re.exec(s); if (r && r.index === i) { i += r[0].length; return r; } return null; };
    // 参照（^ の後）：^3・^3.1、ほかの囲み ^h-261212-0810/3、progress のほかのスレッド ^t-12/3
    const refn = () => {
      let pre = '';
      if (s.startsWith('h-', i) || s.startsWith('t-', i)) {
        const st = i;
        const b = m(/[A-Za-z0-9-]+/y)[0];
        const e = refBaseError(b);
        if (e) { i = st; err(e); }
        if (s[i] !== '/') err('^' + b + ' の後に /発言の番号がない（^' + b + '/3）');
        i++;
        pre = b + '/';
      }
      const r = m(/\d+(?:\.\d+)*/y);
      if (!r) err('^ の後に発言の番号がない');
      return pre + r[0];
    };
    const logicAhead = () => LOGIC.find((op) => s.startsWith(op + '(', i));
    const enter = () => { if (++depth > MAX_DEPTH) err('式と節の値の入れ子は ' + MAX_DEPTH + ' 重まで'); };
    // ならび・「〜するか」・名札の後に of: は付けない
    const noOf = (what) => { const save = i; ws(); if (s.startsWith('of:', i)) err(what + 'に of: は付けない'); i = save; };
    const noListHead = (t) => { if (t.list) err('ならびは述語にしない（格の値・of: の先に書く）'); };
    // 名札の名前（$ の後）：英小文字で始まる英小文字・数字 1〜12字
    const tagName = () => { const r = m(/[a-z0-9]+/y); if (!r || r[0].length > MAX_TAG || !/^[a-z]/.test(r[0])) { if (r) i -= r[0].length; err('名札は $ ＋英小文字で始まる英小文字・数字 1〜' + MAX_TAG + '字（$pr）'); } return r[0]; };
    function expr(reqTop) {
      const op = logicAhead();
      if (!op) err('論理語（not・and・or・then・if・all・some）が読めない');
      i += op.length + 1;
      enter();
      let v = null;
      if (op === 'all' || op === 'some') {
        ws();
        const r = m(/[a-z]+/y);
        if (!r || r[0].length !== 1) err(op + ' の後は x:種類（変数は英小文字1字）');
        if (vars.some((x) => x.x === r[0])) err('変数 ' + r[0] + ' はもう使っている（入れ子では別の字にする）');
        if (s[i] !== ':') err(op + ' の変数の後に「:種類」がない');
        i++;
        const k = term();
        if (!k.kind || k.value != null || k.sign || k.clause || k.var) err('変数の種類は語（外の形.画）で書く');
        ws();
        if (s[i] !== ';') err(op + '(x:種類; 中身) の「;」がない');
        i++;
        v = { x: r[0], k };
        vars.push(v);
      }
      const items = [];
      for (;;) {
        items.push(node());
        ws();
        if (depth === 1 && marks) { marks.push(mark(true)); ws(); }
        if (s[i] === ';') { i++; continue; }
        if (s[i] === ')') { i++; break; }
        if (s[i] === '!') err(MARK_PLACE);
        err(op + '( … ) の「;」か「)」がない');
      }
      if (v) vars.pop();
      depth--;
      const n = items.length;
      const max = reqTop && (op === 'and' || op === 'then') ? MAX_REQ_ITEMS : MAX_ITEMS;
      const ok = op === 'not' || op === 'all' || op === 'some' ? n === 1 : op === 'if' ? n === 2 || n === 3 : n >= 2 && n <= max;
      if (!ok) throw new Error(op + '( … ) の中身は ' + (op === 'if' ? '2つか3つ（条件; 結果; そうでないとき）' : op === 'not' || op === 'all' || op === 'some' ? '1つ' : '2〜' + max + '個') + '（今は ' + n + '個）');
      return { nt: 'e', op, v, items };
    }
    // 根拠1つ：!出どころ[(だれ)] %確かさ ・ !unk。なければ null。each は主張ごと（確かさまで要る）
    function mark(each) {
      const st = i;
      if (s[i] !== '!') return null;
      i++;
      const r = m(/[a-z]+/y), k = { ev: r ? r[0] : '' };
      if (k.ev === UNK) {
        const end = i;
        ws();
        if (s[i] === '(' || s[i] === '%') err('!unk（未確認）には、だれ・確かさを付けない（0% と見積もったなら !guess %0 のように書く）');
        i = end;
        return k;
      }
      if (!EVS.includes(k.ev)) err('出どころ「' + k.ev + '」はない');
      if (s[i] === '(') {
        const e = s.indexOf(')', i);
        if (e < 0) err('出どころの「)」がない');
        const who = s.slice(i + 1, e).trim();
        i = e + 1;
        if (!whoTerm(who)) err('出どころのだれ「' + who + '」が読めない（名前か語）');
        k.who = who;
      }
      ws();
      const c = certainty();
      if (c != null) k.cert = c;
      else if (each) { i = st; err('主張ごとの根拠には、出どころと確かさ（%0〜100）の両方が要る（まだ確かめていないなら !unk）'); }
      return k;
    }
    // %0〜100。なければ null
    function certainty() {
      if (s[i] !== '%') return null;
      i++;
      const r = m(/\d+/y);
      if (!r || +r[0] > 100) err('確かさは %0〜100（まだ確かめていないなら、確かさを書かずに !unk）');
      return +r[0];
    }
    // 発言の中身の式。say・ans のいちばん外が and( … ) なら、項目ごとの根拠も読む。書くなら全部の項目に（抜けた項目を、隣や全体の根拠で補わない）
    function claims(u) {
      if ((u.act === 'say' || u.act === 'ans') && logicAhead() === 'and') marks = [];
      const e = expr(u.act === 'req');
      const ms = marks || [];
      marks = null;
      if (ms.some(Boolean)) {
        const k = ms.findIndex((x) => !x);
        if (k >= 0) throw new Error((k + 1) + 'つ目の主張に根拠がない。主張ごとに書くなら、全部の項目に付ける（まだ確かめていないなら !unk）');
        u.marks = ms;
      }
      return e;
    }
    // 式の中身：式か、かっこなしの節
    function node() {
      ws();
      if (logicAhead()) return expr();
      const head = term();
      noListHead(head);
      return { nt: 'c', head, cases: casesUntil(';)!') };
    }
    // 格:語 を、止まる字の手前まで読む
    function casesUntil(stop) {
      const cases = [], top = prioTop;
      prioTop = false;
      for (;;) {
        ws();
        if (s.startsWith('prio:', i)) { priority(top); continue; }
        if (s.startsWith('stop:', i)) { stopCond(top); continue; }
        if (i >= s.length || stop.includes(s[i]) || logicAhead()) return cases;
        const st = i, r = m(/([a-z]+):/y);
        if (!r || !CASES.includes(r[1])) { i = st; err(s.startsWith('ok:', i) ? 'ok:（完了条件）は、中身のかっこの外（後ろ）に書く' : caseHelp(s.slice(i), cases)); }
        if (cases.some((c) => c.c === r[1])) { i = st; err('同じ格 ' + r[1] + ': が2つある'); }
        if (r[1] === 'is' && s[i] === '{') { i = st; err('報告の値 is:{ラベル:値; …} は、中身のかっこの外（後ろ）に書く（say (ac.eye.did th:@progress) is:{ja"得点":1200} !test %100）'); }
        cases.push({ c: r[1], v: term() });
      }
    }
    // prio:high・normal・low。top は依頼全体の格の並びか
    function priority(top) {
      if (!top) err('prio:（優先度）は依頼（req）全体に1つだけ書ける。中身が1つなら ( … ) の中、式なら式の前に書く（req @Dots prio:high and(…; …)）。報告で伝えるなら (ja"優先度" is:ja"高")');
      if (prio != null) err('同じ格 prio: が2つある');
      const st = i;
      i += 5;
      const v = m(/\w*/y)[0];
      if (!isPrio(v) || (i < s.length && !/[\s()]/.test(s[i]))) { i = st; err('prio:（優先度）は prio:high（高）・prio:normal（通常）・prio:low（低）のどれかで書く'); }
      prio = v;
    }
    // stop:( … )。top は依頼全体の格の並びか
    function stopCond(top) {
      if (!top) err(STOP_PLACE);
      if (stopIf) err('stop:（中止条件）が2つある。条件がいくつもあるときは stop:(or(…; …)) の1つにまとめる');
      const st = i;
      i += 5;
      ws();
      if (s[i] !== '(') { i = st; err('stop:（中止条件）の中身はかっこで囲む（stop:(@KAGARI is:st"busy")・stop:(or(…; …))）'); }
      const b = ++i, n = node();
      ws();
      if (s[i] === '!') err('stop:（中止条件）には、根拠（!出どころ %確かさ）を書けない。当てはまるかは、受け手が始める前に確かめる');
      if (s[i] !== ')') err('stop:( … ) の「)」がない');
      const why = stopProblem(n, true), body = s.slice(b, i++);
      if (why) { i = st; err(why); }
      // 格の付け方・値の決まりは、同じ中身の問いとして読んで確かめる（決まりを2か所に持たない）
      parseOne('#1 ask ' + (n.nt === 'e' ? body : '(' + body + ')'), []);
      stopIf = n;
    }
    // 引用の中身を、閉じる " まで読む（開く " は読んだあと）。twice なら "" は字の " 1つ（公開 Issue #27。\ は字のまま）
    const quoted = (twice, m) => {
      let v = '';
      for (; i < s.length && s[i] !== '\n'; i++) {
        if (s[i] === '"') {
          if (!(twice && s[i + 1] === '"')) { i++; return v; }
          i++;
        }
        v += s[i];
      }
      err(m);
    };
    function term() {
      ws();
      let t, r;
      if (s[i] === '[') {
        // ならび（G3）：語を ; で区切る。2〜12個。中にならび・節・式は入れない
        i++;
        const items = [];
        for (;;) {
          const it = term();
          if (it.hole) err('ならびの中に問いの穴（?）は書かない');
          if (it.list || it.clause) err('ならびの中にならび・節・式は入れない（語だけ）');
          items.push(it);
          ws();
          if (s[i] === ';') { i++; continue; }
          if (s[i] === ']') { i++; break; }
          err('[ … ] の「;」か「]」がない');
        }
        if (items.length < 2 || items.length > MAX_LIST) throw new Error('ならび [ … ] の中身は 2〜' + MAX_LIST + '個（今は ' + items.length + '個）');
        noOf('ならび');
        return { list: items };
      }
      if (s[i] === '?' && !s.startsWith('?(', i) && !s.startsWith('?or(', i)) {
        // 問いの穴（N4 回B。2026-12-18〜。設計書 15.3）：?ag だれ・?th 何・?pl どこ・?tm いつ、? ＋辞書にある語＝どの〜（?pl.part）、
        // ? だけ＝n:?（何件）・why:?（なぜ）。書ける所と数は、発言を読み終えてから確かめる（progress の変換器と同じ）
        i++;
        const t = { hole: true };
        const hm = m(/[a-z]+/y);
        if (hm) {
          if (!HOLE_KINDS[hm[0]]) { i -= hm[0].length; err('穴の答えの種類は ?ag（だれ）・?th（何）・?pl（どこ）・?tm（いつ）か、その種類の辞書にある語（?pl.part＝どの枝）。? だけは n:?（何件）と why:?（なぜ）'); }
          t.kind = hm[0];
          const sm = m(/\.([a-z]+)(?:\+([a-z]+))?/y);
          if (sm) {
            if (!D.words.some((w) => w.copy === t.kind + '.' + sm[1] + (sm[2] ? '+' + sm[2] : ''))) err('「どの〜」の穴は、辞書にある語だけ（?pl.part＝どの枝・?tm.voice＝どのセッション）');
            t.stroke = sm[1]; if (sm[2]) t.sub = sm[2];
          }
        }
        if (/[."\-+]/.test(s[i] || '')) err('問いの穴（?）に値・相・接辞は付けない');
        noOf('問いの穴（?）');
        return t;
      }
      if (s.startsWith('?(', i) || s.startsWith('?or(', i)) {
        // 「〜するか」（G4）：?( 項目 ) は1つ、?or( 項目; … ) は 2〜6個。項目は節か式。値としてだけ書ける
        const or = s.startsWith('?or(', i);
        i += or ? 4 : 2;
        enter();
        const items = [];
        for (;;) {
          items.push(node());
          ws();
          if (s[i] === ';') { i++; continue; }
          if (s[i] === ')') { i++; break; }
          err(or ? '?or( … ) の「;」か「)」がない' : '?( … ) の「)」がない');
        }
        depth--;
        if (or && (items.length < 2 || items.length > MAX_ITEMS)) throw new Error('?or( … ) の中身は 2〜' + MAX_ITEMS + '個（今は ' + items.length + '個）');
        if (!or && items.length !== 1) throw new Error('?( … ) の中身は 1つ（今は ' + items.length + '個。どれかを問うなら ?or( … )）');
        noOf('?( … )');
        return { clause: { nt: 'e', op: or ? '?or' : '?', v: null, items } };
      }
      if (s[i] === '$') {
        // 名札を使う（G2）：この写しの中で、前に def $名札 : 語 と定義したもの。語は「中身の写し＋名札の名前」で持つ
        const st = i;
        i++;
        const name = tagName();
        const b = tags.find((x) => x.name === name);
        if (!b) { i = st; err('名札 $' + name + ' はまだ定義していない（同じ写しの中で、使う前に #n def $' + name + ' : 語 と書く）'); }
        noOf('名札');
        return Object.assign({}, b.body, { tag: name });
      }
      // 数・量の頭の印（約・比べる）。すぐ後は数か si"…"
      const cm = m(/<=|>=|[~<>]|max:|min:|avg:/y), cmp = cm ? cm[0] : null;
      if (cmp && !/^(-?\d|si"|money")/.test(s.slice(i, i + 6))) err(cmp + ' は数か量 si"…" のすぐ前に1つだけ付ける');
      if (s[i] === '(') {
        i++; ws();
        // 式を値にする（why:(not(ac.take))）。かっこは式を値にするだけなので、深さは式の1重だけ数える
        if (logicAhead()) { const e = expr(); ws(); if (s[i] !== ')') err('「)」がない'); i++; return { clause: e }; }
        t = term(); ws();
        if (s[i] !== ')') {
          // かっこの中に of: 以外の格があれば、節を値にしたもの（th:(ac.link ag:@Codex)）
          if (t.clause || t.var) err('「)」がない');
          noListHead(t);
          enter();
          const cases = casesUntil(')');
          depth--;
          if (s[i] !== ')') err('「)」がない');
          i++;
          return { clause: { nt: 'c', head: t, cases } };
        }
        i++;
      }
      else if ((r = m(/@([A-Za-z]\w*)/y))) t = { name: r[1] };
      else if (s[i] === '^') { i++; t = { ref: refn() }; }
      else if (m(/id"/y)) {
        // ID（公開 Issue #63）。中ではものの値に印 id_value を付けて持つ
        const st = i, v = quoted(false, 'id" の ID が " で閉じていない');
        if (cmp) err(cmp + ' は ID に付けない');
        try { t = { kind: 'th', value: idCanon(v), id_value: true }; } catch (e) { i = st; err(e.message); }
      }
      else if (m(/pos"/y)) {
        // 座標（公開 Issue #39）。中では場所の値に印 pos を付けて持つ
        const st = i, v = quoted(false, 'pos" の座標が " で閉じていない');
        if (cmp) err(cmp + ' は座標に付けない');
        try { t = { kind: 'pl', value: posCanon(v), pos: true }; } catch (e) { i = st; err(e.message); }
      }
      else if (m(/op"/y)) {
        // 操作（公開 Issue #57）。中ではものの値に印 opn を付けて持つ
        const st = i, v = quoted(false, 'op" の操作が " で閉じていない');
        if (cmp) err(cmp + ' は操作に付けない');
        try { t = { kind: 'th', value: opCanon(v), opn: true }; } catch (e) { i = st; err(e.message); }
      }
      else if (m(/ag"/y)) {
        // 登録されていない相手（公開 Issue #61）。外の形 ag の値
        const st = i, v = quoted(true, 'ag" の名前が " で閉じていない');
        if (cmp) err(cmp + ' は相手に付けない');
        try { t = { kind: 'ag', value: agentCanon(v) }; } catch (e) { i = st; err(e.message); }
      }
      else if (m(/st"/y)) {
        // 状態（公開 Issue #55）。中ではものの値に印 st を付けて持つ
        const st = i, v = quoted(false, 'st" の状態が " で閉じていない');
        if (cmp) err(cmp + ' は状態に付けない');
        try { t = { kind: 'th', value: stateCanon(v), st: true }; } catch (e) { i = st; err(e.message); }
      }
      else if (m(/err"/y)) {
        // エラー（公開 Issue #56）。中ではものの値に印 err を付けて持つ
        const st = i, v = quoted(false, 'err" のエラーが " で閉じていない');
        if (cmp) err(cmp + ' はエラーに付けない');
        try { t = { kind: 'th', value: errCanon(v), err: true }; } catch (e) { i = st; err(e.message); }
      }
      else if ((r = m(/(tm|th|pl|ja|si|money|chem|math|txt|sign|pic|color)"/y))) {
        const k = r[1];
        const st = i;
        const v = quoted(k === 'th' || k === 'pl' || k === 'txt', k + '" の値が " で閉じていない');
        if (k !== 'tm' && !v.trim()) err(k + '" の値が空');
        if (k === 'txt' && [...v].length > VALUE_MAX.txt) err('txt" の文は 1つ ' + VALUE_MAX.txt + ' 文字まで。長い報告は文ごとに分けて並べる（is:[txt"…"; txt"…"]。' + MAX_LIST + '個まで）。発言は1つのままでよい');
        if ([...v].length > VALUE_MAX[k]) err('値は ' + VALUE_MAX[k] + ' 文字まで');
        if (keyLike(v)) err('鍵・ログイン情報らしい文字の並びは書かない');
        if (k === 'ja' && /\s/.test(v)) err('引用の語は空白なしの1語');
        if (k === 'pic') {
          // ふだんの物の絵。日本語・英語の名前でも受けて、鍵に寄せる。外の形は表の種類から決まる
          let z; try { z = PIC.resolve(v); } catch (e) { i = st; err(e.message); }
          t = { kind: z.kind, sign: PIC.PRE + z.key };
        } else if (k === 'color') {
          let z; try { z = COLOR.resolve(v); } catch (e) { i = st; err(e.message); }
          t = { kind: z.kind, sign: COLOR.PRE + z.key };
        } else if (k === 'money') {
          try { t = { si: moneyCanon(v) }; } catch (e) { i = st; err(e.message); }
        } else if (k === 'si' && isMoney(v.trim().toUpperCase().replace(/^(-?[\d.]+)(?=[A-Z])/, '$1 '))) {
          i = st; err('お金は量の値 si でなく、お金の値で書く：money"' + moneyCanon(v) + '"');
        } else if (k === 'sign') {
          // 国・地域の記号は標準の鍵に寄せる。外の形は表の種類から決まる
          let z; try { z = SIGN.resolve(v); } catch (e) { i = st; err(e.message); }
          if (z.note) notes.push(z.note);
          t = { kind: z.kind, sign: z.key };
        } else t = VALUE_KEY[k] ? { [VALUE_KEY[k]]: v } : { kind: k, value: v };
        if (cmp) { if (!/\d/.test(v)) err('約・比べる印は、数のある量に付ける'); t.cmp = cmp; }
        if (k === 'ja') {
          // 引用の語にも相・気持ち・-able が付く（ja"歩く".did。progress の変換器の N3-2 と同じ。公開 Issue #110）
          while (s[i] === '.') {
            i++;
            const pm = m(/[a-z]+/y);
            const part = pm ? pm[0] : '';
            if (ASP.includes(part)) { t.asp = aspect(t.asp, part, err); wantPlan(t); }
            else if (MOOD.includes(part)) { if (t.mood) err('気持ちの相が2つある'); t.mood = part; wantPlan(t); }
            else { i -= part.length + 1; err('引用の語に付けられるのは時の相・気持ちの相・-able だけ'); }
          }
          if (s.startsWith('-able', i)) { i += 5; t.able = true; }
        }
      } else if ((r = m(/-?\d+(\.(?!\.)[\d]*)*(?=\.\.)/y))) {
        // 数の幅 3..12（2026-12-26。設計書 17.10。公開 Issue #38。progress と同じ）：両端を含む。左 < 右
        const one = (v) => /^-?(0|[1-9]\d*)(\.\d+)?$/.test(v) && !/^-[0.]+$/.test(v) && v.replace(/[-.]/g, '').length <= 12;
        i += 2;
        const b = (m(/-?\d+(\.\d+)?/y) || [''])[0];
        if (cmp) err('数の幅（3..12）に、頭の印（~・<=・max: など）は付けない');
        if (!one(r[0]) || !one(b) || !(Number(r[0]) < Number(b)) || s[i] === '.' || s[i] === '/') err('数の幅は、小さい数から大きい数へ 3..12 の形で書く（両端を含む）');
        t = { num: r[0] + '..' + b };
      } else if ((r = m(/-?[\d.]+/y))) {
        if (!/^-?(0|[1-9]\d*)(\.\d+)?$/.test(r[0]) || /^-[0.]+$/.test(r[0])) err('数「' + r[0] + '」は 17・2.5 の形で書く（頭に 0 を付けない・点は1つ）');
        if (r[0].replace(/[-.]/g, '').length > 12) err('数は 12 けたまで');
        if (/[〜～~]/.test(s[i] || '')) err('数の幅は「〜」でなく .. で書く（3..12）');
        t = { num: r[0] };
        if (s[i] === '/') {
          // 割合 6/16（2026-12-26。設計書 17.9。公開 Issue #37。progress の check_ratio と同じ）：0 以上の整数 / 1 以上の整数。前の数は後の数まで
          i++;
          if (cmp || r[0][0] === '-') err('割合（6/16）には、- や ~・<=・max: などの印を付けない');
          const b = (m(/[\d.]+/y) || [''])[0];
          if (s[i] === '/') err('割合は 6/16 のように、/ を1つだけ書く（日付なら tm"2026-12-13"）');
          const whole = /^\d+$/.test(r[0]) && /^[1-9]\d{0,11}$/.test(b);
          // 前後が逆のときは、入れ替えた形まで言う（公開 Issue #66）
          if (!whole || Number(r[0]) > Number(b)) err('割合は 6/16 の形で書く（0 以上の整数 / 1 以上の整数。前の数は後の数まで。日付なら tm"2026-12-13"）' + (whole ? '。書き方の候補：' + b + '/' + r[0] : ''));
          t = { num: r[0] + '/' + b };
        }
        if (cmp) t.cmp = cmp;
      } else if ((r = m(/(re-|un-)?([a-z]+)((?:\.[a-z]+(?:\+[a-z]+)?)*)(-able|-er)?/y))) {
        const pre = r[1] ? r[1].slice(0, 2) : null;
        r = [r[0], r[2], r[3], r[4]];
        // all・some の変数（英小文字1字。外の形は2字なので取り違えない）
        if (!pre && r[1].length === 1 && !r[2] && !r[3]) {
          const b = [...vars].reverse().find((x) => x.x === r[1]);
          if (!b) { i -= 1; err('変数 ' + r[1] + ' は all(x:種類; …)・some(…) の中だけで使える'); }
          return { var: r[1], varOf: b.k };
        }
        if (!KINDS.includes(r[1])) err('外の形「' + r[1] + '」はない');
        const unState = pre === 'un' && r[1] === 'qu';
        if (pre && r[1] !== 'ac' && !unState) err('re- は ▷（ac）の語、un- は ▷ か ⬭（qu）の語にだけ付ける');
        t = { kind: r[1] };
        if (pre) t.pre = pre;
        for (const part of r[2].split('.').filter(Boolean)) {
          if (ASP.includes(part)) { t.asp = aspect(t.asp, part, err); wantPlan(t); }
          else if (MOOD.includes(part)) { if (t.mood) err('気持ちの相が2つある'); t.mood = part; wantPlan(t); }
          else {
            const [a, b] = part.split('+');
            if (t.stroke || t.asp || t.mood) err('画の位置が違う');
            if (!STROKES.includes(a) || (b && !STROKES.includes(b))) err('画「' + part + '」はない');
            if (b && a === b) err('同じ画は重ねない');
            t.stroke = a; if (b) t.sub = b;
          }
        }
        if (s[i] === '"') {
          // 種類つきの値（2026-12-14。設計書 13.1 の G1）：登録のある語（□ ⬡ ◎）のすぐ後に "値"。th.swap+take"#23" → PR #23
          if (!['th', 'pl', 'tm'].includes(t.kind) || !t.stroke || pre || t.asp || t.mood || r[3]) err('値を付けられるのは □（th）・⬡（pl）・◎（tm）の語だけ（相・接辞は付けない）');
          const copy = t.kind + '.' + t.stroke + (t.sub ? '+' + t.sub : '');
          if (!D.words.some((w) => w.copy === copy)) err('値を付けられるのは辞書にある語だけ（' + copy + ' は辞書にない）');
          i++;
          const v = quoted(true, '値が " で閉じていない');
          if (!v.trim()) err('値が空');
          if ([...v].length > 160) err('値は 160 文字まで');
          if (keyLike(v)) err('鍵・ログイン情報らしい文字の並びは書かない');
          t.value = v;
          if (s.startsWith('-able', i) || s.startsWith('-er', i) || s[i] === '.') err('値の後に相・接辞は付けない');
        }
        if (unState && (r[3] || !UN_WORDS.includes('qu.' + t.stroke + (t.sub ? '+' + t.sub : '')))) err('un- を付けられる様子の語は ' + UN_WORDS.join('・') + ' だけ。ほかは not( … ) で書く');
        if (r[3] === '-able') t.able = true;
        if (r[3] === '-er') { if (t.kind !== 'ac') err('-er は ▷（ac）の語にだけ付ける'); t.er = true; }
        if (s.startsWith('-able', i) || s.startsWith('-er', i)) err('-able と -er は重ねない（後ろの接辞は1つ）');
      } else err('語が読めない');
      const save = i; ws();
      if (s.startsWith('of:', i)) { i += 3; t.of = term(); } else i = save;
      return t;
    }
    // ---- 報告の値 is:{…}（say だけ）と、完了報告の took:（公開 Issue #22・#95。progress の変換器の promise と同じ決まり・同じ断りの文） ----
    // ラベル：辞書の語・標準の記号・引用の語。単位の名前（ja"メートル"）を断るのは、単位の表を持つ Rust だけ
    function label() {
      ws();
      const at = i, t = term();
      const plain = !t.of && !t.asp && !t.mood && !t.able && !t.er && t.value == null && !t.tag && !t.hole;
      const known = t.sign != null || (!!t.stroke && D.words.some((w) => w.copy === wordCopy(t)));
      const quote = t.quote != null && (!!wordFor(t.quote) || !nameFor(t.quote));
      if (!plain || !(known || quote)) { i = at; err('ラベルは辞書にある語か ja"得点" のような引用の語だけ（相・of:・値・名前・単位は付けない）'); }
      return t;
    }
    // 報告の値：{ラベル:値; …}
    function record() {
      ws();
      const st = i, out = [];
      if (s[i] !== '{') err('かっこの後ろの is: は、報告の値 is:{ラベル:値; …} だけ');
      i++;
      for (;;) {
        const l = label();
        ws();
        if (s[i] !== ':') err('報告の値は ラベル:値 で書く（is:{ja"得点":1200; ja"順位":2}）');
        i++;
        ws();
        // 値が分からない欄：ラベル:unk（空けたままにせず、分からないと書く。公開 Issue #58）
        const at = i, v = m(/unk(?![A-Za-z0-9.\-+"])/y) ? { unk: true } : term();
        const odd = (x) => x.hole || x.tag || x.list || x.clause || x.var || (x.of && (x.of.clause || x.of.list || x.of.hole));
        if (v.list ? v.list.some(odd) : odd(v)) { i = at; err('報告の値は数・量・語・名前・引用・参照と、そのならび [a; b] だけ（節・問いの穴・名札は書かない。分からない値は unk）'); }
        if (out.some(([x]) => labelKey(x) === labelKey(l))) { i = at; err('報告の値に同じラベル ' + word(l) + ' が2つある'); }
        out.push([l, v]);
        ws();
        if (s[i] === ';') { i++; continue; }
        if (s[i] === '}') { i++; break; }
        err('is:{ … } の「;」か「}」がない');
      }
      if (out.length > MAX_LIST) { i = st; err('報告の値は ' + MAX_LIST + '個まで（今は ' + out.length + '個）'); }
      return out;
    }
    // 完了条件1つ：has:ラベル ・ ラベル:<=数か量 ・ took:<=si"30 min"
    function cond() {
      ws();
      if (s.startsWith('has:', i)) { i += 4; return { label: label(), want: null }; }
      let l = null;
      if (s.startsWith('took:', i)) i += 5;
      else {
        l = label();
        ws();
        if (s[i] !== ':') err('完了条件は has:ラベル・ラベル:>=数・took:<=si"30 min" の形で書く');
        i++;
      }
      ws();
      const at = i, t = term();
      if ((t.cmp !== '<=' && t.cmp !== '>=') || t.of) { i = at; err('完了条件の値は、頭に <=（以内）か >=（以上）を付けた数か量 si"…" で書く'); }
      if (!l && !isTime(t.si)) { i = at; err('took: は時間の量で書く（took:<=si"30 min"）'); }
      return { label: l, want: t };
    }
    // ok: の後：条件1つか and(条件; …)
    function conds() {
      ws();
      const st = i, out = [], op = logicAhead();
      if (op) {
        if (op !== 'and') err('完了条件は1つか and(…; …) で書く（どれも満たすという約束だけ。or・not・if は使わない）');
        i += 4;
        for (;;) {
          out.push(cond());
          ws();
          if (s[i] === ';') { i++; continue; }
          if (s[i] === ')') { i++; break; }
          err('ok:and( … ) の「;」か「)」がない');
        }
        if (out.length < 2 || out.length > MAX_LIST) { i = st; err('ok:and( … ) の条件は 2〜' + MAX_LIST + '個（今は ' + out.length + '個。1つなら and を付けずに書く）'); }
      } else out.push(cond());
      const keys = out.map((c) => (c.label ? labelKey(c.label) : '') + (c.want ? word(c.want) : '')), k = keys.findIndex((x, j) => keys.indexOf(x) < j);
      if (k > 0) { i = st; err('同じ完了条件が2つある（' + (k + 1) + 'つ目）'); }
      return out;
    }
    // 中身の後ろの ok:（依頼だけ）か、is:{…}（報告 say だけ）・took:（完了報告だけ）。is: と took: の順は問わない
    function report(u) {
      ws();
      if (s.startsWith('ok:', i)) {
        if (u.act !== 'req') err('ok:（完了条件）は依頼（req）にだけ書ける');
        i += 3;
        u.ok = conds();
        return;
      }
      for (;;) {
        ws();
        const at = i, isAt = s.startsWith('is:', i), tookAt = s.startsWith('took:', i);
        if (!isAt && !tookAt) return;
        if (isAt && !u.rec) {
          if (u.act !== 'say') err('かっこの後ろの is:{…}（報告の値）は、報告 say にだけ書ける（ふつうの報告にも完了報告にも書ける）');
          // 主張ごとの根拠があると、値がどの根拠の物か決められない
          if (u.marks) err('報告の値 is:{…} は、主張ごとの根拠と一緒には書けない（どの根拠の値か決められない）。根拠を発言全体に1つにするか、値を別の発言に分ける');
          i += 3;
          u.rec = record();
        } else if (tookAt && !u.took) {
          i += 5;
          ws();
          const vt = i, t = term();
          if (!isTime(t.si) || t.of) { i = vt; err('took: は時間の量で書く（took:si"28 min"）'); }
          u.took = t;
        } else err('is:{…}・took: は1つずつ');
        if (u.took && !isDone(u)) { i = at; err('かっこの後ろの took:（かかった時間）は、完了報告 say (' + CLOSING[0] + ' th:^n) にだけ書ける。ふつうの報告の took: は、かっこの中に書く（(ac.rise.did th:@progress took:si"2 min")）'); }
      }
    }
    let r;
    ws();
    if (!(r = m(/#(\d+)/y))) err('「#番号」がない');
    const u = { n: +r[1] };
    ws();
    if (!(r = m(/[a-z]+/y)) || !ACTS.includes(r[0])) err('働きが読めない');
    u.act = r[0];
    ws();
    if (s[i] === '@') { r = m(/@([A-Za-z]\w*)/y); u.to = { name: r[1] }; ws(); }
    else if (u.act === 'req' && s.startsWith('ag.take', i)) { i += 7; u.to = { you: true }; ws(); }
    else if (u.act !== 'def' && s.startsWith('ag"', i)) err('宛先は登録済みの @名前 だけ。ag"…" は名前を書くだけの値で、相手に届かない');
    // どの発言への返事か（re:^n）は、中身の前にも最後にも書ける。並べ直すと中身の前
    const reRef = () => { if (s.startsWith('re:^', i)) { i += 4; if (u.re != null) err('re: が2つある'); u.re = refn(); } ws(); };
    reRef();
    // 答え：ans では re:^n のすぐ後に、中身の代わりに yes・no・unk（2026-12-13。progress の変換器と同じ。図は返事の札の右の印）
    if (u.act === 'ans' && u.re != null && (r = m(/(yes|no|unk)(?![A-Za-z0-9.])/y))) { u.answer = r[1]; ws(); }
    u.cases = [];
    if (u.act === 'req' && s.startsWith('ok:', i)) err('ok:（完了条件）は中身の後ろに書く（req @Duet (…) ok:and(…)）');
    if (u.act === 'def' && s[i] === '$') {
      // 名札の定義（G2）：def $名札 : 語。その写しの中だけで効き、辞書には入らない
      const st = i;
      i++;
      const name = tagName();
      if (tags.some((x) => x.name === name)) { i = st; err('名札 $' + name + ' はもう定義している（同じ名札の定義は1回だけ）'); }
      ws();
      if (s[i] !== ':') err('名札の後に「:」がない（def $名札 : 語）');
      i++;
      const at = i;
      const t = term();
      const plain = (x) => !x.clause && !x.list && !x.var && !x.tag && (!x.of || plain(x.of));
      if (!plain(t)) { i = at; err('名札の中身は語（値・名前・of: つき）。節・式・ならび・名札は入れない'); }
      u.tag = name;
      u.head = t;
    } else if (u.act === 'def') {
      // def 組 ja"読み" en"reading" : 中身（9.13。progress では保存すると登録の提案になる）
      const st = i;
      const combo = (m(/[a-z.+]+/y) || [''])[0];
      const q = (k, max) => {
        ws();
        if (!s.startsWith(k + '"', i)) err('def の組の後に ' + k + '"読み" がない');
        i += k.length + 1;
        const b = i;
        while (i < s.length && s[i] !== '"' && s[i] !== '\n') i++;
        if (s[i] !== '"') err(k + '" の読みが " で閉じていない');
        const v = s.slice(b, i).trim();
        i++;
        if (!v || [...v].length > max) err(k + '" の読みは 1〜' + max + ' 文字');
        if (keyLike(v)) err('鍵・ログイン情報らしい文字の並びは書かない');
        return v;
      };
      const ja = q('ja', 40), en = q('en', 60);
      const cm = /^([a-z]+)\.([a-z]+)(?:\+([a-z]+))?$/.exec(combo);
      if (!cm || !KINDS.includes(cm[1]) || !STROKES.includes(cm[2]) || (cm[3] && (!STROKES.includes(cm[3]) || cm[3] === cm[2]))) { i = st; err('def の組は 外の形.画[+副画]（辞書にある形と画）'); }
      if (D.words.some((w) => w.copy === combo)) { i = st; err('組「' + combo + '」はもう辞書にある（決まり5）'); }
      u.def = { copy: combo, ja, en };
      ws();
      if (s[i] !== ':') err('def の読みの後に「:」がない（def 組 ja"…" en"…" : 中身）');
      i++;
      ws();
    }
    if (u.tag) { /* 名札の定義は、中身の語だけ */ }
    else if (logicAhead()) u.expr = claims(u);
    else if (s[i] === '(') {
      i++;
      u.head = term();
      noListHead(u.head);
      prioTop = u.act === 'req';
      u.cases = casesUntil(')');
      if (s[i] !== ')') err('「)」がない');
      i++;
    } else if (/[a-z]/.test(s[i] || '') && u.re == null && !s.startsWith('re:', i)) {
      // 発言の格（by: など）は、中身が式のときだけ前に書ける
      const st = i;
      prioTop = u.act === 'req';
      u.cases = casesUntil('(!%');
      ws();
      if ((!u.cases.length && prio == null && !stopIf) || !logicAhead()) { i = st; err('発言の格（by: など）は、中身が式（and( … ) など）のときだけ前に書ける。節のときは ( … ) の中に書く'); }
      u.expr = claims(u);
    }
    if (prio != null) u.prio = prio;
    if (stopIf) u.stop = stopIf;
    if (u.def && !u.head && !u.expr) err('def には中身（( … ) か式）が要る');
    ws();
    report(u);
    ws();
    if (u.marks && (s[i] === '!' || s[i] === '%')) err('根拠は、主張ごとか発言全体のどちらか一方に書く（両方には書かない）');
    if ((r = mark(false))) Object.assign(u, r);
    ws();
    if (!u.ev && (r = certainty()) != null) u.cert = r;
    ws();
    if (u.re == null) reRef();
    if (u.re == null && s.startsWith('re:', i)) { i += 3; err('re: の後は ^番号'); }
    if (i < s.length) err(s.startsWith('stop:', i) ? STOP_PLACE : extraHelp(s.slice(i), u));
    const a = u.act;
    if ((a === 'say' || a === 'ans') && !u.marks && u.ev !== UNK && (!u.ev || u.cert == null)) err(a + ' には出どころ（!see など）と確かさ（%0〜100）が要る');
    // 依頼の表を変える報告（済み・できない・待つ）は、確かめていないまま送らせない
    if (a === 'say' && u.ev === UNK && closes(u)) throw new Error('済み・できない・待つ の報告（say … th:^n）に !unk（未確認）は付けない。依頼の状態が変わるので、確かめてから出どころと確かさを書く');
    if ((a === 'will' || a === 'ans' || a === 'cxl') && u.re == null) err(a + ' には re:^番号（どの発言への返事か）が要る');
    if (a === 'req' && !u.to) err('req には宛先が要る');
    if (['say', 'ask', 'req', 'ans', 'feel'].includes(a) && !u.head && !u.expr && !u.answer) err(a + ' には中身「( … )」か式が要る');
    if (u.answer && (u.head || u.expr)) err('答え（yes・no・unk）と中身の節は一緒に書かない');
    if (a === 'def' && (u.ev || u.cert != null || u.to || u.re != null)) err('def には宛先・re:・出どころ・確かさを付けない（語の定義はオーナーが認めて辞書に入る）');
    // is:（A は B です。2026-12-14）は動き（ac）の語には付けない
    const termBad = (t) => !!t && ((t.clause && nodeBad(t.clause)) || termBad(t.of));
    const nodeBad = (n) => (n.nt === 'e' ? n.items.some(nodeBad) : (n.head.kind === 'ac' && n.cases.some((c) => c.c === 'is')) || termBad(n.head) || n.cases.some((c) => termBad(c.v)));
    if ((u.head && nodeBad({ nt: 'c', head: u.head, cases: u.cases || [] })) || (u.expr && (nodeBad(u.expr) || (u.cases || []).some((c) => termBad(c.v))))) {
      throw new Error('is: は「A は B です」の格で、動き（ac）の語には付けない（もの・人・場所・時の語か、様子の語に付ける）');
    }
    // than:（〜より）は様子を比べる格（設計書 14.1 の G6c）
    const isState = (t) => t.kind === 'qu' || t.quote != null;
    const thanTerm = (t) => !!t && ((t.clause && thanBad(t.clause)) || thanTerm(t.of));
    // 数の差は、頭が「差」（th.part+swap か、置き換える前の ja"差"）のときだけ（2026-12-26。公開 Issue #42）
    const isDiff = (t) => ((t.kind === 'th' && t.stroke === 'part' && t.sub === 'swap' && t.value == null) || t.quote === '差') && !t.asp && !t.mood && !t.pre && !t.able && !t.er;
    const isAmount = (t) => (t.num != null || t.si != null) && !t.of && !t.tag;
    const thanClause = (n) => {
      if (!n.cases.some((c) => c.c === 'than')) return false;
      const thing = n.head.kind !== 'ac' && n.head.kind !== 'qu' && !n.head.clause;
      const v = (n.cases.find((c) => c.c === 'is') || (thing && !n.head.asp && n.cases.find((c) => c.c === 'as')) || {}).v;
      if (v && isAmount(v) && !n.cases.some((c) => c.c === 'n')) {
        if (!isDiff(n.head)) throw new Error('数を than: で比べるときは、頭を「差」にする（(th.part+swap of:ja"長さ" is:120 than:@progress)）。量そのものを言うなら than: を付けない');
        return false;
      }
      return !(isState(n.head) && !isDiff(n.head)) && !(v && isState(v));
    };
    const thanBad = (n) => (n.nt === 'e' ? n.items.some(thanBad) : thanClause(n) || thanTerm(n.head) || n.cases.some((c) => thanTerm(c.v)));
    if ((u.head && thanBad({ nt: 'c', head: u.head, cases: u.cases || [] })) || (u.expr && (thanBad(u.expr) || (u.cases || []).some((c) => c.c === 'than' || thanTerm(c.v))))) {
      throw new Error('than: は「〜より」の格で、様子（qu）の語を比べるときか、数の差（(th.part+swap is:120 than:@progress)）だけに使う');
    }
    caseCheck(u);
    holeCount(u);
    if (notes.length) u.notes = notes;
    return u;
  }
  // 出どころのだれ：名前（@ つきでも なしでも）か語。読めなければ null（引用の語・^・of: は書けない）
  function whoTerm(w) {
    const nm = w.replace(/^@/, '');
    if (nm in NAME_KIND) return { name: nm };
    try {
      const u = parseOne('#1 feel (' + w + ')', []), t = u.head;
      return u.cases.length || u.ev || u.cert != null || !t || t.of || t.name || t.ref != null || t.quote != null || t.txt != null ? null : t;
    } catch { return null; }
  }
  // 根拠の出どころの読み（確かさは付けない）：人から聞いた（Duet）・未確認
  const whoJa = (t) => (isAgent(t) ? '相手 ' + t.value : labelOf(t));
  const evLabel = (x) => EV_JA[x.ev] + (x.who ? '（' + whoJa(whoTerm(x.who) || { name: x.who }) + '）' : '');
  // 済み・できない・待つ の報告（say … th:^n）か。progress の依頼の状態を変える語（core の closing と同じ）
  const CLOSING = ['ac.halt+fit', 'ac.bad', 'ac.halt+take'];
  const closes = (u) => !!u.head && CLOSING.includes(u.head.kind + '.' + u.head.stroke + (u.head.sub ? '+' + u.head.sub : '')) && u.cases.some((c) => c.c === 'th' && c.v.ref != null);
  // 完了報告 say (ac.halt+fit… th:^n) か
  const isDone = (u) => u.act === 'say' && closes(u) && wordCopy(u.head) === CLOSING[0];
  // ---- 報告の値の部品（設計書 17.5） ----
  const wordCopy = (t) => t.kind + (t.stroke ? '.' + t.stroke + (t.sub ? '+' + t.sub : '') : '');
  // 引用の語が、辞書の語・名前の読みか言い換えか（決まり9。大文字小文字は区別しない）
  const sameText = (x, q) => x.ja === q || (x.also || []).some((a) => a.toLowerCase() === q.toLowerCase());
  const wordFor = (q) => D.words.find((w) => sameText(w, q));
  const nameFor = (q) => D.names.find((n) => sameText(n, q) || n.ja.toLowerCase() === q.toLowerCase());
  // ラベルが同じ物を指すか比べる形：引用の語は、形のある語・反対の様子・標準の記号なら、その写しに直す
  function labelKey(t) {
    if (t.quote == null) return word(t);
    const un = D.words.find((w) => w.un && w.un.ja === t.quote);
    if (un) return 'un-' + un.copy;
    const w = wordFor(t.quote);
    if (w) return w.copy;
    const k = SIGN0.LABEL.get(t.quote);
    return k ? 'sign"' + k + '"' : word(t);
  }
  const condStr = (c) => (!c.label ? 'took:' + word(c.want) : c.want ? word(c.label) + ':' + word(c.want) : 'has:' + word(c.label));
  // 中身の後ろの写し（頭に空白つき。なければ空）。順は ok: → is: → took:
  const reportStr = (u) => (u.ok ? ' ok:' + (u.ok.length === 1 ? condStr(u.ok[0]) : 'and(' + u.ok.map(condStr).join('; ') + ')') : '') + (u.rec ? ' is:{' + u.rec.map(([l, v]) => word(l) + ':' + termStr(v, true)).join('; ') + '}' : '') + (u.took ? ' took:' + word(u.took) : '');
  // 図の行に書く日本語（progress の図の行と同じ言葉）。英語の読みはここでは作らない
  const isAscii = (c) => /[A-Za-z0-9]/.test(c || '');
  const joinJa = (a, b) => (a && b && isAscii(a[a.length - 1]) !== isAscii(b[0]) ? a + ' ' + b : a + b);
  const TIME_JA = { s: '秒', min: '分', h: '時間', d: '日' };
  // 割合 6/16 か（公開 Issue #37）
  const isRatio = (t) => !!t && t.num != null && String(t.num).includes('/');
  // 数の幅 3..12 か（公開 Issue #38）
  const isRange = (t) => !!t && t.num != null && String(t.num).includes('..');
  const showNum = (v) => String(v).replace(/^-|(\.\.)-/g, '$1−').replace('..', '〜');
  function amountJa(t) {
    if (isRatio(t)) { const [a, b] = String(t.num).split('/'); return b + ' のうち ' + a; }
    const x = t.si != null ? /^(-?[\d.]+)\s*(s|min|h|d)$/.exec(t.si.trim()) : null;
    const v = isMoney(t.si) ? moneyJa(t.si) : x ? x[1] + TIME_JA[x[2]] : t.num != null ? showNum(t.num) : t.si;
    return t.cmp === '~' || t.cmp === 'avg:' ? joinJa(t.cmp === '~' ? '約' : '平均', v) : t.cmp ? joinJa(v, { '<=': '以内', '>=': '以上', '<': '未満', '>': 'を超える' }[t.cmp]) : v;
  }
  // 気持ち・相は（しなければならない・した）。-able は活用（出せる）を作れないので（できる）と書く
  const jaOf = (xs, k) => (xs.find((x) => x.code === k) || {}).ja;
  const marksJa = (t) => { const xs = [t.mood && jaOf(D.moods, t.mood), t.asp && (t.asp === 'ing.did' ? 'していた' : jaOf(D.aspects, t.asp)), t.able && 'できる'].filter(Boolean); return xs.length ? '（' + xs.join('・') + '）' : ''; };
  const UNTRANSLATED = '〔訳していない〕';
  function rowJa(t) {
    if (t.unk) return '分からない';
    // of: の中の場所の値は、見ただけでは場所と分からないとき（/ も \ もない）だけ「場所」を付ける（公開 Issue #61 の A2）
    if (t.of) { const o = t.of; return (o.kind === 'pl' && o.value != null && !o.stroke && !o.pos && !/[\/\\]/.test(o.value) ? '場所 ' : '') + rowJa(o) + 'の' + rowJa(Object.assign({}, t, { of: null })); }
    if (t.num != null || t.si != null) return amountJa(t);
    if (t.quote != null) return t.quote + marksJa(t);
    if (t.txt != null) return '「' + t.txt + '」' + UNTRANSLATED;
    if (t.chem != null || t.math != null) return t.chem != null ? t.chem : t.math;
    if (t.ref != null) return '発言#' + t.ref;
    if (t.err) return 'エラー ' + t.value;
    if (t.id_value) return 'ID ' + t.value;
    if (t.pos) return posJa(t.value);
    if (t.st) return stateJa(t.value);
    if (t.opn) return '操作 ' + t.value;
    if (isAgent(t)) return '相手 ' + t.value;
    if (t.value != null) return t.stroke ? joinJa(labelOf(t), t.value) : t.value;
    if (t.pre === 'un') { const w = D.words.find((z) => z.un && z.copy === wordCopy(t)); if (w) return w.un.ja; }
    const w = labelOf(t);
    return (t.pre === 're' ? 'もう一度' + w : t.pre === 'un' ? w + 'を取り消す' : t.er ? w + '人・もの' : w) + marksJa(t);
  }
  // ならびの値は1つ1行で、番号を付ける。「訳していない」の印は最後に1行だけ（語と文がまじるときは、どれが文かを言う）
  function rowLines(v) {
    if (!v.list) return [rowJa(v)];
    const told = v.list.flatMap((x, k) => (x.txt != null && rowJa(x).endsWith(UNTRANSLATED) ? [k + 1] : []));
    const rs = v.list.map((x, k) => (k + 1) + '. ' + (told.includes(k + 1) ? rowJa(x).slice(0, -UNTRANSLATED.length) : rowJa(x)));
    return told.length ? [...rs, told.length === v.list.length ? UNTRANSLATED : '〔' + told.join('・') + ' は訳していない〕'] : rs;
  }
  // 図の枠の下の行：枠を下へのばし、行ごとに op（完了条件は has・cmp・took、報告の値は is・took。ならびの続きの行は more＝言葉だけ）・ラベル・値・読みを置く（形は progress の図のデータの goal と同じ）
  const GOAL_ROW = 22;
  function addRows(u, sc) {
    const rows = (u.ok || []).map((c) => Object.assign({ op: !c.label ? 'took' : c.want ? 'cmp' : 'has', ja: (c.label ? rowJa(c.label) : 'かかった時間') + '：' + (c.want ? rowJa(c.want) : 'あり') },
      c.label ? { label: glyphOf(c.label) } : {}, c.want ? { value: glyphOf(c.want) } : {}));
    rows.push(...(u.rec || []).flatMap(([l, v]) => {
      const [first, ...more] = v.err && !v.of && rowJa(l) === 'エラー' ? [v.value] : rowLines(v);
      return [{ op: 'is', ja: rowJa(l) + '：' + first, label: glyphOf(l), value: glyphOf(v) }, ...more.map((ja) => ({ op: 'more', ja }))];
    }));
    if (u.took) rows.push({ op: 'took', ja: 'かかった時間：' + rowJa(u.took), value: glyphOf(u.took) });
    if (u.prio) rows.push({ op: 'prio', prio: u.prio, ja: '優先度：' + PRIO_JA[u.prio] });
    rows.push(...stopItems(u).map((n) => ({ op: 'stop', copy: nodeStr(n), ja: nodeStr(n) })));
    if (!rows.length) return;
    sc.goal = { kind: u.act === 'req' ? 'promise' : 'report', y: sc.frame.y + sc.frame.h, row: GOAL_ROW, rows };
    sc.frame.h += 30 + GOAL_ROW * rows.length;
  }
  // 図の行から、完了条件（依頼）・報告の値（報告）を読み戻す。形の足りない行は断る（黙って落とさない）
  function rowsOfScene(sc, u) {
    const stops = [];
    for (const r of (sc.goal && sc.goal.rows) || []) {
      if (u.act === 'say' && u.rec && r.op === 'more') continue;
      if (r.op === 'prio') {
        if (u.act !== 'req' || u.prio || !isPrio(r.prio)) throw new Error('図のデータの形が正しくない（優先度の行）');
        u.prio = r.prio;
        continue;
      }
      if (r.op === 'stop') {
        const n = u.act === 'req' && typeof r.copy === 'string' ? parseOne('#1 req @Dots (ac.halt stop:(' + r.copy + '))', []).stop : null;
        if (!n || nodeStr(n) !== r.copy) throw new Error('図のデータの形が正しくない（中止条件の行）');
        stops.push(n);
        continue;
      }
      const v = r.value ? termOf(r.value) : null;
      if (u.act === 'say' && r.op === 'is' && r.label && v) (u.rec = u.rec || []).push([termOf(r.label), v]);
      else if (u.act === 'say' && r.op === 'took' && v) u.took = v;
      else if (u.act === 'req' && (r.op === 'has' ? r.label && !v : r.op === 'cmp' ? r.label && v : r.op === 'took' && v)) (u.ok = u.ok || []).push({ label: r.op === 'took' ? null : termOf(r.label), want: v });
      else throw new Error('図のデータの形が正しくない（' + (u.act === 'req' ? '完了条件' : '報告の値') + 'の行）');
    }
    if (stops.length) u.stop = stops.length > 1 ? { nt: 'e', op: 'or', v: null, items: stops } : stops[0];
    return u;
  }
  // 節ごとに f(中心の語, 格) を呼ぶ（発言の中身・式の中・節の値の中）
  function eachClause(u, f) {
    const term = (t) => { if (!t) return; if (t.clause) node(t.clause); term(t.of); (t.list || []).forEach(term); };
    const node = (n) => {
      if (n.nt === 'e') { n.items.forEach(node); return; }
      f(n.head, n.cases);
      term(n.head);
      n.cases.forEach((c) => term(c.v));
    };
    if (u.head) node({ nt: 'c', head: u.head, cases: u.cases || [] });
    if (u.expr) { node(u.expr); (u.cases || []).forEach((c) => term(c.v)); }
  }
  // until:・times:・took:（2026-12-22。設計書 17.1。progress の変換器 core/src/ailang.rs の case_check・window_problem と同じ決まり・同じ断りの文）
  const UNTIL_BAD = 'until:（〜まで）は、終える時刻を tm"…" で書く（until:tm"2026-12-21T11:50"）。続ける長さは dur:si"30 min"';
  const untilOk = (t) => !!t && t.kind === 'tm' && !t.stroke && t.value != null && !t.of;
  // 時間の長さの量：数と時間の単位（s・min・h・d など）。単位の表は Rust だけが持つので、ここは時間の単位の名前だけを見る
  const TIME_UNIT = /^(s|sec|secs|second|seconds|ms|min|mins|minute|minutes|h|hr|hrs|hour|hours|d|day|days|wk|week|weeks|秒|分|時間|日|週)$/;
  const isTime = (v) => { const x = /^-?\d+(\.\d+)?\s*(\S+)$/.exec(String(v || '').trim()); return !!x && TIME_UNIT.test(x[2]); };
  // 最大・最小の印 max:・min:（2026-12-24。設計書 17.4。公開 Issue #23）：節の took:・dur:・n:・times:・is: の値にだけ置ける
  const isPeak = (t) => !!t && (t.cmp === 'max:' || t.cmp === 'min:' || t.cmp === 'avg:');
  const PEAK_CASES = ['took', 'dur', 'n', 'times', 'is'];
  function peakCheck(u) {
    const BAD = 'max:（最大・最長）・min:（最小・最短）・avg:（平均）は、かっこの中の took:・dur:・n:・times:・is: の数か量にだけ付く（(ja"復活".did took:max:si"20 s")）';
    const term = (t, ok) => {
      if (!t) return;
      if (isPeak(t) && (!ok || t.of)) throw new Error(BAD);
      term(t.of, false);
      (t.list || []).forEach((x) => term(x, false));
      if (t.clause) node(t.clause);
    };
    const node = (n) => {
      if (n.nt === 'e') { n.items.forEach(node); return; }
      term(n.head, false);
      n.cases.forEach((c) => term(c.v, PEAK_CASES.includes(c.c)));
    };
    if (u.head) node({ nt: 'c', head: u.head, cases: u.cases || [] });
    if (u.expr) { node(u.expr); (u.cases || []).forEach((c) => term(c.v, false)); }
    // 報告の値と、かっこの後ろの took: にも付けない（progress と同じ）
    (u.rec || []).forEach(([, v]) => term(v, false));
    term(u.took, false);
  }
  // 割合 6/16 は、節の n:・is: と、報告の値 is:{…} にだけ置ける（公開 Issue #37）
  function ratioCheck(u) {
    const BAD = '割合（6/16）は、かっこの中の n:・is: と、報告の値 is:{…} にだけ書く（(th.eye n:6/16)。日付なら tm"2026-12-13"）';
    const term = (t, ok) => {
      if (!t) return;
      if (isRatio(t) && (!ok || t.of)) throw new Error(BAD);
      term(t.of, false);
      (t.list || []).forEach((x) => term(x, false));
      if (t.clause) node(t.clause);
    };
    const node = (n) => {
      if (n.nt === 'e') { n.items.forEach(node); return; }
      term(n.head, false);
      n.cases.forEach((c) => term(c.v, c.c === 'n' || c.c === 'is'));
    };
    if (u.head) node({ nt: 'c', head: u.head, cases: u.cases || [] });
    if (u.expr) { node(u.expr); (u.cases || []).forEach((c) => term(c.v, false)); }
    (u.rec || []).forEach(([, v]) => term(v, true));
    (u.ok || []).forEach((c) => term(c.want, false));
  }
  // 数の幅 3..12 は、節の n:・times:・is: と、報告の値 is:{…} にだけ置ける（公開 Issue #38）
  function rangeCheck(u) {
    const BAD = '数の幅（3..12）は、かっこの中の n:・times:・is: の値か、報告の値 is:{ラベル:3..12} にだけ書ける（ならび・of:・ほかの格には書かない）';
    const term = (t, ok) => {
      if (!t) return;
      if (isRange(t) && (!ok || t.of)) throw new Error(BAD);
      term(t.of, false);
      (t.list || []).forEach((x) => term(x, false));
      if (t.clause) node(t.clause);
    };
    const node = (n) => {
      if (n.nt === 'e') { n.items.forEach(node); return; }
      term(n.head, false);
      n.cases.forEach((c) => term(c.v, ['n', 'times', 'is'].includes(c.c)));
    };
    if (u.head) node({ nt: 'c', head: u.head, cases: u.cases || [] });
    if (u.expr) { node(u.expr); (u.cases || []).forEach((c) => term(c.v, false)); }
    (u.rec || []).forEach(([, v]) => term(v, true));
    (u.ok || []).forEach((c) => term(c.want, false));
  }
  // ID id"…" は、物を書く格にだけ書ける（公開 Issue #63。progress と同じ）
  function idCheck(u) {
    const cases = (cs) => cs.forEach((c) => {
      if ((c.v.id_value || (c.v.list || []).some((x) => x.id_value)) && !ID_CASES.includes(c.c)) throw new Error('ID id"…" は ' + c.c + ': に書けない。th:・on:・with:・of:・is:・from:・to:・than: に書く（(ac.eye.did th:id"m-0042" of:ja"試合")）');
      term(c.v);
    });
    const term = (t) => { if (!t) return; term(t.of); (t.list || []).forEach(term); if (t.clause) node(t.clause); };
    const node = (n) => { if (n.nt === 'e') n.items.forEach(node); else { term(n.head); cases(n.cases); } };
    term(u.head); if (u.expr) node(u.expr);
    cases(u.cases || []);
  }
  // 座標 pos"…" は、時と数の格には書けない（公開 Issue #39。progress と同じ）
  function posCheck(u) {
    const cases = (cs) => cs.forEach((c) => {
      if (c.v.pos && ['t', 'by', 'until', 'dur', 'n', 'times', 'took'].includes(c.c)) throw new Error('座標 pos"…" は ' + c.c + ': に書けない。場所の格（at:・from:・to: など）か、報告の値 is:{ja"位置":pos"34,-38"} に書く');
      term(c.v);
    });
    const term = (t) => { if (!t) return; term(t.of); (t.list || []).forEach(term); if (t.clause) node(t.clause); };
    const node = (n) => { if (n.nt === 'e') n.items.forEach(node); else { term(n.head); cases(n.cases); } };
    term(u.head); if (u.expr) node(u.expr);
    cases(u.cases || []);
  }
  // 状態 st"…" は、節の is:・from:・to: と、報告の値 is:{ラベル:st"busy"} にだけ1つ書ける（公開 Issue #55。progress と同じ：全部の数と、置いてよい所の数を比べる）
  function stateCheck(u) {
    let all = 0, placed = (u.rec || []).filter(([, v]) => v.st && !v.of).length;
    const count = (cs) => { placed += cs.filter((c) => ['is', 'from', 'to'].includes(c.c) && c.v.st && !c.v.of).length; };
    const walk = (x) => {
      if (!x || typeof x !== 'object') return;
      if (x.st === true) all++;
      if (x.nt === 'c') count(x.cases);
      Object.values(x).forEach(walk);
    };
    walk(u);
    if (u.head) count(u.cases || []);
    if (all !== placed) throw new Error('状態 st"…" は、かっこの中の is:・from:・to: と、報告の値 is:{ja"状態":st"busy"} にだけ1つ書く（(@KAGARI is:st"busy")。どれかは or(…; …)。述語・ならび・of:・ほかの格には書かない）');
  }
  // 操作 op"…" は、時・数・場所・相手の格と、is: のない頭には書けない（公開 Issue #57。progress と同じ）
  function opCheck(u) {
    const has = (t) => t.opn || (t.list || []).some((x) => x.opn);
    const clause = (head, cs) => {
      const c = cs.find((x) => has(x.v) && ['t', 'by', 'until', 'dur', 'n', 'times', 'took', 'at', 'ag'].includes(x.c));
      if (c) throw new Error('操作 op"…" は ' + c.c + ': に書けない。th:・on:・with: などに書く（(ja"実行".did th:op"observe")）');
      if (head && head.opn && !cs.some((x) => x.c === 'is')) throw new Error('操作 op"…" だけでは動きにならない。実行したことは (ja"実行".did th:op"observe") のように、動きの語と組にして書く');
    };
    const walk = (x) => {
      if (!x || typeof x !== 'object') return;
      if (x.nt === 'c') clause(x.head, x.cases);
      Object.values(x).forEach(walk);
    };
    walk(u);
    clause(u.head, u.cases || []);
  }
  // エラー err"…" は、時・数・場所の格には書けない（公開 Issue #56。progress と同じ）
  function errCheck(u) {
    const cases = (cs) => cs.forEach((c) => {
      if ((c.v.err || (c.v.list || []).some((x) => x.err)) && ['t', 'by', 'until', 'dur', 'n', 'times', 'took', 'at'].includes(c.c)) throw new Error('エラー err"…" は ' + c.c + ': に書けない。(err"PermissionError" on:th"操作") のように頭に置く');
      term(c.v);
    });
    const term = (t) => { if (!t) return; term(t.of); (t.list || []).forEach(term); if (t.clause) node(t.clause); };
    const node = (n) => { if (n.nt === 'e') n.items.forEach(node); else { term(n.head); cases(n.cases); } };
    term(u.head); if (u.expr) node(u.expr);
    cases(u.cases || []);
  }
  // 相手 ag"…" は、時・長さ・数・場所・理由の格と、許可の出どころ !rule( … ) には書けない（公開 Issue #61。progress と同じ）
  function agentCheck(u) {
    const cases = (cs) => {
      const c = cs.find((x) => (isAgent(x.v) || (x.v.list || []).some(isAgent)) && ['at', 't', 'by', 'until', 'dur', 'n', 'times', 'took', 'why'].includes(x.c));
      if (c) throw new Error('相手 ag"…" は ' + c.c + ': に書けない。ag:・th:・to:・from:・with: などに書く');
    };
    const walk = (x) => {
      if (!x || typeof x !== 'object') return;
      if (x.nt === 'c') cases(x.cases);
      if (x.ev === 'rule' && x.who && isAgent(whoTerm(x.who))) throw new Error('!rule(…) に、登録されていない相手 ag"…" は書けない（決まり・許可を出したことにならない）。聞いた話なら !hear(ag"…")');
      Object.values(x).forEach(walk);
    };
    walk(u);
    cases(u.cases || []);
  }
  // 平均の回数だけは小数になる（times:avg:2.4。公開 Issue #40）
  const countOnly = (t) => !!t && t.num != null && (t.cmp === 'avg:' ? /^\d+(\.\d+)?$/ : /^\d+(\.\.\d+)?$/).test(String(t.num)) && Object.keys(t).every((k) => k === 'num' || k === 'cmp');
  // 決まった日・日時（日付だけなら、始め from: はその日の 00:00、期限 by:・終わり until: はその日の終わり）
  const fixedTime = (cases, c) => {
    const k = cases.find((x) => x.c === c);
    if (!k || k.v.kind !== 'tm' || k.v.stroke || k.v.tag || !/^\d{4}-\d\d-\d\d(T\d\d:\d\d)?$/.test(String(k.v.value || ''))) return null;
    const v = String(k.v.value);
    return [c, v, v.length === 10 ? v + 'T' + (c === 'from' ? '00:00' : '23:59') : v];
  };
  const windowProblem = (cases) => {
    const xs = ['from', 'by', 'until'].map((c) => fixedTime(cases, c)).filter(Boolean);
    for (let a = 0; a < xs.length; a++) for (let b = a + 1; b < xs.length; b++) {
      if (xs[a][2] > xs[b][2]) return '時の順がおかしい：' + xs[a][0] + ':' + xs[a][1] + ' が ' + xs[b][0] + ':' + xs[b][1] + ' より後。from:（これより前に始めない）≦ by:（これまでに）≦ until:（ここで終える）の順に書く';
    }
    return null;
  };
  // 過去の様子（公開 Issue #98）と、続いていた動き（#102）：辞書の様子の語（qu）は is: で過去にせず、頭に置く。.ing.did は動きの語だけ
  // 引用の語が様子か動きかは語彙表がないと決まらないので、progress（past.rs）だけが見る
  function pastCheck(u) {
    const word = (t) => {
      if (!t || typeof t !== 'object') return;
      if (t.asp === 'ing.did' && t.kind && t.kind !== 'ac') throw new Error('続いていた .ing.did は、動きの語にだけ付ける。様子の語は .did だけで「壊れていた」と読む');
      if (t.asp === 'ing.did' && ['must', 'may', 'want'].includes(t.mood)) throw new Error('続いていた .ing.did は、.must・.may・.want と一緒に使わない');
    };
    const walk = (x) => {
      if (Array.isArray(x)) { x.forEach(walk); return; }
      if (!x || typeof x !== 'object') return;
      word(x);
      const cs = x.head && x.cases;
      if (cs && !['ac', 'qu'].includes(x.head.kind)) for (const c of cs) if (c.c === 'is' && c.v.kind === 'qu' && c.v.asp === 'did') throw new Error('様子の語の過去は is: に書かず、頭に置く（(ja"若い".did th:ja"二人")＝二人は若かった）');
      Object.values(x).forEach(walk);
    };
    walk(u);
  }
  // どのように how:（公開 Issue #100）は、動きの節に、様子・動き・引用の語を1つだけ。お金は時・長さ・回数・場所の格に置けない（#108）
  function howCheck(u) {
    const HOW = 'how:（どのように）は、動きの節の中に、様子の語を1つだけ書く（(ac.link+rise.did th:th.list how:ja"自動")）。道具は with:、数・量は n:・times:・dur:・took: で書く';
    const word = (t) => !t.list && !t.clause && !t.of && !t.asp && !t.mood && !t.hole && !t.tag && (t.quote != null || (['qu', 'ac'].includes(t.kind) && !!t.stroke && t.value == null));
    const cash = (cs) => { const c = cs.find((x) => isMoney(x.v.si) && ['t', 'by', 'until', 'dur', 'times', 'took', 'at', 'ag', 'why', 'how'].includes(x.c)); if (c) throw new Error('お金 money"…" は ' + c.c + ': に書けない。値は is:（(ja"料金" is:money"2400 JPY")）、報告の値は is:{ja"料金":money"2400 JPY"} に書く'); };
    if (u.expr && (u.cases || []).some((c) => c.c === 'how')) throw new Error(HOW);
    cash(u.cases || []);
    eachClause(u, (h, cs) => {
      cash(cs);
      for (const c of cs) if (c.c === 'how' && (!h || h.able || h.er || !(h.kind === 'ac' || h.quote != null) || !word(c.v))) throw new Error(HOW);
    });
  }
  function caseCheck(u) {
    pastCheck(u);
    howCheck(u);
    peakCheck(u);
    ratioCheck(u);
    rangeCheck(u);
    errCheck(u);
    idCheck(u);
    posCheck(u);
    stateCheck(u);
    opCheck(u);
    agentCheck(u);
    const get = (cs, c) => (cs.find((x) => x.c === c) || {}).v;
    // 完了報告の took: は、完了条件 ok: と比べる値なので、かっこの外に書く（中に書くと比べられない）
    if (isDone(u) && get(u.cases, 'took')) throw new Error('完了報告の took:（かかった時間）は、中身のかっこの外（後ろ）に書く（完了条件 ok: と比べる値なので）');
    if (u.expr) {
      if (get(u.cases || [], 'times') || get(u.cases || [], 'took')) throw new Error('times:（回数）・took:（かかった時間）は、式の前ではなく、動きごとに書く（and(ac.eye+rise th:@KAGARI times:3; …)）');
      const t = get(u.cases || [], 'until');
      if (t && !untilOk(t)) throw new Error(UNTIL_BAD);
    }
    let bad = u.expr ? windowProblem(u.cases || []) : null;
    eachClause(u, (h, cs) => {
      if (bad) return;
      const action = !!h && !h.able && !h.er && (h.kind === 'ac' || h.quote != null);
      const times = get(cs, 'times'), took = get(cs, 'took'), until = get(cs, 'until');
      if ((times || took) && !action) bad = 'times:（回数）・took:（かかった時間）は動き（ac の語か、相の付いた引用の語）にだけ付く。ものの数は n:';
      else if (times && !countOnly(times)) bad = 'times:（回数）は 0 以上のただの数で書く（times:9・times:<=3・times:~10）。単位・小数・語は書かない';
      else if (took && (took.of || !isTime(took.si))) bad = 'took: は時間の量で書く（took:si"28 min"）';
      else if (took && u.act === 'req' && h.asp !== 'did') bad = 'took: は、済んだ動きにかかった時間。依頼の上限は、かっこの後ろの ok:took:<=si"30 min"（完了条件）か、続ける長さ dur:<=si"30 min" で書く';
      else if (until && !untilOk(until)) bad = UNTIL_BAD;
      else bad = windowProblem(cs);
    });
    if (bad) throw new Error(bad);
  }
  // 問いの穴（設計書 15.3）：ask の中身と ?( … )・?or( … ) の中だけ／格の値だけ／? だけは n:・why:、ほかの格は答えの種類つき／1つの発言に MAX_HOLES まで
  function holeCount(u) {
    let n = 0;
    const term = (t, c, ask) => {
      if (!t) return;
      if (t.hole) {
        if (!ask) throw new Error('問いの穴（?ag など）は、ask の中身と ?( … )・?or( … ) の中だけに書ける');
        if (c == null) throw new Error('問いの穴（?ag など）は格の値に書く（述語・of: の先には書かない）');
        if ((c === 'n' || c === 'why') && t.kind) throw new Error(c + ': の穴は ? だけ（' + c + ':? ＝ ' + (c === 'n' ? '何件' : 'なぜ') + '）');
        if (c !== 'n' && c !== 'why' && !t.kind) throw new Error('? だけの穴は n:（何件）と why:（なぜ）だけ。ほかの格は ?ag・?pl など答えの種類を書く');
        n++;
        return;
      }
      term(t.of, null, ask);
      (t.list || []).forEach((x) => term(x, null, ask));
      if (t.clause) node(t.clause, ask || isAsk(t.clause));
    };
    const node = (nd, ask) => {
      if (nd.nt === 'e') { if (nd.v) term(nd.v.k, null, ask); nd.items.forEach((x) => node(x, ask)); }
      else { term(nd.head, null, ask); nd.cases.forEach((c) => term(c.v, c.c, ask)); }
    };
    const ask = u.act === 'ask';
    term(u.head, null, ask);
    (u.cases || []).forEach((c) => term(c.v, c.c, ask));
    if (u.expr) node(u.expr, ask || isAsk(u.expr));
    if (n > MAX_HOLES) throw new Error('問いの穴は1つの発言に ' + MAX_HOLES + ' つまで（今は ' + n + ' つ）');
    return n;
  }
  // 名札（def $pr : 語）は、この写しの中で定義より後の発言で使える
  // 囲みの1行目の見出し（N4。設計書 15.1）：##h-261217-1140 from:@Claude on:@KAGARI。番号は ai-note fill が付ける（## from:@Claude とだけ書く）。t: は書かない
  // 引用の中身を写しに書く形にする：字の " は "" と重ねる（公開 Issue #27）
  const quoteOut = (v) => String(v).replaceAll('"', '""');
  function parseHeading(line) {
    const x = /^##(h-[0-9a-z-]+)?([\s\S]*)$/.exec(line.trim());
    if (!x) throw new Error('見出しは ## で始める');
    const h = { id: null, from: null, on: null };
    if (x[1]) {
      if (!headingIdOk(x[1])) throw new Error('見出しの番号は h-年月日6けた-時分4けた（h-261217-1140）。番号は ai-note fill が付けるので、## from:@名前 と書けばよい');
      h.id = x[1];
    }
    if (x[2] && !/^\s/.test(x[2])) throw new Error('## の後は見出しの番号か空白（## from:@Claude と書けば、ai-note fill が番号を付ける）');
    for (const [, part] of x[2].matchAll(/\s*(on:(?:[^\s"]*(?:"[^"]*")+\S*|\S+)|\S+)/g)) {
      if (part.startsWith('from:')) {
        if (h.from) throw new Error('from: が2つある');
        const nm = /^from:@([A-Za-z]\w*)$/.exec(part);
        if (!nm) throw new Error('from: の後は @名前（話し手）');
        if (!(nm[1] in NAME_KIND)) throw new Error('名前「@' + nm[1] + '」は辞書にない');
        h.from = nm[1];
      } else if (part.startsWith('on:')) {
        if (h.on) throw new Error('on: が2つある');
        h.on = parseOne('#1 feel (' + part.slice(3) + ')', []).head;
      } else if (part.startsWith('t:')) throw new Error('見出しに t: は書かない（番号が日時を持つ）');
      else throw new Error('見出しに書けるのは 番号・from:@名前・on:語 だけ');
    }
    if (!h.from) throw new Error('見出しに from:@名前（話し手）が要る');
    return h;
  }
  function headingStr(h) {
    const on = h.on ? ' on:' + serializeOne({ n: 1, act: 'say', head: h.on, cases: [] }).replace(/^#1 say \(/, '').replace(/\)$/, '') : '';
    return (h.id ? '##' + h.id : '##') + ' from:@' + h.from + on;
  }
  // ---- ひな形（def tpl.…・tpl:・ok:tpl:。progress の core/src/ailang_tpl.rs と同じ） ----
  const TPL_SAMPLE = { tm: 'tm"2026-01-01T09:00"', th: 'th"見本"', pl: 'pl"見本"', si: 'si"1 min"', ag: '@Owner', n: '1', txt: 'txt"見本"' };
  const TPL_KIND = { req: '依頼', say: '報告' }, TPL_SAY_KEYS = ['th', 'took', 're', 'to'], TPL_DEF_MAX = 2000;
  const tplName = (x) => /^[a-z][a-z0-9]{0,11}$/.test(x);
  // 「#番号 働き」を外した残り
  const afterAct = (s, act) => { const r = /^#\d+\s*([a-z]+)\s+([\s\S]*)$/.exec(s.trim()); return r && r[1] === act ? r[2] : null; };
  const isTplDef = (s) => (afterAct(s, 'def') || '').startsWith('tpl.');
  const isTplCall = (s) => /^(?:\S+\s+)?tpl:/.test(afterAct(s, 'req') || '') || /^(?:(?:@|ag\.take)\S*\s+)?tpl:/.test(afterAct(s, 'say') || '');
  function tplId(id) {
    const k = id.indexOf('.'), name = k < 0 ? id : id.slice(0, k), v = k < 0 ? null : id.slice(k + 1);
    if (v != null && !/^[1-9]\d*$/.test(v)) throw new Error('ひな形の版「' + v + '」が読めない（tpl:stage.2 の形）');
    if (!tplName(name)) throw new Error('ひな形の名前「' + name + '」が読めない');
    return { name, version: v == null ? null : +v };
  }
  // 引用の中を _ にした写し（長さは同じ）
  const maskQuotes = (s) => { let q = false; return s.replace(/[\s\S]/g, (c) => { if (c === '"') { q = !q; return c; } return q ? '_' : c; }); };
  // 完了条件の中の tpl:名前[.版]。なければ null
  function tplOkRef(s) {
    const m = maskQuotes(s), found = [];
    for (const x of m.matchAll(/(?<=[\s)])ok:/g)) {
      const at = x.index + 3, rest = m.slice(at);
      if (rest.startsWith('tpl:')) found.push([at, at + /^[^\s;)]*/.exec(rest)[0].length, false]);
      else if (rest.startsWith('and(')) {
        const end = rest.indexOf(')');
        let p = at + 4;
        for (const it of rest.slice(4, end < 0 ? undefined : end).split(';')) {
          const from = p + (it.length - it.trimStart().length);
          if (it.trim().startsWith('tpl:')) found.push([from, from + it.trim().length, true]);
          p += it.length + 1;
        }
      }
    }
    if (found.length > 1) throw new Error('完了条件に書ける報告のひな形（tpl:名前）は1つだけ');
    if (!found.length) return null;
    const [a, b, inAnd] = found[0];
    return Object.assign(tplId(s.slice(a + 4, b)), { a, b, inAnd });
  }
  const tplFillOk = (s, r, labels) => { const has = labels.map((l) => 'has:' + word(l)).join('; '); return s.slice(0, r.a) + (r.inAnd || labels.length === 1 ? has : 'and(' + has + ')') + s.slice(r.b); };
  // 本体を、字（文字列）と穴 { n, ty } に分ける。引用の中の $ と ^ は字のまま
  function tplParts(body) {
    const m = maskQuotes(body), out = [];
    if (m.includes('^')) throw new Error('ひな形の本体に ^番号（ほかの発言）は書けない（使うスレッドごとに指す物が変わるため）');
    let at = 0;
    for (const x of m.matchAll(/\$([A-Za-z0-9]*)(?:\(([A-Za-z0-9]*)\))?/g)) {
      if (!tplName(x[1]) || !Object.hasOwn(TPL_SAMPLE, x[2] || '')) throw new Error('穴は $名前(種類) の形で書く（名前は英小文字で始まる英小文字・数字 1〜12字、種類は ' + Object.keys(TPL_SAMPLE).join('・') + '）：$' + x[1]);
      out.push(body.slice(at, x.index), { n: x[1], ty: x[2] });
      at = x.index + x[0].length;
    }
    out.push(body.slice(at));
    return out;
  }
  function tplHoles(body) {
    const out = [];
    for (const p of tplParts(body)) {
      if (typeof p === 'string') continue;
      const had = out.find((x) => x.n === p.n);
      if (had && had.ty !== p.ty) throw new Error('穴 $' + p.n + ' の種類が2つある（' + had.ty + '・' + p.ty + '）');
      if (!had) out.push(p);
    }
    return out;
  }
  const tplQuoteEnd = (s) => { const r = /^(?:[^"]|"")*"/.exec(s); return r ? r[0].length : -1; };
  const tplFits = (ty, v) => (ty === 'ag' ? v[0] === '@' && v.slice(1) in NAME_KIND
    : ty === 'n' ? /^-?\d[\d.]*$/.test(v)
      : v.startsWith(ty + '"') && !v.includes('\n') && v.length > ty.length + 2 && tplQuoteEnd(v.slice(ty.length + 1)) === v.length - ty.length - 1);
  function tplFill(body, c) {
    const full = tplParts(body).map((p) => {
      if (typeof p === 'string') return p;
      const v = c.args[p.n] || '';
      if (!(tplFits(p.ty, v) || (c.kind === 'say' && v === 'unk'))) throw new Error(p.n + ': の値「' + v + '」は、穴の種類 ' + p.ty + ' に合わない');
      return v;
    }).join('');
    if (c.kind === 'req') return '#' + c.n + ' req ' + c.to + ' ' + full;
    return '#' + c.n + ' say ' + (c.to ? c.to + ' ' : '') + '(ac.halt+fit.did th:' + c.args.th + ') ' + full + (c.args.took ? ' took:' + c.args.took : '') + ' ' + c.tail;
  }
  const tplSample = (kind, body) => tplFill(body, { kind, n: 1, to: kind === 'req' ? '@Duet' : '', args: Object.assign(Object.fromEntries(tplHoles(body).map((h) => [h.n, TPL_SAMPLE[h.ty]])), kind === 'say' ? { th: '^1' } : {}), tail: '!test %100' });
  const tplLabels = (body) => (parseOne(tplSample('say', body), []).rec || []).map((x) => x[0]);
  function tplCheckSay(body) {
    const form = '報告のひな形の本体は say is:{ラベル:$穴(種類); …} の形で書く（決まった値・宛先・根拠・ほかの格は書かない）';
    if (!(body.startsWith('is:{') && body.endsWith('}'))) throw new Error(form);
    const ps = tplParts(body), count = (ps.length - 1) / 2;
    ps.forEach((p, k) => {
      if (typeof p === 'string') return;
      if (TPL_SAY_KEYS.includes(p.n)) throw new Error('穴の名前「' + p.n + '」は使えない（報告の呼び出しで決まった意味がある：' + TPL_SAY_KEYS.join('・') + '）');
      if (!/:\s*$/.test(ps[k - 1]) || !/^\s*[;}]/.test(ps[k + 1])) throw new Error(form);
    });
    if (tplHoles(body).length !== count) throw new Error('報告のひな形では、同じ穴を2つの欄に使えない');
    let n; try { n = tplLabels(body).length; } catch (e) { throw new Error('本体が読めない（穴に見本の値を入れて確かめた）：' + e.message); }
    if (n !== count) throw new Error(form);
  }
  function tplPick(book, kind, name, version) {
    const all = book.filter((x) => x.name === name);
    const t = version != null && all.length > 1 ? all[version - 1] : all[all.length - 1];
    if (!t && all.length) throw new Error('ひな形「' + name + '」の版 ' + version + ' の本体が、この写しにない（書いてあるのは ' + all.length + ' つ）。ほかの版では読まない');
    if (!t) throw new Error('ひな形「' + name + '」の本体が、この写しの前の方にない。使う前に #n def tpl.' + name + ' … の登録を写すか、全文で書く');
    if (t.kind !== kind) throw new Error('ひな形「' + name + '」は' + TPL_KIND[t.kind] + 'のひな形（' + TPL_KIND[kind] + 'には使えない）');
    return t;
  }
  const tplFillReport = (s, book) => { const r = tplOkRef(s); return r ? tplFillOk(s, r, tplLabels(tplPick(book, 'say', r.name, r.version).body)) : s; };
  function parseTplDef(s, book) {
    const form = 'ひな形の登録は #1 def tpl.名前 ja"読み" en"reading" : req 本体（報告なら : say is:{…}）の形で書く';
    s = s.trim();
    if ([...s].length > TPL_DEF_MAX) throw new Error('ひな形の登録は ' + TPL_DEF_MAX + ' 文字まで');
    if (s.includes('\n')) throw new Error('ひな形の登録は1行に1つ');
    const r = /^tpl\.(\S+)\s+ja"([^"]*)"\s*en"([^"]*)"\s*:\s*([\s\S]*)$/.exec(afterAct(s, 'def') || '');
    if (!r) throw new Error(form);
    if (!tplName(r[1])) throw new Error('ひな形の名前は、英小文字で始まる英小文字・数字 1〜12字');
    const ja = r[2].trim(), en = r[3].trim();
    for (const [k, v, max] of [['ja', ja, 40], ['en', en, 60]]) if (!v || [...v].length > max) throw new Error(k + '" の読みは 1〜' + max + ' 文字');
    const b = /^(req|say)(?=[\s(])([\s\S]*)$/.exec(r[4]);
    if (!b) throw new Error('ひな形にできるのは、依頼（: req 本体）と報告（: say is:{…}）だけ');
    const t = { kind: b[1], name: r[1], ja, en, body: b[2].trim() };
    if (/^(@|ag\.take)/.test(t.body)) throw new Error('ひな形の本体に宛先は書かない（呼び出しのたびに @名前 と書く）');
    if (t.body.startsWith('tpl:')) throw new Error('ひな形の本体に、ほかのひな形は書けない（依頼の完了条件の ok:tpl:名前.版 だけは書ける）');
    if (book.some((x) => x.name === t.name && x.kind !== t.kind)) throw new Error('ひな形の名前「' + t.name + '」は、別の種類（依頼と報告）でもう使っている');
    if (t.kind === 'say') tplCheckSay(t.body);
    else {
      if (tplHoles(t.body).some((h) => h.ty === 'txt')) throw new Error('種類 txt（文）の穴は、報告のひな形だけ');
      const o = tplOkRef(t.body);
      if (o && o.version == null) throw new Error('ひな形の本体で報告のひな形を指すときは、版まで書く（ok:tpl:' + o.name + '.1）');
      const full = tplFillReport(t.body, book);
      try { parseOne(tplSample('req', full), []); } catch (e) { throw new Error('本体が読めない（穴に見本の値を入れて確かめた）：' + e.message); }
    }
    return t;
  }
  function parseTplCall(s) {
    const kind = afterAct(s, 'say') != null ? 'say' : 'req';
    const form = kind === 'req' ? 'ひな形の呼び出しは #1 req @名前 tpl:ひな形の名前 穴:値 … の形で書く（ほかの格・ok:・re: は付けない）'
      : '報告のひな形の呼び出しは #2 say tpl:ひな形の名前 th:^依頼の番号 穴:値 … !test %100 の形で書く（書き足せるのは took:si"28 min" だけ）';
    const r = /^(?:(\S+)\s+)?tpl:(\S*)([\s\S]*)$/.exec(afterAct(s, kind));
    if (!r) throw new Error(form);
    const to = r[1] || '';
    if (kind === 'req' && !to) throw new Error('req には宛先（@名前）が要る');
    if (to && to !== 'ag.take' && !(to[0] === '@' && to.slice(1) in NAME_KIND)) throw new Error('宛先「' + to + '」が読めない');
    const c = Object.assign(tplId(r[2]), { kind, to, n: +/^#(\d+)/.exec(s.trim())[1], args: {}, tail: '' });
    let rest = r[3].trim();
    while (rest) {
      if (kind === 'say' && rest[0] === '!') { c.tail = rest; break; }
      const k = /^([a-z][a-z0-9]{0,11}):/.exec(rest);
      if (!k) throw new Error(form);
      rest = rest.slice(k[0].length);
      // 値：種類"…"（引用の中に空白があってよい）か、空白までの字
      const q = /^[^\s"]*"/.exec(rest);
      let end = /^\S*/.exec(rest)[0].length;
      if (q) { const e = tplQuoteEnd(rest.slice(q[0].length)); if (e < 0) throw new Error(k[1] + ': の値が " で閉じていない'); end = q[0].length + e; }
      if (/^\S/.test(rest.slice(end))) throw new Error(form);
      if (Object.hasOwn(c.args, k[1])) throw new Error(k[1] + ': が2つある');
      c.args[k[1]] = rest.slice(0, end);
      rest = rest.slice(end).trim();
    }
    if (kind === 'say') {
      if (!/^\^\d+$/.test(c.args.th || '')) throw new Error('報告のひな形には、終えた依頼の番号 th:^番号 が要る');
      if (c.args.took != null && !tplFits('si', c.args.took)) throw new Error('took: は量で書く（took:si"28 min"）');
      if (!c.tail || c.tail.includes('\n')) throw new Error('報告のひな形には、最後に根拠（!test %100・!see %100 など）が要る');
    }
    return c;
  }
  function tplExpand(body, c) {
    const hs = tplHoles(body), say = c.kind === 'say';
    const extra = Object.keys(c.args).find((k) => !(say && (k === 'th' || k === 'took')) && !hs.some((h) => h.n === k));
    if (extra) throw new Error('このひな形に「' + extra + '」という穴はない（穴：' + (hs.map((h) => h.n).join('・') || 'なし') + '）');
    const lack = hs.map((h, k) => k).filter((k) => !Object.hasOwn(c.args, hs[k].n));
    if (lack.length) {
      const ls = say ? tplLabels(body) : [];
      throw new Error('ひな形の値が足りない：' + lack.map((k) => (ls[k] ? word(ls[k]) + ' ' : '') + hs[k].n + '（' + hs[k].ty + '）').join('・') + (say ? '。分からない値は ' + hs[lack[0]].n + ':unk と書けば送れる' : ''));
    }
    return tplFill(body, c);
  }
  // 発言の写しの並び → 登録を book に足し、ひな形を使う発言は全文にした並び（登録は除く）
  function openTemplates(groups, book) {
    return groups.flatMap((g) => {
      try {
        if (isTplDef(g)) { book.push(parseTplDef(g, book)); return []; }
        if (isTplCall(g)) { const c = parseTplCall(g); return [tplFillReport(tplExpand(tplPick(book, c.kind, c.name, c.version).body, c), book)]; }
        return [afterAct(g, 'req') != null ? tplFillReport(g, book) : g];
      } catch (e) { throw new Error((/^#\d+/.exec(g) || ['#?'])[0] + '：' + e.message); }
    });
  }
  // 名札（def $pr : 語）は、この写しの中で定義より後の発言で使える。1行目が見出しなら us.heading に入れる
  // book：前の写しで登録したひな形（us.templates）。渡すと、この写しでも使える（渡した物は変えない）
  const parse = (text, book) => {
    const defs = [...(book || [])];
    const tags = [];
    const lines = text.split('\n');
    const k = lines.findIndex((l) => l.trim());
    let heading = null;
    if (k >= 0 && lines[k].trim().startsWith('##')) {
      heading = parseHeading(lines[k]);
      text = lines.slice(k + 1).join('\n');
    }
    const us = openTemplates(text.split(/\n(?=\s*#\d)/).map((x) => x.trim()).filter(Boolean), defs).map((g) => {
      const u = parseOne(g, tags);
      if (u.tag) tags.push({ name: u.tag, body: u.head });
      return u;
    });
    // 穴のある問いに yes・no で答えたら断る（同じ写しの中の ^n だけ）
    us.forEach((u, k) => {
      if (u.act !== 'ans' || (u.answer !== 'yes' && u.answer !== 'no') || !/^\d+$/.test(String(u.re))) return;
      const q = us.find((x) => x.n === +u.re);
      if (q && holeCount(q) > 0) throw new Error((us.length > 1 ? (k + 1) + 'つ目の発言：' : '') + HOLE_YES_NO);
    });
    if (heading) us.heading = heading;
    if (defs.length) us.templates = defs;
    return us;
  };

  // ---- 構文 → 写し（格は決まった順に並べる） ----
  function word(t) {
    if (t.unk) return 'unk';
    if (t.hole) return '?' + (t.kind || '') + (t.stroke ? '.' + t.stroke + (t.sub ? '+' + t.sub : '') : '');
    if (t.tag) return '$' + t.tag;
    if (t.list) return '[' + t.list.map((x) => termStr(x, false)).join('; ') + ']';
    // 「〜するか」は ?( … )・?or( … ) のまま（かっこで囲まない）
    if (t.clause) return isAsk(t.clause) ? nodeStr(t.clause) : '(' + nodeStr(t.clause) + ')';
    if (t.var) return t.var;
    if (t.name) return '@' + t.name;
    if (t.ref != null) return '^' + t.ref;
    if (t.num != null) return (t.cmp || '') + t.num;
    if (t.si != null) return (t.cmp || '') + (isMoney(t.si) ? 'money"' : 'si"') + t.si + '"';
    if (t.chem != null) return 'chem"' + t.chem + '"';
    if (t.math != null) return 'math"' + t.math + '"';
    if (t.txt != null) return 'txt"' + quoteOut(t.txt) + '"';
    if (COLOR.is(t.sign)) return 'color"' + t.sign.slice(COLOR.PRE.length) + '"';
    if (t.sign != null) return PIC.is(t.sign) ? 'pic"' + t.sign.slice(PIC.PRE.length) + '"' : 'sign"' + t.sign + '"';
    if (t.err) return 'err"' + t.value + '"';
    if (t.id_value) return 'id"' + t.value + '"';
    if (t.pos) return 'pos"' + t.value + '"';
    if (t.st) return 'st"' + t.value + '"';
    if (t.opn) return 'op"' + t.value + '"';
    // 種類つきの値は 語"値"（th.swap+take"#23"）、種類なしは th"…"
    if (t.kind && t.value != null) return t.kind + (t.stroke ? '.' + t.stroke + (t.sub ? '+' + t.sub : '') : '') + '"' + quoteOut(t.value) + '"';
    if (t.quote != null) return 'ja"' + t.quote + '"' + (t.mood ? '.' + t.mood : '') + (t.asp ? '.' + t.asp : '') + (t.able ? '-able' : '');
    let w = (t.pre ? t.pre + '-' : '') + t.kind;
    if (t.stroke) w += '.' + t.stroke + (t.sub ? '+' + t.sub : '');
    if (t.mood) w += '.' + t.mood;
    if (t.asp) w += '.' + t.asp;
    if (t.able) w += '-able';
    if (t.er) w += '-er';
    return w;
  }
  function termStr(t, paren) {
    let w = word(t);
    // 名札を使う所は $pr だけ（中身の of: は定義に書いてある）
    if (t.of && !t.tag) { w += ' of:' + termStr(t.of, true); if (paren) w = '(' + w + ')'; }
    return w;
  }
  const clauseStr = (head, cases) => termStr(head, false) + sortCases(cases).map((c) => ' ' + c.c + ':' + termStr(c.v, true)).join('');
  const exprStr = (e) => e.op + '(' + (e.v ? e.v.x + ':' + termStr(e.v.k, true) + '; ' : '') + e.items.map(nodeStr).join('; ') + ')';
  function nodeStr(n) { return n.nt === 'e' ? exprStr(n) : clauseStr(n.head, n.cases); }
  // 根拠の写し（前に空白つき）
  const markStr = (x) => ' !' + x.ev + (x.who ? '(' + x.who + ')' : '') + (x.cert != null ? ' %' + x.cert : '');
  function serializeOne(u) {
    // 優先度・中止条件は、依頼全体の格の並びの最後に、この順で書く
    const pr = (u.prio ? ' prio:' + u.prio : '') + (u.stop ? ' stop:(' + nodeStr(u.stop) + ')' : '');
    let s = '#' + u.n + ' ' + u.act;
    if (u.to) s += ' ' + (u.to.name ? '@' + u.to.name : 'ag.take');
    if (u.re != null) s += ' re:^' + u.re;
    if (u.answer) s += ' ' + u.answer;
    if (u.def) s += ' ' + u.def.copy + ' ja"' + u.def.ja + '" en"' + u.def.en + '" :';
    if (u.tag) s += ' $' + u.tag + ' : ' + termStr(u.head, false);
    else if (u.expr) s += sortCases(u.cases).map((c) => ' ' + c.c + ':' + termStr(c.v, true)).join('') + pr + ' ' + (u.marks ? u.expr.op + '(' + u.expr.items.map((n, k) => nodeStr(n) + markStr(u.marks[k])).join('; ') + ')' : exprStr(u.expr));
    else if (u.head) s += ' (' + clauseStr(u.head, u.cases) + pr + ')';
    s += reportStr(u);
    if (u.ev) s += markStr(u);
    else if (u.cert != null) s += ' %' + u.cert;
    return s;
  }
  const serialize = (us) => (us.heading ? headingStr(us.heading) + '\n' : '') + us.map(serializeOne).join('\n');

  // ---- 構文 → 図のデータ（位置・記号・線・枠） ----
  const GLYPH_FIELDS = ['kind', 'stroke', 'sub', 'asp', 'mood', 'able', 'name', 'value', 'pre', 'er', 'tag', 'hole', 'unk', 'id_value', 'err', 'pos', 'st', 'opn', ...VALUE_FIELDS];
  function glyphOf(t) {
    const g = {};
    if (t.var) { g.var = t.var; if (t.varOf) g.vt = glyphOf(t.varOf); return g; }
    for (const k of GLYPH_FIELDS) if (t[k] != null) g[k] = t[k];
    if (t.of) g.corner = glyphOf(t.of);
    // ならび（G3）：中の語を1つずつ。画面は縦に積んで左に角かっこ、4つ目からは「ほか n」
    if (t.list) g.list = t.list.map(glyphOf);
    return g;
  }
  // ならびの記号の大きさ（幅・高さ）：1行 30、見せるのは LIST_SHOW 個まで、多ければ「ほか n」の行
  // 座標 pos"…" は切ると値が分からないので、写しの形のまま全部見せ、入らなければ幅を広げる（2026-12-26。公開 Issue #39。progress の list_size・aiListBox と同じ）
  const listPos = (t) => (t.pos && !t.tag && !t.of && !t.corner ? t.value : null);
  const listSize = (xs) => {
    const n = xs.length;
    return [Math.max(LIST_W, ...xs.slice(0, LIST_SHOW).map((t) => (listPos(t) == null ? 0 : 48 + len(listPos(t)) * 8))), (Math.min(n, LIST_SHOW) + (n > LIST_SHOW ? 1 : 0)) * 30 + 8];
  };

  // ---- 範囲・節の値・def のある発言の図（9.13）：箱を入れ子にして並べる。寸法は progress の変換器と同じ ----
  // 記号の下の読みの字数は、辞書の日本語の読みから見積もる（ここでは読みを作らないので）
  const WORD_JA = Object.fromEntries(D.words.map((w) => [w.copy, w.ja]));
  const NAME_JA = Object.fromEntries(D.names.map((x) => [x.code, x.ja]));
  let inClaim = false;
  const ASP_LEN = { did: 4, ing: 6, 'ing.did': 8, plan: 6, must: 11, can: 5, may: 6, want: 5 };
  function labelLen(t) {
    if (t.name) return len(NAME_JA[t.name] || t.name);
    if (t.ref != null) return 2;
    if (t.var) return len(labelOf(t.varOf || {})) + 2;
    let n = len(labelOf(t));
    if (t.of) n += len(labelOf(t.of)) + 1;
    // 主張の枠の中では、相の読み（した）などの幅も入れる（枠の線に字が重ならないように。枠のない図の幅は今までのまま）
    if (inClaim) for (const k of [t.mood, t.asp, t.able && 'can']) if (k) n += ASP_LEN[k] || 0;
    return n;
  }
  function labelOf(t) {
    if (t.hole) return holeLabel(t);
    if (t.sign) return SIGN.ja(t.sign);
    if (t.name) return NAME_JA[t.name] || t.name;
    const c = t.kind + (t.stroke ? '.' + t.stroke + (t.sub ? '+' + t.sub : '') : '');
    return WORD_JA[c] || WORD_JA[t.kind] || '語語語語';
  }
  function termBox(t, r) {
    if (t.list) { const [w, h] = listSize(t.list); return [w, h, w / 2, h / 2]; }
    // 名札：名前の枠（中身の形によらず同じ大きさ）。下に中身の読み
    if (t.tag) { const w = Math.max(2 * r + 28, Math.min(labelLen(t) * 13, 200) + 8); return [w, 2 * r + 30, w / 2, r + 4]; }
    const corner = t.of ? 18 : 0;
    let w, cx;
    if (t.quote != null) { w = Math.min(len(t.quote), 9) * 14 + 30; cx = w / 2; }
    else if (t.txt != null) { w = Math.min(len(t.txt), 13) * 14 + 34; cx = w / 2; }
    else if (t.num != null || t.si != null) { w = len(t.num != null ? t.num : t.si) * 13 + 16 + (isPeak(t) ? 39 : t.cmp ? 13 : 0); cx = w / 2; }
    else if (t.chem != null || t.math != null) { w = Math.min(len(t.chem != null ? t.chem : t.math), 25) * 12 + 16; cx = w / 2; }
    else if (t.value != null && !t.var) { w = 2 * r + 18 + Math.min(len(t.value), 18) * 8; cx = r + 6; }
    else { w = Math.max(2 * r + 20, Math.min(labelLen(t) * 13, 200) + 8) + (t.var ? 14 : 0); cx = w / 2; }
    return [w, 2 * r + 26 + corner, cx, r + corner];
  }
  function treeScene() {
    const sc = { glyphs: [], lines: [], boxes: [] };
    sc.add = (t, x, y, r, bx) => { const g = Object.assign({ id: sc.glyphs.length, x: Math.round(x), y: Math.round(y), r }, glyphOf(t)); if (bx != null) g.box = bx; sc.glyphs.push(g); return g.id; };
    sc.box = (op, parent, slot, x, y) => { const b = { id: 'b' + sc.boxes.length, op, parent: parent || null, slot, x: Math.round(x), y: Math.round(y), w: 0, h: 0 }; sc.boxes.push(b); return b; };
    return sc;
  }
  function placeTerm(sc, t, x, y, r, bx) {
    if (t.clause) {
      const [, w, h] = placeNode(treeScene(), t.clause, 0, 0, null, 0, null);
      const inner = placeNode(sc, t.clause, x + 12, y + 12, null, 0, null)[0];
      const f = sc.box('val', null, 0, x, y);
      f.w = Math.round(w + 24); f.h = Math.round(h + 24);
      sc.boxes.find((b) => b.id === inner).parent = f.id;
      return [f.id, w + 24, h + 24];
    }
    const [w, h, cx, cy] = termBox(t, r);
    return [sc.add(t, x + cx, y + cy, r, bx), w, h];
  }
  // 件数（n:）がただの数（約・以内などの印つきを含む）なら、線にせず述語の記号の下に「玉3つ＋数」で添える（2026-12-17。設計書 15.9 の案A）。
  // 単位つきの値・語などの n: は、今までどおり線で描く
  // n:?（何件の穴。設計書 15.4）も同じ所に「?」で添える
  const plainCount = (v) => !!v && ((v.num != null && Object.keys(v).every((k) => k === 'num' || k === 'cmp')) || (v.hole === true && Object.keys(v).length === 1));
  // 記号に添える数：[格, 図のデータの欄]。回数 times:（2026-12-22〜。設計書 17.1）は「回る矢印＋数」で、件数の下の行に置く（progress の画面と同じ）
  const COUNT_CASES = [['n', 'count'], ['times', 'times']];
  function splitCount(cases) {
    const marks = {};
    const rest = cases.filter((c) => {
      const f = COUNT_CASES.find(([k]) => k === c.c && plainCount(c.v));
      if (!f || marks[f[1]]) return true;
      marks[f[1]] = Object.assign({}, c.v);
      return false;
    });
    return [rest, Object.keys(marks).length ? marks : null];
  }
  const COUNT_H = 22;
  // 図の記号から、添えた数を格に戻す
  const countCases = (g) => COUNT_CASES.filter(([, f]) => g && g[f]).map(([c, f]) => ({ c, v: Object.assign({}, g[f]) }));
  function placeClause(sc, c, x, y, id) {
    const [cs, cnt] = splitCount(c.cases);
    const ag = cs.find((k) => k.c === 'ag');
    const others = sortCases(cs.filter((k) => k.c !== 'ag'));
    const size = (t, r) => { const p = placeTerm(treeScene(), t, 0, 0, r, 'x'); return [p[1], p[2]]; };
    const a = ag ? size(ag.v, 22) : null;
    const hd = size(c.head, 24);
    if (cnt) hd[1] += COUNT_H * Object.keys(cnt).length;
    const os = others.map((k) => size(k.v, 22));
    const osh = os.reduce((s, z) => s + z[1], 0) + 14 * (Math.max(os.length, 1) - 1);
    const osw = os.reduce((m, z) => Math.max(m, z[0]), 0);
    const h = Math.max(hd[1], a ? a[1] : 0, osh);
    let cx = x, agT = null;
    if (a) { agT = placeTerm(sc, ag.v, cx, y + (h - a[1]) / 2, 22, id)[0]; cx += a[0] + 56; }
    const head = placeTerm(sc, c.head, cx, y + (h - hd[1]) / 2, 24, id)[0];
    if (cnt && typeof head === 'number') Object.assign(sc.glyphs[head], cnt);
    cx += hd[0];
    if (agT != null) sc.lines.push({ c: 'ag', from: agT, to: head });
    let oy = y + (h - osh) / 2;
    others.forEach((k, j) => { const tg = placeTerm(sc, k.v, cx + 64, oy, 22, id)[0]; sc.lines.push({ c: k.c, from: head, to: tg }); oy += os[j][1] + 14; });
    return [cx - x + (others.length ? 64 + osw : 0), h];
  }
  // 節か式を置く。k は いちばん外の and・or・then の中身の番号（^n.k）
  function placeNode(sc, n, x, y, parent, slot, k) {
    const b = sc.box(n.nt === 'c' ? 'clause' : n.op, parent, slot, x, y);
    if (k != null) b.k = k;
    let w, h;
    if (n.nt === 'c') [w, h] = placeClause(sc, n, x, y, b.id);
    else {
      const sizes = n.items.map((it) => { const p = placeNode(treeScene(), it, 0, 0, null, 0, null); return [p[1], p[2]]; });
      const maxW = sizes.reduce((m, z) => Math.max(m, z[0]), 0);
      if (n.op === 'not') { placeNode(sc, n.items[0], x + 14, y + 16, b.id, 0, null); [w, h] = [sizes[0][0] + 28, sizes[0][1] + 30]; }
      else if (n.op === 'and' || n.op === 'or') {
        let cy = y;
        n.items.forEach((it, j) => { placeNode(sc, it, x + 52, cy, b.id, j, null); cy += sizes[j][1] + 16; });
        [w, h] = [52 + maxW, cy - y - 16];
      } else if (n.op === 'then') {
        const hh = sizes.reduce((m, z) => Math.max(m, z[1]), 0);
        let cx = x;
        n.items.forEach((it, j) => { placeNode(sc, it, cx, y + (hh - sizes[j][1]) / 2, b.id, j, null); cx += sizes[j][0] + 64; });
        [w, h] = [cx - x - 64, hh];
      } else if (n.op === '?' || n.op === '?or') {
        // 「〜するか」：左にひし形の「？」、右に中身（どれかは縦に並べる）
        const total = sizes.reduce((a, z) => a + z[1], 0) + 16 * (sizes.length - 1);
        const hh = Math.max(total, 48);
        let cy = y + (hh - total) / 2;
        n.items.forEach((it, j) => { placeNode(sc, it, x + 60, cy, b.id, j, null); cy += sizes[j][1] + 16; });
        [w, h] = [60 + maxW, hh];
      } else if (n.op === 'if') {
        const row1 = Math.max(sizes[0][1], 48);
        placeNode(sc, n.items[0], x + 60, y + (row1 - sizes[0][1]) / 2, b.id, 0, null);
        let cy = y + row1 + 18;
        for (let j = 1; j < n.items.length; j++) { placeNode(sc, n.items[j], x + 60, cy, b.id, j, null); cy += sizes[j][1] + 18; }
        [w, h] = [60 + maxW, cy - y - 18];
      } else {
        // all・some：枠の左上に ∀・∃ と変数の種類
        if (n.v) { b.var = n.v.x; b.vt = glyphOf(n.v.k); }
        placeNode(sc, n.items[0], x + 14, y + 36, b.id, 0, null);
        [w, h] = [Math.max(sizes[0][0] + 28, 150), sizes[0][1] + 50];
      }
    }
    b.w = Math.round(w); b.h = Math.round(h);
    return [b.id, w, h];
  }
  // 確かさ：目盛りは10%きざみ、横に書く正確な数は cert（C3）。図から写しに戻すときも cert を使い、cert のない前の図は目盛り × 10
  const putCert = (out, cert) => { if (cert != null) { out.ticks = Math.round(cert / 10); out.cert = cert; } };
  const certOf = (v) => (v.cert != null ? v.cert : v.ticks != null ? v.ticks * 10 : null);
  // 主張の枠の大きさ：中身のまわりと、下の根拠の行（寸法は progress の変換器と同じ）
  const MARK_PAD = 14, MARK_ROW = 52;
  // 主張ごとの根拠が付いた and( … )：項目の箱に mark（根拠と、それを囲む枠の場所）を持たせる
  function placeClaims(sc, e, x, y, marks) {
    const b = sc.box(e.op, null, 0, x, y);
    let cy = y, wide = 0;
    inClaim = true;
    e.items.forEach((it, j) => {
      const [kid, w, h] = placeNode(sc, it, x + 52 + MARK_PAD, cy + MARK_PAD, b.id, j, j + 1), k = marks[j], gl = evLabel(k);
      const mw = Math.round(Math.max(w + MARK_PAD * 2 + 28, Math.min(len(gl), 18) * 14 + 170)), mh = Math.round(h + MARK_PAD + MARK_ROW);
      const v = { ev: k.ev, gl, x: x + 52, y: cy, w: mw, h: mh };
      if (k.who) v.who = k.who;
      putCert(v, k.cert);
      sc.boxes.find((z) => z.id === kid).mark = v;
      wide = Math.max(wide, mw);
      cy += mh + 28;
    });
    inClaim = false;
    const w = 52 + wide, h = cy - y - 28;
    b.w = Math.round(w); b.h = Math.round(h);
    return [b.id, w, h];
  }
  // 図の箱から主張ごとの根拠を読み戻す。1つでも付いていれば、全部の項目に要る（抜けを補わない）
  function marksOfScene(sc) {
    const kids = sc.boxes.filter((b) => b.parent === sc.body).sort((p, q) => p.slot - q.slot);
    if (kids.every((b) => !b.mark)) return null;
    return kids.map((b) => {
      if (!b.mark || !b.mark.ev) throw new Error('図のデータの形が正しくない（根拠のない主張がある）');
      const k = { ev: b.mark.ev }, c = certOf(b.mark);
      if (b.mark.who) k.who = b.mark.who;
      if (c != null) k.cert = c;
      return k;
    });
  }
  // 発言の中身を置く。いちばん外の and・or・then の中身には番号（^n.k）
  function placeRoot(sc, n, x, y, marks) {
    if (marks) return placeClaims(sc, n, x, y, marks);
    if (!(n.nt === 'e' && ['and', 'or', 'then'].includes(n.op))) return placeNode(sc, n, x, y, null, 0, null);
    const b = sc.box(n.op, null, 0, x, y);
    const sizes = n.items.map((it) => { const p = placeNode(treeScene(), it, 0, 0, null, 0, null); return [p[1], p[2]]; });
    let w, h;
    if (n.op === 'then') {
      let ry = y;
      w = 0;
      for (let st = 0; st < n.items.length; st += THEN_ROW) {
        const row = sizes.slice(st, st + THEN_ROW), hh = row.reduce((m, z) => Math.max(m, z[1]), 0);
        let cx = x;
        row.forEach((z, j) => { placeNode(sc, n.items[st + j], cx, ry + (hh - z[1]) / 2, b.id, st + j, st + j + 1); cx += z[0] + 64; });
        w = Math.max(w, cx - x - 64);
        ry += hh + THEN_ROW_GAP;
      }
      h = ry - y - THEN_ROW_GAP;
    } else {
      let cy = y;
      n.items.forEach((it, j) => { placeNode(sc, it, x + 52, cy, b.id, j, j + 1); cy += sizes[j][1] + 16; });
      [w, h] = [52 + sizes.reduce((m, z) => Math.max(m, z[0]), 0), cy - y - 16];
    }
    b.w = Math.round(w); b.h = Math.round(h);
    return [b.id, w, h];
  }
  // ならびは縦に積むので、大きさを測って並べる図にする。名札を使う所は中身によらず記号1つ
  const deepTerm = (t) => !t.tag && (!!t.clause || !!t.list || (!!t.of && deepTerm(t.of)));
  const needsTree = (u) => !u.tag && (!!u.expr || !!u.def || (!!u.head && deepTerm(u.head)) || u.cases.some((c) => deepTerm(c.v)));
  function layoutTree(u, x0) {
    const sc = treeScene();
    const body = u.expr || { nt: 'c', head: u.head || {}, cases: u.cases };
    const ucases = u.expr ? sortCases(u.cases) : [];
    const y0 = ucases.length ? 84 : 40;
    const m = placeRoot(treeScene(), body, 0, 0, u.marks), bw = m[1], bh = m[2];
    const defw = u.def ? 130 : 0;
    const W = Math.max(bw + 60 + defw, ucases.length ? 160 + 170 * ucases.length : 320);
    const H = bh + 96;
    if (u.to) sc.lines.push({ c: 'to', from: 'tab', to: sc.add(u.to.name ? { name: u.to.name } : { kind: 'ag', stroke: 'take' }, x0 + 145, y0, 18) });
    if (u.re != null) { const id = sc.add({ ref: u.re }, x0 + W - 40, y0, 15); if (u.answer) sc.glyphs[id].answer = u.answer; sc.lines.push({ c: 're', from: 'tab', to: id }); }
    // 発言の格（by: など）：枠の上に置き、枠から線を引く
    ucases.forEach((c, k) => sc.lines.push({ c: c.c, from: 'tab', to: sc.add(c.v, x0 + W - 190 - 170 * k, 34, 16) }));
    const root = placeRoot(sc, body, x0 + 30 + defw, y0 + 50, u.marks)[0];
    const out = { frame: { x: x0, y: y0, w: W, h: H, req: u.act === 'req' }, tab: { n: u.n, act: u.act } };
    if (u.def) {
      const [kd, st] = u.def.copy.split('.');
      const [a, b] = st.split('+');
      const g = sc.add(Object.assign({ kind: kd, stroke: a }, b ? { sub: b } : {}), x0 + 70, y0 + 50 + bh / 2, 28);
      sc.glyphs[g].gl = u.def.ja;
      sc.lines.push({ c: 'def', from: g, to: root });
      out.def = { ja: u.def.ja, en: u.def.en };
    }
    if (u.ev) { out.frame.ev = u.ev; if (u.who) out.frame.who = u.who; }
    Object.assign(out, { glyphs: sc.glyphs, lines: sc.lines, boxes: sc.boxes, body: root });
    putCert(out, u.cert);
    return out;
  }
  function layoutOne(u, x0, W) {
    const y0 = 40, H = 230, cy = y0 + 125;
    const sc = { frame: { x: x0, y: y0, w: W, h: H, req: u.act === 'req' }, tab: { n: u.n, act: u.act }, glyphs: [], lines: [] };
    if (u.ev) { sc.frame.ev = u.ev; if (u.who) sc.frame.who = u.who; }
    putCert(sc, u.cert);
    let id = 0;
    const add = (t, x, y, r) => { const g = Object.assign({ id: id++, x: Math.round(x), y: Math.round(y), r }, glyphOf(t)); sc.glyphs.push(g); return g; };
    if (u.to) { const g = add(u.to.name ? { name: u.to.name } : { kind: 'ag', stroke: 'take' }, x0 + 145, y0, 18); sc.lines.push({ c: 'to', from: 'tab', to: g.id }); }
    // どの発言への返事か：枠の上の右寄りに青丸（線は描かない）
    if (u.re != null) { const g = add({ ref: u.re }, x0 + W - 40, y0, 15); if (u.answer) g.answer = u.answer; sc.lines.push({ c: 're', from: 'tab', to: g.id }); }
    if (!u.head) return sc;
    if (u.tag) {
      // 名札の定義：名札の枠 ＝ 中身（二重線）
      sc.tag = u.tag;
      const a = add(Object.assign({}, u.head, { tag: u.tag }), x0 + W * 0.3, cy, 30), b = add(u.head, x0 + W * 0.7, cy, 30);
      sc.lines.push({ c: 'is', from: a.id, to: b.id });
      return sc;
    }
    const [cs, cnt] = splitCount(u.cases);
    const agc = cs.find((c) => c.c === 'ag');
    const others = cs.filter((c) => c.c !== 'ag').sort((a, b) => CASES.indexOf(a.c) - CASES.indexOf(b.c));
    if (!agc && others.length === 1 && (others[0].c === 'as' || others[0].c === 'is')) {
      const h = add(u.head, x0 + W * 0.3, cy, 30), tg = add(others[0].v, x0 + W * 0.7, cy, 30);
      if (cnt) Object.assign(h, cnt);
      sc.lines.push({ c: others[0].c, from: h.id, to: tg.id });
    } else {
      const h = add(u.head, agc ? x0 + W * 0.38 : x0 + W * 0.33, cy, 30);
      if (cnt) Object.assign(h, cnt);
      if (agc) { const a = add(agc.v, x0 + W * 0.14, cy, 28); sc.lines.push({ c: 'ag', from: a.id, to: h.id }); }
      const n = others.length;
      const ys = n === 1 ? [cy] : n === 2 ? [y0 + 55, y0 + 170] : others.map((_, k) => y0 + 45 + (k * 130) / (n - 1));
      others.forEach((c, k) => { const g = add(c.v, x0 + W * 0.72, ys[k], 28); sc.lines.push({ c: c.c, from: h.id, to: g.id }); });
    }
    return sc;
  }
  function layout(us) {
    const W = us.length > 1 ? 440 : 600;
    let x = 30;
    const scs = us.map((u) => {
      const sc = needsTree(u) ? layoutTree(u, x) : layoutOne(u, x, W);
      addRows(u, sc);
      x += sc.frame.w + 60;
      return sc;
    });
    // 見出しは図にも持たせる（toSVG が1枚の紙と左上の札にする。読み戻しでは使わない）
    if (us.heading) scs.heading = us.heading;
    return scs;
  }
  // 図全体の幅・高さ（枠の右端・下端から。範囲のない図は今までと同じ 690×290 など）
  function sceneSize(scs) {
    const w = scs.reduce((m, s) => Math.max(m, s.frame.x + s.frame.w), 0) + 60;
    const h = scs.reduce((m, s) => Math.max(m, s.frame.y + s.frame.h), 0) + 20;
    return [Math.round(w), Math.max(Math.round(h), 290)];
  }

  // ---- 図のデータ → 構文（描いた物だけから読み戻す） ----
  function termOf(g) {
    if (g.var) return { var: g.var, varOf: g.vt ? termOf(g.vt) : null };
    const t = {};
    for (const k of GLYPH_FIELDS) if (g[k] != null) t[k] = g[k];
    if (g.corner) t.of = termOf(g.corner);
    if (g.list) t.list = g.list.map(termOf);
    return t;
  }
  // 箱から節・式を読み戻す（9.13）：節の箱は中の記号と線、式の箱は子の箱（slot の順）
  function nodeOfBox(sc, id, depth) {
    if (depth > MAX_DEPTH * 3) throw new Error('図のデータの形が正しくない（箱）');
    const G = new Map(sc.glyphs.map((g) => [g.id, g]));
    const b = sc.boxes.find((x) => x.id === id);
    if (!b) throw new Error('図のデータの形が正しくない（箱）');
    const target = (v) => (typeof v === 'string' ? { clause: nodeOfBox(sc, v, depth + 1) } : termOf(G.get(v)));
    const kids = sc.boxes.filter((x) => x.parent === id).sort((p, q) => p.slot - q.slot);
    if (b.op === 'val') return nodeOfBox(sc, kids[0].id, depth + 1);
    if (b.op === 'clause') {
      const members = sc.glyphs.filter((g) => g.box === id).map((g) => g.id);
      const inside = (v) => typeof v === 'number' && members.includes(v);
      const mine = sc.lines.filter((l) => inside(l.from) || (l.c === 'ag' && inside(l.to)));
      const agL = mine.find((l) => l.c === 'ag');
      const headId = agL ? agL.to : mine.length ? mine[0].from : members[0];
      const cs = mine.map((l) => ({ c: l.c, v: l.c === 'ag' ? target(l.from) : target(l.to) }));
      const hg = typeof headId === 'number' ? G.get(headId) : null;
      cs.push(...countCases(hg));
      return { nt: 'c', head: target(headId), cases: sortCases(cs) };
    }
    return { nt: 'e', op: b.op, v: b.var ? { x: b.var, k: termOf(b.vt || {}) } : null, items: kids.map((k) => nodeOfBox(sc, k.id, depth + 1)) };
  }
  function fromSceneOne(sc, ctx) {
    ctx = ctx || {};
    const G = new Map(sc.glyphs.map((g) => [g.id, g]));
    const u = { n: sc.tab.n, act: sc.tab.act };
    const warn = [];
    const skip = [];
    const toL = sc.lines.find((l) => l.from === 'tab' && l.c === 'to');
    if (toL) {
      skip.push(toL.to);
      const g = G.get(toL.to);
      if (g.name) u.to = { name: g.name };
      else if (ctx.to) u.to = { name: ctx.to }; // 図の「あなた」を、実際の送り先の名前に置き換える（8.1）
      else { u.to = { you: true }; warn.push('宛先が「あなた」のまま。送り先の名前を渡すと @名前 にする'); }
    }
    const reL = sc.lines.find((l) => l.from === 'tab' && l.c === 're');
    if (reL) {
      skip.push(reL.to);
      u.re = G.get(reL.to).ref;
      const an = G.get(reL.to).answer;
      if (u.act === 'ans' && ['yes', 'no', 'unk'].includes(an)) u.answer = an;
    }
    u.cases = [];
    if (sc.body) {
      // 範囲・節の値・def のある図（9.13）：箱の入れ子から中身を、枠の上の線から発言の格を読み戻す
      const n = nodeOfBox(sc, sc.body, 0);
      if (n.nt === 'e') {
        u.expr = n;
        const ms = marksOfScene(sc);
        if (ms) u.marks = ms;
        u.cases = sortCases(sc.lines.filter((l) => l.from === 'tab' && l.c !== 'to' && l.c !== 're').map((l) => ({ c: l.c, v: termOf(G.get(l.to)) })));
      } else { u.head = n.head; u.cases = n.cases; }
      const dl = sc.lines.find((l) => l.c === 'def');
      if (dl) u.def = { copy: word(termOf(G.get(dl.from))), ja: (sc.def || {}).ja || '', en: (sc.def || {}).en || '' };
      if (sc.frame.ev) { u.ev = sc.frame.ev; if (sc.frame.who) u.who = sc.frame.who; }
      if (certOf(sc) != null) u.cert = certOf(sc);
      if (warn.length) u.warn = warn;
      return u;
    }
    const body = sc.lines.filter((l) => l.from !== 'tab');
    const agL = body.find((l) => l.c === 'ag');
    let head;
    if (agL) head = agL.to;
    else if (body.length) head = body[0].from;
    else { const g = sc.glyphs.find((x) => !skip.includes(x.id)); if (g) head = g.id; }
    if (head != null) u.head = termOf(G.get(head));
    u.cases = body.map((l) => (l.c === 'ag' ? { c: 'ag', v: termOf(G.get(l.from)) } : { c: l.c, v: termOf(G.get(l.to)) }));
    if (head != null) u.cases.push(...countCases(G.get(head)));
    u.cases.sort((a, b) => CASES.indexOf(a.c) - CASES.indexOf(b.c));
    // 名札の定義の図：名札の枠 ＝ 中身。中身の語を head に戻す
    if (sc.tag) { u.tag = sc.tag; u.head = u.cases.length ? u.cases[u.cases.length - 1].v : u.head; u.cases = []; }
    if (sc.frame.ev) { u.ev = sc.frame.ev; if (sc.frame.who) u.who = sc.frame.who; }
    if (certOf(sc) != null) u.cert = certOf(sc);
    if (warn.length) u.warn = warn;
    return u;
  }
  const fromScene = (scs, ctx) => scs.map((sc) => rowsOfScene(sc, fromSceneOne(sc, ctx)));

  // ---- 図のデータ → SVG（描く道具は試作のページから受け取る） ----
  // 値の記号の大きさ（半分の幅・高さ）。progress の画面と同じ寸法。化学・数式は下付きを数えず書いたままの長さ
  const QUOTE_SHOW = 8, VAL_SHOW = 18, LONG = 10, FORMULA_SHOW = 24, TXT_SHOW = 12;
  const len = (v) => [...String(v)].length;
  const quoteBox = (q, r) => [Math.max(r, Math.min(len(q), QUOTE_SHOW + 1) * 7 + 8), Math.round(r * 0.72)];
  const txtBox = (x, r) => [Math.max(r, Math.min(len(x), TXT_SHOW + 1) * 7 + 12), Math.round(r * 0.72)];
  // 約・比べる印・負の数：数の頭に ≈ ≦ ≧ ＞ ＜ −（設計書 14.2）
  const CMP = { '~': '≈', '<=': '≦', '>=': '≧', '>': '＞', '<': '＜' };
  // 最大・最小の印：時間の長さなら「最長・最短」（progress の画面の aiPeak と同じ）
  const peakText = (g) => {
    if (!isPeak(g)) return '';
    if (g.cmp === 'avg:') return '平均 ';
    const long = / (ns|µs|ms|s|min|h|d)$/.test(g.si || '');
    return (g.cmp === 'max:' ? (long ? '最長' : '最大') : (long ? '最短' : '最小')) + ' ';
  };
  const numText = (g) => (CMP[g.cmp] || peakText(g)) + (g.num != null ? showNum(g.num) : String(g.si));
  const numLen = (g) => (g.chem != null || g.math != null ? Math.min(len(g.chem != null ? g.chem : g.math), FORMULA_SHOW + 1) : len(numText(g)) + (isPeak(g) ? 1 : 0));
  const numBox = (g) => { const n = numLen(g); return [n * (n > LONG ? 4.6 : 7) + 6, 16]; };
  const isNum = (g) => g.num != null || g.si != null || g.chem != null || g.math != null;
  // ならびの記号の半分の幅・高さ
  const listBox = (g) => { const [w, h] = listSize(g.list); return [w / 2, h / 2]; };
  function ends(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const out = (g, dir) => {
      const pad = g.name || g.tag ? 10 : 7;
      if (g.tag) return [g.x + dir * ux * (g.r + pad), g.y + dir * uy * (g.r + pad)];
      if (g.list || g.quote != null || g.txt != null || isNum(g)) {
        // ならび・引用の札・訳していない文・数・量・化学・数式（四角）：縁で止める
        const [hw, hh] = g.list ? listBox(g) : g.quote != null ? quoteBox(g.quote, g.r) : g.txt != null ? txtBox(g.txt, g.r) : numBox(g);
        const t = Math.min(Math.abs(ux) > 1e-6 ? hw / Math.abs(ux) : 1e9, Math.abs(uy) > 1e-6 ? hh / Math.abs(uy) : 1e9) + 6;
        return [g.x + dir * ux * t, g.y + dir * uy * t];
      }
      if (g.kind === 'ac' && !g.name) {
        if (dir > 0) return [g.x + g.r + 6, g.y + Math.max(-10, Math.min(10, uy * 14))];
        return [g.x - g.r * 0.85 - 6, g.y];
      }
      // エラー（公開 Issue #56）：頭に置くので、右へ出る線は横に書いた名前の後ろから引く（字に重ねない。progress の aiEnds と同じ）
      if (g.err && dir > 0 && ux > 0 && Math.abs(uy / ux) * (g.r + 8) < 12) {
        const t = (g.r + 14 + Math.min([...String(g.value)].length, VAL_SHOW) * 7.8) / ux;
        return [g.x + ux * t, g.y + uy * t];
      }
      return [g.x + dir * ux * (g.r + pad), g.y + dir * uy * (g.r + pad)];
    };
    const [x1, y1] = out(a, 1), [x2, y2] = out(b, -1);
    return [x1, y1, x2, y2].map((v) => Math.round(v));
  }
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const showValue = (v) => {
    const m = /^(\d{4}-\d{2}-)(\d{2})\.\.(\d{4}-\d{2}-)(\d{2})$/.exec(String(v));
    if (m && m[1] === m[3]) return esc(m[1] + m[2] + '〜' + m[4]); // 同じ月なら 2026-12-14〜20
    return esc(String(v).replace('..', '〜'));
  };
  // 記号の横に書く値：日時は showValue、もの・場所の値は書いたまま（長い値は切って、全体は吹き出しに）
  const valueText = (g) => {
    if (g.kind === 'tm') return showValue(g.value);
    const v = String(g.value), cs = [...v];
    return `<title>${esc(v)}</title>${esc(cs.length > VAL_SHOW ? cs.slice(0, VAL_SHOW - 1).join('') + '…' : v)}`;
  };
  const cut = (v, n) => { const cs = [...String(v)]; return cs.length > n ? cs.slice(0, n).join('') + '…' : String(v); };
  // 数・量・化学・数式：枠のない太い字に下線。角（small）では小さく。書いたままを描き、全体は吹き出しに
  function numGlyph(g, x, y, small) {
    const key = g.num != null ? 'num' : g.si != null ? 'si' : g.chem != null ? 'chem' : 'math';
    const v = key === 'num' || key === 'si' ? numText(g) : String(g[key]), n = numLen(g), long = !small && n > LONG;
    const w = n * (small ? 8 : long ? 9 : 13.2) + 4;
    const formula = key === 'chem' || key === 'math';
    const yb = y + (small ? 4 : 8), yl = yb + (small ? (formula ? 6 : 3) : formula ? 10 : 5);
    const cls = 'nm' + (key === 'chem' ? ' ch' : key === 'math' ? ' mt' : '') + (small ? ' small' : '') + (long ? ' long' : '');
    return `<g class="${cls}"><title>${esc(key + ' ' + v)}</title><text x="${Math.round(x)}" y="${Math.round(yb)}" text-anchor="middle">${esc(formula ? cut(v, FORMULA_SHOW) : v)}</text>`
      + `<path d="M${Math.round(x - w / 2)} ${Math.round(yl)}H${Math.round(x + w / 2)}"/></g>`;
  }
  // 引用の語 ja"…"：点線の角丸の札、上に ja。角では「」で囲んだ字だけ
  function quoteGlyph(g) {
    const [hw, hh] = quoteBox(g.quote, g.r);
    return `<g class="qt"><title>${esc(g.quote)}</title><rect x="${g.x - hw}" y="${g.y - hh}" width="${hw * 2}" height="${hh * 2}" rx="${hh}"/>`
      // 相・気持ち・-able（ja"歩く".did）は、札の左上の ja の横に写しのまま小さく（公開 Issue #110）
      + `<text class="qk" x="${g.x - hw + 4}" y="${g.y - hh - 3}">ja${esc((g.mood ? '.' + g.mood : '') + (g.asp ? '.' + g.asp : '') + (g.able ? '-able' : ''))}</text>`
      + `<text class="qw" x="${g.x}" y="${g.y + 5}" text-anchor="middle">${esc(cut(g.quote, QUOTE_SHOW))}</text></g>`;
  }
  // 訳していない文 txt"…"：かぎかっこ「 」の形の枠の中に字（外の形がない＝どの種類でもない）
  function txtGlyph(g) {
    const [hw, hh] = txtBox(g.txt, g.r), k = 9;
    return `<g class="qt tx"><title>${esc(g.txt)}（訳していない）</title>`
      + `<path class="ln" d="M${g.x - hw} ${g.y - hh + k}V${g.y - hh}H${g.x - hw + k}M${g.x + hw} ${g.y + hh - k}V${g.y + hh}H${g.x + hw - k}"/>`
      + `<text class="qw" x="${g.x}" y="${g.y + 5}" text-anchor="middle">${esc(cut(g.txt, TXT_SHOW))}</text></g>`;
  }
  // ならびの1行に書く字（HTML にした物）：名札は $pr、値は語の読み＋値、語・名前は読み
  function itemLabel(it, h) {
    if (it.tag) return esc('$' + it.tag);
    if (it.var) return esc(it.var);
    if (it.ref != null) return esc('^' + it.ref);
    if (it.quote != null) return esc(it.quote);
    if (it.sign) return esc(SIGN.ja(it.sign));
    if (it.txt != null) return esc('「' + it.txt + '」');
    if (isNum(it)) return esc(it.num != null || it.si != null ? numText(it) : it.chem != null ? it.chem : it.math);
    if (it.value != null) { const w = it.stroke ? WORD_JA[it.kind + '.' + it.stroke + (it.sub ? '+' + it.sub : '')] || '' : ''; return esc((w ? w + ' ' : '') + it.value); }
    return h.reading(it);
  }
  const plainText = (html) => String(html).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  // ならび [a; b; c]（G3）：語を縦に積み、左に角かっこ。4つ目からは「ほか n」（全部は吹き出し）
  function listGlyph(g, h) {
    const [hw, hh] = listBox(g), n = g.list.length, x0 = g.x - hw, y0 = g.y - hh + 4;
    const labels = g.list.map((it) => itemLabel(it, h));
    let o = `<g class="lst"><title>${labels.join('・')}</title><path class="ln" d="M${x0 + 9} ${g.y - hh}H${x0}V${g.y + hh}H${x0 + 9}"/>`;
    g.list.slice(0, LIST_SHOW).forEach((it, j) => {
      const y = y0 + j * 30 + 15;
      const sym = it.tag || it.name || (it.kind && it.quote == null);
      if (sym && !it.var) {
        const kind = it.name ? NAME_KIND[it.name] || 'ag' : it.kind || 'th';
        const mark = it.tag ? 'none' : it.name ? NAME_MARK[it.name] || 'none' : it.stroke || 'none';
        const inner = h.G(kind, mark, x0 + 24, y, Object.assign({ r: 10, g: '' }, it.tag ? { name: 1 } : it.name ? nameOpt(it.name) : {}, it.sub && !it.tag ? { sub: it.sub } : {}));
        o += it.tag ? `<g class="vr" style="stroke-dasharray:4 3">${inner}</g>` : inner + (it.sign ? SIGN.mark(it.sign, x0 + 24, y, 10) : '');
      }
      const cs = [...plainText(labels[j])];
      o += `<text class="dt" x="${x0 + (sym && !it.var ? 42 : 14)}" y="${y + 5}">${esc(listPos(it) ?? (cs.length > 9 ? cs.slice(0, 8).join('') + '…' : cs.join('')))}</text>`;
    });
    if (n > LIST_SHOW) o += `<text class="dt" x="${x0 + 14}" y="${y0 + LIST_SHOW * 30 + 20}">ほか ${n - LIST_SHOW}</text>`;
    return o + '</g>';
  }
  // 名札 $pr（G2）：点線の名前の枠の中に名札の字。下に中身の読み
  function tagGlyph(g, h) {
    const kind = g.name ? NAME_KIND[g.name] || 'ag' : g.quote != null || g.txt != null || isNum(g) || g.ref != null ? 'th' : g.kind || 'th';
    const cs = [...('$' + g.tag)];
    const body = Object.assign({}, g); delete body.tag;
    const gl = body.list ? '' : itemLabel(body, h);
    return `<g class="vr tg" style="stroke-dasharray:4 3"><title>$${esc(g.tag)} ＝ ${gl}</title>${h.G(kind === 'ac' || kind === 'if' ? 'th' : kind, 'none', g.x, g.y, { r: g.r, g: gl, name: 1, nt: cs.length > 5 ? cs.slice(0, 4).join('') + '…' : cs.join('') })}</g>`;
  }
  // 重なった「〜の」（of: の先にまた of:）の字：奥から順に「の」でつなぐ（鹿の黄色。公開 Issue #110）
  function ofLabel(c) {
    if (c.quote != null) return c.quote;
    if (c.txt != null) return c.txt;
    if (c.tag) return '$' + c.tag;
    if (c.list) return '［' + c.list.length + '］';
    if (c.ref != null) return '^' + c.ref;
    if (isNum(c)) return numText(c);
    if (c.value != null) return c.value;
    return labelOf(c);
  }
  function ofChain(c) {
    const xs = [];
    for (let x = c; x; x = x.corner) xs.unshift(ofLabel(x));
    return xs.join('の');
  }
  // 角の先にまた角がある（重なった「〜の」）とき、角の上に奥の分を「…の」で添える
  function deeperOf(c, x, y) {
    if (!c || !c.corner) return '';
    const t = ofChain(c.corner) + 'の';
    return `<g class="qt"><title>${esc(ofChain(c))}</title><text class="qw qc" x="${Math.round(x)}" y="${Math.round(y)}" text-anchor="middle">${esc(cut(t, QUOTE_SHOW + 2))}</text></g>`;
  }
  // 角（of:）に値を添える。名前・語の角は h.G の of で描くので null を返す
  function cornerValue(c, x, y, h) {
    if (c.corner && c.quote != null) return `<g class="qt"><title>${esc(ofChain(c))}</title><text class="qw qc" x="${Math.round(x)}" y="${Math.round(y - 6)}" text-anchor="middle">「${esc(cut(ofChain(c), QUOTE_SHOW + 4))}」</text></g>`;
    if (c.list) return `<g class="qt"><title>${c.list.map((it) => itemLabel(it, h)).join('・')}</title><text class="qw qc" x="${Math.round(x)}" y="${Math.round(y - 6)}" text-anchor="middle">［${c.list.length}］</text></g>`;
    if (c.tag) return `<g class="qt"><text class="qw qc" x="${Math.round(x)}" y="${Math.round(y - 6)}" text-anchor="middle">${esc('$' + c.tag)}</text></g>`;
    if (c.ref != null) return h.ref(Math.round(x), Math.round(y), esc(c.ref), 10);
    if (c.txt != null) c = { quote: c.txt };
    if (c.quote != null) return `<g class="qt"><title>${esc(c.quote)}</title><text class="qw qc" x="${Math.round(x)}" y="${Math.round(y - 6)}" text-anchor="middle">「${esc(cut(c.quote, QUOTE_SHOW))}」</text></g>`;
    if (isNum(c)) return numGlyph(c, x, y - 6, true);
    return null;
  }
  // 札や数の右上に添える「〜の」。記号の角は小さな記号で描く（(2 of:ag.life) の人・(ja"皿" of:color"white") の白）
  function sideCorner(c, x, y, h) {
    const v = cornerValue(c, x, y, h);
    if (v != null) return v;
    if (!c.kind && !c.name) return '';
    const kind = c.name ? NAME_KIND[c.name] || 'ag' : c.kind, mark = c.name ? NAME_MARK[c.name] || 'none' : c.stroke || 'none', cx = Math.round(x), cy = Math.round(y);
    return h.G(kind, mark, cx, cy, Object.assign({ r: c.sub ? 12 : 10, g: '' }, c.sub ? { sub: c.sub, thin: 1 } : {}, c.name ? nameOpt(c.name) : {})) + (c.sign ? SIGN.mark(c.sign, cx, cy, 10) : '');
  }
  // 記号1つ（変数は種類の記号を点線で描き、右上に x）
  function varGlyph(vt, x, y, r, letter, h, gl) {
    const t = vt || {};
    const kind = t.name ? NAME_KIND[t.name] || 'ag' : t.kind || 'th';
    const mark = t.name ? NAME_MARK[t.name] || 'none' : t.stroke || 'none';
    return `<g class="vr" style="stroke-dasharray:4 3">${h.G(kind, mark, x, y, Object.assign({ r, g: gl || '' }, t.name ? nameOpt(t.name) : {}))}</g>`
      + `<text class="rn" x="${x + r + 4}" y="${y - r + 4}" style="font-style:italic">${esc(letter)}</text>`;
  }
  // 枠の線：未確認は細かい点線（形は progress の画面と同じ。ほかの出どころは描く道具の evf）
  const evFrame = (f, ev, h) => (ev !== UNK ? h.evf(f.x, f.y, f.w, f.h, ev)
    : `<rect x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" rx="4" style="fill:none;stroke:var(--mute);stroke-width:1.4;stroke-dasharray:3 5"/>`);
  // 枠の右下：正確な確かさの数字と目盛り。未確認は「？ 未確認」だけ（目盛りも数字も出さない）
  function certMark(f, ev, v, h) {
    const y = f.y + f.h - 28;
    if (ev === UNK) return `<text class="gr grh" x="${f.x + f.w - 20}" y="${y + 10}" text-anchor="end">？ 未確認</text>`;
    if (v.ticks == null) return '';
    return (v.cert != null ? `<text class="dt" x="${f.x + f.w - 106}" y="${y + 10}" text-anchor="end">${Number(v.cert)}%</text>` : '') + h.cert(f.x + f.w - 100, y, v.ticks);
  }
  // 主張ごとの根拠：主張を囲む枠と、その下の行（左に出どころの読み、右に確かさ）
  function claimMark(k, h) {
    const src = k.ev === UNK ? '' : `<text class="gr" x="${k.x + 14}" y="${k.y + k.h - 18}">${esc(cut(k.gl, Math.floor((k.w - 160) / 13.5) - 1))}</text>`;
    return `<g class="ai-claim"><title>${esc(k.gl)}</title>${evFrame(k, k.ev, h)}${src}${certMark(k, k.ev, k, h)}</g>`;
  }
  // 範囲の箱（9.13）：not＝赤い斜線の枠・and/or＝括弧に ∧∨ と番号・then＝太い矢印・if＝ひし形から結果へ矢印・
  // all/some＝枠の左上に ∀∃ と変数・節の値＝細い枠。節（clause）は枠を描かない
  function drawBoxes(sc, h) {
    const boxes = sc.boxes || [];
    const kids = (id) => boxes.filter((b) => b.parent === id).sort((a, b) => a.slot - b.slot);
    const mid = (b) => b.y + b.h / 2;
    let o = '';
    for (const b of boxes) {
      const { x, y, w } = b, bh = b.h;
      if (b.op === 'val' || (b.id === sc.body && sc.def)) o += `<rect class="fr2" x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${bh + 12}" rx="4"/>`;
      if (b.op === 'not') o += `<rect class="frn" x="${x}" y="${y}" width="${w}" height="${bh}" rx="4"/><path class="un" d="M${x} ${y + 20}L${x + 20} ${y}"/>`;
      if ((b.op === 'and' || b.op === 'or') && h.brk) o += h.brk(x + 30, y - 4, y + bh + 4, b.op);
      if (b.op === 'then') {
        const ks = kids(b.id);
        for (let j = 0; j + 1 < ks.length; j++) {
          const a = ks[j], c = ks[j + 1], yy = Math.round((mid(a) + mid(c)) / 2);
          if (c.x <= a.x) {
            // 次の段へ折り返す矢印：下へ出て、段のあいだを左へ戻る
            const gy = Math.round(Math.min(...ks.slice(j + 1, j + 1 + THEN_ROW).map((k) => k.y)) - 28);
            o += `<path class="ln b" d="M${Math.round(a.x + a.w / 2)} ${a.y + a.h + 6}V${gy}H${Math.round(c.x + c.w / 2)}V${c.y - 8}" marker-end="url(#ah)"/>`;
            continue;
          }
          o += h.ln('then', a.x + a.w + 8, yy, c.x - 8, yy);
        }
      }
      if (b.op === '?' || b.op === '?or') {
        // 「〜するか」（G4）：ひし形の中に「？」、右に中身。どれか（?or）は分かれ道
        const ks = kids(b.id), cy = Math.round(mid(b));
        o += h.G('if', 'none', x + 24, cy, { r: 20 });
        o += `<text class="rn" x="${x + 24}" y="${cy}" text-anchor="middle" dominant-baseline="central" style="font-weight:700">?</text>`;
        ks.forEach((k) => { o += `<path class="ln" d="M${x + 46} ${cy}H${x + 52}V${Math.round(mid(k))}H${k.x - 4}"/>`; });
      }
      if (b.op === 'if') {
        const ks = kids(b.id), cy = ks[0] ? Math.round(mid(ks[0])) : y + 24;
        o += h.G('if', 'none', x + 24, cy, { r: 20 });
        ks.slice(1).forEach((k, j) => { o += `<path class="ln${j ? ' da' : ''}" d="M${x + 24} ${cy + 22}V${Math.round(mid(k))}H${k.x - 6}" marker-end="url(#ah)"/>`; });
      }
      if (b.op === 'all' || b.op === 'some') {
        o += `<rect class="fr" x="${x}" y="${y}" width="${w}" height="${bh}" rx="4"/>`;
        o += b.op === 'all'
          ? `<path class="ln" d="M${x + 8} ${y + 8}L${x + 15} ${y + 24}L${x + 22} ${y + 8}M${x + 11} ${y + 15}H${x + 19}"/>`
          : `<path class="ln" d="M${x + 8} ${y + 8}H${x + 21}V${y + 24}H${x + 8}M${x + 10} ${y + 16}H${x + 21}"/>`;
        o += varGlyph(b.vt, x + 44, y + 17, 11, b.var || '', h);
      }
      if (b.mark) o += claimMark(b.mark, h);
      if (b.k != null) {
        const p = boxes.find((q) => q.id === b.parent);
        o += p && p.op === 'then' ? `<text class="rn" x="${x}" y="${y - 6}">.${b.k}</text>` : `<text class="rn" x="${(b.mark ? b.mark.x : x) - 20}" y="${Math.round(mid(b)) + 5}">.${b.k}</text>`;
      }
    }
    return o;
  }
  // 答えの印：返事の番号の札の右に ○ はい・× いいえ・？ 分からない（2026-12-13。progress の画面と同じ形）
  function answerMark(g) {
    if (!g.answer) return '';
    const x = Math.round(g.x + (g.r || 15) + 14), y = Math.round(g.y), st = 'fill="none" stroke="var(--ref)" stroke-width="2.5"';
    const tip = { yes: '答え：はい', no: '答え：いいえ', unk: '答え：分からない' }[g.answer] || '';
    const mk = g.answer === 'yes' ? `<circle cx="${x}" cy="${y}" r="8" ${st}/>`
      : g.answer === 'no' ? `<path d="M${x - 7} ${y - 7}L${x + 7} ${y + 7}M${x + 7} ${y - 7}L${x - 7} ${y + 7}" ${st}/>`
      : `<text x="${x}" y="${y}" fill="var(--ref)" style="font:700 18px 'IBM Plex Mono',ui-monospace,monospace" text-anchor="middle" dominant-baseline="central">?</text>`;
    return `<g class="ans"><title>${tip}</title>${mk}</g>`;
  }
  // 件数：述語の記号の読みの下に「玉3つ＋数」（設計書 15.9）。回数 times:（設計書 17.1）は「回る矢印＋数」で、件数があればその下の行（progress の画面と同じ形）
  function countMark(g) {
    const y0 = Math.round(g.y + g.r + 36 + (g.asp || (g.mood && g.mood !== 'can') ? 12 : 0)); // 相の印があると読みが 12 下がる
    const row = (c, i, unit, mark) => {
      const t = c.hole ? '?' : numText(c), w = 26 + len(t) * 8, x = Math.round(g.x - w / 2), y = y0 + i * 22;
      return `<g class="cnt"><title>${unit ? (c.hole ? `何${unit}（問いの穴）` : esc(t) + unit) : c.hole ? 'いくつ（問いの穴）' : `数 ${esc(t)}`}</title>${mark(x, y)}<text class="dt" x="${x + 26}" y="${y}" style="font-weight:700">${esc(t)}</text></g>`;
    };
    const dots = (x, y) => [0, 1, 2].map((k) => `<circle class="mf" cx="${x + 4 + k * 8}" cy="${y - 4}" r="2.6"/>`).join('');
    const turn = (x, y) => `<path class="ln" style="stroke-width:1.8" d="M${x + 18} ${y - 5}A6 6 0 1 1 ${x + 14} ${y - 10.6}M${x + 10} ${y - 13.6}L${x + 14.4} ${y - 10.4}L${x + 10.6} ${y - 6.6}"/>`;
    return (g.count ? row(g.count, 0, '', dots) : '') + (g.times ? row(g.times, g.count ? 1 : 0, '回', turn) : '');
  }
  function drawGlyph(g, h) {
    return drawGlyph0(g, h) + countMark(g);
  }
  // 問いの穴（設計書 15.4 の案A。progress の画面と同じ形）：?ag など＝外の形の中に太い「?」／?pl.part＝語の記号の右上に「?」の小さな丸／? だけ＝数の所に「?」
  function holeGlyph(g, h) {
    const tip = `<title>${esc(holeLabel(g) + '（問いの穴）')}</title>`;
    if (!g.kind) return `<g class="hl">${tip}${numGlyph({ num: '?' }, g.x, g.y, false)}</g>`;
    const q = (x, y, size) => `<text x="${Math.round(x)}" y="${Math.round(y)}" fill="var(--ref)" style="font:700 ${size}px 'IBM Plex Mono',ui-monospace,monospace" text-anchor="middle" dominant-baseline="central">?</text>`;
    const o = { r: g.r, g: esc(holeLabel(g)) };
    if (!g.stroke) return `<g class="hl">${tip}${h.G(g.kind, 'none', g.x, g.y, o)}${q(g.x, g.y, Math.round(g.r * 1.1))}</g>`;
    if (g.sub) o.sub = g.sub;
    const cx = g.x + g.r * 0.95, cy = g.y - g.r * 0.95;
    return `<g class="hl">${tip}${h.G(g.kind, g.stroke, g.x, g.y, o)}<circle cx="${Math.round(cx)}" cy="${Math.round(cy)}" r="8" fill="var(--bg, #fff)" stroke="var(--ref)" stroke-width="2"/>${q(cx, cy, 12)}</g>`;
  }
  function drawGlyph0(g, h) {
    if (g.hole) return holeGlyph(g, h);
    if (g.list) return listGlyph(g, h);
    if (g.tag) return tagGlyph(g, h);
    if (g.var != null) return varGlyph(g.vt, g.x, g.y, g.r, g.var, h, h.reading(g.vt || {}));
    if (g.ref != null) return h.ref(g.x, g.y, esc(g.ref), g.r) + answerMark(g);
    if (g.quote != null) return quoteGlyph(g) + (g.corner ? sideCorner(g.corner, g.x + quoteBox(g.quote, g.r)[0], g.y - quoteBox(g.quote, g.r)[1], h) : '');
    if (g.txt != null) return txtGlyph(g);
    if (isNum(g)) return numGlyph(g, g.x, g.y, false) + (g.corner ? sideCorner(g.corner, g.x + numBox(g)[0] + 6, g.y - 20, h) : '');
    const kind = g.name ? NAME_KIND[g.name] || 'ag' : g.kind;
    const mark = g.name ? NAME_MARK[g.name] || 'none' : g.stroke || 'none';
    // もの・場所の値は横に書くので、下の読みは出さない。種類つきの値（th.swap+take"#23"）は、下に語の読み（PR）だけを出す
    const typed = g.value != null && g.stroke ? WORD_JA[g.kind + '.' + g.stroke + (g.sub ? '+' + g.sub : '')] || '' : null;
    const o = { r: g.r, g: typed != null ? esc(typed) : g.value != null && g.kind !== 'tm' ? '' : h.reading(g) };
    if (g.name) Object.assign(o, nameOpt(g.name));
    if (g.sub) o.sub = g.sub;
    if (g.asp) o.asp = g.asp;
    if (g.mood) o.mood = g.mood;
    if (g.able) o.able = 1;
    // 接辞（9.13）：re- 左上の回る矢印・un- 上の線・-er 左下の小さな丸
    if (g.pre === 're') o.re = 1;
    if (g.pre === 'un') o.inv = 1;
    if (g.er) o.er = 1;
    let extra = g.sign ? SIGN.mark(g.sign, g.x, g.y, g.r) : '';
    if (g.corner) {
      const c = g.corner;
      const v = cornerValue(c, g.x + g.r, g.y - g.r * 1.2, h);
      if (v != null) extra += v;
      else {
        extra += deeperOf(c, g.x + g.r, g.y - g.r * 2.4);
        o.of = c.name ? [NAME_KIND[c.name] || 'ag', NAME_MARK[c.name] || 'none', 1, NAME_TEXT[c.name] || ''] : [c.kind, c.stroke || 'none', 0, '', c.sub || ''];
        if (c.sign) extra += SIGN.mark(c.sign, g.x + g.r * 0.95, g.y - g.r * 0.95, g.r * 0.5);
        if (c.value != null) extra += `<text class="dt" x="${g.x + g.r}" y="${Math.round(g.y - g.r * 1.9)}" text-anchor="middle">${valueText(c)}</text>`;
      }
    }
    if (g.value != null) extra += `<text class="dt" x="${g.x + g.r + 8}" y="${g.y + 5}">${valueText(g)}</text>`;
    return h.G(kind, mark, g.x, g.y, o) + extra;
  }
  // 図の枠の下の行（progress の画面の aiGoalRows と同じ形）：依頼の完了条件・報告の値。長い行は枠の幅で切り、全体は吹き出しに
  function reportRows(sc) {
    const g = sc.goal, f = sc.frame;
    if (!g) return '';
    const wide = (v) => [...v].reduce((n, c) => n + (c.charCodeAt(0) < 256 ? 0.55 : 1), 0);
    const fit = (v, max) => { let r = ''; for (const c of v) { if (wide(r + c) > max - 1) return r + '…'; r += c; } return r; };
    // 右下に確かさの印があるので、その手前まで
    const max = (f.w - 196) / 14;
    const st = (w) => `style="font:${w} 13px sans-serif;fill:var(--ink)"`;
    let o = `<path class="fr2" d="M${f.x + 12} ${g.y - 4}H${f.x + f.w - 12}"/>`;
    const head = (r) => (r.op === 'prio' ? '依頼' : r.op === 'stop' ? '中止条件' : g.kind === 'promise' ? '完了条件' : '報告の値');
    g.rows.forEach((r, k) => {
      const y = g.y + 14 + k * g.row;
      if (!k || head(r) !== head(g.rows[k - 1])) o += `<text class="goal-h" ${st(700)} x="${f.x + 16}" y="${y}">${head(r)}</text>`;
      o += `<text class="goal-r" ${st(500)} x="${f.x + 88}" y="${y}"><title>${esc(r.ja)}</title>${esc(fit(r.ja, max))}</text>`;
    });
    return o;
  }
  function toSVG(scs, h) {
    let o = '';
    for (const sc of scs) {
      const f = sc.frame;
      o += f.req || !f.ev ? `<rect class="fr" x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" rx="6"/>` : evFrame(f, f.ev, h);
      o += h.tab(f.x, f.y, String(sc.tab.n), sc.tab.act);
      o += certMark(f, f.ev, sc, h);
      o += drawBoxes(sc, h);
      const P = new Map(sc.glyphs.map((g) => [g.id, g]));
      const B = new Map((sc.boxes || []).map((b) => [b.id, b]));
      // 線の先が箱（節の値・def の中身）のときは、箱の左の縁で止める
      const at = (v) => (typeof v === 'string' && B.has(v) ? { x: B.get(v).x - 7, y: Math.round(B.get(v).y + B.get(v).h / 2), r: 0, kind: 'box' } : P.get(v));
      for (const l of sc.lines) {
        if (l.c === 're') continue; // どの発言への返事か：枠の上の青丸だけで表す
        if (l.from === 'tab') {
          if (l.c === 'to') { o += h.ln('to', f.x + 64, f.y, f.x + 123, f.y); continue; }
          // 発言の格（by: など。9.13）：枠の上の縁から上の記号へ
          const g = P.get(l.to);
          o += h.ln(l.c, g.x, f.y, g.x, g.y + g.r + 6);
          continue;
        }
        // def：組の記号から中身の枠へ「＝」の線
        o += h.ln(l.c === 'def' ? 'as' : l.c, ...ends(at(l.from), at(l.to)));
      }
      for (const g of sc.glyphs) o += drawGlyph(g, h);
      o += reportRows(sc);
    }
    const [width, height] = sceneSize(scs);
    if (scs.heading) return headingPaper(scs.heading, o, width, height, h);
    return { svg: o, width, height };
  }
  // 見出しの図（N4。設計書 15.4。案）：囲み1つを1枚の紙（細い枠）にし、左上の札に 日時・話し手・「〜について」の線・対象
  function headingPaper(hd, body, width, height, h) {
    const x = hd.id ? /^h-(\d\d)(\d\d)(\d\d)-(\d\d)(\d\d)([b-z]?)$/.exec(hd.id) : null;
    const when = x ? `${x[2]}/${x[3]} ${x[4]}:${x[5]}${x[6] ? '（' + (x[6].charCodeAt(0) - 96) + 'つ目）' : ''}` : '番号なし';
    const who = h.reading({ name: hd.from });
    const label = `${when}　${who}`;
    const tw = Math.round([...label].reduce((a, c) => a + (c.charCodeAt(0) < 128 ? 7.5 : 13), 0));
    let tag = `<text x="18" y="26" style="font:600 13px sans-serif;fill:var(--ink)">${esc(label)}</text>`;
    if (hd.on) {
      const x1 = 36 + tw, x2 = x1 + 56;
      tag += h.ln('on', x1, 21, x2, 21) + `<text x="${x2 + 8}" y="26" style="font:600 13px sans-serif;fill:var(--ink)">${esc(h.reading(hd.on))}</text>`;
    }
    const paper = `<rect x="4" y="4" width="${width + 12}" height="${height + 40}" rx="4" style="fill:none;stroke:var(--mute);stroke-width:1"/>`;
    return { svg: paper + tag + `<g transform="translate(10,36)">${body}</g>`, width: width + 20, height: height + 48 };
  }

  // 写し → 図のデータ → 写し が同じに戻るか
  function roundTrip(text, ctx) {
    const a = parse(text);
    const canon = serialize(a);
    const scs = layout(a);
    const back = fromScene(scs, ctx);
    if (scs.heading) back.heading = scs.heading;
    const out = serialize(back);
    return { canon, scenes: scs, back: out, same: out === canon, canonSame: canon === text.trim(), warn: back.flatMap((u) => u.warn || []) };
  }

  // 新しく書くときの検査：タスク th.take・依頼 th.voice+take の「t-」で始まる値が、依頼の番号の形か。よければ null、違えば直し方の文。
  // 保存済みの写しを読むとき（parse）には使わない。#60 など「t-」で始まらない値は見ない
  function taskIdProblem(us) {
    for (const u of us) {
      let bad = null;
      const walk = (x) => {
        if (bad || !x || typeof x !== 'object') return;
        const w = x.kind + '.' + x.stroke + (x.sub ? '+' + x.sub : ''), v = x.value;
        if (typeof v === 'string' && v.startsWith('t-') && (w === 'th.take' || w === 'th.voice+take') && !taskIdOk(v)) {
          bad = '#' + u.n + '：' + w + '"' + v + '" は依頼の番号' + (/^t-[1-9]\d*\/[1-9]\d*(\.[1-9]\d*)*$/.test(v)
            ? 'ではない。ほかのスレッドの発言を指すなら ^' + v + ' と書く' : 'の形ではない。t-年月日6けた-番号3けた以上 で書く（th.take"t-261217-011"）');
          return;
        }
        Object.values(x).forEach(walk);
      };
      walk(u);
      if (bad) return bad;
    }
    return null;
  }

  return { taskIdProblem, parse, parseHeading, serialize, layout, fromScene, toSVG, roundTrip, sceneSize, NAME_MARK, NAME_KIND, CASES, LOGIC };
})();
if (typeof module !== 'undefined') module.exports = AILang;

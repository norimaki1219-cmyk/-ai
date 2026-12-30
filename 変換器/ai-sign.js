// 標準の記号 sign"…"（2026-12-19〜）：国・地域の地図記号・案内の記号・安全の記号を、1つの意味の鍵に寄せて描く。
// 表の正本は ai-sign-dict.json。ここには決まりだけを書き、記号の中身は書かない。
// ブラウザでは AIL_SIGN_DICT を先に埋め込む。
var AISign = (function () {
  'use strict';
  const D = typeof AIL_SIGN_DICT !== 'undefined' ? AIL_SIGN_DICT : require('./ai-sign-dict.json');
  const BY = new Map(D.signs.map((s) => [s.key, s]));
  const REGIONS = Object.keys(D.regions);
  // 見た目の同じ文字をそろえる。絵文字の印（FE0F）は捨てる
  const SAME = { '✕': '×', '✖': '×', '☓': '×', '✗': '×', '⨯': '×', '⭙': '⊗', '⨂': '⊗', '⨁': '⊕', '＋': '+', '✙': '+', '⭗': '◎', '⭘': '○', '◯': '○', '⬤': '●', '☉': '⊙', '⛬': '∴', '🏴': '⚑', '🚩': '⚑', '◬': '△', '✉': 'envelope', 'ℹ': 'i', '⛱': 'picnic-table' };
  const clean = (v) => { const t = String(v).normalize('NFC').replace(/[\uFE0E\uFE0F]/g, '').trim(); return SAME[t] || t; };

  const FORMS = new Map();   // 形 → [{ region, rel, key, note }]
  const LABEL = new Map();   // 日本語・英語の名前 → 鍵
  const ISO = new Map();
  const UNI = new Map();
  const dup = [];
  const put = (m, k, v, what) => { if (m.has(k) && m.get(k) !== v) dup.push(what + '「' + k + '」が ' + m.get(k) + ' と ' + v); else m.set(k, v); };
  for (const s of D.signs) {
    for (const x of [s.ja, s.en.toLowerCase(), ...(s.also || [])]) put(LABEL, x, s.key, '名前');
    for (const x of s.iso || []) put(ISO, x, s.key, 'ISO の番号');
    for (const x of s.uni || []) put(UNI, String.fromCodePoint(parseInt(x, 16)), s.key, '文字');
    for (const [region, form, rel, src, note] of s.v) {
      const f = clean(form);
      if (!FORMS.has(f)) FORMS.set(f, []);
      FORMS.get(f).push({ region, rel, key: s.key, src, note });
    }
  }
  const OTHER = new Map();   // この表の記号ではない意味（形が同じで、意味が違うもの）
  for (const [form, region, mean, src] of D.other) { const f = clean(form); if (!OTHER.has(f)) OTHER.set(f, []); OTHER.get(f).push({ region, mean, src }); }

  const isSymbol = (f) => !/^[\x20-\x7e]+$/.test(f) || /^[^A-Za-z0-9]+$/.test(f);
  const loss = (s, region, x) => x.rel === '=' ? null
    : D.regions[region] + 'の記号は「' + (x.note || '') + '」で、「' + s.ja + '」に寄せると意味が' + (x.rel === '<' ? '広く' : '狭く') + 'なる';
  const fail = (m, candidates) => { const e = new Error(m); e.candidates = candidates || []; throw e; };
  const list = (f) => [
    ...(FORMS.get(f) || []).map((x) => 'sign"' + x.region + ':' + f + '"＝' + BY.get(x.key).ja + (x.note ? '（' + x.note + '）' : '')),
    ...(OTHER.get(f) || []).map((x) => D.regions[x.region] + 'では' + x.mean)];
  // 形だけで意味が1つに決まるか：別の意味がない・ASCII の字や名前でない
  const alone = (f) => { const xs = FORMS.get(f) || []; return xs.length > 0 && isSymbol(f) && !OTHER.has(f) && new Set(xs.map((x) => x.key)).size === 1; };

  // 書かれた値 → 標準の鍵。{ key, kind, note } を返す。決まらなければ候補を付けて断る
  function resolve(value) {
    const raw = String(value).trim();
    const ok = (key, note) => ({ key, kind: BY.get(key).kind, note: note || null });
    if (BY.has(raw)) return ok(raw);
    const m = /^([a-z]+):(.+)$/.exec(raw);
    if (m) {
      const f = clean(m[2]);
      if (m[1] === 'iso') { const k = ISO.get(f.toUpperCase().replace(/^PI/, '').replace(/[\s-]/g, '')); return k ? ok(k) : fail('ISO の番号「' + f + '」は記号の表にない'); }
      if (!REGIONS.includes(m[1])) fail('地域「' + m[1] + '」は記号の表にない（' + REGIONS.join('・') + '・iso）');
      const xs = (FORMS.get(f) || []).filter((x) => x.region === m[1]);
      const keys = [...new Set(xs.map((x) => x.key))];
      if (keys.length === 1) return ok(keys[0], loss(BY.get(keys[0]), m[1], xs[0]));
      if (keys.length > 1) fail(D.regions[m[1]] + 'の「' + f + '」は ' + keys.map((k) => BY.get(k).ja + '（sign"' + k + '"）').join('・') + ' のどれか決まらない。鍵で書く', keys);
      const o = (OTHER.get(f) || []).find((x) => x.region === m[1]);
      fail(o ? D.regions[m[1]] + 'の「' + f + '」は' + o.mean + 'で、記号の表にはない' : D.regions[m[1]] + 'の「' + f + '」は記号の表にない', list(f));
    }
    const f = clean(raw);
    const lk = LABEL.get(raw) || LABEL.get(raw.toLowerCase());
    if (lk) return ok(lk);
    if (alone(f)) { const x = FORMS.get(f)[0]; return ok(x.key, loss(BY.get(x.key), x.region, x)); }
    if (FORMS.has(f) || OTHER.has(f)) fail('「' + f + '」は国・地域で意味が違う（か、地域の印が要る）：' + list(f).join('／'), list(f));
    if (UNI.has(f)) return ok(UNI.get(f));
    return fail('記号「' + raw + '」は表にない（鍵は hospital のような英語の名前）');
  }

  // ---- 絵 ----
  const circle = (d) => d.replace(/@(-?[\d.]+),(-?[\d.]+),([\d.]+)/g, (_, x, y, r) => 'M' + (+x - +r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0Z');
  const ST = {
    f: 'fill:var(--ink);stroke:none', b: 'fill:var(--bg);stroke:none;fill-rule:evenodd',
    l: 'fill:none;stroke:var(--ink);stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round',
    n: 'fill:none;stroke:var(--ink);stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round',
    k: 'fill:none;stroke:var(--bg);stroke-width:1.2;stroke-linecap:round',
  };
  const art = (key) => BY.get(key).draw.map(([c, d]) => '<path style="' + ST[c] + '" d="' + circle(d) + '"/>').join('');
  // 外の形（半径 r）の中に置く。⬭ は背が低いので小さめ
  const FILL = { pl: 0.6, th: 0.72, qu: 0.54 };
  const mark = (key, x, y, r) => '<g class="sg" transform="translate(' + x + ' ' + y + ') scale(' + ((r * (FILL[BY.get(key).kind] || 0.6)) / 12).toFixed(3) + ')">' + art(key) + '</g>';

  return { D, resolve, art, mark, dup, FORMS, OTHER, LABEL, alone, get: (k) => BY.get(k), ja: (k) => (BY.get(k) || {}).ja || k, en: (k) => (BY.get(k) || {}).en || k, kind: (k) => (BY.get(k) || {}).kind };
})();
if (typeof module !== 'undefined') module.exports = AISign;

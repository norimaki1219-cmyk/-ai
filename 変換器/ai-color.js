// 色 color"…"（2026-12-29〜。公開 Issue #116）。表は ai-color-dict.json。絵は「色の面＋模様＋枠」で、色だけに頼らない。
// 描き方・外の形の決まりは sign と同じ。変換器の中では sign の値に「color:」を付けて持ち、写しでは color"鍵" に戻す。
// ブラウザでは AIL_COLOR_DICT を先に埋め込む。
var AIColor = (function () {
  'use strict';
  const D = typeof AIL_COLOR_DICT !== 'undefined' ? AIL_COLOR_DICT : require('./ai-color-dict.json');
  const PRE = 'color:';
  const BY = new Map(D.colors.map((p) => [p.key, p]));
  const LABEL = new Map();
  const dup = [];
  for (const p of D.colors) for (const x of [p.ja, p.en.toLowerCase(), ...(p.also || [])]) {
    if (LABEL.has(x) && LABEL.get(x) !== p.key) dup.push('名前「' + x + '」が ' + LABEL.get(x) + ' と ' + p.key); else LABEL.set(x, p.key);
  }
  const bare = (k) => (String(k).startsWith(PRE) ? String(k).slice(PRE.length) : String(k));
  const is = (k) => typeof k === 'string' && k.startsWith(PRE) && BY.has(k.slice(PRE.length));
  const fail = (m) => { const e = new Error(m); e.candidates = []; throw e; };

  // 書かれた値 → 鍵。{ key, kind, note } を返す。表になければ断る
  function resolve(value) {
    const raw = String(value).normalize('NFC').trim();
    const key = BY.has(raw) ? raw : LABEL.get(raw) || LABEL.get(raw.toLowerCase());
    if (!key) fail('色「' + raw + '」は表にない（使える色：' + D.colors.map((c) => c.key + ' ' + c.ja).join('・') + '）');
    return { key, kind: BY.get(key).kind, note: null };
  }

  // ---- 絵（sign と同じ描き方） ----
  const circle = (d) => d.replace(/@(-?[\d.]+),(-?[\d.]+),([\d.]+)/g, (_, x, y, r) => 'M' + (+x - +r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0Z');
  const ST = {
    f: 'fill:var(--ink);stroke:none', b: 'fill:var(--bg);stroke:none;fill-rule:evenodd',
    l: 'fill:none;stroke:var(--ink);stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round',
    n: 'fill:none;stroke:var(--ink);stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round',
    k: 'fill:none;stroke:var(--bg);stroke-width:1.2;stroke-linecap:round',
  };
  const art = (k) => BY.get(bare(k)).draw.map(([c, d]) => '<path style="' + (ST[c] || 'fill:' + c + ';stroke:none') + '" d="' + circle(d) + '"/>').join('');
  const FILL = { qu: 0.54 };
  const mark = (k, x, y, r) => '<g class="sg" transform="translate(' + x + ' ' + y + ') scale(' + ((r * (FILL[BY.get(bare(k)).kind] || 0.6)) / 12).toFixed(3) + ')">' + art(k) + '</g>';
  const get = (k) => BY.get(bare(k));

  return { D, PRE, is, resolve, art, mark, dup, LABEL, get, ja: (k) => (get(k) || {}).ja || bare(k), en: (k) => (get(k) || {}).en || bare(k), kind: (k) => (get(k) || {}).kind };
})();
if (typeof module !== 'undefined') module.exports = AIColor;

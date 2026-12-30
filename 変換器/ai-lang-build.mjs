// 変換器（ai-lang-convert.js）と翻訳の例（ai-lang-examples.json）を、試作のページに埋め込む。
// node 変換器/ai-lang-build.mjs
import { readFileSync, writeFileSync } from 'fs';
const here = (f) => new URL('./' + f, import.meta.url);
const html = readFileSync(here('ai-language-glyphs.html'), 'utf8');
const conv = readFileSync(here('ai-lang-convert.js'), 'utf8');
const ex = JSON.parse(readFileSync(here('ai-lang-examples.json'), 'utf8'));
// 辞書の正本（語・名前・格…）。ページの語の表・変換器はここから作る（2026-12-10〜）
const dict = JSON.parse(readFileSync(here('ai-lang-dict.json'), 'utf8'));
// 値の例（2026-12-11〜。progress の変換器（ai-note read）で並べ直した形と同じことを確かめてある）
const valEx = JSON.parse(readFileSync(here('ai-lang-value-examples.json'), 'utf8'));
// 主張ごとの根拠と未確認の例（2026-12-24〜。公開 Issue #10）：[説明, 写し, 日本語の読み, 英語の読み]。読みは progress の変換器（Rust）が作ったもの
const claimEx = JSON.parse(readFileSync(here('ai-lang-claim-examples.json'), 'utf8'));
// 標準の記号 sign"…"（2026-12-19〜）。変換器より先に、表と絵を埋め込む
const sign = `const AIL_SIGN_DICT=${JSON.stringify(JSON.parse(readFileSync(here('ai-sign-dict.json'), 'utf8')))};\n${readFileSync(here('ai-sign.js'), 'utf8')}`;
// ふだんの物の絵 pic"…"（2026-12-22〜）。sign と同じく、変換器より先に埋め込む
const pic = `const AIL_PIC_DICT=${JSON.stringify(JSON.parse(readFileSync(here('ai-pic-dict.json'), 'utf8')))};\n${readFileSync(here('ai-pic.js'), 'utf8')}`;
// 色 color"…"（2026-12-29〜）
const color = `const AIL_COLOR_DICT=${JSON.stringify(JSON.parse(readFileSync(here('ai-color-dict.json'), 'utf8')))};\n${readFileSync(here('ai-color.js'), 'utf8')}`;
const block = `/*AILANG-START*/\n${sign}\n${pic}\n${color}\n${conv}\nconst AIL_EX=${JSON.stringify(ex)};\nconst AIL_VAL_EX=${JSON.stringify(valEx)};\nconst AIL_CLAIM_EX=${JSON.stringify(claimEx)};\n/*AILANG-END*/`;
const dictBlock = `/*AILDICT-START*/\nconst AIL_DICT=${JSON.stringify(dict)};\n/*AILDICT-END*/`;
const re = /\/\*AILANG-START\*\/[\s\S]*?\/\*AILANG-END\*\//;
const reDict = /\/\*AILDICT-START\*\/[\s\S]*?\/\*AILDICT-END\*\//;
if (!re.test(html)) throw new Error('印 /*AILANG-START*/ がページにない');
if (!reDict.test(html)) throw new Error('印 /*AILDICT-START*/ がページにない');
writeFileSync(here('ai-language-glyphs.html'), html.replace(reDict, () => dictBlock).replace(re, () => block), 'utf8');
console.log('埋め込んだ：辞書（語', dict.words.length, '・名前', dict.names.length, '）・変換器', conv.length, '字・例', ex.length, '個・値の例', valEx.length, '個・主張ごとの根拠の例', claimEx.length, '個');

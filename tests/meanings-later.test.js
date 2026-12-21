// Notes for lines 135-244 (js/meanings/03-0135-0244.js) and for three well-known passages: the rest of
// "Trao duyên" (727-756), "Kiều ở lầu Ngưng Bích" (1033-1054) and "Chí khí anh hùng" (2213-2230).
// One entry per lục-bát pair, keyed by its first line, with the fields the reader shows; glossary terms
// come from their pair; older notes on the same passages are kept.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const test = require('node:test');
const assert = require('assert');

const root = path.join(__dirname, '..');
const files = ['js/reader-insights.js', 'js/meanings/01-0001-0038.js', 'js/meanings/02-0039-0134.js',
  'js/meanings/03-0135-0244.js', 'js/meanings/04-0727-0756.js', 'js/meanings/05-1033-1054.js',
  'js/meanings/06-2213-2230.js', 'js/narrative-layers.js'];
const sandbox = { window: {} };
vm.createContext(sandbox);
for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), sandbox);
const notes = sandbox.window.KIEU_READER_INSIGHTS;
const norm = s => String(s).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const range = (first, last) => Array.from({ length: (last - first + 1) / 2 }, (_, i) => first + 2 * i);
const ranges = { '135-244': range(135, 244), '727-756': range(727, 756), '1033-1054': range(1033, 1054), '2213-2230': range(2213, 2230) };
const pairs = Object.values(ranges).flat();

test('one entry for every pair in each range, keyed by its odd first line', () => {
  for (const [name, list] of Object.entries(ranges)) {
    for (const n of list) assert.ok(notes[n] && notes[n].text, `${name}: line ${n}`);
    for (const n of list) assert.ok(!notes[n + 1], `${name}: pair notes are keyed by the odd line, found ${n + 1}`);
  }
  assert.strictEqual(pairs.length, 55 + 15 + 11 + 9);
});

test('every entry has the fields the reader shows', () => {
  for (const n of pairs) {
    const e = notes[n];
    assert.strictEqual(e.text.length, 2, `line ${n}`);
    assert.strictEqual(norm(e.text[0]).split(' ').length, 6, `line ${n} is a six-word line`);
    assert.strictEqual(norm(e.text[1]).split(' ').length, 8, `line ${n + 1} is an eight-word line`);
    for (const k of ['pair', 'plain', 'context', 'grammar']) assert.ok(e[k] && e[k].trim(), `line ${n} ${k}`);
    assert.ok(e.plain.startsWith('Nói nôm na: '), `line ${n} plain`);
    assert.ok(Array.isArray(e.words) && e.words.length, `line ${n} words`);
  }
});

test('glossary terms appear in their pair; Hán characters are Hán', () => {
  for (const n of pairs) {
    const pairText = ' ' + norm(notes[n].text.join(' ')) + ' ';
    for (const w of notes[n].words) {
      assert.ok(pairText.includes(' ' + norm(w.term) + ' '), `line ${n}: "${w.term}" not in the pair`);
      assert.ok(w.meaning && w.meaning.trim(), `line ${n}: "${w.term}" has no meaning`);
      if (w.han) assert.match(w.han, /^[\p{Script=Han}\s，、]+$/u, `line ${n}: "${w.han}"`);
    }
  }
});

test('anchor verses sit on their usual line numbers', () => {
  assert.strictEqual(norm(notes[163].text[1]), norm('Tình trong như đã, mặt ngoài còn e'));
  assert.strictEqual(norm(notes[755].text[0]), norm('Ôi Kim lang! Hỡi Kim lang!'));
  assert.strictEqual(norm(notes[1047].text[0]), norm('Buồn trông cửa bể chiều hôm'));
  assert.strictEqual(norm(notes[2213].text[0]), norm('Nửa năm hương lửa đương nồng'));
});

test('older notes on these passages are kept', () => {
  // Lines 723 and 725 open "Trao duyên" in js/reader-insights.js; the new file starts at 727.
  assert.match(notes[723].pair, /Thúy Vân/);
  assert.match(notes[725].pair, /Kim/);
  assert.ok(notes[1] && notes[39] && notes[133], 'the earlier meaning files are kept');
});

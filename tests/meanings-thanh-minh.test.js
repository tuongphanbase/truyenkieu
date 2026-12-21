// Notes for lines 39-134 (js/meanings/02-0039-0134.js): one entry per lục-bát pair, keyed by its first
// line, with the fields the reader shows; glossary terms come from their pair; the notes agree with the
// line numbers that the older note layers use for the same verses.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const test = require('node:test');
const assert = require('assert');

const root = path.join(__dirname, '..');
const sandbox = { window: {} };
vm.createContext(sandbox);
for (const f of ['js/reader-insights.js', 'js/meanings/01-0001-0038.js', 'js/meanings/02-0039-0134.js', 'js/narrative-layers.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), sandbox);
}
const notes = sandbox.window.KIEU_READER_INSIGHTS;
const pairs = Array.from({ length: 48 }, (_, i) => 39 + 2 * i);
const norm = s => String(s).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

test('one entry for every pair of lines 39-134, keyed by its first line', () => {
  assert.strictEqual(pairs[pairs.length - 1], 133);
  for (const n of pairs) assert.ok(notes[n] && notes[n].text, `line ${n}`);
  for (const n of pairs) assert.ok(!notes[n + 1], `pair notes are keyed by the odd line, found ${n + 1}`);
  assert.ok(notes[1] && notes[37] && notes[723], 'the earlier notes are kept');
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

test('line numbers agree with the older note layers', () => {
  // The narrative and cultural layers already describe line 83 as “Đau đớn thay phận đàn bà”.
  assert.match(sandbox.window.KIEU_NARRATIVE_LAYERS[83].voice.text, /phận đàn bà/);
  assert.strictEqual(norm(notes[83].text[0]), norm('Đau đớn thay phận đàn bà'));
  assert.strictEqual(norm(notes[43].text[0]), norm('Thanh minh trong tiết tháng ba'));
});

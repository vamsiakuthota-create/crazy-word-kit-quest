const fs = require('fs');
const vm = require('vm');
const path = require('path');

const dataPath = path.join(__dirname, 'word-quest-data.js');
const code = fs.readFileSync(dataPath, 'utf8');
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

const W = sandbox.window;
const errors = [];
const warnings = [];

if (!Array.isArray(W.WQ2_CHAPTERS) || W.WQ2_CHAPTERS.length !== 8) {
  errors.push(`Expected 8 chapters, got ${W.WQ2_CHAPTERS ? W.WQ2_CHAPTERS.length : 'missing'}`);
}
if (!Array.isArray(W.WQ2_MODES) || W.WQ2_MODES.length !== 6) {
  errors.push(`Expected 6 modes, got ${W.WQ2_MODES ? W.WQ2_MODES.length : 'missing'}`);
}
if (!Array.isArray(W.WQ2_LEVELS) || W.WQ2_LEVELS.length !== 365) {
  errors.push(`Expected 365 levels, got ${W.WQ2_LEVELS ? W.WQ2_LEVELS.length : 'missing'}`);
}

const bankSize = Array.isArray(W.WQ2_BANK) ? W.WQ2_BANK.length : 0;
if (bankSize < 50) {
  warnings.push(`Word bank is small (${bankSize} unique entries); levels will reuse words heavily across 365 stages.`);
}

let dupPrefixCount = 0;
(W.WQ2_LEVELS || []).forEach((lvl, idx) => {
  const expected = idx + 1;
  if (lvl.level !== expected) errors.push(`Level index mismatch: expected ${expected}, got ${lvl.level}`);
  if (!lvl.chapter || lvl.chapter < 1 || lvl.chapter > 8) errors.push(`Lv.${expected}: invalid chapter ${lvl.chapter}`);
  if (!Array.isArray(lvl.words) || lvl.words.length < 2) {
    errors.push(`Lv.${expected}: requires at least 2 words`);
  } else {
    lvl.words.forEach((w, wi) => {
      if (!w.word || typeof w.word !== 'string') errors.push(`Lv.${expected} word[${wi}]: missing word`);
      if (!w.meaning || typeof w.meaning !== 'string') errors.push(`Lv.${expected} word[${wi}]: missing meaning`);
    });
    if (lvl.words[0].word.slice(0, 5) === lvl.words[1].word.slice(0, 5)) {
      dupPrefixCount++;
    }
  }
  if (!lvl.explanation || typeof lvl.explanation !== 'string') errors.push(`Lv.${expected}: missing explanation`);
  if (!lvl.sentence || !Array.isArray(lvl.sentence.words) || lvl.sentence.words.length < 3) {
    errors.push(`Lv.${expected}: invalid sentence master data`);
  }
  if (!lvl.categorySet || !Array.isArray(lvl.categorySet.leftItems) || !Array.isArray(lvl.categorySet.rightItems)) {
    errors.push(`Lv.${expected}: invalid categorySet data`);
  }
});

if (dupPrefixCount > 0) {
  warnings.push(`${dupPrefixCount} level(s) have matching 5-letter prefixes between word[0] and word[1] (guarded in v5+ Word Hunter).`);
}

console.log('=== Word Quest 2.0 Data Validation ===');
console.log(`Chapters: ${W.WQ2_CHAPTERS.length} | Modes: ${W.WQ2_MODES.length} | Levels: ${W.WQ2_LEVELS.length} | Bank: ${bankSize} words`);
console.log(`Errors: ${errors.length} | Warnings: ${warnings.length}`);
errors.slice(0, 20).forEach((e) => console.log('ERROR:', e));
warnings.forEach((w) => console.log('WARN:', w));
process.exit(errors.length > 0 ? 1 : 0);

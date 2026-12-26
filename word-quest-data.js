(function () {
  'use strict';

  const CHAPTERS = [
    { id: 1, name: 'Vocabulary Valley', range: [1, 50], color: '#22d3ee', bonusCoins: 120, desc: 'Foundational words, meanings & everyday clarity.' },
    { id: 2, name: 'Everyday English', range: [51, 100], color: '#38bdf8', bonusCoins: 150, desc: 'Practical expressions for home, school & travel.' },
    { id: 3, name: 'Synonym City', range: [101, 150], color: '#818cf8', bonusCoins: 180, desc: 'Related meanings & richer word choices.' },
    { id: 4, name: 'Opposite Kingdom', range: [151, 200], color: '#c084fc', bonusCoins: 200, desc: 'Antonyms, contrasts & balanced pairs.' },
    { id: 5, name: 'Sentence Street', range: [201, 250], color: '#f472b6', bonusCoins: 230, desc: 'Natural phrasing, grammar & word order.' },
    { id: 6, name: 'Word Explorer', range: [251, 300], color: '#fb923c', bonusCoins: 260, desc: 'Context clues, idioms & sharper vocabulary.' },
    { id: 7, name: 'Puzzle Universe', range: [301, 350], color: '#34d399', bonusCoins: 300, desc: 'Multi-layered riddles & category mastery.' },
    { id: 8, name: 'Master Arena', range: [351, 365], color: '#facc15', bonusCoins: 500, desc: 'Grand finale trials across all six modes.' }
  ];

  const MODES = [
    { id: 'crossword', code: 'CW', name: 'Crossword Quest', desc: 'Intersecting grids with Across & Down clues.' },
    { id: 'hunter', code: 'WH', name: 'Word Hunter', desc: 'Horizontal, vertical & diagonal word search.' },
    { id: 'connect', code: 'WC', name: 'Word Connect', desc: 'Link letter tiles into target & bonus words.' },
    { id: 'detective', code: 'WD', name: 'Word Detective', desc: 'Solve contextual vocabulary mysteries.' },
    { id: 'sentence', code: 'SM', name: 'Sentence Master', desc: 'Build & repair clear English sentences.' },
    { id: 'categories', code: 'CAT', name: 'Word Categories', desc: 'Group synonyms, antonyms & odd-ones-out.' }
  ];

  const BANK = [
    { word: 'BRIGHT', meaning: 'Full of light or quick to understand', synonym: 'RADIANT', antonym: 'DIM', riddle: 'I help a room glow at noon and describe a clever mind.' },
    { word: 'CALM', meaning: 'Peaceful and free from agitation', synonym: 'SERENE', antonym: 'STORMY', riddle: 'I describe a quiet lake at dawn when no wind blows.' },
    { word: 'BRAVE', meaning: 'Ready to face danger or difficulty', synonym: 'BOLD', antonym: 'TIMID', riddle: 'I appear when someone steps forward despite fear.' },
    { word: 'SWIFT', meaning: 'Moving with high speed', synonym: 'RAPID', antonym: 'SLOW', riddle: 'A falcon in a dive is a living example of me.' },
    { word: 'HONEST', meaning: 'Truthful and sincere', synonym: 'CANDID', antonym: 'DECEITFUL', riddle: 'I keep trust intact even when the truth is hard.' },
    { word: 'ANCIENT', meaning: 'Belonging to the very distant past', synonym: 'OLDEN', antonym: 'MODERN', riddle: 'Stone temples and old scrolls carry my mark.' },
    { word: 'FRAGILE', meaning: 'Easily broken or damaged', synonym: 'DELICATE', antonym: 'STURDY', riddle: 'Glass ornaments wear my warning label.' },
    { word: 'CURIOUS', meaning: 'Eager to learn or investigate', synonym: 'INQUISITIVE', antonym: 'INDIFFERENT', riddle: 'I push explorers to ask why before moving on.' },
    { word: 'HARMONY', meaning: 'Agreement and pleasing balance', synonym: 'CONCORD', antonym: 'DISCORD', riddle: 'Instruments sound best when they share me.' },
    { word: 'VIGOR', meaning: 'Active strength and energy', synonym: 'ENERGY', antonym: 'LETHARGY', riddle: 'A fresh morning walk restores my spark.' },
    { word: 'LUCID', meaning: 'Clear and easy to understand', synonym: 'CLEAR', antonym: 'OBSCURE', riddle: 'A well-written guide leaves zero fog in your head.' },
    { word: 'PRUDENT', meaning: 'Acting with care and foresight', synonym: 'CAUTIOUS', antonym: 'RECKLESS', riddle: 'I save a backup before running a risky update.' }
  ];

  const CATEGORY_SETS = [
    { left: 'Warm & Bright', right: 'Cool & Quiet', leftItems: ['SUN', 'EMBER', 'TORCH'], rightItems: ['FROST', 'GLACIER', 'BREEZE'] },
    { left: 'Action Verbs', right: 'Descriptive Adjectives', leftItems: ['SPRINT', 'CRAFT', 'GUIDE'], rightItems: ['CRISP', 'NOBLE', 'STILL'] },
    { left: 'Time Words', right: 'Place Words', leftItems: ['DAWN', 'EPOCH', 'MORROW'], rightItems: ['VALLEY', 'HARBOR', 'SUMMIT'] }
  ];

  const SENTENCES = [
    { clue: 'Morning routine', words: ['Fresh', 'coffee', 'wakes', 'the', 'kitchen'] },
    { clue: 'Teamwork', words: ['Clear', 'notes', 'speed', 'every', 'sprint'] },
    { clue: 'Travel', words: ['Trains', 'cross', 'quiet', 'valleys', 'at', 'dawn'] },
    { clue: 'Study', words: ['Short', 'drills', 'build', 'lasting', 'memory'] }
  ];

  const PHOTO_DETECTIVE_PACK = [
    { id: 'pd-1', title: 'Case 01 • Kitchen Cloche', clue: 'Used in dining rooms to keep a hot dish warm before serving.', answer: 'CLOCHE', options: ['CLOCHE', 'SKILLET', 'LADLE', 'WHISK'], svg: '<rect width="260" height="120" fill="#1e293b"/><path d="M55 92h150c0-36-30-56-75-56s-75 20-75 56z" fill="#f59e0b"/><circle cx="130" cy="30" r="7" fill="#fef08a"/>' },
    { id: 'pd-2', title: 'Case 02 • Compass Rose', clue: 'An instrument that points toward magnetic north for navigation.', answer: 'COMPASS', options: ['COMPASS', 'ANCHOR', 'LANTERN', 'SEXTANT'], svg: '<rect width="260" height="120" fill="#0f172a"/><circle cx="130" cy="60" r="40" fill="#1e1b4b" stroke="#22d3ee" stroke-width="3"/><polygon points="130,28 138,60 130,92 122,60" fill="#facc15"/>' },
    { id: 'pd-3', title: 'Case 03 • Hourglass', clue: 'Measures passing time using fine sand flowing between bulbs.', answer: 'HOURGLASS', options: ['HOURGLASS', 'PENDULUM', 'SUNDIAL', 'CHRONICLE'], svg: '<rect width="260" height="120" fill="#172554"/><polygon points="90,24 170,24 130,60" fill="#fde68a"/><polygon points="90,96 170,96 130,60" fill="#22d3ee"/>' },
    { id: 'pd-4', title: 'Case 04 • Open Folio', clue: 'A bound volume of collected notes, maps, or stories.', answer: 'FOLIO', options: ['FOLIO', 'SCROLL', 'TABLET', 'LEDGER'], svg: '<rect width="260" height="120" fill="#1e1b4b"/><rect x="65" y="25" width="62" height="70" rx="6" fill="#e2e8f0"/><rect x="133" y="25" width="62" height="70" rx="6" fill="#cbd5e1"/>' }
  ];

  function chapterForLevel(lvl) {
    return CHAPTERS.find((c) => lvl >= c.range[0] && lvl <= c.range[1]) || CHAPTERS[CHAPTERS.length - 1];
  }

  function difficultyForLevel(lvl) {
    if (lvl <= 100) return 'very-easy';
    if (lvl <= 200) return 'easy';
    if (lvl <= 300) return 'easy-moderate';
    return 'moderate';
  }

  const LEVELS = [];
  for (let i = 1; i <= 365; i++) {
    const ch = chapterForLevel(i);
    const modeObj = MODES[(i - 1) % MODES.length];
    const w0 = BANK[(i - 1) % BANK.length];
    const w1 = BANK[(i + 2) % BANK.length];
    const sent = SENTENCES[(i - 1) % SENTENCES.length];
    const cat = CATEGORY_SETS[(i - 1) % CATEGORY_SETS.length];
    LEVELS.push({
      level: i,
      chapter: ch.id,
      chapterName: ch.name,
      difficulty: difficultyForLevel(i),
      mode: modeObj.id,
      isBoss: i === ch.range[1],
      words: [w0, w1],
      sentence: sent,
      categorySet: cat,
      explanation: `${w0.word} (${w0.meaning}) — synonym: ${w0.synonym}, opposite: ${w0.antonym}.`
    });
  }

  window.WQ2_CHAPTERS = CHAPTERS;
  window.WQ2_MODES = MODES;
  window.WQ2_BANK = BANK;
  window.WQ2_LEVELS = LEVELS;
  window.WQ2_PHOTO_DETECTIVE = PHOTO_DETECTIVE_PACK;

  window.getWQ2DailyQuestions = function (dateStr) {
    let seed = 0;
    for (let i = 0; i < dateStr.length; i++) seed = (seed * 31 + dateStr.charCodeAt(i)) % 100000;
    const out = [];
    for (let q = 0; q < 5; q++) {
      const entry = BANK[(seed + q * 3) % BANK.length];
      const distractors = [1, 2, 3].map((k) => BANK[(seed + q * 3 + k * 4) % BANK.length].word);
      const options = [entry.word, ...distractors].sort();
      out.push({
        prompt: `Mystery Clue: ${entry.riddle}`,
        answer: entry.word,
        options,
        entry
      });
    }
    return out;
  };
})();

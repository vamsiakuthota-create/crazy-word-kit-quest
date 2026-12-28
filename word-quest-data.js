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
    { word: 'PRUDENT', meaning: 'Acting with care and foresight', synonym: 'CAUTIOUS', antonym: 'RECKLESS', riddle: 'I save a backup before running a risky update.' },
    { word: 'GENEROUS', meaning: 'Willing to give or share freely', synonym: 'GIVING', antonym: 'SELFISH', riddle: 'I share my time and help without keeping score.' },
    { word: 'SCARCE', meaning: 'Available in very small quantities', synonym: 'RARE', antonym: 'ABUNDANT', riddle: 'When water is hard to find during a drought, it is me.' },
    { word: 'ANXIOUS', meaning: 'Worried or uneasy about something', synonym: 'UNEASY', antonym: 'RELAXED', riddle: 'I may appear before an important exam.' },
    { word: 'DILIGENT', meaning: 'Showing careful and persistent effort', synonym: 'HARDWORKING', antonym: 'IDLE', riddle: 'I keep practising until the difficult skill improves.' },
    { word: 'ANALYZE', meaning: 'Examine something carefully in detail', synonym: 'STUDY', antonym: 'IGNORE', riddle: 'I break a problem into parts to understand it.' },
    { word: 'ANNOY', meaning: 'Make someone slightly angry or impatient', synonym: 'IRRITATE', antonym: 'PLEASE', riddle: 'A constant buzzing sound can do this.' },
    { word: 'ANONYMOUS', meaning: 'Not identified by name', synonym: 'UNKNOWN', antonym: 'IDENTIFIED', riddle: 'A message with no sender name is me.' },
    { word: 'AUTHENTIC', meaning: 'Genuine and not copied or false', synonym: 'GENUINE', antonym: 'FAKE', riddle: 'A verified original painting is me.' },
    { word: 'CONCISE', meaning: 'Giving information clearly in few words', synonym: 'BRIEF', antonym: 'WORDY', riddle: 'A short answer that says everything needed is me.' },
    { word: 'COURAGE', meaning: 'The ability to face fear or difficulty', synonym: 'VALOR', antonym: 'COWARDICE', riddle: 'I help someone speak up for what is right.' },
    { word: 'DORMANT', meaning: 'Temporarily inactive or asleep', synonym: 'INACTIVE', antonym: 'ACTIVE', riddle: 'A volcano that is not currently erupting may be me.' },
    { word: 'EAGER', meaning: 'Very interested and excited to do something', synonym: 'KEEN', antonym: 'RELUCTANT', riddle: 'I cannot wait for the school trip to begin.' },
    { word: 'ELUSIVE', meaning: 'Difficult to find, catch, or achieve', synonym: 'EVASIVE', antonym: 'OBVIOUS', riddle: 'The answer keeps slipping away during a tricky riddle.' },
    { word: 'ESSENTIAL', meaning: 'Absolutely necessary or very important', synonym: 'VITAL', antonym: 'OPTIONAL', riddle: 'Water is this for every living person.' },
    { word: 'FREQUENT', meaning: 'Happening often or at short intervals', synonym: 'COMMON', antonym: 'RARE', riddle: 'A bus that arrives many times a day is this.' },
    { word: 'GRATEFUL', meaning: 'Feeling or showing thanks', synonym: 'THANKFUL', antonym: 'UNGRATEFUL', riddle: 'I describe how you feel after someone helps you.' },
    { word: 'HESITATE', meaning: 'Pause before doing or saying something', synonym: 'PAUSE', antonym: 'PROCEED', riddle: 'I happen when you are unsure whether to take a step.' },
    { word: 'IMITATE', meaning: 'Copy the actions or style of someone', synonym: 'MIMIC', antonym: 'ORIGINATE', riddle: 'A child may do this when copying a parent’s gestures.' },
    { word: 'LOYAL', meaning: 'Faithful and supportive', synonym: 'DEVOTED', antonym: 'DISLOYAL', riddle: 'A dependable friend shows this quality.' },
    { word: 'MODEST', meaning: 'Not boastful about achievements', synonym: 'HUMBLE', antonym: 'ARROGANT', riddle: 'I describe someone who succeeds without showing off.' },
    { word: 'OBSTACLE', meaning: 'Something that blocks progress', synonym: 'BARRIER', antonym: 'ADVANTAGE', riddle: 'A fallen tree across a path becomes me.' },
    { word: 'PERSIST', meaning: 'Continue despite difficulty', synonym: 'PERSEVERE', antonym: 'QUIT', riddle: 'I keep trying even after the first attempt fails.' },
    { word: 'RELUCTANT', meaning: 'Unwilling or hesitant to do something', synonym: 'UNWILLING', antonym: 'EAGER', riddle: 'I feel this when asked to leave a fun party early.' },
    { word: 'TRANQUIL', meaning: 'Quiet, peaceful, and free from disturbance', synonym: 'PEACEFUL', antonym: 'TURBULENT', riddle: 'A still garden at sunrise can feel this way.' },
    { word: 'ADAPT', meaning: 'Adjust to new conditions or situations', synonym: 'ADJUST', antonym: 'RESIST', riddle: 'A traveller learns local customs to do this.' },
    { word: 'ADEPT', meaning: 'Very skilled or proficient at something', synonym: 'SKILLED', antonym: 'INEPT', riddle: 'A chess expert is this at playing the game.' },
    { word: 'AMPLE', meaning: 'More than enough in amount or size', synonym: 'PLENTIFUL', antonym: 'INSUFFICIENT', riddle: 'A large room gives everyone this space.' },
    { word: 'ARDUOUS', meaning: 'Requiring great effort or hard work', synonym: 'TAXING', antonym: 'EFFORTLESS', riddle: 'Climbing a steep mountain can be this.' },
    { word: 'ASTUTE', meaning: 'Able to understand situations quickly and clearly', synonym: 'SHREWD', antonym: 'FOOLISH', riddle: 'A sharp negotiator notices every important detail.' },
    { word: 'BLUNT', meaning: 'Direct in speech, sometimes in an abrupt way', synonym: 'FRANK', antonym: 'DIPLOMATIC', riddle: 'I say exactly what I think without softening it.' },
    { word: 'COHERENT', meaning: 'Logical, clear, and easy to understand', synonym: 'LOGICAL', antonym: 'CONFUSING', riddle: 'A well-organised explanation is this.' },
    { word: 'COMPOSE', meaning: 'Create or put together something', synonym: 'FORMULATE', antonym: 'DISMANTLE', riddle: 'A musician may do this when writing a melody.' },
    { word: 'CREDIBLE', meaning: 'Able to be believed or trusted', synonym: 'BELIEVABLE', antonym: 'DOUBTFUL', riddle: 'A report supported by evidence is this.' },
    { word: 'DECEIVE', meaning: 'Cause someone to believe something untrue', synonym: 'MISLEAD', antonym: 'INFORM', riddle: 'A fake story may be used to do this.' },
    { word: 'EFFICIENT', meaning: 'Working well without wasting time or resources', synonym: 'EFFECTIVE', antonym: 'WASTEFUL', riddle: 'A quick process that uses little energy is this.' },
    { word: 'EMPATHY', meaning: 'The ability to understand another person’s feelings', synonym: 'COMPASSION', antonym: 'INDIFFERENCE', riddle: 'I help you imagine how a friend feels.' },
    { word: 'EXPLICIT', meaning: 'Stated clearly and directly', synonym: 'CLEAR', antonym: 'IMPLIED', riddle: 'An instruction that leaves no doubt is this.' },
    { word: 'FLEXIBLE', meaning: 'Able to bend or change easily', synonym: 'ADAPTABLE', antonym: 'RIGID', riddle: 'A schedule that can change when needed is this.' },
    { word: 'FRUGAL', meaning: 'Careful about spending money or using resources', synonym: 'THRIFTY', antonym: 'WASTEFUL', riddle: 'I compare prices and avoid unnecessary purchases.' },
    { word: 'IMPARTIAL', meaning: 'Fair and not favouring one side', synonym: 'UNBIASED', antonym: 'PARTIAL', riddle: 'A fair judge should always be this.' },
    { word: 'INNOVATE', meaning: 'Introduce new ideas or methods', synonym: 'MODERNIZE', antonym: 'IMITATE', riddle: 'Inventors do this when they create a new solution.' },
    { word: 'INTENSE', meaning: 'Very strong or extreme in degree', synonym: 'POWERFUL', antonym: 'MILD', riddle: 'A very strong storm may be described this way.' },
    { word: 'OPTIMISTIC', meaning: 'Expecting good things to happen', synonym: 'HOPEFUL', antonym: 'PESSIMISTIC', riddle: 'I look for a bright outcome even after a setback.' },
    { word: 'PRECISE', meaning: 'Exact and accurate', synonym: 'ACCURATE', antonym: 'VAGUE', riddle: 'A measurement correct to the millimetre is this.' },
    { word: 'PRIORITY', meaning: 'Something that is more important than other things', synonym: 'PRECEDENCE', antonym: 'TRIVIALITY', riddle: 'The most urgent task should become this.' },
    { word: 'RESILIENT', meaning: 'Able to recover quickly after difficulty', synonym: 'TOUGH', antonym: 'FRAGILE', riddle: 'A person who bounces back after setbacks is this.' },
    { word: 'SIGNIFICANT', meaning: 'Important or large enough to matter', synonym: 'IMPORTANT', antonym: 'INSIGNIFICANT', riddle: 'A major improvement can be described this way.' },
    { word: 'VERSATILE', meaning: 'Able to do many different things well', synonym: 'ADAPTABLE', antonym: 'LIMITED', riddle: 'A tool useful for many jobs is this.' }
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

  // Beginner on-ramp: short, familiar words and child-friendly clues for the first 20 levels.
  // The existing vocabulary bank and all later level assignments remain intact.
  const STARTER_PAIRS = [
    [['CAT','A small pet that says meow.'],['DOG','A friendly pet that barks.']],
    [['SUN','The bright star we see in the day.'],['SKY','The space above our heads.']],
    [['RED','The colour of a ripe tomato.'],['BIG','The opposite of small.']],
    [['CUP','A small container used for a drink.'],['PEN','A tool used to write with ink.']],
    [['HAT','Something worn on the head.'],['BAG','Something used to carry things.']],
    [['RUN','To move quickly on your feet.'],['JUMP','To push yourself up into the air.']],
    [['FISH','An animal that swims in water.'],['BIRD','An animal with feathers and wings.']],
    [['BOOK','Pages with a story or information.'],['TREE','A tall plant with a trunk and branches.']],
    [['MILK','A white drink from cows.'],['CAKE','A sweet baked treat.']],
    [['RAIN','Water drops that fall from clouds.'],['WIND','Moving air that you can feel.']],
    [['HAPPY','Feeling glad and cheerful.'],['KIND','Being caring and helpful.']],
    [['SMALL','Little in size; not big.'],['FAST','Moving quickly; not slow.']],
    [['APPLE','A crunchy fruit that can be red or green.'],['GRAPE','A small round fruit that grows in bunches.']],
    [['HOUSE','A place where people live.'],['CHAIR','A seat with a back.']],
    [['WATER','The clear liquid we drink every day.'],['BREAD','Food often made from baked flour.']],
    [['CLEAN','Not dirty; neat and tidy.'],['SMILE','A happy expression on your face.']],
    [['FRIEND','Someone you like and trust.'],['FAMILY','People who are closely related to you.']],
    [['BRIGHT','Full of light; easy to see.'],['QUIET','Making very little noise.']],
    [['GENTLE','Kind, soft, and careful.'],['CLEVER','Quick to learn or understand.']],
    [['HONEST','Always telling the truth.'],['BRAVE','Ready to face something difficult.']]
  ].map(pair => pair.map(([word, meaning]) => ({word, meaning, synonym: '', antonym: '', riddle: meaning})));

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
      difficulty: i <= 5 ? 'starter' : i <= 10 ? 'beginner' : i <= 20 ? 'easy' : difficultyForLevel(i),
      mode: modeObj.id,
      isBoss: i === ch.range[1],
      words: i <= 20 ? STARTER_PAIRS[i - 1] : [w0, w1],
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

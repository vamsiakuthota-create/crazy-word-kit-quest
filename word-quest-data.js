(function () {
  'use strict';

  const BANK = [
    { word:'APPLE', emoji:'🍎', meaning:'A crisp, sweet fruit that grows on trees.', example:'She packed a red apple for lunch.', synonym:'POME', opposite:'CORE' },
    { word:'BREAD', emoji:'🍞', meaning:'A baked food made from flour and water.', example:'Fresh bread smelled warm in the kitchen.', synonym:'LOAF', opposite:'CRUMB' },
    { word:'WATER', emoji:'💧', meaning:'A clear liquid needed for all life.', example:'Drink clean water after playing.', synonym:'AQUA', opposite:'DROUGHT' },
    { word:'CLOUD', emoji:'☁️', meaning:'A visible mass of tiny water drops in the sky.', example:'A white cloud drifted over the hill.', synonym:'MIST', opposite:'CLEAR' },
    { word:'SMILE', emoji:'😊', meaning:'A happy curved expression on your face.', example:'Her bright smile cheered up the room.', synonym:'GRIN', opposite:'FROWN' },
    { word:'HOUSE', emoji:'🏠', meaning:'A building where people live.', example:'Our house has a small mango tree.', synonym:'HOME', opposite:'OUTDOORS' },
    { word:'PLANT', emoji:'🌱', meaning:'A living thing that grows in soil.', example:'Water the young plant every morning.', synonym:'SPROUT', opposite:'WITHER' },
    { word:'LIGHT', emoji:'💡', meaning:'Brightness that lets us see things.', example:'Open the curtain to let in light.', synonym:'GLOW', opposite:'DARK' },
    { word:'RIVER', emoji:'🏞️', meaning:'A large natural stream of flowing water.', example:'Boats crossed the calm river.', synonym:'STREAM', opposite:'DESERT' },
    { word:'MUSIC', emoji:'🎵', meaning:'Pleasant sounds arranged in rhythm.', example:'Soft music filled the evening.', synonym:'MELODY', opposite:'SILENCE' },
    { word:'BRAVE', emoji:'🦁', meaning:'Ready to face fear or difficulty.', example:'The brave cub crossed the stream.', synonym:'BOLD', opposite:'TIMID' },
    { word:'CALM', emoji:'🧘', meaning:'Peaceful, quiet, and not worried.', example:'Take a deep breath and stay calm.', synonym:'SERENE', opposite:'ANXIOUS' },
    { word:'SWIFT', emoji:'🐆', meaning:'Moving very fast with ease.', example:'A swift falcon dove from the cliff.', synonym:'RAPID', opposite:'SLOW' },
    { word:'BRIGHT', emoji:'✨', meaning:'Full of light, vivid, or clever.', example:'The bright lamp lit the study desk.', synonym:'RADIANT', opposite:'DULL' },
    { word:'HONEST', emoji:'🤝', meaning:'Truthful, fair, and trustworthy.', example:'An honest answer builds friendship.', synonym:'CANDID', opposite:'FALSE' },
    { word:'GIANT', emoji:'🦕', meaning:'Extremely large in size or power.', example:'The redwood is a giant tree.', synonym:'MASSIVE', opposite:'TINY' },
    { word:'EAGLE', emoji:'🦅', meaning:'A large bird of prey with sharp eyesight.', example:'An eagle soared above the canyon.', synonym:'RAPTOR', opposite:'MOLE' },
    { word:'MANGO', emoji:'🥭', meaning:'A juicy tropical stone fruit.', example:'Summer tastes sweeter with ripe mango.', synonym:'FRUIT', opposite:'BITTER' },
    { word:'OCEAN', emoji:'🌊', meaning:'A huge body of salt water.', example:'Dolphins leaped across the ocean waves.', synonym:'SEA', opposite:'LAND' },
    { word:'SOLAR', emoji:'☀️', meaning:'Relating to or powered by the sun.', example:'Solar panels charge the village lights.', synonym:'SUNLIT', opposite:'LUNAR' },
    { word:'HEART', emoji:'❤️', meaning:'The organ that pumps blood.', example:'Exercise keeps a healthy heart strong.', synonym:'CORE', opposite:'SHELL' },
    { word:'PRISM', emoji:'🔺', meaning:'A shape that splits light into colours.', example:'The prism cast a rainbow on the wall.', synonym:'CRYSTAL', opposite:'BLOCK' },
    { word:'ORBIT', emoji:'🪐', meaning:'The curved path of a planet around a star.', example:'Earth completes one orbit every year.', synonym:'PATH', opposite:'DRIFT' },
    { word:'CRAFT', emoji:'🛠️', meaning:'To make something skillfully by hand.', example:'They craft wooden toys in winter.', synonym:'FORGE', opposite:'RUIN' },
    { word:'BRIDGE', emoji:'🌉', meaning:'A structure built to cross water or valleys.', example:'We walked across the bridge at sunset.', synonym:'SPAN', opposite:'GAP' },
    { word:'GARDEN', emoji:'🌻', meaning:'A plot where flowers or vegetables grow.', example:'Bees buzzed around the sunny garden.', synonym:'YARD', opposite:'WASTE' },
    { word:'LUCID', emoji:'💎', meaning:'Clear and easy to understand.', example:'Her lucid notes helped the whole class.', synonym:'CLEAR', opposite:'VAGUE' },
    { word:'FRUGAL', emoji:'🐷', meaning:'Careful and wise about spending money.', example:'A frugal habit helps you save early.', synonym:'THRIFTY', opposite:'WASTEFUL' },
    { word:'VIVID', emoji:'🎨', meaning:'Producing strong, clear images in the mind.', example:'She painted a vivid sunset.', synonym:'BRIGHT', opposite:'FAINT' },
    { word:'SCARCE', emoji:'🏜️', meaning:'In short supply; hard to find.', example:'Fresh water was scarce in the desert.', synonym:'RARE', opposite:'ABUNDANT' },
    { word:'AGILE', emoji:'🤸', meaning:'Able to move quickly and easily.', example:'The agile cat jumped onto the wall.', synonym:'NIMBLE', opposite:'CLUMSY' },
    { word:'CANDID', emoji:'💬', meaning:'Truthful and straightforward.', example:'She gave a candid reply to the question.', synonym:'FRANK', opposite:'EVASIVE' },
    { word:'POLITE', emoji:'🙏', meaning:'Showing good manners and respect.', example:'It is polite to say thank you.', synonym:'COURTEOUS', opposite:'RUDE' },
    { word:'GENTLE', emoji:'🕊️', meaning:'Mild, kind, and careful.', example:'Use a gentle touch with the kitten.', synonym:'SOFT', opposite:'ROUGH' },
    { word:'STURDY', emoji:'🛡️', meaning:'Strongly and solidly built.', example:'We need a sturdy table for books.', synonym:'SOLID', opposite:'FRAGILE' },
    { word:'NOBLE', emoji:'👑', meaning:'Having fine personal qualities.', example:'Helping others is a noble act.', synonym:'WORTHY', opposite:'MEAN' },
    { word:'WISDOM', emoji:'🦉', meaning:'Deep understanding and good judgement.', example:'Elders share wisdom through stories.', synonym:'INSIGHT', opposite:'FOLLY' },
    { word:'THRIVE', emoji:'🌳', meaning:'To grow or develop very well.', example:'Flowers thrive in rich soil.', synonym:'PROSPER', opposite:'FAIL' },
    { word:'RESCUE', emoji:'🚒', meaning:'To save someone from danger.', example:'Firefighters rescue trapped animals.', synonym:'SAVE', opposite:'ABANDON' },
    { word:'EXPLORE', emoji:'🧭', meaning:'To travel through an area to learn about it.', example:'We explore the forest trail.', synonym:'DISCOVER', opposite:'IGNORE' },
    { word:'HARMONY', emoji:'🎼', meaning:'Agreement, peace, and pleasing balance.', example:'The choir sang in close harmony.', synonym:'UNITY', opposite:'DISCORD' },
    { word:'JOURNEY', emoji:'🧳', meaning:'Traveling from one place to another.', example:'Our family journey to the coast was joyful.', synonym:'VOYAGE', opposite:'STAY' },
    { word:'COURAGE', emoji:'🛡️', meaning:'Strength to act despite fear.', example:'It takes courage to speak first.', synonym:'VALOR', opposite:'COWARDICE' },
    { word:'PATTERN', emoji:'🔷', meaning:'A repeated decorative or logical design.', example:'Tile floors often repeat a neat pattern.', synonym:'MOTIF', opposite:'CHAOS' },
    { word:'HABITAT', emoji:'🌿', meaning:'The natural home of a plant or animal.', example:'Wetlands are a vital bird habitat.', synonym:'TERRAIN', opposite:'VOID' },
    { word:'TRIBUTE', emoji:'🏅', meaning:'An act or gift showing respect.', example:'The concert was a tribute to teachers.', synonym:'SALUTE', opposite:'INSULT' },
    { word:'MARVEL', emoji:'🌟', meaning:'To feel wonder or something wonderful.', example:'Kids marvel at the night sky.', synonym:'WONDER', opposite:'INDIFFERENCE' },
    { word:'ORIGIN', emoji:'🌱', meaning:'The beginning or source of something.', example:'We traced the river to its origin.', synonym:'SOURCE', opposite:'END' }
  ];

  const CHAPTERS = [
    { id: 1, name: 'Basic Vocabulary', range: [1, 50], icon: '🌱', color: '#22c55e', desc: 'Everyday starter words & clear meanings.', bossLevel: 50, bonusCoins: 120 },
    { id: 2, name: 'Everyday English', range: [51, 100], icon: '💬', color: '#38bdf8', desc: 'Practical daily expressions & context.', bossLevel: 100, bonusCoins: 150 },
    { id: 3, name: 'Synonyms', range: [101, 150], icon: '🔗', color: '#6366f1', desc: 'Words with closely related meanings.', bossLevel: 150, bonusCoins: 180 },
    { id: 4, name: 'Antonyms', range: [151, 200], icon: '⚖️', color: '#ec4899', desc: 'Opposites, contrasts & nuances.', bossLevel: 200, bonusCoins: 200 },
    { id: 5, name: 'Intermediate Vocabulary', range: [201, 250], icon: '📘', color: '#8b5cf6', desc: 'Stronger fluency for school & reading.', bossLevel: 250, bonusCoins: 220 },
    { id: 6, name: 'Advanced Vocabulary', range: [251, 300], icon: '🎓', color: '#f59e0b', desc: 'Expressive, precise & academic words.', bossLevel: 300, bonusCoins: 260 },
    { id: 7, name: 'Mixed Puzzles', range: [301, 350], icon: '🧩', color: '#14b8a6', desc: 'Multi-mode challenges across all skills.', bossLevel: 350, bonusCoins: 300 },
    { id: 8, name: 'Master Challenges', range: [351, 365], icon: '🏆', color: '#eab308', desc: 'Grand finale boss gauntlet.', bossLevel: 365, bonusCoins: 500 }
  ];

  const MODES = ['crossword', 'search', 'connect', 'scramble', 'picture', 'missing'];

  function chapterFor(level) {
    for (const ch of CHAPTERS) {
      if (level >= ch.range[0] && level <= ch.range[1]) return ch.id;
    }
    return 8;
  }

  function pickIntersectingPair(idx) {
    const a = BANK[idx % BANK.length];
    let b = BANK[(idx + 1) % BANK.length];
    for (let offset = 1; offset < BANK.length; offset++) {
      const cand = BANK[(idx + offset) % BANK.length];
      if (cand.word !== a.word && cand.word.split('').some((ch) => a.word.includes(ch))) {
        b = cand;
        if (cand.word[0] === a.word[0]) break;
      }
    }
    return [a, b];
  }

  // Namespaced Tile-Clear Bonus Levels (never collide with Days 1-365)
  const TILE_CLEAR_LEVELS = [
    {
      id: 'tc_1',
      level: 1,
      title: 'Opposite of fast is:',
      clue: 'Opposite of fast is:',
      answer: 'SLOW',
      hint: 'Starts with S • Opposite of SWIFT',
      tiles: ['U','N','G','L','O','N','O','Y','R','H','S','G','H','E','I','A','M','A','R','A','G','P','R','E','T','V','H','P','Y','H','S','Y','T','F','A','T','L','O','W'],
      cols: 6
    },
    {
      id: 'tc_2',
      level: 2,
      title: 'Opposite of hot is:',
      clue: 'Opposite of hot is:',
      answer: 'COLD',
      hint: 'Starts with C • Chilly temperature',
      tiles: ['C','O','L','D','S','U','N','W','A','R','M','I','C','E','F','R','O','S','T','H','E','A','T','B','L','U','E','S','N','O','W','W','I','N','D'],
      cols: 7
    },
    {
      id: 'tc_3',
      level: 3,
      title: 'Clear the board: 3 words',
      clue: 'Select tiles to spell DUCK, HAND, and CAKE',
      targets: ['DUCK', 'HAND', 'CAKE'],
      hint: 'Each word is 4 letters long',
      tiles: ['D','U','C','K','A','N','H','A','N','D','E','D','C','A','K','E','I','M','O','O','R','P','K','I','L','K','F','T','S','P'],
      cols: 6
    },
    {
      id: 'tc_4',
      level: 4,
      title: 'Synonym of brave is:',
      clue: 'Synonym of brave is:',
      answer: 'BOLD',
      hint: 'Starts with B • Fearless',
      tiles: ['B','O','L','D','F','E','A','R','S','H','Y','C','A','L','M','T','I','M','I','D','H','E','R','O','S','W','I','F','T'],
      cols: 6
    },
    {
      id: 'tc_5',
      level: 5,
      title: 'Opposite of ancient is:',
      clue: 'Opposite of ancient is:',
      answer: 'MODERN',
      hint: 'Starts with M • Up to date',
      tiles: ['M','O','D','E','R','N','O','L','D','P','A','S','T','N','E','W','E','R','A','T','I','M','E','R','E','T','R','O'],
      cols: 7
    }
  ];

  window.WQ_BANK = BANK;
  window.WQ_CHAPTERS = CHAPTERS;
  window.WQ_MODES = MODES;
  window.WQ_TILE_CLEAR_LEVELS = TILE_CLEAR_LEVELS;

  window.WQ_LEVELS = Array.from({ length: 365 }, (_, idx) => {
    const level = idx + 1;
    const chId = chapterFor(level);
    const ch = CHAPTERS[chId - 1];
    const diff = level <= 100 ? 'Easy' : (level <= 250 ? 'Medium' : 'Hard');
    const isBoss = level === ch.bossLevel;
    const [w1, w2] = pickIntersectingPair(idx);
    const words = [
      w1,
      w2,
      BANK[(idx + 5) % BANK.length],
      BANK[(idx + 11) % BANK.length],
      BANK[(idx + 17) % BANK.length]
    ];
    return {
      level,
      chapter: chId,
      title: (isBoss ? '👑 Boss • ' : 'Day ' + level + ' • ') + ch.name,
      difficulty: diff,
      isBoss,
      primaryMode: MODES[(idx + chId) % MODES.length],
      words
    };
  });

  window.getDailyChallengeQuestions = function (dateKey) {
    let seed = 0;
    for (let i = 0; i < dateKey.length; i++) {
      seed = (seed * 31 + dateKey.charCodeAt(i)) >>> 0;
    }
    const questions = [];
    for (let i = 0; i < 5; i++) {
      const entry = BANK[(seed + i * 7) % BANK.length];
      const distractors = [];
      for (let d = 1; distractors.length < 3; d++) {
        const cand = BANK[(seed + i * 7 + d * 11) % BANK.length];
        if (cand.word !== entry.word && !distractors.includes(cand.word)) {
          distractors.push(cand.word);
        }
      }
      const modeType = i % 2 === 0 ? 'meaning' : 'synonym';
      const options = [entry.word, ...distractors].sort((a, b) => {
        const ha = (a.charCodeAt(0) * 13 + seed + i) % 97;
        const hb = (b.charCodeAt(0) * 13 + seed + i) % 97;
        return ha - hb;
      });
      questions.push({
        id: dateKey + '_q' + (i + 1),
        prompt: modeType === 'meaning'
          ? `Which word matches: "${entry.meaning}"`
          : `Which word is a synonym for ${entry.synonym} (${entry.emoji})?`,
        answer: entry.word,
        options,
        entry
      });
    }
    return questions;
  };
})();

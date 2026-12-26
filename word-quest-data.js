(function () {
  'use strict';
  const BANK = [
    { word:'APPLE', emoji:'🍎', theme:'Food and Fruits', meaning:'A crisp, sweet fruit that grows on trees.', example:'She packed a red apple for lunch.', synonym:'POME', opposite:'NONE' },
    { word:'BRAVE', emoji:'🦁', theme:'Emotions and Feelings', meaning:'Ready to face danger or difficulty without giving up.', example:'The brave cub crossed the stream.', synonym:'BOLD', opposite:'TIMID' },
    { word:'CALM', emoji:'🧘', theme:'Emotions and Feelings', meaning:'Peaceful, quiet, and not worried.', example:'Take a deep breath and stay calm.', synonym:'SERENE', opposite:'ANXIOUS' },
    { word:'OCEAN', emoji:'🌊', theme:'Nature and Environment', meaning:'A huge body of salt water covering much of Earth.', example:'Dolphins leaped across the ocean waves.', synonym:'SEA', opposite:'DESERT' },
    { word:'SOLAR', emoji:'☀️', theme:'Science and Technology', meaning:'Relating to or powered by the sun.', example:'Solar panels charge the village lights.', synonym:'SUNLIT', opposite:'LUNAR' },
    { word:'SWIFT', emoji:'🐆', theme:'Animals and Birds', meaning:'Moving very fast with ease.', example:'A swift falcon dove from the cliff.', synonym:'RAPID', opposite:'SLOW' },
    { word:'BRIGHT', emoji:'💡', theme:'Colours and Shapes', meaning:'Full of light, vivid, or clever.', example:'The bright lamp lit the study desk.', synonym:'RADIANT', opposite:'DULL' },
    { word:'BRIDGE', emoji:'🌉', theme:'Travel and Places', meaning:'A structure built over water or a valley to cross.', example:'We walked across the bridge at sunset.', synonym:'SPAN', opposite:'GAP' },
    { word:'HEART', emoji:'❤️', theme:'Human Body', meaning:'The organ that pumps blood through the body.', example:'Exercise keeps a healthy heart strong.', synonym:'CORE', opposite:'EXTERIOR' },
    { word:'WHISPER', emoji:'🤫', theme:'Actions and Verbs', meaning:'To speak very softly so others cannot easily hear.', example:'Please whisper inside the library.', synonym:'MURMUR', opposite:'SHOUT' },
    { word:'ANCIENT', emoji:'🏛️', theme:'Travel and Places', meaning:'Very old; belonging to long ago.', example:'Tourists explored the ancient temple.', synonym:'OLDEN', opposite:'MODERN' },
    { word:'FRAGILE', emoji:'🥚', theme:'Everyday English', meaning:'Easily broken or damaged.', example:'Handle the fragile teacup with care.', synonym:'DELICATE', opposite:'STURDY' },
    { word:'GARDEN', emoji:'🌻', theme:'Nature and Environment', meaning:'A plot of ground where flowers or vegetables grow.', example:'Bees buzzed around the sunny garden.', synonym:'ORCHARD', opposite:'WASTELAND' },
    { word:'COMPASS', emoji:'🧭', theme:'Travel and Places', meaning:'An instrument that shows magnetic north.', example:'Hikers checked their compass on the trail.', synonym:'GUIDE', opposite:'DRIFT' },
    { word:'ORBIT', emoji:'🪐', theme:'Science and Technology', meaning:'The curved path of a planet around a star.', example:'Earth completes one orbit every year.', synonym:'PATH', opposite:'DEPART' },
    { word:'HONEST', emoji:'🤝', theme:'Opposite Words', meaning:'Truthful, fair, and trustworthy.', example:'An honest answer builds friendship.', synonym:'CANDID', opposite:'DISHONEST' },
    { word:'GIANT', emoji:'🦕', theme:'Opposite Words', meaning:'Extremely large in size or power.', example:'The redwood is a giant tree.', synonym:'MASSIVE', opposite:'TINY' },
    { word:'CRAFT', emoji:'🛠️', theme:'Actions and Verbs', meaning:'To make something skillfully by hand.', example:'They craft wooden toys in winter.', synonym:'FORGE', opposite:'RUIN' },
    { word:'EAGLE', emoji:'🦅', theme:'Animals and Birds', meaning:'A large bird of prey with sharp eyesight.', example:'An eagle soared above the canyon.', synonym:'RAPTOR', opposite:'MOLE' },
    { word:'MANGO', emoji:'🥭', theme:'Food and Fruits', meaning:'A juicy tropical stone fruit.', example:'Summer tastes sweeter with ripe mango.', synonym:'NECTAR', opposite:'BITTER' },
    { word:'PRISM', emoji:'🔺', theme:'Colours and Shapes', meaning:'A glass shape that splits light into colours.', example:'The prism cast a rainbow on the wall.', synonym:'CRYSTAL', opposite:'BLOCK' },
    { word:'LUCID', emoji:'💎', theme:'Advanced Vocabulary', meaning:'Clear and easy to understand.', example:'Her lucid notes helped the whole class.', synonym:'CLEAR', opposite:'VAGUE' },
    { word:'FRUGAL', emoji:'🐷', theme:'Synonyms', meaning:'Careful and wise about spending money.', example:'A frugal habit helps you save early.', synonym:'THRIFTY', opposite:'WASTEFUL' },
    { word:'HOMONYM', emoji:'🔤', theme:'Similar-Sounding Words', meaning:'A word spelled or pronounced like another with different meaning.', example:'Bark of a tree and bark of a dog are homonyms.', synonym:'TWINWORD', opposite:'UNIQUE' }
  ];

  const THEMES = [
    'Everyday English', 'Animals and Birds', 'Food and Fruits', 'Colours and Shapes',
    'Nature and Environment', 'Human Body', 'Emotions and Feelings', 'Actions and Verbs',
    'Opposite Words', 'Synonyms', 'Similar-Sounding Words', 'Science and Technology',
    'Travel and Places', 'Advanced Vocabulary'
  ];

  const MODES = ['crossword', 'search', 'connect', 'scramble', 'picture', 'missing'];

  function seededRand(seed) {
    let x = (seed * 1664525 + 1013904223) >>> 0;
    return () => {
      x = (x * 1664525 + 1013904223) >>> 0;
      return x / 4294967296;
    };
  }

  window.WQ_THEMES = THEMES;
  window.WQ_MODES = MODES;
  window.WQ_BANK = BANK;

  window.WQ_CHAPTERS = Array.from({ length: 14 }, (_, i) => ({
    id: i + 1,
    name: THEMES[i],
    icon: ['💬','🐾','🥭','🎨','🌿','🫀','😊','⚡','⚖️','🔗','🔊','🔬','🧭','🎓'][i],
    color: ['#ff6b9d','#f59e0b','#22c55e','#06b6d4','#10b981','#ef4444','#a855f7','#3b82f6','#ec4899','#14b8a6','#eab308','#6366f1','#f97316','#8b5cf6'][i],
    desc: 'Daily themed puzzles in ' + THEMES[i] + '.'
  }));

  window.WQ_LEVELS = Array.from({ length: 365 }, (_, idx) => {
    const level = idx + 1;
    const chapter = (idx % 14) + 1;
    const diff = level <= 60 ? 'Easy' : (level <= 220 ? 'Medium' : 'Hard');
    const rand = seededRand(level * 7919);
    const words = [];
    for (let k = 0; k < 5; k++) {
      const entry = BANK[(idx * 3 + k * 7 + Math.floor(rand() * BANK.length)) % BANK.length];
      words.push(entry);
    }
    return {
      level,
      chapter,
      title: 'Day ' + level + ' • ' + THEMES[chapter - 1],
      difficulty: diff,
      primaryMode: MODES[idx % MODES.length],
      words
    };
  });
})();

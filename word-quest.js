(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const st = () => window.APP_STATE;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));

  let activeMode = 'crossword';
  let activeChapter = 1;
  let cleanupFn = null;

  function clearCleanup() {
    if (typeof cleanupFn === 'function') { cleanupFn(); cleanupFn = null; }
  }

  function rewardLevel(levelObj, stars, correctCount) {
    const s = st();
    const lvl = levelObj.level;
    const prevStars = s.levelStars[lvl] || 0;
    const prevBest = s.bestScores[lvl] || 0;
    const claimed = s.levelRewardsClaimed[lvl] || { xp: 0, coins: 0 };

    s.levelStars[lvl] = Math.max(prevStars, stars);
    s.bestScores[lvl] = Math.max(prevBest, correctCount);
    if (stars > 0 && lvl === s.unlockedLevel) {
      s.unlockedLevel = Math.min(365, lvl + 1);
    }

    const targetXp = s.bestScores[lvl] * 25;
    const targetCoins = s.levelStars[lvl] * 15;
    const gainXp = Math.max(0, targetXp - claimed.xp);
    const gainCoins = Math.max(0, targetCoins - claimed.coins);
    s.levelRewardsClaimed[lvl] = { xp: Math.max(claimed.xp, targetXp), coins: Math.max(claimed.coins, targetCoins) };
    s.xp += gainXp;
    s.coins += gainCoins;

    window.playSfx('win');
    if (stars >= 2) window.launchConfetti();
    window.refreshDashboard();
    return { gainXp, gainCoins };
  }

  function openVictoryModal(levelObj, stars, correctCount, rew) {
    const word = levelObj.words[0].word;
    const isSaved = (st().favouriteWords || []).includes(word);
    const nextLevelNumber = Math.min(365, levelObj.level + 1);
    const nextLvl = window.WQ2_LEVELS[nextLevelNumber - 1];
    const hasNextLevel = levelObj.level < 365;
    window.openModal(`Level ${levelObj.level} Cleared`, `
      <div class="stat-grid">
        <div class="stat-box"><strong>${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</strong><span>Stars</span></div>
        <div class="stat-box"><strong>+${rew.gainXp}</strong><span>XP Earned</span></div>
        <div class="stat-box"><strong>+${rew.gainCoins}</strong><span>Coins</span></div>
      </div>
      <p><strong>Correct Answers:</strong> ${correctCount} • <strong>Word Learned:</strong> ${esc(word)}</p>
      <div class="explain-card">${esc(levelObj.explanation)}</div>
      <div class="action-row">
        <button id="vic-save" class="btn-ghost">${isSaved ? 'Saved in Notebook' : 'Save Word'}</button>
        <button id="vic-retry" class="btn-ghost">Replay</button>
        ${hasNextLevel ? '<button id="vic-next" class="btn-gold">Next Level</button>' : '<strong class="wq-campaign-complete">🏆 You completed all 365 levels!</strong>'}
        <button id="vic-map" class="btn-ghost">Chapter Map</button>
      </div>
    `);
    $('vic-save').onclick = () => {
      window.toggleFavouriteWord(word);
      $('vic-save').textContent = (st().favouriteWords || []).includes(word) ? 'Saved in Notebook' : 'Save Word';
    };
    $('vic-retry').onclick = () => { $('modal-close').click(); openLevel(levelObj, activeMode); };
    if (hasNextLevel && $('vic-next')) $('vic-next').onclick = () => { $('modal-close').click(); openLevel(nextLvl, recommendedModeForLevel(nextLevelNumber)); };
    $('vic-map').onclick = () => { $('modal-close').click(); renderChapterMap(); };
  }

  function openNotebookModal() {
    const s = st();
    window.openModal('Personal Vocabulary Notebook', `
      <p><strong>Saved Favourites (${s.favouriteWords.length}):</strong> ${esc(s.favouriteWords.join(', ') || 'None yet')}</p>
      <p><strong>Learned Words (${s.learnedWords.length}):</strong> ${esc(s.learnedWords.slice(-20).join(', ') || 'None yet')}</p>
      <p><strong>Wrong-Answer Review (${s.wrongReview.length}):</strong> ${esc(s.wrongReview.join(', ') || 'Clean slate')}</p>
    `);
  }

  const PRIMARY_MODE_IDS = ['crossword', 'hunter', 'sentence'];
  const BONUS_MODE_IDS = ['detective', 'categories', 'connect'];

  // Guided progression introduces one mechanic at a time. Players can still
  // switch to any mode from the in-game mode strip (Free Play).
  function recommendedModeForLevel(level) {
    if (level <= 20) return 'crossword';
    if (level <= 40) return 'hunter';
    if (level <= 60) return 'sentence';
    if (level <= 80) return 'detective';
    if (level <= 100) return 'categories';
    const rotation = ['crossword', 'hunter', 'sentence', 'detective', 'categories'];
    return rotation[(level - 101) % rotation.length];
  }

  function modeCardMarkup(mode, secondary) {
    const art = { crossword: '🧩', hunter: '🔎', sentence: '✍️', detective: '🕵️', categories: '🎯', connect: '🔤' };
    return `<button type="button" class="wq-mode-card ${secondary ? 'secondary' : ''}" data-mode="${mode.id}">
      <span class="wq-mode-icon" aria-hidden="true">${art[mode.id] || '✨'}</span>
      <span class="wq-mode-copy"><strong>${esc(mode.name)}</strong><small>${esc(mode.desc)}</small></span>
      <span class="wq-mode-arrow" aria-hidden="true">›</span>
    </button>`;
  }

  window.renderWQ2Home = function () {
    clearCleanup();
    const s = st();
    const done = Object.values(s.levelStars).filter((v) => (+v || 0) > 0).length;
    const currentLevel = Math.max(1, Math.min(365, s.unlockedLevel || 1));
    const ch = window.WQ2_CHAPTERS.find((c) => currentLevel >= c.range[0] && currentLevel <= c.range[1]) || window.WQ2_CHAPTERS[0];
    const progressPct = Math.round((done / 365) * 100);
    const mainModes = PRIMARY_MODE_IDS.map((id) => window.WQ2_MODES.find((m) => m.id === id)).filter(Boolean);
    const bonusModes = BONUS_MODE_IDS.map((id) => window.WQ2_MODES.find((m) => m.id === id)).filter(Boolean);
    activeChapter = ch.id;
    $('wq-header-title').textContent = 'Word Quest 2.0';

    $('wq-container').innerHTML = `
      <section class="wq-home-hero wq-home-hero-v2">
        <div class="wq-world-art" aria-hidden="true"><i class="world-sun"></i><i class="world-cloud cloud-one"></i><i class="world-cloud cloud-two"></i><i class="world-mountain mountain-one"></i><i class="world-mountain mountain-two"></i><i class="world-hill hill-one"></i><i class="world-hill hill-two"></i><i class="world-river"></i><i class="world-tree tree-one"></i><i class="world-tree tree-two"></i><i class="world-flower flower-one">✿</i><i class="world-flower flower-two">✿</i></div>
        <div class="wq-hero-copy">
          <span class="eyebrow">YOUR WORD ADVENTURE • CHAPTER ${ch.id}</span>
          <h2>One level at a time. A world of words to discover.</h2>
          <p class="muted">${esc(ch.name)} · ${done} of 365 levels completed · Level ${currentLevel} is ready.</p>
          <div class="wq-progress-line"><span style="width:${progressPct}%"></span></div>
          <div class="wq-progress-meta"><span>${progressPct}% journey completed</span><strong>${done}/365</strong></div>
          <div class="wq-hero-actions">
            <button id="wq-continue" class="btn-gold">▶ Continue Adventure · Lv. ${currentLevel}</button>
            <button id="wq-map-btn" class="btn-ghost">🗺 Browse Levels</button>
          </div>
        </div>
        <div class="wq-hero-art" aria-hidden="true">
          <div class="wq-art-orbit"></div><div class="wq-art-tile tile-a">W</div><div class="wq-art-tile tile-b">?</div><div class="wq-art-tile tile-c">A</div>
          <span>THINK · PLAY · GROW</span>
        </div>
      </section>

      <div class="wq-quick-tools">
        <button id="wq-daily-btn" class="btn-ghost">🎯 Daily Challenge</button>
        <button id="wq-nb-btn" class="btn-ghost">📖 Word Notebook</button>
        <button id="wq-badges-btn" class="btn-ghost">🏆 Achievements</button>
        <button id="wq-photo-btn" class="btn-ghost">📸 Photo Detective</button>
      </div>

      <section class="wq-play-section">
        <div class="wq-section-heading"><div><span class="eyebrow">START PLAYING</span><h3>Choose your puzzle</h3><p>Three easy-to-understand games to get you started.</p></div><span class="wq-count-pill">3 MAIN GAMES</span></div>
        <div class="wq-primary-modes">${mainModes.map((m) => modeCardMarkup(m, false)).join('')}</div>
      </section>

      <section class="wq-more-section">
        <button type="button" id="wq-more-toggle" class="wq-more-toggle" aria-expanded="false"><span><strong>More ways to play</strong><small>Extra challenges when you feel ready</small></span><span id="wq-more-chevron">＋</span></button>
        <div id="wq-more-panel" class="wq-more-panel" hidden>
          <div class="wq-secondary-modes">${bonusModes.map((m) => modeCardMarkup(m, true)).join('')}</div>
          <p class="wq-freeplay-note">Free Play: choose any unlocked level from Browse Levels, then switch to any puzzle mode before or during play. Completed levels can be replayed anytime.</p>
        </div>
      </section>
      <div class="wq-bottom-links"><button id="wq-all-maps" class="btn-ghost">Open 8-Chapter Adventure Map →</button></div>
    `;

    $('wq-continue').onclick = () => openLevel(window.WQ2_LEVELS[currentLevel - 1], recommendedModeForLevel(currentLevel));
    $('wq-map-btn').onclick = renderChapterMap;
    $('wq-all-maps').onclick = renderChapterMap;
    $('wq-daily-btn').onclick = () => window.openDailyChallengeModal && window.openDailyChallengeModal();
    $('wq-nb-btn').onclick = openNotebookModal;
    $('wq-badges-btn').onclick = () => $('btn-achievements').click();
    $('wq-photo-btn').onclick = () => window.openPhotoDetectiveModal && window.openPhotoDetectiveModal();
    $('wq-more-toggle').onclick = () => {
      const panel = $('wq-more-panel');
      const expanded = $('wq-more-toggle').getAttribute('aria-expanded') === 'true';
      $('wq-more-toggle').setAttribute('aria-expanded', String(!expanded));
      panel.hidden = expanded;
      $('wq-more-chevron').textContent = expanded ? '＋' : '−';
    };
    $('wq-container').querySelectorAll('.wq-mode-card').forEach((btn) => {
      btn.onclick = () => {
        activeMode = btn.dataset.mode;
        openLevel(window.WQ2_LEVELS[currentLevel - 1], activeMode);
      };
    });
  };

  function renderMapInto(target) {
    const s = st();
    target.innerHTML = `
      <div class="map-path">
        ${window.WQ2_CHAPTERS.map((ch) => {
          const lvls = window.WQ2_LEVELS.filter((l) => l.chapter === ch.id);
          const cleared = lvls.filter((l) => (s.levelStars[l.level] || 0) > 0).length;
          return `
            <button class="chapter-node" data-ch="${ch.id}" style="--ch-color:${ch.color}">
              <div class="ch-num">Chapter ${ch.id} • Lv. ${ch.range[0]}–${ch.range[1]}</div>
              <strong>${esc(ch.name)}</strong>
              <div class="muted">${esc(ch.desc)}</div>
              <div class="ch-meta">${cleared}/${lvls.length} cleared • Bonus +${ch.bonusCoins} coins</div>
            </button>
          `;
        }).join('')}
      </div>
    `;
    target.querySelectorAll('.chapter-node').forEach((btn) => {
      btn.onclick = () => renderChapterLevels(+btn.dataset.ch);
    });
  }

  function renderChapterMap() {
    clearCleanup();
    $('wq-header-title').textContent = 'Adventure Map • 8 Chapters';
    $('wq-container').innerHTML = `
      <div class="arena-top">
        <button id="map-back" class="btn-ghost">← Word Quest Home</button>
        <strong>Select a Destination</strong>
      </div>
      <div id="map-body"></div>
    `;
    $('map-back').onclick = window.renderWQ2Home;
    renderMapInto($('map-body'));
  }

  function renderChapterLevels(chId) {
    clearCleanup();
    activeChapter = chId;
    const s = st();
    const ch = window.WQ2_CHAPTERS[chId - 1];
    const lvls = window.WQ2_LEVELS.filter((l) => l.chapter === chId);
    const cleared = lvls.filter((l) => (s.levelStars[l.level] || 0) > 0).length;
    const canClaimBonus = cleared === lvls.length && !s.chapterBonusesClaimed[chId];

    $('wq-header-title').textContent = `${ch.name} (${cleared}/${lvls.length})`;
    $('wq-container').innerHTML = `
      <div class="arena-top">
        <button id="lvl-back-map" class="btn-ghost">← Chapter Map</button>
        ${canClaimBonus ? `<button id="claim-ch-bonus" class="btn-gold">Claim +${ch.bonusCoins} Coins</button>` : `<span class="chip chip-muted">${s.chapterBonusesClaimed[chId] ? 'Bonus Claimed' : `Boss Lv. ${ch.range[1]}`}</span>`}
      </div>
      <div class="levels-grid">
        ${lvls.map((l) => {
          const stars = s.levelStars[l.level] || 0;
          const unlocked = l.level <= s.unlockedLevel;
          const isCurrent = l.level === s.unlockedLevel;
          return `
            <button class="lvl-node ${stars ? 'done' : ''} ${isCurrent ? 'current' : ''} ${unlocked ? '' : 'locked'}" data-lvl="${l.level}" ${unlocked ? '' : 'disabled'}>
              <span>${l.isBoss ? '👑 ' : ''}${l.level}</span>
              <span class="lvl-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
    $('lvl-back-map').onclick = renderChapterMap;
    if ($('claim-ch-bonus')) {
      $('claim-ch-bonus').onclick = () => {
        s.chapterBonusesClaimed[chId] = true;
        s.coins += ch.bonusCoins;
        s.xp += 120;
        window.playSfx('win');
        window.launchConfetti();
        window.refreshDashboard();
        renderChapterLevels(chId);
      };
    }
    $('wq-container').querySelectorAll('.lvl-node:not(.locked)').forEach((btn) => {
      btn.onclick = () => { const level = +btn.dataset.lvl; openLevel(window.WQ2_LEVELS[level - 1], recommendedModeForLevel(level)); };
    });
  }

  function openLevel(levelObj, modeId) {
    clearCleanup();
    activeMode = modeId || levelObj.mode || 'crossword';
    const s = st();
    s.modesPlayed[activeMode] = true;
    s.modeCounts[activeMode] = (s.modeCounts[activeMode] || 0) + 1;
    window.saveAppState();

    const modeMeta = window.WQ2_MODES.find((m) => m.id === activeMode) || window.WQ2_MODES[0];
    $('wq-header-title').textContent = `Lv. ${levelObj.level} • ${modeMeta.name}`;

    $('wq-container').innerHTML = `
      <div class="arena wq-arena-${activeMode}">
        <div class="arena-scenery" aria-hidden="true"><i class="scene-sun"></i><i class="scene-cloud scene-cloud-a"></i><i class="scene-cloud scene-cloud-b"></i><i class="scene-mountain scene-mountain-a"></i><i class="scene-mountain scene-mountain-b"></i><i class="scene-hill scene-hill-a"></i><i class="scene-hill scene-hill-b"></i><i class="scene-tree scene-tree-a"></i><i class="scene-tree scene-tree-b"></i></div>
        <div class="arena-top">
          <button id="arena-back" class="btn-ghost">← Levels</button>
          <div class="mode-switcher" aria-label="Free Play: switch puzzle mode" title="Free Play: switch puzzle mode">
            ${window.WQ2_MODES.map((m) => `<button class="mode-pill ${m.id === activeMode ? 'active' : ''}" data-m="${m.id}">${m.code}</button>`).join('')}
          </div>
        </div>
        <div class="wq-mode-hint">Adventure mode recommends a puzzle for this level. Want something different? Switch modes here anytime.</div>
        <div id="arena-stage"></div>
      </div>
    `;
    $('arena-back').onclick = () => renderChapterLevels(levelObj.chapter);
    $('wq-container').querySelectorAll('.mode-pill').forEach((b) => {
      b.onclick = () => openLevel(levelObj, b.dataset.m);
    });

    const stage = $('arena-stage');
    let levelCompleted = false;
    const finishLevel = (lvl, stars, correctCount) => {
      if (levelCompleted) return;
      levelCompleted = true;
      stage.querySelectorAll('button, input').forEach((el) => { el.disabled = true; });
      const rew = rewardLevel(lvl, stars, correctCount);
      openVictoryModal(lvl, stars, correctCount, rew);
    };
    if (activeMode === 'crossword') runCrosswordQuest(stage, levelObj, finishLevel);
    else if (activeMode === 'hunter') runWordHunter(stage, levelObj, finishLevel);
    else if (activeMode === 'connect') runWordConnect(stage, levelObj, finishLevel);
    else if (activeMode === 'detective') runWordDetective(stage, levelObj, finishLevel);
    else if (activeMode === 'sentence') runSentenceMaster(stage, levelObj, finishLevel);
    else if (activeMode === 'escape') runMysteryEscape(stage, levelObj, finishLevel);
    else runWordCategories(stage, levelObj, finishLevel);
  }

  function runCrosswordQuest(stage, lvl, finishLevel) {
    // Wordscapes-inspired letter-wheel puzzle. Uses the existing level vocabulary
    // and progress/reward pipeline; no saved progress keys are changed.
    const entries = (lvl.words || []).slice(0, 2).filter((x) => x && x.word);
    if (!entries.length) {
      stage.innerHTML = '<div class="feedback-banner feedback-warn">This level has no crossword words yet.</div>';
      return;
    }
    const targets = entries.map((x) => ({ word: String(x.word).toUpperCase().replace(/[^A-Z]/g, ''), meaning: x.meaning || x.riddle || 'Use the clue to find the word.' })).filter((x) => x.word);
    const found = new Set();
    const revealed = new Set();
    const maxCounts = {};
    targets.forEach(({ word }) => {
      const counts = {};
      [...word].forEach((ch) => counts[ch] = (counts[ch] || 0) + 1);
      Object.keys(counts).forEach((ch) => maxCounts[ch] = Math.max(maxCounts[ch] || 0, counts[ch]));
    });
    let letters = Object.entries(maxCounts).flatMap(([ch, n]) => Array(n).fill(ch));
    let picked = [];
    let dragging = false;
    let suppressClickUntil = 0;
    const solvedCount = () => found.size;

    stage.innerHTML = `
      <section class="ws2-game">
        <div class="ws2-landscape">
          <div class="ws2-sun"></div><div class="ws2-cloud ws2-cloud-a"></div><div class="ws2-cloud ws2-cloud-b"></div>
          <div class="ws2-hill ws2-hill-back"></div><div class="ws2-hill ws2-hill-front"></div>
          <div class="ws2-landscape-copy"><span>WORD ADVENTURE • CHAPTER ${lvl.chapter || 1}</span><strong>Find the hidden words</strong><small>Connect letters to complete the crossword</small></div>
        </div>
        <div class="ws2-progress"><span>LEVEL ${lvl.level}</span><span id="ws2-progress-text">${solvedCount()}/${targets.length} WORDS FOUND</span></div>
        <div class="ws2-board" id="ws2-board"></div>
        <div class="ws2-clues" id="ws2-clues"></div>
        <div class="ws2-answer-wrap"><div class="ws2-answer-label">YOUR WORD</div><div class="ws2-answer" id="ws2-answer"><span class="ws2-placeholder">Tap or swipe letters below</span></div></div>
        <div class="ws2-wheel-area"><div class="ws2-wheel" id="ws2-wheel" aria-label="Letter wheel"></div></div>
        <div class="ws2-tools">
          <button type="button" class="btn-ghost" id="ws2-clear">⌫ Clear</button>
          <button type="button" class="btn-ghost" id="ws2-shuffle">⤨ Shuffle</button>
          <button type="button" class="btn-gold" id="ws2-submit">Check word</button>
          <button type="button" class="btn-ghost" id="ws2-hint">💡 Hint</button>
        </div>
        <div id="ws2-message" aria-live="polite"></div>
      </section>`;

    const board = $('ws2-board');
    const clues = $('ws2-clues');
    const answer = $('ws2-answer');
    const wheel = $('ws2-wheel');
    const message = $('ws2-message');

    targets.forEach((entry, index) => {
      const row = document.createElement('div');
      row.className = 'ws2-word-row';
      row.dataset.wordIndex = index;
      row.innerHTML = `<span class="ws2-word-number">${index + 1}</span><div class="ws2-cells"></div>`;
      const cells = row.querySelector('.ws2-cells');
      [...entry.word].forEach((ch, pos) => {
        const cell = document.createElement('span');
        cell.className = 'ws2-cell';
        cell.dataset.pos = pos;
        cell.textContent = revealed.has(`${index}:${pos}`) ? ch : '';
        cells.appendChild(cell);
      });
      board.appendChild(row);
      const clue = document.createElement('div');
      clue.className = 'ws2-clue';
      clue.innerHTML = `<span class="ws2-clue-number">${index + 1}</span><span>${esc(entry.meaning)}</span><span class="ws2-clue-length">${entry.word.length}</span>`;
      clues.appendChild(clue);
    });

    function renderAnswer() {
      answer.innerHTML = '';
      if (!picked.length) {
        answer.innerHTML = '<span class="ws2-placeholder">Tap or swipe letters below</span>';
        return;
      }
      picked.forEach((idx) => {
        const chip = document.createElement('span');
        chip.className = 'ws2-answer-letter';
        chip.textContent = letters[idx];
        answer.appendChild(chip);
      });
    }
    function renderWheel() {
      wheel.innerHTML = '';
      const count = letters.length;
      const radius = count > 8 ? 105 : 94;
      letters.forEach((ch, i) => {
        const angle = (Math.PI * 2 * i / count) - Math.PI / 2;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ws2-wheel-letter';
        b.textContent = ch;
        b.dataset.index = i;
        b.style.left = `calc(50% + ${Math.cos(angle) * radius}px)`;
        b.style.top = `calc(50% + ${Math.sin(angle) * radius}px)`;
        b.setAttribute('aria-label', `Letter ${ch}`);
        wheel.appendChild(b);
      });
      updateWheelSelection();
    }
    function updateWheelSelection() {
      wheel.querySelectorAll('.ws2-wheel-letter').forEach((b) => {
        const used = picked.includes(+b.dataset.index);
        b.classList.toggle('selected', used);
        b.disabled = used;
      });
      renderAnswer();
    }
    function clearPicked() { picked = []; updateWheelSelection(); }
    function addLetter(button) {
      const idx = +button.dataset.index;
      if (!picked.includes(idx)) { picked.push(idx); updateWheelSelection(); }
    }
    function completeWord(word) {
      const index = targets.findIndex((x, i) => x.word === word && !found.has(i));
      if (index < 0) return false;
      found.add(index);
      const row = board.querySelector(`[data-word-index="${index}"]`);
      row.classList.add('solved');
      row.querySelectorAll('.ws2-cell').forEach((cell, pos) => { cell.textContent = word[pos]; cell.classList.add('filled'); });
      const clue = clues.children[index];
      clue.classList.add('solved');
      $('ws2-progress-text').textContent = `${solvedCount()}/${targets.length} WORDS FOUND`;
      window.playSfx('ok');
      clearPicked();
      message.innerHTML = `<div class="feedback-banner feedback-ok">${esc(word)} — correct! ${targets.length - solvedCount()} word${targets.length - solvedCount() === 1 ? '' : 's'} remaining.</div>`;
      if (solvedCount() === targets.length) {
        window.recordVocabOutcome(targets[0].word, true);
        setTimeout(() => finishLevel(lvl, 3, targets.length), 260);
      }
      return true;
    }
    function submitWord() {
      if (!picked.length) return;
      const word = picked.map((idx) => letters[idx]).join('');
      if (completeWord(word)) return;
      const already = targets.some((x, i) => x.word === word && found.has(i));
      window.playSfx('bad');
      message.innerHTML = `<div class="feedback-banner feedback-warn">${already ? 'You already found that word.' : 'Not quite. Check the meaning and try again.'}</div>`;
      clearPicked();
    }

    wheel.addEventListener('click', (e) => {
      const b = e.target.closest('.ws2-wheel-letter');
      if (!b || Date.now() < suppressClickUntil) return;
      const idx = +b.dataset.index;
      if (!picked.includes(idx)) { picked.push(idx); updateWheelSelection(); }
    });
    wheel.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.ws2-wheel-letter');
      if (!b) return;
      dragging = true;
      wheel.setPointerCapture && wheel.setPointerCapture(e.pointerId);
      const idx = +b.dataset.index;
      if (!picked.includes(idx)) { picked.push(idx); updateWheelSelection(); }
    });
    wheel.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const b = el && el.closest ? el.closest('.ws2-wheel-letter') : null;
      if (b && wheel.contains(b)) {
        const idx = +b.dataset.index;
        if (!picked.includes(idx)) { picked.push(idx); updateWheelSelection(); }
      }
    });
    const stopDrag = () => {
      if (!dragging) return;
      dragging = false;
      if (picked.length > 1) { suppressClickUntil = Date.now() + 350; submitWord(); }
    };
    wheel.addEventListener('pointerup', stopDrag);
    wheel.addEventListener('pointercancel', stopDrag);
    $('ws2-clear').onclick = clearPicked;
    $('ws2-submit').onclick = submitWord;
    $('ws2-shuffle').onclick = () => {
      letters = letters.slice().sort(() => Math.random() - 0.5);
      clearPicked(); renderWheel(); window.playSfx('click');
    };
    $('ws2-hint').onclick = () => {
      const index = targets.findIndex((x, i) => !found.has(i));
      if (index < 0) return;
      const word = targets[index].word;
      const pos = [...word].findIndex((ch, i) => !revealed.has(`${index}:${i}`));
      if (pos < 0) return;
      revealed.add(`${index}:${pos}`);
      const row = board.querySelector(`[data-word-index="${index}"]`);
      row.querySelectorAll('.ws2-cell')[pos].textContent = word[pos];
      row.querySelectorAll('.ws2-cell')[pos].classList.add('hinted');
      message.innerHTML = `<div class="feedback-banner feedback-warn">Hint revealed: letter ${pos + 1} of word ${index + 1}.</div>`;
      if ([...word].every((ch, i) => revealed.has(`${index}:${i}`))) completeWord(word);
    };
    renderWheel();
  }

  function runWordHunter(stage, lvl, finishLevel) {
    const rawTargets = [lvl.words[0].word, lvl.words[1].word];
    const targets = Array.from(new Set(rawTargets));
    const size = Math.max(10, Math.min(14, Math.max(...targets.map((w) => w.length)) + 2));
    const board = Array.from({ length: size }, () => Array.from({ length: size }, () => String.fromCharCode(65 + Math.floor(Math.random() * 26))));
    for (let i = 0; i < targets[0].length; i++) board[1][i + 1] = targets[0][i];
    if (targets[1]) {
      for (let i = 0; i < targets[1].length; i++) board[i + 1][0] = targets[1][i];
    }
    const found = new Set();

    stage.innerHTML = `
      <h3>Word Hunter</h3>
      <p>Find: <strong>${targets.map((w) => `<span data-t="${w}">${w}</span>`).join(' • ')}</strong></p>
      <div id="wh-grid" class="ws-grid" style="grid-template-columns:repeat(${size},minmax(0,1fr));max-width:440px"></div>
      <div class="action-row"><button id="wh-hint" class="btn-ghost">Hint</button></div>
      <div id="wh-msg"></div>
    `;
    const grid = $('wh-grid');
    let dragging = false, sel = [];
    const clearSel = () => { grid.querySelectorAll('.ws-cell.sel').forEach((e) => e.classList.remove('sel')); sel = []; };
    const commit = () => {
      const word = sel.map((e) => e.textContent).join('');
      const rev = word.split('').reverse().join('');
      const match = targets.find((t) => (t === word || t === rev) && !found.has(t));
      if (match) {
        found.add(match);
        sel.forEach((e) => e.classList.add('found'));
        const sp = stage.querySelector(`[data-t="${match}"]`);
        if (sp) sp.style.textDecoration = 'line-through';
        window.playSfx('ok');
        const remCount = targets.length - found.size;
        if (remCount > 0) {
          $('wh-msg').innerHTML = `<div class="feedback-banner feedback-ok">Found ${esc(match)}! ${remCount} word${remCount === 1 ? '' : 's'} left.</div>`;
        } else {
          window.recordVocabOutcome(lvl.words[0].word, true);
          $('wh-msg').innerHTML = `<div class="feedback-banner feedback-ok">All words found! Clearing level…</div>`;
          clearSel();
          setTimeout(() => finishLevel(lvl, 3, targets.length), 120);
          return;
        }
      }
      clearSel();
    };
    board.forEach((row) => row.forEach((ch) => {
      const cell = document.createElement('div');
      cell.className = 'ws-cell'; cell.textContent = ch;
      cell.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        dragging = true;
        clearSel();
        cell.classList.add('sel');
        sel.push(cell);
        try { grid.setPointerCapture(e.pointerId); } catch (_) {}
      });
      cell.addEventListener('pointerenter', () => { if (dragging && !sel.includes(cell)) { cell.classList.add('sel'); sel.push(cell); } });
      grid.appendChild(cell);
    }));
    $('wh-hint').onclick = () => {
      const rem = targets.find((t) => !found.has(t));
      if (rem) $('wh-msg').innerHTML = `<div class="feedback-banner feedback-warn">Hint: Look for a word starting with ${rem[0]} (${rem.length} letters).</div>`;
    };
    const move = (e) => {
      if (!dragging) return;
      const target = document.elementFromPoint(e.clientX, e.clientY);
      const cell = target && target.closest ? target.closest('.ws-cell') : null;
      if (cell && grid.contains(cell) && !sel.includes(cell)) {
        cell.classList.add('sel');
        sel.push(cell);
      }
    };
    const up = (e) => {
      if (dragging) {
        dragging = false;
        try { grid.releasePointerCapture(e.pointerId); } catch (_) {}
        commit();
      }
    };
    grid.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    cleanupFn = () => {
      grid.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }

  function runWordConnect(stage, lvl, finishLevel) {
    const target = lvl.words[0].word;
    const tiles = target.split('').sort(() => Math.random() - 0.5);
    const validBank = new Set(window.WQ2_BANK.map((b) => b.word));
    let built = '', bonusCount = 0;
    const seenBonus = new Set();

    stage.innerHTML = `
      <h3>Word Connect</h3>
      <p>Clue: <strong>${esc(lvl.words[0].meaning)}</strong> (${target.length} letters). Link tiles to solve; find up to 3 bonus words for extra coins.</p>
      <div id="wc-slots" class="answer-slot"></div>
      <div id="wc-tiles" class="tile-tray"></div>
      <div class="action-row">
        <button id="wc-clear" class="btn-ghost">Clear</button>
        <button id="wc-shuffle" class="btn-ghost">Shuffle</button>
        <button id="wc-hint" class="btn-ghost">💡 Hint</button>
        <button id="wc-submit" class="btn-gold">Submit</button>
      </div>
      <div id="wc-msg"></div>
    `;
    const renderTiles = () => {
      const tray = $('wc-tiles');
      tray.innerHTML = '';
      tiles.forEach((ch) => {
        const b = document.createElement('button');
        b.className = 'tile-btn'; b.textContent = ch;
        b.onclick = () => { if (!b.classList.contains('used')) { b.classList.add('used'); built += ch; $('wc-slots').textContent = built; } };
        tray.appendChild(b);
      });
    };
    renderTiles();
    $('wc-clear').onclick = () => { built = ''; $('wc-slots').textContent = ''; $('wc-tiles').querySelectorAll('.tile-btn').forEach((b) => b.classList.remove('used')); };
    $('wc-shuffle').onclick = () => { tiles.sort(() => Math.random() - 0.5); $('wc-clear').click(); renderTiles(); };
    $('wc-hint').onclick = () => {
      const next = target[built.length] || target[0];
      $('wc-msg').innerHTML = `<div class="feedback-banner feedback-warn">Hint: The answer has ${target.length} letters and begins with ${esc(target[0])}. Next letter to try: ${esc(next)}.</div>`;
      window.playSfx('click');
    };
    $('wc-submit').onclick = () => {
      if (built === target) {
        window.recordVocabOutcome(target, true);
        finishLevel(lvl, 3, 1 + bonusCount);
      } else if (validBank.has(built) && built.length >= 3 && !seenBonus.has(built) && bonusCount < 3) {
        seenBonus.add(built);
        bonusCount++;
        st().coins += 10;
        window.saveAppState();
        window.refreshDashboard();
        window.playSfx('ok');
        $('wc-msg').innerHTML = `<div class="feedback-banner feedback-ok">Bonus word ${esc(built)} (+10 coins, ${bonusCount}/3). Keep going to solve the main ${target.length}-letter word!</div>`;
        $('wc-clear').click();
      } else {
        window.playSfx('bad');
        $('wc-msg').innerHTML = `<div class="feedback-banner feedback-warn">Not a match yet. Re-read the clue (${target.length} letters, starts with ${esc(target[0])}).</div>`;
        $('wc-clear').click();
      }
    };
  }

  function runWordDetective(stage, lvl, finishLevel) {
    const entry = lvl.words[0];
    const opts = [entry.word];
    for (let i = 1; opts.length < 4; i++) {
      const cand = window.WQ2_BANK[(lvl.level + i * 3) % window.WQ2_BANK.length].word;
      if (!opts.includes(cand)) opts.push(cand);
    }
    opts.sort();
    stage.innerHTML = `
      <h3>Word Detective</h3>
      <div class="explain-card"><strong>Case Clue:</strong> ${esc(entry.riddle)}</div>
      <div class="choice-grid">
        ${opts.map((o) => `<button class="choice-btn wd-opt" data-o="${o}">${o}</button>`).join('')}
      </div>
      <div class="action-row"><button type="button" id="wd-hint" class="btn-ghost">💡 Hint</button></div>
      <div id="wd-msg"></div>
    `;
    $('wd-hint').onclick = () => {
      $('wd-msg').innerHTML = `<div class="feedback-banner feedback-warn">Hint: The answer has ${entry.word.length} letters and starts with “${esc(entry.word[0].toUpperCase())}”. ${esc(entry.meaning || '')}</div>`;
      window.playSfx('click');
    };
    stage.querySelectorAll('.wd-opt').forEach((btn) => {
      btn.onclick = () => {
        const ok = btn.dataset.o === entry.word;
        window.recordVocabOutcome(entry.word, ok);
        if (ok) {
          btn.classList.add('correct');
          finishLevel(lvl, 3, 1);
        } else {
          btn.classList.add('wrong');
          window.playSfx('bad');
          $('wd-msg').innerHTML = `<div class="feedback-banner feedback-warn">Not quite — re-read the clue and try another tile.</div>`;
        }
      };
    });
  }

  function runSentenceMaster(stage, lvl, finishLevel) {
    const targetWords = lvl.sentence.words.slice();
    const pool = targetWords.slice().sort(() => Math.random() - 0.5);
    const chosen = [];

    stage.innerHTML = `
      <h3>Sentence Master</h3>
      <p class="muted">Clue: ${esc(lvl.sentence.clue)}</p>
      <div id="sm-ans" class="answer-slot"></div>
      <div id="sm-pool" class="tile-tray"></div>
      <div class="action-row">
        <button id="sm-clear" class="btn-ghost">Reset</button>
        <button id="sm-hint" class="btn-ghost">💡 Hint</button>
        <button id="sm-check" class="btn-gold">Verify Sentence</button>
      </div>
      <div id="sm-msg"></div>
    `;
    const render = () => {
      $('sm-ans').innerHTML = chosen.map((w, i) => `<button class="tile-btn picked" data-i="${i}">${esc(w)}</button>`).join('');
      $('sm-ans').querySelectorAll('button').forEach((b) => {
        b.onclick = () => { chosen.splice(+b.dataset.i, 1); render(); };
      });
      const used = new Set(chosen);
      $('sm-pool').innerHTML = pool.map((w) => `<button class="tile-btn ${used.has(w) ? 'used' : ''}" ${used.has(w) ? 'disabled' : ''}>${esc(w)}</button>`).join('');
      $('sm-pool').querySelectorAll('button:not([disabled])').forEach((b) => {
        b.onclick = () => { chosen.push(b.textContent); render(); };
      });
    };
    render();
    $('sm-clear').onclick = () => { chosen.length = 0; render(); };
    $('sm-hint').onclick = () => {
      const next = targetWords[chosen.length];
      $('sm-msg').innerHTML = next ? `<div class="feedback-banner feedback-warn">Hint: Your next word should be “${esc(next)}”. ${esc(lvl.sentence.clue || '')}</div>` : '<div class="feedback-banner feedback-warn">All words are placed. Check your sentence!</div>';
      window.playSfx('click');
    };
    $('sm-check').onclick = () => {
      const ok = chosen.join(' ') === targetWords.join(' ');
      window.recordVocabOutcome(lvl.words[0].word, ok);
      if (ok) {
        finishLevel(lvl, 3, targetWords.length);
      } else {
        window.playSfx('bad');
        $('sm-msg').innerHTML = `<div class="feedback-banner feedback-warn">Word order does not match yet. Tap a placed tile to remove it.</div>`;
      }
    };
  }

  function runMysteryEscape(stage, lvl, finishLevel) {
    const rooms = [
      {
        name: 'Locked Study Door',
        clue: `Inspect the brass lock: ${esc(lvl.words[0].meaning)} (${lvl.words[0].word.length} letters).`,
        hint: `Starts with ${lvl.words[0].word[0]} and ends with ${lvl.words[0].word[lvl.words[0].word.length - 1]}.`,
        answer: lvl.words[0].word.toUpperCase(),
        keyName: 'Brass Key'
      },
      {
        name: 'Cipher Vault',
        clue: `Decode the second seal: ${esc(lvl.words[1].meaning)} (${lvl.words[1].word.length} letters).`,
        hint: `Starts with ${lvl.words[1].word[0]} and has ${lvl.words[1].word.length} letters.`,
        answer: lvl.words[1].word.toUpperCase(),
        keyName: 'Master Seal'
      }
    ];
    let step = 0;
    const keys = [];

    const renderRoom = () => {
      const room = rooms[step];
      stage.innerHTML = `
        <h3>Mystery Escape • Room ${step + 1}/${rooms.length}</h3>
        <div class="explain-card">
          <strong>${esc(room.name)}:</strong> ${room.clue}
          <div class="muted" style="margin-top:6px">Collected Keys: ${keys.length ? esc(keys.join(', ')) : 'None yet'}</div>
        </div>
        <div class="action-row" style="justify-content:flex-start">
          <input id="me-input" type="text" placeholder="Type key word…" autocomplete="off" style="flex:1;min-width:180px;padding:10px 12px;border-radius:12px;border:1px solid #475569;background:#0b1224;color:#fff;text-transform:uppercase" />
          <button id="me-hint" class="btn-ghost" type="button">Hint</button>
          <button id="me-unlock" class="btn-gold" type="button">Unlock Door</button>
        </div>
        <div id="me-msg"></div>
      `;
      const inp = $('me-input');
      inp.focus();
      $('me-hint').onclick = () => {
        window.playSfx('click');
        $('me-msg').innerHTML = `<div class="feedback-banner feedback-warn">Clue: ${esc(room.hint)}</div>`;
      };
      const submit = () => {
        const guess = String(inp.value || '').trim().toUpperCase().replace(/[^A-Z]/g, '');
        if (!guess) return;
        if (guess === room.answer) {
          keys.push(room.keyName);
          window.playSfx('ok');
          step += 1;
          if (step >= rooms.length) {
            window.recordVocabOutcome(lvl.words[0].word, true);
            finishLevel(lvl, 3, rooms.length);
          } else {
            renderRoom();
            $('me-msg').innerHTML = `<div class="feedback-banner feedback-ok">Unlocked! Collected ${esc(room.keyName)}.</div>`;
          }
        } else {
          window.playSfx('bad');
          window.recordVocabOutcome(lvl.words[0].word, false);
          $('me-msg').innerHTML = `<div class="feedback-banner feedback-warn">Lock held firm. Check the clue or tap Hint.</div>`;
        }
      };
      $('me-unlock').onclick = submit;
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    };
    renderRoom();
  }

  function runWordCategories(stage, lvl, finishLevel) {
    const set = lvl.categorySet;
    const all = [...set.leftItems, ...set.rightItems].sort(() => Math.random() - 0.5);
    let selectedWord = null;
    const buckets = { left: [], right: [] };

    stage.innerHTML = `
      <h3>Word Categories</h3>
      <p class="muted">Tap a word tile, then tap its matching category bucket.</p>
      <div id="cat-pool" class="tile-tray"></div>
      <div class="cat-columns">
        <div id="cat-left" class="cat-bucket"><h4>${esc(set.left)}</h4><div class="items"></div></div>
        <div id="cat-right" class="cat-bucket"><h4>${esc(set.right)}</h4><div class="items"></div></div>
      </div>
      <div class="action-row"><button id="cat-hint" class="btn-ghost">💡 Hint</button><button id="cat-check" class="btn-gold">Check Groups</button></div>
      <div id="cat-msg"></div>
    `;
    const render = () => {
      const placed = new Set([...buckets.left, ...buckets.right]);
      $('cat-pool').innerHTML = all.filter((w) => !placed.has(w)).map((w) => `<button class="tile-btn ${selectedWord === w ? 'picked' : ''}">${w}</button>`).join('');
      $('cat-pool').querySelectorAll('button').forEach((b) => {
        b.onclick = () => { selectedWord = b.textContent; render(); };
      });
      const renderBucket = (side, el) => {
        const list = buckets[side];
        if (!list.length) { el.innerHTML = '<span class="muted">Tap to place</span>'; return; }
        el.innerHTML = list.map((w, i) => `<button class="tile-btn picked" style="min-height:34px;height:34px;padding:0 9px;font-size:0.82rem" data-side="${side}" data-i="${i}">${w} ✕</button>`).join(' ');
        el.querySelectorAll('button').forEach((btn) => {
          btn.onclick = (e) => {
            e.stopPropagation();
            buckets[btn.dataset.side].splice(+btn.dataset.i, 1);
            render();
          };
        });
      };
      renderBucket('left', $('cat-left').querySelector('.items'));
      renderBucket('right', $('cat-right').querySelector('.items'));
    };
    const placeIn = (side) => {
      if (!selectedWord) return;
      buckets[side].push(selectedWord);
      selectedWord = null;
      render();
    };
    $('cat-left').onclick = () => placeIn('left');
    $('cat-right').onclick = () => placeIn('right');
    render();

    $('cat-hint').onclick = () => {
      const candidates = [{side:'left', words:set.leftItems}, {side:'right', words:set.rightItems}];
      const pick = candidates.flatMap(x => x.words.filter(w => !buckets[x.side].includes(w)).map(w => ({side:x.side, word:w}))) [0];
      if (pick) {
        selectedWord = null;
        if (!buckets[pick.side].includes(pick.word)) buckets[pick.side].push(pick.word);
        render();
        $('cat-msg').innerHTML = `<div class="feedback-banner feedback-warn">Hint: “${esc(pick.word)}” belongs in ${esc(pick.side === 'left' ? set.left : set.right)}.</div>`;
      } else { $('cat-msg').innerHTML = '<div class="feedback-banner feedback-warn">Both groups are filled. Check your answers!</div>'; }
      window.playSfx('click');
    };
    $('cat-check').onclick = () => {
      const leftOk = set.leftItems.every((w) => buckets.left.includes(w)) && buckets.left.length === set.leftItems.length;
      const rightOk = set.rightItems.every((w) => buckets.right.includes(w)) && buckets.right.length === set.rightItems.length;
      const ok = leftOk && rightOk;
      window.recordVocabOutcome(lvl.words[0].word, ok);
      if (ok) {
        finishLevel(lvl, 3, all.length);
      } else {
        window.playSfx('bad');
        $('cat-msg').innerHTML = `<div class="feedback-banner feedback-warn">Some words are in the wrong bucket. Resetting buckets.</div>`;
        buckets.left = []; buckets.right = []; selectedWord = null; render();
      }
    };
  }

  window.addEventListener('load', () => {
    if (window.refreshDashboard) window.refreshDashboard();
  });

  window.openPhotoDetectiveModal = function () {
    const pack = window.WQ2_PHOTO_DETECTIVE || [];
    let i = 0, score = 0;
    const renderCase = () => {
      if (!pack.length) {
        window.openModal('Photo Detective', '<p>No Photo Detective cases available right now.</p>');
        return;
      }
      const item = pack[i];
      if (!item) {
        const s = st();
        s.xp += 30 + score * 10;
        s.coins += 20 + score * 8;
        window.saveAppState();
        window.refreshDashboard();
        window.openModal('Photo Detective Complete', `<p>Solved <strong>${score}/${pack.length}</strong> curated cases.</p>`);
        return;
      }
      window.openModal(item.title, `
        <svg viewBox="0 0 260 120" style="width:100%;height:120px;border-radius:12px;display:block;margin-bottom:10px">${item.svg}</svg>
        <p>${esc(item.clue)}</p>
        <div class="choice-grid">
          ${item.options.map((o) => `<button class="choice-btn pd-opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}
        </div>
      `);
      let picked = false;
      document.querySelectorAll('.pd-opt').forEach((btn) => {
        btn.onclick = () => {
          if (picked) return;
          picked = true;
          document.querySelectorAll('.pd-opt').forEach((b) => { b.disabled = true; });
          if (btn.dataset.o === item.answer) { score += 1; window.playSfx('ok'); }
          else { window.playSfx('bad'); }
          i += 1;
          renderCase();
        };
      });
    };
    renderCase();
  };

  const prevRenderHome = window.renderWQ2Home;
  window.renderWQ2Home = function () {
    prevRenderHome();
    if ($('btn-photo-detective')) $('btn-photo-detective').onclick = window.openPhotoDetectiveModal;
  };
  document.addEventListener('click', (e) => {
    const t = e.target && e.target.closest ? e.target.closest('#btn-photo-detective') : null;
    if (t && typeof window.openPhotoDetectiveModal === 'function') {
      e.preventDefault();
      window.openPhotoDetectiveModal();
    }
  });
  if ($('btn-photo-detective')) $('btn-photo-detective').onclick = window.openPhotoDetectiveModal;

})();

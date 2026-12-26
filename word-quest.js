(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const st = () => window.APP_STATE;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));

  const MODE_META = [
    { id: 'crossword', icon: '✍️', name: 'Crossword', desc: 'Intersecting grid & clues' },
    { id: 'search', icon: '🔎', name: 'Word Search', desc: 'Touch drag H/V/diagonal' },
    { id: 'connect', icon: '⭕', name: 'Word Connect', desc: 'Link tiles for valid words' },
    { id: 'scramble', icon: '🔀', name: 'Word Scramble', desc: 'Unjumble with hints' },
    { id: 'picture', icon: '🖼️', name: 'Picture Quiz', desc: 'Emoji clue + spelling' },
    { id: 'missing', icon: '🕳️', name: 'Missing Letters', desc: 'Fill blanks from clues' }
  ];

  let currentMode = 'crossword';
  let timerId = null;
  let activeCleanup = null;

  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
    if (typeof activeCleanup === 'function') { activeCleanup(); activeCleanup = null; }
  }

  function dayOfYear(d) {
    return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 86400000);
  }

  function injectStyles() {
    if ($('wq-modes-style')) return;
    const style = document.createElement('style');
    style.id = 'wq-modes-style';
    style.textContent = `
      .wq-banner { background: linear-gradient(135deg,#2563eb,#7c3aed 55%,#06b6d4); border-radius:22px; padding:18px; color:#fff; margin-bottom:14px; border:1px solid rgba(255,255,255,0.18); }
      .wq-banner h2 { margin:0 0 6px; font-size:1.4rem; }
      .wq-actions { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:14px; }
      .wq-section-title { margin:16px 0 8px; font-size:1rem; font-weight:900; color:#e2e8f0; display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; }
      .wq-mode-strip { display:grid; grid-template-columns:repeat(auto-fill,minmax(148px,1fr)); gap:10px; margin-bottom:14px; }
      .wq-mode-btn { touch-action:manipulation; user-select:none; background:rgba(23,37,84,0.92); border:2px solid rgba(255,255,255,0.18); border-radius:16px; padding:12px; color:#fff; text-align:left; cursor:pointer; }
      .wq-mode-btn.active { border-color:#facc15; box-shadow:0 0 0 2px rgba(250,204,21,0.28); }
      .wq-tc-strip { display:grid; grid-template-columns:repeat(auto-fill,minmax(155px,1fr)); gap:10px; margin-bottom:16px; }
      .wq-tc-card { background:rgba(30,41,59,0.95); border:1px solid rgba(250,204,21,0.35); border-radius:15px; padding:12px; color:#fef3c7; text-align:left; cursor:pointer; }
      .wq-tc-card.done { border-color:#4ade80; }
      .wq-chapters { display:grid; grid-template-columns:repeat(auto-fill,minmax(205px,1fr)); gap:12px; }
      .wq-ch-card { background:rgba(23,37,84,0.92); border:1px solid var(--c,#38bdf8); border-top:4px solid var(--c,#38bdf8); border-radius:16px; padding:14px; color:#fff; text-align:left; cursor:pointer; }
      .wq-levels { display:grid; grid-template-columns:repeat(auto-fill,minmax(78px,1fr)); gap:8px; margin-top:12px; }
      .wq-lvl { border:2px solid #38bdf8; background:#172554; color:#fff; border-radius:13px; padding:10px 4px; display:flex; flex-direction:column; align-items:center; gap:3px; cursor:pointer; }
      .wq-lvl.boss { border-color:#facc15; background:#312e81; }
      .wq-lvl.done { border-color:#4ade80; }
      .wq-lvl.locked { opacity:0.35; cursor:not-allowed; }
      .wq-arena { background:rgba(15,23,42,0.95); border:1px solid rgba(255,255,255,0.18); border-radius:22px; padding:16px; }
      .wq-arena-top { display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:12px; }
      .cw-wrap { overflow-x:auto; text-align:center; margin:10px 0; }
      .cw-grid { display:inline-grid; gap:4px; }
      .cw-cell { width:38px; height:38px; border-radius:8px; border:1px solid rgba(255,255,255,0.28); background:#1e293b; color:#fff; font-weight:900; font-size:1.05rem; text-align:center; text-transform:uppercase; }
      .cw-cell.block { background:transparent; border-color:transparent; pointer-events:none; }
      .cw-cell.active-word { border-color:#facc15; background:#312e81; }
      .cw-cell.ok { background:#166534; border-color:#86efac; }
      .cw-cell.bad { background:#991b1b; border-color:#fca5a5; }
      .ws-grid { display:grid; grid-template-columns:repeat(8, minmax(34px, 1fr)); gap:4px; max-width:340px; margin:12px auto; touch-action:none; user-select:none; }
      .ws-cell { aspect-ratio:1; border-radius:9px; border:1px solid rgba(255,255,255,0.22); background:#1e293b; color:#fff; font-weight:900; font-size:0.95rem; display:grid; place-items:center; cursor:pointer; }
      .ws-cell.sel { background:#0284c7; border-color:#7dd3fc; }
      .ws-cell.found { background:#15803d; border-color:#86efac; }
      .tile-row { display:flex; flex-wrap:wrap; gap:8px; justify-content:center; margin:12px 0; }
      .letter-tile { min-width:46px; height:46px; border-radius:12px; border:2px solid #93c5fd; background:#1e3a8a; color:#fff; font-weight:900; font-size:1.1rem; cursor:pointer; touch-action:manipulation; }
      .letter-tile.used { opacity:0.35; }
      .tc-card { background:linear-gradient(180deg,rgba(30,41,59,0.96),rgba(15,23,42,0.98)); border:2px solid rgba(250,204,21,0.35); border-radius:20px; padding:16px; margin-bottom:14px; text-align:center; }
      .tc-clue { font-size:1.15rem; font-weight:900; color:#facc15; margin-bottom:8px; }
      .tc-slots { display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin:10px 0; }
      .tc-slot { min-width:38px; height:42px; border-radius:10px; border:2px dashed rgba(255,255,255,0.35); display:grid; place-items:center; font-weight:900; font-size:1.2rem; color:#fff; background:rgba(255,255,255,0.06); }
      .tc-slot.filled { border-style:solid; border-color:#38bdf8; background:#1d4ed8; }
      .tc-board { display:grid; gap:6px; max-width:420px; margin:12px auto; touch-action:manipulation; user-select:none; }
      .tc-tile { aspect-ratio:1; border-radius:12px; border:2px solid rgba(255,255,255,0.22); background:#fef3c7; color:#0f172a; font-weight:900; font-size:1.05rem; cursor:pointer; display:grid; place-items:center; box-shadow:0 3px 0 #d97706; }
      .tc-tile.picked { background:#facc15; border-color:#fff; }
      .tc-tile.cleared { opacity:0.25; background:#4ade80; box-shadow:none; }
      .vocab-card { margin-top:14px; padding:12px 14px; border-radius:14px; background:rgba(30,41,59,0.92); border-left:4px solid #38bdf8; }
      .vocab-top { display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; }
      .wq-next-bar { display:flex; gap:8px; flex-wrap:wrap; margin-top:12px; }
    `;
    document.head.appendChild(style);
  }

  function rewardLevel(levelNum, stars, score) {
    const s = st();
    const oldStars = s.levelStars[levelNum] || 0;
    const oldBest = s.bestScores[levelNum] || 0;
    const claimed = s.levelRewardsClaimed[levelNum] || { xp: 0, coins: 0 };
    s.levelStars[levelNum] = Math.max(oldStars, stars);
    s.bestScores[levelNum] = Math.max(oldBest, score);
    if (stars > 0 && levelNum === (+s.unlockedLevel || 1)) {
      s.unlockedLevel = Math.min(365, levelNum + 1);
    }
    const targetXp = s.bestScores[levelNum] * 25;
    const targetCoins = s.levelStars[levelNum] * 15;
    const gainXp = Math.max(0, targetXp - claimed.xp);
    const gainCoins = Math.max(0, targetCoins - claimed.coins);
    s.levelRewardsClaimed[levelNum] = { xp: Math.max(claimed.xp, targetXp), coins: Math.max(claimed.coins, targetCoins) };
    s.xp = (s.xp || 0) + gainXp;
    s.coins = (s.coins || 0) + gainCoins;
    window.recordActivity(gainXp, oldStars === 0 && stars > 0 ? 1 : 0);
    window.playSfx('win');
    if (stars >= 2 && window.launchConfetti) window.launchConfetti();
    window.refreshDashboard();
    return { gainXp, gainCoins };
  }

  function rewardBonusTileClear(tcId) {
    const s = st();
    if (s.bonusRewardsClaimed[tcId]) return { gainXp: 0, gainCoins: 0, already: true };
    s.bonusRewardsClaimed[tcId] = true;
    const gainXp = 60;
    const gainCoins = 35;
    s.xp = (s.xp || 0) + gainXp;
    s.coins = (s.coins || 0) + gainCoins;
    window.recordActivity(gainXp, 0);
    window.playSfx('win');
    if (window.launchConfetti) window.launchConfetti();
    window.refreshDashboard();
    return { gainXp, gainCoins, already: false };
  }

  function renderVocabBox(entry) {
    const isFav = (st().favouriteWords || []).includes(entry.word);
    return `<div class="vocab-card">
      <div class="vocab-top">
        <div><strong>${esc(entry.emoji)} ${esc(entry.word)}</strong> — ${esc(entry.meaning)}</div>
        <div style="display:flex;gap:6px">
          <button class="btn-sec wq-speak-btn" data-word="${esc(entry.word)}" style="min-height:32px;padding:4px 9px;font-size:0.8rem">🔊 Listen</button>
          <button class="btn-sec wq-fav-btn" data-word="${esc(entry.word)}" style="min-height:32px;padding:4px 9px;font-size:0.8rem">${isFav ? '★ Saved' : '☆ Save'}</button>
        </div>
      </div>
      <div style="font-size:0.86rem;color:#cbd5e1;margin-top:4px">Example: <em>${esc(entry.example)}</em></div>
      <div style="font-size:0.82rem;color:#93c5fd;margin-top:4px">Synonym: ${esc(entry.synonym)} • Antonym: ${esc(entry.opposite)}</div>
    </div>`;
  }

  function bindVocabActions(container) {
    container.querySelectorAll('.wq-speak-btn').forEach((btn) => {
      btn.onclick = () => window.speakWord(btn.dataset.word);
    });
    container.querySelectorAll('.wq-fav-btn').forEach((btn) => {
      btn.onclick = () => {
        window.toggleFavouriteWord(btn.dataset.word);
        const isFav = (st().favouriteWords || []).includes(btn.dataset.word);
        btn.textContent = isFav ? '★ Saved' : '☆ Save';
        window.refreshDashboard();
      };
    });
  }

  function openNotebookModal() {
    const s = st();
    const byWord = new Map((window.WQ_BANK || []).map((b) => [b.word, b]));
    const renderList = (arr, emptyMsg) => arr.length
      ? arr.map((w) => {
          const item = byWord.get(w);
          return `<div class="vocab-card" style="margin-top:6px"><strong>${esc(item ? item.emoji + ' ' : '')}${esc(w)}</strong>${item ? ' — ' + esc(item.meaning) : ''}</div>`;
        }).join('')
      : `<p class="muted">${emptyMsg}</p>`;
    window.openAppModal('📓 Vocabulary Notebook', `
      <strong>⭐ Favourites (${s.favouriteWords.length})</strong>
      ${renderList(s.favouriteWords, 'Tap "☆ Save" on any vocabulary card to bookmark words.')}
      <strong>⚠️ Needs Review (${s.wrongReview.length})</strong>
      ${renderList(s.wrongReview, 'No missed words right now!')}
      <strong>✅ Learned (${s.learnedWords.length})</strong>
      ${renderList(s.learnedWords.slice(-12), 'Complete puzzles to build your learned list.')}
    `);
  }

  window.renderWQChapters = function () {
    stopTimer();
    injectStyles();
    const s = st();
    const done = Object.values(s.levelStars).filter((v) => (+v || 0) > 0).length;
    const box = $('wq-container');
    const tcLevels = window.WQ_TILE_CLEAR_LEVELS || [];

    box.innerHTML = `
      <section class="wq-banner">
        <h2>365 Days • 6 Playable Puzzle Modes + Tile Clear</h2>
        <p>Completed: <strong>${done} / 365</strong> • Unlocked: Day <strong>${s.unlockedLevel || 1}</strong> • Notebook: <strong>${new Set([...s.learnedWords, ...s.favouriteWords]).size}</strong></p>
      </section>
      <div class="wq-actions">
        <button id="wq-daily-btn" class="btn-sec">📅 Daily Challenge (5 Qs)</button>
        <button id="wq-continue-btn" class="btn-sec">▶ Continue Day ${Math.min(365, s.unlockedLevel || 1)}</button>
        <button id="wq-notebook-btn" class="btn-sec">📓 Notebook</button>
      </div>
      <div class="wq-section-title"><span>🧱 Bonus Tile-Clear Puzzles (Separate Rewards)</span></div>
      <div class="wq-tc-strip">
        ${tcLevels.map((t) => {
          const cleared = !!(s.bonusRewardsClaimed && s.bonusRewardsClaimed[t.id]);
          return `<button class="wq-tc-card ${cleared ? 'done' : ''}" data-tc="${t.id}">
            <strong>Tile Level ${t.level} ${cleared ? '✓' : ''}</strong>
            <div style="font-size:0.8rem;color:#e2e8f0;margin-top:3px">${esc(t.title)}</div>
          </button>`;
        }).join('')}
      </div>
      <div class="wq-section-title"><span>🎮 Puzzle Modes</span></div>
      <div class="wq-mode-strip">
        ${MODE_META.map((m) => `<button class="wq-mode-btn ${currentMode === m.id ? 'active' : ''}" data-mode="${m.id}"><div>${m.icon} <strong>${m.name}</strong></div><small style="color:#cbd5e1">${m.desc}</small></button>`).join('')}
      </div>
      <div class="wq-section-title"><span>🗺️ 8 Chapters (365 Levels)</span></div>
      <div class="wq-chapters">
        ${window.WQ_CHAPTERS.map((ch) => {
          const levels = window.WQ_LEVELS.filter((l) => l.chapter === ch.id);
          const cleared = levels.filter((l) => (s.levelStars[l.level] || 0) > 0).length;
          const bonusClaimed = !!s.chapterBonusesClaimed[ch.id];
          return `<button class="wq-ch-card" data-ch="${ch.id}" style="--c:${ch.color}">
            <div>${ch.icon} <strong>${esc(ch.name)}</strong></div>
            <small style="color:#cbd5e1">${cleared} / ${levels.length} levels • Boss Lv.${ch.bossLevel}</small>
            <div style="font-size:0.76rem;color:#fde68a;margin-top:4px">${bonusClaimed ? 'Bonus claimed ✓' : `Bonus: +${ch.bonusCoins} coins`}</div>
          </button>`;
        }).join('')}
      </div>
    `;

    $('wq-daily-btn').onclick = () => { if (window.openDailyChallengeModal) window.openDailyChallengeModal(); };
    $('wq-continue-btn').onclick = () => openLevel(window.WQ_LEVELS[Math.min(365, s.unlockedLevel || 1) - 1], currentMode);
    $('wq-notebook-btn').onclick = openNotebookModal;

    box.querySelectorAll('.wq-tc-card').forEach((btn) => {
      btn.onclick = () => {
        const tcLevel = tcLevels.find((t) => t.id === btn.dataset.tc);
        if (!tcLevel) return;
        $('wq-header-title').textContent = 'Tile Clear • Level ' + tcLevel.level;
        box.innerHTML = `<div class="wq-arena"><div class="wq-arena-top"><button id="wq-tc-back" class="btn-sec">← Back</button><strong>🧱 ${esc(tcLevel.title)}</strong></div><div id="wq-tc-stage"></div></div>`;
        $('wq-tc-back').onclick = window.renderWQChapters;
        runTileClearLevel($('wq-tc-stage'), tcLevel);
      };
    });

    box.querySelectorAll('.wq-mode-btn').forEach((btn) => {
      btn.onclick = () => {
        currentMode = btn.dataset.mode;
        const lvlIdx = Math.max(0, Math.min(364, (s.unlockedLevel || 1) - 1));
        openLevel(window.WQ_LEVELS[lvlIdx], currentMode);
      };
    });

    box.querySelectorAll('.wq-ch-card').forEach((btn) => {
      btn.onclick = () => renderChapterLevels(+btn.dataset.ch);
    });
  };

  function renderChapterLevels(chId) {
    stopTimer();
    const s = st();
    const ch = window.WQ_CHAPTERS[chId - 1];
    const lvls = window.WQ_LEVELS.filter((l) => l.chapter === chId);
    const cleared = lvls.filter((l) => (s.levelStars[l.level] || 0) > 0).length;
    const canClaim = cleared === lvls.length && !s.chapterBonusesClaimed[ch.id];
    const box = $('wq-container');

    box.innerHTML = `
      <div class="wq-arena-top">
        <button id="wq-back-ch" class="btn-sec">← Chapters</button>
        <strong>${ch.icon} ${esc(ch.name)} (${cleared}/${lvls.length})</strong>
        ${canClaim ? `<button id="wq-claim-ch" class="btn-sec">🎁 Claim +${ch.bonusCoins} Coins</button>` : ''}
      </div>
      <div class="wq-levels">
        ${lvls.map((l) => {
          const stars = s.levelStars[l.level] || 0;
          const open = l.level <= (s.unlockedLevel || 1);
          return `<button class="wq-lvl ${l.isBoss ? 'boss' : ''} ${stars ? 'done' : ''} ${open ? '' : 'locked'}" data-lvl="${l.level}" ${open ? '' : 'disabled'}>
            <strong>${l.isBoss ? '👑 ' : ''}${l.level}</strong>
            <span style="font-size:0.66rem">${l.difficulty}</span>
            <small style="color:#facc15">${'★'.repeat(stars) || '☆☆☆'}</small>
          </button>`;
        }).join('')}
      </div>
    `;
    $('wq-back-ch').onclick = window.renderWQChapters;
    if ($('wq-claim-ch')) {
      $('wq-claim-ch').onclick = () => {
        s.chapterBonusesClaimed[ch.id] = true;
        s.coins += ch.bonusCoins;
        s.xp += 100;
        window.recordActivity(100, 0);
        window.playSfx('win');
        window.launchConfetti();
        window.refreshDashboard();
        renderChapterLevels(chId);
      };
    }
    box.querySelectorAll('.wq-lvl:not(.locked)').forEach((btn) => {
      btn.onclick = () => openLevel(window.WQ_LEVELS[+btn.dataset.lvl - 1], currentMode);
    });
  }

  function openLevel(level, mode) {
    stopTimer();
    currentMode = mode || level.primaryMode || 'crossword';
    const s = st();
    s.modesPlayed[currentMode] = true;
    s.modeCounts[currentMode] = (s.modeCounts[currentMode] || 0) + 1;
    window.saveAppState();
    $('wq-header-title').textContent = (level.isBoss ? '👑 Boss ' : 'Day ') + level.level + ' • ' + currentMode.toUpperCase();
    const box = $('wq-container');
    box.innerHTML = `
      <div class="wq-arena">
        <div class="wq-arena-top">
          <button id="wq-exit-lvl" class="btn-sec">← Levels</button>
          <div style="display:flex;gap:5px;flex-wrap:wrap">
            ${MODE_META.map((m) => `<button class="btn-sec" data-switch="${m.id}" style="min-height:36px;padding:6px 10px;${m.id === currentMode ? 'border-color:#facc15' : ''}">${m.icon}</button>`).join('')}
          </div>
        </div>
        <div id="wq-game-stage"></div>
      </div>
    `;
    $('wq-exit-lvl').onclick = () => renderChapterLevels(level.chapter);
    box.querySelectorAll('[data-switch]').forEach((b) => {
      b.onclick = () => openLevel(level, b.dataset.switch);
    });
    const stage = $('wq-game-stage');
    if (currentMode === 'crossword') runCrossword(stage, level);
    else if (currentMode === 'search') runWordSearch(stage, level);
    else if (currentMode === 'connect') runWordConnect(stage, level);
    else if (currentMode === 'scramble') runScramble(stage, level);
    else if (currentMode === 'picture') runPictureQuiz(stage, level);
    else runMissingLetters(stage, level);
  }

  function renderNextControls(stage, level) {
    const nextLvl = window.WQ_LEVELS[Math.min(364, level.level)];
    const bar = document.createElement('div');
    bar.className = 'wq-next-bar';
    bar.innerHTML = `
      <button class="btn-sec wq-retry-btn">↻ Retry</button>
      <button class="btn-sec wq-next-btn">Next Level →</button>
    `;
    stage.appendChild(bar);
    bar.querySelector('.wq-retry-btn').onclick = () => openLevel(level, currentMode);
    bar.querySelector('.wq-next-btn').onclick = () => openLevel(nextLvl, currentMode);
  }

  function runTileClearLevel(stage, tcLevel) {
    const isMulti = Array.isArray(tcLevel.targets);
    const targets = isMulti ? tcLevel.targets.slice() : [tcLevel.answer];
    const found = new Set();
    let tilesOrder = tcLevel.tiles.map((ch, idx) => ({ ch, idx }));
    let picked = [];

    stage.innerHTML = `
      <div class="tc-card">
        <div style="font-size:0.84rem;color:#93c5fd;font-weight:800">BONUS TILE-CLEAR • LEVEL ${tcLevel.level}</div>
        <div class="tc-clue">${esc(tcLevel.clue)}</div>
        <div id="tc-slots" class="tc-slots"></div>
        <div id="tc-targets" style="font-size:0.9rem;color:#cbd5e1;margin-top:6px">
          ${isMulti ? 'Targets: ' + targets.map((t) => `<span data-t="${t}">${t}</span>`).join(' • ') : `Answer length: ${tcLevel.answer.length} letters`}
        </div>
      </div>
      <div id="tc-board" class="tc-board" style="grid-template-columns:repeat(${tcLevel.cols || 6}, minmax(40px, 1fr))"></div>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
        <button id="tc-back-btn" class="btn-sec">⌫ Undo</button>
        <button id="tc-shuffle-btn" class="btn-sec">🔀 Shuffle</button>
        <button id="tc-clear-btn" class="btn-sec">Clear</button>
        <button id="tc-hint-btn" class="btn-sec">💡 Hint</button>
        <button id="tc-submit-btn" class="btn-sec">✓ Submit</button>
      </div>
      <div id="tc-msg" style="margin-top:10px;text-align:center"></div>
    `;

    const board = $('tc-board');
    const slots = $('tc-slots');
    const clearedIdx = new Set();

    const renderSlots = () => {
      const current = picked.map((p) => p.ch).join('');
      const len = isMulti ? Math.max(4, current.length) : tcLevel.answer.length;
      slots.innerHTML = Array.from({ length: len }, (_, i) => {
        const ch = current[i] || '';
        return `<div class="tc-slot ${ch ? 'filled' : ''}">${esc(ch)}</div>`;
      }).join('');
    };

    const renderBoard = () => {
      board.innerHTML = '';
      tilesOrder.forEach((item) => {
        const btn = document.createElement('button');
        btn.className = 'tc-tile';
        btn.textContent = item.ch;
        if (clearedIdx.has(item.idx)) btn.classList.add('cleared');
        if (picked.some((p) => p.idx === item.idx)) btn.classList.add('picked');
        btn.addEventListener('click', () => {
          if (clearedIdx.has(item.idx)) return;
          const pos = picked.findIndex((p) => p.idx === item.idx);
          if (pos >= 0) picked.splice(pos, 1);
          else picked.push({ idx: item.idx, ch: item.ch });
          renderBoard();
          renderSlots();
        });
        board.appendChild(btn);
      });
    };

    const resetPick = () => { picked = []; renderBoard(); renderSlots(); };
    renderBoard();
    renderSlots();

    $('tc-back-btn').onclick = () => { picked.pop(); renderBoard(); renderSlots(); };
    $('tc-shuffle-btn').onclick = () => {
      picked = [];
      tilesOrder = tilesOrder.slice().sort(() => Math.random() - 0.5);
      renderBoard();
      renderSlots();
    };
    $('tc-clear-btn').onclick = resetPick;
    $('tc-hint-btn').onclick = () => { $('tc-msg').innerHTML = `<p style="color:#facc15">💡 ${esc(tcLevel.hint)}</p>`; };
    $('tc-submit-btn').onclick = () => {
      const word = picked.map((p) => p.ch).join('');
      const match = targets.find((t) => t === word && !found.has(t));
      if (match) {
        found.add(match);
        picked.forEach((p) => clearedIdx.add(p.idx));
        picked = [];
        renderBoard();
        renderSlots();
        window.playSfx('ok');
        const span = stage.querySelector(`[data-t="${match}"]`);
        if (span) span.style.textDecoration = 'line-through';
        if (found.size === targets.length) {
          const rew = rewardBonusTileClear(tcLevel.id);
          $('tc-msg').innerHTML = rew.already
            ? `<p style="color:#4ade80">🎉 Board cleared! (Bonus already claimed earlier)</p>`
            : `<p style="color:#4ade80">🎉 Board cleared! +${rew.gainXp} XP, +${rew.gainCoins} coins</p>`;
        } else {
          $('tc-msg').innerHTML = `<p style="color:#4ade80">✓ Found ${esc(match)} (${found.size}/${targets.length})</p>`;
        }
      } else {
        window.playSfx('bad');
        $('tc-msg').innerHTML = `<p style="color:#fbbf24">Not a target word yet — try again.</p>`;
        resetPick();
      }
    };
  }

  function runCrossword(stage, level) {
    const w1 = level.words[0].word.slice(0, 6);
    const w2 = level.words[1].word.slice(0, 6);
    let rInt = 0, cInt = 0, found = false;
    for (let i = 0; i < w1.length && !found; i++) {
      const j = w2.indexOf(w1[i]);
      if (j >= 0) { cInt = i; rInt = j; found = true; }
    }
    const rows = Math.max(w2.length, rInt + 1);
    const cols = Math.max(w1.length, cInt + 1);
    const expected = Array.from({ length: rows }, () => Array(cols).fill(null));
    for (let c = 0; c < w1.length; c++) expected[rInt][c] = w1[c];
    for (let r = 0; r < w2.length; r++) expected[r][cInt] = w2[r];

    stage.innerHTML = `
      <h3>✍️ Crossword</h3>
      <p><strong>1 Across:</strong> ${esc(level.words[0].meaning)} (${w1.length})<br/><strong>2 Down:</strong> ${esc(level.words[1].meaning)} (${w2.length})</p>
      <div class="cw-wrap"><div id="cw-grid" class="cw-grid" style="grid-template-columns:repeat(${cols},38px)"></div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button id="cw-hint" class="btn-sec">💡 Reveal Letter</button>
        <button id="cw-check" class="btn-sec">✓ Check Answers</button>
      </div>
      <div id="cw-msg"></div>
      ${renderVocabBox(level.words[0])}
    `;
    bindVocabActions(stage);
    const grid = $('cw-grid');
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const inp = document.createElement('input');
        inp.maxLength = 1;
        inp.dataset.r = r; inp.dataset.c = c;
        const ch = expected[r][c];
        inp.className = 'cw-cell ' + (ch ? 'active-word' : 'block');
        if (!ch) inp.disabled = true;
        inp.addEventListener('input', () => { inp.value = inp.value.toUpperCase().replace(/[^A-Z]/g, ''); inp.classList.remove('ok', 'bad'); if (inp.value) { const cells = Array.from(grid.querySelectorAll('.cw-cell:not(.block)')); const i = cells.indexOf(inp); if (i >= 0 && i + 1 < cells.length) cells[i + 1].focus(); } });
        grid.appendChild(inp);
      }
    }
    $('cw-hint').onclick = () => {
      const empties = Array.from(grid.querySelectorAll('.cw-cell:not(.block)')).filter((el) => !el.value);
      if (empties.length) empties[0].value = expected[+empties[0].dataset.r][+empties[0].dataset.c];
    };
    $('cw-check').onclick = () => {
      let ok = true;
      grid.querySelectorAll('.cw-cell:not(.block)').forEach((cell) => {
        const exp = expected[+cell.dataset.r][+cell.dataset.c];
        cell.classList.remove('ok', 'bad');
        if (cell.value.toUpperCase() === exp) cell.classList.add('ok');
        else { cell.classList.add('bad'); ok = false; }
      });
      window.recordVocabOutcome(level.words[0], ok);
      if (ok) {
        const rew = rewardLevel(level.level, 3, 3);
        $('cw-msg').innerHTML = `<p style="color:#4ade80">🎉 Crossword solved! +${rew.gainXp} XP, +${rew.gainCoins} coins</p>`;
        renderNextControls(stage, level);
      } else {
        window.playSfx('bad');
        $('cw-msg').innerHTML = `<p style="color:#fbbf24">Red cells need fixing.</p>`;
      }
    };
  }

  function runWordSearch(stage, level) {
    const targets = [level.words[0].word.slice(0, 5), level.words[1].word.slice(0, 5), level.words[2].word.slice(0, 4)];
    const size = 8;
    const board = Array.from({ length: size }, () => Array.from({ length: size }, () => String.fromCharCode(65 + Math.floor(Math.random() * 26))));
    for (let i = 0; i < targets[0].length; i++) board[0][i] = targets[0][i];
    for (let i = 0; i < targets[1].length; i++) board[i + 1][7] = targets[1][i];
    for (let i = 0; i < targets[2].length; i++) board[i + 2][i + 1] = targets[2][i];
    const found = new Set();
    let sec = 75;

    stage.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center"><h3>🔎 Word Search</h3><span id="ws-timer">⏱ 75s</span></div>
      <p>Find: <strong>${targets.map((w) => `<span data-w="${w}">${w}</span>`).join(' • ')}</strong></p>
      <div id="ws-grid" class="ws-grid"></div>
      <div style="display:flex;gap:8px;justify-content:center;margin-top:6px"><button id="ws-hint" class="btn-sec">💡 Hint</button></div>
      <div id="ws-msg"></div>
      ${renderVocabBox(level.words[1])}
    `;
    bindVocabActions(stage);
    timerId = setInterval(() => {
      sec = Math.max(0, sec - 1);
      if ($('ws-timer')) $('ws-timer').textContent = '⏱ ' + sec + 's';
      if (sec === 0) stopTimer();
    }, 1000);

    const grid = $('ws-grid');
    let dragging = false, selected = [];
    const clearSel = () => { grid.querySelectorAll('.ws-cell.sel').forEach((el) => el.classList.remove('sel')); selected = []; };
    const commitSel = () => {
      const word = selected.map((el) => el.textContent).join('');
      const rev = word.split('').reverse().join('');
      const match = targets.find((t) => t === word || t === rev);
      if (match && !found.has(match)) {
        found.add(match);
        selected.forEach((el) => el.classList.add('found'));
        const span = stage.querySelector(`[data-w="${match}"]`);
        if (span) span.style.textDecoration = 'line-through';
        window.playSfx('ok');
        if (found.size === targets.length) {
          stopTimer();
          window.recordVocabOutcome(level.words[1], true);
          const rew = rewardLevel(level.level, sec >= 25 ? 3 : 2, 3);
          $('ws-msg').innerHTML = `<p style="color:#4ade80">🎉 All words found! +${rew.gainXp} XP, +${rew.gainCoins} coins</p>`;
          renderNextControls(stage, level);
        }
      }
      clearSel();
    };
    board.forEach((row, r) => row.forEach((ch, c) => {
      const cell = document.createElement('div');
      cell.className = 'ws-cell'; cell.textContent = ch; cell.dataset.r = r; cell.dataset.c = c;
      cell.addEventListener('pointerdown', (e) => { e.preventDefault(); dragging = true; clearSel(); cell.classList.add('sel'); selected.push(cell); });
      cell.addEventListener('pointerenter', () => { if (dragging && !selected.includes(cell)) { cell.classList.add('sel'); selected.push(cell); } });
      grid.appendChild(cell);
    }));
    if ($('ws-hint')) {
      $('ws-hint').onclick = () => {
        const rem = targets.find((t) => !found.has(t));
        if (rem && $('ws-msg')) $('ws-msg').innerHTML = `<p style="color:#facc15">💡 Look for a word starting with <strong>${esc(rem[0])}</strong> (${rem.length} letters).</p>`;
      };
    }
    const onPointerUp = () => { if (dragging) { dragging = false; commitSel(); } };
    window.addEventListener('pointerup', onPointerUp);
    activeCleanup = () => window.removeEventListener('pointerup', onPointerUp);
  }

  function runWordConnect(stage, level) {
    const baseWord = level.words[0].word;
    const letters = baseWord.split('').sort(() => Math.random() - 0.5);
    const validSet = new Set(window.WQ_BANK.map((b) => b.word));
    validSet.add(baseWord);
    let built = '';
    stage.innerHTML = `
      <h3>⭕ Word Connect</h3>
      <p>Tap tiles to form <strong>${esc(baseWord)}</strong> or another valid bank word.</p>
      <div style="font-size:1.5rem;font-weight:900;letter-spacing:4px;min-height:36px;text-align:center" id="wc-word"></div>
      <div class="tile-row" id="wc-tiles"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
        <button id="wc-clear" class="btn-sec">Clear</button>
        <button id="wc-submit" class="btn-sec">Submit Word</button>
      </div>
      <div id="wc-found" style="margin-top:10px;text-align:center"></div>
      ${renderVocabBox(level.words[0])}
    `;
    bindVocabActions(stage);
    const tilesEl = $('wc-tiles');
    letters.forEach((ch) => {
      const btn = document.createElement('button');
      btn.className = 'letter-tile'; btn.textContent = ch;
      btn.onclick = () => { if (!btn.classList.contains('used')) { btn.classList.add('used'); built += ch; $('wc-word').textContent = built; } };
      tilesEl.appendChild(btn);
    });
    $('wc-clear').onclick = () => { built = ''; $('wc-word').textContent = ''; tilesEl.querySelectorAll('.letter-tile').forEach((b) => b.classList.remove('used')); };
    $('wc-submit').onclick = () => {
      if (validSet.has(built)) {
        window.recordVocabOutcome(level.words[0], true);
        const rew = rewardLevel(level.level, 3, 3);
        $('wc-found').innerHTML = `<span style="color:#4ade80">🎉 Valid word ${esc(built)}! +${rew.gainXp} XP, +${rew.gainCoins} coins</span>`;
        renderNextControls(stage, level);
      } else {
        window.playSfx('bad');
        window.recordVocabOutcome(level.words[0], false);
        $('wc-found').innerHTML = `<span style="color:#fbbf24">Not in word bank — try ${esc(baseWord)}.</span>`;
      }
      $('wc-clear').click();
    };
  }

  function runScramble(stage, level) {
    const entry = level.words[2];
    const target = entry.word;
    const scrambled = target.split('').sort(() => Math.random() - 0.5).join('');
    let lives = 3;
    stage.innerHTML = `
      <h3>🔀 Word Scramble</h3>
      <p>Clue: ${esc(entry.meaning)} • Lives: <strong id="sc-lives">${lives}</strong></p>
      <div style="font-size:2rem;font-weight:900;letter-spacing:8px;margin:12px 0;text-align:center">${esc(scrambled)}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
        <input id="sc-input" type="text" placeholder="Type word" style="padding:10px 12px;border-radius:12px;border:1px solid #64748b;background:#0f172a;color:#fff;font-size:1rem;text-transform:uppercase" />
        <button id="sc-hint" class="btn-sec">💡 Hint</button>
        <button id="sc-check" class="btn-sec">Check</button>
      </div>
      <div id="sc-msg" style="margin-top:8px"></div>
      ${renderVocabBox(entry)}
    `;
    bindVocabActions(stage);
    $('sc-hint').onclick = () => { $('sc-msg').innerHTML = `<p style="color:#facc15">Starts with ${target[0]} and ends with ${target[target.length - 1]}.</p>`; };
    $('sc-check').onclick = () => {
      const guess = ($('sc-input').value || '').trim().toUpperCase();
      if (guess === target) {
        window.recordVocabOutcome(entry, true);
        const rew = rewardLevel(level.level, Math.max(1, lives), lives);
        $('sc-msg').innerHTML = `<p style="color:#4ade80">🎉 Correct! +${rew.gainXp} XP, +${rew.gainCoins} coins</p>`;
        renderNextControls(stage, level);
      } else {
        lives = Math.max(0, lives - 1);
        $('sc-lives').textContent = lives;
        window.playSfx('bad');
        window.recordVocabOutcome(entry, false);
        $('sc-msg').innerHTML = `<p style="color:#fbbf24">Try again (${lives} lives left).</p>`;
      }
    };
  }

  function runPictureQuiz(stage, level) {
    const entry = level.words[0];
    const target = entry.word;
    const pool = (target + 'RSTLN').slice(0, Math.max(target.length + 2, 7)).split('').sort(() => Math.random() - 0.5);
    let guess = '';
    stage.innerHTML = `
      <h3>🖼️ Picture Quiz</h3>
      <div style="font-size:4rem;text-align:center;margin:10px 0">${esc(entry.emoji)}</div>
      <div id="pq-guess" style="font-size:1.7rem;font-weight:900;letter-spacing:6px;text-align:center;min-height:40px"></div>
      <div class="tile-row" id="pq-tiles"></div>
      <div style="display:flex;gap:8px;justify-content:center">
        <button id="pq-clear" class="btn-sec">Clear</button>
        <button id="pq-check" class="btn-sec">Verify</button>
      </div>
      <div id="pq-msg" style="margin-top:8px;text-align:center"></div>
      ${renderVocabBox(entry)}
    `;
    bindVocabActions(stage);
    const tiles = $('pq-tiles');
    pool.forEach((ch) => {
      const b = document.createElement('button');
      b.className = 'letter-tile'; b.textContent = ch;
      b.onclick = () => { if (!b.classList.contains('used')) { b.classList.add('used'); guess += ch; $('pq-guess').textContent = guess; } };
      tiles.appendChild(b);
    });
    $('pq-clear').onclick = () => { guess = ''; $('pq-guess').textContent = ''; tiles.querySelectorAll('.letter-tile').forEach((b) => b.classList.remove('used')); };
    $('pq-check').onclick = () => {
      if (guess === target) {
        window.recordVocabOutcome(entry, true);
        const rew = rewardLevel(level.level, 3, 3);
        $('pq-msg').innerHTML = `<p style="color:#4ade80">🎉 Spot on! +${rew.gainXp} XP, +${rew.gainCoins} coins</p>`;
        renderNextControls(stage, level);
      } else {
        window.playSfx('bad');
        window.recordVocabOutcome(entry, false);
        $('pq-msg').innerHTML = `<p style="color:#fbbf24">Try again — ${esc(entry.meaning)}</p>`;
      }
    };
  }

  function runMissingLetters(stage, level) {
    const entry = level.words[3];
    const target = entry.word;
    const masked = target.split('').map((ch, i) => (i % 2 === 1 ? '_' : ch)).join(' ');
    stage.innerHTML = `
      <h3>🕳️ Missing Letters</h3>
      <p>Clue: ${esc(entry.meaning)} • Antonym: <strong>${esc(entry.opposite)}</strong></p>
      <div style="font-size:2rem;font-weight:900;letter-spacing:6px;margin:12px 0;text-align:center">${esc(masked)}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
        <input id="ml-input" type="text" placeholder="Complete word" style="padding:10px 12px;border-radius:12px;border:1px solid #64748b;background:#0f172a;color:#fff;font-size:1rem;text-transform:uppercase" />
        <button id="ml-check" class="btn-sec">Submit</button>
      </div>
      <div id="ml-msg" style="margin-top:8px"></div>
      ${renderVocabBox(entry)}
    `;
    bindVocabActions(stage);
    $('ml-check').onclick = () => {
      const val = ($('ml-input').value || '').trim().toUpperCase();
      if (val === target) {
        window.recordVocabOutcome(entry, true);
        const rew = rewardLevel(level.level, 3, 3);
        $('ml-msg').innerHTML = `<p style="color:#4ade80">🎉 Completed! +${rew.gainXp} XP, +${rew.gainCoins} coins</p>`;
        renderNextControls(stage, level);
      } else {
        window.playSfx('bad');
        window.recordVocabOutcome(entry, false);
        $('ml-msg').innerHTML = `<p style="color:#fbbf24">Check your spelling and try again.</p>`;
      }
    };
  }

  window.addEventListener('load', () => {
    injectStyles();
    if (window.refreshDashboard) window.refreshDashboard();
  });
})();

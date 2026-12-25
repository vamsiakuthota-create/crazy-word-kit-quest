(function() {
  const container = () => document.getElementById('wq-container') || document.getElementById('wq-content');
  const titleEl = () => document.getElementById('wq-header-title') || document.querySelector('#view-word .sub-title');

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function setTitle(text) {
    const el = titleEl();
    if (el) el.textContent = text;
  }

  let activeLevel = null;
  let qIndex = 0;
  let score = 0;
  let timerId = null;
  let answeredCurrent = false;

  function clearTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  window.validateWordQuestLevels = function() {
    const chapters = Array.isArray(window.WQ_CHAPTERS) ? window.WQ_CHAPTERS : [];
    const levels = Array.isArray(window.WQ_LEVELS) ? window.WQ_LEVELS : [];
    const errors = [];
    if (chapters.length !== 10) errors.push('Expected 10 chapters, got ' + chapters.length);
    if (levels.length !== 100) errors.push('Expected 100 levels, got ' + levels.length);

    const seen = new Set();
    levels.forEach((lvl, idx) => {
      if (!lvl || typeof lvl.level !== 'number') {
        errors.push('Invalid level at index ' + idx);
        return;
      }
      if (seen.has(lvl.level)) errors.push('Duplicate level ' + lvl.level);
      seen.add(lvl.level);
      if (!Array.isArray(lvl.questions) || lvl.questions.length === 0) {
        errors.push('Level ' + lvl.level + ' has no questions');
        return;
      }
      lvl.questions.forEach((q, qi) => {
        if (!q || !q.answer) errors.push('Level ' + lvl.level + ' Q' + (qi + 1) + ' missing answer');
        if (q.type === 'scramble' && !q.scrambled) errors.push('Level ' + lvl.level + ' Q' + (qi + 1) + ' missing scrambled');
        if (q.type !== 'scramble' && (!Array.isArray(q.options) || !q.options.includes(q.answer))) {
          errors.push('Level ' + lvl.level + ' Q' + (qi + 1) + ' options missing answer');
        }
      });
    });

    return { chapterCount: chapters.length, levelCount: levels.length, errors };
  };

  function getQuestionKey(q) {
    return (q.type || 'mcq') + '|' + String(q.answer || '').toUpperCase() + '|' + String(q.prompt || '');
  }

  window.renderWQChapters = function() {
    clearTimer();
    setTitle('Word Quest • Chapters');
    const s = window.APP_STATE || { wrongReview: [], unlockedLevel: 1, levelStars: {} };
    const wrongList = Array.isArray(s.wrongReview) ? s.wrongReview : [];
    const endlessUnlocked = s.unlockedLevel > 100 || !!(s.levelStars && s.levelStars[100]);

    let html = `
      <div class="action-row" style="margin-top:0;">
        <button class="btn-sec" id="wq-daily-btn">📅 Daily Challenge</button>
        <button class="btn-sec" id="wq-review-btn">🔁 Review Wrong (${wrongList.length})</button>
        ${endlessUnlocked ? '<button class="btn-sec" id="wq-endless-btn">♾️ Endless Mode</button>' : ''}
      </div>
      <div class="chapter-grid">
    `;

    (window.WQ_CHAPTERS || []).forEach(ch => {
      const startLvl = (ch.id - 1) * 10 + 1;
      let doneCount = 0;
      for (let i = startLvl; i < startLvl + 10; i++) {
        if ((s.levelStars[i] || 0) >= 1) doneCount++;
      }
      html += `
        <div class="chapter-card" data-ch="${ch.id}" style="border-top:4px solid ${escapeHtml(ch.color)};">
          <div style="font-size:1.8rem;">${escapeHtml(ch.icon)}</div>
          <h3>${ch.id}. ${escapeHtml(ch.name)}</h3>
          <p>${escapeHtml(ch.desc)}</p>
          <div class="progress-bar"><div class="progress-fill" style="width:${doneCount * 10}%;background:${escapeHtml(ch.color)};"></div></div>
          <div style="font-size:0.78rem;color:var(--muted);margin-top:6px;">${doneCount} / 10 completed</div>
        </div>
      `;
    });
    html += '</div>';
    const box = container();
    if (!box) return;
    box.innerHTML = html;

    document.querySelectorAll('.chapter-card').forEach(card => {
      card.onclick = () => renderChapterLevels(Number(card.dataset.ch));
    });

    const dailyBtn = document.getElementById('wq-daily-btn');
    if (dailyBtn) {
      dailyBtn.onclick = () => {
        const levels = window.WQ_LEVELS || [];
        if (!levels.length) return;
        const dayKey = window.getLocalDayKey ? window.getLocalDayKey() : String(new Date().getDate());
        const dayNum = Number(dayKey.replace(/-/g, '')) || 1;
        const lvl = levels[dayNum % levels.length];
        startLevel(Object.assign({}, lvl, { mode: 'daily', dayKey }));
      };
    }

    const revBtn = document.getElementById('wq-review-btn');
    if (revBtn) {
      revBtn.onclick = () => {
        const currentWrong = (window.APP_STATE && window.APP_STATE.wrongReview) || [];
        if (!currentWrong.length) {
          return window.showModal('Review', 'No missed questions right now. Great job!');
        }
        startLevel({
          level: 0,
          mode: 'review',
          title: 'Review Mistakes',
          timed: false,
          questions: currentWrong.slice(0, 5)
        });
      };
    }

    const endBtn = document.getElementById('wq-endless-btn');
    if (endBtn) {
      endBtn.onclick = () => {
        const pool = (window.WQ_LEVELS || []).flatMap(l => l.questions).sort(() => Math.random() - 0.5).slice(0, 5);
        startLevel({ level: 101, mode: 'endless', title: 'Endless Challenge', timed: true, questions: pool });
      };
    }
  };

  function renderChapterLevels(chId) {
    clearTimer();
    const ch = (window.WQ_CHAPTERS || []).find(c => c.id === chId);
    if (!ch) return;
    setTitle(ch.name);
    const s = window.APP_STATE;
    const levels = (window.WQ_LEVELS || []).filter(l => l.chapter === chId);

    let html = `<button class="btn-sec" id="back-ch">← All Chapters</button><div class="level-grid">`;
    levels.forEach(lvl => {
      const locked = lvl.level > s.unlockedLevel;
      const stars = s.levelStars[lvl.level] || 0;
      html += `
        <button class="lvl-btn ${locked ? 'locked' : ''} ${stars ? 'completed' : ''}" data-lvl="${lvl.level}" ${locked ? 'disabled' : ''}>
          <span>${locked ? '🔒' : lvl.level}</span>
          <span class="lvl-stars">${'★'.repeat(stars)}</span>
        </button>
      `;
    });
    html += '</div>';
    const box = container();
    if (!box) return;
    box.innerHTML = html;

    document.getElementById('back-ch').onclick = () => window.renderWQChapters();
    document.querySelectorAll('.lvl-btn:not(.locked)').forEach(btn => {
      btn.onclick = () => {
        const target = (window.WQ_LEVELS || []).find(l => l.level === Number(btn.dataset.lvl));
        if (target) startLevel(Object.assign({}, target, { mode: 'campaign' }));
      };
    });
  }

  function startLevel(lvl) {
    if (!lvl || !Array.isArray(lvl.questions) || !lvl.questions.length) return;
    activeLevel = lvl;
    qIndex = 0;
    score = 0;
    renderQuestion();
  }

  function renderQuestion() {
    clearTimer();
    answeredCurrent = false;
    const q = activeLevel.questions[qIndex];
    setTitle(activeLevel.title);
    let timeLeft = activeLevel.timed ? 25 : 0;

    let inner = `
      <div class="quiz-card">
        <div class="q-meta">
          <span>Question ${qIndex + 1} / ${activeLevel.questions.length}</span>
          ${activeLevel.timed ? `<span id="wq-timer">⏱ ${timeLeft}s</span>` : '<span>Relaxed Mode</span>'}
        </div>
        <div class="q-prompt">${escapeHtml(q.prompt)}</div>
    `;

    if (q.type === 'scramble') {
      const tiles = String(q.scrambled || '').split('').map(c => `<div class="tile">${escapeHtml(c)}</div>`).join('');
      inner += `<div class="tile-row">${tiles}</div>`;
      inner += `<input class="text-input" id="scr-input" placeholder="Type the unscrambled word..." autocomplete="off" />`;
      inner += `<div class="action-row"><button class="play-btn word" id="scr-submit">Submit Answer</button></div>`;
    } else {
      const shuffled = [...(q.options || [])].sort(() => Math.random() - 0.5);
      inner += `<div class="opt-list">${shuffled.map(o => `<button class="opt-btn" data-opt="${escapeHtml(o)}">${escapeHtml(o)}</button>`).join('')}</div>`;
    }

    inner += `
        <div class="action-row">
          <button class="btn-sec" id="btn-hint">💡 Hint (10 coins)</button>
          <button class="btn-sec" id="btn-quit-lvl">Exit Level</button>
        </div>
        <div id="wq-feedback"></div>
      </div>
    `;

    const box = container();
    if (!box) return;
    box.innerHTML = inner;

    if (activeLevel.timed) {
      timerId = setInterval(() => {
        timeLeft--;
        const tEl = document.getElementById('wq-timer');
        if (tEl) tEl.textContent = `⏱ ${timeLeft}s`;
        if (timeLeft <= 0) {
          clearTimer();
          handleAnswer('', q);
        }
      }, 1000);
    }

    document.getElementById('btn-quit-lvl').onclick = () => window.renderWQChapters();
    document.getElementById('btn-hint').onclick = () => {
      if (answeredCurrent) return;
      if (window.APP_STATE.coins < 10) return window.showModal('Hint', 'You need 10 coins for a hint.');
      window.APP_STATE.coins -= 10;
      window.saveAppState();
      window.refreshDashboard();
      const hintText = q.hint || `Starts with "${q.answer[0]}" and has ${q.answer.length} letters.`;
      window.showModal('Hint', escapeHtml(hintText));
    };

    if (q.type === 'scramble') {
      const inputEl = document.getElementById('scr-input');
      const submitFn = () => {
        const val = (inputEl ? inputEl.value : '').trim().toUpperCase();
        handleAnswer(val, q);
      };
      document.getElementById('scr-submit').onclick = submitFn;
      if (inputEl) {
        inputEl.onkeydown = (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            submitFn();
          }
        };
      }
    } else {
      document.querySelectorAll('.opt-btn').forEach(btn => {
        btn.onclick = () => handleAnswer(btn.dataset.opt, q, btn);
      });
    }
  }

  function handleAnswer(choice, q, clickedBtn) {
    if (answeredCurrent) return;
    answeredCurrent = true;
    clearTimer();

    const isCorrect = String(choice).trim().toUpperCase() === String(q.answer).trim().toUpperCase();
    document.querySelectorAll('.opt-btn, #scr-submit').forEach(b => b.disabled = true);

    const s = window.APP_STATE;
    const qKey = getQuestionKey(q);

    if (clickedBtn) clickedBtn.classList.add(isCorrect ? 'correct' : 'wrong');
    if (isCorrect) {
      score++;
      window.playBeep('ok');
      if (activeLevel.mode === 'review') {
        s.wrongReview = (s.wrongReview || []).filter(item => getQuestionKey(item) !== qKey);
        window.saveAppState();
      }
    } else {
      window.playBeep('err');
      const existing = (s.wrongReview || []).filter(item => getQuestionKey(item) !== qKey);
      existing.unshift(q);
      s.wrongReview = existing.slice(0, 30);
      window.saveAppState();
    }

    const fb = document.getElementById('wq-feedback');
    if (fb) {
      fb.innerHTML = `
        <div class="explain-box" style="border-left-color:${isCorrect ? '#22c55e' : '#ef4444'};">
          <strong>${isCorrect ? '✅ Correct!' : `❌ Not quite — Answer: ${escapeHtml(q.answer)}`}</strong>
          <p style="margin:6px 0;">${escapeHtml(q.meaning)}</p>
          <p style="margin:0;color:var(--muted);"><em>Example:</em> ${escapeHtml(q.example)}</p>
          <div class="action-row">
            <button class="play-btn word" id="btn-next-q">${qIndex + 1 < activeLevel.questions.length ? 'Next Question →' : 'See Results'}</button>
          </div>
        </div>
      `;
      document.getElementById('btn-next-q').onclick = () => {
        qIndex++;
        if (qIndex < activeLevel.questions.length) renderQuestion();
        else finishLevel();
      };
    }
  }

  function finishLevel() {
    const total = activeLevel.questions.length;
    const stars = score === total ? 3 : score >= Math.ceil(total * 0.66) ? 2 : score >= 1 ? 1 : 0;
    const s = window.APP_STATE;

    let earnedXP = 0;
    let earnedCoins = 0;
    let note = '';

    if (activeLevel.mode === 'campaign' && activeLevel.level >= 1 && activeLevel.level <= 100) {
      const prevStars = s.levelStars[activeLevel.level] || 0;
      const prevScore = s.bestScores[activeLevel.level] || 0;
      const claimed = s.levelRewardsClaimed[activeLevel.level] || { xp: 0, coins: 0 };

      const newStars = Math.max(prevStars, stars);
      const newScore = Math.max(prevScore, score);
      s.levelStars[activeLevel.level] = newStars;
      s.bestScores[activeLevel.level] = newScore;

      if (stars >= 1 && s.unlockedLevel === activeLevel.level) {
        s.unlockedLevel = Math.min(101, activeLevel.level + 1);
      }

      const targetXP = newScore * 20;
      const targetCoins = newStars * 15;
      earnedXP = Math.max(0, targetXP - (claimed.xp || 0));
      earnedCoins = Math.max(0, targetCoins - (claimed.coins || 0));
      s.levelRewardsClaimed[activeLevel.level] = {
        xp: Math.max(claimed.xp || 0, targetXP),
        coins: Math.max(claimed.coins || 0, targetCoins)
      };

      if (activeLevel.level === 10 && !s.badges.includes('Chapter 1 Master')) s.badges.push('Chapter 1 Master');
      if (activeLevel.level === 50 && !s.badges.includes('Halfway Hero')) s.badges.push('Halfway Hero');
      if (activeLevel.level === 100 && !s.badges.includes('English Champion')) s.badges.push('English Champion');

      if (earnedXP === 0 && earnedCoins === 0) {
        note = 'Replay complete — best score already claimed (anti-farming active).';
      }
    } else if (activeLevel.mode === 'daily') {
      const dayKey = activeLevel.dayKey || (window.getLocalDayKey ? window.getLocalDayKey() : '');
      if (s.lastDailyChallengeDate !== dayKey) {
        s.lastDailyChallengeDate = dayKey;
        earnedXP = score * 15;
        earnedCoins = stars * 10;
      } else {
        note = 'Daily Challenge reward already claimed today.';
      }
    } else if (activeLevel.mode === 'review') {
      earnedXP = score * 5;
      note = 'Review mode — missed items you answered correctly were cleared.';
    } else if (activeLevel.mode === 'endless') {
      earnedXP = score * 10;
      earnedCoins = stars * 5;
    }

    s.xp += earnedXP;
    s.coins += earnedCoins;
    window.saveAppState();
    window.refreshDashboard();
    if (stars >= 2 && (earnedXP > 0 || earnedCoins > 0)) window.launchConfetti();

    const box = container();
    if (!box) return;
    box.innerHTML = `
      <div class="quiz-card" style="text-align:center;">
        <h2>${stars >= 1 ? '🎉 Level Complete!' : 'Keep Practicing!'}</h2>
        <div style="font-size:2.4rem;color:#facc15;margin:10px 0;">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
        <p>Score: <strong>${score} / ${total}</strong></p>
        <p>Earned: <strong>+${earnedXP} XP</strong> • <strong>+${earnedCoins} Coins</strong></p>
        ${note ? `<p class="muted">${escapeHtml(note)}</p>` : ''}
        <div class="action-row" style="justify-content:center;">
          <button class="btn-sec" id="res-replay">↻ Replay</button>
          <button class="play-btn word" style="width:auto;padding:10px 22px;" id="res-chapters">Chapters</button>
        </div>
      </div>
    `;
    document.getElementById('res-replay').onclick = () => startLevel(activeLevel);
    document.getElementById('res-chapters').onclick = () => window.renderWQChapters();
  }
})();

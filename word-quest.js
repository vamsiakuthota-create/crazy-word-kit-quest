(function() {
  const container = () => document.getElementById('wq-content') || document.getElementById('wq-container');
  const titleEl = () => document.getElementById('wq-header-title') || document.querySelector('#view-word .sub-title');

  function setTitle(text) {
    const el = titleEl();
    if (el) el.textContent = text;
  }

  let activeLevel = null;
  let qIndex = 0;
  let score = 0;
  let timerId = null;

  function clearTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

  window.renderWQChapters = function() {
    clearTimer();
    setTitle('Word Quest • Chapters');
    const s = window.APP_STATE || { wrongReview: [], unlockedLevel: 1, levelStars: {} };
    const wrongCount = (s.wrongReview || []).length;
    const endlessUnlocked = s.unlockedLevel > 100 || !!(s.levelStars && s.levelStars[100]);

    let html = `
      <div class="action-row" style="margin-top:0;">
        <button class="btn-sec" id="wq-daily-btn">📅 Daily Challenge</button>
        <button class="btn-sec" id="wq-review-btn">🔁 Review Wrong (${wrongCount})</button>
        ${endlessUnlocked ? '<button class="btn-sec" id="wq-endless-btn">♾️ Endless Mode</button>' : ''}
      </div>
      <div class="chapter-grid">
    `;

    (window.WQ_CHAPTERS || []).forEach(ch => {
      const startLvl = (ch.id - 1) * 10 + 1;
      const done = [];
      for (let i = startLvl; i < startLvl + 10; i++) if (s.levelStars && s.levelStars[i]) done.push(i);
      html += `
        <div class="chapter-card" data-ch="${ch.id}" style="border-top:4px solid ${ch.color};">
          <div style="font-size:1.8rem;">${ch.icon}</div>
          <h3>${ch.id}. ${ch.name}</h3>
          <p>${ch.desc}</p>
          <div class="progress-bar"><div class="progress-fill" style="width:${done.length * 10}%;background:${ch.color};"></div></div>
          <div style="font-size:0.78rem;color:var(--muted);margin-top:6px;">${done.length} / 10 completed</div>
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
    document.getElementById('wq-daily-btn').onclick = () => {
      const levels = window.WQ_LEVELS || [];
      if (!levels.length) return;
      const dayIdx = (new Date().getDate() * 3) % levels.length;
      startLevel(levels[dayIdx]);
    };
    document.getElementById('wq-review-btn').onclick = () => {
      if (!s.wrongReview.length) return window.showModal('Review', 'No wrong answers saved yet. Keep playing!');
      startLevel({ level: 0, title: 'Review Mistakes', timed: false, questions: s.wrongReview.slice(0, 5) });
    };
    const endBtn = document.getElementById('wq-endless-btn');
    if (endBtn) {
      endBtn.onclick = () => {
        const pool = (window.WQ_LEVELS || []).flatMap(l => l.questions).sort(() => Math.random() - 0.5).slice(0, 5);
        startLevel({ level: 101, title: 'Endless Challenge', timed: true, questions: pool });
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
      btn.onclick = () => startLevel((window.WQ_LEVELS || []).find(l => l.level === Number(btn.dataset.lvl)));
    });
  }

  function startLevel(lvl) {
    if (!lvl) return;
    activeLevel = lvl;
    qIndex = 0;
    score = 0;
    renderQuestion();
  }

  function renderQuestion() {
    clearTimer();
    const q = activeLevel.questions[qIndex];
    setTitle(activeLevel.title);
    let timeLeft = activeLevel.timed ? 25 : 0;

    let inner = `
      <div class="quiz-card">
        <div class="q-meta">
          <span>Question ${qIndex + 1} / ${activeLevel.questions.length}</span>
          ${activeLevel.timed ? `<span id="wq-timer">⏱ ${timeLeft}s</span>` : '<span>Relaxed Mode</span>'}
        </div>
        <div class="q-prompt">${q.prompt}</div>
    `;

    if (q.type === 'scramble') {
      inner += `<div class="tile-row">${q.scrambled.split('').map(c => `<div class="tile">${c}</div>`).join('')}</div>`;
      inner += `<input class="text-input" id="scr-input" placeholder="Type the unscrambled word..." autocomplete="off" />`;
      inner += `<div class="action-row"><button class="play-btn word" id="scr-submit">Submit Answer</button></div>`;
    } else {
      const shuffled = [...q.options].sort(() => Math.random() - 0.5);
      inner += `<div class="opt-list">${shuffled.map(o => `<button class="opt-btn" data-opt="${o.replace(/"/g, '&quot;')}">${o}</button>`).join('')}</div>`;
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
        if (timeLeft <= 0) { clearTimer(); handleAnswer('', q); }
      }, 1000);
    }

    document.getElementById('btn-quit-lvl').onclick = () => window.renderWQChapters();
    document.getElementById('btn-hint').onclick = () => {
      if (window.APP_STATE.coins < 10) return window.showModal('Hint', 'You need 10 coins for a hint.');
      window.APP_STATE.coins -= 10;
      window.saveAppState();
      window.refreshDashboard();
      const hintText = q.hint || `The answer starts with "${q.answer[0]}" and has ${q.answer.length} letters.`;
      window.showModal('Hint', hintText);
    };

    if (q.type === 'scramble') {
      document.getElementById('scr-submit').onclick = () => {
        const val = document.getElementById('scr-input').value.trim().toUpperCase();
        handleAnswer(val, q);
      };
    } else {
      document.querySelectorAll('.opt-btn').forEach(btn => {
        btn.onclick = () => handleAnswer(btn.dataset.opt, q, btn);
      });
    }
  }

  function handleAnswer(choice, q, clickedBtn) {
    clearTimer();
    const isCorrect = String(choice).toUpperCase() === String(q.answer).toUpperCase();
    document.querySelectorAll('.opt-btn, #scr-submit').forEach(b => b.disabled = true);

    if (clickedBtn) clickedBtn.classList.add(isCorrect ? 'correct' : 'wrong');
    if (isCorrect) {
      score++;
      window.playBeep('ok');
    } else {
      window.playBeep('err');
      window.APP_STATE.wrongReview.unshift(q);
      window.APP_STATE.wrongReview = window.APP_STATE.wrongReview.slice(0, 30);
      window.saveAppState();
    }

    const fb = document.getElementById('wq-feedback');
    if (fb) {
      fb.innerHTML = `
        <div class="explain-box" style="border-left-color:${isCorrect ? '#22c55e' : '#ef4444'};">
          <strong>${isCorrect ? '✅ Correct!' : `❌ Not quite — Answer: ${q.answer}`}</strong>
          <p style="margin:6px 0;">${q.meaning}</p>
          <p style="margin:0;color:var(--muted);"><em>Example:</em> ${q.example}</p>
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
    const earnedXP = score * 20;
    const earnedCoins = stars * 15;
    const s = window.APP_STATE;

    if (activeLevel.level >= 1 && activeLevel.level <= 100) {
      if ((s.levelStars[activeLevel.level] || 0) < stars) s.levelStars[activeLevel.level] = stars;
      if ((s.bestScores[activeLevel.level] || 0) < score) s.bestScores[activeLevel.level] = score;
      if (stars >= 1 && s.unlockedLevel === activeLevel.level) s.unlockedLevel = Math.min(101, activeLevel.level + 1);
      if (activeLevel.level === 10 && !s.badges.includes('Chapter 1 Master')) s.badges.push('Chapter 1 Master');
      if (activeLevel.level === 50 && !s.badges.includes('Halfway Hero')) s.badges.push('Halfway Hero');
      if (activeLevel.level === 100 && !s.badges.includes('English Champion')) s.badges.push('English Champion');
    }

    s.xp += earnedXP;
    s.coins += earnedCoins;
    window.saveAppState();
    window.refreshDashboard();
    if (stars >= 2) window.launchConfetti();

    const box = container();
    if (!box) return;
    box.innerHTML = `
      <div class="quiz-card" style="text-align:center;">
        <h2>${stars >= 1 ? '🎉 Level Complete!' : 'Keep Practicing!'}</h2>
        <div style="font-size:2.4rem;color:#facc15;margin:10px 0;">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
        <p>Score: <strong>${score} / ${total}</strong></p>
        <p>Earned: <strong>+${earnedXP} XP</strong> • <strong>+${earnedCoins} Coins</strong></p>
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

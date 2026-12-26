(function () {
  'use strict';
  const STORAGE_KEY = 'CK_WQ_APP_STATE_V2';
  const LEGACY_KEYS = ['CK_WQ_APP_STATE_V1', 'crazy_kitchen_word_quest_state', 'CK_WQ_STATE'];
  const $ = (id) => document.getElementById(id);

  const BADGES = [
    { id: 'first_victory', icon: '⭐', name: 'First Victory', desc: 'Complete your first Word Quest level' },
    { id: 'crossword_master', icon: '✍️', name: 'Crossword Master', desc: 'Play Crossword mode' },
    { id: 'word_explorer', icon: '🚀', name: 'Word Explorer', desc: 'Complete 25 Word Quest levels' },
    { id: 'vocab_champ', icon: '📚', name: 'Vocabulary Champion', desc: 'Save 10 words to your notebook' },
    { id: 'streak_7', icon: '🔥', name: 'Seven-Day Streak', desc: 'Reach a 7-day login streak' },
    { id: 'perfect_player', icon: '💎', name: 'Perfect Player', desc: 'Earn 3 stars on 5 levels' },
    { id: 'chapter_master', icon: '🏅', name: 'Chapter Master', desc: 'Claim a chapter completion bonus' },
    { id: 'legend_365', icon: '🏆', name: '365-Level Legend', desc: 'Complete all 365 Word Quest levels' }
  ];

  function todayStr() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function defaultState() {
    return {
      version: 2,
      playerName: 'Player 1',
      xp: 0,
      coins: 100,
      streak: 1,
      bestStreak: 1,
      lastLoginDate: todayStr(),
      lastDailyRewardDate: '',
      dailyChallenge: { date: '', completed: false, score: 0, claimed: false },
      unlockedLevel: 1,
      levelStars: {},
      bestScores: {},
      levelRewardsClaimed: {},
      bonusRewardsClaimed: {},
      chapterBonusesClaimed: {},
      wrongReview: [],
      learnedWords: [],
      favouriteWords: [],
      badges: [],
      modesPlayed: {},
      modeCounts: {},
      attemptsTotal: 0,
      attemptsCorrect: 0,
      weeklyActivity: {},
      soundEnabled: true,
      reducedMotion: false
    };
  }

  function loadState() {
    let raw = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        for (const k of LEGACY_KEYS) {
          const old = localStorage.getItem(k);
          if (old) { raw = old; break; }
        }
      }
      const parsed = raw ? JSON.parse(raw) : {};
      const st = Object.assign(defaultState(), parsed && typeof parsed === 'object' ? parsed : {});
      st.levelStars = st.levelStars && typeof st.levelStars === 'object' ? st.levelStars : {};
      st.bestScores = st.bestScores && typeof st.bestScores === 'object' ? st.bestScores : {};
      st.levelRewardsClaimed = st.levelRewardsClaimed && typeof st.levelRewardsClaimed === 'object' ? st.levelRewardsClaimed : {};
      st.bonusRewardsClaimed = st.bonusRewardsClaimed && typeof st.bonusRewardsClaimed === 'object' ? st.bonusRewardsClaimed : {};
      st.chapterBonusesClaimed = st.chapterBonusesClaimed && typeof st.chapterBonusesClaimed === 'object' ? st.chapterBonusesClaimed : {};
      st.wrongReview = Array.isArray(st.wrongReview) ? st.wrongReview : [];
      st.learnedWords = Array.isArray(st.learnedWords) ? st.learnedWords : [];
      st.favouriteWords = Array.isArray(st.favouriteWords) ? st.favouriteWords : [];
      st.badges = Array.isArray(st.badges) ? st.badges : [];
      st.modesPlayed = st.modesPlayed && typeof st.modesPlayed === 'object' ? st.modesPlayed : {};
      st.modeCounts = st.modeCounts && typeof st.modeCounts === 'object' ? st.modeCounts : {};
      st.weeklyActivity = st.weeklyActivity && typeof st.weeklyActivity === 'object' ? st.weeklyActivity : {};
      st.dailyChallenge = Object.assign({ date: '', completed: false, score: 0, claimed: false }, st.dailyChallenge || {});
      st.xp = Number.isFinite(+st.xp) ? Math.max(0, +st.xp) : 0;
      st.coins = Number.isFinite(+st.coins) ? Math.max(0, +st.coins) : 100;
      st.unlockedLevel = Math.max(1, Math.min(365, parseInt(st.unlockedLevel, 10) || 1));

      const today = todayStr();
      if (st.lastLoginDate && st.lastLoginDate !== today) {
        const prev = new Date(st.lastLoginDate + 'T00:00:00');
        const curr = new Date(today + 'T00:00:00');
        const diffDays = Math.round((curr - prev) / 86400000);
        st.streak = diffDays === 1 ? (st.streak || 1) + 1 : 1;
        st.lastLoginDate = today;
      }
      st.bestStreak = Math.max(st.bestStreak || 1, st.streak || 1);
      return st;
    } catch (_) {
      return defaultState();
    }
  }

  window.APP_STATE = loadState();

  window.saveAppState = function () {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(window.APP_STATE));
    } catch (_) {}
  };

  window.recordActivity = function (xpDelta, levelsDelta) {
    const st = window.APP_STATE;
    const today = todayStr();
    const cur = st.weeklyActivity[today] || { xp: 0, levels: 0 };
    cur.xp += (xpDelta || 0);
    cur.levels += (levelsDelta || 0);
    st.weeklyActivity[today] = cur;
  };

  window.recordVocabOutcome = function (entry, isCorrect) {
    if (!entry || !entry.word) return;
    const st = window.APP_STATE;
    st.attemptsTotal = (st.attemptsTotal || 0) + 1;
    if (isCorrect) {
      st.attemptsCorrect = (st.attemptsCorrect || 0) + 1;
      if (!st.learnedWords.includes(entry.word)) st.learnedWords.push(entry.word);
      st.wrongReview = st.wrongReview.filter((w) => w !== entry.word);
    } else {
      if (!st.wrongReview.includes(entry.word)) st.wrongReview.push(entry.word);
    }
    window.saveAppState();
  };

  window.toggleFavouriteWord = function (word) {
    const st = window.APP_STATE;
    const idx = st.favouriteWords.indexOf(word);
    if (idx >= 0) st.favouriteWords.splice(idx, 1);
    else st.favouriteWords.push(word);
    window.saveAppState();
  };

  window.speakWord = function (word) {
    try {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(word || ''));
      u.lang = 'en-US';
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  };

  window.playSfx = function (kind) {
    const st = window.APP_STATE;
    if (!st || !st.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!window.__ckAudioCtx) window.__ckAudioCtx = new AudioCtx();
      const ctx = window.__ckAudioCtx;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      const map = { ok: [660, 880], bad: [260, 175], win: [523, 784], click: [440, 500] };
      const [f1, f2] = map[kind] || map.click;
      osc.type = kind === 'bad' ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f1, now);
      osc.frequency.exponentialRampToValueAtTime(f2, now + 0.14);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    } catch (_) {}
  };

  window.launchConfetti = function () {
    const st = window.APP_STATE;
    if (st && st.reducedMotion) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#38bdf8', '#a855f7', '#facc15', '#4ade80', '#f472b6'];
    for (let i = 0; i < 28; i++) {
      const el = document.createElement('div');
      el.className = 'confetti-piece';
      el.style.left = Math.random() * 100 + 'vw';
      el.style.background = colors[i % colors.length];
      el.style.setProperty('--drift', (Math.random() * 180 - 90) + 'px');
      el.style.setProperty('--dur', (1.2 + Math.random() * 1.0) + 's');
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 2400);
    }
  };

  function evaluateBadges() {
    const st = window.APP_STATE;
    const starsArr = Object.values(st.levelStars).map((v) => +v || 0);
    const doneCount = starsArr.filter((v) => v > 0).length;
    const threeStarCount = starsArr.filter((v) => v >= 3).length;
    const notebookCount = new Set([...st.learnedWords, ...st.favouriteWords]).size;
    const grant = (id) => { if (!st.badges.includes(id)) st.badges.push(id); };
    if (doneCount >= 1) grant('first_victory');
    if (st.modesPlayed.crossword) grant('crossword_master');
    if (doneCount >= 25) grant('word_explorer');
    if (notebookCount >= 10) grant('vocab_champ');
    if ((st.streak || 0) >= 7) grant('streak_7');
    if (threeStarCount >= 5) grant('perfect_player');
    if (Object.keys(st.chapterBonusesClaimed).length >= 1) grant('chapter_master');
    if (doneCount >= 365) grant('legend_365');
  }

  function showView(id) {
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    const target = $(id);
    if (target) target.classList.add('active');
    window.playSfx('click');
  }

  window.openAppModal = function (title, html) {
    if (!$('modal-title') || !$('modal-body') || !$('modal-backdrop')) return;
    $('modal-title').textContent = title;
    $('modal-body').innerHTML = html;
    $('modal-backdrop').classList.add('open');
  };

  function closeModal() {
    $('modal-backdrop').classList.remove('open');
  }

  function favouriteModeName(st) {
    const entries = Object.entries(st.modeCounts || {});
    if (!entries.length) return 'Crossword';
    entries.sort((a, b) => b[1] - a[1]);
    return entries[0][0].toUpperCase();
  }

  function weeklySummaryHtml(st) {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const act = st.weeklyActivity[key] || { xp: 0, levels: 0 };
      const pct = Math.min(100, Math.round((act.xp / 150) * 100));
      days.push(`<div class="wk-col"><div class="wk-bar-wrap"><div class="wk-bar" style="height:${Math.max(8, pct)}%"></div></div><small>${key.slice(5)}</small></div>`);
    }
    return `<div class="wk-grid">${days.join('')}</div>`;
  }

  window.refreshDashboard = function () {
    evaluateBadges();
    window.saveAppState();
    const st = window.APP_STATE;
    const totalStars = Object.values(st.levelStars).reduce((a, b) => a + (+b || 0), 0);
    const doneCount = Object.values(st.levelStars).filter((v) => (+v || 0) > 0).length;
    if ($('profile-name')) $('profile-name').textContent = st.playerName || 'Player 1';
    if ($('profile-badges')) $('profile-badges').textContent = `${doneCount}/365 levels • ${totalStars} ★ • ${st.badges.length}/${BADGES.length} badges`;
    if ($('streak-chip')) $('streak-chip').textContent = '🔥 ' + (st.streak || 1) + '-day streak';
    if ($('dash-xp')) $('dash-xp').textContent = '⭐ ' + (st.xp || 0) + ' XP';
    if ($('dash-coins')) $('dash-coins').textContent = '🪙 ' + (st.coins || 0);
    if ($('wq-stars')) $('wq-stars').textContent = '⭐ ' + totalStars;
    if ($('wq-coins')) $('wq-coins').textContent = '🪙 ' + (st.coins || 0);
    if ($('wq-prog-text')) $('wq-prog-text').textContent = doneCount + ' / 365 levels';
    if ($('wq-prog-bar')) $('wq-prog-bar').style.width = (doneCount / 365 * 100) + '%';
  };

  function openProfileModal() {
    const st = window.APP_STATE;
    const totalStars = Object.values(st.levelStars).reduce((a, b) => a + (+b || 0), 0);
    const doneCount = Object.values(st.levelStars).filter((v) => (+v || 0) > 0).length;
    const acc = st.attemptsTotal > 0 ? Math.round((st.attemptsCorrect / st.attemptsTotal) * 100) : 100;
    window.openAppModal('👤 Player Profile & Stats', `
      <div class="stat-tiles">
        <div class="stat-tile"><strong>${st.xp}</strong><span>Total XP</span></div>
        <div class="stat-tile"><strong>${st.coins}</strong><span>Coins</span></div>
        <div class="stat-tile"><strong>${doneCount}/365</strong><span>Levels</span></div>
        <div class="stat-tile"><strong>${totalStars}</strong><span>Stars</span></div>
        <div class="stat-tile"><strong>${st.streak}d</strong><span>Streak (Best ${st.bestStreak})</span></div>
        <div class="stat-tile"><strong>${acc}%</strong><span>Accuracy</span></div>
      </div>
      <p style="margin:4px 0 0"><strong>Favourite Mode:</strong> ${favouriteModeName(st)} • <strong>Notebook Words:</strong> ${new Set([...st.learnedWords, ...st.favouriteWords]).size}</p>
      <div style="margin-top:6px"><strong>Weekly XP Progress</strong>${weeklySummaryHtml(st)}</div>
    `);
  }

  function openDailyChallengeModal() {
    const st = window.APP_STATE;
    const today = todayStr();
    if (st.dailyChallenge.date !== today) {
      st.dailyChallenge = { date: today, completed: false, score: 0, claimed: false };
      window.saveAppState();
    }
    const questions = typeof window.getDailyChallengeQuestions === 'function' ? window.getDailyChallengeQuestions(today) : [];
    if (st.dailyChallenge.completed && st.dailyChallenge.claimed) {
      window.openAppModal('📅 Daily Challenge Complete', `<p>You scored <strong>${st.dailyChallenge.score}/5</strong> today! Come back tomorrow for 5 fresh vocabulary questions.</p>`);
      return;
    }
    let idx = 0;
    let score = 0;
    const renderQ = () => {
      const q = questions[idx];
      if (!q) {
        st.dailyChallenge.completed = true;
        st.dailyChallenge.score = score;
        const bonusXp = 40 + score * 15;
        const bonusCoins = 25 + score * 10;
        if (!st.dailyChallenge.claimed) {
          st.dailyChallenge.claimed = true;
          st.xp += bonusXp;
          st.coins += bonusCoins;
          window.recordActivity(bonusXp, 0);
        }
        window.playSfx('win');
        window.launchConfetti();
        window.refreshDashboard();
        window.openAppModal('🎉 Daily Challenge Complete!', `
          <p>Score: <strong>${score} / 5</strong></p>
          <p>Rewards: <strong>+${bonusXp} XP</strong> and <strong>+${bonusCoins} coins</strong>.</p>
        `);
        return;
      }
      window.openAppModal(`📅 Daily Challenge (${idx + 1}/5)`, `
        <p><strong>${q.prompt}</strong></p>
        <div style="display:grid;gap:8px">
          ${q.options.map((opt) => `<button class="btn-sec dc-opt" data-opt="${String(opt).replace(/"/g,'&quot;')}">${String(opt).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}</button>`).join('')}
        </div>
      `);
      document.querySelectorAll('.dc-opt').forEach((btn) => {
        btn.onclick = () => {
          const picked = btn.dataset.opt;
          const ok = picked === q.answer;
          if (ok) { score += 1; window.playSfx('ok'); }
          else { window.playSfx('bad'); }
          window.recordVocabOutcome(q.entry, ok);
          idx += 1;
          renderQ();
        };
      });
    };
    renderQ();
  }

  function bindEvents() {
    $('btn-play-kitchen').onclick = () => showView('view-kitchen');
    $('btn-kitchen-back').onclick = () => { showView('view-dashboard'); window.refreshDashboard(); };
    $('btn-play-word').onclick = () => {
      showView('view-word');
      if (typeof window.renderWQChapters === 'function') window.renderWQChapters();
    };
    $('btn-word-back').onclick = () => { showView('view-dashboard'); window.refreshDashboard(); };

    if ($('btn-profile')) $('btn-profile').onclick = openProfileModal;
    if ($('btn-daily-challenge')) $('btn-daily-challenge').onclick = openDailyChallengeModal;
    window.openDailyChallengeModal = openDailyChallengeModal;

    $('modal-close').onclick = closeModal;
    $('modal-backdrop').onclick = (e) => { if (e.target === $('modal-backdrop')) closeModal(); };

    $('btn-daily-reward').onclick = () => {
      const st = window.APP_STATE;
      const today = todayStr();
      if (st.lastDailyRewardDate === today) {
        window.openAppModal('🎁 Daily Reward', '<p>Already claimed today! Current streak: <strong>' + st.streak + ' days</strong> (7-day milestone bonus at Day 7).</p>');
        return;
      }
      const milestone = st.streak % 7 === 0 ? 120 : 0;
      const bonusCoins = 50 + Math.min(100, (st.streak || 1) * 10) + milestone;
      const bonusXp = 35 + (milestone ? 50 : 0);
      st.lastDailyRewardDate = today;
      st.coins = (st.coins || 0) + bonusCoins;
      st.xp = (st.xp || 0) + bonusXp;
      window.recordActivity(bonusXp, 0);
      window.playSfx('win');
      window.launchConfetti();
      window.refreshDashboard();
      window.openAppModal('🎁 Daily Reward Claimed!', `<p>Earned <strong>+${bonusCoins} coins</strong> and <strong>+${bonusXp} XP</strong>${milestone ? ' (includes 7-day streak milestone!)' : ''}.</p>`);
    };

    $('btn-achievements').onclick = () => {
      const st = window.APP_STATE;
      const cards = BADGES.map((b) => {
        const unlocked = st.badges.includes(b.id);
        return '<div class="badge-item ' + (unlocked ? 'unlocked' : 'locked') + '"><div style="font-size:1.6rem">' + b.icon + '</div><strong>' + b.name + '</strong><div style="font-size:0.76rem;margin-top:4px">' + b.desc + '</div></div>';
      }).join('');
      window.openAppModal('🏆 Achievements', '<div class="badge-grid">' + cards + '</div>');
    };

    $('btn-settings').onclick = () => {
      const st = window.APP_STATE;
      window.openAppModal('⚙️ Settings', `
        <label><strong>Player Name</strong></label>
        <input id="input-player-name" type="text" value="${(st.playerName || 'Player 1').replace(/"/g, '&quot;')}" maxlength="24" />
        <label style="display:flex;align-items:center;gap:8px;margin-top:6px">
          <input id="input-sound" type="checkbox" ${st.soundEnabled ? 'checked' : ''} /> Sound Effects
        </label>
        <label style="display:flex;align-items:center;gap:8px">
          <input id="input-motion" type="checkbox" ${st.reducedMotion ? 'checked' : ''} /> Reduced Motion
        </label>
        <div style="display:flex;gap:10px;margin-top:10px;flex-wrap:wrap">
          <button id="save-settings" class="btn-sec">Save</button>
          <button id="reset-progress" class="btn-sec">Reset Progress</button>
        </div>
      `);
      $('save-settings').onclick = () => {
        st.playerName = ($('input-player-name').value || 'Player 1').trim();
        st.soundEnabled = $('input-sound').checked;
        st.reducedMotion = $('input-motion').checked;
        window.refreshDashboard();
        closeModal();
      };
      $('reset-progress').onclick = () => {
        if (!window.confirm('Reset all XP, coins, stars, notebook words, and streaks?')) return;
        window.APP_STATE = defaultState();
        window.saveAppState();
        window.refreshDashboard();
        closeModal();
      };
    };

    $('btn-help').onclick = () => {
      window.openAppModal('❓ How to Play', `
        <p><strong>🍳 Crazy Kitchen 3D:</strong> Opens your preserved restaurant game.</p>
        <p><strong>🧩 Word Quest:</strong> 365 levels across 8 chapters, 6 puzzle modes, Vocabulary Notebook, Daily 5-question Challenge, and namespaced Bonus Tile-Clear levels.</p>
      `);
    };
  }

  window.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    window.refreshDashboard();
  });
})();

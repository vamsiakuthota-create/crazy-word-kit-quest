(function() {
  const STORAGE_KEY = 'ck_wq_app_v2';
  const defaultState = {
    xp: 0,
    coins: 100,
    streak: 1,
    lastLogin: '',
    lastDailyClaim: '',
    lastDailyChallengeDate: '',
    sound: true,
    playerName: 'Player 1',
    unlockedLevel: 1,
    levelStars: {},
    bestScores: {},
    levelRewardsClaimed: {},
    wrongReview: [],
    badges: []
  };

  function getLocalDayKey(dateObj) {
    const d = dateObj || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function dayDiff(prevKey, currKey) {
    if (!prevKey || !currKey) return 0;
    const [py, pm, pd] = prevKey.split('-').map(Number);
    const [cy, cm, cd] = currKey.split('-').map(Number);
    const t1 = Date.UTC(py, pm - 1, pd);
    const t2 = Date.UTC(cy, cm - 1, cd);
    return Math.round((t2 - t1) / 86400000);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      const merged = Object.assign({}, defaultState, parsed);
      merged.levelStars = Object.assign({}, merged.levelStars || {});
      merged.bestScores = Object.assign({}, merged.bestScores || {});
      merged.levelRewardsClaimed = Object.assign({}, merged.levelRewardsClaimed || {});
      merged.wrongReview = Array.isArray(merged.wrongReview) ? merged.wrongReview : [];
      merged.badges = Array.isArray(merged.badges) ? merged.badges : [];
      merged.unlockedLevel = Math.max(1, Math.min(101, Number(merged.unlockedLevel) || 1));
      merged.xp = Math.max(0, Number(merged.xp) || 0);
      merged.coins = Math.max(0, Number(merged.coins) || 0);
      merged.streak = Math.max(1, Number(merged.streak) || 1);
      return merged;
    } catch (e) {
      return Object.assign({}, defaultState);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(window.APP_STATE));
    } catch (e) {}
  }

  window.APP_STATE = loadState();
  window.saveAppState = saveState;
  window.getLocalDayKey = getLocalDayKey;

  function byId(id) { return document.getElementById(id); }

  window.playBeep = function(type) {
    if (!window.APP_STATE.sound) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === 'ok' ? 'triangle' : 'sawtooth';
      osc.frequency.value = type === 'ok' ? 620 : 210;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      setTimeout(function() {
        osc.stop();
        ctx.close();
      }, 160);
    } catch (e) {}
  };

  window.launchConfetti = function() {
    const colors = ['#facc15', '#22c55e', '#3b82f6', '#ec4899', '#f97316'];
    for (let i = 0; i < 36; i++) {
      const d = document.createElement('div');
      d.className = 'confetti';
      d.style.left = (Math.random() * 100) + 'vw';
      d.style.background = colors[i % colors.length];
      d.style.animationDuration = (1.5 + Math.random() * 1.2) + 's';
      document.body.appendChild(d);
      setTimeout(function() { d.remove(); }, 3000);
    }
  };

  window.showModal = function(title, html) {
    const t = byId('modal-title');
    const b = byId('modal-body');
    const m = byId('modal-backdrop');
    if (t) t.textContent = title;
    if (b) b.innerHTML = html;
    if (m) m.classList.add('open');
  };

  window.closeModal = function() {
    const m = byId('modal-backdrop');
    if (m) m.classList.remove('open');
  };

  window.showView = function(id) {
    document.querySelectorAll('.view').forEach(function(v) {
      v.classList.remove('active');
    });
    const target = byId(id);
    if (target) target.classList.add('active');
    window.refreshDashboard();
  };

  window.refreshDashboard = function() {
    const s = window.APP_STATE;
    const starsMap = s.levelStars || {};
    const completed = Object.keys(starsMap).filter(function(k) { return Number(k) >= 1 && Number(k) <= 100 && starsMap[k] >= 1; }).length;
    const totalStars = Object.keys(starsMap).reduce(function(acc, k) {
      return acc + (Number(starsMap[k]) || 0);
    }, 0);

    if (byId('dash-xp')) byId('dash-xp').textContent = '⭐ ' + s.xp + ' XP';
    if (byId('dash-coins')) byId('dash-coins').textContent = '🪙 ' + s.coins;
    if (byId('wq-stars')) byId('wq-stars').textContent = '⭐ ' + totalStars;
    if (byId('wq-coins')) byId('wq-coins').textContent = '🪙 ' + s.coins;
    if (byId('profile-name')) byId('profile-name').textContent = s.playerName;
    if (byId('profile-badges')) byId('profile-badges').textContent = 'Badges unlocked: ' + s.badges.length;
    if (byId('streak-chip')) byId('streak-chip').textContent = '🔥 ' + s.streak + '-day streak';
    if (byId('wq-prog-text')) byId('wq-prog-text').textContent = completed + ' / 100 levels';
    if (byId('wq-prog-bar')) byId('wq-prog-bar').style.width = Math.min(100, completed) + '%';
  };

  const todayKey = getLocalDayKey();
  if (!window.APP_STATE.lastLogin) {
    window.APP_STATE.lastLogin = todayKey;
    window.APP_STATE.streak = 1;
    saveState();
  } else if (window.APP_STATE.lastLogin !== todayKey) {
    const diff = dayDiff(window.APP_STATE.lastLogin, todayKey);
    if (diff === 1) {
      window.APP_STATE.streak += 1;
    } else if (diff > 1) {
      window.APP_STATE.streak = 1;
    }
    window.APP_STATE.lastLogin = todayKey;
    saveState();
  }

  function bindClick(id, fn) {
    const el = byId(id);
    if (el) el.onclick = fn;
  }

  bindClick('modal-close', window.closeModal);
  bindClick('btn-play-kitchen', function() { window.showView('view-kitchen'); });
  bindClick('btn-kitchen-back', function() { window.showView('view-dashboard'); });
  bindClick('btn-play-word', function() {
    window.showView('view-word');
    if (typeof window.renderWQChapters === 'function') {
      window.renderWQChapters();
    }
  });
  bindClick('btn-word-back', function() { window.showView('view-dashboard'); });

  bindClick('btn-daily-reward', function() {
    const key = getLocalDayKey();
    if (window.APP_STATE.lastDailyClaim === key) {
      window.showModal('Daily Reward', 'You already claimed today\'s reward! Come back tomorrow to keep your ' + window.APP_STATE.streak + '-day streak alive.');
      return;
    }
    const streakBonus = Math.min(50, (window.APP_STATE.streak - 1) * 5);
    const coinsEarned = 50 + streakBonus;
    const xpEarned = 30 + Math.min(30, (window.APP_STATE.streak - 1) * 3);
    window.APP_STATE.lastDailyClaim = key;
    window.APP_STATE.lastLogin = key;
    window.APP_STATE.coins += coinsEarned;
    window.APP_STATE.xp += xpEarned;
    saveState();
    window.refreshDashboard();
    window.launchConfetti();
    window.showModal('Daily Reward Claimed!', 'You earned <strong>+' + coinsEarned + ' Coins</strong> and <strong>+' + xpEarned + ' XP</strong> (includes streak bonus).');
  });

  bindClick('btn-achievements', function() {
    const b = window.APP_STATE.badges || [];
    window.showModal('Achievements', b.length ? b.map(function(x) { return '<p>🏅 ' + x + '</p>'; }).join('') : 'Complete Word Quest levels to unlock badges!');
  });

  bindClick('btn-settings', function() {
    window.showModal('Settings',
      '<p><label><input type="checkbox" id="chk-sound" ' + (window.APP_STATE.sound ? 'checked' : '') + '/> Sound Effects</label></p>' +
      '<p><button class="btn-sec" id="btn-validate-wq">Validate 100 Levels</button></p>' +
      '<p><button class="btn-sec" id="btn-reset-wq">Reset Word Quest Progress</button></p>'
    );
    const chk = byId('chk-sound');
    if (chk) chk.onchange = function(e) { window.APP_STATE.sound = e.target.checked; saveState(); };
    const valBtn = byId('btn-validate-wq');
    if (valBtn && typeof window.validateWordQuestLevels === 'function') {
      valBtn.onclick = function() {
        const res = window.validateWordQuestLevels();
        window.showModal('Level Validation', '<p>Chapters: <strong>' + res.chapterCount + '/10</strong></p><p>Levels: <strong>' + res.levelCount + '/100</strong></p><p>Issues: <strong>' + res.errors.length + '</strong></p>' + (res.errors.length ? '<pre>' + res.errors.slice(0, 8).join('\n') + '</pre>' : '<p>All 100 levels passed validation.</p>'));
      };
    }
    const rstBtn = byId('btn-reset-wq');
    if (rstBtn) {
      rstBtn.onclick = function() {
        if (confirm('Reset all Word Quest levels, stars, XP, and review items?')) {
          window.APP_STATE.unlockedLevel = 1;
          window.APP_STATE.levelStars = {};
          window.APP_STATE.bestScores = {};
          window.APP_STATE.levelRewardsClaimed = {};
          window.APP_STATE.wrongReview = [];
          window.APP_STATE.badges = [];
          window.APP_STATE.xp = 0;
          saveState();
          window.refreshDashboard();
          window.closeModal();
        }
      };
    }
  });

  bindClick('btn-help', function() {
    window.showModal('How to Play',
      '<p><strong>Crazy Kitchen 3D:</strong> Tap Play to launch your kitchen game in its own isolated container.</p>' +
      '<p><strong>Word Quest:</strong> 100 levels across 10 chapters. Replaying completed levels preserves your best stars/score without farming infinite coins or XP.</p>'
    );
  });

  window.refreshDashboard();
})();

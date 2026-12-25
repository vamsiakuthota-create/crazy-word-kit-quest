(function() {
  const STORAGE_KEY = 'ck_wq_app_v1';
  const defaultState = {
    xp: 0,
    coins: 100,
    streak: 1,
    lastLogin: '',
    sound: true,
    playerName: 'Player 1',
    unlockedLevel: 1,
    levelStars: {},
    bestScores: {},
    wrongReview: [],
    badges: []
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? Object.assign({}, defaultState, JSON.parse(raw)) : Object.assign({}, defaultState);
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
    for (let i = 0; i < 40; i++) {
      const d = document.createElement('div');
      d.className = 'confetti';
      d.style.left = (Math.random() * 100) + 'vw';
      d.style.background = colors[i % colors.length];
      d.style.animationDuration = (1.6 + Math.random() * 1.4) + 's';
      document.body.appendChild(d);
      setTimeout(function() { d.remove(); }, 3200);
    }
  };

  window.showModal = function(title, html) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = html;
    document.getElementById('modal-backdrop').classList.add('open');
  };

  document.getElementById('modal-close').onclick = function() {
    document.getElementById('modal-backdrop').classList.remove('open');
  };

  window.showView = function(id) {
    document.querySelectorAll('.view').forEach(function(v) {
      v.classList.remove('active');
    });
    document.getElementById(id).classList.add('active');
    window.refreshDashboard();
  };

  window.refreshDashboard = function() {
    const s = window.APP_STATE;
    const completed = Object.keys(s.levelStars).length;
    const totalStars = Object.values(s.levelStars).reduce(function(a, b) { return a + b; }, 0);
    document.getElementById('dash-xp').textContent = '⭐ ' + s.xp + ' XP';
    document.getElementById('dash-coins').textContent = '🪙 ' + s.coins;
    document.getElementById('wq-stars').textContent = '⭐ ' + totalStars;
    document.getElementById('wq-coins').textContent = '🪙 ' + s.coins;
    document.getElementById('profile-name').textContent = s.playerName;
    document.getElementById('profile-badges').textContent = 'Badges unlocked: ' + s.badges.length;
    document.getElementById('streak-chip').textContent = '🔥 ' + s.streak + '-day streak';
    document.getElementById('wq-prog-text').textContent = completed + ' / 100 levels';
    document.getElementById('wq-prog-bar').style.width = Math.min(100, completed) + '%';
  };

  const today = new Date().toISOString().slice(0, 10);
  if (window.APP_STATE.lastLogin && window.APP_STATE.lastLogin !== today) {
    const diff = (new Date(today) - new Date(window.APP_STATE.lastLogin)) / 86400000;
    window.APP_STATE.streak = diff === 1 ? window.APP_STATE.streak + 1 : 1;
  }

  document.getElementById('btn-play-kitchen').onclick = function() {
    window.showView('view-kitchen');
  };
  document.getElementById('btn-kitchen-back').onclick = function() {
    window.showView('view-dashboard');
  };
  document.getElementById('btn-play-word').onclick = function() {
    window.showView('view-word');
    if (typeof window.renderWQChapters === 'function') {
      window.renderWQChapters();
    }
  };
  document.getElementById('btn-word-back').onclick = function() {
    window.showView('view-dashboard');
  };

  document.getElementById('btn-daily-reward').onclick = function() {
    if (window.APP_STATE.lastLogin === today) {
      window.showModal('Daily Reward', 'You already claimed today\'s reward! Come back tomorrow to keep your streak alive.');
      return;
    }
    window.APP_STATE.lastLogin = today;
    window.APP_STATE.coins += 50;
    window.APP_STATE.xp += 30;
    saveState();
    window.refreshDashboard();
    window.launchConfetti();
    window.showModal('Daily Reward Claimed!', 'You earned <strong>+50 Coins</strong> and <strong>+30 XP</strong>!');
  };

  document.getElementById('btn-achievements').onclick = function() {
    const b = window.APP_STATE.badges;
    window.showModal('Achievements', b.length ? b.map(function(x) { return '<p>🏅 ' + x + '</p>'; }).join('') : 'Complete Word Quest levels to unlock badges!');
  };

  document.getElementById('btn-settings').onclick = function() {
    window.showModal('Settings',
      '<p><label><input type="checkbox" id="chk-sound" ' + (window.APP_STATE.sound ? 'checked' : '') + '/> Sound Effects</label></p>' +
      '<p><button class="btn-sec" id="btn-reset-wq">Reset Word Quest Progress</button></p>'
    );
    document.getElementById('chk-sound').onchange = function(e) {
      window.APP_STATE.sound = e.target.checked;
      saveState();
    };
    document.getElementById('btn-reset-wq').onclick = function() {
      if (confirm('Reset all Word Quest levels, stars, and XP?')) {
        window.APP_STATE.unlockedLevel = 1;
        window.APP_STATE.levelStars = {};
        window.APP_STATE.xp = 0;
        window.APP_STATE.wrongReview = [];
        saveState();
        window.refreshDashboard();
        document.getElementById('modal-backdrop').classList.remove('open');
      }
    };
  };

  document.getElementById('btn-help').onclick = function() {
    window.showModal('How to Play',
      '<p><strong>Crazy Kitchen 3D:</strong> Tap Play to launch your existing kitchen game in its own isolated container.</p>' +
      '<p><strong>Word Quest:</strong> Complete 100 unique levels across 10 chapters. Every answer includes an explanation and example sentence. Earn stars, XP, coins, and unlock Endless Mode after Level 100.</p>'
    );
  };

  window.refreshDashboard();
})();

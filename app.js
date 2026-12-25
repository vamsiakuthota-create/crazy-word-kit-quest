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
    levelStars: {},      // { "1": 3 }
    bestScores: {},      // { "1": 3 }
    wrongReview: [],     // saved wrong questions
    badges: []
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...defaultState, ...JSON.parse(raw) } : { ...defaultState };
    } catch { return { ...defaultState }; }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(window.APP_STATE)); } catch {}
  }

  window.APP_STATE = loadState();
  window.saveAppState = saveState;

  // Web Audio API subtle chime
  window.playBeep = function(type = 'ok') {
    if (!window.APP_STATE.sound) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === 'ok' ? 'triangle' : 'sawtooth';
      osc.frequency.value = type === 'ok' ? 620 : 210;
      gain.gain.value = 0.08;
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start();
      setTimeout(() => { osc.stop(); ctx.close(); }, 160);
    } catch {}
  };

  window.launchConfetti = function() {
    const colors = ['#facc15', '#22c55e', '#3b82f6', '#ec4899', '#f97316'];
    for (let i = 0; i < 40; i++) {
      const d = document.createElement('div');
      d.className = 'confetti';
      d.style.left = Math.random() * 100 + 'vw';
      d.style.background = colors[i % colors.length];
      d.style.animationDuration = (1.6 + Math.random() * 1.4) + 's';
      document.body.appendChild(d);
      setTimeout(() => d.remove(), 3200);
    }
  };

  window.showModal = function(title, html) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = html;
    document.getElementById('modal-backdrop').classList.add('open');
  };

  document.getElementById('modal-close').onclick = () =>
    document.getElementById('modal-backdrop').classList.remove('open');

  window.showView = function(id) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    window.refreshDashboard();
  };

  window.refreshDashboard = function() {
    const s = window.APP_STATE;
    const completed = Object.keys(s.levelStars).length;
    const totalStars = Object.values(s.levelStars).reduce((a, b) => a + b, 0);
    document.getElementById('dash-xp').textContent = `⭐ ${s.xp} XP`;
    document.getElementById('dash-coins').textContent = `🪙 ${s.coins}`;
    document.getElementById('wq-stars').textContent = `⭐ ${totalStars}`;
    document.getElementById('wq-coins').textContent = `🪙 ${s.coins}`;
    document.getElementById('profile-name').textContent = s.playerName;
    document.getElementById('profile-badges').textContent = `Badges unlocked: ${s.badges.length}`;
    document.getElementById('streak-chip').textContent = `🔥 ${s.streak}-day streak`;
    document.getElementById('wq-prog-text').textContent = `${completed} / 100 levels`;
    document.getElementById('wq-prog-bar').style.width = `${Math.min(100, completed)}%`;
  };

  // Daily login check
  const today = new Date().toISOString().slice(0, 10);
  if (window.APP_STATE.lastLogin && window.APP_STATE.lastLogin !== today) {
    const diff = (new Date(today) - new Date(window.APP_STATE.lastLogin)) / 86400000;
    window.APP_STATE.streak = diff === 1 ? window.APP_STATE.streak + 1 : 1;
  }

  document.getElementById('btn-play-kitchen').onclick = () => window.showView('view-kitchen');
  document.getElementById('btn-kitchen-back').onclick = () => window.showView('view-dashboard');
  document.getElementById('btn-play-word').onclick = () => {
    window.showView('view-word');
    window.renderWQChapters();
  };
  document.getElementById('btn-word-back').onclick = () => window.showView('view-dashboard');

  document.getElementById('btn-daily-reward').onclick = () => {
    if (window.APP_STATE.lastLogin === today) {
      window.showModal('Daily Reward', 'You already claimed today's reward! Come back tomorrow to keep your streak alive.');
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

  document.getElementById('btn-achievements').onclick = () => {
    const b = window.APP_STATE.badges;
    window.showModal('Achievements', b.length ? b.map(x => `<p>🏅 ${x}</p>`).join('') : 'Complete Word Quest levels to unlock badges!');
  };

  document.getElementById('btn-settings').onclick = () => {
    window.showModal('Settings', `
      <p><label><input type="checkbox" id="chk-sound" ${window.APP_STATE.sound ? 'checked' : ''}/> Sound Effects</label></p>
      <p><button class="btn-sec" id="btn-reset-wq">Reset Word Quest Progress</button></p>
    `);
    document.getElementById('chk-sound').onchange = (e) => {
      window.APP_STATE.sound = e.target.checked; saveState();
    };
    document.getElementById('btn-reset-wq').onclick = () => {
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

  document.getElementById('btn-help').onclick = () => {
    window.showModal('How to Play', `
      <p><strong>Crazy Kitchen 3D:</strong> Tap Play to launch your existing kitchen game in its own isolated container.</p>
      <p><strong>Word Quest:</strong> Complete 100 unique levels across 10 chapters. Every answer includes an explanation and example sentence. Earn stars, XP, coins, and unlock Endless Mode after Level 100.</p>
    `);
  };

  window.refreshDashboard();
})();

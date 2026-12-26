(function () {
  'use strict';
  const STORAGE_KEY = 'CK_WQ_APP_STATE_V1';
  const LEGACY_KEYS = ['crazy_kitchen_word_quest_state', 'CK_WQ_STATE'];
  const $ = (id) => document.getElementById(id);

  const BADGES = [
    { id: 'first_star', icon: '⭐', name: 'First Spark', desc: 'Earn your first Word Quest star' },
    { id: 'streak_3', icon: '🔥', name: 'On Fire', desc: 'Reach a 3-day login streak' },
    { id: 'levels_10', icon: '📚', name: 'Bookworm', desc: 'Complete 10 Word Quest levels' },
    { id: 'levels_50', icon: '🚀', name: 'Word Explorer', desc: 'Complete 50 Word Quest levels' },
    { id: 'coins_300', icon: '🪙', name: 'Treasure Hunter', desc: 'Collect 300 coins' },
    { id: 'mini_master', icon: '🧩', name: 'Puzzle Pro', desc: 'Play all 6 Word Quest mini-games' }
  ];

  function todayStr() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function defaultState() {
    return {
      playerName: 'Player 1',
      xp: 0,
      coins: 100,
      streak: 1,
      lastLoginDate: todayStr(),
      lastDailyRewardDate: '',
      lastDailyChallengeDate: '',
      unlockedLevel: 1,
      levelStars: {},
      bestScores: {},
      levelRewardsClaimed: {},
      wrongReview: [],
      badges: [],
      modesPlayed: {},
      soundEnabled: true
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
      st.wrongReview = Array.isArray(st.wrongReview) ? st.wrongReview : [];
      st.badges = Array.isArray(st.badges) ? st.badges : [];
      st.modesPlayed = st.modesPlayed && typeof st.modesPlayed === 'object' ? st.modesPlayed : {};
      st.xp = Number.isFinite(+st.xp) ? +st.xp : 0;
      st.coins = Number.isFinite(+st.coins) ? +st.coins : 100;
      st.unlockedLevel = Math.max(1, Math.min(365, parseInt(st.unlockedLevel, 10) || 1));

      const today = todayStr();
      if (st.lastLoginDate && st.lastLoginDate !== today) {
        const prev = new Date(st.lastLoginDate + 'T00:00:00');
        const curr = new Date(today + 'T00:00:00');
        const diffDays = Math.round((curr - prev) / 86400000);
        st.streak = diffDays === 1 ? (st.streak || 1) + 1 : 1;
        st.lastLoginDate = today;
      }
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
    const colors = ['#ff6b9d', '#fde047', '#38bdf8', '#4ade80', '#c084fc'];
    for (let i = 0; i < 30; i++) {
      const el = document.createElement('div');
      el.className = 'confetti-piece';
      el.style.left = Math.random() * 100 + 'vw';
      el.style.background = colors[i % colors.length];
      el.style.setProperty('--drift', (Math.random() * 180 - 90) + 'px');
      el.style.setProperty('--dur', (1.3 + Math.random() * 1.1) + 's');
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 2600);
    }
  };

  function evaluateBadges() {
    const st = window.APP_STATE;
    const totalStars = Object.values(st.levelStars).reduce((a, b) => a + (+b || 0), 0);
    const doneCount = Object.values(st.levelStars).filter((v) => (+v || 0) > 0).length;
    const grant = (id) => { if (!st.badges.includes(id)) st.badges.push(id); };
    if (totalStars >= 1) grant('first_star');
    if ((st.streak || 0) >= 3) grant('streak_3');
    if (doneCount >= 10) grant('levels_10');
    if (doneCount >= 50) grant('levels_50');
    if ((st.coins || 0) >= 300) grant('coins_300');
    if (Object.keys(st.modesPlayed).length >= 6) grant('mini_master');
  }

  function showView(id) {
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    const target = $(id);
    if (target) target.classList.add('active');
    window.playSfx('click');
  }

  function openModal(title, html) {
    $('modal-title').textContent = title;
    $('modal-body').innerHTML = html;
    $('modal-backdrop').classList.add('open');
  }

  function closeModal() {
    $('modal-backdrop').classList.remove('open');
  }

  window.refreshDashboard = function () {
    evaluateBadges();
    window.saveAppState();
    const st = window.APP_STATE;
    const totalStars = Object.values(st.levelStars).reduce((a, b) => a + (+b || 0), 0);
    const doneCount = Object.values(st.levelStars).filter((v) => (+v || 0) > 0).length;
    if ($('profile-name')) $('profile-name').textContent = st.playerName || 'Player 1';
    if ($('profile-badges')) $('profile-badges').textContent = 'Badges unlocked: ' + st.badges.length + ' / ' + BADGES.length;
    if ($('streak-chip')) $('streak-chip').textContent = '🔥 ' + (st.streak || 1) + '-day streak';
    if ($('dash-xp')) $('dash-xp').textContent = '⭐ ' + (st.xp || 0) + ' XP';
    if ($('dash-coins')) $('dash-coins').textContent = '🪙 ' + (st.coins || 0);
    if ($('wq-stars')) $('wq-stars').textContent = '⭐ ' + totalStars;
    if ($('wq-coins')) $('wq-coins').textContent = '🪙 ' + (st.coins || 0);
    if ($('wq-prog-text')) $('wq-prog-text').textContent = doneCount + ' / 365 levels';
    if ($('wq-prog-bar')) $('wq-prog-bar').style.width = (doneCount / 365 * 100) + '%';
  };

  function bindEvents() {
    $('btn-play-kitchen').onclick = () => showView('view-kitchen');
    $('btn-kitchen-back').onclick = () => { showView('view-dashboard'); window.refreshDashboard(); };
    $('btn-play-word').onclick = () => {
      showView('view-word');
      if (typeof window.renderWQChapters === 'function') window.renderWQChapters();
    };
    $('btn-word-back').onclick = () => { showView('view-dashboard'); window.refreshDashboard(); };

    $('modal-close').onclick = closeModal;
    $('modal-backdrop').onclick = (e) => { if (e.target === $('modal-backdrop')) closeModal(); };

    $('btn-daily-reward').onclick = () => {
      const st = window.APP_STATE;
      const today = todayStr();
      if (st.lastDailyRewardDate === today) {
        openModal('🎁 Daily Reward', '<p>Already claimed today! Come back tomorrow to grow your <strong>' + st.streak + '-day streak</strong>.</p>');
        return;
      }
      const bonusCoins = 50 + Math.min(100, (st.streak || 1) * 10);
      const bonusXp = 35;
      st.lastDailyRewardDate = today;
      st.coins = (st.coins || 0) + bonusCoins;
      st.xp = (st.xp || 0) + bonusXp;
      window.playSfx('win');
      window.launchConfetti();
      window.refreshDashboard();
      openModal('🎁 Daily Reward Claimed!', '<p>You earned <strong>+' + bonusCoins + ' coins</strong> and <strong>+' + bonusXp + ' XP</strong>.</p>');
    };

    $('btn-achievements').onclick = () => {
      const st = window.APP_STATE;
      const cards = BADGES.map((b) => {
        const unlocked = st.badges.includes(b.id);
        return '<div class="badge-item ' + (unlocked ? 'unlocked' : 'locked') + '"><div style="font-size:1.7rem">' + b.icon + '</div><strong>' + b.name + '</strong><div style="font-size:0.78rem;margin-top:4px">' + b.desc + '</div></div>';
      }).join('');
      openModal('🏆 Achievements', '<div class="badge-grid">' + cards + '</div>');
    };

    $('btn-settings').onclick = () => {
      const st = window.APP_STATE;
      openModal('⚙️ Settings', `
        <label><strong>Player Name</strong></label>
        <input id="input-player-name" type="text" value="${(st.playerName || 'Player 1').replace(/"/g, '&quot;')}" maxlength="24" />
        <label style="display:flex;align-items:center;gap:8px;margin-top:6px">
          <input id="input-sound" type="checkbox" ${st.soundEnabled ? 'checked' : ''} /> Sound Effects
        </label>
        <div style="display:flex;gap:10px;margin-top:10px;flex-wrap:wrap">
          <button id="save-settings" class="btn-sec">Save</button>
          <button id="reset-progress" class="btn-sec">Reset Progress</button>
        </div>
      `);
      $('save-settings').onclick = () => {
        st.playerName = ($('input-player-name').value || 'Player 1').trim();
        st.soundEnabled = $('input-sound').checked;
        window.refreshDashboard();
        closeModal();
      };
      $('reset-progress').onclick = () => {
        window.APP_STATE = defaultState();
        window.saveAppState();
        window.refreshDashboard();
        closeModal();
      };
    };

    $('btn-help').onclick = () => {
      openModal('❓ How to Play', `
        <p><strong>🍳 Crazy Kitchen 3D:</strong> Opens your existing restaurant simulation inside the frame. Use <em>← Dashboard</em> anytime to return.</p>
        <p><strong>🧩 Word Quest:</strong> 365 daily levels across 6 playable puzzle modes — Crossword, Word Search, Word Connect, Word Scramble, Picture Quiz, and Missing Letters.</p>
      `);
    };
  }

  window.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    window.refreshDashboard();
  });
})();

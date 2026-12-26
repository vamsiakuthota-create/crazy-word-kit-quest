(function () {
  'use strict';

  const STORAGE_KEY = 'CK_WQ_APP_STATE_V2';
  const LEGACY_KEYS = ['CK_WQ_APP_STATE_V1', 'crazy_kitchen_word_quest_state', 'CK_WQ_STATE'];
  const $ = (id) => document.getElementById(id);

  const BADGES = [
    { id: 'first_win', name: 'First Spark', desc: 'Complete your first Word Quest level' },
    { id: 'mode_trio', name: 'Mode Hopper', desc: 'Play at least 3 puzzle modes' },
    { id: 'explorer_25', name: 'Trailblazer', desc: 'Complete 25 levels' },
    { id: 'notebook_10', name: 'Lexicon Keeper', desc: 'Save 10 words to your notebook' },
    { id: 'streak_7', name: 'Week Flame', desc: 'Reach a 7-day streak' },
    { id: 'stars_30', name: 'Star Collector', desc: 'Earn 30 total stars' },
    { id: 'chapter_1', name: 'Valley Champion', desc: 'Claim a chapter bonus' },
    { id: 'legend_365', name: 'Arena Legend', desc: 'Complete all 365 levels' }
  ];

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function defaultState() {
    return {
      version: 2,
      storageNotice: 'local-only',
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
      chapterBonusesClaimed: {},
      learnedWords: [],
      favouriteWords: [],
      wrongReview: [],
      badges: [],
      modesPlayed: {},
      modeCounts: {},
      attemptsTotal: 0,
      attemptsCorrect: 0,
      soundEnabled: true,
      reducedMotion: false
    };
  }

  function loadState() {
    let parsed = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || LEGACY_KEYS.map((k) => localStorage.getItem(k)).find(Boolean);
      if (raw) parsed = JSON.parse(raw);
    } catch (_) {}
    const st = Object.assign(defaultState(), parsed && typeof parsed === 'object' ? parsed : {});
    st.levelStars = st.levelStars && typeof st.levelStars === 'object' ? st.levelStars : {};
    st.bestScores = st.bestScores && typeof st.bestScores === 'object' ? st.bestScores : {};
    st.levelRewardsClaimed = st.levelRewardsClaimed && typeof st.levelRewardsClaimed === 'object' ? st.levelRewardsClaimed : {};
    st.chapterBonusesClaimed = st.chapterBonusesClaimed && typeof st.chapterBonusesClaimed === 'object' ? st.chapterBonusesClaimed : {};
    st.learnedWords = Array.isArray(st.learnedWords) ? st.learnedWords : [];
    st.favouriteWords = Array.isArray(st.favouriteWords) ? st.favouriteWords : [];
    st.wrongReview = Array.isArray(st.wrongReview) ? st.wrongReview : [];
    st.badges = Array.isArray(st.badges) ? st.badges : [];
    st.modesPlayed = st.modesPlayed && typeof st.modesPlayed === 'object' ? st.modesPlayed : {};
    st.modeCounts = st.modeCounts && typeof st.modeCounts === 'object' ? st.modeCounts : {};
    st.xp = Math.max(0, Number(st.xp) || 0);
    st.coins = Math.max(0, Number(st.coins) || 100);
    st.unlockedLevel = Math.max(1, Math.min(365, parseInt(st.unlockedLevel, 10) || 1));

    const today = todayStr();
    if (st.lastLoginDate && st.lastLoginDate !== today) {
      const diff = Math.round((new Date(today + 'T00:00:00') - new Date(st.lastLoginDate + 'T00:00:00')) / 86400000);
      st.streak = diff === 1 ? (st.streak || 1) + 1 : 1;
      st.lastLoginDate = today;
    }
    st.bestStreak = Math.max(st.bestStreak || 1, st.streak || 1);
    return st;
  }

  window.APP_STATE = loadState();
  window.saveAppState = function () {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(window.APP_STATE)); } catch (_) {}
  };

  window.playSfx = function (kind) {
    const st = window.APP_STATE;
    if (!st || !st.soundEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!window.__wqAudio) window.__wqAudio = new Ctx();
      const ctx = window.__wqAudio;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      const freq = { ok: [620, 880], bad: [240, 160], win: [523, 784], click: [420, 480] }[kind] || [420, 480];
      osc.type = kind === 'bad' ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq[0], now);
      osc.frequency.exponentialRampToValueAtTime(freq[1], now + 0.14);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    } catch (_) {}
  };

  window.launchConfetti = function () {
    const st = window.APP_STATE;
    if (st && st.reducedMotion) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#22d3ee', '#8b5cf6', '#facc15', '#34d399'];
    for (let i = 0; i < 20; i++) {
      const el = document.createElement('div');
      el.className = 'confetti-piece';
      el.style.left = Math.random() * 100 + 'vw';
      el.style.background = colors[i % colors.length];
      el.style.setProperty('--drift', (Math.random() * 140 - 70) + 'px');
      el.style.setProperty('--dur', (1.1 + Math.random() * 0.7) + 's');
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 2000);
    }
  };

  window.recordVocabOutcome = function (word, ok) {
    if (!word) return;
    const st = window.APP_STATE;
    st.attemptsTotal = (st.attemptsTotal || 0) + 1;
    if (ok) {
      st.attemptsCorrect = (st.attemptsCorrect || 0) + 1;
      if (!st.learnedWords.includes(word)) st.learnedWords.push(word);
      st.wrongReview = st.wrongReview.filter((w) => w !== word);
    } else if (!st.wrongReview.includes(word)) {
      st.wrongReview.push(word);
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

  function evaluateBadges() {
    const st = window.APP_STATE;
    const starsArr = Object.values(st.levelStars).map((v) => +v || 0);
    const done = starsArr.filter((v) => v > 0).length;
    const totalStars = starsArr.reduce((a, b) => a + b, 0);
    const modesCount = Object.keys(st.modesPlayed || {}).length;
    const nbCount = new Set([...st.learnedWords, ...st.favouriteWords]).size;
    const grant = (id) => { if (!st.badges.includes(id)) st.badges.push(id); };
    if (done >= 1) grant('first_win');
    if (modesCount >= 3) grant('mode_trio');
    if (done >= 25) grant('explorer_25');
    if (nbCount >= 10) grant('notebook_10');
    if ((st.streak || 0) >= 7) grant('streak_7');
    if (totalStars >= 30) grant('stars_30');
    if (Object.keys(st.chapterBonusesClaimed).length >= 1) grant('chapter_1');
    if (done >= 365) grant('legend_365');
  }

  function rankForXp(xp) {
    const ranks = ['Word Apprentice', 'Clue Scout', 'Phrase Crafter', 'Lexicon Knight', 'Puzzle Sage', 'Grand Master'];
    const idx = Math.min(ranks.length - 1, Math.floor(xp / 250));
    const curFloor = idx * 250;
    return { name: ranks[idx], cur: xp - curFloor, span: 250 };
  }

  window.refreshDashboard = function () {
    evaluateBadges();
    window.saveAppState();
    const st = window.APP_STATE;
    const starsArr = Object.values(st.levelStars).map((v) => +v || 0);
    const done = starsArr.filter((v) => v > 0).length;
    const totalStars = starsArr.reduce((a, b) => a + b, 0);
    const rank = rankForXp(st.xp);
    const ch = (window.WQ2_CHAPTERS || []).find((c) => st.unlockedLevel >= c.range[0] && st.unlockedLevel <= c.range[1]) || { id: 1, name: 'Vocabulary Valley' };

    if ($('profile-name')) $('profile-name').textContent = st.playerName || 'Player 1';
    if ($('player-avatar') && !avatarCache.dataUrl) {
      $('player-avatar').textContent = (st.playerName || 'P1').slice(0, 2).toUpperCase();
    }
    if ($('profile-badges')) $('profile-badges').textContent = `${done}/365 levels • ${totalStars} ★ • ${st.badges.length}/${BADGES.length} badges`;
    if ($('streak-chip')) $('streak-chip').textContent = `${st.streak || 1}-day streak`;
    if ($('dash-xp')) $('dash-xp').textContent = `${st.xp} XP`;
    if ($('dash-coins')) $('dash-coins').textContent = `${st.coins}`;
    if ($('dash-level')) $('dash-level').textContent = `Lv. ${st.unlockedLevel}`;
    if ($('xp-rank-label')) $('xp-rank-label').textContent = `Rank: ${rank.name}`;
    if ($('xp-next-label')) $('xp-next-label').textContent = `${rank.cur} / ${rank.span} XP`;
    if ($('dash-xp-bar')) $('dash-xp-bar').style.width = `${Math.min(100, Math.round((rank.cur / rank.span) * 100))}%`;
    if ($('dash-wq-chapter')) $('dash-wq-chapter').textContent = `Chapter ${ch.id} • ${ch.name} • 6 Puzzle Modes`;
    if ($('wq-prog-text')) $('wq-prog-text').textContent = `${done} / 365`;
    if ($('wq-prog-bar')) $('wq-prog-bar').style.width = `${(done / 365) * 100}%`;
    if ($('wq-stars')) $('wq-stars').textContent = `${totalStars} ★`;
    if ($('wq-coins')) $('wq-coins').textContent = `${st.coins}`;
  };

  window.openModal = function (title, html) {
    if (!$('modal-title') || !$('modal-body') || !$('modal-backdrop')) return;
    $('modal-title').textContent = title;
    $('modal-body').innerHTML = html;
    $('modal-backdrop').classList.add('open');
  };

  function closeModal() {
    if ($('modal-backdrop')) $('modal-backdrop').classList.remove('open');
  }

  function showView(id) {
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    if ($(id)) $(id).classList.add('active');
    window.playSfx('click');
  }

  window.openDailyChallengeModal = function () {
    const st = window.APP_STATE;
    const today = todayStr();
    if (st.dailyChallenge.date !== today) {
      st.dailyChallenge = { date: today, completed: false, score: 0, claimed: false };
      window.saveAppState();
    }
    if (st.dailyChallenge.completed && st.dailyChallenge.claimed) {
      window.openModal('Daily 5-Question Challenge', `<p>Completed for today with <strong>${st.dailyChallenge.score}/5</strong>. Come back tomorrow for new riddles.</p>`);
      return;
    }
    const qs = typeof window.getWQ2DailyQuestions === 'function' ? window.getWQ2DailyQuestions(today) : [];
    let idx = 0, score = 0;
    const renderQ = () => {
      const q = qs[idx];
      if (!q) {
        st.dailyChallenge.completed = true;
        st.dailyChallenge.score = score;
        const xpGain = 50 + score * 15;
        const coinGain = 30 + score * 10;
        if (!st.dailyChallenge.claimed) {
          st.dailyChallenge.claimed = true;
          st.xp += xpGain;
          st.coins += coinGain;
        }
        window.playSfx('win');
        window.launchConfetti();
        window.refreshDashboard();
        window.openModal('Daily Challenge Complete', `<p>Score: <strong>${score}/5</strong></p><p>Earned <strong>+${xpGain} XP</strong> and <strong>+${coinGain} coins</strong>.</p>`);
        return;
      }
      window.openModal(`Daily Challenge (${idx + 1}/5)`, `
        <p><strong>${q.prompt}</strong></p>
        <div class="choice-grid">
          ${q.options.map((o) => {
            const safe = String(o).replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
            return `<button class="choice-btn dc-opt" data-o="${safe}">${safe}</button>`;
          }).join('')}
        </div>
      `);
      document.querySelectorAll('.dc-opt').forEach((btn) => {
        btn.onclick = () => {
          const ok = btn.dataset.o === q.answer;
          if (ok) { score += 1; window.playSfx('ok'); } else { window.playSfx('bad'); }
          window.recordVocabOutcome(q.entry.word, ok);
          idx += 1;
          renderQ();
        };
      });
    };
    renderQ();
  };

  function bindEvents() {
    $('btn-play-kitchen').onclick = () => showView('view-kitchen');
    $('btn-kitchen-back').onclick = () => { showView('view-dashboard'); window.refreshDashboard(); };
    $('btn-play-word').onclick = () => {
      showView('view-word');
      if (typeof window.renderWQ2Home === 'function') window.renderWQ2Home();
    };
    $('btn-word-back').onclick = () => { showView('view-dashboard'); window.refreshDashboard(); };
    $('btn-daily-challenge').onclick = window.openDailyChallengeModal;

    $('btn-daily-reward').onclick = () => {
      const st = window.APP_STATE;
      const today = todayStr();
      if (st.lastDailyRewardDate === today) {
        window.openModal('Daily Reward', `<p>Already claimed today. Streak: <strong>${st.streak} days</strong>.</p>`);
        return;
      }
      const bonus = st.streak % 7 === 0 ? 120 : 0;
      const coins = 50 + Math.min(80, st.streak * 10) + bonus;
      const xp = 35 + (bonus ? 40 : 0);
      st.lastDailyRewardDate = today;
      st.coins += coins;
      st.xp += xp;
      window.playSfx('win');
      window.launchConfetti();
      window.refreshDashboard();
      window.openModal('Daily Reward Claimed', `<p>Earned <strong>+${coins} coins</strong> and <strong>+${xp} XP</strong>.</p>`);
    };

    $('btn-profile').onclick = () => {
      const st = window.APP_STATE;
      const done = Object.values(st.levelStars).filter((v) => (+v || 0) > 0).length;
      const acc = st.attemptsTotal > 0 ? Math.round((st.attemptsCorrect / st.attemptsTotal) * 100) : 100;
      window.openModal('Player Statistics', `
        <div class="stat-grid">
          <div class="stat-box"><strong>${st.xp}</strong><span>XP</span></div>
          <div class="stat-box"><strong>${st.coins}</strong><span>Coins</span></div>
          <div class="stat-box"><strong>${done}/365</strong><span>Levels</span></div>
          <div class="stat-box"><strong>${st.streak}d</strong><span>Streak</span></div>
          <div class="stat-box"><strong>${acc}%</strong><span>Accuracy</span></div>
          <div class="stat-box"><strong>${new Set([...st.learnedWords, ...st.favouriteWords]).size}</strong><span>Notebook</span></div>
        </div>
        <p class="muted">Progress is stored locally in this browser (localStorage). No online leaderboard or cloud sync is active.</p>
      `);
    };

    $('btn-achievements').onclick = () => {
      const st = window.APP_STATE;
      window.openModal('Achievements', `
        <div class="badge-grid">
          ${BADGES.map((b) => `<div class="badge-card ${st.badges.includes(b.id) ? '' : 'locked'}"><strong>${b.name}</strong><div class="muted">${b.desc}</div></div>`).join('')}
        </div>
      `);
    };

    $('btn-settings').onclick = () => {
      const st = window.APP_STATE;
      window.openModal('Settings', `
        <label>Player Name</label>
        <input id="set-name" type="text" value="${(st.playerName || 'Player 1').replace(/"/g, '&quot;')}" style="width:100%;padding:10px;border-radius:10px;border:1px solid #475569;background:#0b1224;color:#fff;margin:6px 0 12px" />
        <label style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><input id="set-sfx" type="checkbox" ${st.soundEnabled ? 'checked' : ''} /> Sound Effects</label>
        <label style="display:flex;gap:8px;align-items:center;margin-bottom:14px"><input id="set-motion" type="checkbox" ${st.reducedMotion ? 'checked' : ''} /> Reduced Motion</label>
        <div class="action-row">
          <button id="set-save" class="btn-gold">Save</button>
          <button id="set-reset" class="btn-ghost">Reset Local Progress</button>
        </div>
      `);
      $('set-save').onclick = () => {
        st.playerName = ($('set-name').value || 'Player 1').trim().slice(0, 24);
        st.soundEnabled = $('set-sfx').checked;
        st.reducedMotion = $('set-motion').checked;
        window.refreshDashboard();
        if ($('view-word') && $('view-word').classList.contains('active') && typeof window.renderWQ2Home === 'function') {
          window.renderWQ2Home();
        }
        closeModal();
      };
      $('set-reset').onclick = () => {
        if (!window.confirm('Reset all local XP, coins, stars, and notebook data?')) return;
        window.APP_STATE = defaultState();
        window.saveAppState();
        window.refreshDashboard();
        closeModal();
      };
    };

    $('btn-help').onclick = () => {
      window.openModal('How to Play', `
        <p><strong>Crazy Kitchen:</strong> Preserved independent restaurant game.</p>
        <p><strong>Word Quest 2.0:</strong> 365 levels across 8 chapters and 6 puzzle modes: Crossword Quest, Word Hunter, Word Connect, Word Detective, Sentence Master, and Word Categories.</p>
      `);
    };

    $('modal-close').onclick = closeModal;
    $('modal-backdrop').onclick = (e) => { if (e.target === $('modal-backdrop')) closeModal(); };
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('modal-backdrop').classList.contains('open')) closeModal(); });
  }

  function initApp() {
    if (window.__wqAppInited) return;
    window.__wqAppInited = true;
    bindEvents();
    if ($('btn-avatar')) $('btn-avatar').onclick = window.openAvatarModal;
    if ($('btn-avatar-edit')) $('btn-avatar-edit').onclick = window.openAvatarModal;
    window.refreshDashboard();
  }
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }

  // IndexedDB local-first avatar storage (never bloats localStorage)
  const AVATAR_DB = 'CK_WQ_AVATAR_DB';
  const AVATAR_STORE = 'avatars';
  const AVATAR_KEY = 'shared_avatar_v1';
  let avatarCache = { dataUrl: '', style: 'default', hat: 'none', frame: 'default', updatedAt: '' };

  function openAvatarDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error('No IndexedDB'));
      const req = indexedDB.open(AVATAR_DB, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(AVATAR_STORE)) req.result.createObjectStore(AVATAR_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function loadAvatarFromDb() {
    try {
      const db = await openAvatarDb();
      return await new Promise((resolve) => {
        const tx = db.transaction(AVATAR_STORE, 'readonly');
        const req = tx.objectStore(AVATAR_STORE).get(AVATAR_KEY);
        req.onsuccess = () => resolve(req.result || avatarCache);
        req.onerror = () => resolve(avatarCache);
      });
    } catch (_) { return avatarCache; }
  }

  async function saveAvatarToDb(payload) {
    avatarCache = Object.assign({}, avatarCache, payload, { updatedAt: new Date().toISOString() });
    try {
      const db = await openAvatarDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(AVATAR_STORE, 'readwrite');
        tx.objectStore(AVATAR_STORE).put(avatarCache, AVATAR_KEY);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {}
  }

  async function deleteAvatarFromDb() {
    avatarCache = { dataUrl: '', style: 'default', hat: 'none', frame: 'default', updatedAt: '' };
    try {
      const db = await openAvatarDb();
      await new Promise((resolve) => {
        const tx = db.transaction(AVATAR_STORE, 'readwrite');
        tx.objectStore(AVATAR_STORE).delete(AVATAR_KEY);
        tx.oncomplete = resolve;
        tx.onerror = () => resolve();
      });
    } catch (_) {}
  }

  window.getSharedAvatar = function () { return avatarCache; };

  function renderFrame(el, role) {
    if (!el) return;
    const av = avatarCache;
    const st = window.APP_STATE || {};
    const hatMap = { chef: '👨‍🍳', explorer: '🧭', crown: '👑', none: '' };
    const hatGlyph = role === 'kitchen' ? '👨‍🍳' : (role === 'wq' ? '🧭' : hatMap[av.hat] || '');
    el.className = 'avatar-frame ' + (el.id === 'avatar-stage-dash' ? '' : 'avatar-frame-sm ') +
      (role === 'kitchen' ? 'frame-chef ' : role === 'wq' ? 'frame-explorer ' : 'frame-default ') +
      (av.style && av.style !== 'default' ? 'style-' + av.style : '');
    const initials = (st.playerName || 'P1').slice(0, 2).toUpperCase();
    const safeUrl = /^data:image\/(jpeg|png|webp|gif);base64,/i.test(av.dataUrl || '') ? av.dataUrl : '';
    const imgHtml = safeUrl
      ? `<img src="${safeUrl}" alt="Player avatar" />`
      : `<div class="${el.id === 'avatar-stage-dash' ? 'avatar-ring' : 'avatar-ring-sm'}">${initials}</div>`;
    const badgeHtml = el.id === 'avatar-stage-dash' ? `<span class="avatar-badge">${role === 'kitchen' ? 'CHEF' : 'HUB'}</span>` : '';
    const hatHtml = hatGlyph ? `<span class="avatar-hat">${hatGlyph}</span>` : '';
    el.innerHTML = hatHtml + imgHtml + badgeHtml;
  }

  window.refreshAvatars = function () {
    renderFrame($('avatar-stage-dash'), 'hub');
    renderFrame($('avatar-stage-wq'), 'wq');
    renderFrame($('avatar-stage-kitchen'), 'kitchen');
    if ($('avatar-style-chip')) {
      const label = avatarCache.dataUrl ? `Photo • ${avatarCache.style}` : 'Default Avatar';
      $('avatar-style-chip').textContent = label;
    }
    if ($('kitchen-avatar-chip')) {
      $('kitchen-avatar-chip').textContent = avatarCache.dataUrl ? 'Chef Photo Active' : 'Chef Hat Ready';
    }
  };

  window.openAvatarModal = function () {
    const av = avatarCache;
    window.openModal('My Game Avatar (Local-First)', `
      <p class="muted">Optional photo stays on your device in IndexedDB. No external upload or face recognition.</p>
      <div class="avatar-preview-stage">
        <div id="av-preview-box" class="avatar-frame avatar-preview-card"></div>
        <div style="flex:1;min-width:200px">
          <label class="btn-ghost" style="display:inline-block;cursor:pointer;margin-bottom:8px">
            Upload / Selfie Photo
            <input id="av-file-input" type="file" accept="image/*" capture="user" style="display:none" />
          </label>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">
            <select id="av-style" style="padding:8px;border-radius:10px;background:#0b1224;color:#fff;border:1px solid #475569">
              <option value="default" ${av.style === 'default' ? 'selected' : ''}>Natural</option>
              <option value="neon" ${av.style === 'neon' ? 'selected' : ''}>Neon Arcade</option>
              <option value="vintage" ${av.style === 'vintage' ? 'selected' : ''}>Explorer Sepia</option>
              <option value="comic" ${av.style === 'comic' ? 'selected' : ''}>Comic Ink</option>
            </select>
            <select id="av-hat" style="padding:8px;border-radius:10px;background:#0b1224;color:#fff;border:1px solid #475569">
              <option value="none" ${av.hat === 'none' ? 'selected' : ''}>No Accessory</option>
              <option value="chef" ${av.hat === 'chef' ? 'selected' : ''}>Chef Hat</option>
              <option value="explorer" ${av.hat === 'explorer' ? 'selected' : ''}>Explorer Compass</option>
              <option value="crown" ${av.hat === 'crown' ? 'selected' : ''}>Arena Crown</option>
            </select>
          </div>
          <div class="action-row" style="justify-content:flex-start">
            <button id="av-save" class="btn-gold" type="button">Save Avatar</button>
            <button id="av-delete" class="btn-ghost" type="button">Delete Photo</button>
          </div>
        </div>
      </div>
    `);
    let draftUrl = av.dataUrl || '';
    const syncPreview = () => {
      const box = $('av-preview-box');
      if (!box) return;
      const stVal = $('av-style').value;
      const hatVal = $('av-hat').value;
      const prev = avatarCache;
      avatarCache = Object.assign({}, prev, { dataUrl: draftUrl, style: stVal, hat: hatVal });
      renderFrame(box, 'hub');
      avatarCache = prev;
    };
    syncPreview();
    $('av-style').onchange = syncPreview;
    $('av-hat').onchange = syncPreview;
    $('av-file-input').onchange = (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!/^image\/(png|jpe?g|webp|gif)$/i.test(file.type || '')) {
        window.openModal('Invalid File', '<p>Please choose a PNG, JPG, WEBP, or GIF image.</p>');
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        window.openModal('File Too Large', '<p>Please choose an image smaller than 8 MB.</p>');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = 256; canvas.height = 256;
          const ctx = canvas.getContext('2d');
          const side = Math.min(img.width, img.height);
          const sx = (img.width - side) / 2;
          const sy = (img.height - side) / 2;
          ctx.drawImage(img, sx, sy, side, side, 0, 0, 256, 256);
          draftUrl = canvas.toDataURL('image/jpeg', 0.84);
          syncPreview();
        };
        img.onerror = () => {
          window.openModal('Image Error', '<p>Could not read that image. Try another photo.</p>');
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    };
    $('av-save').onclick = async () => {
      await saveAvatarToDb({ dataUrl: draftUrl, style: $('av-style').value, hat: $('av-hat').value });
      window.refreshAvatars();
      closeModal();
    };
    $('av-delete').onclick = async () => {
      await deleteAvatarFromDb();
      draftUrl = '';
      window.refreshAvatars();
      closeModal();
    };
  };

  const origRefresh = window.refreshDashboard;
  window.refreshDashboard = function () {
    if (origRefresh) origRefresh();
    window.refreshAvatars();
  };

  async function initAvatar() {
    if ($('btn-avatar')) $('btn-avatar').onclick = window.openAvatarModal;
    if ($('btn-avatar-edit')) $('btn-avatar-edit').onclick = window.openAvatarModal;
    avatarCache = await loadAvatarFromDb();
    window.refreshAvatars();
  }
  // Event delegation fallback so Avatar buttons always work
  document.addEventListener('click', (e) => {
    const t = e.target && e.target.closest ? e.target.closest('#btn-avatar, #btn-avatar-edit') : null;
    if (t && typeof window.openAvatarModal === 'function') {
      e.preventDefault();
      window.openAvatarModal();
    }
  });
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', initAvatar);
  } else {
    initAvatar();
  }

})();

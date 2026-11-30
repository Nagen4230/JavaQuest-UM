/**
 * js/app.js — Main Application Bootstrapper & Event Coordinator
 */
import { store } from './store.js';
import { ApiAdapter } from './api.js';
import { Router } from './router.js';
import { UI } from './ui.js';
import { GameEngine } from './games.js';
import { mountAvatarCustomizer, renderPixelAvatarSVG } from './avatar.js';
import { initEnvironmentControls, applyLanguage } from './features.js';
import { CraftyAssistant } from './assistant.js';
import { initDimensionBackdropObserver } from './dimensions.js';

let isRegisterMode = false;
let currentGame = null;
let allGames = [];

function syncHudAndUser() {
  const state = store.getState();
  const username = state.currentUser;
  const authBtn = document.getElementById('nav-auth-item');
  const outBar = document.getElementById('out-of-hearts-banner');

  document.querySelectorAll('.nav-btn[data-view="dashboard"], .nav-btn[data-view="arena"]').forEach(btn => {
    btn.style.opacity = username ? '1' : '0.55';
    btn.title = username ? '' : 'Sign in to access student tracking';
  });

  if (!username) {
    UI.renderHearts(3, false);
    UI.updateMastery(0, allGames.length || 6);
    document.querySelectorAll('.stat-xp-val').forEach(el => (el.textContent = '0'));
    document.querySelectorAll('.stat-streak-val').forEach(el => (el.textContent = '0 🔥'));
    if (authBtn) authBtn.textContent = 'Login';
    if (outBar) outBar.style.display = 'none';
    return;
  }

  UI.renderHearts(state.hearts ?? 3, false);
  UI.updateMastery((state.completed || []).length, allGames.length || 6);

  document.querySelectorAll('.stat-xp-val').forEach(el => (el.textContent = String(state.xp ?? 0)));
  document.querySelectorAll('.stat-streak-val').forEach(el => (el.textContent = `${state.streak ?? 0} 🔥`));
  document.querySelectorAll('.user-name-display').forEach(el => (el.textContent = username));

  if (authBtn) {
    const miniAvatar = renderPixelAvatarSVG(state.avatar || {}, 22);
    authBtn.innerHTML = `${miniAvatar} <span>${UI.escapeHtml(username.toUpperCase())} (LOGOUT)</span>`;
  }

  if (outBar) {
    outBar.style.display = (state.hearts ?? 3) <= 0 ? 'flex' : 'none';
  }
}

function handleZeroHeartsCreeper() {
  GameEngine.stopTimer();
  const submitBtn = document.getElementById('arena-submit-btn');
  if (submitBtn) submitBtn.disabled = true;

  UI.triggerCreeperExplosion(async () => {
    await refreshDashboard();
    Router.navigate('dashboard');
    applyLanguage(store.getState().lang || 'en');
    const isBm = (store.getState().lang || 'en') === 'bm';
    UI.showToast({
      type: 'error',
      badge: isBm ? '💔 Nyawa Habis!' : '💔 Out of Hearts!',
      message: isBm
        ? 'Minum Posyen Kebangkitan di Pusat Kawalan untuk hidup semula!'
        : 'Drink the Reviving Potion in Command Center to restore all 3 hearts!'
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  UI.init();

  ['currentUser', 'xp', 'hearts', 'streak', 'unlockedStage', 'completed', 'avatar'].forEach(key => {
    store.subscribe(key, () => syncHudAndUser());
  });

  initEnvironmentControls(store, (opts) => UI.showToast(opts));
  CraftyAssistant.init(store);
  initDimensionBackdropObserver();

  mountAvatarCustomizer(
    'voxel-avatar-forge-host',
    store,
    ApiAdapter,
    (badge, message, type = 'success') => {
      UI.showToast({ type, badge, message });
    }
  );

  // Top Navigation Buttons (Strict Auth Guard)
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const view = btn.dataset.view;
      const username = store.getState().currentUser;

      if (!username && view !== 'leaderboard') {
        UI.showExceptionToast(
          'AuthenticationException',
          'Student authentication required to track XP & stage progress. Please sign in or register.'
        );
        Router.navigate('auth');
        applyLanguage(store.getState().lang || 'en');
        return;
      }

      if (view === 'leaderboard') await loadLeaderboard();
      if (view === 'dashboard') await refreshDashboard();
      if (view === 'arena') {
        if ((store.getState().hearts ?? 3) <= 0) {
          UI.showExceptionToast('OutOfLivesException', 'You have 0 Hearts! Drink the Reviving Potion first.');
          Router.navigate('dashboard');
          return;
        }
        if (allGames.length === 0) await refreshDashboard();
        if (!currentGame && allGames.length > 0) {
          const playable = allGames.find(g => !g.locked) || allGames[0];
          launchChallenge(playable);
          return;
        }
      }

      Router.navigate(view);
      applyLanguage(store.getState().lang || 'en');
    });
  });

  // Auth Login / Logout HUD Button
  document.getElementById('nav-auth-item')?.addEventListener('click', () => {
    if (store.getState().currentUser) {
      GameEngine.stopTimer();
      store.setState({
        currentUser: null,
        xp: 0,
        hearts: 3,
        streak: 0,
        unlockedStage: 1,
        completed: [],
        activeGame: null
      });
      currentGame = null;
      allGames = [];
      Router.navigate('auth');
      applyLanguage(store.getState().lang || 'en');
      UI.showToast({ type: 'info', badge: 'Logged Out', message: 'Returned to spawn portal.' });
    } else {
      Router.navigate('auth');
      applyLanguage(store.getState().lang || 'en');
    }
  });

  // Toggle Sign In <-> Register Mode
  document.getElementById('toggle-auth-mode')?.addEventListener('click', (e) => {
    e.preventDefault();
    isRegisterMode = !isRegisterMode;
    const isBm = (store.getState().lang || 'en') === 'bm';
    document.getElementById('auth-title').textContent = isRegisterMode
      ? (isBm ? 'Pendaftaran Kadet' : 'Cadet Registration')
      : (isBm ? 'Log Masuk Pelajar' : 'Student Sign In');
    document.getElementById('auth-submit-btn').textContent = isRegisterMode
      ? (isBm ? 'Cipta Akaun & Masuk' : 'Create Account & Spawn')
      : (isBm ? 'Masuk Dunia' : 'Enter Realm');
    e.target.textContent = isRegisterMode
      ? (isBm ? 'Sudah mempunyai akaun? Log Masuk' : 'Already have an account? Sign In')
      : (isBm ? 'Tiada akaun? Daftar sekarang' : "Don't have an account? Register");
  });

  // Auth Form Submit
  document.getElementById('auth-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username-input').value.trim();
    const password = document.getElementById('password-input').value;
    await handleAuth(username, password);
  });

  // Dimension Launcher Cards on Dashboard
  document.querySelectorAll('.launcher-card').forEach(card => {
    card.addEventListener('click', async () => {
      if (!store.getState().currentUser) {
        UI.showExceptionToast('AuthenticationException', 'Please sign in or register first.');
        Router.navigate('auth');
        return;
      }
      const mode = card.dataset.launchMode;
      if (allGames.length === 0) await refreshDashboard();
      const target = allGames.find(g => g.mode === mode && !g.locked) || allGames.find(g => g.mode === mode);
      if (target) {
        if (target.locked) {
          UI.showExceptionToast('StageLockedException', `Complete Stage ${target.stage - 1} first to unlock ${target.title}.`);
          return;
        }
        launchChallenge(target);
      }
    });
  });

  // Arena Submit Button
  document.getElementById('arena-submit-btn')?.addEventListener('click', handleSubmitAnswer);

  // Arena Next Quest Button
  document.getElementById('arena-next-btn')?.addEventListener('click', () => {
    if (!currentGame || allGames.length === 0) return;
    const idx = allGames.findIndex(g => g.id === currentGame.id);
    const nextGame = allGames[idx + 1];
    if (nextGame && !nextGame.locked) {
      launchChallenge(nextGame);
    } else {
      refreshDashboard();
      Router.navigate('dashboard');
      applyLanguage(store.getState().lang || 'en');
    }
  });

  // Reviving / Healing Potion Refill Button
  document.getElementById('refill-hearts-btn')?.addEventListener('click', async () => {
    const username = store.getState().currentUser;
    if (!username) return;
    const res = await ApiAdapter.refillHearts(username);
    if (res.status === 'ERROR') {
      UI.showExceptionToast(res.exceptionType || 'BackendException', res.message);
      return;
    }
    const newHearts = res.player?.hearts ?? res.hearts ?? 3;
    store.setState({ hearts: newHearts });
    UI.showToast({ type: 'success', badge: '🧪 Reviving Potion Used', message: res.message || 'All 3 Hearts restored!' });
  });

  Router.navigate('auth');
  syncHudAndUser();
  applyLanguage(store.getState().lang || 'en');
});

async function handleAuth(username, password) {
  if (!username || !password) {
    UI.showExceptionToast('ValidationException', 'Please enter both username/matric and password.');
    return;
  }

  if (!/^[A-Za-z0-9_@.-]{3,20}$/.test(username)) {
    UI.showExceptionToast(
      'ValidationException',
      'Username must be 3–20 characters using letters, numbers, _, @, ., or -.'
    );
    return;
  }

  const res = isRegisterMode
    ? await ApiAdapter.register(username, password)
    : await ApiAdapter.login(username, password);

  if (res.status === 'ERROR') {
    UI.showExceptionToast(res.exceptionType || 'AuthenticationException', res.message);
    return;
  }

  store.setState({
    currentUser: res.username,
    xp: res.xp ?? 0,
    hearts: res.hearts ?? 3,
    streak: res.streak ?? 0,
    unlockedStage: res.unlockedStage ?? 1,
    completed: res.completed || [],
    avatar: res.avatar || store.getState().avatar
  });

  await refreshDashboard();
  Router.navigate('dashboard');
  applyLanguage(store.getState().lang || 'en');
  UI.showToast({
    type: 'success',
    badge: isRegisterMode ? 'Account Created!' : 'Spawned!',
    message: `Welcome to JavaQuest UM, ${res.username}!`
  });
}

async function refreshDashboard() {
  const username = store.getState().currentUser;
  if (!username) return;

  const res = await ApiAdapter.fetchGames(username);
  if (res.status === 'ERROR') {
    UI.showExceptionToast(res.exceptionType || 'ConnectionException', res.message);
    return;
  }

  allGames = res.games || [];
  if (res.player) {
    store.setState({
      games: allGames,
      xp: res.player.xp ?? 0,
      hearts: res.player.hearts ?? 3,
      streak: res.player.streak ?? 0,
      unlockedStage: res.player.unlockedStage ?? 1,
      completed: res.player.completed || [],
      avatar: res.player.avatar || store.getState().avatar
    });
  }

  const grid = document.getElementById('stages-grid');
  if (grid) {
    grid.innerHTML = '';
    allGames.forEach(game => {
      const card = document.createElement('div');
      card.className = 'bento-card stage-card';
      card.style.cursor = game.locked ? 'not-allowed' : 'pointer';
      card.style.opacity = game.locked ? '0.62' : '1';

      const statusBadge = game.locked
        ? '<span style="color:var(--color-crimson);">🔒 Locked</span>'
        : game.completed
          ? '<span style="color:var(--color-amber);">✅ Cleared</span>'
          : `<span style="color:var(--color-overworld);">🟢 Ready • +${UI.escapeHtml(game.xpReward)} XP</span>`;

      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span class="badge-pill">Stage ${UI.escapeHtml(game.stage)}</span>
          <span style="font-size:0.75rem;">${statusBadge}</span>
        </div>
        <h4 style="margin:6px 0;font-size:0.88rem;">${UI.escapeHtml(game.title)}</h4>
        <p style="margin:0;font-size:0.78rem;color:var(--text-muted);">${UI.escapeHtml(game.dimensionLabel)} • ${UI.escapeHtml(game.topic || '')}</p>
      `;
      card.addEventListener('click', () => {
        if (game.locked) {
          UI.showExceptionToast('StageLockedException', `Complete Stage ${game.stage - 1} first to unlock ${game.title}.`);
          return;
        }
        launchChallenge(game);
      });
      grid.appendChild(card);
    });
  }

  applyLanguage(store.getState().lang || 'en');
}

function launchChallenge(game) {
  const state = store.getState();
  if (!state.currentUser) return;
  if ((state.hearts ?? 3) <= 0) {
    UI.showExceptionToast('OutOfLivesException', 'You have 0 Hearts! Drink the Reviving Potion first.');
    return;
  }

  currentGame = game;
  store.setState({ activeGame: game });

  document.getElementById('arena-mode-badge').textContent = game.dimensionLabel;
  document.getElementById('arena-title').textContent = game.title;
  document.getElementById('arena-diff-badge').textContent = (game.difficulty || 'EASY').toUpperCase();
  document.getElementById('arena-next-btn').style.display = 'none';
  document.getElementById('arena-submit-btn').disabled = false;

  const terminal = document.getElementById('runtime-output');
  if (terminal) {
    const practiceNote = game.completed ? ' [Practice Replay — XP already claimed]' : '';
    terminal.innerHTML = `<div style="color:var(--text-muted);">[JVM Sandbox] Spawned in ${UI.escapeHtml(game.dimensionLabel)} (${UI.escapeHtml(game.timeLimit)}s timer active)...${practiceNote}</div>`;
  }

  Router.navigate('arena');

  GameEngine.renderGame(game, 'game-render-area', {
    onTimeout: () => handleTimeoutPenalty()
  });

  applyLanguage(store.getState().lang || 'en');
}

async function handleSubmitAnswer() {
  const username = store.getState().currentUser;
  if (!username || !currentGame) return;

  const answer = GameEngine.getAnswer();
  const res = await ApiAdapter.submitAttempt(username, currentGame.id, answer);

  if (res.status === 'ERROR') {
    UI.showExceptionToast(res.exceptionType || 'SubmissionError', res.message);
    return;
  }

  const terminal = document.getElementById('runtime-output');
  const sensei = document.getElementById('ai-sensei-text');
  const submitBtn = document.getElementById('arena-submit-btn');

  if (res.correct) {
    GameEngine.stopTimer();
    if (submitBtn) submitBtn.disabled = true;

    store.setState({
      xp: res.xp,
      hearts: res.hearts,
      streak: res.streak,
      unlockedStage: res.unlockedStage,
      completed: res.completed
    });

    if (terminal) {
      const xpNote = res.alreadyCompleted
        ? '(Practice Replay — 0 XP added)'
        : `(+${UI.escapeHtml(res.xpEarned)} XP)`;
      terminal.innerHTML = `<div style="color:var(--color-emerald);">[BUILD SUCCESS] All WIX1002 test cases passed! ${xpNote}</div>`;
    }
    if (sensei) sensei.textContent = res.aiHint;

    if (!res.alreadyCompleted && res.xpEarned > 0) {
      UI.spawnXpParticle(res.xpEarned, submitBtn);
    }

    UI.showToast({
      type: 'success',
      badge: res.alreadyCompleted ? '✅ Practice Cleared' : `+${res.xpEarned} XP Earned`,
      message: res.alreadyCompleted ? 'Stage already cleared earlier!' : 'Quest cleared! Next stage unlocked.'
    });

    document.getElementById('arena-next-btn').style.display = 'inline-flex';
    await refreshDashboard();
  } else {
    store.setState({
      hearts: res.hearts,
      streak: res.streak
    });
    UI.renderHearts(res.hearts, true);

    if (terminal) {
      terminal.innerHTML = `<div style="color:var(--color-crimson);">[TEST FAILED] Output mismatch. -1 Health Heart!</div>`;
    }
    if (sensei) sensei.textContent = res.aiHint;

    if ((res.hearts ?? 0) <= 0) {
      handleZeroHeartsCreeper();
      return;
    }

    UI.showExceptionToast('WrongAnswer', res.aiHint);
  }
}

async function handleTimeoutPenalty() {
  const state = store.getState();
  if (!state.currentUser || !currentGame) return;

  const res = await ApiAdapter.handleTimeout(state.currentUser, currentGame.id);
  const newHearts = res.player?.hearts ?? res.hearts ?? Math.max(0, (state.hearts ?? 3) - 1);
  store.setState({ hearts: newHearts, streak: 0 });
  UI.renderHearts(newHearts, true);

  if (newHearts <= 0) {
    handleZeroHeartsCreeper();
    return;
  }

  UI.showExceptionToast(res.exceptionType || 'TimeExpiredException', res.message || 'Time expired! -1 Health Heart.');
}

async function loadLeaderboard() {
  const entries = await ApiAdapter.fetchLeaderboard();
  if (entries.status === 'ERROR') {
    UI.showExceptionToast(entries.exceptionType || 'ConnectionException', entries.message);
    return;
  }

  const tbody = document.getElementById('leaderboard-tbody');
  const podium = document.getElementById('podium-container');

  if (podium) {
    if (entries.length >= 3) {
      const top3 = [entries[1], entries[0], entries[2]];
      const medals = ['🥈 #2', '🥇 #1', '🥉 #3'];
      podium.innerHTML = top3.map((e, i) => `
        <div class="podium-card ${i === 1 ? 'podium-rank-1' : ''}">
          <div class="podium-avatar">${renderPixelAvatarSVG(e.avatar || {}, 54)}</div>
          <div style="font-size:0.78rem;color:var(--color-amber);margin-bottom:4px;">${medals[i]}</div>
          <strong>${UI.escapeHtml(e.username)}</strong>
          <div style="color:var(--color-overworld);margin-top:6px;">${UI.escapeHtml(e.xp)} XP</div>
          <div style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">${UI.escapeHtml(e.streak ?? 0)} 🔥</div>
        </div>
      `).join('');
    } else {
      podium.innerHTML = '';
    }
  }

  if (tbody) {
    tbody.innerHTML = entries.map(e => `
      <tr>
        <td>#${UI.escapeHtml(e.rank)}</td>
        <td style="display:flex;align-items:center;gap:10px;">
          ${renderPixelAvatarSVG(e.avatar || {}, 34)}
          <strong>${UI.escapeHtml(e.username)}</strong>
        </td>
        <td style="color:var(--color-overworld);">${UI.escapeHtml(e.xp)} XP</td>
        <td>${UI.escapeHtml(e.streak ?? 0)} 🔥</td>
      </tr>
    `).join('');
  }
  applyLanguage(store.getState().lang || 'en');
}
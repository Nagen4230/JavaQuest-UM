import { store } from './store.js';

function playCreeperExplosionSound() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContextClass();
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;

    const bufferSize = ctx.sampleRate * 1.5;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;

    const hiss = ctx.createBufferSource();
    hiss.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2400, now);

    const hissGain = ctx.createGain();
    hissGain.gain.setValueAtTime(0.08, now);
    hissGain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

    hiss.connect(filter);
    filter.connect(hissGain);
    hissGain.connect(ctx.destination);
    hiss.start(now);
    hiss.stop(now + 0.78);

    const boomOsc = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boomOsc.type = 'sawtooth';
    boomOsc.frequency.setValueAtTime(140, now + 0.72);
    boomOsc.frequency.exponentialRampToValueAtTime(28, now + 1.45);

    boomGain.gain.setValueAtTime(0.0001, now);
    boomGain.gain.setValueAtTime(0.28, now + 0.72);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

    boomOsc.connect(boomGain);
    boomGain.connect(ctx.destination);
    boomOsc.start(now + 0.72);
    boomOsc.stop(now + 1.55);
  } catch {
    // Ignore if audio is blocked
  }
}

export const UI = {
  toastContainer: null,

  init() {
    this.toastContainer = document.createElement('div');
    this.toastContainer.className = 'toast-stack';
    document.body.appendChild(this.toastContainer);
  },

  escapeHtml(value = '') {
    const div = document.createElement('div');
    div.textContent = String(value);
    return div.innerHTML;
  },

  renderHearts(hearts = 3, damaged = false) {
    const el = document.getElementById('hud-hearts');
    if (!el) return;
    el.innerHTML = [0, 1, 2].map(i => (
      `<span style="color:${i < hearts ? '#ef4444' : '#475569'}; text-shadow:${i < hearts ? '0 0 8px rgba(239,68,68,0.65)' : 'none'};">${i < hearts ? '♥' : '♡'}</span>`
    )).join(' ');
    if (damaged) {
      el.classList.remove('shake-damage');
      void el.offsetWidth;
      el.classList.add('shake-damage');
    }
  },

  triggerCreeperExplosion(onComplete) {
    if (document.getElementById('creeper-explosion-modal')) return;

    playCreeperExplosionSound();

    const isBm = (store.getState().lang || 'en') === 'bm';
    const overlay = document.createElement('div');
    overlay.id = 'creeper-explosion-modal';
    overlay.className = 'creeper-overlay';
    overlay.innerHTML = `
      <div class="creeper-blast-flash"></div>
      <div class="creeper-face-box">
        <svg viewBox="0 0 8 8" width="132" height="132" shape-rendering="crispEdges">
          <rect x="0" y="0" width="8" height="8" fill="#22c55e" />
          <rect x="1" y="2" width="2" height="2" fill="#090a0d" />
          <rect x="5" y="2" width="2" height="2" fill="#090a0d" />
          <rect x="3" y="4" width="2" height="1" fill="#090a0d" />
          <rect x="2" y="5" width="4" height="2" fill="#090a0d" />
          <rect x="2" y="7" width="1" height="1" fill="#090a0d" />
          <rect x="5" y="7" width="1" height="1" fill="#090a0d" />
        </svg>
      </div>
      <div class="creeper-caption">${isBm ? '💥 TSSSS... CREEPER MELETUP!' : '💥 TSSSS... CREEPER EXPLODED!'}</div>
      <div class="creeper-subcaption">${isBm ? 'Semua 3 nyawa telah habis! Kembali ke Pusat Kawalan...' : 'All 3 hearts lost! Returning to Command Center...'}</div>
    `;

    document.body.appendChild(overlay);

    setTimeout(() => {
      document.body.classList.add('creeper-screen-shake');
    }, 700);

    setTimeout(() => {
      document.body.classList.remove('creeper-screen-shake');
      overlay.remove();
      if (typeof onComplete === 'function') onComplete();
    }, 1900);
  },

  updateMastery(completedCount = 0, totalGames = 0) {
    const el = document.getElementById('mastery-percent');
    if (el) el.textContent = `${totalGames ? Math.round((completedCount / totalGames) * 100) : 0}%`;
  },

  showToast({ type = 'info', badge = 'Notice', message = '', duration = 4000 }) {
    if (!this.toastContainer) return;
    while (this.toastContainer.children.length >= 4) this.toastContainer.firstChild.remove();
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const b = document.createElement('span');
    b.className = 'toast-badge';
    b.textContent = badge;
    const m = document.createElement('span');
    m.className = 'toast-message';
    m.textContent = message;
    toast.append(b, m);
    this.toastContainer.appendChild(toast);
    setTimeout(() => { toast.remove(); }, duration);
  },

  showExceptionToast(exceptionType = 'Exception', message = '') {
    this.showToast({ type: 'error', badge: `[${exceptionType}]`, message });
    const target = document.querySelector('.arena-workspace') || document.querySelector('.active-view');
    if (target) {
      target.classList.remove('shake-damage');
      void target.offsetWidth;
      target.classList.add('shake-damage');
    }
  },

  spawnXpParticle(amount, originEl) {
    const p = document.createElement('div');
    p.className = 'xp-particle';
    p.textContent = `+${amount} XP ✨`;
    const r = originEl ? originEl.getBoundingClientRect() : { left: 400, top: 300, width: 40 };
    p.style.left = `${r.left + r.width / 2}px`;
    p.style.top = `${r.top}px`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1200);
  }
};
/**
 * js/assistant.js — "Crafty" Context-Aware Voxel AI Guide (EN / BM)
 */

const CRAFTY_AVATAR_SVG = `
  <svg class="crafty-character-svg" viewBox="0 0 20 18" width="64" height="58" shape-rendering="crispEdges">
    <!-- Flapping Left & Right Allay Wings -->
    <g class="crafty-wing-left">
      <rect x="0" y="7" width="6" height="2" fill="#e0f2fe" />
      <rect x="1" y="9" width="5" height="2" fill="#bae6fd" />
      <rect x="2" y="11" width="4" height="1" fill="#7dd3fc" />
    </g>
    <g class="crafty-wing-right">
      <rect x="14" y="7" width="6" height="2" fill="#e0f2fe" />
      <rect x="14" y="9" width="5" height="2" fill="#bae6fd" />
      <rect x="14" y="11" width="4" height="1" fill="#7dd3fc" />
    </g>

    <!-- Allay Head & Hair Tuft -->
    <rect x="8" y="0" width="3" height="1" fill="#7dd3fc" />
    <rect x="7" y="1" width="6" height="1" fill="#38bdf8" />
    <rect x="6" y="2" width="8" height="7" fill="#38bdf8" />
    <rect x="5" y="3" width="1" height="5" fill="#0284c7" />
    <rect x="14" y="3" width="1" height="5" fill="#0284c7" />

    <!-- Eyes & Glow -->
    <rect x="7" y="5" width="2" height="2" fill="#090a0d" />
    <rect x="11" y="5" width="2" height="2" fill="#090a0d" />
    <rect x="7" y="5" width="1" height="1" fill="#e0f2fe" />
    <rect x="11" y="5" width="1" height="1" fill="#e0f2fe" />

    <!-- Floating Body & Arms -->
    <rect x="7" y="9" width="6" height="4" fill="#0ea5e9" />
    <rect x="5" y="10" width="2" height="3" fill="#38bdf8" />
    <rect x="13" y="10" width="2" height="3" fill="#38bdf8" />
    <rect x="8" y="13" width="4" height="2" fill="#38bdf8" />
    <rect x="9" y="15" width="2" height="2" fill="#7dd3fc" />
  </svg>
`;

const KNOWLEDGE_BASE = {
  en: {
    title: 'CRAFTY • WIX1002 AI GUIDE',
    subtitle: 'Your Voxel Interface Companion',
    placeholder: 'Ask Crafty (e.g. hearts, creeper, stage, xp)...',
    askBtn: 'Ask',
    tourBtn: '✨ Highlight HUD',
    welcome: "Hi cadet! I'm **Crafty**, your JavaQuest UM guide. Click any topic below or ask me how anything works!",
    contexts: {
      auth: "Welcome to the **Spawn Portal**! Enter your username/matric to sign in, or click **'Don't have an account? Register'** below the green button to create a new cadet profile.",
      dashboard: "You're in the **Command Center**! Customize your voxel gear in the **Character Forge**, or click **Stage 1** (or any unlocked Dimension card) to start earning XP.",
      arena: "You're inside the **Coding Arena**! Watch the **Creeper countdown timer** at the top-right. Solve the Java challenge and hit **Submit Solution** before time runs out!",
      leaderboard: "Welcome to the **Hall of Fame**! Rankings update live based on total **Mastery XP** and **Streak** earned across Overworld, Nether, and The End."
    },
    zeroHearts: "⚠️ **0 Hearts Alert!** A Creeper got you—click the red **🧪 Drink Reviving Potion** banner at the top of the Command Center to restore all 3 hearts!",
    faqs: [
      {
        q: '♥ Hearts & Creeper?',
        keywords: ['heart', 'hearts', 'life', 'lives', 'creeper', 'explode', 'potion', 'die', 'dead'],
        a: 'You start with **3 Red Hearts (♥ ♥ ♥)**. Wrong answers or running out of time cost 1 heart. Lose all 3 and a **Creeper explodes**, sending you back to the Command Center where you can drink a **Reviving Potion**!'
      },
      {
        q: '🌍 3 Dimensions?',
        keywords: ['dimension', 'overworld', 'nether', 'end', 'game', 'mode', 'bug', 'blocks'],
        a: '**The Overworld** = Bug Hunter (fix Java code). **The Nether** = Output Predictor (keys 1–4 supported). **The End** = Code Blocks (drag & reorder Java lines).'
      },
      {
        q: '🔒 Unlock Stages?',
        keywords: ['unlock', 'stage', 'lock', 'locked', 'progress', 'next', 'xp'],
        a: 'Stages unlock sequentially from **Stage 1 to Stage 6**. Clear your current stage in the Arena to earn XP, build your streak, and unlock the next stage!'
      },
      {
        q: '🎨 Sky, Music & BM?',
        keywords: ['night', 'day', 'music', 'bgm', 'bm', 'melayu', 'language', 'translate', 'avatar'],
        a: 'Use the top-right bar to switch **☀️ DAY / 🌙 NIGHT**, toggle **🎵 C418 Synth BGM**, or switch between **🌐 EN / 🇲🇾 BM** anytime!'
      }
    ],
    fallback: "I'm not sure about that yet, cadet! Try asking about **hearts**, **Creeper**, **dimensions**, **unlocking stages**, or **Day/Night & BM**."
  },
  bm: {
    title: 'CRAFTY • PANDUAN AI WIX1002',
    subtitle: 'Rakan Pembantu Antaramuka Voxel Anda',
    placeholder: 'Tanya Crafty (cth: nyawa, creeper, peringkat, xp)...',
    askBtn: 'Tanya',
    tourBtn: '✨ Sorot HUD',
    welcome: "Hai kadet! Saya **Crafty**, pemandu JavaQuest UM anda. Klik topik di bawah atau tanya apa-apa tentang laman ini!",
    contexts: {
      auth: "Selamat datang ke **Portal Spawn**! Masukkan nama pengguna/matrik untuk log masuk, atau klik **'Tiada akaun? Daftar sekarang'** untuk mencipta akaun baharu.",
      dashboard: "Anda berada di **Pusat Kawalan**! Ubah suai watak anda di **Tempa Watak Voxel**, atau klik **Stage 1** untuk mula mengumpul XP.",
      arena: "Anda berada di **Arena Pengekodan**! Perhatikan **pemasa Creeper** di bahagian atas kanan. Selesaikan cabaran Java dan klik **Hantar Jawapan** sebelum masa tamat!",
      leaderboard: "Selamat datang ke **Dewan Kemasyhuran**! Kedudukan dikemas kini secara langsung berdasarkan jumlah **XP Penguasaan** dan **Rentetan**."
    },
    zeroHearts: "⚠️ **Amaran 0 Nyawa!** Creeper telah meletup—klik sepanduk merah **🧪 Minum Posyen Kebangkitan** di atas Pusat Kawalan untuk memulihkan 3 nyawa!",
    faqs: [
      {
        q: '♥ Nyawa & Creeper?',
        keywords: ['nyawa', 'heart', 'hearts', 'creeper', 'meletup', 'posyen', 'potion', 'mati'],
        a: 'Anda bermula dengan **3 Nyawa Merah (♥ ♥ ♥)**. Jawapan salah atau masa tamat menolak 1 nyawa. Jika habis ke-3 nyawa, **Creeper akan meletup** dan membawa anda kembali ke Pusat Kawalan untuk minum **Posyen Kebangkitan**!'
      },
      {
        q: '🌍 3 Dimensi?',
        keywords: ['dimensi', 'overworld', 'nether', 'end', 'permainan', 'mod', 'blok'],
        a: '**The Overworld** = Pemburu Pepijat (baiki kod Java). **The Nether** = Peramal Output (sokong kekunci 1–4). **The End** = Blok Kod (seret & susun baris Java).'
      },
      {
        q: '🔒 Buka Peringkat?',
        keywords: ['buka', 'peringkat', 'stage', 'kunci', 'lock', 'xp', 'seterusnya'],
        a: 'Peringkat dibuka secara berurutan dari **Stage 1 hingga Stage 6**. Selesaikan peringkat semasa di Arena untuk mendapat XP dan membuka peringkat seterusnya!'
      },
      {
        q: '🎨 Malam, Muzik & EN?',
        keywords: ['malam', 'siang', 'night', 'day', 'muzik', 'bgm', 'bahasa', 'en', 'bm', 'avatar'],
        a: 'Gunakan bar atas kanan untuk menukar **☀️ DAY / 🌙 NIGHT**, menghidupkan **🎵 Muzik BGM**, atau menukar bahasa **🌐 EN / 🇲🇾 BM**!'
      }
    ],
    fallback: "Maaf kadet, saya kurang pasti tentang itu! Cuba tanya tentang **nyawa**, **Creeper**, **3 dimensi**, **buka peringkat**, atau **siang/malam**."
  }
};

function formatBold(text) {
  return text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

export const CraftyAssistant = {
  isOpen: false,
  storeRef: null,

  init(store) {
    if (document.getElementById('crafty-widget')) return;
    this.storeRef = store;

    const root = document.createElement('div');
    root.id = 'crafty-widget';
    root.className = 'crafty-widget';
    root.innerHTML = `
      <div id="crafty-panel" class="crafty-panel" style="display:none;">
        <div class="crafty-header">
          <div style="display:flex; align-items:center; gap:10px;">
            <div class="crafty-avatar-mini">${CRAFTY_AVATAR_SVG}</div>
            <div>
              <div id="crafty-title" class="crafty-title">CRAFTY • WIX1002 AI GUIDE</div>
              <div id="crafty-subtitle" class="crafty-subtitle">Your Voxel Interface Companion</div>
            </div>
          </div>
          <button type="button" id="crafty-close-btn" class="crafty-icon-btn" title="Close">✕</button>
        </div>

        <div id="crafty-context-banner" class="crafty-context-banner"></div>

        <div id="crafty-messages" class="crafty-messages"></div>

        <div id="crafty-chips" class="crafty-chips"></div>

        <form id="crafty-form" class="crafty-form">
          <input type="text" id="crafty-input" autocomplete="off" />
          <button type="submit" id="crafty-send-btn">Ask</button>
        </form>
      </div>

      <button type="button" id="crafty-launcher" class="crafty-launcher" title="Ask Crafty AI Guide">
        ${CRAFTY_AVATAR_SVG}
        <span id="crafty-launcher-label" class="crafty-launcher-label">Crafty</span>
      </button>
    `;

    document.body.appendChild(root);

    document.getElementById('crafty-launcher')?.addEventListener('click', () => this.toggle());
    document.getElementById('crafty-close-btn')?.addEventListener('click', () => this.toggle(false));

    document.getElementById('crafty-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('crafty-input');
      const query = input.value.trim();
      if (!query) return;
      input.value = '';
      this.handleUserQuestion(query);
    });

    ['activeView', 'hearts', 'currentUser', 'lang'].forEach(key => {
      store.subscribe(key, () => this.refreshUI());
    });

    this.refreshUI(true);
  },

  toggle(forceState) {
    this.isOpen = typeof forceState === 'boolean' ? forceState : !this.isOpen;
    const root = document.getElementById('crafty-widget');
    const panel = document.getElementById('crafty-panel');
    if (root) root.classList.toggle('crafty-open', this.isOpen);
    if (panel) panel.style.display = this.isOpen ? 'flex' : 'none';
    if (this.isOpen) {
      this.refreshUI(false);
      document.getElementById('crafty-input')?.focus();
    }
  },

  getLangPack() {
    const lang = (this.storeRef?.getState().lang || 'en') === 'bm' ? 'bm' : 'en';
    return KNOWLEDGE_BASE[lang];
  },

  refreshUI(resetGreeting = false) {
    if (!this.storeRef) return;
    const state = this.storeRef.getState();
    const pack = this.getLangPack();
    const isBm = (state.lang || 'en') === 'bm';
    const inArena = state.activeView === 'arena';

    // Float freely on Auth/Dashboard/Leaderboard; tuck away quietly during Arena coding
    const root = document.getElementById('crafty-widget');
    if (root) {
      root.classList.toggle('crafty-quiet-mode', inArena);
      root.classList.toggle('crafty-roaming', !inArena);
      if (inArena && this.isOpen) {
        this.isOpen = false;
        root.classList.remove('crafty-open');
        const panel = document.getElementById('crafty-panel');
        if (panel) panel.style.display = 'none';
      }
    }

    const titleEl = document.getElementById('crafty-title');
    const subEl = document.getElementById('crafty-subtitle');
    const inputEl = document.getElementById('crafty-input');
    const sendBtn = document.getElementById('crafty-send-btn');
    const launcherLbl = document.getElementById('crafty-launcher-label');

    if (titleEl) titleEl.textContent = pack.title;
    if (subEl) subEl.textContent = pack.subtitle;
    if (inputEl) inputEl.placeholder = pack.placeholder;
    if (sendBtn) sendBtn.textContent = pack.askBtn;
    if (launcherLbl) {
      launcherLbl.textContent = inArena
        ? (isBm ? 'Bantuan' : 'Help')
        : (isBm ? 'Tanya Crafty' : 'Ask Crafty');
    }

    // Update live contextual tip banner
    const ctxEl = document.getElementById('crafty-context-banner');
    if (ctxEl) {
      const view = state.activeView || 'auth';
      const tip = (state.currentUser && (state.hearts ?? 3) <= 0)
        ? pack.zeroHearts
        : (pack.contexts[view] || pack.contexts.auth);
      ctxEl.innerHTML = formatBold(tip);
    }

    // Render quick-question chips + HUD highlight tour button
    const chipsEl = document.getElementById('crafty-chips');
    if (chipsEl) {
      chipsEl.innerHTML = '';
      pack.faqs.forEach(item => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'crafty-chip';
        chip.textContent = item.q;
        chip.addEventListener('click', () => this.handleUserQuestion(item.q, item.a));
        chipsEl.appendChild(chip);
      });

      const tourChip = document.createElement('button');
      tourChip.type = 'button';
      tourChip.className = 'crafty-chip crafty-chip-tour';
      tourChip.textContent = pack.tourBtn;
      tourChip.addEventListener('click', () => this.runHudSpotlight());
      chipsEl.appendChild(tourChip);
    }

    const msgBox = document.getElementById('crafty-messages');
    if (msgBox && (resetGreeting || msgBox.children.length === 0)) {
      msgBox.innerHTML = '';
      this.appendMessage('bot', pack.welcome);
    }
  },

  appendMessage(sender, text) {
    const msgBox = document.getElementById('crafty-messages');
    if (!msgBox) return;
    const bubble = document.createElement('div');
    bubble.className = `crafty-msg crafty-msg-${sender}`;
    if (sender === 'bot') {
      bubble.innerHTML = formatBold(text);
    } else {
      bubble.textContent = text;
    }
    msgBox.appendChild(bubble);
    msgBox.scrollTop = msgBox.scrollHeight;
  },

  handleUserQuestion(question, presetAnswer = null) {
    this.appendMessage('user', question);
    const pack = this.getLangPack();

    if (presetAnswer) {
      this.appendMessage('bot', presetAnswer);
      return;
    }

    const qLower = question.toLowerCase();
    const match = pack.faqs.find(f => f.keywords.some(k => qLower.includes(k)));
    this.appendMessage('bot', match ? match.a : pack.fallback);
  },

  runHudSpotlight() {
    const isBm = (this.storeRef?.getState().lang || 'en') === 'bm';
    const steps = [
      {
        selector: '#hud-hearts',
        msg: isBm
          ? '1/3: **Nyawa Anda (♥ ♥ ♥)** — Jika habis ke-3 nyawa, Creeper akan meletup!'
          : '1/3: **Your Health Hearts (♥ ♥ ♥)** — Lose all 3 and a Creeper explodes!'
      },
      {
        selector: '#btn-toggle-time',
        msg: isBm
          ? '2/3: **Jam Siang / Malam** — Tukar langit Minecraft antara Siang dan Malam.'
          : '2/3: **Day / Night Clock** — Switch the Minecraft sky between Day and Night.'
      },
      {
        selector: '#btn-toggle-lang',
        msg: isBm
          ? '3/3: **Penukar Bahasa** — Tukar seluruh laman web antara English & Bahasa Melayu!'
          : '3/3: **Language Switcher** — Translate the entire site between English & Bahasa Melayu!'
      }
    ];

    steps.forEach((step, idx) => {
      setTimeout(() => {
        document.querySelectorAll('.crafty-spotlight').forEach(el => el.classList.remove('crafty-spotlight'));
        const target = document.querySelector(step.selector);
        if (target) {
          target.classList.add('crafty-spotlight');
          setTimeout(() => target.classList.remove('crafty-spotlight'), 2100);
        }
        this.appendMessage('bot', step.msg);
      }, idx * 2200);
    });
  }
};
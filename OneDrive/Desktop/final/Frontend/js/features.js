/**
 * js/features.js — Minecraft Day/Night Clock, C418 Web Audio Synth & Full EN/BM Localization
 */

let audioCtx = null;
let bgmInterval = null;
let isBgmPlaying = false;

const C418_NOTES = [
  261.63, // C4
  329.63, // E4
  392.00, // G4
  493.88, // B4
  523.25, // C5
  493.88, // B4
  392.00, // G4
  329.63  // E4
];

function playSoftVoxelNote(freq) {
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + 2.5);
  } catch {
    // Ignore audio restrictions if blocked before gesture
  }
}

function toggleAmbientBgm(btn, showToast) {
  isBgmPlaying = !isBgmPlaying;
  if (isBgmPlaying) {
    let idx = 0;
    playSoftVoxelNote(C418_NOTES[idx++ % C418_NOTES.length]);
    bgmInterval = setInterval(() => {
      playSoftVoxelNote(C418_NOTES[idx++ % C418_NOTES.length]);
    }, 1850);
    btn.textContent = '🎵 BGM: ON';
    if (showToast) {
      showToast({ type: 'info', badge: '🎵 C418 Synth', message: 'Ambient Overworld music enabled.' });
    }
  } else {
    if (bgmInterval) {
      clearInterval(bgmInterval);
      bgmInterval = null;
    }
    btn.textContent = '🔇 BGM: OFF';
  }
}

export function applyLanguage(lang = 'en') {
  const isBm = lang === 'bm';

  const setText = (selector, text) => {
    const el = document.querySelector(selector);
    if (el) el.textContent = text;
  };

  // 1. Navbar & Arena Buttons
  setText('[data-view="dashboard"]', isBm ? '⚡ Pusat Kawalan' : '⚡ Command Center');
  setText('[data-view="arena"]', isBm ? '⚔️ Arena' : '⚔️ Arena');
  setText('[data-view="leaderboard"]', isBm ? '🏆 Dewan Kemasyhuran' : '🏆 Hall of Fame');
  setText('#arena-submit-btn', isBm ? 'Hantar Jawapan' : 'Submit Solution');
  setText('#arena-next-btn', isBm ? 'Misi Seterusnya →' : 'Next Quest →');

  // 2. Auth Portal
  const authSubmit = document.getElementById('auth-submit-btn');
  const isRegister = authSubmit && /Register|Create|Cipta/i.test(authSubmit.textContent);
  setText('#auth-title', isRegister
    ? (isBm ? 'Pendaftaran Kadet' : 'Cadet Registration')
    : (isBm ? 'Log Masuk Pelajar' : 'Student Sign In'));
  setText('.auth-subtitle', isBm
    ? 'Masukkan kelayakan kadet FCSIT anda untuk memasuki dunia pengaturcaraan Java.'
    : 'Enter your FCSIT cadet credentials to spawn into the Java coding realms.');
  setText('label[for="username-input"]', isBm ? 'MATRIK / NAMA PENGGUNA' : 'MATRIC / USERNAME');
  setText('label[for="password-input"]', isBm ? 'KATA LALUAN' : 'PASSWORD');
  setText('#auth-submit-btn', isRegister
    ? (isBm ? 'Cipta Akaun & Masuk' : 'Create Account & Spawn')
    : (isBm ? 'Masuk Dunia' : 'Enter Realm'));
  setText('#toggle-auth-mode', isRegister
    ? (isBm ? 'Sudah mempunyai akaun? Log Masuk' : 'Already have an account? Sign In')
    : (isBm ? 'Tiada akaun? Daftar sekarang' : "Don't have an account? Register"));

  const navAuth = document.getElementById('nav-auth-item');
  if (navAuth && !navAuth.querySelector('svg')) {
    navAuth.textContent = isBm ? 'Log Masuk' : 'Login';
  }

  // 3. Dashboard Command Center & Out-of-Hearts Banner
  const outSpan = document.querySelector('#out-of-hearts-banner span');
  if (outSpan) {
    outSpan.textContent = isBm
      ? '💔 Semua 3 nyawa anda telah habis! Minum Posyen Kebangkitan untuk meneruskan misi WIX1002.'
      : '💔 You have 0 Health Hearts left! Drink a Reviving Potion to continue your WIX1002 quests.';
  }
  setText('#refill-hearts-btn', isBm ? '🧪 Minum Posyen Kebangkitan' : '🧪 Drink Reviving Potion');

  const welcomeH2 = document.querySelector('.welcome-left h2');
  const userSpan = document.getElementById('dashboard-username');
  if (welcomeH2 && userSpan) {
    const uname = userSpan.textContent;
    welcomeH2.innerHTML = isBm
      ? `Selamat kembali, <span class="user-name-display" id="dashboard-username" style="color:var(--color-overworld);">${uname}</span>!`
      : `Welcome back, <span class="user-name-display" id="dashboard-username" style="color:var(--color-overworld);">${uname}</span>!`;
  }
  setText('.welcome-left p', isBm
    ? 'WIX1002 Asas Pengaturcaraan • Pengembaraan Pengekodan Minecraft'
    : 'WIX1002 Fundamentals of Programming • Minecraft Coding Adventure');

  const statLabels = document.querySelectorAll('.welcome-stats .stat-label');
  if (statLabels[0]) statLabels[0].textContent = isBm ? 'JUMLAH MARKAH' : 'TOTAL SCORE';
  if (statLabels[1]) statLabels[1].textContent = isBm ? 'STATUS RENTETAN' : 'STREAK STATUS';

  // 4. Voxel Avatar Forge
  setText('#voxel-avatar-forge-host h3', isBm ? '⚔️ Tempa Watak Voxel' : '⚔️ Voxel Character Forge');
  setText('#voxel-avatar-forge-host p', isBm
    ? 'Sesuaikan kelengkapan kadet & haiwan peneman anda'
    : 'Customize your cadet gear & companion mob');
  setText('#btn-random-avatar', isBm ? '🎲 Rawak' : '🎲 Randomize');
  setText('#btn-save-avatar', isBm ? '💾 Pakai & Simpan' : '💾 Equip & Save');

  const traitMap = {
    SKIN: isBm ? 'KULIT WATAK' : 'SKIN',
    HELMET: isBm ? 'TOPI KELEDAR' : 'HELMET',
    ITEM: isBm ? 'SENJATA / ALAT' : 'ITEM',
    PET: isBm ? 'HAIWAN PENEMAN' : 'PET'
  };
  document.querySelectorAll('.avatar-trait-group label').forEach(lbl => {
    const raw = lbl.textContent.trim();
    if (raw === 'SKIN' || raw === 'KULIT WATAK') lbl.textContent = traitMap.SKIN;
    if (raw === 'HELMET' || raw === 'TOPI KELEDAR') lbl.textContent = traitMap.HELMET;
    if (raw === 'ITEM' || raw === 'SENJATA / ALAT') lbl.textContent = traitMap.ITEM;
    if (raw === 'PET' || raw === 'HAIWAN PENEMAN') lbl.textContent = traitMap.PET;
  });

  // 5. Progression Track & Dimension Launchers
  const trackCard = document.querySelector('#stages-grid')?.closest('.bento-card');
  if (trackCard) {
    const h3 = trackCard.querySelector(':scope > h3');
    const p = trackCard.querySelector(':scope > p');
    if (h3) h3.textContent = isBm ? 'Laluan Kemajuan Dimensi WIX1002' : 'WIX1002 Dimension Progression Track';
    if (p) {
      p.textContent = isBm
        ? 'Selesaikan peringkat prasyarat merentasi Overworld, Nether & The End untuk membuka OOP lanjutan.'
        : 'Clear prerequisite stages across Overworld, Nether & The End to unlock advanced OOP.';
    }
  }

  const overworldCard = document.querySelector('.dimension-overworld');
  if (overworldCard) {
    setText('.dimension-overworld h3', isBm ? 'The Overworld: Pemburu Pepijat' : 'The Overworld: Bug Hunter');
    setText('.dimension-overworld p', isBm
      ? 'Baiki kod Java secara langsung dengan nombor baris, indensi Tab & pertahanan pemasa Creeper.'
      : 'Live Java code patching with line gutters, Tab indentation & Creeper countdown defense.');
    setText('.dimension-overworld span', isBm ? 'Masuk Overworld →' : 'Enter Overworld →');
  }

  const netherCard = document.querySelector('.dimension-nether');
  if (netherCard) {
    setText('.dimension-nether h3', isBm ? 'The Nether: Peramal Output' : 'The Nether: Output Predictor');
    setText('.dimension-nether p', isBm
      ? 'Ujian jejak pelaksanaan. Ramal output konsol yang tepat atau guna kekunci pintas 1–4.'
      : 'Execution trace trials. Predict exact console output or use instant 1–4 shortcut keys.');
    setText('.dimension-nether span', isBm ? 'Masuk Nether →' : 'Enter Nether →');
  }

  const endCard = document.querySelector('.dimension-end');
  if (endCard) {
    setText('.dimension-end h3', isBm ? 'The End: Blok Kod' : 'The End: Code Blocks');
    setText('.dimension-end p', isBm
      ? 'Teka-teki Parsons Bos Ender. Seret dan lepas atau susun semula pernyataan Java yang bercelaru.'
      : 'Ender Boss Parsons puzzle. Drag-and-drop or reorder scrambled Java statements.');
    setText('.dimension-end span', isBm ? 'Masuk The End →' : 'Enter The End →');
  }

  // 6. Arena Panes
  const arenaPanes = document.querySelectorAll('.arena-workspace .pane-header span:first-child');
  if (arenaPanes[0]) arenaPanes[0].textContent = isBm ? 'Ruang Kerja Masalah' : 'Problem Workspace';
  if (arenaPanes[1]) arenaPanes[1].textContent = isBm ? 'Konsol Masa Nyata & Sensei' : 'Runtime Console & Sensei';
  setText('.ai-sensei-title', isBm ? '🤖 SENSEI PENGEKODAN AI • ANALISIS AST' : '🤖 AI CODING SENSEI • AST ANALYSIS');

  // 7. Hall of Fame Leaderboard
  setText('.leaderboard-header h2', isBm ? 'Dewan Kemasyhuran FCSIT WIX1002' : 'FCSIT WIX1002 Hall of Fame');
  setText('.leaderboard-header p', isBm
    ? 'Kadet Java terbaik merentasi dimensi Overworld, Nether & The End.'
    : 'Top Java cadets across Overworld, Nether & The End dimensions.');

  const ths = document.querySelectorAll('.leaderboard-table th');
  if (ths[0]) ths[0].textContent = isBm ? 'Kedudukan' : 'Rank';
  if (ths[1]) ths[1].textContent = isBm ? 'Kadet Pelajar' : 'Student Cadets';
  if (ths[2]) ths[2].textContent = isBm ? 'XP Penguasaan' : 'Mastery XP';
  if (ths[3]) ths[3].textContent = isBm ? 'Rentetan' : 'Streak';
}

export function initEnvironmentControls(store, showToast) {
  const hud = document.querySelector('.nav-hud-stats');
  if (!hud || document.getElementById('btn-toggle-time')) return;

  const savedTime = localStorage.getItem('javaquest_time_of_day') || 'day';
  const savedLang = localStorage.getItem('javaquest_lang') || 'en';
  document.body.setAttribute('data-time-of-day', savedTime);
  store.setState({ timeOfDay: savedTime, lang: savedLang });

  // 1. Day / Night Clock Toggle
  const timeBtn = document.createElement('button');
  timeBtn.type = 'button';
  timeBtn.id = 'btn-toggle-time';
  timeBtn.className = 'env-control-btn';
  timeBtn.textContent = savedTime === 'night' ? '🌙 NIGHT' : '☀️ DAY';
  timeBtn.title = 'Toggle Minecraft Day / Night Sky';
  timeBtn.addEventListener('click', () => {
    const current = document.body.getAttribute('data-time-of-day') || 'day';
    const next = current === 'day' ? 'night' : 'day';
    document.body.setAttribute('data-time-of-day', next);
    localStorage.setItem('javaquest_time_of_day', next);
    store.setState({ timeOfDay: next });
    timeBtn.textContent = next === 'night' ? '🌙 NIGHT' : '☀️ DAY';
  });

  // 2. C418 Ambient Music Synth Toggle
  const bgmBtn = document.createElement('button');
  bgmBtn.type = 'button';
  bgmBtn.id = 'btn-toggle-bgm';
  bgmBtn.className = 'env-control-btn';
  bgmBtn.textContent = '🔇 BGM: OFF';
  bgmBtn.title = 'Toggle Ambient C418-Style Music';
  bgmBtn.addEventListener('click', () => toggleAmbientBgm(bgmBtn, showToast));

  // 3. EN / BM Language Toggle
  const langBtn = document.createElement('button');
  langBtn.type = 'button';
  langBtn.id = 'btn-toggle-lang';
  langBtn.className = 'env-control-btn';
  langBtn.textContent = savedLang === 'bm' ? '🇲🇾 BM' : '🌐 EN';
  langBtn.title = 'Switch English / Bahasa Melayu';
  langBtn.addEventListener('click', () => {
    const currentLang = store.getState().lang || 'en';
    const nextLang = currentLang === 'en' ? 'bm' : 'en';
    localStorage.setItem('javaquest_lang', nextLang);
    store.setState({ lang: nextLang });
    langBtn.textContent = nextLang === 'bm' ? '🇲🇾 BM' : '🌐 EN';
    applyLanguage(nextLang);
  });

  const authBtn = document.getElementById('nav-auth-item');
  if (authBtn) {
    hud.insertBefore(timeBtn, authBtn);
    hud.insertBefore(bgmBtn, authBtn);
    hud.insertBefore(langBtn, authBtn);
  } else {
    hud.append(timeBtn, bgmBtn, langBtn);
  }

  applyLanguage(savedLang);
}
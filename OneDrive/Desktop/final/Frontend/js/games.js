export const GameEngine = {
  currentAnswer: '',
  timerInterval: null,
  remainingSeconds: 60,
  keyHandler: null,

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  },

  startTimer(seconds = 60, timerId = 'arena-timer', onTimeout = null) {
    this.stopTimer();
    this.remainingSeconds = seconds;
    const el = document.getElementById(timerId);

    const tick = () => {
      if (!el) return;
      el.textContent = this.remainingSeconds > 0 ? `${this.remainingSeconds}s` : `0s (Creeper Boom!)`;
      el.style.color = this.remainingSeconds <= 10 ? 'var(--color-crimson)' : 'var(--color-amber)';
    };
    tick();

    this.timerInterval = setInterval(() => {
      this.remainingSeconds -= 1;
      tick();
      if (this.remainingSeconds <= 0) {
        this.stopTimer();
        if (onTimeout) onTimeout();
      }
    }, 1000);
  },

  renderGame(game, containerId, { onTimeout } = {}) {
    const container = document.getElementById(containerId);
    if (!container || !game) return;
    container.innerHTML = '';
    this.currentAnswer = '';

    // Remove the previous game's keyboard shortcuts.
    if (this.keyHandler) {
      document.removeEventListener('keydown', this.keyHandler);
      this.keyHandler = null;
    }

    // Switch full-page Minecraft Dimension background theme
    document.body.classList.remove('theme-minecraft-home', 'theme-overworld', 'theme-nether', 'theme-end');
    const workspace = container.closest('.arena-workspace') || container;
    workspace.classList.remove('dimension-overworld', 'dimension-nether', 'dimension-end');

    if (game.mode === 'BUG_HUNTER') {
      document.body.classList.add('theme-overworld');
      workspace.classList.add('dimension-overworld');
    } else if (game.mode === 'OUTPUT_PREDICTOR') {
      document.body.classList.add('theme-nether');
      workspace.classList.add('dimension-nether');
    } else if (game.mode === 'CODE_BLOCKS') {
      document.body.classList.add('theme-end');
      workspace.classList.add('dimension-end');
    }

    this.startTimer(game.timeLimit || 60, 'arena-timer', onTimeout);

    if (game.mode === 'BUG_HUNTER') this.renderBugHunter(game, container);
    else if (game.mode === 'OUTPUT_PREDICTOR') this.renderOutputPredictor(game, container);
    else if (game.mode === 'CODE_BLOCKS') this.renderCodeBlocks(game, container);
  },

  getAnswer() { return this.currentAnswer; },

  renderBugHunter(game, container) {
    this.currentAnswer = game.starterCode || '';
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:grid; grid-template-columns:40px 1fr; background:var(--bg-slot); border:2px solid var(--border-hairline); min-height:250px;';
    const gutter = document.createElement('div');
    gutter.style.cssText = 'padding:12px 6px; text-align:right; color:var(--text-dim); font-size:0.82rem; line-height:1.6; user-select:none;';
    const ta = document.createElement('textarea');
    ta.className = 'code-editor';
    ta.spellcheck = false;
    ta.value = this.currentAnswer;
    ta.style.cssText = 'width:100%; min-height:250px; padding:12px; background:transparent; color:var(--text-primary); border:none; outline:none; font-family:var(--font-mono); font-size:0.86rem; line-height:1.6; font-variant-ligatures:none;';

    const sync = () => {
      gutter.innerHTML = Array.from({ length: ta.value.split('\n').length }, (_, i) => i + 1).join('<br>');
    };
    ta.addEventListener('input', () => { this.currentAnswer = ta.value; sync(); });
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = ta.selectionStart;
        ta.value = ta.value.substring(0, s) + '    ' + ta.value.substring(ta.selectionEnd);
        ta.selectionStart = ta.selectionEnd = s + 4;
        this.currentAnswer = ta.value;
        sync();
      }
    });
    sync();
    wrap.append(gutter, ta);
    container.appendChild(wrap);
  },

  renderOutputPredictor(game, container) {
    const pre = document.createElement('pre');
    pre.style.cssText = 'padding:14px; background:var(--bg-slot); border:2px solid var(--border-hairline); font-size:0.86rem; line-height:1.6; overflow-x:auto; font-variant-ligatures:none; margin-bottom:12px;';
    pre.textContent = game.starterCode || '';
    container.appendChild(pre);

    const input = document.createElement('input');
    input.placeholder = '$ java NetherTrial > Type output or click option (keys 1-4)...';
    input.style.cssText = 'width:100%; padding:10px; background:#090a0d; border:2px solid var(--color-nether); color:var(--text-primary); font-family:var(--font-mono); margin-bottom:12px;';
    container.appendChild(input);

    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid; grid-template-columns:repeat(2, 1fr); gap:10px;';
    const buttons = [];

    const choose = (i) => {
      const opt = (game.options || [])[i];
      if (opt === undefined) return;
      input.value = opt;
      this.currentAnswer = opt;
      buttons.forEach((b, idx) => { b.style.outline = idx === i ? '2px solid var(--color-nether)' : 'none'; });
    };

    input.addEventListener('input', () => {
      this.currentAnswer = input.value;
      buttons.forEach(b => { b.style.outline = 'none'; });
    });

    (game.options || []).forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = `[${i + 1}] ${opt}`;
      btn.addEventListener('click', () => choose(i));
      buttons.push(btn);
      grid.appendChild(btn);
    });
    container.appendChild(grid);

    // 1-4 shortcut keys (ignored while typing in the box or when the arena is not visible).
    this.keyHandler = (e) => {
      const arena = document.getElementById('view-arena');
      if (!arena || !arena.classList.contains('active-view')) return;
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[1-9]$/.test(e.key)) choose(Number(e.key) - 1);
    };
    document.addEventListener('keydown', this.keyHandler);
  },

  renderCodeBlocks(game, container) {
    const original = game.blocks || [];
    // Fisher-Yates shuffle; reshuffle if we accidentally produced the solved order.
    const shuffled = [...original];
    do {
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
    } while (shuffled.length > 1 && shuffled.every((line, i) => line === original[i]));

    const list = document.createElement('div');
    list.style.cssText = 'display:flex; flex-direction:column; gap:8px;';

    const update = () => {
      this.currentAnswer = [...list.querySelectorAll('.tile-txt')].map(el => el.textContent).join('\n');
    };

    let dragged = null;
    shuffled.forEach(line => {
      const tile = document.createElement('div');
      tile.draggable = true;
      tile.style.cssText = 'display:flex; justify-content:space-between; align-items:center; padding:10px 12px; background:var(--bg-elevated); border:2px solid var(--border-subtle); font-size:0.84rem; cursor:grab;';

      const txt = document.createElement('span');
      txt.className = 'tile-txt';
      txt.style.whiteSpace = 'pre';
      txt.textContent = line;

      const controls = document.createElement('div');
      const up = document.createElement('button');
      up.type = 'button'; up.textContent = '↑';
      const dn = document.createElement('button');
      dn.type = 'button'; dn.textContent = '↓';
      controls.append(up, ' ', dn);
      tile.append(txt, controls);

      up.addEventListener('click', () => {
        if (tile.previousElementSibling) { list.insertBefore(tile, tile.previousElementSibling); update(); }
      });
      dn.addEventListener('click', () => {
        if (tile.nextElementSibling) { list.insertBefore(tile.nextElementSibling, tile); update(); }
      });

      tile.addEventListener('dragstart', (e) => {
        dragged = tile;
        tile.style.opacity = '0.5';
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', line); // Firefox needs data to start a drag
      });
      tile.addEventListener('dragend', () => {
        tile.style.opacity = '';
        dragged = null;
        update();
      });
      list.appendChild(tile);
    });

    list.addEventListener('dragover', (e) => {
      if (!dragged) return;
      e.preventDefault();
      const after = [...list.children].find(c => c !== dragged && e.clientY < c.getBoundingClientRect().top + c.offsetHeight / 2);
      list.insertBefore(dragged, after || null);
    });
    list.addEventListener('drop', (e) => { e.preventDefault(); update(); });

    container.appendChild(list);
    update();
  }
};

// Module F：休閒遊戲。兩個遊戲共用時間、暫停、個人紀錄和返回流程。
function initGames() {
  const el = id => document.getElementById(id);
  const levels = [
    { label: 'gameEasy', size: 8, count: 10 },
    { label: 'gameNormal', size: 10, count: 18 },
    { label: 'gameHard', size: 12, count: 30 }
  ];
  const limit = 30000;
  const stored = load('gameRecords', null);
  const score = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;
  const records = {
    monkey: score(stored?.monkey),
    mines: levels.map((_, i) => score(stored?.mines?.[i]))
  };
  const rounds = { monkey: null, mines: null };
  let game = null;
  let timer = null;
  let held = null;
  let suppressClick = null;

  function makeRound(kind, level = 0) {
    const common = { kind, level, phase: 'ready', elapsed: 0, newBest: false };
    if (kind === 'monkey') {
      return { ...common, score: 0, target: -1, previous: -1, turn: 0, next: 0, feedback: null };
    }
    const { size, count } = levels[level];
    const cells = Array.from({ length: size * size }, () => ({
      mine: false, clue: 0, open: false, flag: false
    }));
    return { ...common, size, count, cells, open: 0, flags: 0, flagMode: false, hit: -1 };
  }

  function time(ms) {
    const seconds = Math.floor(ms / 1000);
    const pad = n => String(n).padStart(2, '0');
    return pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60);
  }

  function lobby() {
    el('games-lobby').hidden = false;
    el('game-play').hidden = true;
    el('game-monkey-best').textContent = tf('gameRecords', { n: records.monkey });
    const level = rounds.mines?.level ?? Math.max(0, records.mines.findIndex(n => n > 0));
    const best = records.mines[level];
    el('game-mines-best').textContent = best
      ? tf('gameFast', { level: t(levels[level].label), time: time(best) }) : t('gameNoRecord');
    for (const card of document.querySelectorAll('.game-choice')) {
      const round = rounds[card.dataset.play];
      if (round?.phase === 'paused') {
        card.querySelector('.game-record').textContent = t('gameResume');
      }
    }
  }

  function choose(kind) {
    if (!rounds[kind]) rounds[kind] = makeRound(kind);
    game = rounds[kind];
    el('games-lobby').hidden = true;
    el('game-play').hidden = false;
    buildBoard();
    render();
  }

  function back() {
    if (!game) return false;
    pause();
    cancelHold();
    game = null;
    lobby();
    return true;
  }

  // 使用單調時鐘計算經過時間，避免把計時器回呼次數當成真實時間。
  function start() {
    if (!game || !['ready', 'paused'].includes(game.phase)) return;
    game.started = performance.now() - game.elapsed;
    game.phase = 'playing';
    tick();
    if (game.phase === 'playing') timer = setInterval(tick, game.kind === 'monkey' ? 35 : 150);
    render();
  }

  function stopClock() {
    clearInterval(timer);
    timer = null;
    cancelHold();
  }

  function clockText() {
    if (game.kind === 'monkey') return time(Math.ceil((limit - game.elapsed) / 1000) * 1000);
    return time(game.elapsed);
  }

  function tick() {
    if (game?.phase !== 'playing') return;
    game.elapsed = performance.now() - game.started;
    if (game.kind === 'monkey') {
      if (game.elapsed >= limit) {
        game.elapsed = limit;
        finish('done');
        return;
      }
      if (game.feedback && game.elapsed >= game.feedback.until) {
        game.feedback = null;
        drawHoles();
      }
      if (game.elapsed >= game.next) nextMonkey();
    }
    const value = clockText();
    if (el('game-clock').textContent !== value) el('game-clock').textContent = value;
  }

  function pause() {
    cancelHold();
    if (game?.phase !== 'playing') return;
    tick();
    if (game.phase !== 'playing') return;
    stopClock();
    game.phase = 'paused';
    render();
  }

  function finish(phase) {
    stopClock();
    game.phase = phase;
    if (phase === 'done') {
      game.target = -1;
      game.feedback = null;
      if (game.score > records.monkey) {
        records.monkey = game.score;
        game.newBest = true;
      }
    }
    if (phase === 'won') {
      const result = Math.max(1000, Math.floor(game.elapsed / 1000) * 1000);
      game.elapsed = result;
      if (!records.mines[game.level] || result < records.mines[game.level]) {
        records.mines[game.level] = result;
        game.newBest = true;
      }
    }
    if (game.newBest) el('game-storage').hidden = save('gameRecords', records);
    render();
  }

  function reset(level = game.level) {
    const live = game.phase === 'playing';
    const hasProgress = live || game.phase === 'paused' || (game.phase === 'ready' && game.flags > 0);
    if (live) pause();
    if (game.phase === 'done' && live) return;
    if (hasProgress && !confirm(t('gameRestartAsk'))) {
      if (live && !document.hidden) start();
      return;
    }
    stopClock();
    const kind = game.kind;
    rounds[kind] = makeRound(kind, level);
    choose(kind);
    if (kind === 'monkey') start();
  }

  function render() {
    const monkey = game.kind === 'monkey';
    const paused = game.phase === 'paused';
    const ended = ['won', 'lost', 'done'].includes(game.phase);
    const best = records.mines[game.level];
    el('game-play').className = monkey ? 'game-jungle' : 'game-coast';
    el('game-title').textContent = t(monkey ? 'gameMonkey' : 'gameMines');
    el('game-amount-label').textContent = t(monkey ? 'gameScore' : 'gameRemain');
    el('game-amount').textContent = monkey ? game.score : game.count - game.flags;
    el('game-clock-label').textContent = t(monkey ? 'gameCountdown' : 'gameTime');
    el('game-clock').textContent = clockText();
    el('game-best-label').textContent = t(monkey ? 'gameRecord' : 'gameBestTime');
    el('game-best').textContent = monkey ? records.monkey : best ? time(best) : '–';
    el('game-pause').disabled = ended || game.phase === 'ready';
    el('game-pause').textContent = t(paused ? 'gameResume' : 'pause');
    el('game-reset').hidden = ended || (monkey && game.phase === 'ready');
    el('game-levels').hidden = monkey;
    el('game-levels').setAttribute('aria-label', t('gameLevel'));
    for (const btn of el('game-levels').children) {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.level) === game.level));
    }
    el('monkey-field').hidden = !monkey;
    el('mine-board').hidden = monkey;
    el('mine-tools').hidden = monkey || ended;
    el('game-help').textContent = t(monkey ? 'gameMonkeyHelp' : 'gameMineHelp');
    el('game-overlay').hidden = !(paused || (monkey && game.phase === 'ready'));
    el('game-overlay-title').textContent = t(paused ? 'gamePaused' : 'gameReady');
    el('game-overlay-text').textContent = t(paused ? 'gamePausedHint' : 'gameReadyHint');
    el('game-continue').textContent = t(paused ? 'gameResume' : 'gameBegin');
    el('game-result').hidden = !ended;
    if (ended) {
      let text = t('gameLoss');
      if (monkey) text = tf('gameOver', { n: game.score });
      if (game.phase === 'won') text = tf('gameWin', { time: time(game.elapsed) });
      el('game-outcome').textContent = text + (game.newBest ? ' ' + t('gameNewBest') : '');
    }
    if (monkey) drawHoles();
    else drawMines();
  }

  // 打猴子：每五次出現一隻皇冠猴，不連續出現在同一個洞。
  function nextMonkey() {
    const last = game.previous;
    let n = Math.floor(Math.random() * (last < 0 ? 9 : 8));
    if (last >= 0 && n >= last) n++;
    game.target = game.previous = n;
    game.turn++;
    game.value = game.turn % 5 === 0 ? 3 : 1;
    game.next = game.elapsed + 1060 - 510 * (game.elapsed / limit);
    drawHoles();
  }

  function hit(n) {
    if (game?.kind !== 'monkey' || game.phase !== 'playing') return;
    const visible = game.target;
    tick();
    if (game.phase !== 'playing' || visible !== n || game.target !== n) return;
    game.score += game.value;
    game.feedback = { index: n, value: game.value, until: game.elapsed + 290 };
    game.target = -1;
    game.next = game.elapsed + 200;
    el('game-amount').textContent = game.score;
    drawHoles();
  }

  function drawHoles() {
    [...el('monkey-holes').children].forEach((hole, i) => {
      const active = game.target === i;
      const bonus = active && game.value === 3;
      hole.classList.toggle('is-up', active);
      hole.classList.toggle('is-gold', bonus);
      hole.classList.toggle('is-hit', game.feedback?.index === i);
      hole.querySelector('b').textContent = '+' + (game.feedback?.value || 1);
      hole.setAttribute('aria-label', tf(active ? 'gameTarget' : 'gameHole', { n: i + 1, points: game.value }));
      hole.disabled = game.phase !== 'playing';
    });
  }

  // 踩地雷：以一維索引保存棋盤，計算鄰格時分別檢查列和欄，避免左右穿越。
  function neighbors(index) {
    const n = game.size;
    const row = Math.floor(index / n);
    const col = index % n;
    const result = [];
    for (let r = Math.max(0, row - 1); r <= Math.min(row + 1, n - 1); r++) {
      for (let c = Math.max(0, col - 1); c <= Math.min(col + 1, n - 1); c++) {
        const next = r * n + c;
        if (next !== index) result.push(next);
      }
    }
    return result;
  }

  function plant(first) {
    const safe = new Set([first, ...neighbors(first)]);
    const choices = game.cells.map((_, i) => i).filter(i => !safe.has(i));
    // 部分 Fisher-Yates 洗牌：抽出指定數量的不重複地雷。
    for (let i = 0; i < game.count; i++) {
      const j = i + Math.floor(Math.random() * (choices.length - i));
      [choices[i], choices[j]] = [choices[j], choices[i]];
      game.cells[choices[i]].mine = true;
      neighbors(choices[i]).forEach(n => game.cells[n].clue++);
    }
  }

  function mineAction(index, flag = game?.flagMode) {
    if (game?.kind !== 'mines' || !['ready', 'playing'].includes(game.phase)) return;
    const cell = game.cells[index];
    if (cell.open) return;
    if (flag) {
      if (!cell.flag && game.flags === game.count) {
        el('game-help').textContent = t('gameNoFlags');
        return;
      }
      cell.flag = !cell.flag;
      game.flags += cell.flag ? 1 : -1;
      render();
      return;
    }
    if (cell.flag) return;
    if (game.phase === 'ready') {
      plant(index);
      start();
    }
    game.elapsed = performance.now() - game.started;
    if (cell.mine) {
      game.hit = index;
      finish('lost');
      return;
    }
    // 空白區使用佇列展開，遇到數字、旗子或已翻開的格子就停止。
    const queue = [index];
    for (let k = 0; k < queue.length; k++) {
      const i = queue[k];
      const next = game.cells[i];
      if (next.open || next.flag || next.mine) continue;
      next.open = true;
      game.open++;
      if (next.clue === 0) queue.push(...neighbors(i));
    }
    if (game.open === game.cells.length - game.count) {
      game.cells.forEach(c => { c.flag = c.mine; });
      game.flags = game.count;
      finish('won');
    } else render();
  }

  function drawMines() {
    const frozen = game.phase === 'paused' || game.phase === 'lost' || game.phase === 'won';
    el('mine-open').setAttribute('aria-pressed', String(!game.flagMode));
    el('mine-flag').setAttribute('aria-pressed', String(game.flagMode));
    el('mine-open').disabled = el('mine-flag').disabled = frozen;
    const buttons = el('mine-board').children;
    game.cells.forEach((cell, i) => {
      const btn = buttons[i];
      const lost = game.phase === 'lost';
      const wrong = lost && cell.flag && !cell.mine;
      let state = t('gameCovered');
      let style = 'covered';
      if (cell.open) {
        style = 'open n' + cell.clue;
        state = cell.clue ? tf('gameClue', { n: cell.clue }) : t('gameEmpty');
      } else if (cell.flag) {
        state = t(wrong ? 'gameWrong' : 'gameFlagged');
        style = wrong ? 'wrong' : 'flagged';
      } else if (lost && cell.mine) {
        state = t('gameMine');
        style = i === game.hit ? 'exploded' : 'mine';
      }
      if (btn.className !== style) {
        btn.className = style;
        if (cell.flag) btn.innerHTML = gameArt.flag;
        else if (lost && cell.mine) btn.innerHTML = gameArt.mine;
        else btn.textContent = cell.open && cell.clue ? cell.clue : '';
      }
      btn.disabled = frozen;
      btn.setAttribute('aria-label', tf('gameCell', {
        r: Math.floor(i / game.size) + 1, c: i % game.size + 1, state
      }));
    });
  }

  function buildBoard() {
    const monkey = game.kind === 'monkey';
    const board = el(monkey ? 'monkey-holes' : 'mine-board');
    board.replaceChildren();
    board.style.setProperty('--side', monkey ? 3 : game.size);
    for (let i = 0; i < (monkey ? 9 : game.cells.length); i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.index = String(i);
      if (monkey) {
        btn.innerHTML = '<span class="hole-shadow"></span><span class="monkey-mask"><span class="monkey-sprite">' +
          gameArt.monkey(false) + gameArt.monkey(true) + '</span></span><b aria-hidden="true"></b>';
        btn.addEventListener('click', () => hit(i));
      } else btn.addEventListener('click', () => {
        if (suppressClick?.btn === btn && performance.now() < suppressClick.until) {
          suppressClick = null;
          return;
        }
        mineAction(i);
      });
      board.append(btn);
    }
  }

  // 長按後吃掉同一次觸控產生的 click，避免插旗後又立刻翻開。
  function cancelHold() {
    if (held) clearTimeout(held.timeout);
    held = null;
  }

  const board = el('mine-board');
  board.addEventListener('contextmenu', event => {
    event.preventDefault();
    const btn = event.target.closest('button');
    if (btn && event.pointerType !== 'touch' && !held && event.button === 2) {
      if (suppressClick?.btn === btn && performance.now() < suppressClick.until) return;
      mineAction(Number(btn.dataset.index), true);
    }
  });
  board.addEventListener('pointerdown', event => {
    cancelHold();
    suppressClick = null;
    const btn = event.target.closest('button');
    if (!btn || btn.disabled || event.pointerType === 'mouse' || !event.isPrimary) return;
    const timeout = setTimeout(() => {
      suppressClick = { btn, until: Infinity };
      mineAction(Number(btn.dataset.index), true);
    }, 450);
    held = { id: event.pointerId, x: event.clientX, y: event.clientY, timeout };
  });
  board.addEventListener('pointermove', event => {
    if (held && Math.hypot(event.clientX - held.x, event.clientY - held.y) > 10) cancelHold();
  });
  for (const name of ['pointercancel', 'pointerup']) {
    window.addEventListener(name, event => {
      if (held?.id === event.pointerId) {
        if (suppressClick) suppressClick.until = performance.now() + 800;
        cancelHold();
      }
    });
  }

  document.addEventListener('keydown', event => {
    if (!game || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (game.kind === 'monkey' && /^[1-9]$/.test(event.key)) hit(Number(event.key) - 1);
    if (game.kind === 'mines' && event.key.toLowerCase() === 'f' && board.contains(event.target)) {
      mineAction(Number(event.target.dataset.index), true);
    }
    if (event.key === 'Escape' && game.phase === 'playing') pause();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('pagehide', pause);
  el('game-poster-monkey').innerHTML = gameArt.poster(true);
  el('game-poster-mines').innerHTML = gameArt.poster(false);
  el('monkey-view').innerHTML = gameArt.shore();
  document.querySelectorAll('.game-choice').forEach(btn => {
    btn.addEventListener('click', () => choose(btn.dataset.play));
  });
  for (const btn of el('game-levels').children) {
    btn.addEventListener('click', () => {
      const next = Number(btn.dataset.level);
      if (game.level !== next) reset(next);
    });
  }
  el('mine-open').addEventListener('click', () => { game.flagMode = false; render(); });
  el('mine-flag').addEventListener('click', () => { game.flagMode = true; render(); });
  el('game-choose').addEventListener('click', back);
  el('game-continue').addEventListener('click', start);
  el('game-pause').addEventListener('click', () => game.phase === 'paused' ? start() : pause());
  el('game-reset').addEventListener('click', () => reset());
  el('game-replay').addEventListener('click', () => reset());
  return { enter: lobby, leave: back, back };
}

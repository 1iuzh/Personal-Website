/* ==========================================================================
   contact · 2048
   - 纯 DOM，无依赖
   - 键盘（方向键 / WASD）+ 触屏滑动
   - 最高分存 localStorage
   ========================================================================== */

(function () {
  var board = document.getElementById('g-board');
  var tilesLayer = document.getElementById('g-tiles');
  var scoreEl = document.getElementById('g-score');
  var bestEl = document.getElementById('g-best');
  var overLayer = document.getElementById('g-over');
  var restartBtn = document.getElementById('g-restart');
  var againBtn = document.getElementById('g-again');
  var cellsLayer = board.querySelector('.cells');
  if (!board || !tilesLayer) return;

  var SIZE = 4;
  var BEST_KEY = '2048-best';

  var grid = [];
  var score = 0;
  var best = 0;
  var over = false;

  try {
    best = parseInt(localStorage.getItem(BEST_KEY), 10) || 0;
  } catch (e) {
    best = 0;
  }
  if (bestEl) bestEl.textContent = String(best);

  function emptyGrid() {
    var g = [];
    for (var y = 0; y < SIZE; y++) {
      g.push([0, 0, 0, 0]);
    }
    return g;
  }

  function emptyCells() {
    var list = [];
    for (var y = 0; y < SIZE; y++) {
      for (var x = 0; x < SIZE; x++) {
        if (!grid[y][x]) list.push({ x: x, y: y });
      }
    }
    return list;
  }

  function spawn() {
    var cells = emptyCells();
    if (!cells.length) return null;
    var spot = cells[Math.floor(Math.random() * cells.length)];
    grid[spot.y][spot.x] = Math.random() < 0.9 ? 2 : 4;
    return spot;
  }

  function reset() {
    grid = emptyGrid();
    score = 0;
    over = false;
    if (scoreEl) scoreEl.textContent = '0';
    if (overLayer) overLayer.hidden = true;
    spawn();
    spawn();
    render(null);
  }

  // 把一行向一个方向压缩合并，返回合并后的行
  function collapse(line) {
    var values = line.filter(function (v) { return v; });
    var out = [];
    var gained = 0;

    for (var i = 0; i < values.length; i++) {
      if (values[i] === values[i + 1]) {
        out.push(values[i] * 2);
        gained += values[i] * 2;
        i++;
      } else {
        out.push(values[i]);
      }
    }

    while (out.length < SIZE) out.push(0);
    return { line: out, gained: gained };
  }

  function move(dir) {
    if (over) return;

    var gained = 0;
    var moved = false;
    var y, x;

    for (var i = 0; i < SIZE; i++) {
      var line = [];
      for (var j = 0; j < SIZE; j++) {
        if (dir === 'left') line.push(grid[i][j]);
        else if (dir === 'right') line.push(grid[i][SIZE - 1 - j]);
        else if (dir === 'up') line.push(grid[j][i]);
        else line.push(grid[SIZE - 1 - j][i]);
      }

      var result = collapse(line);
      gained += result.gained;

      for (var k = 0; k < SIZE; k++) {
        if (dir === 'left') {
          if (grid[i][k] !== result.line[k]) moved = true;
          grid[i][k] = result.line[k];
        } else if (dir === 'right') {
          if (grid[i][SIZE - 1 - k] !== result.line[k]) moved = true;
          grid[i][SIZE - 1 - k] = result.line[k];
        } else if (dir === 'up') {
          if (grid[k][i] !== result.line[k]) moved = true;
          grid[k][i] = result.line[k];
        } else {
          if (grid[SIZE - 1 - k][i] !== result.line[k]) moved = true;
          grid[SIZE - 1 - k][i] = result.line[k];
        }
      }
    }

    if (!moved) return;

    score += gained;
    if (scoreEl) scoreEl.textContent = String(score);
    if (score > best) {
      best = score;
      if (bestEl) bestEl.textContent = String(best);
      try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) { /* 忽略 */ }
    }

    var added = spawn();
    render(added);
    checkOver();
  }

  function canMove() {
    if (emptyCells().length) return true;
    for (var y = 0; y < SIZE; y++) {
      for (var x = 0; x < SIZE; x++) {
        var v = grid[y][x];
        if (x < SIZE - 1 && grid[y][x + 1] === v) return true;
        if (y < SIZE - 1 && grid[y + 1][x] === v) return true;
      }
    }
    return false;
  }

  function checkOver() {
    if (canMove()) return;
    over = true;
    if (overLayer) overLayer.hidden = false;
  }

  // 画 16 个背景格子，尺寸与卡片位置和方块保持一致
  function renderCells() {
    var gap = 2.5;
    var cell = (100 - gap * (SIZE + 1)) / SIZE;
    var frag = document.createDocumentFragment();

    for (var y = 0; y < SIZE; y++) {
      for (var x = 0; x < SIZE; x++) {
        var slot = document.createElement('span');
        slot.style.width = cell + '%';
        slot.style.height = cell + '%';
        slot.style.left = (gap + x * (cell + gap)) + '%';
        slot.style.top = (gap + y * (cell + gap)) + '%';
        frag.appendChild(slot);
      }
    }

    if (cellsLayer) cellsLayer.replaceChildren(frag);
  }

  function tileClass(value) {
    return 'tile v' + (value > 2048 ? 'super' : value);
  }

  function render(added) {
    var gap = 2.5;               // 百分比：格子间距
    var cell = (100 - gap * (SIZE + 1)) / SIZE;

    var frag = document.createDocumentFragment();

    for (var y = 0; y < SIZE; y++) {
      for (var x = 0; x < SIZE; x++) {
        var value = grid[y][x];
        if (!value) continue;

        var tile = document.createElement('div');
        tile.className = tileClass(value);
        tile.textContent = String(value);
        tile.style.width = cell + '%';
        tile.style.height = cell + '%';
        tile.style.left = (gap + x * (cell + gap)) + '%';
        tile.style.top = (gap + y * (cell + gap)) + '%';

        if (added && added.x === x && added.y === y) {
          tile.classList.add('is-new');
        }
        frag.appendChild(tile);
      }
    }

    tilesLayer.replaceChildren(frag);
  }

  // ---------- 键盘 ----------
  var KEYMAP = {
    ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
    w: 'up', s: 'down', a: 'left', d: 'right',
    W: 'up', S: 'down', A: 'left', D: 'right'
  };

  function inViewport() {
    var rect = board.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < window.innerHeight;
  }

  board.addEventListener('keydown', function (event) {
    var dir = KEYMAP[event.key];
    if (!dir) return;
    event.preventDefault();
    move(dir);
  });

  document.addEventListener('keydown', function (event) {
    if (document.activeElement === board) return;    // 已由棋盘处理
    var tag = (event.target && event.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    var dir = KEYMAP[event.key];
    if (!dir) return;
    if (!inViewport()) return;                        // 棋盘不在视野内时不劫持方向键
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    event.preventDefault();
    board.focus();
    move(dir);
  });

  // ---------- 触屏 ----------
  var start = null;

  board.addEventListener('pointerdown', function (event) {
    board.focus();
    start = { x: event.clientX, y: event.clientY };
  });

  board.addEventListener('pointerup', function (event) {
    if (!start) return;
    var dx = event.clientX - start.x;
    var dy = event.clientY - start.y;
    start = null;

    if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
    else move(dy > 0 ? 'down' : 'up');
  });

  function restart() {
    reset();
    board.focus();
  }

  if (restartBtn) restartBtn.addEventListener('click', restart);
  if (againBtn) againBtn.addEventListener('click', restart);

  renderCells();
  reset();
})();

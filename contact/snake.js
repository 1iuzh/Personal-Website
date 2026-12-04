/* ==========================================================================
   contact · 贪吃蛇小游戏
   - 纯 Canvas，无依赖
   - 键盘（方向键 / WASD / 空格暂停）+ 触屏滑动 + 方向键按钮
   - 页面隐藏时自动暂停
   ========================================================================== */

(function () {
  var canvas = document.getElementById("snake");
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext("2d");
  var COLS = 30;
  var ROWS = 18;
  var CELL = canvas.width / COLS;
  var STEP_MS = 120;

  var overlay = document.getElementById("game-overlay");
  var overlayText = document.getElementById("game-overlay-text");
  var scoreEl = document.getElementById("game-score");
  var bestEl = document.getElementById("game-best");
  var restartBtn = document.getElementById("game-restart");

  var STATE = {
    snake: [],
    dir: { x: 1, y: 0 },
    queue: [],
    food: { x: 0, y: 0 },
    score: 0,
    running: false,
    over: false,
    paused: false,
    acc: 0,
    last: 0,
    raf: 0,
  };

  var best = 0;
  try {
    best = parseInt(localStorage.getItem("snake-best"), 10) || 0;
  } catch (e) {
    best = 0;
  }
  bestEl.textContent = String(best);

  function setOverlay(title, hint) {
    if (!overlay) return;
    overlay.hidden = false;
    overlayText.innerHTML = "";
    var strong = document.createElement("b");
    strong.textContent = title;
    overlayText.appendChild(strong);
    if (hint) {
      var span = document.createElement("span");
      span.textContent = hint;
      overlayText.appendChild(span);
    }
  }

  function hideOverlay() {
    if (overlay) overlay.hidden = true;
  }

  function randomFood() {
    var free = [];
    for (var y = 0; y < ROWS; y++) {
      for (var x = 0; x < COLS; x++) {
        if (!STATE.snake.some(function (s) { return s.x === x && s.y === y; })) {
          free.push({ x: x, y: y });
        }
      }
    }
    return free.length
      ? free[Math.floor(Math.random() * free.length)]
      : { x: -1, y: -1 };
  }

  function reset() {
    STATE.snake = [
      { x: 10, y: 9 },
      { x: 9, y: 9 },
      { x: 8, y: 9 },
    ];
    STATE.dir = { x: 1, y: 0 };
    STATE.queue = [];
    STATE.score = 0;
    STATE.over = false;
    STATE.paused = false;
    STATE.acc = 0;
    STATE.food = randomFood();
    scoreEl.textContent = "0";
    STATE.running = true;
    STATE.last = 0;
    hideOverlay();
    cancelAnimationFrame(STATE.raf);
    STATE.raf = requestAnimationFrame(loop);
  }

  function stopWith(title, hint) {
    STATE.running = false;
    cancelAnimationFrame(STATE.raf);
    setOverlay(title, hint);
  }

  function tick() {
    if (STATE.queue.length) {
      var next = STATE.queue.shift();
      if (next.x !== -STATE.dir.x || next.y !== -STATE.dir.y) STATE.dir = next;
    }

    var head = STATE.snake[0];
    var nx = head.x + STATE.dir.x;
    var ny = head.y + STATE.dir.y;

    // 撞墙或撞到自己
    if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) {
      gameOver();
      return;
    }
    for (var i = 0; i < STATE.snake.length - 1; i++) {
      if (STATE.snake[i].x === nx && STATE.snake[i].y === ny) {
        gameOver();
        return;
      }
    }

    STATE.snake.unshift({ x: nx, y: ny });

    if (nx === STATE.food.x && ny === STATE.food.y) {
      STATE.score += 1;
      scoreEl.textContent = String(STATE.score);
      STATE.food = randomFood();
      if (STATE.score % 5 === 0 && STEP_MS > 70) STEP_MS -= 4;
    } else {
      STATE.snake.pop();
    }
  }

  function gameOver() {
    STATE.over = true;
    if (STATE.score > best) {
      best = STATE.score;
      bestEl.textContent = String(best);
      try { localStorage.setItem("snake-best", String(best)); } catch (e) { /* 忽略 */ }
    }
    stopWith("游戏结束 · 得分 " + STATE.score, "按空格或点「重新开始」再来一局");
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 食物
    ctx.fillStyle = "#7c5cfc";
    ctx.beginPath();
    ctx.arc(
      STATE.food.x * CELL + CELL / 2,
      STATE.food.y * CELL + CELL / 2,
      CELL * 0.32,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // 蛇
    for (var i = STATE.snake.length - 1; i >= 0; i--) {
      var seg = STATE.snake[i];
      ctx.fillStyle = i === 0 ? "#2a44c4" : "#4361ee";
      var pad = i === 0 ? 1 : 2;
      var x = seg.x * CELL + pad;
      var y = seg.y * CELL + pad;
      var w = CELL - pad * 2;
      var r = CELL * 0.28;

      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(x, y, w, w, r);
        ctx.fill();
      } else {
        ctx.fillRect(x, y, w, w);
      }
    }
  }

  function loop(now) {
    if (!STATE.running) return;
    if (!STATE.last) STATE.last = now;
    var delta = now - STATE.last;
    STATE.last = now;

    if (!STATE.paused) {
      STATE.acc += delta;
      while (STATE.acc >= STEP_MS && STATE.running) {
        STATE.acc -= STEP_MS;
        tick();
      }
      if (STATE.running) draw();
    }

    STATE.raf = requestAnimationFrame(loop);
  }

  function pushDirection(x, y) {
    if (STATE.over) return;
    // 队列最多缓存两个转向，避免快速连按丢指令
    if (STATE.queue.length < 2) STATE.queue.push({ x: x, y: y });
    if (!STATE.running) reset();
  }

  function togglePause() {
    if (STATE.over || !STATE.running) return;
    STATE.paused = !STATE.paused;
    if (STATE.paused) setOverlay("已暂停", "按空格继续");
    else hideOverlay();
  }

  // ---------- 键盘 ----------
  canvas.addEventListener("keydown", function (event) {
    var k = event.key;
    var map = {
      ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
      w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
      W: [0, -1], S: [0, 1], A: [-1, 0], D: [1, 0],
    };

    if (k === " " || k === "Spacebar") {
      event.preventDefault();
      if (STATE.over) reset();
      else togglePause();
      return;
    }

    if (map[k]) {
      event.preventDefault();
      if (STATE.over) reset();
      pushDirection(map[k][0], map[k][1]);
    }
  });

  // ---------- 触屏 / 鼠标 ----------
  var touchStart = null;

  canvas.addEventListener("pointerdown", function (event) {
    canvas.focus();
    touchStart = { x: event.clientX, y: event.clientY };
  });

  canvas.addEventListener("pointerup", function (event) {
    if (!touchStart) return;
    var dx = event.clientX - touchStart.x;
    var dy = event.clientY - touchStart.y;
    touchStart = null;

    if (Math.abs(dx) < 16 && Math.abs(dy) < 16) {
      if (STATE.over) reset();
      else if (!STATE.running) reset();
      return;
    }

    if (Math.abs(dx) > Math.abs(dy)) pushDirection(dx > 0 ? 1 : -1, 0);
    else pushDirection(0, dy > 0 ? 1 : -1);
  });

  // ---------- 方向键按钮（手机） ----------
  var dpad = document.getElementById("game-dpad");
  if (dpad) {
    dpad.addEventListener("click", function (event) {
      var btn = event.target.closest("button[data-dir]");
      if (!btn) return;
      var dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
      var d = dirs[btn.dataset.dir];
      if (!d) return;
      if (STATE.over) reset();
      pushDirection(d[0], d[1]);
    });
  }

  if (restartBtn) {
    restartBtn.addEventListener("click", function () {
      reset();
      canvas.focus();
    });
  }

  // ---------- 页面隐藏时暂停 ----------
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && STATE.running && !STATE.paused && !STATE.over) {
      STATE.paused = true;
      setOverlay("已暂停", "回到页面后按空格继续");
    }
  });

  // 初始状态
  STATE.snake = [
    { x: 10, y: 9 },
    { x: 9, y: 9 },
    { x: 8, y: 9 },
  ];
  STATE.food = randomFood();
  draw();
  setOverlay("按方向键或滑动开始", "吃掉方块，别撞墙也别咬到自己");
})();

/* ==========================================================================
   contact · 恐龙跳一跳（Chrome 断网页风格）
   - Canvas 像素风，无依赖
   - 空格 / ↑ / 点击 / 触摸跳跃，撞到仙人掌结束
   - 分数与最高分（localStorage），切页自动暂停
   ========================================================================== */

(function () {
  var canvas = document.getElementById('dino');
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext('2d');
  var msg = document.getElementById('dino-msg');
  var scoreEl = document.getElementById('dino-score');
  var bestEl = document.getElementById('dino-best');
  var restartBtn = document.getElementById('dino-restart');

  var W = canvas.width;
  var H = canvas.height;
  var GROUND = H - 40;

  var GRAY = '#535353';
  var LIGHT = '#a8a8a8';

  var state = 'ready';        // ready | running | over
  var speed = 380;
  var score = 0;
  var best = 0;
  var time = 0;
  var lastTs = 0;
  var rafId = 0;
  var legTimer = 0;
  var legFrame = 0;

  var dino = { x: 62, y: 0, w: 48, h: 50, vy: 0, jumping: false };
  var obstacles = [];
  var clouds = [];
  var nextSpawn = 0;
  var groundOffset = 0;

  try {
    best = parseInt(localStorage.getItem('dino-best'), 10) || 0;
  } catch (e) {
    best = 0;
  }
  if (bestEl) bestEl.textContent = String(best);

  function groundY() { return GROUND - dino.h; }

  function reset() {
    state = 'ready';
    speed = 380;
    score = 0;
    time = 0;
    dino.y = groundY();
    dino.vy = 0;
    dino.jumping = false;
    obstacles = [];
    clouds = [];
    nextSpawn = 1.2;
    groundOffset = 0;
    if (scoreEl) scoreEl.textContent = '0';
    setButtonLabel('开始游戏');
    showMsg('按空格键开始', '手机可直接点击画面');
    draw();
  }

  function showMsg(title, hint) {
    if (!msg) return;
    msg.hidden = false;
    msg.replaceChildren();
    var b = document.createElement('b');
    b.textContent = title;
    msg.appendChild(b);
    if (hint) {
      var span = document.createElement('span');
      span.textContent = hint;
      msg.appendChild(span);
    }
  }

  function hideMsg() {
    if (msg) msg.hidden = true;
  }

  function setButtonLabel(text) {
    if (restartBtn) restartBtn.textContent = text;
  }

  function jump() {
    if (state === 'ready') {
      state = 'running';
      setButtonLabel('重新开始');
      hideMsg();
      dino.vy = -600;
      dino.jumping = true;
      return;
    }
    if (state === 'over') {
      reset();
      state = 'running';
      hideMsg();
      dino.vy = -600;
      dino.jumping = true;
      return;
    }
    if (state === 'running' && !dino.jumping) {
      dino.vy = -600;
      dino.jumping = true;
    }
  }

  function spawnObstacle() {
    var big = Math.random() < 0.35;
    obstacles.push({
      x: W + 20,
      w: big ? 24 : 15,
      h: big ? 52 : 36,
      big: big
    });
    nextSpawn = 1.0 + Math.random() * 0.8;
  }

  function update(dt) {
    time += dt;

    // 速度随时间缓慢提升
    speed = Math.min(820, 380 + time * 9);

    // 恐龙重力
    if (dino.jumping) {
      dino.vy += 2200 * dt;
      dino.y += dino.vy * dt;
      if (dino.y >= groundY()) {
        dino.y = groundY();
        dino.vy = 0;
        dino.jumping = false;
      }
    }

    // 跑步动画
    legTimer += dt;
    if (legTimer > 0.1) {
      legTimer = 0;
      legFrame = legFrame ? 0 : 1;
    }

    // 地面滚动
    groundOffset = (groundOffset + speed * dt) % 24;

    // 障碍
    nextSpawn -= dt;
    if (nextSpawn <= 0) spawnObstacle();

    for (var i = obstacles.length - 1; i >= 0; i--) {
      var o = obstacles[i];
      o.x -= speed * dt;
      if (o.x + o.w < -20) obstacles.splice(i, 1);
    }

    // 云
    if (clouds.length < 3 && Math.random() < dt * 0.5) {
      clouds.push({ x: W + 40, y: 30 + Math.random() * 60, w: 46 });
    }
    for (var c = clouds.length - 1; c >= 0; c--) {
      clouds[c].x -= speed * 0.35 * dt;
      if (clouds[c].x + clouds[c].w < 0) clouds.splice(c, 1);
    }

    // 分数
    score += speed * dt * 0.02;
    if (scoreEl) scoreEl.textContent = String(Math.floor(score));

    // 碰撞
    var box = { x: dino.x + 8, y: dino.y + 6, w: dino.w - 16, h: dino.h - 8 };
    for (var k = 0; k < obstacles.length; k++) {
      var ob = obstacles[k];
      var hit = { x: ob.x + 3, y: GROUND - ob.h, w: ob.w - 6, h: ob.h };
      if (box.x < hit.x + hit.w && box.x + box.w > hit.x &&
          box.y < hit.y + hit.h && box.y + box.h > hit.y) {
        gameOver();
        return;
      }
    }
  }

  function gameOver() {
    state = 'over';
    setButtonLabel('重新开始');
    cancelAnimationFrame(rafId);
    if (score > best) {
      best = Math.floor(score);
      if (bestEl) bestEl.textContent = String(best);
      try { localStorage.setItem('dino-best', String(best)); } catch (e) { /* 忽略 */ }
    }
    showMsg('撞到仙人掌了 · 得分 ' + Math.floor(score), '按空格键或点击画面再来一次');
    draw();
  }

  // ---------- 绘制 ----------
  var DINO_ART = [
    "........................",
    "..............######....",
    ".............########...",
    ".............##.######..",
    ".............########...",
    ".............#######....",
    ".............######.....",
    "..............####......",
    "..............####......",
    "#.............####......",
    "##...........#####......",
    "###.........######......",
    "####.......#######......",
    "#####.....########......",
    "######################..",
    ".#####################..",
    "..####################..",
    "...###################..",
    "....##################..",
    ".....#################..",
    "......###############...",
    ".......############.....",
  ];
  var CELL = 2;

  function drawDino(x, y, jumping, frame) {
    ctx.fillStyle = GRAY;

    for (var r = 0; r < DINO_ART.length; r++) {
      var row = DINO_ART[r];
      for (var c = 0; c < row.length; c++) {
        if (row.charAt(c) === '#') {
          ctx.fillRect(x + c * CELL, y + r * CELL, CELL, CELL);
        }
      }
    }

    // 眼睛
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + 15 * CELL, y + 3 * CELL, CELL, CELL);

    // 腿：跑步时交替，起跳时并拢
    ctx.fillStyle = GRAY;
    var legTop = y + DINO_ART.length * CELL;
    if (jumping) {
      ctx.fillRect(x + 9 * CELL, legTop, CELL * 2, CELL * 3);
      ctx.fillRect(x + 15 * CELL, legTop, CELL * 2, CELL * 3);
    } else if (frame) {
      ctx.fillRect(x + 9 * CELL, legTop, CELL * 2, CELL * 3);
      ctx.fillRect(x + 15 * CELL, legTop, CELL * 2, CELL * 2);
    } else {
      ctx.fillRect(x + 9 * CELL, legTop, CELL * 2, CELL * 2);
      ctx.fillRect(x + 15 * CELL, legTop, CELL * 2, CELL * 3);
    }
  }

  function drawCactus(o) {
    var y = GROUND - o.h;
    ctx.fillStyle = GRAY;

    // 主干
    ctx.fillRect(o.x + o.w / 2 - 4, y, 8, o.h);
    // 侧枝
    ctx.fillRect(o.x, y + o.h * 0.35, 5, o.h * 0.3);
    ctx.fillRect(o.x, y + o.h * 0.35, o.w / 2 - 4 + 1, 5);
    ctx.fillRect(o.x + o.w - 5, y + o.h * 0.25, 5, o.h * 0.35);
    ctx.fillRect(o.x + o.w / 2 - 4, y + o.h * 0.25, o.w / 2 - 1, 5);
  }

  function drawCloud(c) {
    ctx.fillStyle = LIGHT;
    ctx.fillRect(c.x, c.y, c.w, 6);
    ctx.fillRect(c.x + 8, c.y - 6, c.w - 16, 6);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // 云
    clouds.forEach(drawCloud);

    // 地平线与碎石
    ctx.fillStyle = GRAY;
    ctx.fillRect(0, GROUND, W, 2);

    ctx.fillStyle = LIGHT;
    for (var x = -groundOffset; x < W; x += 24) {
      ctx.fillRect(x, GROUND + 6, 10, 2);
    }

    // 障碍
    obstacles.forEach(drawCactus);

    // 恐龙
    drawDino(dino.x, dino.y, dino.jumping, legFrame);
  }

  // ---------- 主循环 ----------
  function loop(ts) {
    if (!lastTs) lastTs = ts;
    var dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;

    if (state === 'running') update(dt);
    draw();

    if (state === 'running') rafId = requestAnimationFrame(loop);
  }

  function start() {
    cancelAnimationFrame(rafId);
    lastTs = 0;
    rafId = requestAnimationFrame(loop);
  }

  // ---------- 输入 ----------
  function onKey(event) {
    if (event.key !== ' ' && event.key !== 'Spacebar' && event.key !== 'ArrowUp' && event.key !== 'w') return;
    event.preventDefault();
    if (state === 'running') {
      jump();
    } else {
      jump();
      start();
    }
  }

  canvas.addEventListener('keydown', onKey);

  document.addEventListener('keydown', function (event) {
    if (document.activeElement === canvas) return;
    var tag = (event.target && event.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    var rect = canvas.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;

    onKey(event);
  });

  canvas.addEventListener('pointerdown', function (event) {
    event.preventDefault();
    canvas.focus();
    if (state !== 'running') start();
    jump();
  });

  if (restartBtn) {
    restartBtn.addEventListener('click', function () {
      reset();
      canvas.focus();
      start();
    });
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else if (state === 'running') {
      lastTs = 0;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(loop);
    }
  });

  reset();
  draw();
})();

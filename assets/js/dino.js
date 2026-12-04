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

  var W = canvas.width;
  var H = canvas.height;
  var GROUND = H - 40;

  var CACTUS = '#4a6b45';
  var GROUND_LINE = '#a9b6a4';
  var GROUND_DASH = '#d3dcd0';
  var CLOUD = '#dfe6dc';

  var state = 'ready';        // ready | running | over
  var speed = 380;
  var score = 0;
  var best = 0;
  var time = 0;
  var lastTs = 0;
  var rafId = 0;
  var legTimer = 0;
  var legFrame = 0;

  var dino = { x: 62, y: 0, w: 52, h: 40, vy: 0, jumping: false };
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


  function jump() {
    if (state === 'ready') {
      state = 'running';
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
    var r = Math.random();
    var o;

    if (r < 0.28) {
      // 两颗连在一起的仙人掌，需要更长的滞空
      o = { x: W + 20, w: 34, h: 42, count: 2 };
    } else if (r < 0.62) {
      o = { x: W + 20, w: 15, h: 36, count: 1 };
    } else {
      o = { x: W + 20, w: 24, h: 52, count: 1, big: true };
    }

    obstacles.push(o);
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
    "..................#####...",
    ".................#ooooo##.",
    ".................#ooo+ooo#",
    ".................#ooooooo#",
    ".................#ooooooo#",
    ".................#+oooooo#",
    "##...........####o+oo####.",
    "#o#........##ooooo++#.....",
    "#oo########ooooooo++#.....",
    ".#oooooooooooooooo++#.....",
    "..#+++ooooooooo++o++o#....",
    "...#o++++ooooo+++oo###....",
    "....##o++ooooo++++#..#....",
    "......#o+ooooo++++#.......",
    ".......###oooooooo#.......",
  ];
  var CELL = 2;
  var COLORS = { "#": "#1b2418", o: "#4a6b45", "+": "#cddb8b" };
  var spriteCanvas = null;

  // 把字符网格预渲染成小画布，运行时只做一次 drawImage
  function buildSprite() {
    var c = document.createElement("canvas");
    c.width = DINO_ART[0].length * CELL;
    c.height = DINO_ART.length * CELL;
    var g = c.getContext("2d");

    DINO_ART.forEach(function (row, y) {
      for (var x = 0; x < row.length; x++) {
        var color = COLORS[row.charAt(x)];
        if (!color) continue;
        g.fillStyle = color;
        g.fillRect(x * CELL, y * CELL, CELL, CELL);
      }
    });

    return c;
  }

  // 单条腿：深色描边 + 身体色填充 + 脚掌
  function drawLimb(x, y, wCells, hCells, footCells) {
    var c = CELL;

    ctx.fillStyle = COLORS["#"];
    ctx.fillRect(x, y, wCells * c, hCells * c);
    ctx.fillStyle = COLORS.o;
    ctx.fillRect(x + c, y + c, (wCells - 2) * c, (hCells - 1) * c);

    // 脚掌：描边 + 身体色
    ctx.fillStyle = COLORS["#"];
    ctx.fillRect(x - c, y + hCells * c, (wCells + footCells) * c, c);
    ctx.fillStyle = COLORS.o;
    ctx.fillRect(x, y + hCells * c, (wCells + footCells - 1) * c, c);
  }

  function drawDino(x, y, jumping, frame) {
    if (!spriteCanvas) spriteCanvas = buildSprite();

    ctx.drawImage(spriteCanvas, Math.round(x), Math.round(y));

    // 腿：跑步时交替抬起，起跳时并拢
    var baseY = Math.round(y) + 15 * CELL;
    var rightX = Math.round(x) + 15 * CELL;
    var leftX = Math.round(x) + 9 * CELL;

    if (jumping) {
      drawLimb(leftX, baseY, 4, 4, 2);
      drawLimb(rightX, baseY, 4, 4, 2);
    } else if (frame) {
      drawLimb(leftX, baseY, 4, 3, 2);
      drawLimb(rightX, baseY, 4, 4, 2);
    } else {
      drawLimb(leftX, baseY, 4, 4, 2);
      drawLimb(rightX, baseY, 4, 3, 2);
    }
  }

  function cactusBody(x, h, w) {
    var y = GROUND - h;
    ctx.fillRect(x + w / 2 - 4, y, 8, h);
    ctx.fillRect(x, y + h * 0.35, 5, h * 0.3);
    ctx.fillRect(x, y + h * 0.35, w / 2 - 3, 5);
    ctx.fillRect(x + w - 5, y + h * 0.22, 5, h * 0.34);
    ctx.fillRect(x + w / 2 - 4, y + h * 0.22, w / 2 - 1, 5);
  }

  function drawCactus(o) {
    ctx.fillStyle = CACTUS;

    if (o.count === 2) {
      cactusBody(o.x, o.h, 15);
      cactusBody(o.x + 17, o.h - 8, 15);
    } else {
      cactusBody(o.x, o.h, o.w);
    }
  }

  function drawCloud(c) {
    ctx.fillStyle = CLOUD;
    ctx.fillRect(c.x, c.y, c.w, 6);
    ctx.fillRect(c.x + 8, c.y - 6, c.w - 16, 6);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // 云
    clouds.forEach(drawCloud);

    // 地平线与碎石
    ctx.fillStyle = GROUND_LINE;
    ctx.fillRect(0, GROUND, W, 2);

    ctx.fillStyle = GROUND_DASH;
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
    // 只在游戏进行中接管空格，避免影响页面滚动
    if (state !== 'running') return;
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

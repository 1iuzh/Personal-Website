/* Markora / xMonitor 精简产品页共用：截图灯箱 + SHA-256 点击复制 */
(function () {
  var links = document.querySelectorAll('.shot-link');
  var box = document.getElementById('lightbox');

  if (links.length && box) {
    var big = box.querySelector('img');
    var closeBtn = box.querySelector('.lightbox-close');
    var lastTrigger = null;

    function open(link, src, alt) {
      lastTrigger = link;
      box.classList.add('is-loading');
      box.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      big.alt = alt || '';
      big.onload = function () { box.classList.remove('is-loading'); };
      big.onerror = function () { box.classList.remove('is-loading'); };
      big.src = src;
      closeBtn.focus();
    }

    function close() {
      box.classList.remove('is-open');
      big.removeAttribute('src');
      document.body.style.overflow = '';
      if (lastTrigger) lastTrigger.focus();
      lastTrigger = null;
    }

    links.forEach(function (link) {
      var full = link.getAttribute('href');

      // 悬停就预取大图，点开时基本已经在缓存里
      link.addEventListener('pointerenter', function () {
        var pre = new Image();
        pre.src = full;
      }, { once: true });

      link.addEventListener('click', function (event) {
        event.preventDefault();
        var img = link.querySelector('img');
        open(link, full, img ? img.alt : '');
      });
    });

    box.addEventListener('click', close);

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && box.classList.contains('is-open')) close();
    });
  }

  // 点击哈希值复制到剪贴板
  var code = document.getElementById('shaValue');
  var tip = document.getElementById('shaTip');
  if (!code) return;

  function flash(text) {
    if (!tip) return;
    tip.textContent = text;
    window.setTimeout(function () { tip.textContent = ''; }, 1600);
  }

  function fallback(text, done) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); done(); } catch (e) { /* 忽略 */ }
    document.body.removeChild(area);
  }

  function copy() {
    // 校验值分组显示（每 16 个字符一组、可换行），复制时去掉分组空白，只留完整哈希。
    var text = code.textContent.replace(/\s+/g, '');
    var done = function () { flash('已复制'); };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallback(text, done); });
    } else {
      fallback(text, done);
    }
  }

  code.addEventListener('click', copy);
  code.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      copy();
    }
  });
})();

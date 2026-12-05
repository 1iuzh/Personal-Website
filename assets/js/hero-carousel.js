/**
 * 首页首屏轮播。
 * - N 张图淡入淡出，间隔 6 秒
 * - 除第一张外，图片在轮到时才加载（避免一次拉 14 张）
 * - 鼠标悬停暂停、标签页切到后台暂停
 * - 系统开启「减少动态效果」时只保留第一张
 */
(function () {
  var carousel = document.querySelector('[data-hero-carousel]');
  if (!carousel) return;

  var slides = Array.prototype.slice.call(carousel.querySelectorAll('.hero-slide'));
  if (slides.length < 2) return;

  var INTERVAL = 6000;
  var PRELOAD_AHEAD = 1;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var index = 0;
  var timer = null;
  var paused = false;

  function hydrate(slide) {
    var img = slide.querySelector('img');
    if (!img || img.getAttribute('src')) return;

    if (img.dataset.src) {
      img.setAttribute('src', img.dataset.src);
      img.removeAttribute('data-src');
    }
    if (img.dataset.srcset) {
      img.setAttribute('srcset', img.dataset.srcset);
      img.removeAttribute('data-srcset');
    }

    Array.prototype.forEach.call(slide.querySelectorAll('source[data-srcset]'), function (source) {
      source.setAttribute('srcset', source.dataset.srcset);
      source.removeAttribute('data-srcset');
    });
  }

  function show(next) {
    slides[index].classList.remove('is-active');
    index = (next + slides.length) % slides.length;
    slides[index].classList.add('is-active');

    paintBackdrop(slides[index]);
    hydrate(slides[index]);
    for (var i = 1; i <= PRELOAD_AHEAD; i++) {
      hydrate(slides[(index + i) % slides.length]);
    }
  }

  function start() {
    if (timer !== null || paused || reduce.matches) return;
    timer = window.setInterval(function () {
      show(index + 1);
    }, INTERVAL);
  }

  function stop() {
    if (timer === null) return;
    window.clearInterval(timer);
    timer = null;
  }

  function sync() {
    if (paused || document.hidden || reduce.matches) stop();
    else start();
  }

  // 整屏模糊铺底
  var backdrop = carousel.querySelector('.hero-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.className = 'hero-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    carousel.insertBefore(backdrop, carousel.firstChild);
  }

  function paintBackdrop(slide) {
    var bg = slide.style.getPropertyValue('--bg').trim();
    if (bg) backdrop.style.backgroundImage = bg;
  }

  var hero = carousel.closest('.hero-photo') || carousel;

  hero.addEventListener('mouseenter', function () {
    paused = true;
    sync();
  });

  hero.addEventListener('mouseleave', function () {
    paused = false;
    sync();
  });

  document.addEventListener('visibilitychange', sync);

  if (reduce.addEventListener) {
    reduce.addEventListener('change', function () {
      if (reduce.matches) {
        stop();
        show(0);
      } else {
        sync();
      }
    });
  }

  // 首屏：先把第一张和下一张准备好
  paintBackdrop(slides[0]);
  hydrate(slides[0]);
  hydrate(slides[1]);
  sync();
})();

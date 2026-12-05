/**
 * 首页首屏轮播：两张图淡入淡出。
 * - 鼠标悬停暂停
 * - 标签页切到后台暂停
 * - 系统开启「减少动态效果」时只保留第一张
 */
(function () {
  var carousel = document.querySelector('[data-hero-carousel]');
  if (!carousel) return;

  var slides = Array.prototype.slice.call(carousel.querySelectorAll('.hero-slide'));
  if (slides.length < 2) return;

  var INTERVAL = 6000;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var index = 0;
  var timer = null;
  var paused = false;

  function show(next) {
    slides[index].classList.remove('is-active');
    index = next % slides.length;
    slides[index].classList.add('is-active');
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

  sync();
})();

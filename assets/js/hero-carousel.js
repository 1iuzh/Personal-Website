/**
 * 首页首屏轮播。
 * - 每次打开随机一张作为起始（随机由 index.html 里的内联脚本先定，这里读回来）
 * - 之后按顺序播放（下一张 → 循环回第一张）
 * - 只提前加载"当前 + 下一张"，其余轮到时才加载
 * - 标签页切到后台时暂停；系统开启「减少动态效果」时只停在起始那张
 *
 * 不响应鼠标悬停：首屏是满屏的，指针一进来就暂停、且几乎不会再"移出"，
 * 等于把轮播永久停住（曾经因此出现"背景不切换"的问题）。
 */
(function () {
  var carousel = document.querySelector('[data-hero-carousel]');
  if (!carousel) return;

  var slides = Array.prototype.slice.call(carousel.querySelectorAll('.hero-slide'));
  if (slides.length < 2) return;

  var INTERVAL = 6000;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var timer = null;

  var index = slides.findIndex(function (slide) {
    return slide.classList.contains('is-active');
  });
  if (index < 0) {
    index = 0;
    slides[0].classList.add('is-active');
  }

  function nextOf(current) {
    return (current + 1) % slides.length;
  }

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
    index = next;
    slides[index].classList.add('is-active');

    var img = slides[index].querySelector('img');
    if (img) img.fetchPriority = 'high';
    hydrate(slides[index]);
    hydrate(slides[nextOf(index)]);
  }

  function start() {
    if (timer !== null || reduce.matches) return;
    timer = window.setInterval(function () {
      show(nextOf(index));
    }, INTERVAL);
  }

  function stop() {
    if (timer === null) return;
    window.clearInterval(timer);
    timer = null;
  }

  function sync() {
    if (document.hidden || reduce.matches) stop();
    else start();
  }

  document.addEventListener('visibilitychange', sync);

  if (reduce.addEventListener) {
    reduce.addEventListener('change', sync);
  }

  var activeImage = slides[index].querySelector('img');
  if (activeImage) activeImage.fetchPriority = 'high';
  hydrate(slides[index]);
  hydrate(slides[nextOf(index)]);
  sync();
})();

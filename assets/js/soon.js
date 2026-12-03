/* ==========================================================================
   「建设中」占位页：按当前路径注入文案、标题、描述与互相跳转的胶囊链接。
   6 个占位目录共用这一份脚本，改文案只需要改下面的 PAGES。
   ========================================================================== */

(function () {
  var SECTIONS = [
    { key: 'more', dir: '/more/', label: 'more' },
    { key: 'now', dir: '/now/', label: 'now' },
    { key: 'posts', dir: '/posts/', label: 'posts' },
    { key: 'projects', dir: '/projects/', label: 'projects' },
    { key: 'wiki', dir: '/wiki/', label: 'wiki' },
    { key: 'todo', dir: '/To-Do/', label: 'To-Do' },
  ];

  var PAGES = {
    more: {
      icon: '◌',
      title: '更多想法',
      desc: '这里还是一片空地，一些想法正在慢慢生长。不着急，等它们准备好了再和你见面。',
      description: '更多内容正在建设中。',
    },
    now: {
      icon: '◎',
      title: '现在',
      desc: '最近在做什么、在看什么、在折腾什么。这一页会时不时更新。',
      description: '记录最近在做的事。',
    },
    posts: {
      icon: '✎',
      title: '文章',
      desc: '写下来的东西会放在这里，长短不固定，想到什么写什么。',
      description: '写下来的文字会放在这里。',
    },
    projects: {
      icon: '◇',
      title: '项目',
      desc: '做过的和正在做的东西，做完一个就放一个上来。',
      description: '做过的和正在做的项目。',
    },
    wiki: {
      icon: '❖',
      title: '笔记',
      desc: '自己整理的笔记和词条，方便以后回来查。',
      description: '自己整理的笔记与词条。',
    },
    todo: {
      icon: '○',
      title: '清单',
      desc: '想做的事、正在做的事，还有已经做完的。',
      description: '想做的事与进度。',
    },
  };

  /**
   * 从路径推出当前页面的 key：/To-Do/ → todo
   * 只在能精确匹配已知目录时返回，其余情况返回 null（保留页面原有静态内容，
   * 避免 /now/index.html 或任意未知路径被改写成「更多想法」）。
   */
  function currentKey() {
    var parts = window.location.pathname.split('/').filter(Boolean);
    if (!parts.length) return null;

    // 目录形态：/now/ → now；文件形态：/now/index.html → now
    var seg = parts[parts.length - 1];
    if (/^index\.html?$/i.test(seg)) seg = parts[parts.length - 2] || '';

    var key = seg.toLowerCase().replace(/-/g, '');
    return Object.prototype.hasOwnProperty.call(PAGES, key) ? key : null;
  }

  var key = currentKey();
  if (!key) return;                       // 不是已知的占位页，什么都不改

  var page = PAGES[key];

  document.title = page.title + ' · 建设中 - Liuzhangbin';

  var metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', page.description);

  var $ = function (sel) { return document.querySelector(sel); };

  var eyebrow = $('[data-slot="eyebrow"]');
  var icon = $('[data-slot="icon"]');
  var heading = $('[data-slot="title"]');
  var text = $('[data-slot="desc"]');

  if (eyebrow) eyebrow.textContent = 'COMING SOON';
  if (icon) icon.textContent = page.icon;
  if (heading) heading.textContent = page.title;
  if (text) text.textContent = page.desc;

  var row = $('[data-slot="links"]');
  if (row) {
    row.innerHTML = '';
    SECTIONS.forEach(function (section) {
      var a = document.createElement('a');
      a.className = 'link-pill';
      a.href = section.dir;
      a.textContent = section.label;
      if (section.key === key) a.setAttribute('aria-current', 'page');
      row.appendChild(a);
    });
  }
})();

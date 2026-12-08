document.addEventListener('DOMContentLoaded', () => {
    // data.js 未加载（404 / 被拦截 / 语法错误）时不要抛 ReferenceError，给出降级提示
    if (typeof navData === 'undefined' || !Array.isArray(navData) || navData.length === 0) {
        const main = document.querySelector('main');
        if (main) {
            main.innerHTML = '<p style="padding:80px 16px;text-align:center;color:#6b7280">' +
                '导航数据加载失败，请刷新页面重试。</p>';
        }
        return;
    }

    renderCategories(navData);
    renderFooterStats(navData);
    renderHeaderNav(navData);
  setupHeaderNavOverflow();
    bindSearchToggle();
    bindSearchAutoCollapse();
    bindSearchTabs();
    bindSearchInput();
    bindUptimeCounter();
    bindReloadScrollReset();
    buildPixelCat();
    bindBackToTop();
    bindLinkTips();
});

function renderCategories(navData) {
    const gridContainer = document.querySelector('.grid-container');
    if (!gridContainer) return;

    const fragment = document.createDocumentFragment();

    navData.forEach((category, index) => {
        const gridItem = document.createElement('div');
        gridItem.className = 'grid-item';
        gridItem.id = `category-${index}`;

        const title = document.createElement('h2');
        title.textContent = category.title;

        const linkContainer = document.createElement('div');
        linkContainer.className = 'link-container';

        (Array.isArray(category.links) ? category.links : []).forEach(link => {
            linkContainer.appendChild(createLinkBlock(link));
        });

        gridItem.appendChild(title);
        gridItem.appendChild(linkContainer);
        fragment.appendChild(gridItem);
    });

    gridContainer.appendChild(fragment);
}

function createLinkBlock(link) {
    const linkBlock = document.createElement('div');
    linkBlock.className = 'link-block';

    const anchor = document.createElement('a');
    anchor.href = link.url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    // 说明文字存 dataset，鼠标悬浮时由 bindLinkTips 统一渲染
    if (link.desc) anchor.dataset.desc = String(link.desc);

    // 名字必须包在元素里，否则 flex 容器里的裸文本无法触发 text-overflow: ellipsis
    const name = document.createElement('span');
    name.className = 'link-name';
    name.textContent = link.name;
    anchor.appendChild(name);

    if (link.icon) {
        const icon = document.createElement('img');
        icon.src = link.icon;
        icon.alt = '';
        icon.loading = 'lazy';
        icon.referrerPolicy = 'no-referrer';
        // 图标来自第三方接口，失败时用首字母兜底，避免留白
        icon.onerror = () => {
            const fallback = document.createElement('span');
            fallback.className = 'link-fallback';
            fallback.textContent = link.name.trim().charAt(0);
            icon.replaceWith(fallback);
        };
        anchor.prepend(icon);
    }

    linkBlock.appendChild(anchor);
    return linkBlock;
}

function setupHeaderNavOverflow() {
    const nav = document.getElementById('header-nav');
    if (!nav) return;

    const sync = () => {
        nav.classList.toggle('is-scrollable', nav.scrollWidth > nav.clientWidth + 2);
    };

    sync();
    window.addEventListener('resize', sync, { passive: true });

    // 点击分类时把当前项滚进可视区，避免点了却在屏幕外
    nav.addEventListener('click', (event) => {
        const link = event.target.closest('.header-nav-link');
        if (!link) return;
        link.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    });
}

function renderFooterStats(navData) {
    const categoryCount = navData.length;
    const linkCount = navData.reduce(
        (sum, category) => sum + (Array.isArray(category.links) ? category.links.length : 0), 0);

    const footerCatCount = document.getElementById('footer-cat-count');
    const footerLinkCount = document.getElementById('footer-link-count');
    if (footerCatCount) footerCatCount.textContent = categoryCount;
    if (footerLinkCount) footerLinkCount.textContent = linkCount;
}

function renderHeaderNav(navData) {
    const headerNavInner = document.querySelector('.header-nav-inner');
    if (!headerNavInner) return;

    navData.forEach((category, index) => {
        const a = document.createElement('a');
        a.href = `#category-${index}`;
        a.className = 'header-nav-link';
        a.textContent = category.title;
        headerNavInner.appendChild(a);
    });
}

function bindReloadScrollReset() {
    let isReload = false;

    try {
        const entry = performance.getEntriesByType('navigation')[0];
        isReload = entry
            ? entry.type === 'reload'
            : Boolean(performance.navigation && performance.navigation.type === 1);
    } catch (e) {
        isReload = false;
    }

    if (!isReload) return;

    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

    const toTop = () => window.scrollTo(0, 0);

    toTop();
    // 图片/字体加载后页面高度会变化，再压一次
    window.addEventListener('load', toTop, { once: true });
    window.addEventListener('pageshow', toTop, { once: true });
}

function bindSearchToggle() {
    const toggleBtn = document.getElementById('search-toggle');
    const panel = document.getElementById('search-panel');
    if (!toggleBtn || !panel) return;

    // 面板"收起"是高度收缩，hidden 仍为 false，所以按视觉状态判断
    const isVisuallyOpen = () => {
        if (panel.hidden) return false;
        const raw = getComputedStyle(document.documentElement).getPropertyValue('--search-collapse');
        return (parseFloat(raw) || 0) < 0.5;
    };

    toggleBtn.addEventListener('click', () => {
        if (isVisuallyOpen()) {
            manualSearchOpen = false;
            closeSearchPanel();
            return;
        }

        // 滚动到页面下方时点开：先完整显示并聚焦，下一次滚动再交给滚动逻辑
        manualSearchOpen = true;
        manualOpenScrollY = window.scrollY || window.pageYOffset || 0;
        panel.hidden = false;
        panel.classList.remove('is-collapsed');
        document.documentElement.style.setProperty('--search-collapse', '0');
        toggleBtn.setAttribute('aria-expanded', 'true');
        document.documentElement.style.setProperty('--panel-h', panel.scrollHeight + 'px');

        const input = document.getElementById('site-search');
        if (input) input.focus({ preventScroll: true });
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !panel.hidden) {
            closeSearchPanel();
        }
    });

    document.addEventListener('click', (event) => {
        if (panel.hidden) return;
        const clickedInsidePanel = panel.contains(event.target);
        const clickedToggle = toggleBtn.contains(event.target);
        if (!clickedInsidePanel && !clickedToggle) {
            closeSearchPanel();
        }
    });
}

/* 手动点开的搜索面板：显示出来，但下一次滚动（超过 24px）仍按位置收起 */
let manualSearchOpen = false;
let manualOpenScrollY = 0;

/* ---------- 像素奶牛猫 ---------- */
const CAT_MAP = [
    "......................",
    "...KK...........KK....",
    "..KKKK.........KKKK...",
    "..KKKKK.......KKKKK...",
    "..KKKKKKKKKKKKKKKKK...",
    ".KKKKKKKKKKKKKKKKKKK..",
    ".KKWWWWWWWWWWWWWWWKK..",
    ".KKWWGGWWWWWWWGGWWKK..",
    ".KKWWGGWWWWWWWGGWWKK..",
    ".KKWWWWWWWNNWWWWWWKK..",
    ".KKWWWWWWWWWWWWWWWKK..",
    "..KKWWWWWWWWWWWWWKK...",
    "...KKKKKKKKKKKKKKK....",
    "..KKKKKWWWWWWWWKKKK...",
    "..KKKKKWWWWWWWWKKKK...",
    "..KKKKKWWWWWWWWKKKK...",
    "..KKKKKKKKKKKKKKKK....",
    "..KKWWKKKKKKKKKKWWK...",
    "...KKKKKKKKKKKKKK.....",
    "....KKKK....KKKK......",
];

const CAT_TAIL_A = [[18, 12, 2, 1], [19, 13, 2, 1], [20, 14, 1, 1], [20, 15, 1, 1]];
const CAT_TAIL_B = [[18, 12, 2, 1], [19, 12, 2, 1], [20, 13, 1, 1], [21, 14, 1, 1]];
const CAT_COLORS = { K: "#1c1c1e", W: "#ffffff", G: "#4fae74", N: "#e5796b" };
const SVG_NS = "http://www.w3.org/2000/svg";

function buildPixelCat() {
    const btn = document.getElementById("back-to-top");
    if (!btn || btn.querySelector(".cat")) return;

    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "cat");
    svg.setAttribute("viewBox", "1 1 20 19");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");

    const rect = (x, y, fill) => {
        const r = document.createElementNS(SVG_NS, "rect");
        r.setAttribute("x", x);
        r.setAttribute("y", y);
        r.setAttribute("width", 1);
        r.setAttribute("height", 1);
        r.setAttribute("fill", fill);
        return r;
    };

    // 尾巴：两帧各一个分组，由 CSS 交替显隐
    ["A", "B"].forEach((frame) => {
        const g = document.createElementNS(SVG_NS, "g");
        g.setAttribute("class", "tail-" + frame.toLowerCase());
        (frame === "A" ? CAT_TAIL_A : CAT_TAIL_B).forEach(([x, y, w, h]) => {
            for (let i = 0; i < w; i++) {
                for (let j = 0; j < h; j++) {
                    g.appendChild(rect(x + i, y + j, CAT_COLORS.K));
                }
            }
        });
        svg.appendChild(g);
    });

    // 身体（眼睛单独成组，便于眨眼）
    const eyes = document.createElementNS(SVG_NS, "g");
    eyes.setAttribute("class", "cat-eyes");

    CAT_MAP.forEach((row, y) => {
        [...row].forEach((ch, x) => {
            if (ch === ".") return;
            const r = rect(x, y, CAT_COLORS[ch]);
            if (ch === "G") eyes.appendChild(r);
            else svg.appendChild(r);
        });
    });

    svg.appendChild(eyes);
    btn.appendChild(svg);
}

function openSearchPanel({ focus = true } = {}) {
    const toggleBtn = document.getElementById('search-toggle');
    const panel = document.getElementById('search-panel');
    const searchInput = document.getElementById('site-search');
    if (!panel) return;

    panel.hidden = false;
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'true');
    if (focus && searchInput) searchInput.focus();
}

function closeSearchPanel() {
    const toggleBtn = document.getElementById('search-toggle');
    const panel = document.getElementById('search-panel');
    if (!panel) return;

    panel.hidden = true;
    manualSearchOpen = false;
    document.documentElement.style.setProperty('--search-collapse', '0');
    if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', 'false');
        toggleBtn.focus();
    }
}

function bindSearchAutoCollapse() {
    const panel = document.getElementById('search-panel');
    if (!panel) return;

    const COLLAPSE_DISTANCE = 160;   // 滚动多少像素收到底
    const TOP_THRESHOLD = 8;         // 判定"回到顶部"
    const AWAY_THRESHOLD = 200;      // 判定"离开过顶部"

    let ticking = false;
    let leftTop = false;

    // 面板展开高度：高度收缩动画依赖这个值
    const measure = () => {
        if (panel.hidden) return;
        const h = panel.scrollHeight;
        if (h > 0) document.documentElement.style.setProperty('--panel-h', h + 'px');
    };

    const apply = () => {

        const y = window.scrollY || window.pageYOffset || 0;

        if (y > AWAY_THRESHOLD) leftTop = true;

        // 手动展开期间：只有真正滚动了一段距离才交还给位置逻辑
        if (manualSearchOpen && Math.abs(y - manualOpenScrollY) > 24) {
            manualSearchOpen = false;
        }

        // 回到顶部且此前离开过 → 自动展开（不抢焦点）
        if (y <= TOP_THRESHOLD && leftTop) {
            leftTop = false;
            if (panel.hidden) openSearchPanel({ focus: false });
        }

        const collapse = manualSearchOpen
            ? 0
            : Math.min(1, Math.max(0, y / COLLAPSE_DISTANCE));
        document.documentElement.style.setProperty('--search-collapse', collapse.toFixed(3));
        panel.classList.toggle('is-collapsed', collapse > 0.98);

        ticking = false;
    };

    const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(apply);
    };

    // 首屏默认展开；仅桌面（精确指针）把光标放进输入框，手机不自动弹键盘
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if ((window.scrollY || 0) <= TOP_THRESHOLD) {
        if (panel.hidden) {
            openSearchPanel({ focus: finePointer });
        } else if (finePointer) {
            const input = document.getElementById("site-search");
            if (input) input.focus({ preventScroll: true });
        }
    }

    measure();
    apply();
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(measure).catch(() => {});
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => { measure(); onScroll(); }, { passive: true });
}

function bindSearchTabs() {
    const tabs = Array.from(document.querySelectorAll('.search-tab'));
    if (tabs.length === 0) return;

    const searchInput = document.getElementById('site-search');

    const selectTab = (tab, { focus = false } = {}) => {
        tabs.forEach(t => {
            const isSelected = t === tab;
            t.classList.toggle('active', isSelected);
            t.setAttribute('aria-checked', String(isSelected));
            t.tabIndex = isSelected ? 0 : -1;
        });
        currentEngine = tab.dataset.engine;
        if (focus) tab.focus();
    };

    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
            selectTab(tab);
            if (searchInput) searchInput.focus();
        });

        tab.addEventListener('keydown', (event) => {
            let targetIndex = null;
            if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                targetIndex = (index + 1) % tabs.length;
            } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                targetIndex = (index - 1 + tabs.length) % tabs.length;
            }
            if (targetIndex !== null) {
                event.preventDefault();
                selectTab(tabs[targetIndex], { focus: true });
            }
        });
    });
}

let currentEngine = 'google';

function bindSearchInput() {
    const searchInput = document.getElementById('site-search');
    if (!searchInput) return;

    const engineUrlBuilders = {
        google: (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}`,
        bing: (q) => `https://www.bing.com/search?q=${encodeURIComponent(q)}`,
        baidu: (q) => `https://www.baidu.com/s?wd=${encodeURIComponent(q)}`
    };

    searchInput.addEventListener('keydown', (event) => {
        // 中文/日文输入法回车上屏时不应触发搜索
        if (event.isComposing || event.keyCode === 229) return;
        if (event.key !== 'Enter') return;

        const query = searchInput.value.trim();
        if (!query) return;

        const buildUrl = engineUrlBuilders[currentEngine] || engineUrlBuilders.google;
        const url = buildUrl(query);
        // 不用 noopener 参数：它会让 window.open 返回 null，无法区分"被拦截"
        const opened = window.open(url, '_blank');
        if (opened) {
            opened.opener = null;
        } else {
            location.href = url;           // 弹窗被拦截时退化为当前页跳转
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key !== '/') return;
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        const active = document.activeElement;
        const isEditable = active && (
            active.tagName === 'INPUT' ||
            active.tagName === 'TEXTAREA' ||
            active.isContentEditable
        );
        if (isEditable) return;

        event.preventDefault();
        openSearchPanel();
    });
}

function bindUptimeCounter() {
    const uptimeEl = document.getElementById('footer-uptime');
    if (!uptimeEl) return;

    const startDate = new Date('2025-01-11T00:00:00');
    const pad = (num) => String(num).padStart(2, '0');

    const updateUptime = () => {
        const diffMs = Math.max(0, Date.now() - startDate.getTime());

        const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);

        uptimeEl.textContent = `${days}天 ${pad(hours)}小时 ${pad(minutes)}分钟 ${pad(seconds)}秒`;
    };

    updateUptime();

    let timerId = null;

    const start = () => {
        if (timerId === null) timerId = setInterval(updateUptime, 1000);
    };

    const stop = () => {
        if (timerId !== null) {
            clearInterval(timerId);
            timerId = null;
        }
    };

    // 页面隐藏时暂停，回到前台再续，避免后台空转
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            stop();
        } else {
            updateUptime();
            start();
        }
    });

    start();
}

function bindBackToTop() {
    const backToTop = document.getElementById('back-to-top');
    if (!backToTop) return;

    let ticking = false;

    const updateVisibility = () => {
        backToTop.classList.toggle('show', window.scrollY > 400);
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(updateVisibility);
    });

    backToTop.addEventListener('click', () => {
        // 猫咪先跳一下，同时页面平滑回到顶部
        backToTop.classList.remove('is-jumping');
        void backToTop.offsetWidth;
        backToTop.classList.add('is-jumping');
        window.setTimeout(() => backToTop.classList.remove('is-jumping'), 500);

        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

/* ---------------- 链接悬浮提示 ----------------
   两个来源合并进同一个气泡：
   1) 名字被列宽截断时，显示完整名字；
   2) data.js 里填了 desc 时，显示这句说明。
   两者都没有就不弹。只在有 hover 能力的设备上生效（触屏不做），
   键盘 Tab 到链接时也显示（无延迟）。
*/
const TIP_ID = 'link-tip';
const TIP_SHOW_DELAY = 150;
const TIP_GAP = 8;
const TIP_EDGE = 8;

let tipEl = null;
let tipTimer = 0;
let tipAnchor = null;

function bindLinkTips() {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const container = document.querySelector('.grid-container');
    if (!container) return;

    container.addEventListener('pointerover', (event) => {
        const anchor = getLinkFromEvent(event.target, container);
        if (!anchor) return;
        if (tipAnchor === anchor && tipEl && tipEl.classList.contains('is-on')) return;
        showTip(anchor, false);
    });

    container.addEventListener('pointerout', (event) => {
        const anchor = getLinkFromEvent(event.target, container);
        if (!anchor) return;
        // 从链接内部元素之间移动不隐藏
        if (event.relatedTarget && anchor.contains(event.relatedTarget)) return;
        hideTip();
    });

    container.addEventListener('focusin', (event) => {
        const anchor = getLinkFromEvent(event.target, container);
        if (anchor) showTip(anchor, true);
    });

    container.addEventListener('focusout', hideTip);

    window.addEventListener('scroll', hideTip, { passive: true });
    window.addEventListener('resize', hideTip, { passive: true });
    window.addEventListener('pointerdown', hideTip, { passive: true });
}

function getLinkFromEvent(target, container) {
    if (!target || !target.closest) return null;
    const anchor = target.closest('.link-block a');
    if (!anchor || !container.contains(anchor)) return null;
    return anchor;
}

function ensureTipEl() {
    if (tipEl) return tipEl;

    tipEl = document.createElement('div');
    tipEl.id = TIP_ID;
    tipEl.className = 'link-tip';
    tipEl.setAttribute('role', 'tooltip');

    const name = document.createElement('div');
    name.className = 'tip-name';
    const desc = document.createElement('div');
    desc.className = 'tip-desc';

    tipEl.appendChild(name);
    tipEl.appendChild(desc);
    document.body.appendChild(tipEl);

    return tipEl;
}

// 判断名字是否被列宽截断：量 .link-name，不是 a（a 的 scrollWidth 等于自身宽度）
function isNameTruncated(anchor) {
    const nameEl = anchor.querySelector('.link-name');
    if (!nameEl) return false;
    return nameEl.scrollWidth > nameEl.clientWidth + 1;
}

function buildTipContent(anchor) {
    const nameEl = anchor.querySelector('.link-name');
    const fullName = (nameEl ? nameEl.textContent : anchor.textContent).trim();
    const desc = (anchor.dataset.desc || '').trim();
    const truncated = isNameTruncated(anchor);

    if (!truncated && !desc) return null;
    return { name: truncated ? fullName : '', desc };
}

function showTip(anchor, immediate) {
    const content = buildTipContent(anchor);
    if (!content) {
        hideTip();
        return;
    }

    window.clearTimeout(tipTimer);

    const run = () => {
        const tip = ensureTipEl();
        const nameEl = tip.querySelector('.tip-name');
        const descEl = tip.querySelector('.tip-desc');

        nameEl.textContent = content.name;
        nameEl.hidden = !content.name;
        descEl.textContent = content.desc;
        descEl.hidden = !content.desc;

        tipAnchor = anchor;
        anchor.setAttribute('aria-describedby', TIP_ID);

        tip.classList.add('is-on');
        placeTip(tip, anchor);
    };

    if (immediate) run();
    else tipTimer = window.setTimeout(run, TIP_SHOW_DELAY);
}

function placeTip(tip, anchor) {
    const rect = anchor.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;
    const tw = tip.offsetWidth;
    const th = tip.offsetHeight;

    // 默认下方左对齐
    let left = rect.left;
    if (left + tw > vw - TIP_EDGE) left = rect.left + rect.width - tw;
    left = Math.max(TIP_EDGE, Math.min(left, vw - TIP_EDGE - tw));

    let top = rect.bottom + TIP_GAP;
    if (top + th > vh - TIP_EDGE) top = rect.top - TIP_GAP - th;
    if (top < TIP_EDGE) top = TIP_EDGE;

    tip.style.left = `${Math.round(left)}px`;
    tip.style.top = `${Math.round(top)}px`;
}

function hideTip() {
    window.clearTimeout(tipTimer);

    if (tipAnchor) {
        tipAnchor.removeAttribute('aria-describedby');
        tipAnchor = null;
    }

    if (tipEl) tipEl.classList.remove('is-on');
}

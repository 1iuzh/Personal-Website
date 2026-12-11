/* ---------------- Software Data ----------------
   数组顺序 = 页面顺序 = 「新装电脑的使用顺序」：装完系统立刻要用的放最前（驱动、浏览器、
   输入法、安全、解压、检索），接着是通讯办公、影音、效率、连接类，最后是按需安装的重度软件。
   增删分类时请保持这个优先级，不要按字母或随手插入。

   每条链接写成 ["名字", "链接"] 或 ["名字", "链接", "说明"]：
   第三项是可选说明，鼠标在链接上停一会儿就显示；不写或留空则不显示。
*/
const softwareCategories = [
    /* 01 · 装完系统第一件事 */
    {
        name: "服务与支持",
        items: [
            ["AMD驱动", "https://www.amd.com/zh-cn/support/download/drivers.html"],
            ["NVIDIA驱动", "https://www.nvidia.cn/geforce/drivers/"],
            ["Intel驱动", "https://www.intel.cn/content/www/cn/zh/download-center/home.html"],
            ["华硕-支持中心", "https://www.asus.com.cn/support/download-center/"],
            ["微星-支持中心", "https://www.msi.cn/support/download"],
            ["铭瑄-支持中心", "https://www.maxsun.com.cn/down/"],
            ["联想-支持中心", "https://newsupport.lenovo.com.cn/driveDownloads_index.html"],
            ["Dell-支持中心", "https://www.dell.com/support/home/zh-cn"],
            ["HP-支持中心", "https://support.hp.com/cn-zh/drivers"],
            ["ITSK-万能驱动", "https://www.itsk.com/thread/436265"],
            ["360-驱动大师", "https://dm.weishi.360.cn/home.html"],
        ],
    },
    {
        name: "浏览器",
        items: [
            ["Google Chrome", "https://www.google.com/chrome/?system=true&standalone=1", "该链接为官方离线安装包"],
            ["Mozilla Firefox", "https://www.firefox.com/zh-CN/"],
            ["Microsoft Edge", "https://www.microsoft.com/edge"],
            ["Brave 浏览器", "https://brave.com/zh/"],
            ["夸克浏览器", "https://www.quark.cn/"],
        ],
    },
    {
        name: "输入法",
        items: [
            ["微信输入法", "https://z.weixin.qq.com/"],
            ["豆包输入法", "https://shurufa.doubao.com/"],
            ["千问输入法", "https://ime.qianwen.com/"],
            ["搜狗输入法", "https://shurufa.sogou.com/"],
        ],
    },
    {
        name: "安全",
        items: [
            ["火绒", "https://www.huorong.cn/", "国产轻量杀毒，免费无捆绑弹窗"],
            ["360", "https://www.360.cn/"],
        ],
    },
    {
        name: "文件压缩",
        items: [
            ["7-Zip", "https://www.7-zip.org/", "开源解压工具，界面朴素但够用"],
            ["WinRAR", "https://www.rarlab.com/"],
            ["Bandizip", "https://www.bandisoft.com/bandizip/"],
            ["NanaZip", "https://nanazip.org/"],
        ],
    },
    {
        name: "文件检索",
        items: [["Everything", "https://www.voidtools.com/zh-cn/downloads/", "文件名秒搜，比系统搜索快得多"]],
    },

    /* 07 · 通讯与办公文档 */
    {
        name: "IM软件",
        items: [
            ["飞书", "https://www.feishu.cn/download"],
            ["钉钉", "https://www.dingtalk.com/download"],
            ["企业微信", "https://work.weixin.qq.com/#indexDownload"],
            ["QQ", "https://im.qq.com/"],
            ["微信", "https://weixin.qq.com/"],
        ],
    },
    {
        name: "Office",
        items: [
            ["Office Tool", "https://otp.landian.vip/zh-cn/download.html"],
            ["WPS", "https://www.wps.cn/"],
        ],
    },
    {
        name: "PDF软件",
        items: [
            ["PDFgear", "https://www.pdfgear.com/zh/"],
            ["WPS", "https://www.wps.cn/"],
            ["迅捷PDF转换器", "https://www.xunjiepdf.com/"],
            ["Adobe Acrobat", "https://helpx.adobe.com/cn/download-install/apps/system-requirements/download-availability.html"],
        ],
    },
    {
        name: "网盘与下载",
        items: [
            ["坚果云", "https://www.jianguoyun.com/"],
            ["百度网盘", "https://pan.baidu.com/"],
            ["夸克网盘", "https://pan.quark.cn/"],
            ["阿里云盘", "https://www.alipan.com/"],
            ["OneDrive", "https://www.microsoft.com/zh-cn/microsoft-365/onedrive/online-cloud-storage"],
            ["迅雷", "https://www.xunlei.com/"],
            ["IDM", "https://www.internetdownloadmanager.com/"],
        ],
    },
    {
        name: "邮箱客户端",
        items: [
            ["Foxmail", "https://www.foxmail.com/"],
            ["Outlook", "https://www.microsoft.com/microsoft-365/outlook/email-and-calendar-software-microsoft-outlook"],
            ["网易邮箱大师", "https://dashi.163.com/"],
        ],
    },

    /* 12 · 影音：看片听歌、看图截图 */
    {
        name: "视频播放",
        items: [
            ["PotPlayer", "https://potplayer.tv/"],
            ["VLC", "https://www.videolan.org/"],
            ["MPC-BE", "https://github.com/Aleksoid1978/MPC-BE/releases"],
        ],
    },
    {
        name: "音乐播放",
        items: [
            ["QQ音乐", "https://y.qq.com/"],
            ["网易云音乐", "https://music.163.com/"],
        ],
    },
    {
        name: "看图",
        items: [
            ["果核看图", "https://pic.ghxi.com/zh/"],
            ["Honeyview", "https://www.bandisoft.com/honeyview/", "已停止维护，对heic等新格式支持有限"],
            ["BandiView", "https://www.bandisoft.com/bandiview/", "收费软件"],
        ],
    },
    {
        name: "截图",
        items: [
            ["PixPin", "https://pixpin.cn/", "推荐"],
            ["Snipaste", "https://zh.snipaste.com/"],
            ["ShareX", "https://getsharex.com/"],
        ],
    },
    {
        name: "图片处理",
        items: [
            ["Lightroom", "https://lightroom.adobe.com/home"],
            ["醒图", "https://www.retouchpics.com/"],
            ["美图秀秀", "https://xiuxiu.meitu.com/"],
        ],
    },
    {
        name: "视频剪辑",
        items: [["剪映", "https://www.capcut.cn/"]],
    },

    /* 18 · 效率：密码、笔记、待办、协作、翻译、转换 */
    {
        name: "密码管理",
        items: [["Bitwarden", "https://bitwarden.com/download/"]],
    },
    {
        name: "笔记软件",
        items: [
            ["Markora", "https://liuzhangbin.com/creative/markora/"],
            ["OneNote", "https://www.microsoft.com/zh-cn/microsoft-365/onenote/digital-note-taking-app"],
            ["Obsidian", "https://obsidian.md/zh/download"],
            ["Notion", "https://www.notion.com/zh-cn/download"],
            ["有道云笔记", "https://note.youdao.com/"],
        ],
    },
    {
        name: "效率待办",
        items: [
            ["滴答清单", "https://www.dida365.com/"],
        ],
    },
    {
        name: "协作文档",
        items: [
            ["腾讯文档", "https://docs.qq.com/"],
            ["金山文档", "https://www.kdocs.cn/"],
            ["石墨文档", "https://shimo.im/"],
        ],
    },
    {
        name: "思维导图",
        items: [
            ["Xmind", "https://www.xmind.cn/"],
            ["WPS", "https://www.wps.cn/"],
        ],
    },
    {
        name: "翻译词典",
        items: [
            ["有道词典", "https://fanyi.youdao.com/download-Windows/"],
            ["金山词霸", "https://cp.iciba.com/"],
        ],
    },
    {
        name: "格式转换",
        items: [["格式工厂", "https://www.pcfreetime.com/formatfactory/cn/index.html"]],
    },

    /* 25 · 连接：开会、远程、互传、录屏 */
    {
        name: "视频会议",
        items: [
            ["腾讯会议", "https://meeting.tencent.com/download/"],
            ["Zoom", "https://zoom.us/zh-cn/download"],
        ],
    },
    {
        name: "远程控制",
        items: [
            ["AnyDesk", "https://anydesk.com/zhs/downloads/windows"],
            ["ToDesk", "https://www.todesk.com/download.html"],
            ["向日葵", "https://sunlogin.oray.com/download/"],
        ],
    },
    {
        name: "局域网互传",
        items: [
            ["LocalSend", "https://localsend.org/zh-CN/download"],
        ],
    },
    {
        name: "录屏软件",
        items: [
            ["OBS", "https://obsproject.com/zh-cn"],
        ],
    },

    /* 29 · 按需安装：游戏与开发 */
    {
        name: "游戏",
        items: [
            ["Steam", "https://store.steampowered.com/about/"],
            ["WeGame", "https://www.wegame.com.cn/home/"],
        ],
    },
    {
        name: "开发工具",
        items: [
            ["Visual Studio Code", "https://code.visualstudio.com/"],
            ["Notepad++", "https://notepad-plus-plus.org/downloads/"],
            ["IntelliJ IDEA", "https://www.jetbrains.com/zh-cn/ides/#choose-your-ide"],
        ],
    },
];

/* ---------------- 渲染 ---------------- */
const listEl = document.getElementById("softwareList");

const pad = (n) => String(n).padStart(2, "0");

const escapeHtml = (value) =>
    String(value).replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]));

function renderCategories() {
    if (!listEl) return;

    listEl.innerHTML = softwareCategories
        .map((category, index) => {
            const links = category.items
                .map(
                    ([name, url, desc], i) => `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer"${desc ? ` data-desc="${escapeHtml(desc)}"` : ""}><b>${pad(i + 1)}</b>${escapeHtml(name)}</a>`,
                )
                .join("");

            return `<article class="blk">
                <div class="bhead">
                    <span class="idx">${pad(index + 1)}</span>
                    <span class="name">${escapeHtml(category.name)}</span>
                </div>
                <div class="rows">${links}</div>
            </article>`;
        })
        .join("");
}

renderCategories();
bindLinkTips();

/* ---------------- 链接说明提示 ----------------
   鼠标在链接上停一会儿，显示该链接第三项里写的说明；没写说明就不弹。
   触屏设备（无 hover）不启用；键盘 Tab 到链接时立即显示。
*/
const TIP_SHOW_DELAY = 300;
const TIP_GAP = 8;
const TIP_EDGE = 8;

let tipEl = null;
let tipTimer = 0;
let tipOwner = null;

function bindLinkTips() {
    if (!listEl) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    listEl.addEventListener("pointerover", (event) => {
        const link = getLinkFromEvent(event.target);
        if (!link) return;
        if (tipOwner === link && tipEl && tipEl.classList.contains("is-on")) return;
        scheduleTip(link);
    });

    listEl.addEventListener("pointerout", (event) => {
        const link = getLinkFromEvent(event.target);
        if (!link) return;
        // 在链接内部元素之间移动不算移出
        if (event.relatedTarget && link.contains(event.relatedTarget)) return;
        hideTip();
    });

    listEl.addEventListener("focusin", (event) => {
        const link = getLinkFromEvent(event.target);
        if (link) showTip(link);
    });

    listEl.addEventListener("focusout", hideTip);

    // 滚动/缩放后固定定位会失效，直接收起
    window.addEventListener("scroll", hideTip, { passive: true });
    window.addEventListener("resize", hideTip, { passive: true });
}

function getLinkFromEvent(target) {
    if (!target || !target.closest) return null;
    return target.closest(".rows a");
}

function scheduleTip(link) {
    const desc = (link.dataset.desc || "").trim();
    if (!desc) {
        hideTip();
        return;
    }

    window.clearTimeout(tipTimer);
    tipTimer = window.setTimeout(() => showTip(link), TIP_SHOW_DELAY);
}

function showTip(link) {
    const desc = (link.dataset.desc || "").trim();
    if (!desc) {
        hideTip();
        return;
    }

    window.clearTimeout(tipTimer);

    if (!tipEl) {
        tipEl = document.createElement("div");
        tipEl.id = "link-tip";
        tipEl.className = "link-tip";
        tipEl.setAttribute("role", "tooltip");
        document.body.appendChild(tipEl);
    }

    tipOwner = link;
    tipEl.textContent = desc;
    link.setAttribute("aria-describedby", "link-tip");

    tipEl.classList.add("is-on");
    placeTip(tipEl, link);
}

function placeTip(tip, link) {
    const rect = link.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;
    const tw = tip.offsetWidth;
    const th = tip.offsetHeight;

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

    if (tipOwner) {
        tipOwner.removeAttribute("aria-describedby");
        tipOwner = null;
    }

    if (tipEl) tipEl.classList.remove("is-on");
}

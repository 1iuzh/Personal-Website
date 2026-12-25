# Personal-Website

个人站 <https://liuzhangbin.com> 的源码。纯静态 HTML / CSS / JS，源码可直接预览，GitHub Pages 托管。

## 本地预览

站内链接用的是绝对路径（`/123/`、`/assets/...`），**不能双击打开 HTML**，需要起一个本地服务器：

```bash
python -m http.server 8000
# 然后访问 http://127.0.0.1:8000/
```

## 目录结构

```
.
├─ index.html                 首页（首屏整屏轮播 + 四个入口）
├─ 404.html                   404 页（GitHub Pages 自动使用）
├─ style.css                  首页样式
├─ 123/                       网址导航（data.js 驱动，24 分类 / 188 条链接）
│  └─ about1/                 导航项目说明
├─ creative/                  创意工坊（9 个工具，分「在线应用」与「软件项目」两组）
│  ├─ tokens.css              设计变量（颜色 / 间距 / 圆角 / 阴影）
│  ├─ ui.css                  统一组件（页头、卡片、表单、按钮、页脚）
│  ├─ showcase.css            Markora / xMonitor 共用的精简产品页样式
│  ├─ password-generator/     密码生成器
│  ├─ nslookup/               DNS 查询
│  ├─ hdcalc/                 硬盘容量换算
│  ├─ newbuild/               Windows 装机软件清单
│  ├─ QR/                     二维码 / 条形码（本地打包 qrcode.min.js、JsBarcode code128）
│  ├─ hashchecker/            Hash Checker 介绍页 + 单文件 exe（14.6 MB）
│  ├─ markora/                Markora 介绍页 + Releases 下载
│  ├─ yqyh/                   一期一会介绍页 + Releases 下载
│  └─ xMonitor/               xMonitor 介绍页 + Releases 下载
├─ contact/                   与我联系
├─ more/                     更多（随笔与此刻的入口，白底清单页）
├─ changelog/                更新日志（由 scripts/gen_changelog.py 从 CHANGELOG.md 生成）
├─ posts/                    随笔（纯文字占位页）
├─ now/                      此刻（纯文字占位页）
├─ assets/
│  ├─ css/fonts.css           自托管字体（拉丁子集）
│  ├─ css/text-page.css       文字页共用样式（more / posts / now）
│  ├─ css/site-footer.css     全站共用页脚
│  ├─ css/404.css             404 页样式
│  ├─ js/hero-carousel.js     首页首屏轮播
│  ├─ js/dino.js              404 页小恐龙
│  ├─ js/showcase.js          Markora / xMonitor 共用：截图灯箱 + SHA-256 复制
│  ├─ fonts/                  2 个 woff2（Fraunces 600、Noto Sans Mono 100–900）
│  └─ img/
│     ├─ og-cover.jpg         社媒分享封面 1200×630
│     └─ home/slides/         首页轮播图 14 张，每张横版 6 档 + 竖版 5 档（WebP）+ 1 张 JPEG 兜底
├─ scripts/check_site.py      站点自检脚本
├─ scripts/gen_changelog.py   从 CHANGELOG.md 生成 /changelog/ 页面
├─ scripts/build.mjs          构建脚本（压缩 → dist/）
└─ .github/workflows/         CI：站点自检、构建发布
```

## 约定

- **字体**：全部自托管 `assets/fonts/*.woff2`（Fraunces 600 用于标题，Noto Sans Mono 可变字重 100–900 用于中文与等宽场景），均为拉丁子集。中文由系统中文字体兜底。不要再引入 Google Fonts——国内访问不到，会整站回退字体并拖慢首屏。
- **安装包分发**：单文件小于 100 MB 的直接放站点仓库（如 `creative/hashchecker/HashChecker-*.exe`）；超过 100 MB 的走公开分发仓库 `1iuzh/downloads` 的 Releases——GitHub 单文件上限 100 MB，而 Releases 资产可到 2 GB，且源码仓库可以继续保持 private。页面上务必同时给出 SHA256。
- **首页轮播**：`assets/js/hero-carousel.js`。每次打开随机一张作为起始（随机由 `index.html` 里的内联脚本在解析阶段定好，避免闪图），之后按顺序每 6 秒淡入淡出；悬停、切到后台、系统开启「减少动态效果」时暂停。除当前与下一张外，其余图片在轮到时才加载，不要在 HTML 里直接给 `img` 写 `src`。
- **图片**：位图统一出 WebP，另附一张 JPEG 给极端情况兜底；裁切优先保留下半部分（`object-position: 50% 100%`）。favicon 全站共用一个 `/favicon.svg`，并附 `/favicon.ico`（16/32/48 三尺寸）兜底老浏览器。
- **更新日志**：`/changelog/` 由 `python scripts/gen_changelog.py` 从 `CHANGELOG.md` 生成，不要手改 HTML。发版时先改 CHANGELOG.md，再跑一次脚本；首页右下角的版本标（`.hero-badge`）与 `<meta name="version">` 要手动一起改。
- **文字页**：`/more/`、`/posts/`（随笔）、`/now/`（此刻）共用 `assets/css/text-page.css`——白底、980 宽、衬线大标题、无页脚，底部只留返回链接。新增条目按 `.row` 结构加一行（编号 / 名称 / 说明 / 状态）；占位段落用 `.note`。
- **工具条目**：`creative/index.html` 是索引式列表，一条工具一个 `<a class="tool-row">`，分两组——「在线应用」`data-group="apps"`（浅色列表）与「软件项目」`data-group="downloads"`（深色块，带图标）。每行依次是编号 / 名称 / 说明 / 类型标签 / 箭头；**组内顺序即展示顺序，新增工具追加到对应组的末尾**。页面顶部一个搜索框按名称与说明跨组过滤（按 `/` 可直接聚焦），JS 只负责搜索、分组计数与空状态。条目直接写在 HTML 里，不要在脚本里拼节点——否则禁用 JS 或爬虫抓取时页面不可达。说明末尾不加句号。
- **构建会折叠空白**：`scripts/build.mjs` 用 `collapseWhitespace: 'conservative'` 压 HTML，**多行文本不要靠 `white-space: pre` 排版**（换行会被压成空格，部署后挤成一行）。目录树、代码块这类内容改成逐行元素（如 `.tree-line` + `display: flex`），或放进 `<pre>` 标签。
- **工具页样式**：`creative/tokens.css` 定变量，`creative/ui.css` 定组件（页头、卡片、表单、按钮、页脚）。页面自己的 `<link>` 顺序固定为「页面 css → tokens → ui」，`ui.css` 必须最后加载才能覆盖页面级样式。新增工具页只写页内独有的部分，不要再复制卡片与按钮。Markora 与 xMonitor 的介绍页共用 `creative/showcase.css` 和 `assets/js/showcase.js`，主题色由 body 上的 `.showcase--markora` / `.showcase--xmonitor` 提供。
- **曲率圆角**：卡片、面板、输入框、大号图标这类 ≥10px 的圆角统一加 `corner-shape: var(--corner-shape)`（值为 `squircle`）；`50%` 圆形、999/980px 胶囊和 ≤8px 小圆角保持普通圆角。该属性目前只有 Chrome / Edge 139+ 与 Safari 27.3+ 支持，其余浏览器自动回退，不做 JS / SVG 遮罩回退。
- **创意工坊没有顶部导航**：入口统一放在页脚（创意工坊 / 网址导航 / 返回首页 / 与我联系）。
- **首页入口**：首屏底部四个链接——网址导航 `/123/`、创意工坊 `/creative/`、更多 `/more/`、与我联系 `/contact/`。新增入口加在 `.hero-links` 里即可，样式由 `style.css` 统一控制。
- **首页文案**：标题 `Liu Zhangbin`、说明为两句英文 + 一句中文，写在 `index.html` 的 `.hero-photo__body` 里；改文案后注意三行在窄屏（≤760px）不要折行。
- **绝对路径**：站内链接统一以 `/` 开头（自定义域名部署在根目录）。

## 自检

```bash
python scripts/check_site.py
```

检查内部链接是否有效、是否存在空链接、标题是否重复、必备 meta 是否缺失、是否误引外部字体、是否残留 Markdown 围栏，列出孤立页面，并检查每个页面能否通过静态 `<a>` 链接到达（只能靠 JS 拼出的地址跳转的页面会被提醒）。有任何 error 时返回非 0，CI 会因此失败。

## 构建

源码在仓库根目录直接可读、可直接预览；部署产物由构建脚本生成到 `dist/`，只做压缩，不改内容与结构。

```bash
pnpm install      # 首次
pnpm run build    # 生成 dist/
```

构建做的事情：

- 复制所有站点文件到 `dist/`（`node_modules`、`scripts`、`README`、仓库配置文件除外）
- 用 `html-minifier-terser` 压缩 HTML（同时压缩内联 CSS/JS）
- 用 `csso` 压缩 CSS、用 `terser` 压缩 JS；`*.min.js` 跳过
- `.nojekyll`、`CNAME`、`sitemap.xml`、`robots.txt` 原样带过去

## 发布

推送到 `main` 后由 `.github/workflows/deploy.yml` 自动执行：站点自检 → `pnpm install` → `pnpm run build` → 把 `dist/` 发布到 GitHub Pages。

> 需要在仓库 **Settings → Pages → Build and deployment → Source** 里选择 **GitHub Actions**，否则 Pages 仍会直接发布仓库根目录（未压缩的源码）。

`CNAME` 指向 `liuzhangbin.com`；`.nojekyll` 用于关闭 Jekyll 处理。

### 软件发版的固定流程

站上的「软件项目」（Hash Checker、Markora、一期一会、xMonitor）按体积分两条路：

| 体积 | 存放位置 | 页面上的链接 |
| --- | --- | --- |
| < 100 MB | 站点仓库的 `creative/<工具>/` | 相对路径，例如 `HashChecker-v2.5.1.exe` |
| ≥ 100 MB | 公开分发仓库 `1iuzh/downloads` 的 Releases | 资产的完整直链 |

> GitHub 单文件上限 100 MB；Releases 资产可到 2 GB，且分发仓库里不含源码，源码仓库继续 private。
> 网盘不作为主链接：需要登录、有广告、链接会失效。

新版本按下面四步走：

1. **打包**，产出新的安装包（如 `Setup-Markora-1.12.0.exe`）。
2. **发 Release**：打开 `https://github.com/1iuzh/downloads/releases/new`，tag 用 `<小写工具名>-v<版本>`
   （如 `markora-v1.12.0`），标题写 `Markora v1.12.0`，把安装包拖进附件区，勾掉 Pre-release，发布。
   - 仓库必须先有一次提交，否则空仓库无法打 tag。
3. **算哈希**，在 Windows 上：
   ```powershell
   Get-FileHash .\Setup-Markora-1.12.0.exe -Algorithm SHA256
   ```
   也可以对照 GitHub API 返回的 `digest` 字段，两者应一致。
4. **改页面三处**（以 Markora 为例，文件 `creative/markora/index.html`）：
   - 下载按钮的 `href` 换成新资产的直链
     `https://github.com/1iuzh/downloads/releases/download/markora-v1.12.0/Setup-Markora-1.12.0.exe`
   - `<code id="shaValue">` 里的哈希换成新的
   - `.app-main span` 里的版本号与体积（如 `v1.12.0 · 113.2 MB`）

最后记得同步升版本号（`<meta name="version">`、首页徽标、`package.json`）、写 `CHANGELOG.md`，
再跑 `python scripts/gen_changelog.py` 重新生成日志页。

### 自动更新（electron-updater）

Markora 从 1.12.4 起带自动更新：启动 10 秒后检查，发现新版本提示，用户点「下载更新」才下载，
下载完成后可「重启并安装」；差的 blockmap 让升级只下变化的块。

接这套东西时踩过三个坑，改打包流程时要留意：

1. **`--prepackaged` 不生成 `resources/app-update.yml`**。electron-updater 在**下载阶段**才会读它
   （要 `updaterCacheDirName`），缺失报 `ENOENT`，表现为「能检查到新版本，点下载更新就失败」。
   现在由 `scripts/pack-app.mjs` 生成，`src/main/updater.ts` 运行时也会兜底补写。
2. **`externalizeDepsPlugin()` 会把生产依赖排除出主进程 bundle**，而 `pack-app.mjs` 只往 asar 里拷
   `katex` / `highlight.js`。主进程用到的依赖要么用 `exclude` 打进 bundle（`electron-updater` 就是这么做的），
   要么记得一起拷进 asar，否则安装后启动报 `Cannot find module`。
3. **Releases 必须同时上传三个文件**：安装包、`.exe.blockmap`、`latest.yml`。
   少 `latest.yml` 检查不到更新，少 `.blockmap` 只能全量下载。

更新源固定为公开仓库 `1iuzh/Markora-downloads`（源码仓库保持 private），
`autoUpdater.setFeedURL()` 已显式指定，不依赖包内配置。

判断链接是否可用，不用真下载，发一个 HEAD 请求即可：

```powershell
(Invoke-WebRequest -Uri "<资产直链>" -Method Head -MaximumRedirection 5).StatusCode
```

## 已知事项

- 仓库体积主要来自首页 14 张轮播图的 168 个切片（约 18 MB）。访客实际只下载其中 1–2 张，按视口与 DPR 自动选择档位。
- `creative/` 的工具页仍保留少量页面级样式；`ui.css` 已覆盖页头、卡片、按钮等通用部分，页面 css 只需维护工具自己的组件。

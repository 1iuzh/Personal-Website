# Personal-Website

个人站 <https://liuzhangbin.com> 的源码。纯静态 HTML / CSS / JS，没有构建步骤，GitHub Pages 直接托管。

## 本地预览

站内链接用的是绝对路径（`/123/`、`/assets/...`），**不能双击打开 HTML**，需要起一个本地服务器：

```bash
python -m http.server 8000
# 然后访问 http://127.0.0.1:8000/
```

## 目录结构

```
.
├─ index.html                 首页
├─ 404.html                   404 页（GitHub Pages 自动使用）
├─ style.css / script.js      首页样式与交互
├─ 123/                       网址导航（data.js 驱动，24 分类 / 189 条链接）
│  └─ about1/                 导航项目说明
├─ creative/                  创意工坊（工具目录 + 5 个工具）
│  ├─ tokens.css              设计变量（颜色 / 间距 / 圆角 / 阴影）
│  ├─ ui.css                  统一组件（页头、卡片、表单、按钮、页脚）
│  ├─ password-generator/     密码生成器
│  ├─ nslookup/               DNS 查询
│  ├─ hdcalc/                 硬盘容量换算
│  ├─ newbuild/               Windows 装机软件清单
│  └─ QR/                     二维码 / 条形码（本地打包 qrcode.min.js、JsBarcode code128）
├─ contact/                   与我联系
├─ more/ now/ posts/                    建设中占位页
├─ assets/
│  ├─ css/fonts.css           自托管字体（拉丁子集）
│  ├─ css/soon.css            占位页共用样式
│  ├─ js/soon.js              占位页文案与链接
│  ├─ fonts/                  woff2 字体文件
│  └─ img/                    头像（png + webp）、OG 封面
├─ scripts/check_site.py      站点自检脚本
└─ .github/workflows/         推送时自动跑自检
```

## 约定

- **字体**：全部自托管 `assets/fonts/*.woff2`（M PLUS Rounded 1c 400/500/700、Noto Sans Mono 可变字重 100–900，均为拉丁子集）。中文由系统中文字体兜底。不要再引入 Google Fonts——国内访问不到，会整站回退字体并拖慢首屏。
- **占位页**：`more / now / posts` 共用 `assets/css/soon.css` + `assets/js/soon.js`，改文案只改 `soon.js` 里的 `PAGES`，不要复制整页 HTML。
- **工具页样式**：`creative/tokens.css` 定变量，`creative/ui.css` 定组件（页头、卡片、表单、按钮、页脚）。页面自己的 `<link>` 顺序固定为「页面 css → tokens → ui」，`ui.css` 必须最后加载才能覆盖页面级样式。新增工具页只写页内独有的部分，不要再复制卡片与按钮。
- **创意工坊没有顶部导航**：入口统一放在页脚（创意工坊 / 网址导航 / 返回首页 / 与我联系）。
- **绝对路径**：站内链接统一以 `/` 开头（自定义域名部署在根目录）。
- **图片**：头像等位图同时提供 WebP 与 PNG（`<picture>` 兜底）；favicon 全站共用一个 `/favicon.svg`（16px 下可辨），并附 `/favicon.ico`（16/32/48 三尺寸、5.8KB）兜底老浏览器。

## 自检

```bash
python scripts/check_site.py
```

检查内部链接是否有效、是否存在空链接、标题是否重复、必备 meta 是否缺失、是否误引外部字体、是否残留 Markdown 围栏，并列出孤立页面。有任何 error 时返回非 0，CI 会因此失败。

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

## 已知事项

- `creative/` 的四个工具页仍保留少量页面级样式（合计约 28 KB）；`ui.css` 已覆盖页头、卡片、按钮等通用部分，页面 css 只需维护工具自己的组件。

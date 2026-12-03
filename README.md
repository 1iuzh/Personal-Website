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
├─ creative/                  创意工坊（工具列表 + 7 个子工具）
│  ├─ markora/                Markora：Markdown 编辑与浏览工具（外链下载）
│  ├─ password-generator/     密码生成器
│  ├─ nslookup/               DNS 查询
│  ├─ hdcalc/                 硬盘容量换算
│  ├─ hash-checker/           HashChecker.exe 介绍与下载
│  ├─ newbuild/               Windows 装机软件清单
│  └─ QR/                     二维码生成器（本地打包 qrcode.min.js）
├─ contact/                   与我联系
├─ more/ now/ posts/ projects/ wiki/ To-Do/   建设中占位页
├─ assets/
│  ├─ css/fonts.css           自托管字体（拉丁子集）
│  ├─ css/soon.css            占位页共用样式
│  ├─ css/creative-chrome.css 工具页共用导航与页脚
│  ├─ js/soon.js              占位页文案与链接
│  ├─ fonts/                  woff2 字体文件
│  └─ img/                    头像（png + webp）、OG 封面
├─ downloads/                 Windows 程序压缩包
├─ scripts/check_site.py      站点自检脚本
└─ .github/workflows/         推送时自动跑自检
```

## 约定

- **字体**：全部自托管 `assets/fonts/*.woff2`（M PLUS Rounded 1c、JetBrains Mono 的拉丁子集）。中文由系统中文字体兜底。不要再引入 Google Fonts——国内访问不到，会整站回退字体并拖慢首屏。
- **占位页**：`more / now / posts / projects / wiki / To-Do` 共用 `assets/css/soon.css` + `assets/js/soon.js`，改文案只改 `soon.js` 里的 `PAGES`，不要复制整页 HTML。
- **工具页外框**：导航与页脚样式在 `assets/css/creative-chrome.css`；新增工具页优先引它，避免再复制一份。
- **绝对路径**：站内链接统一以 `/` 开头（自定义域名部署在根目录）。
- **Markora 页面**：安装包约 113 MB，超过 GitHub Pages 单文件 100 MB 的上限，所以下载走 Markora 仓库的 Releases（`/releases/latest/download/` 直链）。升级版本时要同步改 `creative/markora/index.html` 里的版本号、安装包文件名、体积与 SHA-256——文件顶部有注释列出要改的几处。
- **图片**：头像等位图同时提供 WebP 与 PNG（`<picture>` 兜底）；favicon 用 PNG 压缩的多尺寸 ICO，控制在 100 KB 以内。

## 自检

```bash
python scripts/check_site.py
```

检查内部链接是否有效、是否存在空链接、标题是否重复、必备 meta 是否缺失、是否误引外部字体、是否残留 Markdown 围栏，并列出孤立页面。有任何 error 时返回非 0，CI 会因此失败。

## 发布

推送到 `main` 分支即由 GitHub Pages 自动发布（`CNAME` 指向 `liuzhangbin.com`）。仓库根的 `.nojekyll` 用于关闭 Jekyll 处理，避免下划线开头的目录被忽略。

## 已知事项

- `downloads/` 里的两个 zip（约 28 MB）直接放在仓库中，会让 clone 变慢。后续版本建议走 GitHub Releases，下载链接改指向 Release 资源。
- 各工具页仍各自带一份导航 / 页脚 CSS，后续可以逐步换成 `assets/css/creative-chrome.css`。

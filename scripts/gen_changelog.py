#!/usr/bin/env python3
"""从 CHANGELOG.md 生成 /changelog/ 页面。

用法（仓库根目录）:
    python scripts/gen_changelog.py

改完 CHANGELOG.md 后跑一次，页面即同步；CI 会用 check_site.py 检查页面是否存在。
"""

from __future__ import annotations

import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'CHANGELOG.md'
TARGET = ROOT / 'changelog' / 'index.html'

ENTRY_RE = re.compile(r'^- (\d+)\.(\d+)\.(\d+)\s+(.*)$')

PAGE = """<!doctype html>
<html lang="zh-CN">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="description" content="Liuzhangbin.com 的更新记录，按版本倒序排列。" />
  <link rel="canonical" href="https://liuzhangbin.com/changelog/" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Liuzhangbin" />
  <meta property="og:title" content="更新日志 - Liuzhangbin.com" />
  <meta property="og:description" content="Liuzhangbin.com 的更新记录，按版本倒序排列。" />
  <meta property="og:url" content="https://liuzhangbin.com/changelog/" />
  <meta property="og:image" content="https://liuzhangbin.com/assets/img/og-cover.jpg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="更新日志 - Liuzhangbin.com" />
  <meta name="twitter:description" content="Liuzhangbin.com 的更新记录，按版本倒序排列。" />
  <meta name="twitter:image" content="https://liuzhangbin.com/assets/img/og-cover.jpg" />
  <meta name="theme-color" content="#ffffff" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="icon" href="/favicon.ico" sizes="32x32" />
  <link rel="stylesheet" href="/assets/css/fonts.css" />
  <link rel="stylesheet" href="/assets/css/text-page.css" />
  <title>更新日志 - Liuzhangbin.com</title>
</head>

<body>
  <main class="wrap">
    <h1>更新日志</h1>
    <p class="lead">每一次改动都记在这里，最新的在最上面。</p>

    <div class="log">
{groups}
    </div>

    <p class="log-note">
      4.x 之前的记录是手写的，散在各处笔记里，后来大多丢失了。
      现在改成 AI 辅助编码，迭代更快、结构更规整，这份日志直接从 CHANGELOG 自动生成，不用再手抄。
    </p>

    <a class="back" href="/">← 返回首页</a>
  </main>
</body>

</html>
"""


def build() -> str:
    text = SOURCE.read_text(encoding='utf-8')

    entries: list[tuple[str, str, str]] = []  # (major, version, body)
    for line in text.splitlines():
        match = ENTRY_RE.match(line.strip())
        if not match:
            continue
        major = match.group(1)
        version = f'{major}.{match.group(2)}.{match.group(3)}'
        entries.append((major, version, match.group(4).strip()))

    if not entries:
        raise SystemExit('CHANGELOG.md 里没有解析到版本条目')

    groups = []
    current = None
    rows: list[str] = []

    def flush() -> None:
        if current is None:
            return
        groups.append(
            f'      <section class="log-group">\n'
            f'        <h2>{current}.x</h2>\n'
            + '\n'.join(rows)
            + '\n      </section>'
        )

    for major, version, body in entries:
        if major != current:
            flush()
            current = major
            rows = []
        rows.append(
            '        <div class="entry">\n'
            f'          <span class="ver">{html.escape(version)}</span>\n'
            f'          <span class="what">{html.escape(body)}</span>\n'
            '        </div>'
        )
    flush()

    return PAGE.replace('{groups}', '\n'.join(groups))


def main() -> int:
    TARGET.parent.mkdir(parents=True, exist_ok=True)
    TARGET.write_text(build(), encoding='utf-8')
    print(f'已生成 {TARGET.relative_to(ROOT)}')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())

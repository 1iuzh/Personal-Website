#!/usr/bin/env python3
"""站点自检：内部链接、空链接、重复标题、必备 meta、外部字体、Markdown 残留。

用法（仓库根目录）:
    python scripts/check_site.py

发现任何问题会以非 0 退出，方便挂到 CI 上。
"""

from __future__ import annotations

import re
import sys
from collections import defaultdict
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {'.git', 'node_modules', 'downloads', 'scripts', '.github', 'dist'}

ATTR_RE = re.compile(r'(?:href|src)\s*=\s*"([^"]*)"', re.I)
TITLE_RE = re.compile(r'<title>(.*?)</title>', re.S | re.I)
HREF_RE = re.compile(r'href\s*=\s*"([^"]*)"', re.I)

errors: list[str] = []
warnings: list[str] = []


def _is_skipped(path: Path) -> bool:
    """忽略 SKIP_DIRS，以及 _test / _mock 这类下划线开头的本地临时目录。"""
    parts = path.relative_to(ROOT).parts
    return any(part in SKIP_DIRS or part.startswith('_') for part in parts)


def html_files() -> list[Path]:
    return sorted(p for p in ROOT.rglob('*.html') if not _is_skipped(p))


def resolve(target: str, page: Path) -> Path | None:
    """把链接解析成仓库内的文件路径，解析失败返回 None。"""
    if target.startswith(('http://', 'https://', 'mailto:', 'tel:', 'javascript:', 'data:')):
        return None
    if target.startswith('#'):
        return None

    path = unquote(urlparse(target).path)
    if not path:
        return None

    if path.startswith('/'):
        candidate = ROOT / path.lstrip('/')
    else:
        candidate = page.parent / path

    candidate = candidate.resolve()
    if candidate.is_dir():
        candidate = candidate / 'index.html'
    return candidate


def check_links(pages: list[Path]) -> None:
    for page in pages:
        rel_page = page.relative_to(ROOT)
        text = page.read_text(encoding='utf-8')

        for attr in ATTR_RE.finditer(text):
            target = attr.group(1).strip()

            if target == '':
                errors.append(f'{rel_page}: 空链接 href/src')
                continue

            resolved = resolve(target, page)
            if resolved is None:
                continue
            try:
                resolved.relative_to(ROOT)
            except ValueError:
                warnings.append(f'{rel_page}: 指向仓库外的路径 {target}')
                continue
            if not resolved.exists():
                errors.append(f'{rel_page}: 链接目标不存在 -> {target}')


def check_head(pages: list[Path]) -> None:
    titles: dict[str, list[str]] = defaultdict(list)

    for page in pages:
        rel_page = str(page.relative_to(ROOT)).replace('\\', '/')
        text = page.read_text(encoding='utf-8')

        if 'name="viewport"' not in text:
            errors.append(f'{rel_page}: 缺少 viewport')
        if 'name="description"' not in text:
            errors.append(f'{rel_page}: 缺少 description')

        is_placeholder = 'assets/js/soon.js' in text
        is_error_page = rel_page == '404.html'
        if not is_placeholder and not is_error_page:
            if 'rel="canonical"' not in text:
                warnings.append(f'{rel_page}: 缺少 canonical')
            if 'property="og:title"' not in text:
                warnings.append(f'{rel_page}: 缺少 og:title')

        if 'fonts.googleapis.com' in text or 'fonts.gstatic.com' in text:
            errors.append(f'{rel_page}: 仍引用 Google Fonts')

        if '```' in text:
            errors.append(f'{rel_page}: 残留 Markdown 代码围栏')

        m = TITLE_RE.search(text)
        if m:
            titles[' '.join(m.group(1).split())].append(rel_page)
        else:
            errors.append(f'{rel_page}: 缺少 title')

    for title, pages_with_it in titles.items():
        if len(pages_with_it) > 1:
            errors.append(f'重复标题 "{title}"：{", ".join(pages_with_it)}')


def check_orphans(pages: list[Path]) -> None:
    """找出没有任何站内页面链接到的 HTML 页面（含 JS 里拼出来的链接）。"""
    linked: set[Path] = set()

    sources = list(pages) + sorted((ROOT / 'assets' / 'js').glob('*.js'))
    for source in sources:
        text = source.read_text(encoding='utf-8')
        for attr in ATTR_RE.finditer(text):
            resolved = resolve(attr.group(1).strip(), source)
            if resolved is not None:
                linked.add(resolved.resolve())
        # 卡片列表等是脚本里拼出来的路径，例如 url: "/creative/QR/" 或 dir: '/now/'
        for str_path in re.finditer(r'["\'](/[^"\'\s]*\.?/*)["\']', text):
            resolved = resolve(str_path.group(1), source)
            if resolved is not None:
                linked.add(resolved.resolve())

    orphan_ok = {'index.html'}
    for page in pages:
        rel = page.relative_to(ROOT).as_posix()
        if rel in orphan_ok or rel == '404.html':
            continue
        if page.resolve() not in linked:
            warnings.append(f'{rel}: 没有任何页面链接到它（孤立页面）')


def check_static_inbound(pages: list[Path]) -> None:
    """检查每个页面是否都能通过静态 <a href> 到达。

    check_orphans 会把 JS 里拼出来的路径也算作链接；但脚本被禁用或爬虫不执行 JS 时，
    这些链接并不存在。这里只看 HTML 里的 <a href>，把「只能靠 JS 到达」的页面挑出来。
    """
    linked: set[Path] = set()

    for page in pages:
        text = page.read_text(encoding='utf-8')
        for match in HREF_RE.finditer(text):
            resolved = resolve(match.group(1).strip(), page)
            if resolved is not None:
                linked.add(resolved.resolve())

    # 首页不需要被链接；404 由托管平台在找不到页面时自动使用
    inbound_ok = {'index.html', '404.html'}
    for page in pages:
        rel = page.relative_to(ROOT).as_posix()
        if rel in inbound_ok:
            continue
        if page.resolve() not in linked:
            warnings.append(f'{rel}: 没有静态 <a> 链接指向它（只能靠 JS 到达）')


def main() -> int:
    pages = html_files()
    print(f'检查 {len(pages)} 个 HTML 页面…\n')

    check_links(pages)
    check_head(pages)
    check_orphans(pages)
    check_static_inbound(pages)

    for w in warnings:
        print(f'[warn]  {w}')
    for e in errors:
        print(f'[error] {e}')

    print(f'\n结果：{len(errors)} 个错误，{len(warnings)} 个提醒')
    return 1 if errors else 0


if __name__ == '__main__':
    sys.exit(main())

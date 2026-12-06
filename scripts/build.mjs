/**
 * 构建脚本：把仓库里的源码复制到 dist/，并对 HTML / CSS / JS 做压缩。
 *
 * 用法：pnpm run build   （或 node scripts/build.mjs）
 *
 * 约定：
 * - 仓库根目录仍然是「源码」，可直接本地打开或起静态服务器预览；
 * - dist/ 是部署产物，不要提交；
 * - 已经以 .min.js 结尾的第三方库不再二次压缩。
 */

import { readdir, stat, mkdir, copyFile, readFile, writeFile, rm } from 'node:fs/promises';
import { join, extname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { minify as minifyHtml } from 'html-minifier-terser';
import { minify as minifyJs } from 'terser';
import { minify as minifyCss } from 'csso';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIST = join(ROOT, 'dist');

/** 不进入产物的路径（相对仓库根） */
const IGNORE = new Set([
  '.git',
  '.github',
  'node_modules',
  'dist',
  'scripts',
  'package.json',
  'pnpm-lock.yaml',
  'README.md',
  '.gitignore',
  '.gitattributes',
]);

/** 需要原样带走的隐藏文件 */
const KEEP_DOTFILES = new Set(['.nojekyll', 'CNAME']);

const stats = { html: 0, css: 0, js: 0, copied: 0, bytesIn: 0, bytesOut: 0 };

function shouldSkip(name) {
  if (IGNORE.has(name)) return true;
  if (name.startsWith('.') && !KEEP_DOTFILES.has(name)) return true;
  // _mock / _test 这类下划线开头的是本地草稿，不进产物
  if (name.startsWith('_')) return true;
  return false;
}

async function walk(dir, out = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (shouldSkip(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, out);
    else out.push(full);
  }
  return out;
}

async function buildHtml(file) {
  const source = await readFile(file, 'utf8');
  const result = await minifyHtml(source, {
    collapseWhitespace: 'conservative',
    removeComments: true,
    removeRedundantAttributes: false,
    useShortDoctype: true,
    keepClosingSlash: true,
    minifyCSS: true,
    minifyJS: true,
    sortAttributes: false,
    sortClassName: false,
  });
  return { text: result, ext: '.html' };
}

async function buildCss(file) {
  const source = await readFile(file, 'utf8');
  return { text: minifyCss(source).css, ext: '.css' };
}

async function buildJs(file) {
  const source = await readFile(file, 'utf8');
  const result = await minifyJs(source, {
    compress: true,
    mangle: true,
    format: { comments: false },
  });
  return { text: result.code ?? source, ext: '.js' };
}

async function processFile(file) {
  const rel = relative(ROOT, file);
  const ext = extname(file).toLowerCase();
  const dest = join(DIST, rel);

  await mkdir(join(dest, '..'), { recursive: true });

  const before = (await stat(file)).size;
  stats.bytesIn += before;

  try {
    let built = null;

    if (ext === '.html') {
      built = await buildHtml(file);
      stats.html += 1;
    } else if (ext === '.css') {
      built = await buildCss(file);
      stats.css += 1;
    } else if (ext === '.js' && !rel.endsWith('.min.js')) {
      built = await buildJs(file);
      stats.js += 1;
    }

    if (built) {
      await writeFile(dest, built.text, 'utf8');
      stats.bytesOut += Buffer.byteLength(built.text);
    } else {
      await copyFile(file, dest);
      stats.copied += 1;
      stats.bytesOut += before;
    }
  } catch (error) {
    console.error(`✗ 处理失败：${rel}`);
    throw error;
  }
}

async function main() {
  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });

  const files = await walk(ROOT);
  for (const file of files) {
    await processFile(file);
  }

  const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
  console.log(`✓ 构建完成：${files.length} 个文件`);
  console.log(`  HTML ${stats.html} · CSS ${stats.css} · JS ${stats.js} · 原样复制 ${stats.copied}`);
  console.log(`  体积 ${kb(stats.bytesIn)} → ${kb(stats.bytesOut)}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

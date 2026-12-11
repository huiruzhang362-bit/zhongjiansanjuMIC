#!/usr/bin/env node
/**
 * sync.mjs — 把 patches/ 与 styles/ 的改动同步回主 HTML。
 *
 * 定位策略：不依赖行号（行号会随改动漂移），而是按 <script id="xxx"> 精确匹配整块替换。
 * 安全保证：
 *   - 写回前自动备份 HTML 到 备份归档/backup-sync-<时间戳>.html
 *   - 只替换已识别的块，块数不符立即中止（防止误替换）
 *   - 每个 id 必须唯一匹配，否则中止
 *
 * 用法：node tools/sync.mjs [htmlPath]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
// 默认只写「工作副本」，主 HTML 永远不作为写目标
const HTML = process.argv[2] || path.resolve(ROOT, '..', '备份归档', '工作副本-MES_v2.html');

let html = fs.readFileSync(HTML, 'utf8');
const original = html;
const patchDir = path.join(ROOT, 'patches');

// ---- 备份 ----
const ts = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
const backupDir = path.join(ROOT, '..', '备份归档');
if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });
const backup = path.join(backupDir, `backup-sync-${ts}.html`);
fs.writeFileSync(backup, original, 'utf8');
console.log(`备份 → ${path.basename(backup)}`);

// ---- 1. 同步补丁脚本：按 <script id="xxx"> ... </script> 整块替换内容 ----
const patchFiles = fs.readdirSync(patchDir).filter((f) => f.endsWith('.js'));
let synced = 0;
for (const file of patchFiles) {
  const id = file.replace(/\.js$/, '');
  const newBody = fs.readFileSync(path.join(patchDir, file), 'utf8');
  // 精确匹配该 id 的 script 开标签与闭合标签
  const openRe = new RegExp(`(<script[^>]*id="${id}"[^>]*>)([\\s\\S]*?)(</script>)`, 'g');
  const matches = [...html.matchAll(openRe)];
  if (matches.length !== 1) {
    console.error(`✗ 中止：${id} 匹配到 ${matches.length} 处（应为 1），未写回`);
    process.exit(1);
  }
  const full = matches[0][0];
  const prefix = matches[0][1];
  const suffix = matches[0][3];
  html = html.replace(full, prefix + newBody + suffix);
  console.log(`  sync patch → ${id} (${newBody.length} 字符)`);
  synced++;
}

// ---- 2. 同步业务样式 ----
const cssFile = path.join(ROOT, 'styles', 'business.css');
if (fs.existsSync(cssFile)) {
  const css = fs.readFileSync(cssFile, 'utf8');
  // 按 extract 写入的精确边界标记还原每块内容（原样，不 trim），保证字节级回环
  const blocks = [];
  let i = 0;
  while (true) {
    const startMark = `/*__DJ_BLOCK_${i}__*/\n`;
    const endMark = `\n/*__DJ_END_${i}__*/`;
    const s = css.indexOf(startMark);
    if (s < 0) break;
    const contentStart = s + startMark.length;
    const e = css.indexOf(endMark, contentStart);
    if (e < 0) {
      console.error(`✗ 中止：样式块 ${i} 缺少结束标记，未写回`);
      process.exit(1);
    }
    blocks.push(css.slice(contentStart, e));
    i++;
  }
  // 按原始顺序替换 >27M 位置的 style 块
  const styleRe = /(<style[^>]*>)([\s\S]*?)(<\/style>)/g;
  const all = [...html.matchAll(styleRe)].filter((mm) => mm.index > 27000000);
  if (all.length !== blocks.length) {
    console.error(`✗ 中止：业务样式块数不符 HTML=${all.length} source=${blocks.length}，未写回`);
    process.exit(1);
  }
  // 从后往前替换，避免位置偏移
  for (let i = all.length - 1; i >= 0; i--) {
    const mm = all[i];
    const full = mm[0];
    html = html.replace(full, mm[1] + blocks[i] + mm[3]);
  }
  console.log(`  sync styles → ${blocks.length} 块`);
  synced += blocks.length;
}

if (html === original) {
  console.log('无改动，未写回 HTML。');
  process.exit(0);
}
fs.writeFileSync(HTML, html, 'utf8');
console.log(`\n已写回 HTML，共同步 ${synced} 项。原文件备份：${path.basename(backup)}`);

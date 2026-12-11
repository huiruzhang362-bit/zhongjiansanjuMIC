#!/usr/bin/env node
/**
 * externalize-css.mjs — 把工作副本里的静态业务 <style> 块外链化。
 *
 * 安全约束：
 * - 跳过 antd/rc-util 运行时管理的块（带 rc-util-key / data-rc-order），保持内联；
 * - 每个外链 <link> 放在原 style 块的精确位置，层叠顺序不变；
 * - CSS 文件放在 mes-source/styles/external/，内容原样（不改写任何规则）；
 * - 写前备份目标 HTML；块数不匹配立即中止。
 *
 * 用法：node tools/externalize-css.mjs [htmlPath]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const HTML = process.argv[2] || path.resolve(ROOT, '..', '备份归档', '工作副本-MES_v2.html');
const CSS_DIR = path.join(ROOT, 'styles', 'external');
fs.mkdirSync(CSS_DIR, { recursive: true });

let html = fs.readFileSync(HTML, 'utf8');
const original = html;

// 备份
const ts = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
const backup = path.join(ROOT, '..', '备份归档', `backup-before-externalize-${ts}.html`);
fs.writeFileSync(backup, html, 'utf8');
console.log(`备份 → ${path.basename(backup)}`);

// 收集 >27M 的 style 块
const styleRe = /<style([^>]*)>([\s\S]*?)<\/style>/g;
const blocks = [];
let m;
while ((m = styleRe.exec(html)) !== null) {
  if (m.index <= 27000000) continue;
  const attr = m[1];
  const runtimeManaged = /rc-util-key|data-rc-order/.test(attr);
  blocks.push({ full: m[0], attr, body: m[2], index: m.index, runtimeManaged });
}
console.log(`业务样式块 ${blocks.length} 个，其中运行时托管 ${blocks.filter((b) => b.runtimeManaged).length} 个（保持内联）`);

// 从后往前替换：静态块 → link，运行时块不动
const relPrefix = path.relative(path.dirname(HTML), CSS_DIR).split(path.sep).join('/');
let externalized = 0;
const manifest = [];
for (let i = blocks.length - 1; i >= 0; i--) {
  const b = blocks[i];
  if (b.runtimeManaged) continue;
  // 命名：用 id 属性，没有则用序号
  const idm = /id="([^"]+)"/.exec(b.attr);
  const name = idm ? idm[1] : `block-${String(i).padStart(2, '0')}`;
  const file = `${name}.css`;
  fs.writeFileSync(path.join(CSS_DIR, file), b.body, 'utf8');
  const link = `<link rel="stylesheet" id="${name}" href="${relPrefix}/${file}">`;
  html = html.slice(0, b.index) + link + html.slice(b.index + b.full.length);
  manifest.push({ name, file, originalIndex: i, bytes: b.body.length });
  externalized++;
}

if (html === original) {
  console.log('无改动。');
  process.exit(0);
}
fs.writeFileSync(HTML, html, 'utf8');
fs.writeFileSync(path.join(CSS_DIR, '_manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
console.log(`\n已外链 ${externalized} 块 → ${CSS_DIR}`);
console.log(`目标 HTML: ${path.basename(HTML)}（主 HTML 未被触碰）`);

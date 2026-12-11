#!/usr/bin/env node
/**
 * extract.mjs — 从主 HTML 抽取「可维护层」到源码镜像目录。
 *
 * 抽取内容（原样、不改写逻辑）：
 *   1. 9 个带 id 的业务补丁 <script>  →  patches/<id>.js
 *   2. 业务 <style> 块（非 antd 运行时样式） →  styles/business.css
 *   3. 结构化数据 JSON                →  data/*.json
 *
 * 安全保证：本脚本只读 HTML，只写 mes-source/ 目录，绝不改动主 HTML。
 * 用法：node tools/extract.mjs [htmlPath]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
// 默认只读「工作副本」，主 HTML 永远不作为写目标
const HTML = process.argv[2] || path.resolve(ROOT, '..', '备份归档', '工作副本-MES_v2.html');

const html = fs.readFileSync(HTML, 'utf8');
let extracted = 0;

// ---- 1. 补丁脚本 ----
const scriptRe = /<script([^>]*)>([\s\S]*?)<\/script>/g;
let m;
while ((m = scriptRe.exec(html)) !== null) {
  const idm = /id="([^"]+)"/.exec(m[1]);
  const body = m[2];
  if (!idm || body.length > 300000) continue;
  const id = idm[1];
  // 只抽取已知的业务补丁脚本（排除数据 script）
  if (!/^(dajie-v2-|dj-)/.test(id)) continue;
  fs.writeFileSync(path.join(ROOT, 'patches', `${id}.js`), body, 'utf8');
  console.log(`  patch  → patches/${id}.js (${body.length} 字符)`);
  extracted++;
}

// ---- 2. 业务样式块（起始位置 > 27,000,000，排除 antd 运行时注入）----
const styleRe = /<style([^>]*)>([\s\S]*?)<\/style>/g;
const businessStyles = [];
while ((m = styleRe.exec(html)) !== null) {
  // 保留所有块（含空白块），保证与 sync 的块数严格一致，实现字节级回环
  if (m.index > 27000000) businessStyles.push(m[2]);
}
// 用带序号的精确边界标记包裹每个块，sync 时按标记原样还原（不做任何 trim），保证字节级回环一致
const styleParts = businessStyles.map(
  (b, i) => `/*__DJ_BLOCK_${i}__*/\n${b}\n/*__DJ_END_${i}__*/`,
);
fs.writeFileSync(
  path.join(ROOT, 'styles', 'business.css'),
  `/* 业务样式镜像 — 原样抽取，共 ${businessStyles.length} 块。修改后运行 tools/sync.mjs 写回工作副本。 */\n\n` +
    styleParts.join('\n\n') +
    '\n',
  'utf8',
);
console.log(`  styles → styles/business.css (${businessStyles.length} 块)`);
extracted += businessStyles.length;

// ---- 3. 结构化数据 ----
function extractJson(pattern) {
  const mm = new RegExp(pattern).exec(html);
  if (!mm) return null;
  const st = html.indexOf('{', mm.index);
  let depth = 0;
  for (let k = st; k < html.length; k++) {
    if (html[k] === '{') depth++;
    else if (html[k] === '}') {
      depth--;
      if (depth === 0) return JSON.parse(html.slice(st, k + 1));
    }
  }
  return null;
}
const shared = extractJson('<script[^>]*id="proto-shared-project"[^>]*>\\s*(\\{)');
if (shared) {
  fs.writeFileSync(path.join(ROOT, 'data', 'project.json'), JSON.stringify(shared, null, 2), 'utf8');
  console.log(`  data   → data/project.json (${(JSON.stringify(shared).length / 1024).toFixed(0)} KB)`);
  extracted++;
}

console.log(`\n抽取完成，共 ${extracted} 项。主 HTML 未被修改。`);

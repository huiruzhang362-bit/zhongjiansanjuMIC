/** Shared lossless HTML block scanner and safe file IO. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DEFAULT_HTML = path.resolve(ROOT, '..', '主程序', '中建三局主文件.html');
export const BACKUP_DIR = path.resolve(ROOT, '..', 'assets', '备份');
export const MANIFEST = path.join(ROOT, 'manifest.json');
export const hash = value => crypto.createHash('sha256').update(value).digest('hex');
export const stamp = () => new Date().toISOString().replace(/[^0-9]/g, '');
export function resolveHtml(argv = process.argv) {
  return path.resolve(argv.slice(2).find(a => !a.startsWith('--')) || DEFAULT_HTML);
}
export function assertWritableHtml(filename) {
  const resolved = fs.realpathSync(filename);
  if (resolved.includes(path.sep+'线上版本'+path.sep) || /线上基线|demo参考|backup|备份/i.test(resolved)) {
    throw new Error('禁止写入线上版、基线、参考页或历史备份');
  }
  if (!resolved.startsWith(path.resolve(ROOT, '..') + path.sep)) throw new Error('只允许写入本项目内的工作文件');
}
export function backup(html, prefix = 'backup-sync') {
  fs.mkdirSync(BACKUP_DIR,{recursive:true});
  const target = path.join(BACKUP_DIR, prefix+'-'+stamp()+'.html');
  fs.writeFileSync(target,html,{encoding:'utf8',flag:'wx'});
  return target;
}
export function atomicWrite(file, content) {
  const tmp = file+'.tmp-'+process.pid;
  try {
    fs.writeFileSync(tmp, content, {encoding:'utf8', flag:'wx', mode:fs.existsSync(file)?fs.statSync(file).mode:0o644});
    fs.renameSync(tmp,file);
  } finally {if(fs.existsSync(tmp))fs.unlinkSync(tmp);}
}
// Match entire script/style blocks in document order. Consuming the entire raw-text
// script avoids confusing XML strings in XLSX or JS template strings with real styles.
export function scan(html) {
  const blocks=[]; const re=/<(script|style)(?=[\s>])([^>]*)>([\s\S]*?)<\/\1\s*>/gi;
  let m;
  while((m=re.exec(html))!==null){
    const tag=m[1].toLowerCase(), attrs=m[2], body=m[3];
    const id=/\bid\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1]||null;
    const open=m[0].slice(0,m[0].indexOf('>')+1);
    blocks.push({tag,attrs,id,body,index:m.index,full:m[0],open,close:m[0].slice(open.length+body.length)});
  }
  return blocks;
}
export function managedBlocks(html) {
  const ord={script:0,style:0}, seen=new Set();
  return scan(html).filter(b=>{
    if(b.tag==='style')return !/\b(?:data-rc-order|rc-util-key|data-css-hash|data-cache-path)\s*=/i.test(b.attrs);
    return b.body.length<300000&&!/\b(?:data-project-snapshot|type\s*=\s*["']module|src\s*=)/i.test(b.attrs)&&!['proto-shared-project','xlsx-lib'].includes(b.id);
  }).map(b=>{
    const key=b.id||'inline-'+b.tag+'-'+String(++ord[b.tag]).padStart(2,'0');
    const file=(b.tag==='script'?'patches/':'styles/')+key+(b.tag==='script'?'.js':'.css');
    if(seen.has(file)||!/^[\w/-]+\.(?:js|css)$/.test(file))throw new Error('重复或不安全的块名: '+file);
    seen.add(file);return {...b,file};
  });
}
export function readManifest(){return JSON.parse(fs.readFileSync(MANIFEST,'utf8'));}
export function writeManifest(html, blocks){
  atomicWrite(MANIFEST,JSON.stringify({version:1,htmlSha256:hash(html),blocks:blocks.map(b=>({tag:b.tag,id:b.id,file:b.file,sha256:hash(b.body)}))},null,2)+'\n');
}

#!/usr/bin/env node
/** Lossless sync: exact source order, manifest checks, no-op without backups. */
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {ROOT,DEFAULT_HTML,resolveHtml,assertWritableHtml,backup,managedBlocks,readManifest,writeManifest,hash,atomicWrite} from './_common.mjs';
const target=resolveHtml(), original=fs.readFileSync(target,'utf8'), manifest=readManifest();
const check=process.argv.includes('--check'), dry=check||process.argv.includes('--dry-run');
if(!dry&&fs.realpathSync(target)!==fs.realpathSync(DEFAULT_HTML))throw new Error('正式镜像只能写回本工程当前主文件；测试其它 HTML 请使用隔离工程副本。');
if(hash(original)!==manifest.htmlSha256)throw new Error('目标 HTML 已变化，请先运行 extract.mjs 刷新镜像（不会覆盖未同步改动）');
const blocks=managedBlocks(original);
if(blocks.length!==manifest.blocks.length)throw new Error('块数量与清单不一致');
let next=original, changes=[];
for(let i=blocks.length-1;i>=0;i--){
  const b=blocks[i], ref=manifest.blocks[i];
  if(b.file!==ref.file||b.tag!==ref.tag||hash(b.body)!==ref.sha256)throw new Error('块清单不一致: '+b.file);
  const body=fs.readFileSync(path.join(ROOT,b.file),'utf8');
  if(body===b.body)continue;
  if(b.tag==='script'){
    const check=spawnSync(process.execPath,['--check',path.join(ROOT,b.file)],{encoding:'utf8'});
    if(check.status!==0)throw new Error('JS 语法错误: '+b.file+'\n'+check.stderr);
  }
  if(new RegExp('</'+b.tag+'\\s*>','i').test(body))throw new Error('源码中出现未转义闭合标签: '+b.file);
  changes.push(b.file);
  next=next.slice(0,b.index)+b.open+body+b.close+next.slice(b.index+b.full.length);
}
if(!changes.length){console.log('校验通过：源码与 HTML 字节级一致，无需写入或备份。');process.exit(0);}
console.log('待同步 '+changes.length+' 个块：'+changes.reverse().join(', '));
if(check){process.exitCode=1;} else if(!dry){
  assertWritableHtml(target);
  if(fs.readFileSync(target,'utf8')!==original)throw new Error('写入前检测到其他进程修改，已中止');
  const saved=backup(original);
  atomicWrite(target,next);
  writeManifest(next,managedBlocks(next));
  console.log('已同步；回滚备份：'+saved);
}

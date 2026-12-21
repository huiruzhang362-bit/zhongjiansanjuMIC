#!/usr/bin/env node
/** Refresh the editable source mirror. Never writes HTML. */
import fs from 'node:fs';
import path from 'node:path';
import {ROOT,DEFAULT_HTML,MANIFEST,resolveHtml,scan,managedBlocks,readManifest,writeManifest,hash,atomicWrite} from './_common.mjs';
const target=resolveHtml();
if(fs.realpathSync(target)!==fs.realpathSync(DEFAULT_HTML))throw new Error('当前镜像仅对应主文件；抽取其它 HTML 请使用隔离工程副本。');
const html=fs.readFileSync(target,'utf8'), blocks=managedBlocks(html);
if(fs.existsSync(MANIFEST)){
  const old=readManifest();
  const pending=old.blocks.filter(b=>!fs.existsSync(path.join(ROOT,b.file))||hash(fs.readFileSync(path.join(ROOT,b.file)))!==b.sha256);
  if(pending.length)throw new Error('存在未同步的源码改动，请先同步或手动备份：'+pending.map(b=>b.file).join(', '));
  const missing=old.blocks.filter(b=>!blocks.some(x=>x.file===b.file));
  if(missing.length)throw new Error('HTML 清单发生结构变化，请先备份并人工迁移：'+missing.map(b=>b.file).join(', '));
}
for(const b of blocks){const dest=path.join(ROOT,b.file);fs.mkdirSync(path.dirname(dest),{recursive:true});atomicWrite(dest,b.body);}
const data=scan(html).find(b=>b.id==='proto-shared-project');
if(!data)throw new Error('未找到项目结构数据');
atomicWrite(path.join(ROOT,'data/project.json'),JSON.stringify(JSON.parse(data.body),null,2)+'\n');
writeManifest(html,blocks);
console.log('已抽取 '+blocks.filter(b=>b.tag==='script').length+' 个脚本、'+blocks.filter(b=>b.tag==='style').length+' 个样式块；HTML 未修改。');

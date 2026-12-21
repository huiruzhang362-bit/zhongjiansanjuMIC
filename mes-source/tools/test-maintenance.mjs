#!/usr/bin/env node
/** Test the maintenance workflow in a disposable copy, never the live HTML. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {ROOT,DEFAULT_HTML,hash,readManifest} from './_common.mjs';

const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'mes-maintenance-'));
const source=path.join(tmp,'mes-source');
const html=path.join(tmp,'主程序','中建三局主文件.html');
function run(command,args=[],expected=0){
  const r=spawnSync(process.execPath,[path.join(source,'tools',command),...args],{encoding:'utf8'});
  assert.equal(r.status,expected,r.stdout+'\n'+r.stderr);
  return r;
}
try{
  fs.mkdirSync(path.dirname(html),{recursive:true});
  fs.copyFileSync(DEFAULT_HTML,html);
  for(const name of ['tools','patches','styles','data','manifest.json']){
    fs.cpSync(path.join(ROOT,name),path.join(source,name),{recursive:true});
  }
  const initial=fs.readFileSync(html), originalHash=hash(initial);
  run('sync.mjs',['--check']);
  run('sync.mjs');
  assert.equal(hash(fs.readFileSync(html)),originalHash);
  assert.ok(!fs.existsSync(path.join(tmp,'assets','备份')));
  console.log('PASS: no-op sync is byte-identical, no backup generated');
  const target=path.join(source,readManifest().blocks.find(b=>b.tag==='script').file);
  fs.appendFileSync(target,'\n/* isolated maintenance smoke test */\n');
  run('sync.mjs',['--dry-run']);
  assert.equal(hash(fs.readFileSync(html)),originalHash);
  run('extract.mjs',[],1);
  run('sync.mjs');
  assert.notEqual(hash(fs.readFileSync(html)),originalHash);
  run('sync.mjs',['--check']);
  const backups=fs.readdirSync(path.join(tmp,'assets','备份'));
  assert.equal(backups.length,1);
  assert.equal(hash(fs.readFileSync(path.join(tmp,'assets','备份',backups[0]))),originalHash);
  console.log('PASS: dry-run, pending-edit protection, atomic sync and byte-identical rollback');
  const changed=hash(fs.readFileSync(html));
  fs.appendFileSync(target,'\nfunction {\n');
  run('sync.mjs',[],1);
  assert.equal(hash(fs.readFileSync(html)),changed);
  console.log('PASS: invalid JS cannot overwrite HTML');
  fs.appendFileSync(html,'\n<!-- simulate an external editor -->');
  const drift=hash(fs.readFileSync(html));
  run('sync.mjs',[],1);
  assert.equal(hash(fs.readFileSync(html)),drift);
  console.log('PASS: external edit is not overwritten');
}finally{fs.rmSync(tmp,{recursive:true,force:true});}

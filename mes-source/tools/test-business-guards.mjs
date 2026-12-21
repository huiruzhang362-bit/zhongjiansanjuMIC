import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const window = {};
const script = fs.readFileSync(new URL('../patches/dajie-delete-refs-guard.js', import.meta.url), 'utf8');
vm.runInNewContext(script, {window, console});

const source = JSON.parse(fs.readFileSync(new URL('../data/project.json', import.meta.url), 'utf8'));
const datasets = structuredClone(source.datasets);
const product = datasets.find(ds => ds.id === 'mes-products');
const processes = datasets.find(ds => ds.id === 'mes-product-processes');
const operations = datasets.find(ds => ds.id === 'mes-operations');
const code = 'OP20';
const refs = () => Array.from(window.__dajieOperationProducts({datasets}, code));
assert.deepEqual(refs(), ['MIC通用模块'], 'Existing referenced product locks the operation');
const products = product.data.rows.slice();
const processCount = processes.data.rows.length;
product.data.rows = [];
assert.deepEqual(refs(), [], 'Deleted product with orphan process rows no longer locks');
assert.equal(processes.data.rows.length, processCount, 'Reference check is read-only');
product.data.rows = products;
assert.deepEqual(refs(), ['MIC通用模块'], 'Restored live product reference locks again');
assert.deepEqual(Array.from(window.__dajieOperationProducts({datasets}, 'UNKNOWN')), []);

const recordLabel = window.__dajieRecordLabel;
assert.equal(recordLabel({'工序编码':'OP20','工序名称':'顶架装焊'}, operations), 'OP20 · 顶架装焊');
assert.equal(recordLabel({'班次名称':'双班20小时'}, undefined, 'cscec-widget-116'), '双班20小时');
assert.equal(recordLabel({'工号':'55510','姓名':'赵明'}, undefined, 'cscec-widget-105'), '55510 · 赵明');
assert.equal(recordLabel({'角色编码':'R1','角色名称':'管理员'}, undefined, 'cscec-widget-112'), 'R1 · 管理员');
assert.equal(window.__dajieRecordList(['A','B','A']), 'A、B');
console.log('PASS: live reference / deleted product / orphan configuration / business identity / batch names');

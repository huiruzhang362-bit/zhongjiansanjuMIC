import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { ifcAssignmentRules as rules } from './assignment-rules.mjs';

const path = process.argv[2] ?? new URL('../../主程序/中建三局主文件.html', import.meta.url);
const html = fs.readFileSync(path, 'utf8');
const code = html.slice(html.indexOf('function productModelCategories('), html.indexOf('function ofA('));
const component = html.slice(html.indexOf('function mjA('), html.indexOf('const PfA=', html.indexOf('function mjA(')));
const categories = [{id:'frame',label:'框架',name:'框架',suffix:'C01',color:'#EE6402'},{id:'skin',label:'蒙皮',name:'蒙皮',suffix:'C02',color:'#EE6402'}];
const model = {fileName:'fixture.ifc', elements: new Map([[11,{expressID:11,name:'梁 A',typeName:'IfcBeam',material:'Q355',lengthMm:1200,globalId:'a'}],[22,{expressID:22,name:'柱 B',typeName:'IfcColumn',material:'Q235',lengthMm:2200,globalId:'b'}],[33,{expressID:33,name:'板 C',typeName:'IfcPlate',material:'Q235',globalId:'c'}]]),componentIds:[11,22,33],partIds:[],meshes:[],tree:[{key:'root',title:'模型',children:[11,22,33].map(id=>({key:`ifc-${id}`,title:`零件 ${id}`,expressID:id}))}]};
const ds=(id, columns, rows=[])=>({id,data:{columns,rows,fields:[]}});
let datasets=[ds('mes-products',['产品编号','产品名称'],[['P1','产品 A']]),ds('mes-product-processes',['产品编号','构件类型','启用','顺序'],[['P1','框架','是','1'],['P1','蒙皮','是','2']]),ds('mes-mic-modules',['模块编号','所属项目','模块名称','状态','构件数','产品类型']),ds('mes-components',['构件编号','所属模块','构件名称','状态','零件数']),ds('mes-bom-parts',['零件编号','所属构件','零件名称','材质','零件长度','IFC类型','数量','套料状态','模型标签'])];
let notifications=[], states=[], stateIndex=0;
const E={useState(initial){const index=stateIndex++; if(!(index in states))states[index]=typeof initial==='function'?initial():initial;return [states[index],value=>{states[index]=typeof value==='function'?value(states[index]):value}]},useMemo:fn=>fn(),useCallback:fn=>fn};
const jsx=(type,props,key)=>({type,props,key});
const context={Map,Set,Array,Math,Date,String,Number,Boolean,console,window:{__dajieToast:(msg,type)=>notifications.push({msg,type}),confirm:()=>true},mH:categories,E,iA:{jsxDEV:jsx,Fragment:'Fragment'},OO:{Dragger:'Dragger'},rfA:async()=>model,ofA:'viewer',KK:n=>String(n),uZA:async()=>{},El:{getState:()=>({project:{datasets}})},...Object.fromEntries(['E7','JQA','KE','Vo','Zx','h7','vs','w7','wi','wiA','yv'].map(v=>[v,v]))};
vm.createContext(context);
vm.runInContext(code+'\n'+component+'\nthis.Importer=mjA; this.persist=AZA;',context);
let tree;
const render=()=>{stateIndex=0;tree=context.Importer({projectCode:'TEST',datasets,updateDatasetData:(id,data)=>{datasets=datasets.map(d=>d.id===id?{...d,data}:d)}});return tree};
function walk(node, pred, result=[]){if(Array.isArray(node))node.forEach(child=>walk(child,pred,result));else if(node&&typeof node==='object'){if(pred(node))result.push(node);walk(node.props?.children,pred,result);}return result;}
const find=(pred)=>walk(tree,pred)[0];
const button=label=>find(n=>n.type==='wi'&&n.props.children===label);
const click=label=>{const n=button(label);assert.ok(n,`${label} exists`);assert.equal(Boolean(n.props.disabled),false,`${label} is enabled`);n.props.onClick();render()};
const select=(id,append=false)=>{find(n=>n.type==='viewer').props.onSelect(id,append);render()};
const root=id=>find(n=>n.props?.className==='ifc-category-group'&&n.props['data-ifc-cat']===id);
const descendants=(node,cls)=>walk(node,n=>typeof n.props?.className==='string'&&n.props.className.split(' ').includes(cls));
const enabled=()=>['添加','拆分添加','合并添加'].map(text=>!button(text).props.disabled);
const checkModes=expected=>assert.deepEqual(enabled(),expected);
const directItems=id=>descendants(root(id).props.children[0],'ifc-category-object');
const groups=id=>descendants(root(id),'ifc-category-group').filter(n=>n!==root(id));
const groupItems=node=>descendants(node,'ifc-category-object');
const names=items=>items.map(n=>n.props.children[0].props.children);
const success=()=>assert.equal(notifications.at(-1).type,'success');
const target=id=>{const entry=root(id).props.children[0];descendants(entry,'ifc-category-node')[0].props.onClick();render()};

// Exercise actual generated importer JSX/handlers with synchronous hooks and a parsed model fixture.
render();find(n=>n.type==='Dragger').props.beforeUpload({size:123});await new Promise(resolve=>setImmediate(resolve));render();
checkModes([false,false,false]);assert.ok(button('重置').props.disabled);
select(11);checkModes([true,false,false]);click('添加');success();assert.deepEqual(names(directItems('frame')),['梁 A']);
click('添加');assert.deepEqual(names(directItems('frame')),['梁 A','梁 A']);
select(22,true);checkModes([false,true,true]);click('拆分添加');success();assert.deepEqual(names(directItems('frame')),['梁 A','梁 A','梁 A','柱 B']);assert.equal(groups('frame').length,0);
click('合并添加');success();assert.equal(groups('frame').length,1);assert.deepEqual(names(groupItems(groups('frame')[0])),['梁 A','柱 B']);assert.ok(groups('frame')[0].props.children[0].props.children[0].props.children[1].props.children.some(n=>n.props?.children==='框架 01'));
click('合并添加');assert.equal(groups('frame').length,2);assert.ok(groups('frame')[1].props.children[0].props.children[0].props.children[1].props.children.some(n=>n.props?.children==='框架 02'));
// Independent target, repeated IFC IDs, and reset clears all target rows/selection for current draft.
target('skin');click('拆分添加');assert.deepEqual(names(directItems('skin')),['梁 A','柱 B']);click('重置');checkModes([false,false,false]);assert.equal(directItems('frame').length,0);assert.equal(groups('frame').length,0);assert.equal(directItems('skin').length,0);assert.ok(button('重置').props.disabled);
// Draft isolation, both modules can reuse same source IFC elements.
select(11);select(22,true);click('合并添加');const firstKey=groups('frame')[0].props['data-ifc-cat'];click('+ 添加模型');assert.equal(groups('frame').length,0);select(11);click('添加');assert.deepEqual(names(directItems('frame')),['梁 A']);
const firstDraft=find(n=>n.props?.role==='button'&&n.props?.className?.includes('ifc-module-draft'));assert.ok(firstDraft);firstDraft.props.onClick();render();assert.equal(groups('frame').length,0); // draft switch collapses rows, not data
const expand=descendants(root('frame'),'ifc-category-expand')[0];expand.props.onClick();render();assert.equal(groups('frame').length,1);assert.equal(groups('frame')[0].props['data-ifc-cat'],firstKey);
// Test actual MES persistence function with duplicate instances and group mapping.
let assignments=new Map();assignments=rules.append(assignments,[11],'frame');assignments=rules.append(assignments,[11,22],'frame');const group=rules.createGroup([],categories[0],'draft');assignments=rules.append(assignments,[11,22],group.id);
const result=context.persist('TEST',model,assignments,datasets,'P1',undefined,rules.exportCategories(categories,[group]),'MIC测试');
const parts=result.parts.data.rows, components=result.components.data.rows;
assert.equal(parts.length,5);assert.equal(new Set(parts.map(row=>row[0])).size,5);assert.equal(parts.filter(row=>row[2]==='梁 A').length,3);assert.equal(parts.filter(row=>row[2]==='柱 B').length,2);assert.ok(parts.filter(row=>row[2]==='梁 A').every(row=>row[3]==='Q355'&&row[4]==='1200'&&row[8]==='a'));assert.ok(components.some(row=>row[2]==='框架 01'&&row[4]==='2'));
console.log('PASS: actual importer handlers/JSX, 0/1/2 selection gates, single, split, merge, repeat, sequential naming, reset, target/draft isolation, actual MES export IDs and source attributes.');

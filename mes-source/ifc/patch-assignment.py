"""Apply guarded, narrow IFC patches to v402. Source rules are maintained in assignment-rules.mjs.
Default output is a staging file; never modifies the baseline or online version.
"""
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
source = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / '主程序/中建三局主文件.html'
output = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / 'assets/临时测试/ifc-v403-test.html'
s = source.read_text()
if 'IFC_ASSIGNMENT_RULES_V403' in s:
    raise SystemExit('Already patched; abort instead of stacking duplicate changes.')

def replace(old, new):
    global s
    count = s.count(old)
    if count != 1:
        raise ValueError(f'Expected exactly 1 match, got {count}: {old[:160]}')
    s = s.replace(old, new, 1)

def section(start, end, new):
    global s
    a = s.index(start)
    b = s.index(end, a)
    replace(s[a:b], new)

rules = (HERE / 'assignment-rules.mjs').read_text().replace('export { ifcAssignmentRules };', '')
replace('function ifcAssignmentCategories(A){return Array.isArray(A)?A:A?[A]:[]}', '// IFC_ASSIGNMENT_RULES_V403 — source: mes-source/ifc/assignment-rules.mjs\n' + rules + '\nfunction ifcAssignmentCategories(A){return ifcAssignmentRules.categories(A)}')
# Keep each MIC draft's generated merged groups in its own state.
replace('currentDraft={key:activeModuleKey,name:nA,productId:X,assignments:$}', 'currentDraft={key:activeModuleKey,name:nA,productId:X,assignments:$,customCategories}')
replace('otherAssignments=new Set(visibleDrafts.filter(ne=>ne.key!==activeModuleKey).flatMap(ne=>[...ne.assignments.keys()])),eligibleSelection=[...V].filter(ne=>!otherAssignments.has(ne))', 'eligibleSelection=[...V]')
replace('visibleDrafts.forEach(ne=>ne.assignments.forEach((KA,ee)=>previewAssignments.set(ee,ifcAssignmentCategories(KA)[0])))', 'visibleDrafts.filter(ne=>ne.key!==activeModuleKey).forEach(ne=>ne.assignments.forEach((KA,ee)=>previewAssignments.set(ee,ifcAssignmentCategories(KA)[0])));$.forEach((KA,ee)=>previewAssignments.set(ee,ifcAssignmentCategories(KA)[0]))')
section('selectedCategoryId=ZA.some(', 'commitDraft=', '''selectedCategoryId=ifcAssignmentRules.root(ZA,activeCategoryKey)?.id??ZA.find(ne=>!ne.parentId)?.id,
selectedCategory=ZA.find(ne=>ne.id===selectedCategoryId),addableSelection=selectedCategory?eligibleSelection:[],
canAdd=mode=>ifcAssignmentRules.enabled(selectedCategory,addableSelection.length,mode),
canReset=$.size>0||customCategories.length>0||V.size>0,
''')
replace('productId:X,assignments:new Map($)}', 'productId:X,assignments:new Map($),customCategories:[...customCategories]}')
replace('_(new Map(ne.assignments)),setActiveCategoryKey', '_(new Map(ne.assignments)),setCustomCategories([...(ne.customCategories??[])]),setActiveCategoryKey')
# One action pipeline. No timers or DOM listeners for classification.
section('se=ne=>{if(!ne)return;if(!eligibleSelection.length)', '_A=E.useCallback', '''applyClassification=mode=>{
  if(!canAdd(mode))return;
  const parent=selectedCategory, ids=addableSelection;
  let target=parent;
  if(mode==="merge"){
    target=ifcAssignmentRules.createGroup(customCategories,parent,activeModuleKey);
    setCustomCategories(groups=>[...groups,target]);
  }
  _(previous=>ifcAssignmentRules.append(previous,ids,target.id));
  setActiveCategoryKey(parent.id);
  setExpandedCategoryIds(previous=>new Set([...previous,parent.id,...(mode==="merge"?[target.id]:[])]));
  pA("");
  window.__dajieToast?.(mode==="merge"?`已合并 ${ids.length} 个构件为「${target.label}」` : mode==="split"?`已拆分添加 ${ids.length} 个构件至「${parent.label}」`:`已添加构件至「${parent.label}」`,"success");
},resetClassification=()=>{
  _(new Map);setCustomCategories([]);z(new Set);setExpandedCategoryIds(new Set);
  setActiveCategoryKey(ZA.find(ne=>!ne.parentId)?.id);pA("");
  window.__dajieToast?.("当前模型的构件归类已全部清空","success");
},''')
replace('RA.has(ne)&&!otherAssignments.has(ne)&&z(', 'RA.has(ne)&&z(')
# Exact direct children, explicit merge group count, no implicit grouping or double-render.
section('categoryItems=ne=>{const R2=[];', 'startClassifyResize=', '''categoryItems=ne=>ifcAssignmentRules.items($,ne.id,R?.elements),
categoryCount=ne=>categoryItems(ne).length+ZA.filter(child=>child.parentId===ne.id).length,
''')
replace('onClick:()=>setActiveCategoryKey(ne.id),children:[iA.jsxDEV("i",{})','onClick:()=>setActiveCategoryKey(ifcAssignmentRules.root(ZA,ne.id)?.id),children:[iA.jsxDEV("i",{})')
replace('const KA=categoryItems(ne).filter(JA=>JA.categoryId===ne.id||!JA.categoryId.startsWith("whole-")),ee=expandedCategoryIds.has(ne.id),inlineObject=ne.id.startsWith("whole-")&&KA.length===1?KA[0]:null;', 'const KA=categoryItems(ne),ee=expandedCategoryIds.has(ne.id),inlineObject=null;')
replace('className:"ifc-category-objects",children:KA.map', 'className:`ifc-category-objects${ne.parentId?" ifc-category-level-3":" ifc-category-level-2"}`,children:KA.map')
replace('` · 当前模块已归类 ${$.size} · 共 ${visibleDrafts.length} 个模块`','` · 当前模块已归类 ${ifcAssignmentRules.count($)} · 共 ${visibleDrafts.length} 个模块`')
replace('onChange:ne=>{CA(ne),_(new Map),setActiveCategoryKey', 'onChange:ne=>{CA(ne),_(new Map),setCustomCategories([]),setActiveCategoryKey')
section('iA.jsxDEV(wi,{type:"primary",disabled:!selectedCategoryId||!addableSelection.length', 'children:"重置"})', '''iA.jsxDEV(wi,{type:"primary",disabled:!canAdd("single"),onClick:()=>applyClassification("single"),block:!0,children:"添加"}),
iA.jsxDEV(wi,{disabled:!canAdd("split"),onClick:()=>applyClassification("split"),block:!0,children:"拆分添加"}),
iA.jsxDEV(wi,{disabled:!canAdd("merge"),onClick:()=>applyClassification("merge"),block:!0,children:"合并添加"}),
iA.jsxDEV(wi,{onClick:resetClassification,disabled:!canReset,block:!0,''')
# Confirm import: each draft uses its own groups and duplicate assignments are not lost.
replace('const ue=[...productModelCategories(KA,et.productId),...customCategories.map(et=>({...et,parentId:""}))]', 'const ue=ifcAssignmentRules.exportCategories(productModelCategories(KA,et.productId),et.customCategories??[])')
replace('JA+=et.assignments.size', 'JA+=ifcAssignmentRules.count(et.assignments)')
replace('te?void 0:X,YA,ZA,nA)', 'te?void 0:X,YA,te?ZA:ifcAssignmentRules.exportCategories(productModelCategories(i,X),customCategories),nA)')
replace('`${YA.id??ne.moduleId} 已写入 ${ie.size} 个零件。`', '`${YA.id??ne.moduleId} 已写入 ${ifcAssignmentRules.count(ie)} 个零件。`')
replace('ids:[...t].filter(([,cA])=>ifcAssignmentCategories(cA).some(aA=>aA===IA.id||g.find(GA=>GA.id===aA)?.parentId===IA.id)).map(([cA])=>cA)', 'ids:ifcAssignmentRules.idsForCategory(t,IA,g)')
# Stable unique rows for repeated instances, preserve original IFC name and properties.
replace('}),_=x.flatMap(({category:IA,ids:cA})', '}),reservedPartIds=new Set(w.data.rows.map(row=>row[w.data.columns.indexOf("零件编号")])),_=x.flatMap(({category:IA,ids:cA})')
replace('零件编号:`${SA}-IFC-${aA}`,所属构件:SA??"",零件名称:pA?.parentId?`蒙皮 · ${GA.name}`:GA.name', '零件编号:ifcAssignmentRules.uniquePartId(`${SA}-IFC-${aA}`,reservedPartIds),所属构件:SA??"",零件名称:pA?.parentId&&!pA.id.startsWith("whole-")?`蒙皮 · ${GA.name}`:GA.name')
# Avoid changing existing component/part re-import association de-duplication for the hidden classification panel.
replace('ifcAssignmentRules.uniquePartId(`${SA}-IFC-${aA}`,reservedPartIds)', 'r?.kind==="component"||r?.kind==="part"?`${SA}-IFC-${aA}`:ifcAssignmentRules.uniquePartId(`${SA}-IFC-${aA}`,reservedPartIds)')
# Narrow visual correction only for the two new explicit levels, aligned to the existing 22px tree indent.
style='''\n<style id="dajie-ifc-assignment-v403">
body:not(#__dj_l2b__) .ifc-product-tree .ifc-category-objects.ifc-category-level-2,
body:not(#__dj_l2b__) .ifc-product-tree .ifc-category-objects.ifc-category-level-3 { margin-left:22px !important; padding-left:0 !important; }
body:not(#__dj_l2b__) .ifc-product-tree .ifc-category-objects.ifc-category-level-2 .ifc-category-object { padding-left:66px !important; }
body:not(#__dj_l2b__) .ifc-product-tree .ifc-category-objects.ifc-category-level-3 .ifc-category-object { padding-left:44px !important; }
</style>\n'''
# Put the narrowly scoped style after prior tree overrides.
end=s.rfind('</body></html>')
if end<0: raise ValueError('Missing end of document')
s=s[:end]+style+s[end:]
output.write_text(s)
print(f'Generated {output} ({output.stat().st_size} bytes)')

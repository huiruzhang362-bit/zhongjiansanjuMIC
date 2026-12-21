
/* 删除前置校验（精简版）：只判断「下一流程是否已引用」
   链路：生产建模 → 工序管理 → 工艺路线 → 产品建模 → 项目管理 → 工单列表
   生产建模 → 工序管理；工序 → 工艺路线；工艺路线 → 产品建模；产品 → 项目管理（经模块归属到现存项目）；模块/项目 → 工单；工单 → 直接删（自带级联） */
(function(){
  function list(ctx){return Array.isArray(ctx)?ctx:((ctx&&ctx.datasets)||[])}
  function ds(ctx,id){return list(ctx).find(function(d){return d.id===id})}
  function rows(ctx,id){const d=ds(ctx,id);return (d&&d.data&&d.data.rows)||[]}
  function cell(d,row,name){if(!d)return "";const i=(d.data.columns||[]).indexOf(name);return i>=0?String(row[i]==null?"":row[i]):""}
  function uniq(a){return Array.from(new Set(a.filter(Boolean)))}
  function fmt(a){const s=uniq(a);return s.slice(0,3).join("、")+(s.length>3?(" 等 "+s.length+" 项"):"")}
  function toks(v){return String(v||"").split(/[|、，,;；]/).map(function(x){return x.trim()}).filter(Boolean)}
  function refsOf(ctx,dsId,key){return uniq(rows(ctx,dsId).map(function(r){return key(ds(ctx,dsId),r)}))}

  /* A process configuration belongs to its existing product. Old orphan rows
     must never lock an operation, even when an older project did not cascade deletion. */
  function operationProducts(ctx, operationCode) {
    const code = String(operationCode || "").trim();
    const products = ds(ctx, "mes-products");
    const processes = ds(ctx, "mes-product-processes");
    if (!code || !products || !processes) return [];
    const existing = new Map(rows(ctx, "mes-products").map(row => [
      cell(products, row, "产品编号"),
      cell(products, row, "产品名称")
    ]));
    const ids = uniq(rows(ctx, "mes-product-processes").filter(row =>
      cell(processes, row, "工序编码") === code
    ).map(row => cell(processes, row, "产品编号")).filter(id => existing.has(id)));
    return ids.map(id => existing.get(id) || id);
  }

  /* Use visible business identifiers in confirmation dialogs; a visual row
     index changes under sorting/filtering and cannot identify the record. */
  const identityFields = {
    "mes-projects": ["项目号", "项目名称"],
    "mes-operations": ["工序编码", "工序名称"],
    "mes-routes": ["路线编号", "路线名称"],
    "mes-products": ["产品编号", "产品名称"],
    "mes-work-orders": ["工单编号"],
    "mes-secondary-work-orders": ["二级工单编号"],
    "mes-nesting-tasks": ["任务名称", "任务编号"],
    "mes-production-resources": ["编码", "设备名称"],
    "mes-devices": ["设备编码", "设备名称"],
    "mes-mic-modules": ["模块编号", "模块名称"],
    "mes-components": ["构件编号", "构件名称"],
    "mes-bom-parts": ["零件编号", "零件名称"],
    "cscec-widget-116": ["班次名称"],
    "cscec-widget-105": ["工号", "姓名"],
    "cscec-widget-112": ["角色编码", "角色名称"]
  };
  function recordLabel(values, dataset, containerId) {
    const row = values || {};
    const known = identityFields[dataset?.id] || identityFields[containerId];
    const read = field => String(row[field] ?? "").trim();
    if (known) {
      const labels = uniq(known.map(read).filter(value => value !== "—"));
      if (labels.length) return labels.join(" · ");
    }
    const key = read(dataset?.keyField);
    const nameField = Object.keys(row).find(field =>
      /^(名称|姓名|.+名称)$/.test(field) && read(field) && read(field) !== "—"
    );
    const preferred = uniq([key !== "—" ? key : "", nameField ? read(nameField) : ""]);
    if (preferred.length) return preferred.join(" · ");
    const firstField = Object.keys(row).find(field =>
      !/操作|状态|启用|备注/.test(field) && read(field) && read(field) !== "—"
    );
    return firstField ? read(firstField) : "未命名记录";
  }
  function recordList(labels) {
    const names = uniq(labels.map(value => String(value || "").trim()));
    return names.slice(0, 6).join("、") + (names.length > 6 ? " 等 " + names.length + " 项" : "");
  }

  window.__dajieOperationProducts = operationProducts;
  window.__dajieRecordLabel = recordLabel;
  window.__dajieRecordList = recordList;

  function check(ctx,dsId,val){
    if(dsId==="mes-operations"){                       /* 下一环节：工艺路线（路线表 + 路线工序步骤） */
      const code=val("工序编码");let name=val("工序名称");
      if(code&&!name){const od=ds(ctx,"mes-operations");const orow=od&&rows(ctx,"mes-operations").find(function(r){return cell(od,r,"工序编码")===code});if(orow)name=cell(od,orow,"工序名称")}
      if(!code&&!name)return null;
      const isOp=function(v){const t=toks(v);return (code&&t.indexOf(code)>=0)||(name&&t.indexOf(name)>=0)};
      const byRoute=refsOf(ctx,"mes-routes",function(d,r){
        return (isOp(cell(d,r,"组成工序"))||isOp(cell(d,r,"前置工序"))||isOp(cell(d,r,"后置工序")))?cell(d,r,"路线编号"):""});
      const byStep=refsOf(ctx,"mes-route-operation-steps",function(d,r){
        const nm=cell(d,r,"工序名称"),cd=cell(d,r,"工序编码");
        const self=(name&&nm===name)||(code&&cd===code);
        return (self||isOp(cell(d,r,"前置工序"))||isOp(cell(d,r,"后置工序")))?cell(d,r,"路线编号"):""});
      const hit=uniq(byRoute.concat(byStep));
      return hit.length?("无法删除：该工序已被工艺路线 "+fmt(hit)+" 引用"):null;
    }
    if(dsId==="mes-route-operation-steps"){             /* 工序步骤：随所属路线一起判定 */
      const code=val("路线编号");if(!code)return null;
      const hit=refsOf(ctx,"mes-products",function(d,r){return cell(d,r,"工艺路线")===code?cell(d,r,"产品编号"):""});
      return hit.length?("无法删除：该工艺路线已被产品建模 "+fmt(hit)+" 引用，工序组成不可修改"):null;
    }
    if(dsId==="mes-routes"){                           /* 下一环节：产品建模 */
      const code=val("路线编号");if(!code)return null;
      const hit=refsOf(ctx,"mes-products",function(d,r){return cell(d,r,"工艺路线")===code?cell(d,r,"产品编号"):""});
      return hit.length?("无法删除：该工艺路线已被产品建模 "+fmt(hit)+" 引用"):null;
    }
    if(dsId==="mes-products"){                         /* 下一环节：项目管理（产品经 MIC 模块归属到项目） */
      const code=val("产品编号");if(!code)return null;
      const projectDs=ds(ctx,"mes-projects");
      const moduleDs=ds(ctx,"mes-mic-modules");
      const linkDs=ds(ctx,"mes-module-products");
      const activeProjects={};
      rows(ctx,"mes-projects").forEach(function(r){
        const pcode=cell(projectDs,r,"项目号"),pname=cell(projectDs,r,"项目名称");
        if(pcode)activeProjects[pcode]=pname||pcode;
        if(pname)activeProjects[pname]=pname;
      });
      const moduleProject={};
      rows(ctx,"mes-mic-modules").forEach(function(r){
        const mcode=cell(moduleDs,r,"模块编号");
        if(mcode)moduleProject[mcode]=cell(moduleDs,r,"所属项目");
      });
      const hit=[];
      rows(ctx,"mes-module-products").forEach(function(r){
        if(cell(linkDs,r,"产品编号")!==code)return;
        const mcode=cell(linkDs,r,"模块编号"),proj=moduleProject[mcode];
        if(!proj)return;                              /* 模块已不存在 */
        if(!activeProjects[proj])return;              /* 所属项目已删除，不再拦截 */
        hit.push(activeProjects[proj]);
      });
      const hitProjects=uniq(hit);
      return hitProjects.length?("无法删除：该产品已被项目管理 "+fmt(hitProjects)+" 引用"):null;
    }
    if(dsId==="mes-mic-modules"){                      /* 下一环节：工单管理 */
      const code=val("模块编号"),name=val("模块名称");if(!code)return null;
      const bySource=refsOf(ctx,"mes-order-module-sources",function(d,r){return toks(cell(d,r,"来源模块")).indexOf(code)>=0?cell(d,r,"工单编号"):""});
      const byName=name?refsOf(ctx,"mes-work-orders",function(d,r){return cell(d,r,"产品名称")===name?cell(d,r,"工单编号"):""}):[];
      const hit=uniq(bySource.concat(byName));
      return hit.length?("无法删除：该模块已被工单 "+fmt(hit)+" 引用"):null;
    }
    if(dsId==="mes-projects"){                         /* 下一环节：工单管理 */
      const name=val("项目名称")||val("项目号");if(!name)return null;
      const hit=refsOf(ctx,"mes-work-orders",function(d,r){return (cell(d,r,"项目名称")===name||cell(d,r,"项目号")===name)?cell(d,r,"工单编号"):""});
      return hit.length?("无法删除：该项目已被工单 "+fmt(hit)+" 引用"):null;
    }
    if(dsId==="mes-order-tasks"){                      /* 下一环节：报工 */
      const code=val("任务编号");if(!code)return null;
      const hit=refsOf(ctx,"mes-work-reports",function(d,r){return cell(d,r,"任务编号")===code?cell(d,r,"报工编号"):""});
      return hit.length?("无法删除：该二级工单已有报工记录 "+fmt(hit)):null;
    }
    return null;                                        /* 工单/其他：不拦截，删除时自带级联清理 */
  }

  window.__dajieDeleteRefs=function(ctx,dsId,mt){
    try{
      const V=function(n){try{return String((mt&&mt.values&&mt.values[n])||"")}catch(e){return ""}};
      return check(ctx,dsId,V);
    }catch(e){console.warn("[dajie-delete-refs]",e);return null}
  };

  /* 生产建模（工厂模型）删除前置校验：节点及其全部子级的名称一旦被工序管理
     （mes-operations 的 绑定车间/绑定产线/绑定工位）绑定引用，返回拦截文案，否则返回 null */
  window.__dajieFactoryDeleteRefs=function(ctx,treeNodes,nodeId){
    try{
      const nodes=Array.isArray(treeNodes)?treeNodes:[];
      if(!nodes.some(function(n){return n.id===nodeId}))return null;
      const removedIds=new Set([nodeId]);
      let grew=true;
      for(;grew;){grew=false;nodes.forEach(function(n){if(n.parentId&&removedIds.has(n.parentId)&&!removedIds.has(n.id)){removedIds.add(n.id);grew=true}})}
      const names=nodes.filter(function(n){return removedIds.has(n.id)&&n.name}).map(function(n){return String(n.name)});
      if(!names.length)return null;
      const opDs=ds(ctx,"mes-operations");
      if(!opDs)return null;
      const cols=["绑定车间","绑定产线","绑定工位"];
      const hits=[];
      rows(ctx,"mes-operations").forEach(function(r){
        let bound=[];
        cols.forEach(function(c){bound=bound.concat(toks(cell(opDs,r,c)))});
        if(names.some(function(nm){return bound.indexOf(nm)>=0})){
          const code=cell(opDs,r,"工序编码"),name=cell(opDs,r,"工序名称");
          hits.push(code?(name?(code+" · "+name):code):name);
        }
      });
      if(!hits.length)return null;
      return "无法删除：该节点及其子级已被工序 "+fmt(hits)+" 绑定引用，请先在工序管理中解除绑定后再删除";
    }catch(e){console.warn("[dajie-factory-delete-refs]",e);return null}
  };
})();

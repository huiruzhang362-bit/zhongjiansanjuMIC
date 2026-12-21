
(function(){
  /* ===================================================================
   * 布局补丁 v6（事件驱动，替代 v5 的全局定时器强写）
   * 目标：
   *  1) 工艺路线：隐藏查询区(.dj-route-search) + 标题行清零 + 列表/流程上移
   *  2) 项目详情：标题行清零 + 删返回列表 + 导入模型/搜索/查询重置同排
   * 关键改动：不再用 setInterval 反复写内联 grid-template-rows。
   *   改为 MutationObserver 监听 canvas 的 style 与子节点变化，
   *   React 写完行高后立即覆盖为目标值；离开目标页时清除 !important，
   *   恢复 React 原生行高，彻底消除切页竞态与跨页残留。
   * =================================================================== */
  var STYLE_ID='dj-v6-layout-style';
  var css=[
    '.dj-v6-route-hide{display:none!important}',
    '.dj-v6-title-zero{display:none!important}',
    '.dj-v6-proj-wrap{display:flex;flex-direction:column;width:100%;align-items:stretch!important}',
    '.dj-v6-proj-bar{display:flex;align-items:center;gap:12px;padding:6px 16px 8px;min-height:44px;width:100%;box-sizing:border-box}',
    '.dj-v6-proj-bar .ant-input-affix-wrapper{width:260px!important;flex:0 0 260px!important}',
    '.dj-v6-proj-bar .dajie-filter-actions{flex:0 0 auto!important;gap:8px!important}',
    '.dj-v6-proj-bar .dajie-filter-button{min-width:72px!important}',
    '.dj-v6-back-hide{display:none!important}',
    '.dj-v6-source-hidden{display:none!important}'
  ].join('\n');
  var st=document.getElementById(STYLE_ID);
  if(!st){st=document.createElement('style');st.id=STYLE_ID;document.head.appendChild(st)}
  st.textContent=css;

  /* 工艺路线原生网格（dajie-v2-global-adapter.js）= 56px minmax(0,1fr) auto：
     第1行标题/查询区、第2行工艺路线图(route-operation-steps-table)、第3行工序表(production-routes-table)。
     只把第1行清零，第2行必须保留 1fr 否则流程图被压成 56px 完全不可见；第3行用 auto 让表格自然铺满，
     避免写死 333px 造成底部大片空白、界面看起来变窄。 */
  var ROUTE_ROWS='0px minmax(0,1fr) auto';
  /* 项目详情第2行是 Tab 容器(project-section-tabs-project-model)，projApply 会把工具栏塞进去并
     把容器撑到 100px(52px Tab + 48px 工具栏)。原来这里写 54px，容器溢出 46px 压住第3行的
     project-detail-tree，导致工具栏与"产品构件列表"标题重叠。行高必须与容器实际高度一致。 */
  var PROJ_ROWS='0px 100px repeat(13, minmax(0px, 1fr))';
  var BASE_ROWS=null;   // React 原生行高，初始化时记录，离开目标页时恢复
  var cv=null, obs=null, lastMode='', applying=false;

  function recordBase(c){
    if(BASE_ROWS!==null)return;
    var v=c.style.getPropertyValue('grid-template-rows');
    if(v&&v.trim())BASE_ROWS=v.trim();
  }
  function modeOf(c){
    if(c.querySelector('.dj-route-search'))return 'route';
    if(c.querySelector('.project-section-tabs'))return 'proj';
    return '';
  }
  function setRows(c,val){
    var cur=c.style.getPropertyValue('grid-template-rows').trim();
    var pri=c.style.getPropertyPriority('grid-template-rows');
    if(cur===val&&pri==='important')return false;
    c.style.setProperty('grid-template-rows',val,'important');
    return true;
  }
  function clearRows(c){
    /* 清除工艺路线强制隐藏的标题容器内联样式，防止 React 复用节点时污染其他页 */
    [].slice.call(c.querySelectorAll('.dj-v6-title-zero')).forEach(function(g){
      if(g.style.getPropertyPriority('display')==='important')g.style.removeProperty('display');
    });
    var pri=c.style.getPropertyPriority('grid-template-rows');
    if(pri!=='important')return;
    if(BASE_ROWS!==null)c.style.setProperty('grid-template-rows',BASE_ROWS,'');
    else c.style.removeProperty('grid-template-rows');
  }

  function routeApply(c){
    var sr=c.querySelector('.dj-route-search');
    if(sr)sr.classList.add('dj-v6-route-hide');
    var titleG=[].slice.call(c.querySelectorAll('.grid-container')).filter(function(g){return g.querySelector('.dj-route-search')})[0];
    if(titleG){
      titleG.classList.add('dj-v6-title-zero');
      /* plk 补丁对 [data-container-id=routes-title] 有更高优先级 display:block!important，
         必须用内联 !important 才能覆盖，彻底删除查询区占位（含 sticky 标题容器） */
      if(titleG.style.getPropertyValue('display')!=='none')titleG.style.setProperty('display','none','important');
    }
  }
  function projApply(c){
    [].slice.call(c.querySelectorAll('.canvas-button-group button')).forEach(function(b){
      if((b.textContent||'').trim()==='返回列表')b.classList.add('dj-v6-back-hide');
    });
    var tabG=[].slice.call(c.querySelectorAll('.grid-container')).filter(function(g){return g.querySelector('.project-section-tabs')})[0];
    var dl=c.querySelector('.directory-list');
    if(!tabG||!dl)return;
    var titleG=[].slice.call(c.querySelectorAll('.grid-container')).filter(function(g){return g.querySelector('.canvas-title-content')})[0];
    if(titleG)titleG.classList.add('dj-v6-title-zero');
    var wrap=tabG.querySelector('.dj-v6-proj-wrap');
    if(!wrap){wrap=document.createElement('div');wrap.className='dj-v6-proj-wrap';while(tabG.firstChild)wrap.appendChild(tabG.firstChild);tabG.appendChild(wrap)}
    var bar=wrap.querySelector('.dj-v6-proj-bar');
    if(!bar){bar=document.createElement('div');bar.className='dj-v6-proj-bar';wrap.appendChild(bar)}
    var needImp=![].slice.call(bar.querySelectorAll('button')).some(function(b){return (b.textContent||'').trim()==='导入模型'});
    var needInp=!bar.querySelector('.ant-input-affix-wrapper');
    var needAct=!bar.querySelector('.dajie-filter-actions');
    if(needImp||needInp||needAct){
      if(needImp){var imp=[].slice.call(c.querySelectorAll('.canvas-button-group button')).filter(function(b){return (b.textContent||'').trim()==='导入模型'})[0];if(imp)bar.appendChild(imp)}
      if(needInp){var inp=dl.querySelector('.ant-input-affix-wrapper:not(.dj-v6-source-hidden):not([data-v6moved])');if(inp){inp.setAttribute('data-v6moved','1');bar.appendChild(inp)}}
      if(needAct){var act=dl.querySelector('.dajie-filter-actions:not(.dj-v6-source-hidden):not([data-v6moved])');if(act){act.setAttribute('data-v6moved','1');bar.appendChild(act)}}
    }
    [].slice.call(dl.querySelectorAll('.ant-input-affix-wrapper,.dajie-filter-actions')).forEach(function(e){
      if(e.getAttribute('data-v6moved')!=='1'&&!e.classList.contains('dj-v6-source-hidden'))e.classList.add('dj-v6-source-hidden');
    });
    // The tab and toolbar establish their height in normal document flow.
  }

  function enforce(){
    if(applying)return;
    applying=true;
    try{
      var c=document.querySelector('.content-grid-canvas');
      if(!c){lastMode='';return}
      recordBase(c);
      var mode=modeOf(c);
      if(mode==='route'){routeApply(c);setRows(c,ROUTE_ROWS)}
      else if(mode==='proj'){projApply(c);setRows(c,PROJ_ROWS)}
      else if(mode!==lastMode){clearRows(c)}   // 离开目标页：清除覆盖，恢复 React 原生
      lastMode=mode;
    }catch(e){}
    finally{applying=false}
  }

  function watch(){
    var c=document.querySelector('.content-grid-canvas');
    if(!c)return;
    if(c!==cv){
      cv=c;
      if(obs)obs.disconnect();
      obs=new MutationObserver(enforce);
      obs.observe(c,{attributes:true,attributeFilter:['style'],childList:true,subtree:true});
    }
    enforce();
  }
  watch();
  // A page navigation can replace the canvas node. Observe the replacement,
  // instead of waiting for the old 600ms polling interval to rebuild the toolbar.
  var canvasObserver=new MutationObserver(function(){
    if(document.querySelector('.content-grid-canvas')!==cv)watch();
  });
  canvasObserver.observe(document.body,{childList:true,subtree:true});
  window.__djV6={enforce:enforce};
})();


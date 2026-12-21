
/* Shared list layout. React keeps its own DOM, selection and event handlers.
   One logical column template is shared by the native body and fixed header.
   Only main-page list tables are adapted; modal/drawer/detail controls are untouched. */
(function(){
  'use strict';
  if(window.__djCommonListLayout) return;
  window.__djCommonListLayout=true;
  var selector='.preview-mode .content-grid-canvas .ant-table-wrapper';
  var states=new WeakMap(), observed=new WeakSet(), pending=false, running=false;
  var measure=document.createElement('canvas').getContext('2d');
  if(measure) measure.font='400 14px Arial, "PingFang SC", "Microsoft YaHei", sans-serif';
  function textWidth(t){t=String(t||'').trim();return measure?Math.ceil(measure.measureText(t).width):Math.ceil(t.length*14);}
  function put(el,k,v){if(el&&el.style.getPropertyValue(k)!==v)el.style.setProperty(k,v);}
  function flag(el,k,v){if(el&&el.getAttribute(k)!==v)el.setAttribute(k,v);}
  function owned(w,sel){return Array.from(w.querySelectorAll(sel)).filter(function(el){return el.closest('.ant-table-wrapper')===w;});}
  function own(w,sel){return owned(w,sel)[0]||null;}
  function directTable(el){return el&&Array.from(el.children).find(function(n){return n.tagName==='TABLE';});}
  function cols(t){var c=t&&Array.from(t.children).find(function(n){return n.tagName==='COLGROUP';});return c?Array.from(c.children):[];}
  function numberWidth(v){return /^\d+(?:\.\d+)?px$/.test(v||'')?parseFloat(v):0;}
  function realCells(row){return Array.from(row.cells).filter(function(c){return !c.classList.contains('ant-table-cell-scrollbar');});}
  function operations(cell){
    var buttons=Array.from(cell.querySelectorAll('button,a,[data-pm-act],.dajie-op-entry,.dajie-text-operation')).filter(function(b){
      return b.getClientRects().length&&b.textContent.trim()&&!b.closest('.ant-dropdown-menu');
    });
    // The full natural content width, including actual rendered link sizes and a safety inset.
    var width=buttons.reduce(function(n,b){return n+Math.max(textWidth(b.textContent),b.offsetWidth,b.scrollWidth);},0);
    return Math.max(112,buttons.length?Math.ceil(width+(buttons.length-1)*8+32):textWidth(cell.textContent)+32);
  }
  function layoutWidths(headers,rows,bodyCols,headCols,viewWidth,section){
    var nesting=section==="project-detail-nesting-table", route=section==="production-routes-table";
    var widths=headers.map(function(h,i){
      if(h.classList.contains('ant-table-selection-column'))return 40;
      if(h.classList.contains('ant-table-row-expand-icon-cell'))return 40;
      var name=h.textContent.trim(), op=name.replace(/\s/g,'')==='操作';
      var explicit=numberWidth(bodyCols[i]&&bodyCols[i].style.width);
      var min=Math.max(64,textWidth(name)+20+(h.querySelector('.ant-table-column-sorter')?20:0));
      if(op){
        var widest=rows.reduce(function(n,row){return Math.max(n,operations(row[i]));},112);
        return Math.max(min,widest);
      }
      // Business column declarations are the baseline; only increase for labels/content.
      var preferred=Math.max(min,explicit||96);
      if(nesting&&name==='关联产品'){
        return Math.max(min,96,...rows.map(function(row){
          var tags=Array.from(row[i].querySelectorAll('.nesting-related-product'));
          return 24+Math.max(0,...tags.map(function(tag){return textWidth(tag.textContent)+16;}));
        }));
      }
      if(route&&name==='工序')preferred=Math.max(min,160);
      if(route&&name==='前置工序')preferred=Math.max(min,230);
      rows.slice(0,24).forEach(function(row){
        var c=row[i], t=c.textContent.trim();
        if(c.querySelector('.nsp-steps')){
          var step=c.querySelector('.nsp-steps');
          // Status flow has several stages. Measure natural text rather than the currently clipped cell.
          var steps=Array.from(step.querySelectorAll('.nsp-step'));
          var natural=steps.reduce(function(n,x){return n+Math.max(60,textWidth(x.textContent)+8);},0)+Math.max(0,steps.length-1)*12+24;
          preferred=Math.max(preferred,natural);
        }else if(t){
          var cap=/编号|名称|项目|工位|生产线|更新时间|创建时间|备注|规格|账号|地址/.test(name)?240:160;
          preferred=Math.max(preferred,Math.min(route&&name==="前置工序"?360:cap,textWidth(t)+20));
        }
      });
      return Math.ceil(preferred);
    });
    var total=widths.reduce(function(a,b){return a+b;},0);
    // Stretch only normal data columns; operation / selection widths never drift with viewport.
    var flex=headers.map(function(h,i){return !h.classList.contains('ant-table-selection-column')&&!h.classList.contains('ant-table-row-expand-icon-cell')&&h.textContent.trim().replace(/\s/g,'')!=='操作'?i:-1;}).filter(function(i){return i>=0;});
    if(nesting)flex=flex.filter(function(i){return headers[i].textContent.trim()!=='关联产品';});
    if(route){
      var note=headers.findIndex(function(h){return h.textContent.trim()==='备注';});
      if(note>=0)flex=[note];
    }
    var remaining=Math.max(0,Math.floor(viewWidth)-total);
    if(remaining&&flex.length){
      var share=Math.floor(remaining/flex.length);
      flex.forEach(function(i,j){widths[i]+=share+(j<remaining%flex.length?1:0);});
    }
    return widths;
  }
  function ensureBar(w,table,state){
    if(state.bar&&state.bar.isConnected)return;
    var bar=document.createElement('div');
    bar.className='dj-list-xbar';bar.hidden=true;
    bar.setAttribute('role','scrollbar');bar.setAttribute('aria-label','列表横向滚动');
    bar.setAttribute('aria-orientation','horizontal');bar.tabIndex=0;
    var thumb=document.createElement('div');thumb.className='dj-list-xthumb';bar.appendChild(thumb);
    // Adjacent to native table, before pagination; no changes to any business controls.
    table.insertAdjacentElement('afterend',bar);state.bar=bar;state.thumb=thumb;
    function set(x){if(state.port){state.port.scrollLeft=x;syncScroll(state);}}
    bar.addEventListener('keydown',function(e){
      if(!state.port)return;var x=state.port.scrollLeft, max=state.port.scrollWidth-state.port.clientWidth;
      if(e.key==='ArrowLeft')x-=40;else if(e.key==='ArrowRight')x+=40;
      else if(e.key==='Home')x=0;else if(e.key==='End')x=max;
      else if(e.key==='PageUp')x-=state.port.clientWidth;else if(e.key==='PageDown')x+=state.port.clientWidth;else return;
      e.preventDefault();set(x);
    });
    var drag=null;
    bar.addEventListener('pointerdown',function(e){
      if(e.button!==0||!state.port)return;
      var rect=bar.getBoundingClientRect(), tr=thumb.getBoundingClientRect();
      var max=state.port.scrollWidth-state.port.clientWidth, travel=rect.width-tr.width;
      if(travel<=0||max<=0)return;
      if(e.target!==thumb)set((e.clientX-rect.left-tr.width/2)/travel*max);
      drag={x:e.clientX,scroll:state.port.scrollLeft,ratio:max/travel};
      bar.focus({preventScroll:true});bar.setPointerCapture(e.pointerId);e.preventDefault();
    });
    bar.addEventListener('pointermove',function(e){if(drag)set(drag.scroll+(e.clientX-drag.x)*drag.ratio);});
    function end(){drag=null;}
    bar.addEventListener('pointerup',end);bar.addEventListener('pointercancel',end);bar.addEventListener('lostpointercapture',end);
  }
  function syncScroll(st){
    var p=st.port;if(!p)return;
    if(st.header&&Math.abs(st.header.scrollLeft-p.scrollLeft)>0.5)st.header.scrollLeft=p.scrollLeft;
    var max=Math.max(0,p.scrollWidth-p.clientWidth);
    if(st.bar){
      if(st.bar.hidden!==(max<=1))st.bar.hidden=max<=1;
      if(max>1){
        var width=st.bar.clientWidth, size=Math.min(width,Math.max(24,width*p.clientWidth/p.scrollWidth));
        put(st.thumb,'width',size+'px');put(st.thumb,'transform','translateX('+((width-size)*p.scrollLeft/max)+'px)');
        flag(st.bar,'aria-valuemin','0');flag(st.bar,'aria-valuemax',String(Math.round(max)));flag(st.bar,'aria-valuenow',String(Math.round(p.scrollLeft)));
      }
    }
  }
  var resize=typeof ResizeObserver==='function'?new ResizeObserver(schedule):null;
  function watch(el){if(el&&resize&&!observed.has(el)){observed.add(el);resize.observe(el);}}
  function refresh(w){
    if(w.closest('.ant-modal-wrap,.ant-drawer,.ant-popover')||!w.getClientRects().length||w.clientWidth<40)return;
    var table=own(w,'.ant-table'), header=own(w,'.ant-table-header'), port=own(w,'.ant-table-body')||own(w,'.ant-table-content');
    if(!table||!port)return;
    var bt=directTable(port), ht=header?directTable(header):bt;
    if(!bt||!ht||!ht.tHead||!ht.tHead.rows.length)return;
    var headRow=ht.tHead.rows[ht.tHead.rows.length-1], heads=realCells(headRow);
    if(!heads.length||heads.some(function(c){return c.colSpan!==1||c.rowSpan!==1;}))return;
    var dataRows=bt.tBodies.length?Array.from(bt.tBodies[0].rows).filter(function(r){
      return !r.matches('.ant-table-measure-row,.ant-table-placeholder,.ant-table-expanded-row')&&realCells(r).length===heads.length&&realCells(r).every(function(c){return c.colSpan===1;});
    }):[];
    var rows=dataRows.map(realCells), bodyCols=cols(bt), headCols=cols(ht);
    flag(w,'data-dj-common-list','');w.removeAttribute('data-dj-exempt');
    flag(w,'data-dj-split',header?'1':'0');
    flag(port,'data-dj-list-port','');flag(bt,'data-dj-list-data-table','');flag(ht,'data-dj-list-head-table','');
    if(header)flag(header,'data-dj-list-header','');
    var st=states.get(w);if(!st){st={};states.set(w,st);}
    if(st.port!==port){
      if(st.port&&st.onScroll)st.port.removeEventListener('scroll',st.onScroll);
      st.port=port;st.onScroll=function(){syncScroll(st);};port.addEventListener('scroll',st.onScroll,{passive:true});
    }
    st.header=header;
    ensureBar(w,table,st);
    // Keep normal scroll.y constraints and never let viewport hide last rows.
    var bounds=w.getBoundingClientRect(), scale=bounds.width/w.offsetWidth||1;
    var bottom=window.innerHeight-24*scale, sec=w.closest('.grid-container'), route=sec&&sec.dataset.containerId==='production-routes-table';
    if(route)bottom=sec.getBoundingClientRect().bottom;
    // A grid cell or business surface can end before the viewport. Honor its clipping edge,
    // otherwise the bottom slider exists in the DOM but is hidden below the actual panel.
    for(var a=w.parentElement;a;a=a.parentElement){
      var ac=getComputedStyle(a), ov=ac.overflowY;
      // An auto-height ancestor follows the table; measuring it as a cap would shrink
      // short lists on each observation. Only allocated flex surfaces, explicit heights
      // and the grid canvas establish a distinct vertical viewport.
      var allocated=parseFloat(ac.flexGrow)>0||a.classList.contains('content-grid-canvas')||numberWidth(a.style.height)>0;
      if(allocated&&/^(hidden|clip|auto|scroll)$/.test(ov))bottom=Math.min(bottom,a.getBoundingClientRect().bottom);
      if(a.classList.contains('content-grid-canvas'))break;
    }
    var pRect=port.getBoundingClientRect(), pagination=own(w,'.ant-table-pagination');
    var footer=pagination?pagination.getBoundingClientRect().height/scale+16:0;
    // Legacy pixel caps no longer apply after the shared 44px row height.
    // For the diagram/table composite, fit the list to its allocated panel rather than the viewport.
    var remaining=Math.max(88,Math.floor((bottom-pRect.top)/scale)-footer-10);
    put(w,'--dj-list-max-h',remaining+'px');
    // Body viewport is the one scrollport. Header width excludes exactly its vertical gutter.
    var available=port.clientWidth||table.clientWidth||w.clientWidth;
    // React replaces className on hover. Layout-owned data attributes survive that update.
    // Mark the operation cells before measuring, so legacy button styles cannot inflate their width.
    var opIndex=heads.findIndex(function(c){return c.textContent.trim().replace(/\s/g,'')==='操作';});
    function markOp(c,i){if(i===opIndex)flag(c,'data-dj-list-op','');else if(c.hasAttribute('data-dj-list-op'))c.removeAttribute('data-dj-list-op');}
    heads.forEach(markOp);
    rows.forEach(function(row){row.forEach(markOp);});
    var widths=layoutWidths(heads,rows,bodyCols,headCols,available,sec&&sec.dataset.containerId);
    var total=widths.reduce(function(a,b){return a+b;},0);
    put(w,'--dj-list-data-width',total+'px');
    if(header)put(w,'--dj-list-head-width',available+'px');
    function apply(c,i){if(!c||i>=widths.length)return;flag(c,'data-dj-list-col','');put(c,'--dj-list-col-width',widths[i]+'px');}
    bodyCols.forEach(apply);if(ht!==bt)headCols.slice(0,widths.length).forEach(apply);
    heads.forEach(apply);
    rows.forEach(function(row){row.forEach(apply);});
    if(bt.tBodies.length)Array.from(bt.tBodies[0].rows).filter(function(r){return r.classList.contains('ant-table-measure-row');}).forEach(function(r){realCells(r).forEach(apply);});
    // Hide Ant's separate synthetic gutter; both scrollports now have the same visible width.
    if(header&&headCols.length>widths.length)headCols.slice(widths.length).forEach(function(c){flag(c,'data-dj-list-gutter','');});
    watch(w);watch(port);watch(bt);
    syncScroll(st);
  }
  // The two hand-built list views share the same scroll control and visual tokens.
  // Keep React's original wrappers and table nodes in place.
  var plainSelector='.preview-mode .content-grid-canvas .production-order-data-wrap,.preview-mode .content-grid-canvas .pm-table-scroll';
  function refreshPlain(port){
    if(!port.getClientRects().length||port.clientWidth<40||port.closest('.ant-modal-wrap,.ant-drawer,.ant-popover'))return;
    var t=directTable(port);if(!t||!t.tHead)return;
    var host=port.parentElement;
    flag(host,'data-dj-plain-list-host','');flag(port,'data-dj-plain-list-port','');
    var st=states.get(port);if(!st){st={port:port,header:null};states.set(port,st);port.addEventListener('scroll',function(){syncScroll(st);},{passive:true});}
    // Reuse one accessible horizontal slider, including when the table is rebuilt.
    ensureBar(host,port,st);
    var parentBounds=host.getBoundingClientRect(), rect=port.getBoundingClientRect(), scale=rect.width/port.offsetWidth||1;
    var available=port.classList.contains('production-order-data-wrap')?Math.max(264,Math.floor(window.innerHeight/scale*.62)):Math.max(132,Math.floor((window.innerHeight-rect.top)/scale)-32);
    put(port,'--dj-plain-max-height',available+'px');
    watch(port);watch(t);syncScroll(st);
  }
  function sync(){
    pending=false;if(running)return;running=true;
    try{document.querySelectorAll(selector).forEach(refresh);document.querySelectorAll(plainSelector).forEach(refreshPlain);}finally{running=false;}
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(sync);}}
  function start(){
    new MutationObserver(function(){
      // Project tables must get their final row heights and column widths before the
      // first painted frame. Keep resize and subsequent generic list refreshes scheduled.
      var project=document.querySelector('.preview-mode [data-container-id="cscec-widget-2"] .ant-table-wrapper');
      if(project&&!project.hasAttribute('data-dj-common-list')&&!running)refresh(project);
      schedule();
    }).observe(document.body,{childList:true,subtree:true});
    window.addEventListener('resize',schedule,{passive:true});schedule();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

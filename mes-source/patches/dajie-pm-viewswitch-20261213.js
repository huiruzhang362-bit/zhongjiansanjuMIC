
/* ============================================================================
 * 生产建模页 · 卡片/列表视图切换 + 列表渲染  dajie-pm-viewswitch-20261213
 * 原页面只有卡片视图，此脚本按 demo 补齐【切换按钮 + 列表(表格)视图】。
 * 只读现有 DOM 生成表格，不改原数据/事件/业务；重复渲染安全（幂等）。
 * ========================================================================== */
(function(){
  if(window.__dajiePmViewSwitch) return;
  window.__dajiePmViewSwitch = true;

  var ICONS = {
    grid: '<svg viewBox="0 0 16 16" fill="none"><rect x="2.5" y="2.5" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.3"/><rect x="8.5" y="2.5" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.3"/><rect x="2.5" y="8.5" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.3"/><rect x="8.5" y="8.5" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.3"/></svg>',
    list: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M6 4h7.5M6 8h7.5M6 12h7.5"/><circle cx="3.3" cy="4" r=".7" fill="currentColor" stroke="none"/><circle cx="3.3" cy="8" r=".7" fill="currentColor" stroke="none"/><circle cx="3.3" cy="12" r=".7" fill="currentColor" stroke="none"/></svg>'
  };

  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

  function getTableWrap(){ return document.querySelector('[data-container-id="production-resource-table"] .canvas-table-content.production-resource-cards'); }
  function getHeader(){ var w=getTableWrap(); return w?w.querySelector('.production-parent-model'):null; }
  function getBody(){ var w=getTableWrap(); return w?w.querySelector('.production-resource-cards-body'):null; }

  /* 从现有卡片 DOM 读数据（不改原数据，只读展示） */
  function readCards(){
    var body=getBody(); if(!body) return [];
    var rows=[];
    Array.prototype.forEach.call(body.children,function(card){
      if(!card.classList||!card.classList.contains('production-resource-card')) return;
      var title=card.querySelector('.production-resource-card-title > strong, .production-resource-card-title strong');
      var type=card.querySelector('.production-resource-card-type');
      var dts=card.querySelectorAll('dl dt'), dds=card.querySelectorAll('dl dd');
      var code='—', remark='—';
      for(var i=0;i<dts.length;i++){var t=(dts[i].textContent||'').trim();if(t==='编码')code=(dds[i]&&dds[i].textContent||'').trim()||'—';if(t==='备注')remark=(dds[i]&&dds[i].textContent||'').trim()||'—';}
      var acts=card.querySelectorAll('.production-resource-card-action');
      rows.push({name:(title?title.textContent:'').trim(),type:(type?type.textContent:'').trim(),code:code,remark:remark,actions:acts});
    });
    return rows;
  }

  function buildTable(rows){
    rows=rows||readCards();
    var html='<div class="pm-table-scroll"><table><thead><tr><th>模型名称</th><th>类型</th><th>编码</th><th>备注</th><th>操作</th></tr></thead><tbody>';
    rows.forEach(function(r){
      html+='<tr><td>'+esc(r.name)+'</td><td><span class="production-resource-card-type" style="display:inline-flex;align-items:center;gap:5px;height:22px;padding:0 9px;border-radius:11px;background:#e8f3ff;color:#1677ff;font-size:12px;font-weight:500;line-height:1;white-space:nowrap;">'+esc(r.type)+'</span></td><td>'+esc(r.code)+'</td><td>'+esc(r.remark)+'</td><td class="pm-ops"></td></tr>';
    });
    if(!rows.length){
      var empty=getBody()?.querySelector('.production-resource-cards-empty');
      var message=empty?.querySelector('strong')?.textContent||'暂无数据';
      html+='<tr><td class="pm-search-empty" colspan="5">'+esc(message)+'</td></tr>';
    }
    html+='</tbody></table></div>';
    return html;
  }

  /* 把原卡片的编辑/删除按钮克隆进表格对应行，复用原事件（cloneNode 会丢事件，所以用事件代理转发） */
  function syncOps(){
    var wrap=getTableWrap(); if(!wrap) return;
    var tv=wrap.querySelector('.pm-table-view'); if(!tv) return;
    var trs=tv.querySelectorAll('tbody tr');
    var cards=readCards();
    trs.forEach(function(tr,i){
      var cell=tr.querySelector('.pm-ops'); if(!cell) return;
      var src=cards[i]&&cards[i].actions; if(!src) return;
      cell.innerHTML='';
      Array.prototype.forEach.call(src,function(b){
        var span=document.createElement('span');
        span.textContent=(b.textContent||'').trim();
        span.setAttribute('data-pm-act',(b.textContent||'').trim());
        span.setAttribute('data-pm-row',String(i));
        span.style.cssText='color:#ee6402;font-size:12px;font-weight:500;text-decoration:underline;text-underline-offset:3px;cursor:pointer;margin-left:8px;';
        cell.appendChild(span);
      });
    });
  }

  function refreshTable(wrap,tv,force){
    var rows=readCards();
    var signature=JSON.stringify([rows.map(function(r){return [r.name,r.type,r.code,r.remark];}),getBody()?.querySelector(".production-resource-cards-empty strong")?.textContent||""]);
    if(!force&&tv.__pmSignature===signature)return;
    tv.__pmSignature=signature;
    tv.innerHTML=buildTable(rows);
    syncOps();
  }

  var mode='grid';
  function applyMode(){
    var wrap=getTableWrap(); if(!wrap) return;
    wrap.__pmState=mode;
    var body=getBody(), tv=wrap.querySelector('.pm-table-view');
    if(!tv) return;
    if(mode==='list'){
      if(body) body.classList.add('pm-hidden');
      tv.classList.add('pm-show');
      refreshTable(wrap,tv,true);
    }else{
      if(body) body.classList.remove('pm-hidden');
      tv.classList.remove('pm-show');
    }
    var sw=wrap.querySelector('.pm-view-switch');
    if(sw){
      var bs=sw.querySelectorAll('button');
      bs.forEach(function(b){ b.classList.toggle('active', b.getAttribute('data-pm-mode')===mode); });
    }
  }

  function ensure(){
    var wrap=getTableWrap(); if(!wrap) return;
    var header=getHeader();
    if(!header) return;
    var hasSw=!!header.querySelector('.pm-view-switch');
    var hasTv=!!wrap.querySelector('.pm-table-view');
    if(hasSw&&hasTv&&wrap.__pmState===mode){
      if(mode==='list')refreshTable(wrap,wrap.querySelector('.pm-table-view'),false);
      return;
    }
    // 1) 切换按钮（插在 header 末尾）
    if(!header.querySelector('.pm-view-switch')){
      var sw=document.createElement('div');
      sw.className='pm-view-switch';
      sw.innerHTML='<button type="button" data-pm-mode="grid" class="active" title="卡片视图" aria-label="卡片视图">'+ICONS.grid+'</button><button type="button" data-pm-mode="list" title="列表视图" aria-label="列表视图">'+ICONS.list+'</button>';
      sw.addEventListener('click',function(e){
        var b=e.target.closest('button'); if(!b) return;
        mode=b.getAttribute('data-pm-mode'); applyMode();
      });
      header.appendChild(sw);
    }
    // 2) 列表视图容器（插在 body 后）
    if(!wrap.querySelector('.pm-table-view')){
      var tv=document.createElement('div');
      tv.className='pm-table-view';
      var body=getBody();
      if(body&&body.parentNode) body.parentNode.insertBefore(tv, body.nextSibling);
      else wrap.appendChild(tv);
    }
    // 3) 表格内操作按钮点 -> 转发到原卡片按钮
    var tv=wrap.querySelector('.pm-table-view');
    if(tv&&!tv.__pmBound){
      tv.__pmBound=true;
      tv.addEventListener('click',function(e){
        var s=e.target.closest('[data-pm-act]'); if(!s) return;
        e.preventDefault(); e.stopPropagation();
        var idx=parseInt(s.getAttribute('data-pm-row'),10);
        var cards=readCards(); var src=cards[idx]&&cards[idx].actions;
        if(!src) return;
        var want=s.getAttribute('data-pm-act');
        Array.prototype.forEach.call(src,function(b){ if(((b.textContent||'').trim())===want) b.click(); });
      });
    }
    if(wrap.__pmState!==mode) applyMode();
  }

  /* React 会重渲染卡片区，用观察器保持按钮/容器存在 */
  var busy=false;
  var mo=new MutationObserver(function(){
    if(busy) return;
    busy=true;
    try{ ensure(); }finally{ setTimeout(function(){busy=false;},0); }
  });
  function start(){
    ensure();
    mo.observe(document.body,{childList:true,subtree:true});
    setInterval(ensure, 600);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();

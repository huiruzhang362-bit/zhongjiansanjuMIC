
/* ===== 工单排期初始重绘垫片（v401）=====
 * 现象：新甘特（weekly-work-order-gantt）首次挂载时柱条已入 DOM 且样式可见，
 * 但合成层未绘制，首次滚动/缩放后才出现——初始视口看似空白。
 * 方案：监听柱条首次出现，延迟一帧强制触发一次重排重绘（resize + transform 抖动），
 * 幂等、只执行一次，不改动任何业务数据与滚动状态。 */
(function(){
  'use strict';
  if (window.__DJ_GANTT_REPAINT__) return; window.__DJ_GANTT_REPAINT__ = true;
  function force(){
    var c=document.querySelector('.weekly-schedule-content');
    if(!c) return;
    window.dispatchEvent(new Event('resize'));
    c.style.transform='translateZ(0)';
    requestAnimationFrame(function(){
      c.style.transform='';
      window.dispatchEvent(new Event('resize'));
    });
  }
  var done=false;
  var mo=new MutationObserver(function(){
    if(done) return;
    var g=document.querySelector('.weekly-schedule-bar');
    if(g){ done=true; mo.disconnect(); setTimeout(force,120); }
  });
  function arm(){ if(document.body) mo.observe(document.body,{childList:true,subtree:true}); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',arm); else arm();
  setTimeout(function(){ if(!done){ var b=document.querySelector('.weekly-schedule-bar'); if(b){done=true;mo.disconnect();force();} } },6000);
})();

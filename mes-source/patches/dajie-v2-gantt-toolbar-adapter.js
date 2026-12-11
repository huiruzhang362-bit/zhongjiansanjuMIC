
/* 工单排期：把工具条内的图例与「今天」并入检索行末尾，并在表格滚动区正下方维护底部横向滚动条代理条。
   图例与检索控件不在同一父级，跨父级合并无法用 CSS 实现；滚动条代理同理需 DOM 配合。均幂等，React 重渲染后自行补位。 */
(function () {
  'use strict';
  function merge() {
    var schedule = document.querySelector('.weekly-schedule');
    if (!schedule) return;
    var controls = schedule.querySelector(':scope > .weekly-schedule-controls');
    var toolbar = schedule.querySelector(':scope > .weekly-schedule-toolbar');
    if (!controls || !toolbar) return;
    ['.weekly-schedule-legend', '.weekly-schedule-navigation'].forEach(function (sel) {
      var el = toolbar.querySelector(':scope > ' + sel);
      if (el) controls.appendChild(el);
    });
    ensureHScroll(schedule);
  }
  /* 底部横向滚动条：代理条放表格滚动区正下方（grid-row:3），左缘对齐左固定列右缘（滑块不进入左列下方）；
     双向同步内容区 scrollLeft；占位宽度 = 内容可滚距离 + 代理条自身宽度，保证滚动到两端时滑块与轨道两端对齐。 */
  function ensureHScroll(schedule) {
    var main = schedule.querySelector(':scope > .weekly-schedule-main');
    var content = schedule.querySelector('.weekly-schedule-content');
    if (!main || !content) return;
    var bar = schedule.querySelector(':scope > .dajie-gantt-hscroll');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'dajie-gantt-hscroll';
      bar.appendChild(document.createElement('div'));
      schedule.appendChild(bar);
      bar.addEventListener('scroll', function () {
        if (content.scrollLeft !== bar.scrollLeft) content.scrollLeft = bar.scrollLeft;
      });
    }
    if (bar.__boundContent !== content) {
      bar.__boundContent = content;
      content.addEventListener('scroll', function () {
        if (bar.scrollLeft !== content.scrollLeft) bar.scrollLeft = content.scrollLeft;
      });
    }
    var head = schedule.querySelector('.weekly-schedule-grid-head > span');
    var overflow = content.scrollWidth > content.clientWidth;
    bar.style.display = overflow ? '' : 'none';
    if (!overflow) return;
    var offset = head ? Math.max(0, head.getBoundingClientRect().right - content.getBoundingClientRect().left) : 0;
    var ml = 24 + Math.round(offset);
    if (parseFloat(bar.style.marginLeft) !== ml) bar.style.marginLeft = ml + 'px';
    var spacer = bar.firstChild;
    var w = (content.scrollWidth - content.clientWidth) + bar.clientWidth;
    if (parseFloat(spacer.style.width) !== w) spacer.style.width = w + 'px';
    if (bar.scrollLeft !== content.scrollLeft) bar.scrollLeft = content.scrollLeft;
  }
  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; merge(); });
  }
  function boot() {
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    merge();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();

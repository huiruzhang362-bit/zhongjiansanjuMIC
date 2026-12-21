/* 工单排期：检索栏中将「今天」和状态图例编组，并同步底部横向滚动条。 */
(function () {
  'use strict';

  var observedContent = null;
  var observer = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;

  function merge() {
    var gantt = document.querySelector('.weekly-schedule');
    if (!gantt) return;
    var controls = gantt.querySelector(':scope > .weekly-schedule-controls');
    var toolbar = gantt.querySelector(':scope > .weekly-schedule-toolbar');
    if (!controls || !toolbar) return;

    var legend = gantt.querySelector('.weekly-schedule-legend');
    var navigation = gantt.querySelector('.weekly-schedule-navigation');
    if (legend && navigation) {
      var group = controls.querySelector(':scope > .weekly-schedule-status-tools');
      if (!group) {
        group = document.createElement('div');
        group.className = 'weekly-schedule-status-tools';
        controls.appendChild(group);
      }
      // Move the original elements, retaining their handlers and accessible labels.
      if (group.firstElementChild !== navigation) group.prepend(navigation);
      if (group.lastElementChild !== legend) group.appendChild(legend);
    }
    ensureHScroll(gantt);
  }

  function ensureHScroll(gantt) {
    var main = gantt.querySelector(':scope > .weekly-schedule-main');
    var content = gantt.querySelector('.weekly-schedule-content');
    if (!main || !content) return;
    var bar = gantt.querySelector(':scope > .dajie-gantt-hscroll');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'dajie-gantt-hscroll';
      var range = document.createElement('input');
      range.type = 'range';
      range.min = '0';
      range.step = '1';
      range.setAttribute('aria-label', '横向滚动排期日期');
      bar.appendChild(range);
      gantt.appendChild(bar);
      range.addEventListener('input', function () {
        var bound = bar.__boundContent;
        if (bound) bound.scrollLeft = Number(range.value);
      });
    }
    if (bar.__boundContent !== content) {
      bar.__boundContent = content;
      content.addEventListener('scroll', function () {
        if (bar.__boundContent === content) updateRange(bar, content);
      });
    }
    if (observer && observedContent !== content) {
      observer.disconnect();
      observer.observe(content);
      observedContent = content;
    }

    var head = gantt.querySelector('.weekly-schedule-grid-head > span');
    var overflow = content.scrollWidth > content.clientWidth;
    bar.style.display = overflow ? '' : 'none';
    if (!overflow) return;
    // The grid's own padding is 16px; offset only by the fixed column width and border.
    var offset = head ? Math.max(0, head.getBoundingClientRect().right - main.getBoundingClientRect().left) : 0;
    var ml = Math.round(offset);
    if (parseFloat(bar.style.marginLeft) !== ml) bar.style.marginLeft = ml + 'px';
    updateRange(bar, content);
  }

  function updateRange(bar, content) {
    var range = bar.firstElementChild;
    var max = Math.max(0, content.scrollWidth - content.clientWidth);
    range.max = String(max);
    range.value = String(Math.round(content.scrollLeft));
    var thumbWidth = Math.max(24, Math.round(bar.clientWidth * bar.clientWidth / Math.max(1, max + bar.clientWidth)));
    range.style.setProperty('--gantt-thumb-width', Math.min(bar.clientWidth, thumbWidth) + 'px');
  }

  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      merge();
    });
  }
  function boot() {
    new MutationObserver(schedule).observe(document.body, {childList:true,subtree:true});
    window.addEventListener('resize', schedule);
    merge();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, {once:true});
  else boot();
})();

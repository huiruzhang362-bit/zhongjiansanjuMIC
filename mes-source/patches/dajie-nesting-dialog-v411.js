/* 独立套料弹窗与 AntD 一致的焦点、键盘关闭和取消入口。 */
(function () {
  let active = null;
  const focusable = 'button:not(:disabled),input:not(:disabled):not([type="hidden"]),select:not(:disabled),[tabindex="0"]';
  function controls(panel) {
    return [...panel.querySelectorAll(focusable)].filter(element => element.getClientRects().length);
  }
  window.__dajieOpenNestingDialog = function (mask, requestClose) {
    const panel = mask.querySelector('[role="dialog"]');
    active = {mask, panel, requestClose, previous: document.activeElement};
    panel.setAttribute('aria-modal', 'true');
    mask.classList.add('open');
    const cancel = panel.querySelector('.nr-foot button');
    if (cancel) cancel.focus();
  };
  window.__dajieCloseNestingDialog = function (mask) {
    mask.classList.remove('open');
    if (!active || active.mask !== mask) return;
    const previous = active.previous;
    active = null;
    if (previous && previous.isConnected) previous.focus();
  };
  window.addEventListener('keydown', function (event) {
    if (!active || document.querySelector('dialog[open]')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      active.requestClose();
    } else if (event.key === 'Tab') {
      const list = controls(active.panel);
      if (!list.length) return;
      const first = list[0], last = list[list.length - 1];
      if (!active.panel.contains(document.activeElement) ||
          (event.shiftKey && document.activeElement === first) ||
          (!event.shiftKey && document.activeElement === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    }
  }, true);

  // 选件工作区保留原始清空、创建按钮，增加与右上角关闭同源的取消入口。
  function addCancel() {
    const modal = document.querySelector('.ant-modal.nesting-task-modal');
    const footer = modal && modal.querySelector('.nesting-workspace-right footer');
    if (!footer || footer.querySelector('.nesting-cancel')) return;
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'ant-btn ant-btn-default nesting-cancel';
    cancel.textContent = '取消';
    cancel.addEventListener('click', function () {
      modal.querySelector('.ant-modal-close')?.click();
    });
    footer.prepend(cancel);
  }
  new MutationObserver(addCancel).observe(document.body, {childList:true, subtree:true});
  addCancel();
})();


/* 2026-12-08 交互走查修复：表单弹窗提交成功后自动关闭，杜绝"创建成功后反复提示"。
   引擎对 type:form 弹窗的 interaction.type=message 只弹 toast 不关窗（如班次管理
   "原型演示：表单已提交"），用户再点确认会重复提示。本补丁监听 toast 出现后关窗，
   只处理"提交类"文案，不影响查询/校验提示。 */
(function () {
  var closing = false;
  function tryClose() {
    if (closing) return;
    var dlg = document.querySelector('.ant-modal-wrap:not([style*="display: none"]) .ant-modal-container');
    if (!dlg) return;
    closing = true;
    setTimeout(function () {
      var btn = [...dlg.querySelectorAll('button')].filter(function (b) {
        if (!b.offsetParent) return false;
        var t = (b.textContent || '').replace(/\s/g, '');
        return t === '取消' || b.className.indexOf('ant-modal-close') >= 0;
      })[0];
      if (btn) btn.click();
      setTimeout(function () { closing = false; }, 1500);
    }, 900);
  }
  var t = 0;
  new MutationObserver(function () {
    if (t) return;
    t = setTimeout(function () {
      t = 0;
      var hit = [...document.querySelectorAll('[class*="message"] [class*="notice"],[class*="toast"]')]
        .some(function (el) { return el.offsetParent && /表单已提交|已创建|已保存|创建成功|提交成功/.test(el.textContent || ''); });
      if (hit) tryClose();
    }, 200);
  }).observe(document.body, { childList: true, subtree: true });
})();

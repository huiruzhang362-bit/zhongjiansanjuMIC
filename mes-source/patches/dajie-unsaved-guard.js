/* dajie-unsaved-guard —— 新建类页面「未保存修改离开」二次确认拦截
 * 需求：在新建相关界面编辑过、且存在未保存修改时，点击返回按钮或侧边栏导航离开前，
 *       拦截默认跳转并弹二次确认「确定取消编辑并不保存离开当前界面吗？」；
 *       确认→放行并跳转；取消→留在当前页保留内容；无未保存修改→保持原行为。
 * 设计：复用 window.__dajieConfirm（ant 风格 / #EE6402 主按钮 / 设计规范）。
 * 作用域：仅新建类页面；其他页面零注入、零监听副作用。
 */
(function () {
  if (window.__dajieUnsavedGuardReady) return;
  window.__dajieUnsavedGuardReady = true;

  var MSG = '确定取消编辑并不保存离开当前界面吗？';

  /* 当前是否处于「新建类页面」。React SPA 会重绘画布，故每次动态查询，不缓存节点。
     覆盖两类：① 内联新建页（新建工单 .is-inline-page）；
              ② 新建弹窗（新建项目/新建模型 .ant-modal-title 以「新建」开头）。 */
  function currentNewPage() {
    // ① 内联新建页
    var inline = document.querySelector('.grouped-selection-form.is-inline-page');
    if (inline) return inline;
    // ② 新建弹窗：可见的 ant-modal，标题以「新建」开头
    var wraps = document.querySelectorAll('.ant-modal-wrap');
    for (var i = 0; i < wraps.length; i++) {
      var wrap = wraps[i];
      // modal-wrap 是 position:fixed，offsetParent 恒为 null；用 display 判断可见性
      if (getComputedStyle(wrap).display === 'none') continue;
      var title = wrap.querySelector('.ant-modal-title');
      if (title && /^(新建工单|新建项目|新建模型|新建工序|新建工艺路线|新建产品|新增用户|新增角色|新增班次|编辑模型|新建套料)/.test((title.textContent || '').replace(/\s+/g, ''))) return wrap;
    }
    return null;
  }

  /* 是否已编辑（dirty）。用 dataset 挂在页面节点上，节点被 React 移除即自动失效。 */
  function markDirty(page) {
    if (page) page.dataset.dajieUnsavedDirty = '1';
  }
  function isDirty(page) {
    if (page && page.querySelector('.nesting-task-modal')) {
      var count = page.querySelector('.selection-summary-total b');
      return !!(count && parseInt(count.textContent, 10) > 0);
    }
    return !!(page && page.dataset && page.dataset.dajieUnsavedDirty === '1');
  }
  function clearDirty(page) {
    if (page && page.dataset) delete page.dataset.dajieUnsavedDirty;
  }

  /* 编辑捕获：input/change/click(checkbox、树节点、select 选项) 均视为编辑。
     用 document 委托，过滤事件源必须落在当前新建页内。 */
  function onEdit(e) {
    var page = currentNewPage();
    if (!page || isDirty(page)) return;
    var t = e.target;
    if (!(t instanceof Element)) return;
    // 保存/确认/取消按钮不算「编辑」
    if (t.closest('button')) return;
    if (!page.contains(t)) return;
    markDirty(page);
  }
  ['input', 'change'].forEach(function (evt) {
    document.addEventListener(evt, onEdit, true);
  });

  /* 保存成功后清除 dirty：确认/创建/保存按钮点击后若出现成功提示，则视为已保存。
     采用轻量轮询：按钮点击后 2.4s 内检测 toast/表单消失。 */
  document.addEventListener(
    'click',
    function (e) {
      var t = e.target;
      if (!(t instanceof Element)) return;
      var btn = t.closest('button');
      if (!btn) return;
      var txt = (btn.textContent || '').replace(/\s+/g, '');
      var page = currentNewPage();
      if (!page || !isDirty(page)) return;
      if (/^(确认|确定|保存|创建|创建工单|提交)$/.test(txt)) {
        window.setTimeout(function () {
          // 表单已关闭/切换，或出现成功提示 → 清除标记
          var now = currentNewPage();
          var okToast = document.querySelector('[class*=ant-message], [class*=dajie-toast]');
          if (now !== page || okToast) clearDirty(page);
        }, 300);
      }
    },
    true
  );

  /* 离开意图识别：侧栏导航（一级/子项按钮）、面包屑链接、返回按钮；
     新建弹窗的取消/关闭×/点遮罩；内联页的「取消」按钮。 */
  function isLeaveTarget(el) {
    if (!el || !(el instanceof Element)) return false;
    if (el.closest('.layout-side-navigation .navigation-page-row > button')) return true;
    if (el.closest('.layout-side-navigation .sidebar-view-list button')) return true;
    if (el.closest('.dajie-breadcrumb-parent')) return true;
    // 弹窗关闭按钮
    if (el.closest('.ant-modal-close')) return true;
    // 点遮罩（modal-wrap 本身）
    if (el.classList && el.classList.contains('ant-modal-wrap')) return true;
    var btn = el.closest('button');
    if (btn) {
      var txt = (btn.textContent || '').replace(/\s+/g, '');
      if (/^(返回|返回列表|取消|取 消)$/.test(txt)) return true;
    }
    return false;
  }

  // Esc 与右上角关闭走同一条保护流程。下拉框和上层对话框优先处理按键。
  window.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape' || event.isComposing || event.defaultPrevented) return;
    var page = currentNewPage();
    var confirm = document.querySelector('dialog.mes-confirm[open]');
    if (confirm) {
      event.preventDefault();
      event.stopImmediatePropagation();
      confirm.close();
      return;
    }
    if (!isDirty(page) || !page.matches('.ant-modal-wrap')) return;
    // Tree nodes also have aria-expanded; only an open select/dropdown owns Esc.
    var nesting = !!page.querySelector('.nesting-task-modal');
    if (!nesting && !page.contains(event.target)) return;
    if (page.querySelector('[role="combobox"][aria-expanded="true"],.ant-select-open,.ant-picker-open') || document.querySelector('dialog[open]')) return;
    var close = page.querySelector('.ant-modal-close');
    if (!close) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    close.click();
  }, true);

  /* 捕获阶段拦截离开点击。dirty 时阻断并弹确认；确认后清标记并重新派发点击放行。 */
  document.addEventListener(
    'click',
    function (e) {
      var t = e.target;
      if (!(t instanceof Element)) return;
      if (t.closest('.mes-confirm,.nesting-cancel') || !isLeaveTarget(t)) return;
      var page = currentNewPage();
      if (!isDirty(page)) return; // 无编辑：原行为
      // 已经在处理放行派发，避免递归
      if (window.__dajieGuardAllowClick === t) return;

      e.preventDefault();
      e.stopImmediatePropagation();

      var target = t.closest('button') || t;
      if (target === page && page.matches('.ant-modal-wrap')) target = page.querySelector('.ant-modal-close') || target;
      if (typeof window.__dajieConfirm === 'function') {
        window.__dajieConfirm({
          title: '离开当前界面',
          content: MSG,
          okText: '确定离开',
          cancelText: '继续编辑',
          okMessage: '',
          onOk: function () {
            clearDirty(page);
            window.__dajieGuardAllowClick = target;
            // 微任务后重新派发，绕过本次拦截（dirty 已清）
            setTimeout(function () {
              try {
                target.click();
              } finally {
                window.__dajieGuardAllowClick = null;
              }
            }, 0);
          },
        });
      } else {
        // 兜底：确认桥不可用时用原生 confirm
        if (window.confirm(MSG)) {
          clearDirty(page);
          window.__dajieGuardAllowClick = target;
          setTimeout(function () {
            try {
              target.click();
            } finally {
              window.__dajieGuardAllowClick = null;
            }
          }, 0);
        }
      }
    },
    true
  );
})();


/* ============================================================================
 * 生产建模页 · 左侧树「一键展开/折叠」  dajie-pm-tree-all-20261213
 * ----------------------------------------------------------------------------
 * 复刻 demo .tree-action-btn 的样式与交互：
 *   - 文案随树状态切换：有节点展开 -> 「一键折叠」；全折叠 -> 「一键展开」
 *   - 图标同步：双上折角 <-> 双下折角
 *   - 点击后逐级触发 antd Tree 原生 switcher，实现一次性展开/收起全部
 * 约束：只读树状态 + 触发原生交互，不改节点数据/层级/事件绑定。
 * ========================================================================== */
(function () {
  if (window.__dajieTreeAllBtn) return;
  window.__dajieTreeAllBtn = true;

  var D_FOLD = 'M4 7l4-4 4 4M4 13l4-4 4 4';   /* 双上折角：当前可折叠 */
  var D_EXPAND = 'M4 5l4 4 4-4M4 11l4 4 4-4'; /* 双下折角：当前可展开 */
  var SEL_OPEN = '.ant-tree-switcher_open, .ant-tree-switcher-open';
  var SEL_CLOSE = '.ant-tree-switcher_close, .ant-tree-switcher-close';
  var SEL_BTN = '.dajie-tree-all-btn';

  function treeRoot() { return document.querySelector('[data-container-id="production-resource-tree"]'); }
  function treeHeader() {
    var t = treeRoot();
    return t ? t.querySelector('.factory-model-title') : null;
  }
  function pick(sel) {
    var t = treeRoot();
    if (!t) return [];
    return Array.prototype.slice.call(t.querySelectorAll(sel));
  }
  function anyOpened() { return pick(SEL_OPEN).length > 0; }

  /* 按钮文案 / 图标 / 无障碍属性，跟随树状态 */
  function syncBtn() {
    var h = treeHeader();
    if (!h) return;
    var btn = h.querySelector(SEL_BTN);
    if (!btn) return;
    var isOpen = anyOpened();
    var label = isOpen ? '一键折叠' : '一键展开';
    var txt = btn.querySelector('.dajie-tree-all-text');
    if (txt && txt.textContent !== label) txt.textContent = label;
    if (btn.title !== label) btn.title = label;
    btn.setAttribute('aria-label', isOpen ? '一键折叠全部节点' : '一键展开全部节点');
    btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    var ico = btn.querySelector('.dajie-tree-all-ico');
    var want = isOpen ? D_FOLD : D_EXPAND;
    if (ico && ico.getAttribute('data-d') !== want) {
      ico.setAttribute('data-d', want);
      ico.innerHTML = '<path d="' + want + '"/>';
    }
  }

  /* 逐级点击原生 switcher：React 每次重渲染后重新取下一个目标，直到清空 */
  var running = false;
  function toggleAll() {
    if (running) return;
    var h = treeHeader();
    var btn = h ? h.querySelector(SEL_BTN) : null;
    var caret = treeRoot() ? treeRoot().querySelector('.ant-tree-switcher') : null;
    if (!caret) return; /* 树还没渲染出来 */

    var collapsing = anyOpened();
    var sel = collapsing ? SEL_OPEN : SEL_CLOSE;
    running = true;
    if (btn) { btn.disabled = true; btn.setAttribute('data-running', '1'); }

    var guard = 0;
    function finish() {
      running = false;
      if (btn) { btn.disabled = false; btn.removeAttribute('data-running'); }
      syncBtn();
    }
    function step() {
      if (++guard > 400) { finish(); return; }
      var t = treeRoot();
      var el = t ? t.querySelector(sel) : null;
      if (!el) { finish(); return; }
      try { el.click(); } catch (e) {}
      window.setTimeout(step, 45);
    }
    step();
  }

  /* 幂等：树头存在就保证按钮存在（React 重渲染会冲掉，这里补回） */
  function ensure() {
    var h = treeHeader();
    if (!h) return;
    if (!h.querySelector(SEL_BTN)) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dajie-tree-all-btn';
      btn.title = '一键折叠';
      btn.setAttribute('aria-label', '一键折叠全部节点');
      btn.innerHTML =
        '<svg class="dajie-tree-all-ico" width="13" height="13" viewBox="0 0 16 16" fill="none" ' +
        'stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" data-d="' + D_FOLD + '">' +
        '<path d="' + D_FOLD + '"/></svg>' +
        '<span class="dajie-tree-all-text">一键折叠</span>';
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        toggleAll();
      });
      /* 阻止点击事件冒泡到树头（树头可能有折叠/拖拽处理） */
      btn.addEventListener('mousedown', function (e) { e.stopPropagation(); });
      btn.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      h.appendChild(btn);
    }
    syncBtn();
  }

  /* 变更调度：合并同一帧内的多次 DOM 变动，避免大树频繁抖动 */
  var pending = false;
  var raf = window.requestAnimationFrame || function (f) { return window.setTimeout(f, 16); };
  function schedule() {
    if (pending) return;
    pending = true;
    raf(function () { pending = false; if (!running) ensure(); });
  }

  function start() {
    ensure();
    /* 1) 树头/树区被 React 重建时补按钮  2) 用户手动点节点后同步文案 */
    var mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
    window.setInterval(function () { if (!running) ensure(); }, 900);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();

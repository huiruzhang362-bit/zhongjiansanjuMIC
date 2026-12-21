(function () {
  if (window.__djWoTip) return;
  window.__djWoTip = 1;
  var tip = null,
    cur = null;
  function hide() {
    if (tip) {
      tip.remove();
      tip = null;
    }
    cur = null;
  }
  function show(cb) {
    var row = cb.closest('.ant-tree-treenode');
    if (!row) return;
    var t = row.querySelector('[data-wo-tip]');
    if (!t) return;
    hide();
    tip = document.createElement('div');
    tip.style.cssText =
      'position:fixed;z-index:9999;pointer-events:none;background:rgba(0,0,0,.85);color:#fff;font-size:12px;line-height:1.5;padding:5px 8px;border-radius:4px;white-space:nowrap;transform:translate(-50%,-100%);';
    tip.textContent = t.getAttribute('data-wo-tip');
    var ar = document.createElement('i');
    ar.style.cssText =
      'position:absolute;left:50%;bottom:-4px;margin-left:-4px;border:4px solid transparent;border-top-color:rgba(0,0,0,.85);border-bottom:none;width:0;height:0;';
    tip.appendChild(ar);
    document.body.appendChild(tip);
    var r = cb.getBoundingClientRect();
    tip.style.left = r.left + r.width / 2 + 'px';
    tip.style.top = r.top - 6 + 'px';
    cur = cb;
  }
  document.addEventListener(
    'mouseover',
    function (e) {
      if (!e.target.closest) return;
      var row = e.target.closest('.ant-tree-treenode');
      if (!row) return;
      if (!row.querySelector('[data-wo-tip]')) {
        if (cur) hide();
        return;
      }
      var hit = e.target.closest('.ant-tree-checkbox,.directory-node-title');
      if (!hit) return;
      var cb = row.querySelector('.ant-tree-checkbox') || hit;
      if (cb !== cur) show(cb);
    },
    true
  );
  document.addEventListener(
    'mouseout',
    function (e) {
      if (!e.target.closest) return;
      var row = e.target.closest('.ant-tree-treenode');
      if (!row) return;
      if (cur && row.contains(cur) && !row.contains(e.relatedTarget)) hide();
    },
    true
  );
  window.addEventListener('scroll', hide, true);
})();


/* 工艺路线页检索（plk 重构后保留的唯一职责：标题行检索框 + 树节点过滤） */
(function () {
  var CSS = [
    '[data-container-id="routes-title"]{overflow:visible!important;}',
    '.dj-route-search{position:absolute;left:104px;top:0;height:56px;display:flex;align-items:center;gap:8px;z-index:30;}',
    '.dj-route-search input{width:240px;height:32px;box-sizing:border-box;padding:0 11px;border:1px solid #D9D9D9;border-radius:4px;background:#FFF;font-size:14px;color:rgba(0,0,0,.85);outline:none;transition:border-color .2s,box-shadow .2s;}',
    '.dj-route-search input::placeholder{color:rgba(0,0,0,.25);}',
    '.dj-route-search input:hover{border-color:#FFB067;}',
    '.dj-route-search input:focus{border-color:#EE6402;box-shadow:0 0 0 2px rgba(238,100,2,.12);}',
    '.dj-route-search .dj-sbtn{height:32px;padding:0 15px;border-radius:4px;font-size:14px;line-height:30px;cursor:pointer;transition:background .2s,border-color .2s,color .2s;}',
    '.dj-route-search .dj-sbtn-primary{background:#EE6402;border:1px solid #EE6402;color:#FFF;}',
    '.dj-route-search .dj-sbtn-primary:hover{background:#E27400;border-color:#E27400;}',
    '.dj-route-search .dj-sbtn-primary:active{background:#D46B08;border-color:#D46B08;}',
    '.dj-route-search .dj-sbtn-default{background:#FFF;border:1px solid #D9D9D9;color:rgba(0,0,0,.85);}',
    '.dj-route-search .dj-sbtn-default:hover{border-color:#EE6402;color:#EE6402;}',
    '.dj-route-search .dj-sbtn-default:active{border-color:#D46B08;color:#D46B08;}'
  ].join('\n');
  var st = document.createElement('style');
  st.id = 'dj-route-polish-style';
  st.textContent = CSS;
  document.head.appendChild(st);
  var SCOPE = '[data-container-id="routes-structure-tree"]';
  var lastQuery = '';
  function $(sel, root) { return (root || document).querySelector(sel); }
  function buildSearch() {
    var title = $('[data-container-id="routes-title"]');
    if (!title) return;
    var box = title.querySelector('.dj-route-search');
    if (!box) {
      box = document.createElement('div');
      box.className = 'dj-route-search';
      box.innerHTML = '<input type="text" placeholder="搜索路线名称/编号" aria-label="搜索路线名称/编号">' +
        '<button type="button" class="dj-sbtn dj-sbtn-primary">查询</button>' +
        '<button type="button" class="dj-sbtn dj-sbtn-default">重置</button>';
      title.appendChild(box);
      var input = box.querySelector('input');
      input.value = lastQuery;
      input.addEventListener('input', function () { lastQuery = input.value; applyFilter(); });
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { lastQuery = input.value; applyFilter(); } });
      box.querySelector('.dj-sbtn-primary').addEventListener('click', function () { lastQuery = input.value; applyFilter(); });
      box.querySelector('.dj-sbtn-default').addEventListener('click', function () { lastQuery = ''; input.value = ''; applyFilter(); input.focus(); });
    } else if (!box.querySelector('input').value && lastQuery) {
      box.querySelector('input').value = lastQuery;
      applyFilter();
    }
  }
  function applyFilter() {
    var root = $(SCOPE);
    if (!root) return;
    var q = (lastQuery || '').trim().toLowerCase();
    var nodes = root.querySelectorAll('.ant-tree-treenode');
    var visible = 0;
    nodes.forEach(function (n) {
      if (n.getAttribute('aria-hidden')) return;
      var hit = !q || (n.textContent || '').toLowerCase().indexOf(q) >= 0;
      if (hit) { n.style.removeProperty('display'); visible++; }
      else { n.style.setProperty('display', 'none', 'important'); }
    });
  }
  function syncAll() { buildSearch(); applyFilter(); }
  function boot() {
    syncAll();
    var mo = new MutationObserver(function () {
      if (mo._t) return;
      mo._t = setTimeout(function () { mo._t = null; syncAll(); }, 120);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    setInterval(function(){if(!document.hidden)syncAll();}, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

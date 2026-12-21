
/* 全局 v4：移除各页卡片标题（含工单排期独立工具栏标题），右侧按钮/筛选整体左移 80px；
   同步解除按钮/筛选各级容器的 overflow 裁切，避免按钮被裁成半个字；标题容器不拦截点击；
   左侧导航所有文字统一 14px/20px，父项 36px、子项 32px。
   仅改视觉层：DOM 与事件保留，页面功能/交互不受影响。 */
(function () {
  var css = [
    '/* 1) 卡片标题：保留 DOM，仅隐藏文字（导航面包屑与 JS 仍可读标题） */',
    '.preview-mode .content-grid-canvas .canvas-title-content h1,',
    '.preview-mode .content-grid-canvas .canvas-title-content p{display:none!important}',
    '/* 1b) 工单排期等页面的独立工具栏标题，不在 canvas-title-content 内 */',
    '.preview-mode .content-grid-canvas .weekly-schedule-toolbar>div>strong{display:none!important}',
    '/* 1c) 标题容器保留占位但不再拦截左移后按钮的点击 */',
    '.preview-mode .content-grid-canvas .canvas-title-content{pointer-events:none!important}',
    '/* 2) 右侧内容左移：标题占位 80px，按钮组与筛选区同步左移，与表格左缘对齐 */',
    '.preview-mode .content-grid-canvas .canvas-button-group,',
    '.preview-mode .content-grid-canvas .canvas-filter-layout{transform:translateX(-80px)!important}',
    '/* 2c) 例外：项目详情子 Tab（管材套料）的筛选区本身没有 80px 标题占位，全局左移会让搜索框越出卡片左缘',
    '     (实测 input x=153 < .layout-main 左缘 x=190) 被裁切。只对这一容器还原位移，其余页面不变。',
    '     另补 9px 左内边距：表格 .nesting-task-list 有 12px 内缩、筛选区自身只有 3px，补齐后与套料任务列表文字/表头左缘对齐 */',
    '.preview-mode .content-grid-canvas [data-container-id="project-detail-nesting-filter"] .canvas-filter-layout{transform:none!important;padding-left:9px!important}',
    '/* 2b) 解除按钮组/筛选区自身及各级容器的 overflow 裁切：按钮为 absolute 时其 offsetParent 就是按钮组，',
    '     父级 grid-container/container-business-content 宽度固定且 overflow:hidden 会把左移后的按钮裁掉 */',
    '.preview-mode .content-grid-canvas .canvas-button-group,',
    '.preview-mode .content-grid-canvas .canvas-filter-layout{overflow:visible!important}',
    '.preview-mode .content-grid-canvas .grid-container:has(.canvas-button-group),',
    '.preview-mode .content-grid-canvas .container-business-content:has(.canvas-button-group),',
    '.preview-mode .content-grid-canvas .grid-container:has(.canvas-filter-layout),',
    '.preview-mode .content-grid-canvas .container-business-content:has(.canvas-filter-layout){overflow:visible!important}',
    '/* 3) 左侧导航：字号/行高统一 14/20，父项 36 子项 32，压缩内外间距 */',
    'body .preview-mode .layout-side-navigation.layout-side-navigation button{font-size:14px!important;line-height:20px!important}',
    'body .preview-mode .layout-side-navigation.layout-side-navigation .navigation-page-row>button:first-of-type,',
    'body .preview-mode .layout-side-navigation.layout-side-navigation .page-view-toggle{height:36px!important;min-height:36px!important}',
    'body .preview-mode .layout-side-navigation.layout-side-navigation .sidebar-view-list{gap:0!important;padding:2px 0 4px!important}',
    'body .preview-mode .layout-side-navigation.layout-side-navigation .sidebar-view-list button{height:32px!important;min-height:32px!important}',
    'body .preview-mode .layout-side-navigation.layout-side-navigation .layout-navigation-list{padding:0px 8px 0px 12px !important}',
    'body .preview-mode .layout-side-navigation.layout-side-navigation .sidebar-view-list::before{top:5px!important;bottom:10px!important}',
    'body .preview-mode .layout-side-navigation.layout-side-navigation .sidebar-view-list button.active-view::before{top:5px!important;bottom:5px!important}'
  ].join('\n');
  function install() {
    var st = document.getElementById('dajie-global-title-nav-fix-css');
    if (!st) { st = document.createElement('style'); st.id = 'dajie-global-title-nav-fix-css'; }
    st.textContent = css;
    document.head.appendChild(st);
  }
  install();
  setTimeout(install, 300);
  setTimeout(install, 1200);
})();

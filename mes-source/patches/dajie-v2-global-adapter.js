/* 全站视觉/交互反馈统一（基准：项目管理 + 工单列表；不改业务逻辑）
   排除：工单列表、项目管理、生产建模(dwo-model-merged 已定制)、生产可视化三页（仅弹窗统一） */
(function () {
  var G =
    '.preview-mode .content-grid-canvas' +
    ':not(:has(.work-order-views))' +
    ':not(:has(> [data-container-id="cscec-widget-2"]))' +
    ':not(.dwo-model-merged)' +
    ':not(:has([data-container-id="production-monitor-scene"]))' +
    ':not(:has([data-container-id="production-statistics-dashboard"]))' +
    ':not(:has([data-container-id="cscec-widget-91"]))';
  /* T：项目详情-模型管理页画布（含模型目录树），不得套用下方 .ant-tree 触发的
     工艺路线 flex 布局规则组（该页由静态 CSS grid + React 内联 grid-area 排版，
     曾被 ROUTE-LAYOUT-FLEX 压成 absolute/56px 导致模型目录塌陷不可见） */
  var T = ':not(:has(> [data-container-id="project-detail-tree"])):not(:has(.grouped-selection-form))';
  var CARD = 'background:#FFF!important; border-radius:12px!important; box-shadow:0 2px 4px rgba(0,0,0,.04)!important;';
  var css = [
    /* ===== 设计 token ===== */
    ':root{--dj-brand:#EE6402; --dj-brand-hover:#FF7A45; --dj-text:rgba(0,0,0,.85); --dj-text-2:rgba(0,0,0,.65); --dj-text-3:rgba(0,0,0,.45); --dj-border:#D9D9D9; --dj-split:#F0F0F0; --dj-head:#FAFAFA; --dj-row-hover:#F8F9FA; --dj-danger:#FF4D4F; --dj-success:#52C41A; --dj-warning:#FAAD14; --dj-info:#1677FF; --dj-radius:12px; --dj-btn-h:32px; --dj-title-h:56px;}',

    /* ===== 页头标题栏（56px 白卡，标题 16/500/24） ===== */
    G +
      ' > .grid-container:has(> .container-business-content > .canvas-title-content h1){' +
      CARD +
      ' padding:16px!important; min-height:56px!important; grid-column:1 / -1!important; position:relative!important;}',
    G +
      ' > .grid-container:has(> .container-business-content > .canvas-title-content h1) .canvas-title-content h1{font-size:16px!important; font-weight:500!important; line-height:24px!important; color:var(--dj-text)!important; margin:0!important;}',
    /* 右侧按钮组绝对定位嵌入标题栏（与工单列表基准同构） */
    G + ':has(> .grid-container > .container-business-content > .canvas-button-group){position:relative!important;}',
    G +
      ' > .grid-container:has(> .container-business-content > .canvas-button-group){position:absolute!important; top:0!important; right:0!important; z-index:2!important; background:transparent!important; box-shadow:none!important; padding:16px!important; min-height:56px!important; display:flex!important; align-items:center!important;}',
    /* 系统管理三页 trigger 已并入标题行（见"页头并入一行"块），不参与推右 */
    G +
      ':not(:has(> [data-container-id="cscec-widget-104-trigger"])):not(:has(> [data-container-id="settings-add-role-button"])):not(:has(> [data-container-id="cscec-widget-115-trigger"])) > .grid-container:has(> .container-business-content > .canvas-button-group) .canvas-button-group{justify-content:flex-end!important;}',

    /* ===== 筛选工具条 ===== */
    G +
      ' > .grid-container:has(> .container-business-content > .canvas-filter-content){' +
      CARD +
      ' padding:12px 16px!important;}',
    G + ' .canvas-filter-layout{gap:8px!important; align-items:center!important;}',
    G + ' .canvas-filter-item{margin:0!important;}',
    G +
      ' .canvas-filter-content .ant-input-affix-wrapper, ' +
      G +
      ' .canvas-filter-content .ant-select-selector, ' +
      G +
      ' .canvas-filter-content .ant-picker{height:32px!important; border-radius:4px!important; border-color:var(--dj-border)!important;}',
    G +
      ' .canvas-filter-content .ant-input-affix-wrapper{flex:0 1 240px!important; min-width:120px!important; max-width:320px!important;}',
    G + ' .canvas-filter-content .ant-select{min-width:160px!important; max-width:240px!important;}',

    /* ===== 内容/表格卡片 ===== */
    G + ' > .grid-container:has(.ant-table){' + CARD + ' padding:16px!important;}',
    G + ' > .grid-container:has(.ant-tabs):not(:has(h1)){' + CARD + ' padding:0 16px!important;}',
    G + ' .canvas-content-title{font-size:14px!important; font-weight:600!important; color:var(--dj-text)!important;}',

    /* ===== 表格规范（表头/行高/hover/分隔线） ===== */
    G +
      ' .ant-table-thead > tr > th{background:var(--dj-head)!important; color:var(--dj-text)!important; font-weight:500!important; font-size:14px!important; line-height:20px!important; padding:12px 8px!important; border-bottom:1px solid rgba(0,0,0,.05)!important;}',
    G +
      ' .ant-table-tbody > tr > td{padding:12px 8px!important; font-size:14px!important; line-height:22px!important; color:var(--dj-text)!important; border-bottom:1px solid var(--dj-split)!important;}',
    G +
      ' .ant-table-tbody > tr:hover > td, ' +
      G +
      ' .ant-table-tbody > tr > td.ant-table-cell-row-hover{background:var(--dj-row-hover)!important;}',
    G + ' .ant-table-tbody > tr:last-child > td{border-bottom:none!important;}',

    /* ===== 操作列文字按钮：橙色链 + 下划线；删除为危险色；统一间距 ===== */
    G +
      ' .ant-table-tbody > tr > td .ant-btn-link, ' +
      G +
      ' .ant-table-tbody > tr > td .ant-btn-text{color:var(--dj-brand)!important; text-decoration:underline!important; text-decoration-color:currentColor!important; padding:0 4px!important; height:24px!important; line-height:22px!important; font-size:14px!important; background:transparent!important; border:none!important; box-shadow:none!important;}',
    G +
      ' .ant-table-tbody > tr > td .ant-btn-link:hover:not(:disabled), ' +
      G +
      ' .ant-table-tbody > tr > td .ant-btn-text:hover:not(:disabled){color:var(--dj-brand-hover)!important; background:transparent!important;}',
    G +
      ' .ant-table-tbody > tr > td .ant-btn-link.ant-btn-dangerous, ' +
      G +
      ' .ant-table-tbody > tr > td .ant-btn-text.ant-btn-dangerous, ' +
      G +
      ' .ant-table-tbody > tr > td .ant-btn-link[danger], ' +
      G +
      ' .ant-table-tbody > tr > td .ant-btn-dangerous{color:var(--dj-danger)!important;}',
    G + ' .ant-table-tbody > tr > td .ant-btn-dangerous:hover:not(:disabled){color:#FF7875!important;}',
    G + ' .ant-table-tbody > tr > td .ant-btn + .ant-btn{margin-left:8px!important;}',
    G + ' .ant-table-tbody > tr > td .ant-btn .ant-btn-icon{display:none!important;}',
    G + ' .ant-table-tbody > tr > td .ant-btn:disabled{color:rgba(0,0,0,.25)!important;}',

    /* ===== 状态标签 / 开关 / 分页 ===== */
    G +
      ' .ant-tag{border-radius:2px!important; font-size:12px!important; line-height:20px!important; padding:0 8px!important;}',
    G +
      ' .ant-pagination .ant-pagination-item, ' +
      G +
      ' .ant-pagination .ant-pagination-prev, ' +
      G +
      ' .ant-pagination .ant-pagination-next{min-width:32px!important; height:32px!important; line-height:30px!important; border-radius:4px!important;}',
    G + ' .ant-pagination .ant-pagination-item-active{border-color:var(--dj-brand)!important;}',
    G + ' .ant-pagination .ant-pagination-item-active a{color:var(--dj-brand)!important;}',

    /* ===== 按钮规范 ===== */
    G +
      ' .ant-btn:not(.ant-btn-link):not(.ant-btn-text){height:32px!important; border-radius:4px!important; font-size:14px!important; padding:0 15px!important;}',
    G +
      ' .ant-btn-primary{background:var(--dj-brand)!important; border-color:var(--dj-brand)!important; box-shadow:none!important;}',
    /* X14: 构件添加分类三按钮置灰态——上面 primary 强制橙色未排除 disabled，这里在导入IFC页
       用同等前缀+更高特指度覆盖为灰底灰字，避免禁用态仍显示橙色（仅作用禁用态）。 */
    G +
      ' .ifc-assignment-action > button.ant-btn:disabled, ' +
      G +
      ' .ifc-assignment-action > button:first-child.ant-btn:disabled{background:#f5f5f5!important; border-color:#d9d9d9!important; color:#bfbfbf!important; box-shadow:none!important;}',
    G +
      ' .ant-btn-primary:hover:not(:disabled){background:var(--dj-brand-hover)!important; border-color:var(--dj-brand-hover)!important;}',
    G + ' .ant-btn:disabled{cursor:not-allowed!important;}',

    /* ===== 工艺路线页：恢复 上表格 / 下左树右图（flex 显式排序） ===== */
    '/* ROUTE-LAYOUT-FLEX */',
    G +
      T +
      ':has(> .grid-container .ant-tree){display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;align-items:flex-start!important;align-content:flex-start!important;column-gap:16px!important;row-gap:16px!important;}',

    G +
      T +
      ':has(> .grid-container .ant-tree) > .grid-container:nth-child(2){position:absolute!important;top:0!important;right:0!important;left:auto!important;bottom:auto!important;width:auto!important;height:56px!important;flex:none!important;order:0!important;z-index:2!important;background:transparent!important;box-shadow:none!important;border:none!important;padding:16px!important;min-height:56px!important;display:flex!important;align-items:center!important;}',

    /* ===== 其余内容区（如工艺路线图/树面板）统一白卡 ===== */
    G +
      ' > .grid-container:not(:has(h1)):not(:has(.ant-table)):not(:has(.canvas-filter-content)):not(:has(.canvas-button-group)):not(:has(.ant-tabs)){' +
      CARD +
      ' padding:16px!important;}',

    /* ===== 整页单卡：标题/tab/筛选/表格为同一模块，卡内分区（不含工艺路线） ===== */
    '/* SINGLE-CARD-PAGE */',
    G + ':not(:has(.ant-tree)){' + CARD + ' padding:0!important;}',
    G +
      ':not(:has(.ant-tree)) > .grid-container{background:transparent!important; box-shadow:none!important; border-radius:0!important;}',
    G +
      ':not(:has(.ant-tree)) > .grid-container:has(> .container-business-content > .canvas-title-content h1){padding:16px!important; min-height:56px!important;}',
    G + ':not(:has(.ant-tree)) > .grid-container:has(.ant-tabs):not(:has(h1)){padding:16px 16px 0!important;}',
    /* 2026-12-07 页签切换防抖：套料页签栏与模型管理页签栏几何对齐（消除 16px 顶部内边距差） */
    G +
      ':not(:has(.ant-tree)) > .grid-container[data-container-id="project-section-tabs-project-nesting-page"]:has(.ant-tabs):not(:has(h1)){padding-top:0!important;}',
    G +
      ':not(:has(.ant-tree)) > .grid-container:has(> .container-business-content > .canvas-filter-content){padding:12px 16px!important;}',

    G +
      ':not(:has(.ant-tree)) > .grid-container:not(:has(h1)):not(:has(.ant-table)):not(:has(.canvas-filter-content)):not(:has(.canvas-button-group)):not(:has(.ant-tabs)){padding:0 16px 16px!important;}',
    '.preview-mode .content-grid-canvas:not(:has(.ant-tree)):has(> [data-container-id="orders-schedule-gantt"]) > [data-container-id="orders-schedule-gantt"]{background:transparent!important; box-shadow:none!important; border-radius:0!important; padding:0 16px 16px!important;}',

    /* ===== 工艺路线：标题+筛选合为一张卡；MIC表/左树/右图各为子模块卡，图区必须有卡 ===== */
    '/* ROUTE-CARD-GROUPS */',
    G + T + ':has(> .grid-container .ant-tree){row-gap:0!important;}',
    G +
      T +
      ':has(> .grid-container .ant-tree) > .grid-container:nth-child(1){flex:0 0 100%!important;order:1!important;border-radius:12px 12px 0 0!important;margin-bottom:0!important;}',
    G +
      T +
      ':has(> .grid-container .ant-tree) > .grid-container:has(.canvas-filter-content){' +
      CARD +
      ' flex:0 0 100%!important;order:2!important;border-radius:0 0 12px 12px!important;margin-bottom:16px!important;}',
    G +
      T +
      ':has(> .grid-container .ant-tree) > .grid-container:has(.ant-table){flex:0 0 100%!important;order:3!important;margin-bottom:16px!important;}',
    G +
      T +
      ':has(> .grid-container .ant-tree) > .grid-container:has(.ant-tree){flex:0 0 300px!important;order:4!important;margin-bottom:16px!important;}',
    G +
      T +
      ':has(> .grid-container .ant-tree) > .grid-container:not(:has(h1)):not(:has(.ant-table)):not(:has(.canvas-filter-content)):not(:has(.canvas-button-group)):not(:has(.ant-tabs)):not(:has(.ant-tree)){' +
      CARD +
      ' flex:1 1 0!important;min-width:0!important;order:5!important;padding:16px!important;overflow:hidden!important;margin-bottom:16px!important;}',

    /* ===== 工艺路线恢复：按稳定容器ID覆盖，禁止通用子卡规则抢顺序/层级 ===== */
    '/* ROUTE-RESTORE-STABLE-IDS */',
    G +
      ' > [data-container-id="route-operation-steps-table"] .route-set-table{min-width:0!important;max-width:100%!important;overflow:hidden!important;}',
    G +
      ' > [data-container-id="route-operation-steps-table"] .route-set-canvas{max-width:100%!important;overflow-x:auto!important;overflow-y:hidden!important;}',

    /* ===== 检索区基准对齐：无页签学项目一行；有页签学工单页签下 ===== */
    '/* FILTER-BASELINE-PROJECT-WORKORDER */',
    G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)):has(> .grid-container > .container-business-content > .canvas-filter-content){display:grid!important;grid-template-columns:auto minmax(0,1fr) auto!important;column-gap:16px!important;row-gap:0!important;align-items:start!important;}',
    G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) > .grid-container:has(> .container-business-content > .canvas-title-content h1){grid-column:1!important;grid-row:1!important;width:auto!important;min-width:0!important;height:56px!important;padding:16px!important;background:transparent!important;box-shadow:none!important;}',
    G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) > .grid-container:has(> .container-business-content > .canvas-filter-content){grid-column:2!important;grid-row:1!important;min-width:0!important;height:56px!important;padding:12px 0!important;background:transparent!important;box-shadow:none!important;display:flex!important;align-items:center!important;}',
    G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) > .grid-container:has(> .container-business-content > .canvas-button-group){grid-column:3!important;grid-row:1!important;position:relative!important;top:auto!important;right:auto!important;width:auto!important;height:56px!important;min-height:56px!important;padding:12px 16px 12px 0!important;background:transparent!important;box-shadow:none!important;}',

    G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)):has(> .grid-container > .container-business-content > .canvas-filter-content){grid-template-columns:max-content minmax(0,1fr) auto!important;}',
    G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) > .grid-container:has(> .container-business-content > .canvas-title-content h1){width:max-content!important;min-width:max-content!important;white-space:nowrap!important;}',

    G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) > .grid-container:has(.ant-table){grid-column:1/-1!important;grid-row:2!important;align-self:start!important;}',
    G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) > .grid-container:has(> .container-business-content > .canvas-title-content h1){min-width:96px!important;}',
    G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) > .grid-container:has(> .container-business-content > .canvas-title-content h1) h1{white-space:nowrap!important;min-width:64px!important;overflow:visible!important;text-overflow:clip!important;}',
    '@media(max-width:700px){' +
      G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)):has(> .grid-container > .container-business-content > .canvas-filter-content){grid-template-columns:minmax(0,1fr) auto!important;}' +
      G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) > .grid-container:has(> .container-business-content > .canvas-title-content h1){grid-column:1!important;grid-row:1!important;}' +
      G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) > .grid-container:has(> .container-business-content > .canvas-button-group){grid-column:2!important;grid-row:1!important;}' +
      G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) > .grid-container:has(> .container-business-content > .canvas-filter-content){grid-column:1/-1!important;grid-row:2!important;padding:12px 16px!important;}' +
      G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) > .grid-container:has(.ant-table){grid-row:3!important;}}',
    G +
      ' .canvas-filter-content,.preview-mode .dwo-model-merged:not(.dwo-proj-merged) .canvas-filter-content{min-width:0!important;}',
    G +
      ' .canvas-filter-layout,.preview-mode .dwo-model-merged:not(.dwo-proj-merged) .canvas-filter-layout{display:flex!important;align-items:center!important;gap:8px!important;min-width:0!important;margin:0!important;}',
    G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) .canvas-filter-layout{width:100%!important;justify-content:flex-end!important;}',
    G +
      ' .canvas-filter-item,.preview-mode .dwo-model-merged:not(.dwo-proj-merged) .canvas-filter-item{margin:0!important;min-width:0!important;}',
    G +
      ' .canvas-filter-content .ant-input-affix-wrapper,.preview-mode .dwo-model-merged:not(.dwo-proj-merged) .canvas-filter-content .ant-input-affix-wrapper{height:32px!important;min-width:120px!important;max-width:320px!important;flex:1 1 240px!important;border:1px solid #D9D9D9!important;border-radius:4px!important;box-shadow:none!important;background:#FFF!important;}',
    G +
      ' .canvas-filter-content .canvas-filter-item>.ant-input,.preview-mode .dwo-model-merged:not(.dwo-proj-merged) .canvas-filter-content .canvas-filter-item>.ant-input{height:32px!important;min-width:120px!important;max-width:320px!important;flex:1 1 240px!important;border:1px solid #D9D9D9!important;border-radius:4px!important;box-shadow:none!important;background:#FFF!important;}',
    G +
      ' .canvas-filter-content .ant-select,.preview-mode .dwo-model-merged:not(.dwo-proj-merged) .canvas-filter-content .ant-select{min-width:120px!important;max-width:240px!important;flex:0 1 160px!important;}',
    G +
      ' .canvas-filter-content .ant-select-selector,.preview-mode .dwo-model-merged:not(.dwo-proj-merged) .canvas-filter-content .ant-select-selector{height:32px!important;border-color:#D9D9D9!important;border-radius:4px!important;box-shadow:none!important;}',
    G +
      ' .canvas-filter-content .ant-picker{height:32px!important;border-color:#D9D9D9!important;border-radius:4px!important;box-shadow:none!important;}',
    G +
      ' .canvas-filter-content .dajie-filter-button,.preview-mode .dwo-model-merged:not(.dwo-proj-merged) .canvas-filter-content .dajie-filter-button,' +
      G +
      ' .canvas-filter-content .dajie-existing-query,.preview-mode .dwo-model-merged:not(.dwo-proj-merged) .canvas-filter-content .dajie-existing-query{height:32px!important;flex:0 0 auto!important;padding:0 24px!important;border-radius:4px!important;font-size:14px!important;line-height:14px!important;}',
    G +
      ' .canvas-filter-content .ant-btn-primary,.preview-mode .dwo-model-merged:not(.dwo-proj-merged) .canvas-filter-content .ant-btn-primary,.preview-mode .dwo-model-merged:not(.dwo-proj-merged) .canvas-title-content .ant-btn-primary{background:#EE6402!important;border-color:#EE6402!important;box-shadow:none!important;}',
    /* ===== 甘特图页：内容区填充，消除底部大片空白 ===== */
    '.preview-mode .content-grid-canvas:has(> [data-container-id="orders-schedule-gantt"]) > [data-container-id="orders-schedule-gantt"]{' +
      CARD +
      ' padding:16px!important; min-height:560px!important;}',
    /* ===== 图一：工艺路线，左路线树 / 右上路线工序 / 右下工序列表图；删除独立检索行 ===== */
    '/* ROUTE-ANNOTATED-LAYOUT-V2 */',
    G +
      ' > [data-container-id="production-routes-table"] .route-set-table,' +
      G +
      ' > [data-container-id="route-operation-steps-table"] .route-set-table{width:100%!important;max-width:100%!important;overflow:visible!important;}',
    G +
      ' > [data-container-id="route-operation-steps-table"] .route-set-canvas{width:100%!important;max-width:100%!important;overflow-x:auto!important;overflow-y:hidden!important;}',
    /* ===== 图二及同类列表：检索不裁切；仅保留16px主标题，表格上移 ===== */
    '/* LIST-CONTROL-VISIBILITY-AND-TITLE-V2 */',
    G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) > .grid-container:has(> .container-business-content > .canvas-filter-content){height:auto!important;min-height:56px!important;overflow:visible!important;}',
    G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) .canvas-filter-layout{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:center!important;justify-content:flex-start!important;width:100%!important;min-width:0!important;gap:8px!important;}',
    G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) .canvas-filter-item{flex:1 1 240px!important;min-width:120px!important;max-width:320px!important;margin:0!important;display:flex!important;align-items:center!important;}',
    G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) .canvas-filter-item>.ant-input,' +
      G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) .canvas-filter-item>.ant-input-affix-wrapper,' +
      G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) .canvas-filter-item>.ant-select,' +
      G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) .canvas-filter-item>.ant-picker{width:100%!important;min-width:0!important;max-width:none!important;flex:1 1 auto!important;}',
    G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) .canvas-filter-layout>button{position:static!important;inset:auto!important;flex:0 0 auto!important;margin:0!important;}',
    G + ':not(:has(.ant-tree)) > .grid-container:has(.ant-table) .canvas-content-title{display:none!important;}',
    G +
      ':not(:has(.ant-tree)) > .grid-container:has(.ant-table){padding:0 16px 16px!important;padding-top:0!important;}',
    '@media(max-width:700px){' +
      G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) > .grid-container:has(> .container-business-content > .canvas-filter-content){overflow:visible!important;}' +
      G +
      ':not(:has(.ant-tree)):not(:has(.ant-tabs)) .canvas-filter-item{min-width:96px!important;}}',
    /* 旧 grid-area 为内联 shorthand，必须逐条覆盖起止线 */
    '/* ROUTE-GRID-LINE-RESET-V2 */',
    G +
      ':not(:has(.ant-tree)) > .grid-container:has(.ant-table) .ant-table-container,' +
      G +
      ':not(:has(.ant-tree)) > .grid-container:has(.ant-table) .ant-table-body{height:auto!important;max-height:none!important;overflow-y:visible!important;}',
    /* 图一最终定位：不使用旧 grid-area，左树贯通，右侧上下两卡 */
    '/* ROUTE-ANNOTATED-ABSOLUTE-FINAL */',
    'body ' +
      G +
      ':has(> [data-container-id="routes-structure-tree"]){display:block!important;position:relative!important;height:calc(100dvh - 122px)!important;min-height:760px!important;overflow:visible!important;}',
    'body ' +
      G +
      ':has(> [data-container-id="routes-structure-tree"]) > .grid-container{position:absolute!important;display:block!important;margin:0!important;min-width:0!important;min-height:0!important;flex:none!important;order:initial!important;grid-area:auto!important;}',
    'body ' +
      G +
      ' > [data-container-id="routes-title"]{left:0!important;right:0!important;top:0!important;bottom:auto!important;width:auto!important;height:56px!important;z-index:1!important;}',
    'body ' +
      G +
      ' > [data-container-id="routes-actions"]{left:auto!important;right:0!important;top:0!important;bottom:auto!important;width:148px!important;height:56px!important;z-index:20!important;}',
    'body ' + G + ' > [data-container-id="routes-filter"]{display:none!important;}',
    'body ' +
      G +
      ' > [data-container-id="routes-structure-tree"]{left:0!important;right:auto!important;top:72px!important;bottom:0!important;width:320px!important;height:auto!important;overflow:auto!important;z-index:2!important;}',
    'body ' +
      G +
      ' > [data-container-id="production-routes-table"]{left:336px!important;right:0!important;top:72px!important;bottom:auto!important;width:auto!important;height:345px!important;overflow:visible!important;z-index:2!important;}',
    'body ' +
      G +
      ' > [data-container-id="route-operation-steps-table"]{left:336px!important;right:0!important;top:433px!important;bottom:0!important;width:auto!important;height:auto!important;min-height:300px!important;overflow:hidden!important;z-index:2!important;}',
    '/* ROUTE-FINAL-SPECIFICITY */',
    'body ' +
      G +
      ':has(> [data-container-id="routes-structure-tree"]) > [data-container-id="routes-title"]{position:absolute!important;display:block!important;margin:0!important;z-index:1!important;}',
    'body ' +
      G +
      ':has(> [data-container-id="routes-structure-tree"]) > [data-container-id="routes-actions"]{position:absolute!important;display:block!important;margin:0!important;z-index:20!important;}',
    'body ' +
      G +
      ':has(> [data-container-id="routes-structure-tree"]) > [data-container-id="routes-filter"]{display:none!important;}',
    'body ' +
      G +
      ':has(> [data-container-id="routes-structure-tree"]) > [data-container-id="routes-structure-tree"],body ' +
      G +
      ':has(> [data-container-id="routes-structure-tree"]) > [data-container-id="production-routes-table"],body ' +
      G +
      ':has(> [data-container-id="routes-structure-tree"]) > [data-container-id="route-operation-steps-table"]{position:absolute!important;display:block!important;margin:0!important;}',
    /* 业务语义：上工序列表 + 下工艺路线图，共享一个外描边卡片 */
    '/* ROUTE-ONE-BORDERED-CARD */',
    'body ' +
      G +
      ':has(> [data-container-id="routes-structure-tree"])::after{content:"";position:absolute!important;left:328px!important;right:0!important;top:72px!important;bottom:0!important;border:0!important;border-radius:12px!important;background:#FFFFFF!important;box-shadow:0 2px 4px rgba(0,0,0,.04)!important;box-shadow:0 2px 4px rgba(0,0,0,.02),0 1px 6px -1px rgba(0,0,0,.02),0 1px 2px rgba(0,0,0,.03)!important;pointer-events:none!important;z-index:0!important;}',
    'body ' +
      G +
      ':has(> [data-container-id="routes-structure-tree"]) > [data-container-id="production-routes-table"]{top:72px!important;bottom:auto!important;background:transparent!important;border:0!important;border-bottom:1px solid #F0F0F0!important;border-radius:0!important;box-shadow:none!important;}',
    'body ' +
      G +
      ':has(> [data-container-id="routes-structure-tree"]) > [data-container-id="route-operation-steps-table"]{top:417px!important;bottom:0!important;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;}',
    /* 数据表测量行保留列宽测量能力，但不得占据表头与首条数据之间的高度 */
    '/* TABLE-MEASURE-ROW-ZERO-GAP */',
    'body ' +
      G +
      ' .ant-table-tbody > tr.ant-table-measure-row{height:0!important;min-height:0!important;max-height:0!important;padding:0!important;border:0!important;line-height:0!important;font-size:0!important;visibility:hidden!important;pointer-events:none!important;}',
    'body ' +
      G +
      ' .ant-table-tbody > tr.ant-table-measure-row > td{height:0!important;min-height:0!important;max-height:0!important;padding:0!important;border:0!important;line-height:0!important;font-size:0!important;}',
    '/* ROUTE-MODULE-CARD-V3 */',
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"]){display:grid!important;grid-template-columns:328px minmax(0,1fr)!important;grid-template-rows:56px minmax(0,1fr) auto!important;column-gap:0!important;row-gap:0!important;align-items:stretch!important;position:relative!important;height:calc(100dvh - 122px)!important;min-height:760px!important;overflow:visible!important;}',
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"])::before{content:"";position:absolute!important;left:0!important;right:0!important;top:0!important;bottom:0!important;background:#FFFFFF!important;border:0!important;border-radius:12px!important;box-shadow:0 2px 4px rgba(0,0,0,.04)!important;box-shadow:0 2px 4px rgba(0,0,0,.02),0 1px 6px -1px rgba(0,0,0,.02),0 1px 2px rgba(0,0,0,.03)!important;pointer-events:none!important;z-index:0!important;}',
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"])::after{content:""!important;position:absolute!important;left:0!important;right:0!important;top:56px!important;bottom:auto!important;height:1px!important;background:#F0F0F0!important;border:0!important;border-radius:0!important;box-shadow:none!important;pointer-events:none!important;z-index:1!important;}',
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"]) > [data-container-id="routes-title"]{grid-column:1/-1!important;grid-row:1!important;position:static!important;inset:auto!important;width:auto!important;height:56px!important;min-height:0!important;margin:0!important;padding:0 24px!important;display:flex!important;align-items:center!important;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;overflow:visible!important;z-index:2!important;}',
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"]) > [data-container-id="routes-title"] .canvas-title-content{padding:0!important;width:100%!important;}',
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"]) > [data-container-id="routes-title"] h1{white-space:nowrap!important;}',
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"]) > [data-container-id="routes-actions"]{position:absolute!important;left:104px!important;right:auto!important;top:0!important;bottom:auto!important;width:auto!important;height:56px!important;min-height:0!important;margin:0!important;padding:0!important;display:flex!important;align-items:center!important;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;overflow:visible!important;z-index:3!important;}',
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"]) > [data-container-id="routes-actions"] .container-business-content{width:auto!important;height:100%!important;display:flex!important;align-items:center!important;justify-content:flex-start!important;flex:none!important;padding:0!important;margin:0!important;}',
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"]) > [data-container-id="routes-actions"] .container-business-content>div{width:auto!important;height:100%!important;display:flex!important;align-items:center!important;justify-content:flex-start!important;flex:none!important;}',
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"]) > [data-container-id="routes-filter"]{display:none!important;}',
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"]) > [data-container-id="routes-structure-tree"]{grid-column:1!important;grid-row:2/4!important;position:static!important;inset:auto!important;width:auto!important;height:auto!important;min-height:0!important;margin:0!important;padding:16px!important;background:transparent!important;border:0!important;border-right:1px solid #F0F0F0!important;border-radius:0!important;box-shadow:none!important;overflow:auto!important;align-self:stretch!important;z-index:1!important;}',
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"]) > [data-container-id="route-operation-steps-table"]{grid-column:2!important;grid-row:2!important;position:relative!important;inset:auto!important;width:auto!important;height:auto!important;min-height:0!important;margin:0!important;padding:16px 24px 12px!important;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;overflow:hidden!important;z-index:1!important;}',
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"]) > [data-container-id="route-operation-steps-table"]::after{content:""!important;position:absolute!important;left:24px!important;right:24px!important;top:auto!important;bottom:0!important;height:1px!important;background:#F0F0F0!important;border:0!important;pointer-events:none!important;z-index:2!important;}',
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"]) > [data-container-id="production-routes-table"]{grid-column:2!important;grid-row:3!important;position:static!important;inset:auto!important;width:auto!important;height:auto!important;min-height:0!important;margin:0!important;padding:12px 24px 16px!important;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;max-height:calc((100dvh - 178px)*0.40)!important;overflow:hidden auto!important;z-index:1!important;}',
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"]) > .grid-container:not([data-container-id="routes-title"]):not([data-container-id="routes-actions"]):not([data-container-id="routes-filter"]):not([data-container-id="routes-structure-tree"]):not([data-container-id="route-operation-steps-table"]):not([data-container-id="production-routes-table"]){display:none!important;margin:0!important;}',
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"]) [data-container-id="route-operation-steps-table"] .route-set-toolbar{position:static!important;}',
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"]) [data-container-id="production-routes-table"] .route-set-toolbar{position:sticky!important;top:0!important;z-index:3!important;background:#FFFFFF!important;}',
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"]) .route-set-toolbar strong{font-size:16px!important;font-weight:500!important;color:rgba(0,0,0,.85)!important;line-height:24px!important;white-space:nowrap!important;}',
    '',
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"]) [data-container-id="production-routes-table"] .ant-table-body{height:auto!important;max-height:none!important;}',
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"]) [data-container-id="production-routes-table"] .ant-table-thead > tr > th{position:sticky!important;top:0!important;z-index:2!important;}',
    /* ㉞ 2026-12-08 班次管理「新建班次」时段字段：小时段选择控件布局（antd Select 组合） */
    '.dajie-hour-range-field{display:flex!important;align-items:center;gap:8px;width:100%;}',
    '.dajie-hour-range-field .ant-select{width:130px!important;flex:0 0 130px;}',
    '.dajie-hour-range-sep{color:rgba(0,0,0,.45);line-height:22px;flex:none;}',
    /* DETAIL-HEADER-FLAT：模型详情/套料页头部与工单列表同构——画布去投影；标题卡扁平直角+规范底部投影（--shadow-card 0 2px 4px rgba(0,0,0,.04) 只向下落）；页签卡扁平直角无投影 */
    'body ' +
      G +
      ':has(> [data-container-id="project-detail-title"]), body ' +
      G +
      ':has(> [data-container-id="project-nesting-title"]){border-radius:12px!important; box-shadow:none!important;}',
    'body ' +
      G +
      ':has(> [data-container-id="project-detail-title"]) > .grid-container:has(> .container-business-content > .canvas-title-content h1), body ' +
      G +
      ':has(> [data-container-id="project-nesting-title"]) > .grid-container:has(> .container-business-content > .canvas-title-content h1){background:transparent!important; box-shadow:0 2px 4px rgba(0,0,0,.04)!important; border-radius:0!important;}',
    'body ' +
      G +
      ':has(> [data-container-id="project-detail-title"]) > .grid-container:has(.ant-tabs):not(:has(h1)), body ' +
      G +
      ':has(> [data-container-id="project-nesting-title"]) > .grid-container:has(.ant-tabs):not(:has(h1)){background:transparent!important; box-shadow:none!important; border-radius:0!important;}',
    /* DETAIL-CARD-FLAT：画布本身已是白卡（白底 + 圆角 12、122..934），目录树容器再铺一层白底 + 投影 + 圆角 12，
       就会在画布底部 24px 空隙里露出第二道圆角边 + 投影——即"卡片套卡片"的堆叠感。此处只去掉这一层装饰，保留 16 内距；
       重复 [data-container-id]×5 凑 (0,15,0) 特异性，反压上方巨型 .grid-container 卡片化规则 */
    'body ' +
      G +
      ':has(> [data-container-id="project-detail-tree"]) > .grid-container[data-container-id="project-detail-tree"][data-container-id="project-detail-tree"][data-container-id="project-detail-tree"][data-container-id="project-detail-tree"][data-container-id="project-detail-tree"]{background:transparent!important; box-shadow:none!important; border-radius:0!important;}',
    /* DETAIL-TABS-BASELINE：页签逐项对齐工单列表分段控件基准——项高46/内距9、项间32、激活 fw500 橙字+2px 橙色底边（静态，随切换瞬时定位）；
       隐藏 ink-bar 滑动动画（页签切换是整画布替换重挂载，ink-bar 重挂载回位造成抖动感） */
    'body ' +
      G +
      ':has(> [data-container-id="project-detail-title"]) .ant-tabs-ink-bar, body ' +
      G +
      ':has(> [data-container-id="project-nesting-title"]) .ant-tabs-ink-bar{display:none!important;}',
    'body ' +
      G +
      ':has(> [data-container-id="project-detail-title"]) .ant-tabs-tab, body ' +
      G +
      ':has(> [data-container-id="project-nesting-title"]) .ant-tabs-tab{height:46px!important; padding:9px 0!important; margin:0 0 0 32px!important; border-bottom:2px solid rgba(0,0,0,0)!important; transition:none!important;}',
    'body ' +
      G +
      ':has(> [data-container-id="project-detail-title"]) .ant-tabs-tab:first-child, body ' +
      G +
      ':has(> [data-container-id="project-nesting-title"]) .ant-tabs-tab:first-child{margin-left:0!important;}',
    'body ' +
      G +
      ':has(> [data-container-id="project-detail-title"]) .ant-tabs-tab .ant-tabs-tab-btn, body ' +
      G +
      ':has(> [data-container-id="project-nesting-title"]) .ant-tabs-tab .ant-tabs-tab-btn{font-size:14px!important; font-weight:400!important; color:rgba(0,0,0,.45)!important; transition:none!important;}',
    'body ' +
      G +
      ':has(> [data-container-id="project-detail-title"]) .ant-tabs-tab:hover .ant-tabs-tab-btn, body ' +
      G +
      ':has(> [data-container-id="project-nesting-title"]) .ant-tabs-tab:hover .ant-tabs-tab-btn{color:var(--dj-brand-hover)!important;}',
    'body ' +
      G +
      ':has(> [data-container-id="project-detail-title"]) .ant-tabs-tab-active, body ' +
      G +
      ':has(> [data-container-id="project-nesting-title"]) .ant-tabs-tab-active{border-bottom-color:#EE6402!important;}',
    'body ' +
      G +
      ':has(> [data-container-id="project-detail-title"]) .ant-tabs-tab-active .ant-tabs-tab-btn, body ' +
      G +
      ':has(> [data-container-id="project-nesting-title"]) .ant-tabs-tab-active .ant-tabs-tab-btn{font-weight:400!important; color:#EE6402!important;}',
    /* LAYOUT-GUTTER-STABLE：主滚动区常驻滚动条槽位，页签切换整画布替换（内容高 933↔761 变化）时滚动条不再消失/出现，消除整页横向抖动 */
    '.preview-mode .layout-main{scrollbar-gutter:stable!important;}',
    /* DETAIL-BTN-TRIAD：标题栏按钮三态对齐工单列表基准——主按钮橙实底；次按钮(返回列表)/默认按钮(保存数据)白底描边无投影 */
    G +
      ' .canvas-button-group .ant-btn-primary[data-dajie-secondary="true"], ' +
      G +
      ' .canvas-button-group .ant-btn-default{background:#FFF!important; border:1px solid #D9D9D9!important; color:rgba(0,0,0,.85)!important; box-shadow:none!important;}',
    G +
      ' .canvas-button-group .ant-btn-primary[data-dajie-secondary="true"]:hover:not(:disabled), ' +
      G +
      ' .canvas-button-group .ant-btn-default:hover:not(:disabled){background:#FFF!important; border-color:var(--dj-brand-hover)!important; color:var(--dj-brand-hover)!important;}',
    '',
  ];
  var st = document.createElement('style');
  st.id = 'dajie-v2-global-style';
  st.textContent = css.join('\n');
  document.head.appendChild(st);

  /* ===== 弹窗统一（全站，含生产可视化） ===== */
  var mc = document.createElement('style');
  mc.id = 'dajie-v2-modal-style';
  mc.textContent = [
    /* 弹窗统一：白卡、清晰标题/内容/操作三段；长内容只在 body 内滚动 */
    '.ant-modal{max-width:calc(100vw - 64px)!important;}',
    '.ant-modal-content{border-radius:12px!important; padding:0!important; box-shadow:0 6px 16px rgba(0,0,0,.08),0 9px 28px rgba(0,0,0,.06)!important; display:flex!important; flex-direction:column!important; max-height:calc(100vh - 64px)!important; overflow:hidden!important;}',
    '.ant-modal-header{margin:0!important; padding:20px 24px 16px!important; border-bottom:1px solid #F0F0F0!important; background:#FFF!important;}',
    '.ant-modal-title{font-size:16px!important; font-weight:600!important; color:rgba(0,0,0,.85)!important; line-height:24px!important;}',
    '.ant-modal-body{flex:1 1 auto!important; min-height:0!important; overflow-y:auto!important; padding:20px 24px!important;}',
    '.ant-modal-footer{flex:0 0 auto!important; margin:0!important; padding:16px 24px!important; border-top:1px solid #F0F0F0!important; background:#FFF!important;}',
    '.ant-modal-footer .ant-btn{height:32px!important; border-radius:4px!important; font-size:14px!important;}',
    '.ant-modal-close{top:18px!important; right:18px!important; width:32px!important; height:32px!important; border-radius:4px!important;}',
    '.ant-modal-confirm .ant-modal-confirm-title{font-size:16px!important; font-weight:600!important;}',
    '.ant-modal-confirm .ant-modal-confirm-content{font-size:14px!important; color:rgba(0,0,0,.65)!important;}',
    '.ant-modal-confirm .ant-modal-body{padding:24px!important;}',
    '.ant-modal-confirm .ant-modal-confirm-btns{margin-top:20px!important;}',
    '.ant-modal-mask{background:rgba(0,0,0,.45)!important;}',
    /* 路线自定义表单：label 与必填星号同行，控件独立下一行，footer 固定分组 */
    '.production-process-form-body>label{display:block!important; margin:0 0 16px!important; color:rgba(0,0,0,.85)!important; font-size:14px!important; font-weight:500!important; line-height:22px!important; white-space:nowrap!important;}',
    '.production-process-form-body>label>span{display:inline!important; margin-left:2px!important;}',
    '.production-process-form-body>label>.ant-input,.production-process-form-body>label>textarea{display:block!important; width:100%!important; margin-top:8px!important; white-space:normal!important;}',
    '.production-process-form-footer{display:flex!important; justify-content:flex-end!important; gap:12px!important; margin-top:0!important; padding:16px 24px!important; border-top:1px solid #F0F0F0!important;}',
    /* 自定义表单操作区吸底：长表单滚动时取消/保存仍完整可见 */
    'body .ant-modal .ant-modal-body:has(.canvas-form-actions){padding-bottom:0!important;}',
    'body .ant-modal .canvas-form-actions{position:sticky!important; bottom:0!important; z-index:5!important; grid-column:1/-1!important; display:flex!important; justify-content:flex-end!important; gap:12px!important; margin:16px -24px 0!important; padding:16px 24px!important; border-top:1px solid #F0F0F0!important; background:#FFF!important;}',
    /* ===== 抽屉 · 大界规范 v2.0（替换旧白底样式）=====
       右侧滑出、贴视口右缘直角无投影；本体 90% 白半透 + blur(6px)；
       顶部 1px #D9D9D9 描边；标题条 36px 深灰左实右透渐变 + 5px 橙条，
       距顶 25px 左 24px 右端出血；黑色遮罩 rgba(0,0,0,.45)，与抽屉同让位页头 64px */
    'body .ant-drawer .ant-drawer-content-wrapper{top:64px!important; bottom:0!important; height:auto!important; box-shadow:none!important;}',
    'body .ant-drawer .ant-drawer-mask{background:rgba(0,0,0,.45)!important;}',
    'body .ant-drawer .ant-drawer-content{background:rgba(255,255,255,.9)!important; -webkit-backdrop-filter:blur(6px)!important; backdrop-filter:blur(6px)!important; border-radius:0!important; box-shadow:none!important; border-top:1px solid #D9D9D9!important;}',
    'body .ant-drawer .ant-drawer-header{box-sizing:border-box!important; height:36px!important; min-height:36px!important; margin:25px 0 0 24px!important; padding:0 16px 0 11px!important; border:0!important; border-left:5px solid #EE6402!important; border-radius:2px!important; background:linear-gradient(90deg, rgba(61,61,61,1) 0%, rgba(61,61,61,.03) 100%)!important; background-size:100% 100%!important; display:flex!important; align-items:center!important;}',
    'body .ant-drawer .ant-drawer-header-title{display:flex!important; align-items:center!important; justify-content:space-between!important; width:100%!important;}',
    'body .ant-drawer .ant-drawer-title{color:#FFF!important; font-size:14px!important; font-weight:500!important; line-height:24px!important; flex:1 1 auto!important; overflow:hidden!important; text-overflow:ellipsis!important; white-space:nowrap!important;}',
    'body .ant-drawer .ant-drawer-extra{flex:none!important;}',
    'body .ant-drawer .ant-drawer-close{flex:none!important; width:24px!important; height:24px!important; margin-right:0!important; border-radius:4px!important; color:rgba(0,0,0,.65)!important; font-size:14px!important; line-height:24px!important; background:transparent!important;}',
    'body .ant-drawer .ant-drawer-close:hover{color:#EE6402!important; background:rgba(238,100,2,.08)!important;}',
    'body .ant-drawer .ant-drawer-body{padding:20px 24px 24px!important; background:transparent!important; overflow-y:auto!important;}',
    /* 抽屉内应用自带的白色实体面板须透明，否则盖住内容层 90% 白 + 模糊 */
    'body .ant-drawer .ant-drawer-section{background:transparent!important; box-shadow:none!important; border-radius:0!important;}',
    '.secondary-order-detail-item{display:grid!important; grid-template-columns:104px minmax(0,1fr)!important; gap:12px!important; align-items:baseline!important;}',
    '.secondary-order-detail-item>span{color:rgba(0,0,0,.45)!important; font-size:13px!important;}',
    '.secondary-order-detail-item>strong{color:rgba(0,0,0,.85)!important; font-size:14px!important; font-weight:400!important; overflow-wrap:anywhere!important;}',
    /* 新建工单树标题禁止被压缩为竖排 */
    'body .preview-mode .work-order-tree-toolbar{flex-wrap:wrap!important; gap:8px!important; align-items:center!important;}',
    'body .preview-mode .work-order-tree-toolbar>span:first-child{flex:0 0 100%!important; width:100%!important; min-width:120px!important; white-space:nowrap!important; word-break:keep-all!important; font-size:14px!important; font-weight:500!important; line-height:22px!important;}',
    'body .preview-mode .tree-directory .directory-model-list-title{display:block!important; flex:0 0 auto!important; align-self:stretch!important; width:100%!important; min-width:120px!important; white-space:nowrap!important; word-break:keep-all!important; writing-mode:horizontal-tb!important; font-size:14px!important; font-weight:500!important; line-height:22px!important;}',
    /* ===== 表单弹窗：以新建项目真实计算样式为唯一基准 ===== */
    'body .ant-modal-container{border-radius:12px!important;box-shadow:0 6px 16px -8px rgba(0,0,0,.16),0 0 1px rgba(0,0,0,.10)!important;display:flex!important;flex-direction:column!important;max-height:calc(100vh - 64px)!important;overflow:hidden!important;}',
    'body .ant-modal-header{box-sizing:border-box!important;flex:0 0 61px!important;height:61px!important;min-height:61px!important;padding:20px 24px 16px!important;border-bottom:1px solid #F0F0F0!important;border-radius:12px 12px 0 0!important;background:#FFF!important;position:relative!important;z-index:3!important;}',
    'body .ant-modal-title{font-size:16px!important;font-weight:500!important;line-height:24px!important;color:rgba(0,0,0,.85)!important;}',
    'body .ant-modal-close{box-sizing:border-box!important;width:24px!important;height:24px!important;top:18px!important;right:18px!important;border-radius:4px!important;color:rgba(0,0,0,.45)!important;}',
    'body .ant-modal-body{flex:1 1 auto!important;min-height:0!important;overflow-y:auto!important;padding:20px 24px!important;}',
    'body .ant-modal-footer{flex:0 0 auto!important;position:relative!important;z-index:3!important;padding:16px 24px!important;border-top:1px solid #F0F0F0!important;background:#FFF!important;}',
    'body .ant-modal .ant-btn:not(.ant-btn-link):not(.ant-btn-text){height:32px!important;padding:0 24px!important;border-radius:2px!important;font-size:14px!important;line-height:21px!important;}',
    'body .ant-modal .ant-btn-default{border-color:#D9D9D9!important;background:#FFF!important;color:rgba(0,0,0,.85)!important;box-shadow:0 2px 0 rgba(0,0,0,.02)!important;}',
    'body .ant-modal .ant-btn-primary:not(.ant-btn-dangerous){background:#EE6402!important;border-color:#EE6402!important;color:#FFF!important;box-shadow:none!important;}',
    'body .ant-modal .ant-btn-primary.ant-btn-dangerous{background:#FF4D4F!important;border-color:#FF4D4F!important;color:#FFF!important;box-shadow:none!important;}',
    'body .ant-modal .ant-btn-link,body .ant-modal .ant-btn-text{height:24px!important;min-height:24px!important;padding:0 4px!important;border:none!important;border-radius:2px!important;background:transparent!important;box-shadow:none!important;color:#EE6402!important;font-size:14px!important;line-height:22px!important;}',
    'body .ant-modal .ant-btn-link.ant-btn-dangerous,body .ant-modal .ant-btn-text.ant-btn-dangerous{color:#FF4D4F!important;background:transparent!important;}',

    'body .ant-modal .ant-input,body .ant-modal .ant-picker{border:1px solid #D9D9D9!important;border-radius:2px!important;box-shadow:none!important;min-height:32px!important;}',
    'body .ant-modal .ant-select-selector{border-color:#D9D9D9!important;border-radius:2px!important;box-shadow:none!important;min-height:32px!important;}',
    'body .ant-modal label:has(>.ant-select),body .ant-modal label:has(>.ant-picker){display:block!important;width:100%!important;white-space:nowrap!important;}',
    'body .ant-modal label>.ant-select{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:center!important;width:100%!important;min-width:0!important;margin-top:8px!important;white-space:nowrap!important;}',
    'body .ant-modal label>.ant-select .ant-select-content{flex:1 1 auto!important;min-width:0!important;align-items:center!important;}',
    'body .ant-modal label>.ant-select .ant-select-suffix{flex:0 0 auto!important;align-self:center!important;display:inline-flex!important;align-items:center!important;height:16px!important;line-height:16px!important;margin-top:0!important;}',
    'body .ant-modal label>.ant-picker{display:block!important;width:100%!important;min-width:0!important;margin-top:8px!important;white-space:normal!important;}',

    'body .ant-modal textarea.ant-input{height:auto!important;min-height:80px!important;}',
    'body .ant-modal .ant-modal-body:has(.canvas-form-actions){padding-bottom:0!important;}',
    'body .ant-modal .canvas-form-actions{position:sticky!important;bottom:0!important;z-index:5!important;grid-column:1/-1!important;display:flex!important;justify-content:flex-end!important;gap:12px!important;margin:16px -24px 0!important;padding:16px 24px!important;border-top:1px solid #F0F0F0!important;background:#FFF!important;}',
    /* 工艺路线自定义表单：与新建项目同宽、双列、24px间距、底部操作常驻 */
    'body .ant-modal:has(.production-process-form-body){width:640px!important;}',
    'body .ant-modal .production-process-form-body{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;column-gap:24px!important;row-gap:24px!important;}',
    'body .ant-modal .production-process-form-body>label{display:block!important;margin:0!important;color:#262626!important;font-size:14px!important;font-weight:400!important;line-height:22px!important;white-space:nowrap!important;}',
    'body .ant-modal .production-process-form-body>label:has(textarea){grid-column:1/-1!important;}',
    'body .ant-modal .production-process-form-body>label>.ant-input{display:block!important;width:100%!important;margin-top:8px!important;white-space:normal!important;}',
    'body .ant-modal .production-process-form-footer{flex:0 0 auto!important;position:sticky!important;bottom:0!important;z-index:5!important;display:flex!important;justify-content:flex-end!important;gap:12px!important;margin:0!important;padding:16px 24px!important;border-top:1px solid #F0F0F0!important;background:#FFF!important;}',
    /* 路线弹窗：像素画布包裹层还原为普通流式，消除表单下方大面积空白 */
    'body .ant-modal:has(.production-process-form-body) .surface-pixel-scroll,body .ant-modal:has(.production-process-form-body) .surface-pixel-responsive,body .ant-modal:has(.production-process-form-body) .surface-pixel-runtime,body .ant-modal:has(.production-process-form-body) .card-pixel-surface,body .ant-modal:has(.production-process-form-body) .card-pixel-content,body .ant-modal:has(.production-process-form-body) .card-pixel-element,body .ant-modal:has(.production-process-form-body) .card-pixel-element-content{position:static!important;inset:auto!important;width:auto!important;max-width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;transform:none!important;overflow:visible!important;padding:0!important;margin:0!important;background:none!important;box-shadow:none!important;}',
    '.ant-message-notice-content{border-radius:8px!important; box-shadow:0 4px 12px rgba(0,0,0,.12)!important;}',
  ].join('\n');
  document.head.appendChild(mc);

  /* ===== 全局 toast 桥（与 antd message 同风格） ===== */
  window.__dajieToast = function (msg, type) {
    var t = document.createElement('div');
    t.className = 'dajie-toast';
    t.setAttribute('role', type === 'error' ? 'alert' : 'status');
    var dot = document.createElement('span');
    dot.className = 'dajie-toast-icon';
    dot.style.backgroundColor = type === 'error' ? '#FF4D4F' : '#52C41A';
    dot.setAttribute('aria-hidden', 'true');
    var message = document.createElement('span');
    message.className = 'dajie-toast-text';
    message.textContent = msg;
    t.appendChild(dot);
    t.appendChild(message);
    document.body.appendChild(t);
    setTimeout(function () {
      t.remove();
    }, 2400);
  };

  /* ===== 全局二次确认桥（ant 风格：遮罩/ESC/关闭按钮，取消在左主操作在右） ===== */
  window.__dajieConfirm = function (opts) {
    if (document.querySelector('dialog.mes-confirm[open]')) return;
    var panel = document.createElement('dialog');
    panel.className = 'mes-confirm';
    panel.innerHTML = '<button type="button" aria-label="关闭">×</button><header id="mes-confirm-title"></header>' +
      '<section id="mes-confirm-text"></section><footer><button type="button" autofocus></button><button type="button"></button></footer>';
    panel.setAttribute('aria-labelledby', 'mes-confirm-title');
    panel.setAttribute('aria-describedby', 'mes-confirm-text');
    panel.querySelector('header').textContent = opts.title || '确认操作';
    panel.querySelector('section').textContent = opts.content || '';
    var buttons = panel.querySelectorAll('button');
    buttons[1].textContent = opts.cancelText || '取消';
    buttons[2].textContent = opts.okText || '确定';
    buttons[0].onclick = buttons[1].onclick = function () { panel.close(); };
    panel.onclick = function (event) {
      if (event.target !== panel) return;
      var r = panel.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) panel.close();
    };
    panel.onclose = function () { panel.remove(); };
    buttons[2].onclick = function () {
      panel.close();
      if (opts.onOk) opts.onOk();
      if (opts.okMessage !== '') window.__dajieToast(opts.okMessage || '操作成功');
    };
    document.body.appendChild(panel);
    panel.showModal();
  };
})();

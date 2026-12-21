/*
 * dajie-v2-orders-split-adapter（精简版 · 仅保留视觉统一能力）
 * 说明：按业务要求，工单列表保持本地原有表格形态、工单排期保持本地原有结构与数据，
 * 本适配器不再做任何卡片化/结构改写，仅保留：
 *  1) 项目列表 / 生产建模 页头合并条带（标题+主按钮+筛选查询同行）
 *  2) 全站 canvas 页工具条按钮视觉统一（圆角/高度/加号图标/橙查询按钮）
 *  3) 报工/下发弹窗文本排版规范化（竖线分隔 → 顿号）
 */
(function () {
  'use strict';

  var STYLE = [
    '/* ===== 报工/下发弹窗规范化：竖线分隔→顿号、取消截断、只在顿号后断行 ===== */',
    '.ant-modal .ant-table-tbody>tr>td{white-space:normal!important; overflow:visible!important; text-overflow:clip!important}',
    '.ant-modal span[data-dwo-tok]{white-space:nowrap}',
    '/* ===== 生产建模工具条 → 工单列表规范：单条带 [标题][新增车间][搜索][查询][重置]',
    '   方案：CSS 定宽横排 + JS 负边距叠行（filter 行由 CSS 强制单行，测量态稳定）；',
    '   画布总高钉回原值，外部滚动条/ResizeObserver 无感，杜绝引擎重布局拉锯 ===== */',
    '.dwo-model-merged > section.dwo-model-band{display:flex; align-items:center; min-height:56px; width:100%!important; flex:0 0 100%!important; background:transparent!important; border-bottom:1px solid #e8e8e8!important; box-sizing:border-box; grid-column:1/-1!important; grid-row:1!important; justify-self:stretch!important}',
    '.dwo-model-merged section.dwo-model-band > div{background:transparent!important; border:none!important; box-shadow:none!important; padding:0!important; margin:0!important}',
    '.dwo-model-merged .canvas-title-content{padding:0!important; margin:0!important; background:transparent!important; flex:none}',
    '.dwo-model-merged .canvas-button-group{padding:0!important; margin:0 0 0 80px!important; justify-content:flex-start!important; flex:none}',
    '.dwo-model-merged .canvas-button-group .ant-btn{gap:6px!important}',
    '.dwo-model-merged .canvas-button-group .dwo-svg{width:14px; height:14px; flex:none; fill:none; stroke:currentColor; stroke-width:1.75; stroke-linecap:round; stroke-linejoin:round}',
    /* 全站 canvas 页新增类按钮加号图标统一 14px 线性规范 */
    '.preview-mode .content-grid-canvas .canvas-button-group .dwo-svg{width:14px; height:14px; flex:none; fill:none; stroke:currentColor; stroke-width:1.75; stroke-linecap:round; stroke-linejoin:round}',
    '.dwo-model-merged .canvas-filter-content{padding:0!important; margin:0!important; background:transparent!important; flex:1 1 auto; display:flex}',
    '.dwo-model-merged .canvas-filter-layout{flex-wrap:nowrap!important; flex-direction:row!important; justify-content:flex-start!important; align-items:center; gap:8px!important; padding:0!important; margin:0 0 0 205px!important; background:transparent!important}',
    /* 分隔线对齐工单列表规范：独立 1×16 #D9D9D9 竖线，两侧各 19px 间距（::before 承载，不动 DOM） */
    '.dwo-model-merged .canvas-filter-item.type-text{border-left:none!important; padding-left:0!important; margin-left:0!important; display:flex!important; align-items:center!important}',
    '.dwo-model-merged .canvas-filter-item.type-text::before{content:""; flex:none; width:1px; height:16px; background:#D9D9D9; margin-right:19px}',
    '.dwo-model-merged .canvas-filter-layout > button{background:#EE6402!important; border:1px solid #EE6402!important; box-shadow:none!important; color:#fff!important}',
    '.dwo-model-merged .canvas-filter-layout > button:not(:disabled):hover{background:#ff7a1f!important; border-color:#ff7a1f!important}',
    '.dwo-model-merged .container-business-content, .dwo-model-merged .canvas-title-content, .dwo-model-merged .canvas-button-group, .dwo-model-merged .canvas-filter-content, .dwo-model-merged .canvas-filter-layout, .dwo-model-merged section.dwo-model-band, .dwo-model-merged section.dwo-model-band > div{pointer-events:none!important}',
    '.dwo-model-merged button, .dwo-model-merged input{pointer-events:auto}',
    '.preview-mode .content-grid-canvas .canvas-button-group .dwo-svg{width:14px; height:14px; flex:none; fill:none; stroke:currentColor; stroke-width:1.75; stroke-linecap:round; stroke-linejoin:round}',
    '',
    '/* ===== 本地旧版甘特图布局保护：本地无产线侧栏，内容区独占整行（覆盖范例新版双栏网格假设） ===== */',
    '.preview-mode .weekly-schedule-main{grid-template-columns:minmax(0,1fr)!important}',
    '.preview-mode .weekly-schedule-main > .weekly-schedule-content{grid-column:1/-1}',
    '',
    '/* ===== 页头对齐范例：动作区按钮顺序 通知 → 用户 → 搜索 ===== */',
    '.preview-mode .layout-header-actions{display:flex!important; align-items:center}',
    '.preview-mode .layout-header-actions > button[aria-label="搜索"]{order:5}',
    '',
    '/* ===== 生产建模 · 详情面板与资源卡片（对齐范例工单列表卡片规范） ===== */',
    '/* 详情面板容器 → 白底卡片 */',
    '.preview-mode .content-grid-canvas > section.grid-container:has(.production-parent-model){background:#FFF!important; border:1px solid #F0F0F0; border-radius:12px; box-shadow:0 2px 4px rgba(0,0,0,.02),0 1px 6px -1px rgba(0,0,0,.02),0 1px 2px rgba(0,0,0,.03); padding:16px; display:flex; flex-direction:column; gap:8px; box-sizing:border-box}',
    '.preview-mode section.grid-container:has(.production-parent-model) .container-business-content{display:flex; flex-direction:column; gap:8px; background:transparent!important; border:0!important; box-shadow:none!important; padding:0!important}',
    '/* 面板头：选中节点名 + 共 N 项 */',
    '.preview-mode section.grid-container:has(.production-parent-model) .container-business-content strong{font-size:16px; line-height:24px; font-weight:600; color:rgba(0,0,0,.85)}',
    '.preview-mode section.grid-container:has(.production-parent-model) .container-business-content strong + span{font-size:14px; color:rgba(0,0,0,.45); margin-left:6px}',
    '/* 父级信息条 → 浅灰底信息块 */',
    '.preview-mode .production-parent-model{background:#F5F5F5; border-radius:8px; padding:12px 16px}',
    '.preview-mode .production-parent-model-info{display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:8px 32px; margin:0}',
    '.preview-mode .production-parent-model-info > div{display:flex; flex-direction:column; align-items:flex-start; gap:4px}',
    '.preview-mode .production-parent-model-info dt{color:rgba(0,0,0,.45); font-size:14px; line-height:22px}',
    '.preview-mode .production-parent-model-info dd{color:rgba(0,0,0,.85); font-size:14px; line-height:22px; margin:0}',
    '/* 资源卡片 → 范例工单卡片外观：白底/1px 灰边/8px 圆角/轻投影/hover 橙边 */',
    '.preview-mode .production-resource-card{display:flex; flex-direction:column; background:#FFF; border:1px solid #D9D9D9; border-radius:8px; box-shadow:0 2px 4px rgba(0,0,0,.02),0 1px 6px -1px rgba(0,0,0,.02),0 1px 2px rgba(0,0,0,.03); transition:border-color .15s,background .15s}',
    '.preview-mode .production-resource-card:hover{border-color:#EE6402}',
    '/* 卡片头：标题 + 类型标签 + 操作 */',
    '.preview-mode .production-resource-card-title{display:flex; align-items:center; gap:8px; min-height:44px; padding:8px 12px; border-bottom:1px solid #F0F0F0}',
    '.preview-mode .production-resource-card-title > strong{flex:1 1 auto; min-width:0; font-size:14px; line-height:24px; font-weight:500; color:rgba(0,0,0,.85); white-space:nowrap; overflow:hidden; text-overflow:ellipsis}',
    '.preview-mode .production-resource-card-actions{flex:none; display:flex; align-items:center; gap:8px}',
    '/* 类型标签 → 范例品牌橙标签 */',
    '.preview-mode .production-resource-card-type{display:inline-flex; align-items:center; justify-content:center; min-height:22px; padding:2px 8px; border-radius:2px; font-size:12px; font-weight:400; line-height:16px; white-space:nowrap; background:#FFF7E6; border:1px solid #FFE7BA; color:#EE6402}',
    '/* 卡片操作 → 规范文字链接样式（下划线；删除保持红色语义） */',
    '.preview-mode .production-resource-card-action{border:0!important; background:transparent!important; box-shadow:none!important; padding:0!important; height:auto!important; min-height:0!important; line-height:22px; color:#EE6402!important}',
    '.preview-mode .production-resource-card-action > span{text-decoration:underline}',
    '.preview-mode .production-resource-card-action.ant-btn-color-dangerous{color:#F5222D!important}',
    '.preview-mode .production-resource-card-action:hover{opacity:.85}',
    '/* 卡片字段行：同一行排列，标签灰/值深 */',
    '.preview-mode .production-resource-card dl{display:grid; grid-template-columns:repeat(auto-fit,minmax(140px,1fr)); gap:6px 24px; margin:0; padding:10px 12px}',
    '.preview-mode .production-resource-card dl > div{display:flex; flex-direction:column; align-items:flex-start; gap:2px; font-size:14px; line-height:22px; white-space:nowrap}',
    '.preview-mode .production-resource-card dt{color:rgba(0,0,0,.45); font-weight:400}',
    '.preview-mode .production-resource-card dd{color:rgba(0,0,0,.85); margin:0; font-weight:400}',
    '',
    '',

    '/* 工单排期：排期色条 36px 高、在行内垂直居中（原先 top/bottom:0 撑满 64px 行高导致相邻条贴合成堆叠卡片，改为居中留白、互不遮挡） */',
    '.preview-mode .weekly-schedule-bar{top:50%!important; bottom:auto!important; height:36px!important; min-height:36px!important; transform:translateY(-50%)!important; display:flex!important; align-items:center!important; box-sizing:border-box!important; white-space:nowrap!important; overflow:hidden!important}',
    '',
    '/* 项目列表表头左对齐（与参考一致；保留排序功能仅调整排布） */',
    '.preview-mode .content-grid-canvas:has(> [data-container-id="cscec-widget-2"]) .ant-table-thead > tr > th{text-align:left!important}',
    '/* 项目列表表体单元格全部左对齐（与表头一致，防日期等列右对齐显歪） */',
    '.preview-mode .content-grid-canvas:has(> [data-container-id="cscec-widget-2"]) .ant-table-tbody > tr > td{text-align:left!important}',
    '/* 表格单元格内链接按钮文字左对齐（AntD 按钮默认居中，撑满格时文字会歪） */',
    '.preview-mode .ant-table-tbody > tr > td .ant-btn, .preview-mode .ant-table-tbody > tr > td .canvas-table-project-link{text-align:left!important}',
    '.preview-mode .content-grid-canvas:has(> [data-container-id="cscec-widget-2"]) .ant-table-column-sorters{justify-content:flex-start!important; gap:4px}',
    '',
    '/* ===== 工单列表页 · 对齐参考站排产列表（纯视觉，不动交互/数据） ===== */',
    '.preview-mode .dajie-breadcrumb-bar{position:relative; z-index:5}',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table{overflow:visible!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table-body{overflow-x:auto!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table-body > table{min-width:1500px!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)){grid-template-rows:36px 0px 0px 0px repeat(10,minmax(min-content,1fr))!important}',
    '/* 卡片上延 68px 包住标题行（row1=36px + 4×8px 间距）：标题+新建工单成为卡片头 */',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) > .grid-container:has(.work-order-views){grid-row:1 / -1!important; padding-top:64px!important; border:0!important; border-radius:12px!important; background:#FFF!important; box-shadow:0 2px 4px rgba(0,0,0,.04)!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) > .grid-container:has(.work-order-views)::before{content:""!important; position:absolute!important; top:36px!important; left:0!important; right:0!important; height:1px!important; background:#EDEDED!important; z-index:1!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) > .grid-container:nth-child(1), .preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) > .grid-container:nth-child(2){position:relative!important; z-index:3!important; background:transparent!important; border:none!important; box-shadow:none!important; overflow:visible!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) > .grid-container:nth-child(1){width:calc(100% + 8px)!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) > .grid-container:nth-child(1) .container-business-content{padding-left:23px!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) > .grid-container:nth-child(1) .canvas-title-content, .preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) > .grid-container:nth-child(1) .canvas-title-content *{font-size:16px!important; font-weight:600!important; color:rgba(0,0,0,.88)!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) > .grid-container:nth-child(2) .container-business-content{padding-right:21px!important}',
    '/* 页签 → 参考站文字 tabs：去胶囊底、橙色 2px 下划线 */',
    '.preview-mode .work-order-views .ant-segmented{display:block!important; width:100%!important; background:transparent!important; padding:0!important; border-radius:0!important; box-shadow:none!important; border-bottom:1px solid #F0F0F0!important; margin:0 0 16px 0!important; height:auto!important; min-height:0!important; overflow:visible!important}',
    '.preview-mode .work-order-views .ant-segmented .ant-segmented-group{display:flex!important; gap:28px!important; padding:0 4px!important; background:transparent!important; box-shadow:none!important; border-radius:0!important; height:auto!important; min-height:0!important}',
    '.preview-mode .work-order-views .ant-segmented .ant-segmented-thumb{opacity:0!important}',
    '.preview-mode .work-order-views .ant-segmented .ant-segmented-item{flex:none!important; background:transparent!important; border-radius:0!important; padding:0!important; margin:0!important; min-width:0!important; min-height:0!important; height:46px!important; line-height:44px!important; box-sizing:border-box!important; border:none!important; border-bottom:2px solid transparent!important; color:rgba(0,0,0,.65)!important}',
    '.preview-mode .work-order-views .ant-segmented .ant-segmented-item:not(.ant-segmented-item-selected):not(.ant-segmented-item-selected-text):hover{background:transparent!important; color:rgba(0,0,0,.88)!important}',
    '.preview-mode .work-order-views .ant-segmented .ant-segmented-item-label{display:block!important; min-height:0!important; height:44px!important; padding:0!important; line-height:44px!important; font-size:14px!important; color:inherit!important}',
    '.preview-mode .work-order-views .ant-segmented .ant-segmented-item:is(.ant-segmented-item-selected,.ant-segmented-item-selected-text){background:transparent!important; color:#EE6402!important; border-bottom-color:#EE6402!important}',
    '.preview-mode .work-order-views .ant-segmented .ant-segmented-item:is(.ant-segmented-item-selected,.ant-segmented-item-selected-text) .ant-segmented-item-label{color:#EE6402!important; font-weight:500!important; box-shadow:none!important}',
    '/* 筛选工具条单行：左[搜索 查询 重置] 右[已选 批量下发/撤回/报工] */',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .canvas-content-title{display:flex!important; align-items:center!important; flex-wrap:nowrap!important; gap:12px!important; padding:0!important; margin:0 0 16px 0!important; background:transparent!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .orders-list-filters{display:flex!important; align-items:center!important; flex-wrap:nowrap!important; gap:8px!important; flex:1 1 auto!important; min-width:0!important; margin:0!important; padding:0!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .orders-list-filters .ant-input-affix-wrapper{flex:0 1 320px!important; min-width:120px!important; width:auto!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .orders-list-filters .dajie-filter-actions{display:flex!important; align-items:center!important; gap:8px!important; flex:none!important; margin:0!important; padding:0!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .canvas-table-child-toolbar{display:flex!important; align-items:center!important; flex-wrap:nowrap!important; gap:8px!important; flex:none!important; margin:0 0 0 auto!important; padding:0!important}',
    '/* 表格：白表头 + #EDEDED 分隔 + 10/16 单元格 + 首末列 32px */',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-thead > tr > th{background:#FAFAFA!important; border-bottom:1px solid rgba(0,0,0,.05)!important; color:rgba(0,0,0,.85)!important; font-weight:500!important; font-size:14px!important; line-height:20px!important; padding:12px 8px!important; white-space:nowrap!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-tbody > tr > td{padding:12px 8px!important; font-size:14px!important; line-height:22px!important; white-space:nowrap!important; overflow:hidden!important; text-overflow:ellipsis!important; border-bottom:1px solid #F0F0F0!important}',
    '/* R8i 非 hover 行保持白底；hover 时交由 R8f 统一 #F8F9FA，避免白底压住 hover 色 */',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-tbody > tr:not(:hover) > td{background:#FFF!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-thead > tr > th:nth-child(2), .preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-tbody > tr > td:nth-child(2){padding-left:32px!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-thead > tr > th.ant-table-selection-column, .preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-tbody > tr > td.ant-table-selection-column{width:40px!important; min-width:40px!important; padding-left:8px!important; padding-right:8px!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table col.ant-table-selection-col{width:40px!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-thead > tr > th:last-child, .preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-tbody > tr > td:last-child{padding-right:32px!important}',
    '/* 状态改纯文字（参考站无彩色 pill） */',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table .ant-tag{background:transparent!important; border:none!important; padding:0!important; margin:0!important; color:rgba(0,0,0,.85)!important; font-size:14px!important; line-height:22px!important}',
    '/* 分页右置（如启用分页） */',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-pagination{justify-content:flex-end!important; margin:16px 0 0!important}',
    '/* R2 对齐参考站：筛选/工具条控件统一 32px·圆角4·14px；查询按钮由 JS 内联保持橙色主按钮 */',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .canvas-content-title .ant-btn{height:32px!important; min-height:32px!important; border-radius:4px!important; padding:0 15px!important; font-size:14px!important; font-weight:400!important; line-height:20px!important; border-width:1px!important; border-style:solid!important; border-color:#D9D9D9!important; box-shadow:none!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .orders-list-filters .ant-input-affix-wrapper{height:32px!important; min-height:32px!important; border-radius:4px!important; padding-top:0!important; padding-bottom:0!important; border-color:#D9D9D9!important; box-shadow:none!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .orders-list-filters .ant-input-affix-wrapper .ant-input{font-size:14px!important}',
    '/* R2 对齐参考站：复选框直角 */',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table .ant-checkbox .ant-checkbox-inner{border-radius:0!important}',
    '/* R2 对齐参考站：表格横向滚动条 6px 常显（#D9D9D9 / hover #BFBFBF） */',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-body::-webkit-scrollbar{height:6px!important; width:6px!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-body::-webkit-scrollbar-thumb{background:#D9D9D9!important; border-radius:3px!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-body::-webkit-scrollbar-thumb:hover{background:#BFBFBF!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-body::-webkit-scrollbar-track{background:transparent!important}',
    '/* R2b 操作列按钮不裁切（末列 32px 右内距兜底）；编号/名称列加宽减少省略 */',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-tbody > tr > td:last-child{overflow:visible!important; text-overflow:clip!important}',
    '/* R3 页签：框架 ::after 橙条与适配器 border-bottom 叠加成双下划线 → 关掉 ::after 只留一条 */',
    '.preview-mode .work-order-views .ant-segmented .ant-segmented-item::after, .preview-mode .work-order-views .ant-segmented .ant-segmented-item::before, .preview-mode .work-order-views .ant-segmented .ant-segmented-item-label::after, .preview-mode .work-order-views .ant-segmented .ant-segmented-item-label::before{display:none!important; content:none!important}',
    '/* R3 页签：隐藏数字角标（数量并入文案“名称（x）”，由 JS 动态维护） */',
    '.preview-mode .work-order-views .work-order-status-count{display:none!important}',
    '/* R3b 操作列去 sticky 右固定：表格总宽略超容器时 sticky 列左移遮挡状态列文字 */',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-tbody > tr > td:last-child{position:sticky!important; right:0!important; z-index:2; background:#FFF!important; background-clip:padding-box}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-thead > tr > th:last-child{position:sticky!important; right:0!important; z-index:4; background:#FAFAFA!important; background-clip:padding-box}',
    ".preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-tbody > tr > td:last-child::after, .preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-thead > tr > th:last-child::after{content:''!important; position:absolute; left:-10px; top:0; bottom:0; width:10px; pointer-events:none; box-shadow:-8px 0 10px -6px rgba(15,23,42,.12)}",
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-tbody > tr.ant-table-row:hover > td:last-child, .preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-tbody > tr > td:last-child.ant-table-cell-row-hover{background:#F8F9FA!important}',
    '/* R3b 操作列宽 270→240，12 列合计 1621，1920 视口内不再溢出（容器约 1638） */',
    '/* R3c 表格固定布局：nowrap 长文本（工位等）不再撑破 colgroup 列宽，超出走省略+横滚兜底 */',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table table{table-layout:fixed!important}',
    '/* R5a 删 tab 整行灰轨道线：参考站 nav border-bottom:0，仅保留选中项一条橙线 */',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .work-order-views .ant-segmented{border-bottom:none!important}',
    '/* R5b 选中项橙线对齐参考站 ink-bar 2px */',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .work-order-views .ant-segmented-item:is(.ant-segmented-item-selected,.ant-segmented-item-selected-text){border-bottom:2px solid #EE6402!important}',
    '/* R5c 删除“工单管理”标题下的分隔线 */',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .grid-container:has(.work-order-views)::before{display:none!important; content:none!important}',
    '/* R5d 选择列宽对齐参考站 34px，缩小复选框与首列字段间隙 */',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table col.ant-table-selection-col{width:34px!important; min-width:34px!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table th.ant-table-selection-column,.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table td.ant-table-selection-column{width:34px!important; min-width:34px!important; max-width:34px!important; padding:12px 8px!important}',
    '/* R5f 表头与表体之间不留多余空隙 */',
    '/* dajie-actions-uniform：操作列下划线文字按钮统一样式（清除旧冲突规则后重建：间距统一/去边框底色/下划线/交互态） */',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-tbody > tr > td:last-child .canvas-table-child-actions{display:inline-flex!important; align-items:center!important; gap:20px!important; white-space:nowrap!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-tbody > tr > td:last-child .canvas-table-child-actions .ant-btn{display:inline-flex!important; align-items:center!important; justify-content:center!important; width:auto!important; min-width:0!important; max-width:none!important; height:auto!important; min-height:0!important; margin:0!important; padding:0!important; border:none!important; border-radius:0!important; background:transparent!important; box-shadow:none!important; font-size:14px!important; font-weight:400!important; line-height:22px!important; white-space:nowrap!important; flex:0 0 auto!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-tbody > tr > td:last-child .canvas-table-child-actions .ant-btn > span{text-decoration:underline!important; text-decoration-color:currentColor!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-tbody > tr > td:last-child .canvas-table-child-actions .ant-btn .ant-btn-icon, .preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-tbody > tr > td:last-child .canvas-table-child-actions .ant-btn svg, .preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-tbody > tr > td:last-child .canvas-table-child-actions .ant-btn img{display:none!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-tbody > tr > td:last-child .canvas-table-child-actions .ant-btn:not(.ant-btn-dangerous){color:#EE6402!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-tbody > tr > td:last-child .canvas-table-child-actions .ant-btn:not(.ant-btn-dangerous):hover:not(:disabled){color:var(--brand-hover-light,#E27400)!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views) .ant-table-tbody > tr > td:last-child .canvas-table-child-actions .ant-btn:disabled{color:rgba(0,0,0,.25)!important; text-decoration:none!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table-header,.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table-body{margin:0!important}',
    '/* R5g 表头下多余空隙 = tbody 测量克隆行（约26px）：归零隐藏，表头与首行数据紧贴（对齐参考站） */',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table-tbody > tr[aria-hidden="true"],.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table-tbody > tr.measure-row,.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table-tbody > tr.ant-table-measure-row{height:0!important; line-height:0!important; font-size:0!important; visibility:hidden!important; border:0!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table-tbody > tr[aria-hidden="true"] > td,.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table-tbody > tr.measure-row > td,.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table-tbody > tr.ant-table-measure-row > td{height:0!important; padding:0!important; border:0!important; line-height:0!important; font-size:0!important}',
    '/* R6a 标题栏：整条“工单管理 + 新建工单”行下方加淡向下投影（复用卡片 ::before，不新增 DOM、不加分隔线） */',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) > .grid-container:has(.work-order-views)::before{display:block!important; content:""!important; position:absolute!important; top:0!important; left:0!important; right:0!important; height:56px!important; background:#FFF!important; border-radius:12px 12px 0 0!important; box-shadow:0 4px 8px -2px rgba(15,23,42,.06)!important; z-index:0!important}',
    '/* R6b 标题与新建工单按钮在标题栏内上下居中（仅对齐，不改布局） */',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) > .grid-container:not(:has(.work-order-views)):not(:has(button)){align-self:center!important; display:flex!important; align-items:center!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) > .grid-container:has(.canvas-standard-button):not(:has(.work-order-views)){align-self:center!important; display:flex!important; align-items:center!important}',
    '/* R7a 页签计数改由伪元素呈现：不污染 React 文本节点，tab 选中态/切换恢复正常 */',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .work-order-views .work-order-status-option::after{content:"（" attr(data-dwo-count) "）"; font:inherit; color:inherit; margin-left:0}',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .work-order-views .work-order-status-option:not([data-dwo-count])::after{content:none}',
    '/* 计数全量化（2026-12-05）：React sup 恒渲染真实计数供脚本读取，原生徽标隐藏，显示统一由 ::after (N) 承担 */',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .work-order-views .work-order-status-option sup.work-order-status-count{display:none!important}',
    '/* R7b 复选框与首列字段间隙再缩小：首数据列左内距 32→16 */',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table-thead > tr > th:nth-child(2),.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table-tbody > tr > td:nth-child(2){padding-left:16px!important}',
    '/* R7c/R8h 标题与新建工单按钮相对 56px 标题栏背景区垂直居中（36px 行向下补 10px） */',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) > .grid-container:not(:has(.work-order-views)):not(:has(button)){transform:translateY(10px)!important}',
    '.preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) > .grid-container:has(.canvas-standard-button):not(:has(.work-order-views)){transform:translateY(10px)!important}',
    '/* R8b 操作列按钮 hover 对齐项目管理页：浅橙 brand-hover-light、无底色（覆盖 biz 深橙） */',
    '/* R8f 行 hover 整行统一 #F8F9FA，与项目管理页一致（覆盖全局 page-bg 与操作列橙色） */',
    'body .preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table-tbody > tr.ant-table-row:hover > td,body .preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table-tbody > tr > td.ant-table-cell-row-hover{background:#F8F9FA!important}',
    '/* R8g 标题字重对齐项目管理标题 H1：16px/500/24（字号行高已一致，仅降字重 600→500） */',
    'body .preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) > .grid-container:nth-child(1) .canvas-title-content h1{font-weight:500!important}',
    '/* R9a 操作列左缘淡投影：与项目管理实测值一致 -2px 0 2px rgba(0,0,0,.04)，表头表体同步 */',
    'body .preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table-tbody > tr > td:last-child{box-shadow:-2px 0 2px 0 rgba(0,0,0,.04)!important}',
    'body .preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table-thead > tr > th:last-child{box-shadow:-2px 0 2px 0 rgba(0,0,0,.04)!important}',
    '/* R9b 关闭旧 ::after 投影，避免与单元格投影叠加（统一采用项目管理的单元格投影方案） */',
    'body .preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table-tbody > tr > td:last-child::after,body .preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table-thead > tr > th:last-child::after{box-shadow:none!important}',
    '/* R9c tab 切换按钮上方间隙在 48px 基础上再 +16px（row2 padding-top 48→64，见上方同规则） */',
    '/* R10 操作列按钮图标容器整体隐藏：去掉文字前残留小点与占位间隙 */',
    'body .preview-mode .content-grid-canvas:has(.work-order-views):not(:has(.orders-summary)) .ant-table-tbody > tr > td:last-child .ant-btn .ant-btn-icon{display:none!important}',
  ].join('\n');

  function injectStyle() {
    if (document.getElementById('dajie-orders-split-style')) return;
    var style = document.createElement('style');
    style.id = 'dajie-orders-split-style';
    style.textContent = STYLE;
    document.head.appendChild(style);
  }

  function svgPlus() {
    /* 线性规范：24 视口 · 描边 1.75 · round 端点/拐角 */
    return '<svg class="dwo-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  }

  function renderModuleTokens(el, mod) {
    var tokens = String(mod).split('、');
    while (el.firstChild) el.removeChild(el.firstChild);
    for (var i = 0; i < tokens.length; i++) {
      var s = document.createElement('span');
      s.setAttribute('data-dwo-tok', '');
      s.textContent = tokens[i] + (i < tokens.length - 1 ? '、' : '');
      el.appendChild(s);
    }
  }

  function syncModalPipes() {
    Array.prototype.forEach.call(document.querySelectorAll('.ant-modal'), function (modal) {
      if (!modal.getBoundingClientRect().width) return;
      Array.prototype.forEach.call(modal.querySelectorAll('*'), function (el) {
        if (el.children.length || !el.textContent || el.textContent.indexOf('|') === -1) return;
        if (el.getAttribute('data-dwo-pipe') === '1') return;
        var mod = el.textContent.split('|').filter(Boolean).join('、');
        if (!mod) return;
        el.setAttribute('data-dwo-pipe', '1');
        renderModuleTokens(el, mod);
      });
    });
  }

  function syncModelToolbar() {
    /* 条带合并统一页签名：生产建模 + 项目管理（同一套合并条带机制与视觉基准） */
    var BAND_SIGNS = [
      { title: '生产建模', add: '新建模型', proj: false },
      { title: '项目列表', add: '新建项目', proj: true },
    ];
    function matchSign(text) {
      for (var i = 0; i < BAND_SIGNS.length; i++) {
        if (text.indexOf(BAND_SIGNS[i].title) !== -1 && text.indexOf(BAND_SIGNS[i].add) !== -1) return BAND_SIGNS[i];
      }
      return null;
    }
    /* 路由切换后 React 复用画布 DOM：身份不再匹配时清掉全部适配器残留（类+内联+标记），防串页 */
    Array.prototype.forEach.call(document.querySelectorAll('.content-grid-canvas.dwo-model-merged'), function (c) {
      if (matchSign(c.textContent)) return;
      c.classList.remove('dwo-model-merged');
      c.classList.remove('dwo-proj-merged');
      Array.prototype.forEach.call(c.querySelectorAll('.dwo-model-band'), function (s) {
        s.classList.remove('dwo-model-band');
        s.style.removeProperty('margin-top');
      });
      if (c.dataset.dwoModelPin === '1') {
        c.style.removeProperty('height');
        delete c.dataset.dwoModelPin;
      }
      delete c.dataset.dwoModelDead;
      delete c.dataset.dwoModelN;
      delete c.dataset.dwoModelTs;
      delete c.dataset.dwoModelRetryN;
      delete c.dataset.dwoModelSign;
    });
    var canvas = null,
      sign = null;
    Array.prototype.forEach.call(document.querySelectorAll('.content-grid-canvas'), function (c) {
      if (!c.getBoundingClientRect().width || canvas) return;
      var s = matchSign(c.textContent);
      if (s) {
        canvas = c;
        sign = s;
      }
    });
    if (!canvas) return;
    /* 页面身份变化（路由切换、React 复用 canvas 元素）：重置熔断/计数/钉高，按新页面重新收敛，防跨页残留 */
    if (canvas.dataset.dwoModelSign !== sign.title) {
      delete canvas.dataset.dwoModelDead;
      delete canvas.dataset.dwoModelN;
      delete canvas.dataset.dwoModelTs;
      delete canvas.dataset.dwoModelRetryN;
      if (canvas.dataset.dwoModelPin === '1') {
        canvas.style.removeProperty('height');
        delete canvas.dataset.dwoModelPin;
      }
      canvas.dataset.dwoModelSign = sign.title;
    }
    if (canvas.dataset.dwoModelDead === '1') return;
    var now = Date.now();
    if (canvas.dataset.dwoModelTs && now - Number(canvas.dataset.dwoModelTs) < 800) return;
    canvas.dataset.dwoModelTs = String(now);
    var secTitle = null,
      secNew = null,
      secFilter = null;
    Array.prototype.forEach.call(canvas.children, function (s) {
      if (s.tagName !== 'SECTION') return;
      var btns = [...s.querySelectorAll('button')];
      if (
        !secNew &&
        btns.some(function (b) {
          return b.textContent.trim() === sign.add;
        })
      )
        secNew = s;
      else if (
        !secFilter &&
        btns.some(function (b) {
          return /查\s*询/.test(b.textContent.trim());
        })
      )
        secFilter = s;
      else if (
        !secTitle &&
        !s.querySelector('table') &&
        [...s.querySelectorAll('h1,h2,h3,.canvas-page-title')].some(function (x) {
          return x.textContent.trim() === sign.title;
        })
      )
        secTitle = s;
    });
    if (!secTitle || !secNew || !secFilter) return;
    canvas.classList.add('dwo-model-merged');
    if (sign.proj) canvas.classList.add('dwo-proj-merged');
    else canvas.classList.remove('dwo-proj-merged');
    secTitle.classList.add('dwo-model-band');
    secNew.classList.add('dwo-model-band');
    secFilter.classList.add('dwo-model-band');
    /* 查询主按钮：引擎动态样式会压过样式表，用内联 !important 兜底（与图四主按钮一致） */
    var qBtn = secFilter.querySelector('.canvas-filter-layout > button');
    if (qBtn) {
      if (qBtn.style.getPropertyValue('background-color') !== '#EE6402')
        qBtn.style.setProperty('background-color', '#EE6402', 'important');
      if (qBtn.style.getPropertyValue('border-color') !== '#EE6402')
        qBtn.style.setProperty('border-color', '#EE6402', 'important');
      if (qBtn.style.getPropertyValue('color') !== '#fff') qBtn.style.setProperty('color', '#fff', 'important');
      if (qBtn.style.getPropertyValue('box-shadow') !== 'none')
        qBtn.style.setProperty('box-shadow', 'none', 'important');
    }
    /* 视觉统一（对齐工单列表 .dwo-* 基准）：该页运行时样式会压过外部样式表，按钮圆角/内距/行高用内联兜底；
       新增车间补与新建工单同款的加号图标（装饰性，幂等标记防重复） */
    function tuneBandBtn(b, pad) {
      if (!b) return;
      if (b.style.getPropertyValue('border-radius') !== '4px') b.style.setProperty('border-radius', '4px', 'important');
      if (b.style.getPropertyValue('padding') !== pad) b.style.setProperty('padding', pad, 'important');
      if (b.style.getPropertyValue('line-height') !== '14px') b.style.setProperty('line-height', '14px', 'important');
    }
    var newBtn = secNew.querySelector('.canvas-button-group button');
    tuneBandBtn(newBtn, '0px 15px');
    if (newBtn && !newBtn.querySelector('.dwo-svg')) {
      newBtn.insertAdjacentHTML('afterbegin', svgPlus());
    }
    if (newBtn && newBtn.style.getPropertyValue('gap') !== '6px') newBtn.style.setProperty('gap', '6px', 'important');
    tuneBandBtn(qBtn, '0px 24px');
    Array.prototype.forEach.call(secFilter.querySelectorAll('.canvas-filter-layout button'), function (b) {
      if (b !== qBtn) tuneBandBtn(b, '0px 24px');
    });
    /* 类挂载后 CSS 已强制 filter 单行，此刻测量态稳定 */
    var t0 = secTitle.getBoundingClientRect().top;
    var t1 = secNew.getBoundingClientRect().top;
    var t2 = secFilter.getBoundingClientRect().top;
    if (!t0) return;
    /* 挂载瞬态判定依据：引擎初始为 grid（三段同行），业务样式随后把窄屏切成 flex 列；
       只有真实 grid 态才允许清理窄屏残留，flex 下同排 = 负边距已生效的收敛态。 */
    var cvDisplay = getComputedStyle(canvas).display;
    if (cvDisplay === 'grid') {
      /* 真·宽屏 Grid：三段叠格同排，清理窄屏残留的负边距与高度钉值 */
      var cleared = false;
      if (secNew.style.getPropertyValue('margin-top')) {
        secNew.style.removeProperty('margin-top');
        cleared = true;
      }
      if (secFilter.style.getPropertyValue('margin-top')) {
        secFilter.style.removeProperty('margin-top');
        cleared = true;
      }
      if (canvas.dataset.dwoModelPin === '1') {
        canvas.style.removeProperty('height');
        delete canvas.dataset.dwoModelPin;
        cleared = true;
      }
      canvas.dataset.dwoModelN = '0';
      /* 挂载瞬态兜底：grid→flex 切换不产生 DOM 突变，observer 不会再触发，
         补两次延迟同步等布局落定（每次挂载最多两轮，宽屏稳态下代价可忽略） */
      var retryN = Number(canvas.dataset.dwoModelRetryN || '0');
      if (!cleared && retryN < 2) {
        canvas.dataset.dwoModelRetryN = String(retryN + 1);
        window.setTimeout(
          function () {
            if (!canvas.isConnected) return;
            try {
              syncAll();
            } catch (e) {
              /* 忽略 */
            }
          },
          retryN === 0 ? 900 : 2200
        );
      }
      return;
    }
    if (t1 <= t0 || t2 <= t1) {
      /* flex 下同排：负边距叠行已生效（窄屏收敛稳态），不再写入 */
      canvas.dataset.dwoModelN = '0';
      return;
    }
    /* 已完成（叠格类与负边距在位）则早退：稳定态零写入 */
    if ((parseFloat(secNew.style.marginTop) || 0) < -10 && canvas.style.height) return;
    /* 尝试计数熔断：反复被外部剥离时最多重试 20 次，之后放弃以保页面可用 */
    var tries = (Number(canvas.dataset.dwoModelN) || 0) + 1;
    if (tries > 20) {
      /* 熔断降级：彻底摘除合并类与内联残留，回落为原始三段式布局，不留半成品状态 */
      canvas.dataset.dwoModelDead = '1';
      canvas.classList.remove('dwo-model-merged');
      canvas.classList.remove('dwo-proj-merged');
      Array.prototype.forEach.call([secTitle, secNew, secFilter], function (s) {
        if (s) {
          s.classList.remove('dwo-model-band');
          s.style.removeProperty('margin-top');
        }
      });
      if (canvas.dataset.dwoModelPin === '1') {
        canvas.style.removeProperty('height');
        delete canvas.dataset.dwoModelPin;
      }
      return;
    }
    canvas.dataset.dwoModelN = String(tries);
    /* 叠格前记录自然总高 */
    var natH = canvas.getBoundingClientRect().height;
    if (!natH) return;
    var m1 = Math.round(t0 - t1);
    /* 关键：secNew 的负边距已把下方内容整体上移 m1，secFilter 的目标边距须扣除该位移 */
    var m2 = Math.round(t0 - t2 - m1);
    if (m1 > -1 || m1 < -400 || m2 > -1 || m2 < -400) return; /* 异常几何则放弃本轮 */
    secNew.style.setProperty('margin-top', m1 + 'px', 'important');
    secFilter.style.setProperty('margin-top', m2 + 'px', 'important');
    /* 高度补偿：钉回原值，外部滚动条无感（打标记，宽屏分支只清理自己钉的值） */
    if (canvas.getBoundingClientRect().height !== natH) {
      canvas.style.height = natH + 'px';
      canvas.dataset.dwoModelPin = '1';
    }
  }

  /* 应用内浏览器在后台标签页会暂停 rAF，直接同步并做延迟补同步。 */
  /* ===== 全站 canvas 页工具条按钮统一（工单列表基准：圆角4 / 高度32 / 行高14） ===== */
  function tuneCanvasBandBtns() {
    Array.prototype.forEach.call(document.querySelectorAll('.preview-mode .content-grid-canvas'), function (canvas) {
      if (!canvas.getBoundingClientRect().width) return;
      Array.prototype.forEach.call(canvas.querySelectorAll('.canvas-button-group button'), function (b) {
        if (!b.offsetParent) return;
        if (b.style.getPropertyValue('border-radius') !== '4px')
          b.style.setProperty('border-radius', '4px', 'important');
        if (b.style.getPropertyValue('padding') !== '0px 15px') b.style.setProperty('padding', '0px 15px', 'important');
        /* 次按钮(返回列表)/默认按钮(保存数据)：描边规范，撤销旧的无差别 border-width:0 兜底；
           背景与文字色交给样式表（DETAIL-BTN-TRIAD），保留 hover 能力 */
        var isGhost = b.classList.contains('dajie-btn-secondary') || b.classList.contains('ant-btn-default');
        if (isGhost) {
          if (b.style.getPropertyValue('border-width')) b.style.removeProperty('border-width');
          if (b.style.getPropertyValue('box-shadow') !== 'none') b.style.setProperty('box-shadow', 'none', 'important');
        } else {
          if (b.style.getPropertyValue('border-width') !== '0px')
            b.style.setProperty('border-width', '0px', 'important');
        }
        if (b.style.getPropertyValue('line-height') !== '14px') b.style.setProperty('line-height', '14px', 'important');
        if (b.style.getPropertyValue('gap') !== '6px') b.style.setProperty('gap', '6px', 'important');
        if (!b.querySelector('.dwo-svg') && /新建|新增|创建|添加/.test(b.textContent))
          b.insertAdjacentHTML('afterbegin', svgPlus());
      });
      Array.prototype.forEach.call(canvas.querySelectorAll('.canvas-filter-layout button'), function (b) {
        if (!b.offsetParent) return;
        if (!/查\s*询/.test(b.textContent.trim())) return;
        if (b.classList.contains('dajie-filter-button')) return;
        if (b.style.getPropertyValue('border-radius') !== '4px')
          b.style.setProperty('border-radius', '4px', 'important');
        if (b.style.getPropertyValue('padding') !== '0px 24px') b.style.setProperty('padding', '0px 24px', 'important');
        if (b.style.getPropertyValue('line-height') !== '14px') b.style.setProperty('line-height', '14px', 'important');
        if (b.style.getPropertyValue('background-color') !== 'rgb(238, 100, 2)') {
          b.style.setProperty('background-color', '#EE6402', 'important');
          b.style.setProperty('border-color', '#EE6402', 'important');
          b.style.setProperty('color', '#FFFFFF', 'important');
        }
      });
      /* 工单列表筛选/批量按钮：引擎内联样式会压过样式表，内联兜底统一 32px·圆角4·#D9D9D9 边；查询染橙主按钮（对齐 v2.0 规范与其他页） */
      Array.prototype.forEach.call(
        canvas.querySelectorAll('.orders-list-filters button, .canvas-table-child-toolbar button'),
        function (b) {
          if (!b.offsetParent) return;
          if (b.style.getPropertyValue('border-radius') !== '4px')
            b.style.setProperty('border-radius', '4px', 'important');
          if (b.style.getPropertyValue('padding') !== '0px 15px')
            b.style.setProperty('padding', '0px 15px', 'important');
          if (b.style.getPropertyValue('line-height') !== '20px')
            b.style.setProperty('line-height', '20px', 'important');
          if (b.style.getPropertyValue('height') !== '32px') b.style.setProperty('height', '32px', 'important');
          if (b.style.getPropertyValue('min-height') !== '32px') b.style.setProperty('min-height', '32px', 'important');
          if (/查\s*询/.test(b.textContent.trim())) {
            if (b.style.getPropertyValue('background-color') !== 'rgb(238, 100, 2)') {
              b.style.setProperty('background-color', '#EE6402', 'important');
              b.style.setProperty('border-color', '#EE6402', 'important');
              b.style.setProperty('color', '#FFFFFF', 'important');
            }
          } else {
            if (b.style.getPropertyValue('border-color') !== 'rgb(217, 217, 217)')
              b.style.setProperty('border-color', '#D9D9D9', 'important');
          }
        }
      );
    });
  }

  /* 工单列表页签：文案统一“名称（数量）”；在“全部”页签激活时按表格状态列全量清点，其余页签激活时仅刷新该页签数量；sup 角标保留作数据源、CSS 隐藏 */
  function syncTabCounts() {
    Array.prototype.forEach.call(
      document.querySelectorAll('.preview-mode .work-order-views .ant-segmented'),
      function (seg) {
        if (!seg.getBoundingClientRect().width) return;
        var items = seg.querySelectorAll('.ant-segmented-item');
        if (!items.length) return;
        var canvas = seg.closest('.content-grid-canvas');
        var counts = {};
        try {
          counts = JSON.parse(seg.dataset.dwoCounts || '{}');
        } catch (e) {
          counts = {};
        }
        var activeBase = '';
        Array.prototype.forEach.call(items, function (it) {
          var opt = it.querySelector('.work-order-status-option');
          if (!opt) return;
          if (!opt.dataset.dwoBase) {
            var t = '';
            Array.prototype.forEach.call(opt.childNodes, function (n) {
              if (n.nodeType === 3) t += n.textContent;
            });
            opt.dataset.dwoBase = t.replace(/（\d*）/g, '').trim();
          }
          var inp = it.querySelector('input');
          if (inp && inp.checked) activeBase = opt.dataset.dwoBase;
        });
        var rows = canvas ? canvas.querySelectorAll('.ant-table-tbody > tr') : [];
        if (activeBase === '全部') {
          var c2 = { 全部: 0 };
          Array.prototype.forEach.call(rows, function (tr) {
            var tds = tr.querySelectorAll('td');
            if (tds.length < 12) return;
            var st = tds[10].textContent.trim();
            if (!st || st === '状态') return;
            c2['全部']++;
            c2[st] = (c2[st] || 0) + 1;
          });
          counts = c2;
          seg.dataset.dwoCounts = JSON.stringify(counts);
        }
        /* 计数全量化（2026-12-05）："全部"页签已删除，改为逐项读取 React sup 的真实计数
         （sup 已恒渲染 count(c)，与各页签行数据的过滤逻辑完全一致），不再依赖"全部"页签清点 */
        Array.prototype.forEach.call(items, function (it) {
          var opt2 = it.querySelector('.work-order-status-option');
          if (!opt2 || !opt2.dataset.dwoBase) return;
          var supEl = opt2.querySelector('sup.work-order-status-count');
          if (supEl) {
            var v = parseInt(supEl.textContent, 10);
            if (!isNaN(v)) counts[opt2.dataset.dwoBase] = v;
          }
        });
        seg.dataset.dwoCounts = JSON.stringify(counts);
        /* R7：只写 data 属性，绝不增删/替换 React 管理的子节点（修复 tab 点击后选中态丢失）；
         计数以 .work-order-status-option::after 的 attr(data-dwo-count) 呈现 */
        Array.prototype.forEach.call(items, function (it) {
          var opt = it.querySelector('.work-order-status-option');
          if (!opt || !opt.dataset.dwoBase) return;
          var base = opt.dataset.dwoBase;
          var n = counts[base] !== undefined ? counts[base] : 0;
          var want = String(n);
          if (opt.dataset.dwoCount !== want) opt.dataset.dwoCount = want;
        });
      }
    );
  }

  function syncAll() {
    injectStyle();
    try {
      syncModalPipes();
    } catch (error) {
      /* 忽略 */
    }
    try {
      syncTabCounts();
    } catch (error) {
      /* 忽略 */
    }
    try {
      syncModelToolbar();
    } catch (error) {
      /* 忽略 */
    }
    try {
      tuneCanvasBandBtns();
    } catch (error) {
      /* 忽略 */
    }
  }

  function schedule() {
    try {
      syncAll();
    } catch (error) {
      /* 单次同步失败不阻断后续 */
    }
  }

  function start() {
    syncAll();
    var observing = false;
    var observer = new MutationObserver(function () {
      if (observing) return;
      observing = true;
      try {
        schedule();
      } finally {
        observer.takeRecords();
        observing = false;
      }
      /* React 可能在同一轮提交后继续重建节点，补做一次延迟同步。 */
      window.clearTimeout(start.followUp);
      start.followUp = window.setTimeout(function () {
        try {
          syncAll();
        } catch (error) {
          /* 忽略 */
        }
      }, 80);
    });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    /* 视口宽度变化时重算工具条钉住宽度。 */
    window.addEventListener('resize', function () {
      try {
        syncAll();
      } catch (error) {
        /* 忽略 */
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();

/* 工艺路线页按 大界橙色设计规范v2.0 §12.2 整体重建：左栏 426 排产卡骨架 + 右侧甘特卡/工单表卡
   结构尺寸颜色 1:1 抄规范；左卡点击联动 React 树选中；甘特卡头注入文件夹图标 */
(function () {
  var ICO = {
    folder:
      '<svg width="16" height="14.026" viewBox="0 0 16 14.026" fill="none"><path fill="currentColor" d="M2.5625 1.25913e-07C2.1481 1.25913e-07 1.75067 0.16462 1.45765 0.457646C1.16462 0.750671 1 1.1481 1 1.5625V5.5H1.001L1 5.5625V12.4635C1 12.8779 1.16462 13.2753 1.45765 13.5684C1.75067 13.8614 2.1481 14.026 2.5625 14.026H14.4375C14.8518 14.026 15.2492 13.8614 15.5422 13.5685C15.8352 13.2756 15.9999 12.8783 16 12.464V5.5625C16 5.5415 15.9995 5.52067 15.9985 5.5H16V3.5685C16 3.1541 15.8354 2.75667 15.5424 2.46365C15.2493 2.17062 14.8519 2.006 14.4375 2.006H8.944C8.7945 2.006 8.6515 1.947 8.546 1.8415L7.3075 0.604C7.1161 0.412434 6.88881 0.260484 6.63863 0.156844C6.38845 0.053203 6.1203 -9.45499e-05 5.8495 1.25913e-07H2.5625ZM15 4.1045C14.8206 4.03506 14.6299 3.99963 14.4375 4H2.5625C2.37014 3.99963 2.17939 4.03506 2 4.1045V1.5625C2 1.252 2.252 1 2.5625 1H5.8495C6.1315 1 6.4015 1.112 6.6005 1.311L7.839 2.549C8.132 2.8415 8.529 3.006 8.944 3.006H14.4375C14.7485 3.006 15 3.258 15 3.5685V4.1045ZM2 5.5625C2 5.252 2.252 5 2.5625 5H14.4375C14.7485 5 15 5.252 15 5.5625V12.4635C15 12.7745 14.7485 13.026 14.4375 13.026H2.5625C2.4134 13.026 2.2704 12.9668 2.16493 12.8614C2.05945 12.756 2.00013 12.6131 2 12.464V5.5625Z"/></svg>',
    trash:
      '<svg width="15" height="16.25" viewBox="0 0 15 16.25" fill="none"><path fill="currentColor" d="M15 3.28125H13.9062V14.2188C13.9062 14.5086 13.7909 14.7872 13.5859 14.9922C13.3808 15.1972 13.1025 15.3125 12.8125 15.3125H4.0625C3.7725 15.3125 3.49416 15.1972 3.28906 14.9922C3.08412 14.7872 2.96884 14.5086 2.96875 14.2188V3.28125H1.875V2.1875H15V3.28125ZM4.0625 14.2188H12.8125V3.28125H4.0625V14.2188ZM7.34375 12.0312H6.25V5.46875H7.34375V12.0312ZM10.625 12.0312H9.53125V5.46875H10.625V12.0312ZM10.625 1.09375H6.25V0H10.625V1.09375Z"/></svg>',
    edit: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M11.3 2.2L13.8 4.7L5.5 13H3V10.5L11.3 2.2Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M9.8 3.7L12.3 6.2" stroke="currentColor" stroke-width="1.2"/></svg>',
    eye: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M1.5 8C2.8 4.8 5.2 3 8 3C10.8 3 13.2 4.8 14.5 8C13.2 11.2 10.8 13 8 13C5.2 13 2.8 11.2 1.5 8Z" stroke="currentColor" stroke-width="1.2"/><circle cx="8" cy="8" r="2.2" stroke="currentColor" stroke-width="1.2"/></svg>',
    plus: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M8 2.5V13.5M2.5 8H13.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>',
    up: '<svg width="11" height="11" viewBox="0 0 1024 1024" fill="currentColor"><path d="M858.9 689L530.5 308.2c-9.4-10.9-27.5-10.9-37 0L165.1 689c-12.2 14.2-1.2 35 18.5 35h656.8c19.7 0 30.7-20.8 18.5-35z"/></svg>',
    down: '<svg width="11" height="11" viewBox="0 0 1024 1024" fill="currentColor"><path d="M840.4 300H183.6c-19.7 0-30.7 20.8-18.5 35l328.4 380.8c9.4 10.9 27.5 10.9 37 0L858.9 335c12.2-14.2 1.2-35-18.5-35z"/></svg>',
  };

  var GC =
    'body .preview-mode .content-grid-canvas:not(:has(.work-order-views)):not(:has(> [data-container-id="cscec-widget-2"])):not(.dwo-model-merged):not(:has([data-container-id="production-monitor-scene"])):not(:has([data-container-id="production-statistics-dashboard"])):not(:has([data-container-id="cscec-widget-91"])):has(> [data-container-id="routes-structure-tree"]):has(.ant-tree):has(.route-set-toolbar):has(.canvas-tree-content):has([data-container-id="routes-title"]):has([data-container-id="route-operation-steps-table"]):has([data-container-id="production-routes-table"])';

  var CSS = [
    /* ── 首帧防闪：overlay 未建前隐藏左栏原始内容（旧版树/旧卡头），只露 #F5F5F5 卡壳；
       overlay(.dj-plk-inner) 一出现选择器自动失效、内容恢复，杜绝旧版样式闪现 ── */
    '[data-container-id="routes-structure-tree"]:not(:has(.dj-plk-inner)) > *{visibility:hidden!important;}',
    /* ── 画布骨架：左栏 426 + gap 8，右两卡贴规范圆角与定高 ── */
    GC +
      '{grid-template-columns:366px minmax(0,1fr)!important;grid-template-rows:56px auto minmax(212px,1fr)!important;column-gap:8px!important;row-gap:0!important;}',
    GC +
      ':not(#dj-plk-w2) > .grid-container.grid-container[data-container-id="routes-structure-tree"]{background:#F5F5F5!important;border:1px solid #F0F0F0!important;border-radius:12px 0 0 12px!important;box-sizing:border-box!important;position:relative!important;overflow:hidden!important;}',
    GC +
      ' > .grid-container.grid-container[data-container-id="route-operation-steps-table"]{background:#FFF!important;border:1px solid #F0F0F0!important;border-bottom:none!important;border-radius:0 12px 0 0!important;grid-row:2!important;height:auto!important;max-height:none!important;min-height:0!important;overflow:hidden!important;margin:0!important;}',
    /* 流程卡紧凑贴合内容：高度由 --dj-plk-flow-h（首次渲染量取）锁死，拖拽节点只在画布区内部滚动，卡片与表格几何恒定 */
    GC +
      ' [data-container-id="route-operation-steps-table"] .container-business-content{height:auto!important;max-height:none!important;overflow:hidden!important;overflow-x:hidden!important;}',
    GC +
      ' [data-container-id="route-operation-steps-table"] .route-set-table.route-operation-steps{height:auto!important;max-height:none!important;}',
    GC +
      ' [data-container-id="route-operation-steps-table"] .route-set-table.route-operation-steps > div:not(.route-set-toolbar){height:var(--dj-plk-flow-h,360px)!important;max-height:none!important;overflow-y:auto!important;overflow-x:hidden!important;}',
    /* ── 流程图视觉（仅工艺路线页流程容器内生效）：画布点阵背景 + 节点卡按图一重构 ── */
    GC +
      ' [data-container-id="route-operation-steps-table"] .route-set-table.route-operation-steps > div:not(.route-set-toolbar){background-color:#FAFAFA!important;background-image:radial-gradient(#E5E5E5 1px,transparent 1px)!important;background-size:22px 22px!important;background-position:11px 11px!important;}',
    '[data-container-id="route-operation-steps-table"] .route-operation-card{background:#FFF!important;border:1px solid #000000!important;z-index:2!important;border-radius:8px!important;box-shadow:0 2px 4px rgba(0,0,0,.04)!important;padding:8px 12px 8px 42px!important;display:flex!important;align-items:center!important;}',
    '[data-container-id="route-operation-steps-table"] .route-operation-card strong{font-size:14px!important;line-height:26px!important;font-weight:500!important;color:rgba(0,0,0,.85)!important;}',
    '[data-container-id="route-operation-steps-table"] .route-operation-card .plk-fico{position:absolute!important;left:9px!important;top:50%!important;transform:translateY(-50%)!important;width:26px!important;height:26px!important;background-size:contain!important;background-repeat:no-repeat!important;background-position:center!important;pointer-events:none!important;flex:0 0 auto!important;}',
    /* ── 节点卡唯一常驻橙色元素：右上角小圆弧（r8 与卡片圆角一致，贴角 -1/-1，无投影） ── */
    '[data-container-id="route-operation-steps-table"] .route-operation-card::after{content:""!important;position:absolute!important;top:-1px!important;right:-1px!important;width:12px!important;height:12px!important;border-top:3px solid #EE6402!important;border-right:3px solid #EE6402!important;border-top-right-radius:8px!important;z-index:3!important;pointer-events:none!important;}',
    /* ── 选中/悬停橙描边（用户确认保留）+ 轻橙投影 ── */
    '[data-container-id="route-operation-steps-table"] .route-operation-card:hover{border-color:#EE6402!important;box-shadow:0 2px 6px rgba(238,100,2,.12)!important;}',
    GC +
      ' > [data-container-id="route-operation-steps-table"] .container-business-content{overflow-y:auto!important;overflow-x:hidden!important;}',
    GC +
      ' > .grid-container.grid-container[data-container-id="production-routes-table"]{background:#FFF!important;border:1px solid #F0F0F0!important;border-radius:0 0 12px 0!important;grid-row:3!important;height:auto!important;max-height:none!important;min-height:212px!important;align-self:stretch!important;overflow:hidden!important;margin:0!important;}',

    /* ── 左栏内层：#F5F5F5 覆盖层（原树保留在底层供联动） ── */
    '.dj-plk-inner:not(#dj-plk-w3):not(#dj-plk-w4){position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;background:#F5F5F5!important;padding:10px 0 8px;box-sizing:border-box;overflow:hidden;}',

    /* ── 卡头 45：同图纸管理「文件目录」——标题左/按钮右两端对齐、pad 0 16、投影 0 2px 4px rgba(0,0,0,.13) 无底边框 ── */
    '.plk-tools{display:flex;align-items:center;justify-content:space-between;gap:8px;height:45px;padding:0 16px;width:361px;box-sizing:border-box;flex:0 0 auto;box-shadow:0 2px 4px rgba(0,0,0,.13);}',
    /* 标题「路线列表」：16/500/.85（原文件夹图标已按需求删除） */
    '.plk-count{font-size:16px;line-height:24px;font-weight:500;color:rgba(0,0,0,.85);white-space:nowrap;display:inline-flex;align-items:center;flex:1 1 auto;min-width:0;}',
    /* 「新建」描边幽灵按钮：白底 / #EE6402 文字+1px 边框 / r4 / h28 / pad 0 12 / fs12 / 加号 12px（.dj-add 点击行为不变） */
    '.plk-tools .dj-add{height:28px!important;min-height:28px!important;padding:0 12px!important;font-size:12px!important;background:#FFF!important;border:1px solid #EE6402!important;color:#EE6402!important;border-radius:4px!important;flex:none!important;}',
    '.plk-tools .dj-add svg{width:12px!important;height:12px!important;}',
    '.plk-tools .dj-add:hover{background:#FFF7E6!important;border-color:#EE6402!important;color:#EE6402!important;}',

    /* ── 卡片流：421 宽 gap 8，卡 400×140 #D9D9D9 r8 投影 ── */
    '.plk-cards{display:flex;flex-direction:column;gap:8px;width:361px;margin-top:8px;padding-left:10px;box-sizing:border-box;flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;scrollbar-width:thin;scrollbar-color:#D9D9D9 transparent;}',
    '.plk-cards::-webkit-scrollbar{width:8px;}',
    '.plk-cards::-webkit-scrollbar-thumb{background:#D9D9D9;border-radius:4px;}',
    '.plk-cards::-webkit-scrollbar-track{background:transparent;}',
    '.plk-card{flex:0 0 auto;box-sizing:border-box;display:flex;flex-direction:column;width:340px;min-height:0;background:#fff;border:1px solid #D9D9D9;border-radius:8px;box-shadow:0 2px 4px rgba(0,0,0,.04);cursor:pointer;transition:border-color .15s,background .15s;}',
    '.plk-card:not(.on):hover{background:#FAFAFA;border-color:#D9D9D9;}',
    '.plk-card.on{background:#FFF7E6;border-color:#EE6402;}',

    /* ── 卡头 48：文件夹图标 + 标签 + 编号 + 垃圾桶(hover) ── */
    '.plk-hd{display:flex;align-items:center;gap:6px;height:48px;padding:0 13px 0 16px;border-bottom:1px solid #F0F0F0;}',
    '.plk-info{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:6px;}',
    '.plk-folder{flex:0 0 auto;display:inline-flex;color:#000;}',
    '.plk-card.on .plk-folder{color:#EE6402;}',
    '.plk-k{flex:0 0 auto;font-size:14px;line-height:24px;font-weight:500;color:rgba(0,0,0,.5);white-space:nowrap;}',
    '.plk-no{flex:0 0 auto;font-size:14px;line-height:24px;font-weight:500;color:rgba(0,0,0,.85);white-space:nowrap;}',
    '.plk-hd .plk-cell{display:inline-flex;align-items:center;gap:9px;min-width:0;}',
    '.plk-hd .plk-cell+.plk-cell{margin-left:2px;}',
    '.plk-nm{flex:0 1 auto;min-width:0;font-size:14px;line-height:24px;font-weight:500;color:rgba(0,0,0,.85);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '.plk-acts{flex:0 0 40px;width:40px;display:flex;align-items:center;justify-content:flex-end;}',
    '.plk-trash{flex:0 0 auto;position:relative;width:15px;height:16.25px;display:inline-flex;align-items:center;justify-content:center;border-radius:2px;color:rgba(0,0,0,.85);opacity:0;pointer-events:none;cursor:pointer;transition:opacity .12s,background .12s,color .12s;}',
    /* ── 删除 tooltip：按规范 v2 统一 Tooltip（#404040 实色/白字14/22、r2、6 8、投影、8×4 三角、距触发件 4px、延迟 .12s），左侧弹出避让 .plk-cards 纵向裁切 ── */
    '.plk-trash::after{content:"删除";position:absolute;right:calc(100% + 12px);top:50%;transform:translateY(-50%);background:#404040;color:#FFF;font-size:14px;line-height:22px;padding:6px 8px;border-radius:2px;box-shadow:0 2px 4px rgba(0,0,0,.15);white-space:nowrap;opacity:0;pointer-events:none;z-index:1070;transition:opacity .12s;}',
    '.plk-trash::before{content:"";position:absolute;right:calc(100% + 4px);top:50%;transform:translateY(-50%);border-top:2px solid transparent;border-bottom:2px solid transparent;border-left:8px solid #404040;opacity:0;pointer-events:none;z-index:1070;transition:opacity .12s;}',
    '.plk-trash:hover::after,.plk-trash:hover::before{opacity:1;transition-delay:.12s;}',
    '.plk-card:hover .plk-trash,.plk-card.on .plk-trash{opacity:1;pointer-events:auto;}',
    '.plk-trash:hover{background:#FFF1F0;color:#F5222D;}',

    /* ── 卡头内字段对（编号+名称紧邻），字段行已按需求整块删除 ── */
    '.plk-cell{display:inline-flex;align-items:center;gap:9px;flex:0 0 auto;min-width:0;}',

    /* ── 卡底 50：按钮右对齐 24 高 ── */
    '.plk-foot{flex:none;display:flex;align-items:flex-end;justify-content:flex-end;gap:8px;height:50px;padding:0 18px 12px;margin-top:auto;}',
    '.plk-ibtn{width:auto;height:24px;display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:0 8px;border-radius:4px;cursor:pointer;flex:none;background:#fff;border:1px solid #D9D9D9;color:rgba(0,0,0,.85);font-size:12px;transition:all .15s ease;user-select:none;font-family:inherit;}',
    '.plk-ibtn:hover{border-color:#EE6402;color:#EE6402;}',
    '.plk-ibtn.primary{background:#EE6402;border-color:#EE6402;color:#fff;}',
    '.plk-ibtn.primary:hover{background:#FF7A45;border-color:#FF7A45;}',
    '.plk-ibtn.primary:active{background:#D46B08;border-color:#D46B08;}',
    '.plk-ibtn svg{display:block;flex:0 0 auto;}',
    '.plk-ibtn-txt{font-size:12px;line-height:1;white-space:nowrap;}',

    /* ── 工序表单卡（上卡）卡头 54 吸顶 ── */
    GC +
      ' [data-container-id="route-operation-steps-table"] .route-set-toolbar.route-set-toolbar{height:45px!important;min-height:45px!important;flex:0 0 45px!important;padding:0 17px!important;gap:8px!important;position:sticky!important;top:-6px!important;background:#FFF!important;z-index:2!important;display:flex!important;align-items:center!important;border-bottom:1px solid #F0F0F0!important;background:#FFF!important;box-sizing:border-box!important;margin:0!important;border-radius:0!important;}',
    '[data-container-id="route-operation-steps-table"] .route-set-toolbar .plk-folder{color:#000!important;flex:0 0 auto!important;}',
    '[data-container-id="route-operation-steps-table"] .route-set-toolbar > .route-set-title,[data-container-id="route-operation-steps-table"] .route-set-toolbar > span{font-size:14px!important;line-height:24px!important;}',
    '[data-container-id="route-operation-steps-table"] .route-set-toolbar > span:not(.plk-folder):not([class*="btn"]),[data-container-id="route-operation-steps-table"] .route-set-toolbar > .route-set-name{color:rgba(140,140,140,.85)!important;font-weight:500!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;}',
    '[data-container-id="route-operation-steps-table"] .route-set-toolbar .ant-btn-primary{height:24px!important;min-height:24px!important;padding:0 8px!important;border-radius:4px!important;font-size:12px!important;background:#EE6402!important;border-color:#EE6402!important;color:#FFF!important;box-shadow:none!important;line-height:1!important;display:inline-flex!important;align-items:center!important;transition:background .15s,border-color .15s!important;}',
    '[data-container-id="route-operation-steps-table"] .route-set-toolbar .ant-btn-primary:hover{background:#FF7A45!important;border-color:#FF7A45!important;}',
    '[data-container-id="route-operation-steps-table"] .route-set-toolbar .ant-btn-primary:active{background:#D46B08!important;border-color:#D46B08!important;}',

    /* ── 工单表卡（下卡）：th54 #FAFAFA / td46 / 行线 #F0F0F0 / hover #FFF7E6 ── */
    '[data-container-id="production-routes-table"] > .container-business-content{height:100%!important;overflow-y:auto!important;overflow-x:hidden!important;display:block!important;background:#FFF!important;}',
    '[data-container-id="production-routes-table"] .ant-table-wrapper{width:100%!important;margin:0!important;}',
    '[data-container-id="production-routes-table"] table{width:100%!important;table-layout:fixed!important;}',
    '[data-container-id="production-routes-table"] colgroup col{width:auto!important;}',
    GC +
      ' [data-container-id="route-operation-steps-table"] .route-set-toolbar.route-set-toolbar strong{font-size:14px!important;line-height:24px!important;font-weight:500!important;color:rgba(0,0,0,.85)!important;}',
    '[data-container-id="production-routes-table"] col.ant-table-cell-scrollbar{width:8px!important;}',
    '[data-container-id="production-routes-table"] thead th.ant-table-cell-scrollbar{width:8px!important;min-width:8px!important;padding:0!important;}',
    '[data-container-id="production-routes-table"] thead th{height:54px!important;padding:0 16px!important;background:#FAFAFA!important;font-weight:500!important;font-size:14px!important;color:rgba(0,0,0,.85)!important;border-bottom:1px solid #F0F0F0!important;position:sticky!important;top:0!important;z-index:2!important;box-sizing:border-box!important;}',
    '[data-container-id="production-routes-table"] thead th:nth-child(1){width:32%!important;}',
    '[data-container-id="production-routes-table"] thead th:nth-child(2){width:26%!important;}',
    '[data-container-id="production-routes-table"] thead th:nth-child(3){width:auto!important;}',
    '[data-container-id="production-routes-table"] thead th:nth-child(4){width:120px!important;min-width:120px!important;max-width:120px!important;padding:0 8px!important;}',
    '[data-container-id="production-routes-table"] .ant-table-tbody > tr.ant-table-measure-row{display:none!important;}',
    '[data-container-id="production-routes-table"] .ant-table-tbody > tr > td{height:46px!important;padding:0 16px!important;font-size:14px!important;color:rgba(0,0,0,.85)!important;background:#FFF!important;border-bottom:1px solid #F0F0F0!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;box-sizing:border-box!important;}',
    '[data-container-id="production-routes-table"] .ant-table-tbody > tr:hover > td{background:#FAFAFA!important;}',
    '[data-container-id="production-routes-table"] .ant-table-tbody > tr > td:last-child{position:sticky!important;right:0!important;width:120px!important;min-width:120px!important;max-width:120px!important;padding:0 8px!important;background:#FFF!important;z-index:1!important;text-overflow:clip!important;}',
    '[data-container-id="production-routes-table"] .ant-table-tbody > tr > td:last-child > span{white-space:nowrap!important;}',
    '[data-container-id="production-routes-table"] .ant-table-tbody > tr:hover > td:last-child{background:#FAFAFA!important;}',

    /* ── 操作列文字按钮：#EE6402 / hover #FF7A45 / 按下 #D46B08，无背景 ── */
    '[data-container-id="production-routes-table"] .ant-table-tbody .ant-btn{background:none!important;border:none!important;box-shadow:none!important;height:auto!important;min-height:0!important;max-height:none!important;padding:0!important;border-radius:0!important;font-size:14px!important;color:#EE6402!important;transition:color .15s!important;}',
    '[data-container-id="production-routes-table"] .ant-table-tbody .ant-btn + .ant-btn{margin-left:8px!important;}',
    '[data-container-id="production-routes-table"] .ant-table-tbody .ant-btn:hover{color:#FF7A45!important;}',
    '[data-container-id="production-routes-table"] .ant-table-tbody .ant-btn:active{color:#D46B08!important;}',

    /* ── 节点/连线/工序列表交互状态（同一套选中与关联规则）──
       选中 dj-sel：浅橙底 #FFF7E6 + 橙描边（选中锚点标识）；上下游链路闭包正常显示；
       链路外节点/连线 dj-dim：30% 透明度（opacity .3）；悬停预览 dj-hl：橙描边 + 关联连线橙色，
       悬停节点/直连邻居/关联连线从调暗中抬起；工序列表行 dj-row-sel 浅橙底（选中行同步） */
    '[data-container-id="route-operation-steps-table"] .route-operation-card.dj-hl{border-color:#EE6402!important;box-shadow:0 2px 6px rgba(238,100,2,.12)!important;}',
    '[data-container-id="route-operation-steps-table"] .route-operation-card.dj-dim{opacity:.3!important;}',
    '[data-container-id="route-operation-steps-table"] svg path.dj-dim{opacity:.3!important;}',
    '[data-container-id="route-operation-steps-table"] .route-operation-card.dj-sel{background:#FFF7E6!important;border-color:#EE6402!important;}',
    /* 重复 [data-container-id]×6+tbody×2 凑 (0,10,2) 特异性，反压 dajie-v2-global-style 巨型选择器 (0,9,2) 的 !important 背景色（钉列 td:last-child #FFF 也被压住） */
    '[data-container-id="production-routes-table"][data-container-id="production-routes-table"][data-container-id="production-routes-table"][data-container-id="production-routes-table"][data-container-id="production-routes-table"][data-container-id="production-routes-table"] .ant-table-tbody.ant-table-tbody > tr.ant-table-row.dj-row-sel > td{background:#FFF7E6!important;}',
    '[data-container-id="route-operation-steps-table"] svg path.dj-hl{stroke:#EE6402!important;}',
  ].join('\n');

  var st = document.createElement('style');
  st.id = 'dj-route-plk-style';
  st.textContent = CSS;
  document.head.appendChild(st);

  var SCOPE = '[data-container-id="routes-structure-tree"]';
  function $(sel, root) {
    return (root || document).querySelector(sel);
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  }

  function getRoutes() {
    var out = [];
    /* 优先从 React 实时树读取（新增/删除/改名后同步），读不到再回退内嵌快照 */
    try {
      var tree = document.querySelector(SCOPE + ' .ant-tree');
      if (tree) {
        Array.prototype.slice.call(tree.querySelectorAll('.ant-tree-treenode')).forEach(function (n) {
          if (n.style.display === 'none' || n.getAttribute('aria-hidden') === 'true') return;
          var txt = (n.textContent || '').replace(/\s+/g, ' ').trim();
          if (!txt) return;
          var m = txt.match(/^(\S+)\s*(.*)$/);
          if (!m) return;
          out.push({ code: m[1], name: (m[2] || '').trim(), ops: '', opn: 0 });
        });
      }
    } catch (e) {}
    if (out.length) return out;
    try {
      var rows = null;
      (function walk(o) {
        if (rows || !o || typeof o !== 'object') return;
        if (o.id === 'mes-routes' && o.data && o.data.rows) {
          rows = o.data.rows;
          return;
        }
        if (Array.isArray(o)) {
          for (var i = 0; i < o.length; i++) walk(o[i]);
        } else {
          for (var k in o) walk(o[k]);
        }
      })(window.__MES_EMBEDDED_PROJECT__);
      (rows || []).forEach(function (r) {
        var code = String(r[0] || ''),
          name = String(r[1] || ''),
          ops = '';
        for (var i = 0; i < r.length; i++) {
          if (String(r[i]).indexOf('|') >= 0) {
            ops = String(r[i]);
            break;
          }
        }
        if (code) out.push({ code: code, name: name, ops: ops, opn: ops ? ops.split('|').length : 0 });
      });
    } catch (e) {}
    return out;
  }

  function routeCardHtml(r) {
    return (
      '<div class="plk-card sched" data-code="' +
      esc(r.code) +
      '">' +
      '<div class="plk-hd"><div class="plk-info"><span class="plk-folder">' +
      ICO.folder +
      '</span>' +
      '<span class="plk-cell"><span class="plk-k">工艺路线</span><span class="plk-no">' +
      esc(r.code) +
      '</span></span>' +
      '<span class="plk-cell"><span class="plk-nm">' +
      esc(r.name) +
      '</span></span></div>' +
      '<span class="plk-acts"><span class="plk-trash" role="button" aria-label="删除">' +
      ICO.trash +
      '</span></span></div>' +
      '<div class="plk-foot"><button type="button" class="plk-ibtn">' +
      ICO.edit +
      '<span class="plk-ibtn-txt">编辑</span></button></div>' +
      '</div>'
    );
  }

  function buildStage() {
    var stage = $(SCOPE);
    if (!stage || stage.querySelector('.dj-plk-inner')) return;
    var routes = getRoutes();
    var cardsHtml = routes.map(routeCardHtml).join('');
    var inner = document.createElement('div');
    inner.className = 'dj-plk-inner';
    inner.innerHTML =
      '<div class="plk-tools"><span class="plk-count">路线列表</span>' +
      '<button type="button" class="plk-ibtn dj-add">' +
      ICO.plus +
      '<span class="plk-ibtn-txt">新建工艺路线</span></button></div>' +
      '<div class="plk-cards">' +
      cardsHtml +
      '</div>';
    stage.appendChild(inner);
    inner.addEventListener('click', function (e) {
      var t = e.target;
      /* 就绪轮询（40ms 一拍，上限 3s）：编辑链 / 删除链共用 */
      function waitReady(fn, cb, cap) {
        var t0 = Date.now();
        (function tick() {
          var v = null;
          try {
            v = fn();
          } catch (err) {
            /* 忽略 */
          }
          if (v) {
            cb(v);
            return;
          }
          if (Date.now() - t0 > (cap || 3000)) return;
          setTimeout(tick, 40);
        })();
      }
      /* 删除链：选中树节点 → 打开节点下拉 → 点「删除」菜单项，
         复用应用内完整链路（引用校验拦截弹窗 → 确认删除弹窗 → 删除路线+工序步骤 → 选中第一条剩余路线 → toast），不可能绕过弹窗 */
      var trash = t.closest('.plk-trash');
      if (trash) {
        e.stopPropagation();
        var dcard = trash.closest('.plk-card');
        var dcode = dcard ? dcard.getAttribute('data-code') : '';
        if (dcode) {
          selectRoute(dcode);
          waitReady(
            function () {
              var node = document.querySelector(SCOPE + ' .ant-tree-treenode-selected');
              if (!node || node.textContent.indexOf(dcode) < 0) return null;
              return node.querySelector('.ant-dropdown-trigger') || node.querySelector('[class*="dropdown"]');
            },
            function (trig) {
              trig.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
              waitReady(
                function () {
                  var items = document.querySelectorAll(
                    '.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item'
                  );
                  for (var i = 0; i < items.length; i++) {
                    if (items[i].textContent.trim() === '删除') return items[i];
                  }
                  return null;
                },
                function (item) {
                  item.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
                },
                3000
              );
            },
            3000
          );
        }
        return;
      }
      var add = t.closest('.dj-add');
      if (add) {
        e.stopPropagation();
        /* 原旧版 .dw-route-new 已不存在，改为触发「新增工艺路线」表面按钮 */
        var ob =
          document.querySelector('[data-container-id="routes-actions"] button') ||
          document.querySelector('[data-container-id="routes-actions"] .ant-btn');
        if (ob) ob.click();
        return;
      }
      var ibtn = t.closest('.plk-ibtn:not(.primary)');
      if (ibtn) {
        e.stopPropagation();
        var ecard = ibtn.closest('.plk-card');
        var code = ecard ? ecard.getAttribute('data-code') : '';
        var enm = ecard ? (ecard.querySelector('.plk-nm') || {}).textContent || '' : '';
        selectRoute(code);
        waitReady(
          function () {
            var node = document.querySelector(SCOPE + ' .ant-tree-treenode-selected');
            if (!node || node.textContent.indexOf(code) < 0) return null;
            return node.querySelector('.ant-dropdown-trigger') || node.querySelector('[class*="dropdown"]');
          },
          function (trig) {
            trig.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
            waitReady(
              function () {
                var items = document.querySelectorAll(
                  '.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item'
                );
                for (var i = 0; i < items.length; i++) {
                  if (items[i].textContent.trim() === '修改') return items[i];
                }
                return null;
              },
              function (item) {
                item.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
                waitReady(
                  function () {
                    return document.querySelector(
                      '.ant-modal:not(.ant-modal-hidden) .ant-modal-title, [class*="modal"]:not([class*="hidden"]) [class*="title"]'
                    );
                  },
                  function (mt) {
                    if (mt && mt.textContent.indexOf('编辑工艺路线') >= 0 && mt.textContent.indexOf(code) < 0) {
                      mt.textContent = '编辑工艺路线 ' + code + ' ' + enm.trim();
                    }
                  },
                  3000
                );
              },
              3000
            );
          },
          3000
        );
        return;
      }
      var card = t.closest('.plk-card');
      if (card) {
        inner.querySelectorAll('.plk-card').forEach(function (c) {
          c.classList.toggle('on', c === card);
        });
        selectRoute(card.getAttribute('data-code'));
      }
    });
  }

  function selectRoute(code) {
    var tree = $(SCOPE + ' .ant-tree');
    if (!tree) return;
    var list = tree.querySelectorAll('.ant-tree-node-content-wrapper');
    for (var i = 0; i < list.length; i++) {
      if (list[i].textContent.indexOf(code) >= 0) {
        list[i].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
        [60, 180, 420].forEach(function (t) {
          window.setTimeout(fastSync, t);
        });
        return;
      }
    }
  }

  function syncCards() {
    var inner = document.querySelector('.dj-plk-inner');
    var tree = document.querySelector(SCOPE + ' .ant-tree');
    if (!inner || !tree) return;
    var holder = inner.querySelector('.plk-cards');
    if (!holder) return;
    var nodes = Array.prototype.slice.call(tree.querySelectorAll('.ant-tree-treenode'));
    var routes = [];
    nodes.forEach(function (n) {
      if (n.style.display === 'none' || n.getAttribute('aria-hidden') === 'true') return;
      var txt = (n.textContent || '').replace(/\s+/g, ' ').trim();
      if (!txt) return;
      var m = txt.match(/^(\S+)\s*(.*)$/);
      if (!m) return;
      routes.push({
        code: m[1],
        name: (m[2] || '').trim(),
        selected: n.classList.contains('ant-tree-treenode-selected'),
      });
    });
    if (!routes.length) return;
    var existing = {};
    Array.prototype.slice.call(holder.querySelectorAll('.plk-card')).forEach(function (c) {
      existing[c.getAttribute('data-code')] = c;
    });
    var wanted = {};
    routes.forEach(function (r) {
      wanted[r.code] = true;
      var card = existing[r.code];
      if (!card) {
        var tmp = document.createElement('div');
        tmp.innerHTML = routeCardHtml(r);
        card = tmp.firstElementChild;
        if (!card) return;
        holder.appendChild(card);
      }
      var nm = card.querySelector('.plk-nm');
      if (nm && nm.textContent !== r.name) nm.textContent = r.name;
      card.style.display = '';
      card.classList.toggle('on', !!r.selected);
    });
    Object.keys(existing).forEach(function (code) {
      if (!wanted[code] && existing[code].parentNode) existing[code].parentNode.removeChild(existing[code]);
    });
  }

  function dressGantt() {
    var tb = document.querySelector('[data-container-id="route-operation-steps-table"] .route-set-toolbar');
    if (tb && !tb.querySelector('.plk-folder')) {
      tb.insertAdjacentHTML('afterbegin', '<span class="plk-folder">' + ICO.folder + '</span>');
    }

  }

  /* 流程节点 icon：取自生产统计页 6 条产线 icon（语义一致），
     切割→激光切管 顶/底架→顶底架装焊 连接盒/立柱→连接盒立柱装焊 侧墙板→侧端框装焊 蒙皮→蒙皮拼板装焊 总装→总装总焊 */
  var FICO = {
    cut: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none'%3E%3Cpath d='M12 23C18.0751 23 23 18.0751 23 12C23 5.92487 18.0751 1 12 1C5.92487 1 1 5.92487 1 12C1 18.0751 5.92487 23 12 23Z' fill='%23F5F5F5'/%3E%3Cpath d='M15.7156 14.3396H7V18.0093H15.7156' stroke='black' stroke-opacity='.65' stroke-width='.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M17.0001 16.1744C17.0001 17.1878 16.425 18.0093 15.7157 18.0093C15.0063 18.0093 14.4313 17.1878 14.4313 16.1744C14.4313 15.161 15.0063 14.3396 15.7157 14.3396C16.425 14.3396 17.0001 15.161 17.0001 16.1744Z' stroke='black' stroke-opacity='.65' stroke-width='.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M12.5046 9.56891V14.3396M10.6697 7.0001H14.3395L13.6972 9.56891H11.3119L10.6697 7.0001Z' stroke='%23EE6402' stroke-width='.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M10.6697 11.1285L9.75229 10.3946M14.3394 11.1285L15.2569 10.3946' stroke='%23EE6402' stroke-width='.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E",
    frame:
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none'%3E%3Cpath d='M12 23C18.0751 23 23 18.0751 23 12C23 5.92487 18.0751 1 12 1C5.92487 1 1 5.92487 1 12C1 18.0751 5.92487 23 12 23Z' fill='%23F5F5F5'/%3E%3Cpath d='M12 8.00005L19 11.875L12 15.75L5 11.875L12 8.00005Z' stroke='black' stroke-opacity='.65' stroke-width='.75' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M12 10.1528L15.5 11.875L12 13.5972L8.5 11.875L12 10.1528Z' stroke='%23EE6402' stroke-width='.75' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E",
    box: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none'%3E%3Cpath d='M12 23C18.0751 23 23 18.0751 23 12C23 5.92487 18.0751 1 12 1C5.92487 1 1 5.92487 1 12C1 18.0751 5.92487 23 12 23Z' fill='%23F5F5F5'/%3E%3Cpath d='M13.6923 6.00011H16V17.5386H13.6923V6.00011Z' stroke='black' stroke-opacity='.65' stroke-width='.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M11.3846 11.0001H13.6923M11.3846 13.3078H13.6923M6 9.84627H11.3846V14.4617H6V9.84627Z' stroke='black' stroke-opacity='.65' stroke-width='.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M9.53839 12.1539C9.53839 12.6212 9.15955 13 8.69223 13C8.22491 13 7.84608 12.6212 7.84608 12.1539C7.84608 11.6866 8.22491 11.3077 8.69223 11.3077C9.15955 11.3077 9.53839 11.6866 9.53839 12.1539Z' stroke='%23EE6402' stroke-width='.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E",
    side: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none'%3E%3Cpath d='M12 23C18.0751 23 23 18.0751 23 12C23 5.92487 18.0751 1 12 1C5.92487 1 1 5.92487 1 12C1 18.0751 5.92487 23 12 23Z' fill='%23F5F5F5'/%3E%3Cpath d='M10.0499 16.9083L14.15 7.34167' stroke='%23EE6402' stroke-width='.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M10.05 7V17.25M14.15 7V17.25M8 7H16.2V17.25H8V7Z' stroke='%23565656' stroke-width='.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E",
    skin: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none'%3E%3Cpath d='M12 23C18.0751 23 23 18.0751 23 12C23 5.92487 18.0751 1 12 1C5.92487 1 1 5.92487 1 12C1 18.0751 5.92487 23 12 23Z' fill='%23F5F5F5'/%3E%3Cpath d='M9.92309 8.0962V16.5001M7 11.0193H14.3077M7 8.0962H14.3077V16.5001H7V8.0962Z' stroke='black' stroke-opacity='.65' stroke-width='.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M11.7501 7H17.5963V16.5H11.7501V7Z' fill='%23F5F5F5' stroke='%23EE6402' stroke-width='.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M15.8057 9.19233C15.8057 9.41431 15.6257 9.59425 15.4037 9.59425C15.1818 9.59425 15.0018 9.41431 15.0018 9.19233C15.0018 8.97035 15.1818 8.7904 15.4037 8.7904C15.6257 8.7904 15.8057 8.97035 15.8057 9.19233Z' stroke='%23EE6402' stroke-width='1.1' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M15.8058 14.3077C15.8058 14.5296 15.6258 14.7096 15.4038 14.7096C15.1819 14.7096 15.0019 14.5296 15.0019 14.3077C15.0019 14.0857 15.1819 13.9057 15.4038 13.9057C15.6258 13.9057 15.8058 14.0857 15.8058 14.3077Z' stroke='%23EE6402' stroke-width='1.1' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E",
    final:
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none'%3E%3Cpath d='M12 23C18.0751 23 23 18.0751 23 12C23 5.92487 18.0751 1 12 1C5.92487 1 1 5.92487 1 12C1 18.0751 5.92487 23 12 23Z' fill='%23F5F5F5'/%3E%3Cpath d='M6 8.8L12 6L18 8.8V15.6L12 18L6 15.2V8.8Z' stroke='black' stroke-opacity='.65' stroke-width='.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M6 8.79998L12 11.6M12 11.6L18 8.79998M12 11.6V18' stroke='black' stroke-opacity='.65' stroke-width='.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M8.00018 12.4L10.0002 13.2V16.8L8.00018 16V12.4Z' stroke='black' stroke-opacity='.65' stroke-width='.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M12.0001 11.4402L12.4401 12.3602L13.3601 12.8002L12.4401 13.2402L12.0001 14.1602L11.5601 13.2402L10.6401 12.8002L11.5601 12.3602L12.0001 11.4402Z' stroke='%23EE6402' stroke-width='.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E",
  };
  function dressFlowNodes() {
    var flow = document.querySelector('[data-container-id="route-operation-steps-table"]');
    if (!flow) return;
    flow.querySelectorAll('.route-operation-card').forEach(function (n) {
      if (n.hasAttribute('title')) n.removeAttribute('title');
      if (n.querySelector('.plk-fico')) return;
      var t = n.textContent || '';
      var uri = /切割|管材/.test(t)
        ? FICO.cut
        : /顶架|底架/.test(t)
          ? FICO.frame
          : /连接盒|立柱/.test(t)
            ? FICO.box
            : /侧墙板|侧端框/.test(t)
              ? FICO.side
              : /蒙皮/.test(t)
                ? FICO.skin
                : /总装/.test(t)
                  ? FICO.final
                  : null;
      if (!uri) return;
      var i = document.createElement('i');
      i.className = 'plk-fico';
      i.style.backgroundImage = 'url("' + uri + '")';
      n.insertBefore(i, n.firstChild);
    });
  }

  /* ── 节点/连线交互高亮引擎（2026-12-09 链路调暗版）──
     连线 = 流程 SVG 内带 marker-end 的 path（无数据属性，按几何映射节点：
     起点 M = 源节点右缘中点附近，末点 = 目标节点左缘中点附近）；
     点击节点 → 选中锚点 dj-sel 橙标识；以选中节点为源做无向 BFS 得「当前节点+上下游链路」闭包，
     链上节点与连线正常显示，链路外节点/连线统一 30% 透明（dj-dim，opacity .3）；
     悬停工序列表行/节点卡 → 预览（dj-hl 橙描边 + 关联连线橙 + 从调暗中抬起）；
     切换/取消选择即时重建，取消后整体恢复默认显示；按文本 key 追踪，重渲染后自动恢复 */
  var hlActiveKey = null,
    hlHoverKey = null;
  function getFlowSvg() {
    var area = document.querySelector('[data-container-id="route-operation-steps-table"]');
    if (!area) return null;
    var svgs = area.querySelectorAll('svg');
    for (var i = 0; i < svgs.length; i++) {
      if (svgs[i].getBoundingClientRect().width > 200) return svgs[i];
    }
    return null;
  }
  function getNodeKey(n) {
    return (n.textContent || '').trim();
  }
  function findNodeByKey(key) {
    if (!key) return null;
    var area = document.querySelector('[data-container-id="route-operation-steps-table"]');
    if (!area) return null;
    var cards = area.querySelectorAll('.route-operation-card');
    for (var i = 0; i < cards.length; i++) {
      if (getNodeKey(cards[i]) === key) return cards[i];
    }
    return null;
  }
  /* 确保橙色箭头 marker 存在（克隆默认 marker 重着色，默认 marker 不动） */
  function ensureOrangeMarker(svg) {
    if (svg.querySelector('marker[id="dj-arrow-orange"]')) return;
    var m = svg.querySelector('marker');
    if (!m) return;
    var c = m.cloneNode(true);
    c.id = 'dj-arrow-orange';
    var kids = c.querySelectorAll('*');
    for (var i = 0; i < kids.length; i++) {
      kids[i].setAttribute('fill', '#EE6402');
      kids[i].setAttribute('stroke', '#EE6402');
    }
    m.parentNode.appendChild(c);
  }
  /* 计算当前应高亮的连线集合与前后工序邻居：返回 {edges:[path,...], neighbors:[card,...]}
     用 getScreenCTM 把 path 坐标（SVG 用户空间）换算到屏幕空间，任意 viewBox 缩放/容器宽度下都成立；
     起末点按「源节点出边（右缘/下缘/上缘）+ 目标节点入边（左缘/上缘/下缘）」四向匹配，水平竖直布局通吃 */
  function edgesAndNeighbors(node) {
    var svg = getFlowSvg();
    if (!svg || !node) return { edges: [], neighbors: [] };
    var area = svg.closest('[data-container-id]');
    var ctm = svg.getScreenCTM();
    if (!ctm) return { edges: [], neighbors: [] };
    var cards = area.querySelectorAll('.route-operation-card');
    var paths = svg.querySelectorAll('path[marker-end]');
    var edges = [],
      nb = [];
    function toScreen(x, y) {
      var p = svg.createSVGPoint();
      p.x = x;
      p.y = y;
      return p.matrixTransform(ctm);
    }
    for (var j = 0; j < paths.length; j++) {
      var nums = (paths[j].getAttribute('d') || '').match(/-?\d+(?:\.\d+)?/g);
      if (!nums || nums.length < 4) continue;
      var s = toScreen(+nums[0], +nums[1]);
      var e = toScreen(+nums[nums.length - 2], +nums[nums.length - 1]);
      var from = null,
        to = null,
        fromAlt = null,
        toAlt = null;
      for (var k = 0; k < cards.length; k++) {
        var r = cards[k].getBoundingClientRect();
        var cx = r.left + r.width / 2,
          cy = r.top + r.height / 2,
          T = 12;
        /* 源：出边优先（右缘/下缘/上缘），回退：入边（反向布局） */
        if (!from) {
          if (Math.abs(s.x - r.right) < T && Math.abs(s.y - cy) < r.height / 2 + 8) from = cards[k];
          else if (Math.abs(s.y - r.bottom) < T && Math.abs(s.x - cx) < r.width / 2 + 8) from = cards[k];
          else if (Math.abs(s.y - r.top) < T && Math.abs(s.x - cx) < r.width / 2 + 8) from = cards[k];
          else if (Math.abs(s.x - r.left) < T && Math.abs(s.y - cy) < r.height / 2 + 8) fromAlt = fromAlt || cards[k];
        }
        /* 目标：入边优先（左缘/上缘/下缘），回退：出边（反向布局） */
        if (!to) {
          if (Math.abs(e.x - r.left) < T && Math.abs(e.y - cy) < r.height / 2 + 8) to = cards[k];
          else if (Math.abs(e.y - r.top) < T && Math.abs(e.x - cx) < r.width / 2 + 8) to = cards[k];
          else if (Math.abs(e.y - r.bottom) < T && Math.abs(e.x - cx) < r.width / 2 + 8) to = cards[k];
          else if (Math.abs(e.x - r.right) < T && Math.abs(e.y - cy) < r.height / 2 + 8) toAlt = toAlt || cards[k];
        }
      }
      from = from || fromAlt;
      to = to || toAlt;
      if ((from === node || to === node) && (from || to)) {
        edges.push(paths[j]);
        var other = from === node ? to : to === node ? from : null;
        if (other && other !== node && nb.indexOf(other) < 0) nb.push(other);
      }
    }
    return { edges: edges, neighbors: nb };
  }
  function edgesOfNode(node) {
    return edgesAndNeighbors(node).edges;
  }
  /* 按节点 key 找工序列表中的行 */
  function rowKeyFromTable(tr) {
    var tds = tr ? tr.querySelectorAll('td') : [];
    var a = tds[0] ? tds[0].textContent.trim() : '';
    var b = tds[1] ? tds[1].textContent.trim() : '';
    if (a.indexOf(' · ') >= 0) return a;
    if (a && b && b !== '—' && b !== '-' && !/^(编辑|删除|查看)$/.test(b)) return a + ' · ' + b;
    return a;
  }
  function rowsForKeys(keys) {
    var tbl = document.querySelector('[data-container-id="production-routes-table"]');
    if (!tbl || !keys.length) return [];
    var out = [];
    tbl.querySelectorAll('.ant-table-tbody > tr.ant-table-row').forEach(function (tr) {
      var k = rowKeyFromTable(tr);
      if (k && keys.indexOf(k) >= 0) out.push(tr);
    });
    return out;
  }
  /* 应用一套高亮：节点卡 cls + 关联连线橙 + 邻居卡仅橙描边；
     withRows 传列表选中行类名（dj-row-sel）时同步工序列表（同 key 行选中、邻居行橙描边） */
  function applyHl(node, cls, withRows) {
    if (!node) return null;
    node.classList.add(cls);
    var svg = getFlowSvg();
    if (svg) ensureOrangeMarker(svg);
    var res = edgesAndNeighbors(node);
    res.edges.forEach(function (p) {
      p.classList.add('dj-hl');
      p.classList.remove('dj-dim');
      p.setAttribute('marker-end', 'url(#dj-arrow-orange)');
    });
    /* 悬停预览：悬停节点与直连邻居从调暗中抬起（原 dj-nb 邻居橙描边已废弃） */
    node.classList.remove('dj-dim');
    res.neighbors.forEach(function (c) {
      c.classList.remove('dj-dim');
    });
    if (withRows) {
      rowsForKeys([getNodeKey(node)]).forEach(function (tr) {
        tr.classList.add(withRows);
      });
    }
    return res;
  }
  /* 2026-12-09 链路闭包（有向版）：图是 DAG，上下游链路 = 直接祖先闭包 ∪ 直接后代闭包，
     必须按连线方向走（无向可达会把兄弟分支/共父分支也卷进来）；
     复用 edgesAndNeighbors 的几何匹配思路，按 from/to 判方向，任意缩放/拖拽位置下都成立 */
  function chainOf(node) {
    var area = document.querySelector('[data-container-id="route-operation-steps-table"]');
    if (!area || !node) return { nodes: [], edges: [] };
    var svg = getFlowSvg();
    if (!svg) return { nodes: [node], edges: [] };
    var ctm = svg.getScreenCTM();
    if (!ctm) return { nodes: [node], edges: [] };
    var cards = Array.prototype.slice.call(area.querySelectorAll('.route-operation-card'));
    var paths = Array.prototype.slice.call(svg.querySelectorAll('path[marker-end]'));
    function toScreen(x, y) {
      var p = svg.createSVGPoint();
      p.x = x;
      p.y = y;
      return p.matrixTransform(ctm);
    }
    /* 有向邻接：parents[k] = 父节点（连线的 from），children[k] = 子节点（连线的 to） */
    var parents = {},
      children = {};
    cards.forEach(function (c) {
      var k = getNodeKey(c);
      parents[k] = [];
      children[k] = [];
    });
    paths.forEach(function (p) {
      var nums = (p.getAttribute('d') || '').match(/-?\d+(?:\.\d+)?/g);
      if (!nums || nums.length < 4) return;
      var s = toScreen(+nums[0], +nums[1]);
      var e = toScreen(+nums[nums.length - 2], +nums[nums.length - 1]);
      var from = null,
        to = null,
        fromAlt = null,
        toAlt = null;
      for (var k = 0; k < cards.length; k++) {
        var r = cards[k].getBoundingClientRect();
        var cx = r.left + r.width / 2,
          cy = r.top + r.height / 2,
          T = 12;
        if (!from) {
          if (Math.abs(s.x - r.right) < T && Math.abs(s.y - cy) < r.height / 2 + 8) from = cards[k];
          else if (Math.abs(s.y - r.bottom) < T && Math.abs(s.x - cx) < r.height / 2 + 8) from = cards[k];
          else if (Math.abs(s.y - r.top) < T && Math.abs(s.x - cx) < r.height / 2 + 8) from = cards[k];
          else if (Math.abs(s.x - r.left) < T && Math.abs(s.y - cy) < r.height / 2 + 8) fromAlt = fromAlt || cards[k];
        }
        if (!to) {
          if (Math.abs(e.x - r.left) < T && Math.abs(e.y - cy) < r.height / 2 + 8) to = cards[k];
          else if (Math.abs(e.y - r.top) < T && Math.abs(e.x - cx) < r.height / 2 + 8) to = cards[k];
          else if (Math.abs(e.y - r.bottom) < T && Math.abs(e.x - cx) < r.height / 2 + 8) to = cards[k];
          else if (Math.abs(e.x - r.right) < T && Math.abs(e.y - cy) < r.height / 2 + 8) toAlt = toAlt || cards[k];
        }
      }
      from = from || fromAlt;
      to = to || toAlt;
      if (from && to && from !== to) {
        children[getNodeKey(from)].push({ key: getNodeKey(to), node: to, edge: p });
        parents[getNodeKey(to)].push({ key: getNodeKey(from), node: from, edge: p });
      }
    });
    /* 两个单向闭包（不能混合双向走：下游节点的共父分支不属于本节点链路）：
       上游 = 沿 parents 只向上；下游 = 沿 children 只向下；链间连线随遍历收集 */
    var upSeen = {},
      downSeen = {},
      chainNodes = [],
      chainEdges = [];
    var start = getNodeKey(node);
    upSeen[start] = true;
    downSeen[start] = true;
    (function walkUp(k) {
      (parents[k] || []).forEach(function (rel) {
        chainEdges.push(rel.edge);
        if (!upSeen[rel.key]) {
          upSeen[rel.key] = true;
          walkUp(rel.key);
        }
      });
    })(start);
    (function walkDown(k) {
      (children[k] || []).forEach(function (rel) {
        chainEdges.push(rel.edge);
        if (!downSeen[rel.key]) {
          downSeen[rel.key] = true;
          walkDown(rel.key);
        }
      });
    })(start);
    cards.forEach(function (c) {
      var k = getNodeKey(c);
      if (upSeen[k] || downSeen[k]) chainNodes.push(c);
    });
    return { nodes: chainNodes, edges: chainEdges };
  }
  /* 按两个状态 key 重建高亮（重渲染/取消后均由此恢复默认样式）：
     选中态 = 黑底白字橙描边 + 关联连线橙 + 前置/下一工序仅橙描边（节点卡与列表行同步）；
     悬停态 = 关联预览（橙描边 + 连线橙），与选中态独立、可并存 */
  function refreshRouteHl() {
    var area = document.querySelector('[data-container-id="route-operation-steps-table"]');
    if (!area) return;
    /* 清场：恢复默认显示（含上一次的调暗标记） */
    area
      .querySelectorAll(
        '.route-operation-card.dj-hl,.route-operation-card.dj-sel,.route-operation-card.dj-nb,.route-operation-card.dj-dim'
      )
      .forEach(function (n) {
        n.classList.remove('dj-hl', 'dj-sel', 'dj-nb', 'dj-dim');
      });
    area.querySelectorAll('svg path.dj-hl,svg path.dj-dim').forEach(function (p) {
      p.classList.remove('dj-hl', 'dj-dim');
      p.setAttribute('marker-end', 'url(#route-operation-arrow)');
    });
    var tbl = document.querySelector('[data-container-id="production-routes-table"]');
    if (tbl)
      tbl.querySelectorAll('tr.dj-row-sel,tr.dj-row-nb').forEach(function (r) {
        r.classList.remove('dj-row-sel', 'dj-row-nb');
      });
    var sel = findNodeByKey(hlActiveKey);
    if (!sel && hlActiveKey) hlActiveKey = null;
    if (sel) {
      /* 选中锚点橙标识 + 工序列表行同步 */
      sel.classList.add('dj-sel');
      rowsForKeys([hlActiveKey]).forEach(function (tr) {
        tr.classList.add('dj-row-sel');
      });
      /* 链路闭包：当前节点 + 上下游全链正常显示；链路外节点/连线 50% 透明 */
      var chain = chainOf(sel);
      var chainSet = new Set(chain.nodes);
      area.querySelectorAll('.route-operation-card').forEach(function (n) {
        if (!chainSet.has(n)) n.classList.add('dj-dim');
      });
      var edgeSet = new Set(chain.edges);
      var svg = getFlowSvg();
      if (svg)
        svg.querySelectorAll('path[marker-end]').forEach(function (p) {
          if (!edgeSet.has(p)) p.classList.add('dj-dim');
        });
    }
    if (hlHoverKey && hlHoverKey !== hlActiveKey) applyHl(findNodeByKey(hlHoverKey), 'dj-hl');
  }
  function setActiveNode(node) {
    hlActiveKey = node ? getNodeKey(node) : null;
    refreshRouteHl();
  }
  function setHoverNode(node) {
    hlHoverKey = node ? getNodeKey(node) : null;
    refreshRouteHl();
  }
  /* 事件绑定（window 捕获委托：捕获链第一环，应用在 document/body 级的
     stopImmediatePropagation 拦不到——流程区节点会吞 mousedown，body 级监听收不到，
     会导致拖拽守卫拿到残留坐标误判）；拖拽位移 >6px 视为拖拽不算点击 */
  function bindHlEvents() {
    if (bindHlEvents._done) return;
    bindHlEvents._done = true;
    var downPos = null;
    window.addEventListener(
      'pointerdown',
      function (e) {
        downPos = { x: e.clientX, y: e.clientY };
      },
      true
    );
    window.addEventListener(
      'click',
      function (e) {
        var area = e.target.closest('[data-container-id="route-operation-steps-table"]');
        var row = e.target.closest('[data-container-id="production-routes-table"] .ant-table-row');
        /* 点击流程区与工序列表以外区域 → 取消选中 */
        if (!area && !row) {
          if (hlActiveKey) setActiveNode(null);
          return;
        }
        if (downPos && Math.abs(e.clientX - downPos.x) + Math.abs(e.clientY - downPos.y) > 6) return;
        /* 工序列表行点击 = 点击对应节点卡（同一套选中/关联规则）；行内操作按钮不触发 */
        if (row) {
          if (e.target.closest('.ant-btn')) return;
          var key = rowKeyFromTable(row);
          var node = key ? findNodeByKey(key) : null;
          if (node) setActiveNode(hlActiveKey === key ? null : node);
          return;
        }
        var card = e.target.closest('.route-operation-card');
        if (card) setActiveNode(hlActiveKey === getNodeKey(card) ? null : card);
        else if (hlActiveKey) setActiveNode(null);
      },
      true
    );
    var tbl = document.querySelector('[data-container-id="production-routes-table"]');
    var hoverRow = null;
    document.body.addEventListener('mouseover', function (e) {
      /* 悬停节点卡时兜底剥离原生 title tooltip（防渲染后 1s 内未同步） */
      var nc = e.target.closest('.route-operation-card');
      if (nc && nc.hasAttribute('title')) nc.removeAttribute('title');
      if (!tbl) tbl = document.querySelector('[data-container-id="production-routes-table"]');
      if (!tbl || !tbl.contains(e.target)) return;
      var tr = e.target.closest('.ant-table-row');
      if (tr === hoverRow) return;
      hoverRow = tr;
      if (!tr || !tr.classList.contains('ant-table-row')) {
        setHoverNode(null);
        return;
      }
      var key = rowKeyFromTable(tr);
      var area = document.querySelector('[data-container-id="route-operation-steps-table"]');
      if (!area || !key) {
        setHoverNode(null);
        return;
      }
      var cards = area.querySelectorAll('.route-operation-card');
      for (var i = 0; i < cards.length; i++) {
        if (getNodeKey(cards[i]) === key) {
          setHoverNode(cards[i]);
          return;
        }
      }
      setHoverNode(null);
    });
    document.body.addEventListener('mouseout', function (e) {
      if (tbl && tbl.contains(e.target) && !tbl.contains(e.relatedTarget) && hoverRow) {
        hoverRow = null;
        setHoverNode(null);
      }
    });
    /* 调试钩子：控制台可查状态/手动触发 */
    window.__routeHl = {
      state: function () {
        return { active: hlActiveKey, hover: hlHoverKey };
      },
      setActive: setActiveNode,
      setHover: setHoverNode,
      refresh: refreshRouteHl,
    };
  }

  /* 流程卡高度 2026-12-08 定版：固定 360px，不随左侧路线卡片切换变化（切换零抖动）。
     360 = 全部路线画布最大自然高度 332（RT-10）+ 上下边距，任意窗口宽度下内容完整可见；
     fitScale 同步加了 340px 高度钳制，未来更高的路线会自动缩小以完整显示，不会被裁切。
     内容极端超出（如手动拖拽节点到很低）时容器内部滚动兜底。 */
  var flowLockedH = 360;
  function syncFlowH() {
    var card = document.querySelector('[data-container-id="route-operation-steps-table"]');
    if (!card) return;
    if (card.style.getPropertyValue('--dj-plk-flow-h') !== '360px') {
      card.style.setProperty('--dj-plk-flow-h', '360px');
    }
  }

  function syncAll() {
    buildStage();
    syncCards();
    dressGantt();
    dressFlowNodes();
    syncFlowH();
    try {
      refreshRouteHl();
    } catch (e) {
      /* 忽略 */
    }
  }
  /* 点击后的即时反馈同步：只刷新高亮/图标/表格钉列，跳过 buildStage 重建 */
  function fastSync() {
    try {
      syncCards();
    } catch (e) {
      /* 忽略 */
    }
    try {
      dressGantt();
    } catch (e) {
      /* 忽略 */
    }
    try {
      dressFlowNodes();
    } catch (e) {
      /* 忽略 */
    }
    try {
      refreshRouteHl();
    } catch (e) {
      /* 忽略 */
    }
  }

  function boot() {
    syncAll();
    bindHlEvents();
    setTimeout(syncAll, 600);
    /* 防抖 300→60ms：侧边栏点进工艺路线后 overlay 尽快建起，配合首帧防闪规则消除空窗 */
    var mo = new MutationObserver(function () {
      if (mo._t) return;
      mo._t = setTimeout(function () {
        mo._t = null;
        syncAll();
      }, 60);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    setInterval(function () {
      if (!document.hidden) syncAll();
    }, 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

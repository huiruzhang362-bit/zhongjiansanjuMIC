# MES 可维护源码层

## 单一来源与边界

- 当前运行文件为 `../主程序/中建三局主文件.html`。
- 日常修改集中在 `patches/*.js`、`styles/*.css`；每个文件对应 HTML 的一个实际 script/style 块，`manifest.json` 记录原始顺序及 SHA-256。不要同时编辑主 HTML 和这些镜像。
- JSON 镜像 `data/project.json` 供阅读和调试；通用同步工具不回写业务数据。如需变更数据结构，应单独验证。
- 大型打包组件、运行时 Ant Design 样式、内嵌模型资源及 XLSX 库应当视为构建产物。不随意删减、重格式化或重排。
- 历史 `business.css` 聚合镜像与 `styles/external/` 已归档，本次不将 CSS 改为外链；正式 HTML 可以独立使用。

## 工作流

从项目根目录执行：

```sh
node mes-source/tools/sync.mjs --check
# 修改对应 JS/CSS
node mes-source/tools/sync.mjs --dry-run
node mes-source/tools/sync.mjs
node mes-source/tools/sync.mjs --check
```

工具按真实 HTML script/style 元素定位，跳过内嵌资源的 XML/字符串伪标签，保持加载顺序，不依赖偏移阈值或旧文件名。同步前匹配整个 HTML 与块哈希；存在外部改动即拒绝覆盖。只有实际存在变更才创建备份并原子写入。线上、基线、参考页和历史备份禁止作为写入目标。若需对其他 HTML 进行抽取和同步，应建立独立工程副本（避免污染当前镜像清单）。

主 HTML 已被外部修改时：
```sh
node mes-source/tools/extract.mjs
```
抽取只读 HTML；发现未同步的镜像改动或已知块缺失会停止，需要先备份并人工处理，避免吞掉修改。新增/移除 HTML 块应先进行结构变更并更新镜像清单。

## 维护责任

| 内容 | 优先入口 |
| --- | --- |
| 全站列表行状态、列对齐、固定列、滚动 | styles/dj-list-interaction-20261218.css + patches/dajie-table-scrollbar-fix-20261218.js、patches/mes-list-scroll-v416.js |
| 导航与页面结构适配 | patches/dajie-v2-navigation-adapter.js |
| 全局交互样式适配 | patches/dajie-v2-global-adapter.js |
| 提示反馈和树节点选中态 | styles/mes-feedback-tree-v420.css |
| 工序引用、删除校验及记录名称 | patches/dajie-delete-refs-guard.js |
| 工单列表、排期 | patches/dajie-v2-orders-split-adapter.js、patches/dajie-v2-gantt-toolbar-adapter.js |
| 工艺路线 | patches/dj-route-plk-1203.js、styles/dj-route-*.css |
| 生产建模 | patches/dajie-pm-*.js、styles/dajie-pm-*.css（卡片图标与备注由组件首次渲染） |
| IFC 导入归类 | ifc/README.md（专用规则与测试）、styles/mes-list-ifc-nav-v416.css（工作区布局） |
| 兼容旧有视觉规范 | styles/dajie-orange-design-spec-v2.css、styles/dajie-demo-align-style-20261214.css |

各补丁存在 DOM 与时序耦合。优先修改已有共享入口，谨慎移除事件监听器、选择器、定时器及跨模块 CSS 覆盖。没有实测证明的重复规则不能仅凭相似文本删除。

## 回归要求
1. 执行 `node --check` 检查修改的 JS；`node mes-source/tools/test-business-guards.mjs` 核对引用与删除文案；`sync.mjs --check` 核对镜像；`node mes-source/tools/test-maintenance.mjs` 运行隔离副本的同步保护回归。
2. 测试列表操作、hover/选中/禁用状态、横纵滚动、弹窗开启关闭；IFC 运行专用测试。
3. 在目标浏览器和典型分辨率验证，不点击真实业务的提交/删除操作。
4. 发现异常，可从 `assets/备份/历史HTML-前端交付前-V419.tar.gz` 或之后的同步快照恢复对应 HTML，再抽取镜像。历史备份为只读用途；不要在原路径直接编辑。
5. 不清空 localStorage、sessionStorage 或 IndexedDB，避免丢失当前用户业务数据。

#!/usr/bin/env node
/** Legacy experiment is intentionally disabled: production remains self-contained. */
console.error('当前维护流程不再外链化主文件。请使用 extract.mjs 编辑独立样式，再用 sync.mjs 原位回写。如需历史实验代码，请查阅 source-mirror-before-maintenance 归档。');
process.exitCode=1;

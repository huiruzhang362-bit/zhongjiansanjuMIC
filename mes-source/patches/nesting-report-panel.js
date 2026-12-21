
(function () {
  function el(id) { return document.getElementById(id); }
  var currentTask = null;
  var currentFile = null;
  var doneCallback = null;

  function toast(msg) {
    var box = el('nrToast');
    el('nrToastText').textContent = msg;
    box.classList.add('show');
    clearTimeout(box._timer);
    box._timer = setTimeout(function () { box.classList.remove('show'); }, 2600);
  }
  function fmtSize(bytes) {
    if (bytes >= 1048576) return (bytes / 1048576).toFixed(2) + ' MB';
    if (bytes >= 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return bytes + ' B';
  }
  function setFile(file) {
    if (!file) return;
    if (!/\.(xlsx|xls)$/i.test(file.name)) { toast('文件格式不支持，请选择 .xlsx 或 .xls 文件'); return; }
    if (file.size > 20 * 1048576) { toast('文件超过 20 MB，请压缩后再上传'); return; }
    currentFile = file;
    el('nrFileName').textContent = file.name;
    el('nrFileSize').textContent = fmtSize(file.size);
    el('nrFile').classList.add('show');
    el('nrSubmit').disabled = false;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function showError(title, groups) {
    var box = el('nrError');
    box.innerHTML = '<strong>' + esc(title) + '</strong>' + groups.map(function (g) {
      var items = g.items.slice(0, 6).map(esc).join('、');
      return '<div class="nr-error-group">' + esc(g.label) + '（' + g.items.length + ' 项）</div><div class="nr-error-items">' + items + (g.items.length > 6 ? ' 等' : '') + '</div>';
    }).join('');
    box.classList.add('show');
  }
  function reset() {
    el('nrError').classList.remove('show');
    el('nrError').innerHTML = '';
    currentFile = null;
    el('nrInput').value = '';
    el('nrFile').classList.remove('show');
    el('nrSubmit').disabled = true;
  }
  function close() { window.__dajieCloseNestingDialog(el('nrMask')); reset(); }

  function requestClose() {
    if (!currentFile) { close(); return; }
    window.__dajieConfirm({
      title: '离开当前界面',
      content: '已选择排样报告，确定取消导入并离开当前界面吗？',
      cancelText: '继续编辑',
      okText: '确定离开',
      okMessage: '',
      onOk: close
    });
  }

  window.__openNestingReport = function (task, onDone) {
    currentTask = task || null;
    doneCallback = typeof onDone === "function" ? onDone : null;
    el('nrTaskName').textContent = currentTask && currentTask.name ? currentTask.name : '—';
    var product = currentTask && (currentTask.moduleNames || currentTask.products || currentTask.product || currentTask['产品名称']);
    if (Array.isArray(product)) product = product.join('、');
    el('nrTaskProduct').textContent = product || '—';
    reset();
    window.__dajieOpenNestingDialog(el('nrMask'), requestClose);
  };

  el('nrDrop').onclick = function () { el('nrInput').click(); };
  el('nrInput').onchange = function (e) { setFile(e.target.files[0]); };
  ['dragenter', 'dragover'].forEach(function (ev) {
    el('nrDrop').addEventListener(ev, function (e) { e.preventDefault(); el('nrDrop').classList.add('over'); });
  });
  ['dragleave', 'drop'].forEach(function (ev) {
    el('nrDrop').addEventListener(ev, function (e) { e.preventDefault(); el('nrDrop').classList.remove('over'); });
  });
  el('nrDrop').addEventListener('drop', function (e) {
    if (e.dataTransfer && e.dataTransfer.files.length) setFile(e.dataTransfer.files[0]);
  });
  el('nrFileRemove').onclick = reset;
  el('nrClose').onclick = requestClose;
  el('nrCancel').onclick = requestClose;
  el('nrMask').onclick = function (e) { if (e.target === el('nrMask')) requestClose(); };
  el('nrSubmit').onclick = async function () {
    if (!currentFile) return;
    var name = currentTask && currentTask.name ? currentTask.name : '';
    el('nrSubmit').disabled = true;
    el('nrError').classList.remove('show');
    try {
      var buf = await currentFile.arrayBuffer();
      var wb = XLSX.read(buf, { type: 'array' });
      var partSheetName = wb.SheetNames.indexOf("零件信息") !== -1 ? "零件信息" : wb.SheetNames[0];
      var ws = wb.Sheets[partSheetName];
      var rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
      var headIdx = -1, nameIdx = -1;
      for (var i = 0; i < Math.min(rows.length, 20); i++) {
        var idx = rows[i].findIndex(function (v) { return String(v).replace(/\s/g, '').indexOf('零件名') !== -1; });
        if (idx !== -1) { headIdx = i; nameIdx = idx; break; }
      }
      if (nameIdx === -1) throw new Error('未识别“零件名称/零件名”列，请检查排样报告格式');
      function normalizePartName(value) {
        var text = String(value == null ? '' : value).replace(/[\u00a0\u3000]/g, ' ').replace(/\s+/g, ' ').trim();
        // 报告中的“前板 1 / 前板×1 / 前板（1）”均按“前板”参与清单匹配。
        return text.replace(/(?:\s+\d+(?:\.\d+)?\s*[件个根块片套]?|\s*[xX×*]\s*\d+(?:\.\d+)?\s*[件个根块片套]?|\s*[(（]\s*\d+(?:\.\d+)?\s*[)）])$/, '').trim();
      }
      var reportNames = [];
      for (var r = headIdx + 1; r < rows.length; r++) {
        var rawName = String(rows[r][nameIdx] == null ? '' : rows[r][nameIdx]).trim();
        var v = normalizePartName(rawName);
        if (v && reportNames.indexOf(v) === -1) reportNames.push(v);
      }
      if (!reportNames.length) throw new Error('排样报告中没有零件名称数据');
      var taskNames = ((currentTask && currentTask.parts) || []).map(function (p) { return normalizePartName(p.name); }).filter(function (n, i, arr) { return n && arr.indexOf(n) === i; });
      var missing = taskNames.filter(function (n) { return reportNames.indexOf(n) === -1; });
      var extra = reportNames.filter(function (n) { return taskNames.indexOf(n) === -1; });
      if (missing.length || extra.length) {
        var groups = [];
        if (missing.length) groups.push({ label: '套料清单中未匹配（报告缺失）', items: missing });
        if (extra.length) groups.push({ label: '报告中未匹配（不属于本任务）', items: extra });
        showError('上传失败：零件名称未完全匹配', groups);
        el('nrSubmit').disabled = false;
        return;
      }
      window.__nestingReports = window.__nestingReports || {};
      var reportSheets = {};
      wb.SheetNames.forEach(function (sn) { reportSheets[sn] = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: '' }); });
      window.__nestingReports[name] = { fileName: currentFile.name, partIds: (currentTask && currentTask.sourceIds) || [], partNames: reportNames, sheets: reportSheets };
      if (doneCallback && name) doneCallback(name);
      toast('零件名称全部匹配，已导入 ' + (name ? name + ' 的' : '') + '排样报告「' + currentFile.name + '」');
      close();
    } catch (err) {
      showError('上传失败：' + (err && err.message ? err.message : '排样报告解析失败'), []);
      el('nrSubmit').disabled = false;
    }
  };
})();

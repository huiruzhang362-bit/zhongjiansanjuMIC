
(function () {
  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var currentTask = null;
  var doneCallback = null;
  var allMatched = false;
  window.__nestingReports = window.__nestingReports || {};
  window.__moheNestingLinks = window.__moheNestingLinks || {};
  function toast(msg) {
    var box = el('ncToast');
    el('ncToastText').textContent = msg;
    box.classList.add('show');
    clearTimeout(box._timer);
    box._timer = setTimeout(function () { box.classList.remove('show'); }, 2800);
  }
  function close() { window.__dajieCloseNestingDialog(el('ncMask')); }
  window.__openNestingCheck = function (task, onDone) {
    currentTask = task || {};
    doneCallback = typeof onDone === 'function' ? onDone : null;
    var name = currentTask.name || '';
    var report = window.__nestingReports[name];
    var link = window.__moheNestingLinks[name];
    var reportIds = report ? report.partIds || [] : [];
    var moheIds = link ? link.partIds || [] : [];
    var parts = currentTask.parts && currentTask.parts.length ? currentTask.parts : (currentTask.sourceIds || []).map(function (id) { return { id: id, code: id, name: id }; });
    var product = currentTask.moduleNames || [];
    el('ncTaskName').textContent = name || '—';
    el('ncTaskProduct').textContent = [].concat(product).join('、') || '—';
    el('ncSummary').innerHTML = report
      ? '排样报告：<b>' + esc(report.fileName || '已上传') + '</b>，零件 <b>' + parts.length + '</b> 项；魔盒任务：<b>' + esc(link ? link.moheTask : '未关联') + '</b>'
      : '尚未上传排样报告，请先上传排样报告后再进行套料校验。';
    var matched = 0;
    el('ncBody').innerHTML = parts.map(function (p) {
      var inReport = reportIds.indexOf(p.id) !== -1;
      var inMohe = moheIds.indexOf(p.id) !== -1;
      var ok = inReport && inMohe;
      if (ok) matched++;
      return '<tr class="' + (ok ? '' : 'miss') + '">' +
        '<td><input type="checkbox" disabled ' + (ok ? 'checked' : '') + ' /></td>' +
        '<td>' + esc(p.code || p.id) + '</td>' +
        '<td><div class="nc-name" title="' + esc(p.name) + '">' + esc(p.name) + '</div></td>' +
        '<td>' + (inReport ? '<span class="nc-tag">已包含</span>' : '<span class="nc-tag miss">未包含</span>') + '</td>' +
        '<td>' + (inMohe ? '<span class="nc-tag">已套料</span>' : '<span class="nc-tag miss">未查询到</span>') + '</td>' +
        '<td>' + (ok ? '<span class="nc-tag">✓ 已关联</span>' : '<span class="nc-tag miss">遗漏</span>') + '</td></tr>';
    }).join('');
    var missing = parts.length - matched;
    allMatched = !!report && parts.length > 0 && missing === 0;
    el('ncCount').textContent = '共 ' + parts.length + ' 项 · 已关联 ' + matched + ' 项 · 遗漏 ' + missing + ' 项';
    var note = el('ncNote');
    if (!report) { note.className = 'nc-note'; note.textContent = '缺少排样报告，无法验收，不更新套料状态。'; }
    else if (missing > 0) { note.className = 'nc-note'; note.textContent = '魔盒任务中存在 ' + missing + ' 个遗漏零件（未打勾），请重新套料后再次校验，本次不更新状态。'; }
    else { note.className = 'nc-note ok'; note.textContent = '全部零件已在魔盒任务中完成套料并打勾关联，验收通过后更新为「已套料」，允许下发工单。'; }
    el('ncSubmit').disabled = !allMatched;
    window.__dajieOpenNestingDialog(el('ncMask'), close);
  };
  el('ncClose').onclick = close;
  el('ncCancel').onclick = close;
  el('ncMask').onclick = function (e) { if (e.target === el('ncMask')) close(); };
  el('ncSubmit').onclick = function () {
    if (!allMatched || !currentTask) return;
    if (doneCallback) doneCallback(currentTask.name);
    toast('验收通过，' + currentTask.name + ' 已更新为已套料，允许下发工单');
    close();
  };
})();

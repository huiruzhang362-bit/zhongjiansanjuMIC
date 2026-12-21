/* 大界 v2.0 导航 01 适配层：语义图标标识、状态同步、选中父级锁定。 */
(function () {
  'use strict';

  const NAV_ICONS = Object.freeze({
    项目管理: 'project',
    工单管理: 'workorder',
    生产管理: 'production',
    生产可视化: 'visualization',
    系统管理: 'system',
    日志管理: 'logs',
  });

  const NAV_LABELS = Object.keys(NAV_ICONS);
  let persistentActiveChild = '';
  let allowOriginalToggle = false;

  const INITIAL_NAV_CHILDREN = Object.freeze({
    工单管理: ['工单列表', '工单排期'],
    生产管理: ['生产建模', '工序管理', '工艺路线', '产品建模', '班次管理'],
    生产可视化: ['生产监控', '生产统计'],
    系统管理: ['用户管理', '角色权限'],
    日志管理: ['系统日志', '操作日志'],
  });

  /* 只补充标签的视觉语义，不修改业务状态值或原始 class。 */
  const STATUS_TAG_STYLES = Object.freeze({
    未下发: 'geekblue',
    排队中: 'geekblue',
    待处理: 'geekblue',
    待生产: 'geekblue',
    未开始: 'geekblue',
    INFO: 'geekblue',
    已下发: 'processing',
    进行中: 'processing',
    报工中: 'processing',
    已完成: 'success',
    已完工: 'success',
    成功: 'success',
    运行: 'success',
    已异常: 'error',
    异常: 'error',
    ERROR: 'error',
    失败: 'error',
    WARN: 'warning',
    警告: 'warning',
    已暂停: 'purple',
    已撤回: 'default',
    停机: 'default',
    禁用: 'default',
  });

  function activateOriginalNavigation(row, label) {
    const toggle = row.querySelector(':scope > .page-view-toggle');
    if (toggle && (toggle.getAttribute('aria-label') || '').indexOf('展开') === 0) {
      allowOriginalToggle = true;
      toggle.click();
      allowOriginalToggle = false;
    }
    let attempts = 0;
    function selectChild() {
      const list = Array.from(row.parentElement.querySelectorAll(':scope > .sidebar-view-list')).find(function (item) {
        return !item.classList.contains('dajie-initial-nav-list');
      });
      const target =
        list &&
        Array.from(list.querySelectorAll('button')).find(function (button) {
          return button.textContent.replace(/\s+/g, '') === label;
        });
      if (target) {
        target.click();
        return;
      }
      attempts += 1;
      if (attempts < 20) window.setTimeout(selectChild, 25);
    }
    selectChild();
  }

  /* 所有分组始终展开；只有底部“收起导航”可以收缩整个侧栏。 */
  function createInitialExpandedNavigation() {
    const nav = document.querySelector('.layout-side-navigation');
    if (!nav || nav.dataset.dajieInitialReady) return;
    nav.dataset.dajieInitialReady = 'true';
    nav.dataset.dajieInitialAll = 'true';
    nav.querySelectorAll('.navigation-page-row').forEach(function (row) {
      mirrorRowNav(row, 0);
    });
    /* 合成导航镜像业务列表真实文案：用户可能手动修改业务导航文案（如「工单排期」），
       不得用内置文案覆盖；业务列表尚未渲染时先用内置文案立即展开（避免首屏先折叠后展开的延迟），
       业务按钮渲染后由 mirrorRowLabels 持续同步真实文案。 */
    function mirrorRowNav(row, attempt) {
      const main = row.querySelector(':scope > button:first-of-type');
      const label = main && (main.getAttribute('aria-label') || main.textContent).replace(/\s+/g, '');
      const children = INITIAL_NAV_CHILDREN[label];
      if (!children || !row.parentElement) return;
      if (row.parentElement.querySelector(':scope > .dajie-initial-nav-list')) return;
      const list = document.createElement('div');
      list.className = 'sidebar-view-list dajie-initial-nav-list';
      list.setAttribute('aria-label', label + '次页面');
      children.forEach(function (childLabel) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = childLabel;
        button.addEventListener('click', function (event) {
          event.preventDefault();
          event.stopPropagation();
          const shown = button.textContent.replace(/\s+/g, '');
          persistentActiveChild = shown;
          const nav = row.closest('.layout-side-navigation');
          if (nav) nav.dataset.dajieActiveChild = shown;
          syncInitialNavigationSelection();
          activateOriginalNavigation(row, shown);
        });
        list.appendChild(button);
      });
      row.parentElement.appendChild(list);
    }
  }

  /* 业务子按钮渲染后，把合成按钮文案镜像为真实业务文案；渲染前不阻塞展开。 */
  function mirrorRowLabels(row, children) {
    const list = row.parentElement && row.parentElement.querySelector(':scope > .dajie-initial-nav-list');
    if (!list) return;
    const bizList = row.parentElement.querySelector(':scope > .sidebar-view-list:not(.dajie-initial-nav-list)');
    const bizButtons = bizList ? Array.prototype.slice.call(bizList.querySelectorAll(':scope > button')) : [];
    if (bizButtons.length < children.length) return;
    Array.prototype.forEach.call(list.children, function (button, i) {
      const shown = bizButtons[i] && bizButtons[i].textContent.replace(/\s+/g, '');
      if (shown && button.textContent.replace(/\s+/g, '') !== shown) button.textContent = shown;
    });
  }

  function syncInitialNavigationSelection() {
    document.querySelectorAll('.layout-side-navigation[data-dajie-initial-all="true"]').forEach(function (nav) {
      const originalActive = nav.querySelector('.sidebar-view-list:not(.dajie-initial-nav-list) button.active-view');
      if (originalActive && !persistentActiveChild) {
        persistentActiveChild = originalActive.textContent.replace(/\s+/g, '');
        nav.dataset.dajieActiveChild = persistentActiveChild;
      }
      const activeLabel = persistentActiveChild || nav.dataset.dajieActiveChild || '';
      nav.querySelectorAll('.dajie-initial-nav-list button').forEach(function (button) {
        const active = button.textContent.replace(/\s+/g, '') === activeLabel;
        button.classList.toggle('active-view', active);
        button.setAttribute('aria-current', active ? 'page' : 'false');
      });
    });
  }

  function syncNavigation(scope) {
    const root = scope && scope.querySelectorAll ? scope : document;
    root.querySelectorAll('.layout-side-navigation .navigation-page-row').forEach(function (row, index) {
      const main = row.querySelector(':scope > button:first-of-type');
      if (!main) return;

      const textLabel = main.textContent.replace(/\s+/g, '');
      const previousLabel = row.dataset.navLabel || main.getAttribute('aria-label') || '';
      const label = textLabel || previousLabel || NAV_LABELS[index] || '';
      const iconKey = NAV_ICONS[label] || row.dataset.navIcon;
      if (label) row.dataset.navLabel = label;
      if (iconKey) row.dataset.navIcon = iconKey;
      else delete row.dataset.navIcon;

      if (label && main.getAttribute('aria-label') !== label) main.setAttribute('aria-label', label);
      const icon = main.querySelector(':scope > .anticon');
      if (icon) icon.setAttribute('aria-hidden', 'true');

      const nav = row.closest('.layout-side-navigation');
      const collapsed = !!(nav && nav.querySelector(':scope > .navigation-collapse[aria-label="展开导航栏"]'));
      if (collapsed && !INITIAL_NAV_CHILDREN[label]) main.setAttribute('title', label);
      else main.removeAttribute('title');

      const toggle = row.querySelector(':scope > .page-view-toggle');
      const list = row.parentElement && row.parentElement.querySelector(':scope > .sidebar-view-list');
      if (!toggle) return;

      /* R20c：回到久经验证的拦截+合成列表机制（R12–R18 稳定运行），状态为纯数据驱动：
         点击立即翻转 manual 状态，子项显隐与箭头同步切换，无渲染竞态；
         箭头方向由图标直换（向上/向下 chevron）承担 */
      const manualCollapsed = row.dataset.dajieManualCollapsed === '1';
      const synList = row.parentElement && row.parentElement.querySelector(':scope > .dajie-initial-nav-list');
      const hasChildren = !!(synList && synList.querySelector('button'));
      const visibleNow = !manualCollapsed && hasChildren;
      if (synList) synList.style.display = visibleNow ? '' : 'none';
      /* 分组容器高度默认锁 44px：展开时放开为 auto，让子列表参与布局流，
         下方分组随之自然下移，避免子列表溢出重叠（浮层错位的真正来源） */
      const navItem = row.parentElement;
      if (navItem) navItem.style.height = visibleNow ? 'auto' : '';
      toggle.setAttribute('aria-expanded', String(visibleNow));
      toggle.setAttribute('aria-disabled', 'false');
      toggle.classList.toggle('dajie-nav-open', visibleNow);
      toggle.classList.toggle('dajie-nav-closed', !visibleNow);
      /* R21：箭头图形由 CSS 双线 chevron 承担（参考站 antd menu 原生样式），不再替换 SVG */

      /* 业务子按钮渲染后镜像真实文案（不阻塞首次展开） */
      if (synList && INITIAL_NAV_CHILDREN[label]) mirrorRowLabels(row, INITIAL_NAV_CHILDREN[label]);

      if (list) {
        if (!list.id) list.id = 'dajie-nav-children-' + (iconKey || index);
        toggle.setAttribute('aria-controls', list.id);
      } else {
        toggle.removeAttribute('aria-controls');
      }
    });
  }

  /* 持久展开模式下禁用分组手风琴；底部收起按钮仍走原业务逻辑。 */
  document.addEventListener(
    'click',
    function (event) {
      if (!(event.target instanceof Element)) return;
      const mainButton = event.target.closest('.layout-side-navigation .navigation-page-row > button:first-of-type');
      if (mainButton) {
        const nav = mainButton.closest('.layout-side-navigation');
        const label = (mainButton.closest('.navigation-page-row').dataset.navLabel || mainButton.textContent).replace(
          /\s+/g,
          ''
        );
        if (nav && nav.dataset.dajieInitialAll === 'true') {
          if (label === '项目管理') {
            persistentActiveChild = '';
            delete nav.dataset.dajieActiveChild;
            nav
              .querySelectorAll('.sidebar-view-list:not(.dajie-initial-nav-list) button.active-view')
              .forEach(function (button) {
                button.classList.remove('active-view');
              });
          } else if (!mainButton.classList.contains('active') && INITIAL_NAV_CHILDREN[label]) {
            persistentActiveChild = INITIAL_NAV_CHILDREN[label][0];
            nav.dataset.dajieActiveChild = persistentActiveChild;
          }
          syncInitialNavigationSelection();
        }
      }

      const originalChild = event.target.closest(
        '.layout-side-navigation .sidebar-view-list:not(.dajie-initial-nav-list) button'
      );
      if (originalChild) {
        const nav = originalChild.closest('.layout-side-navigation');
        persistentActiveChild = originalChild.textContent.replace(/\s+/g, '');
        nav.dataset.dajieActiveChild = persistentActiveChild;
      }

      const toggle = event.target.closest('.layout-side-navigation .page-view-toggle');
      if (!toggle) return;

      const nav = toggle.closest('.layout-side-navigation');
      if (nav && nav.dataset.dajieInitialAll === 'true' && !allowOriginalToggle) {
        /* R20c：持久展开模式下接管分组箭头——拦截引擎处理，避免重渲染清空我方合成列表状态；
         点击立即翻转折叠状态并同步箭头/子项 */
        event.preventDefault();
        event.stopImmediatePropagation();
        const row = toggle.closest('.navigation-page-row');
        if (row) {
          if (row.dataset.dajieManualCollapsed === '1') delete row.dataset.dajieManualCollapsed;
          else row.dataset.dajieManualCollapsed = '1';
          syncNavigation(nav);
        }
        return;
      }

      const collapsing = (toggle.getAttribute('aria-label') || '').indexOf('收起') === 0;
      const row = toggle.closest('.navigation-page-row');
      const main = row && row.querySelector(':scope > button:first-of-type');
      if (collapsing && main && main.classList.contains('active')) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    true
  );

  /* 仅补充视觉语义与无障碍名称，不修改按钮事件或业务状态。 */
  function syncVisualMetadata() {
    document.querySelectorAll('.preview-mode .canvas-standard-button').forEach(function (button) {
      const label = button.textContent.replace(/\s+/g, '');
      if (label === '返回列表') button.dataset.dajieSecondary = 'true';
      else delete button.dataset.dajieSecondary;
    });

    document.querySelectorAll('.preview-mode .ant-tag').forEach(function (tag) {
      const label = tag.textContent.replace(/\s+/g, '');
      const status = STATUS_TAG_STYLES[label];
      if (status) tag.dataset.dajieStatus = status;
      else if (tag.dataset.dajieStatus) delete tag.dataset.dajieStatus;
    });

    const iconLabels = [
      ['edit', '编辑'],
      ['delete', '删除'],
      ['eye', '查看'],
      ['plus', '新增'],
      ['search', '搜索'],
      ['bell', '通知'],
      ['user', '用户'],
      ['ellipsis', '更多'],
      ['close', '关闭'],
    ];
    document.querySelectorAll('.preview-mode button').forEach(function (button) {
      if (button.textContent.trim()) return;
      const icon = button.querySelector('.anticon');
      if (!icon) return;
      const match = iconLabels.find(function (entry) {
        return Array.from(icon.classList).some(function (name) {
          return name.indexOf('anticon-' + entry[0]) === 0;
        });
      });
      if (match) {
        if (button.getAttribute('aria-label') !== match[1]) button.setAttribute('aria-label', match[1]);
        if (button.getAttribute('title') !== match[1]) button.setAttribute('title', match[1]);
      }
    });

    document.querySelectorAll('.preview-mode .grid-container').forEach(function (card) {
      const title = card.querySelector('.canvas-content-title');
      const isVideo = !!(
        title &&
        /^CAM-\d+/.test(title.textContent.trim()) &&
        card.textContent.indexOf('当前未连接摄像头') >= 0
      );
      if (isVideo) card.dataset.dajieVideoCard = 'true';
      else if (card.dataset.dajieVideoCard) delete card.dataset.dajieVideoCard;
    });
  }

  /* 卡片排版改变时仅校正线段起点，设备端点沿用原图坐标。 */
  let monitorHost;
  const monitorResize = new ResizeObserver(syncMonitorAnchors);
  function syncMonitorAnchors() {
    const host = document.querySelector('.preview-mode .production-monitor');
    if (host !== monitorHost) {
      monitorResize.disconnect();
      monitorHost = host;
      if (host) monitorResize.observe(host);
    }
    if (!host || host.querySelector('.is-editable')) return;
    const frame = host.getBoundingClientRect();
    if (!frame.width || !frame.height) return;
    const cards = host.querySelectorAll('.production-monitor-mini-card');
    const lines = host.querySelectorAll('.production-monitor-lines line');
    host.querySelectorAll('.production-monitor-anchor').forEach(function (anchor, i) {
      const label = '产线连接锚点 ' + (i + 1);
      if (anchor.getAttribute('aria-label') !== label) anchor.setAttribute('aria-label', label);
      if (anchor.title !== label) anchor.title = label;
      if (!cards[i] || !lines[i]) return;
      const card = cards[i].getBoundingClientRect();
      const x = (card.left + card.width / 2 - frame.left) * 100 / frame.width;
      const y = (card.bottom - frame.top) * 100 / frame.height;
      if (lines[i].getAttribute('x1') !== x.toFixed(3)) lines[i].setAttribute('x1', x.toFixed(3));
      if (lines[i].getAttribute('y1') !== y.toFixed(3)) lines[i].setAttribute('y1', y.toFixed(3));
    });
  }

  /* 根据原任务条 left/width 计算每天是否已有排期；不创建、不移动任务。 */
  function syncGanttScheduleCells() {
    document.querySelectorAll('.preview-mode .weekly-schedule-track').forEach(function (track) {
      const bars = Array.from(track.querySelectorAll('.weekly-schedule-bar')).map(function (bar) {
        const left = Number.parseFloat(bar.style.left) || 0;
        const width = Number.parseFloat(bar.style.width) || 0;
        return { left: left, right: left + width };
      });
      const cells = Array.from(track.children).filter(function (cell) {
        return cell.tagName === 'SPAN';
      });
      const dayWidth = 100 / (cells.length || 7);
      cells.forEach(function (cell, index) {
        const dayStart = index * dayWidth;
        const dayEnd = dayStart + dayWidth;
        const scheduled = bars.some(function (bar) {
          return bar.right > dayStart + 0.001 && bar.left < dayEnd - 0.001;
        });
        cell.classList.toggle('is-scheduled', scheduled);
        cell.classList.toggle('is-unscheduled', !scheduled);
        const state = scheduled ? '已排期' : '未排期';
        if (cell.getAttribute('aria-label') !== state) cell.setAttribute('aria-label', state);
      });
    });
  }

  /* 生产资源台账：补充只读详情入口，保留原资源树筛选和页签数据。 */
  function productionResourceContainers() {
    return Array.from(document.querySelectorAll('.preview-mode .canvas-table-content')).filter(function (content) {
      const title = content.querySelector(':scope > .canvas-content-title');
      return title && title.textContent.includes('生产资源台账');
    });
  }

  function selectedResourceLevel(content) {
    const selected = content && content.querySelector('.ant-segmented-item-selected,.ant-segmented-item-selected-text');
    return selected ? selected.textContent.trim() : '资源';
  }

  function resourceRowName(row) {
    const firstCell = row && row.querySelector(':scope > td:first-child');
    if (!firstCell) return '资源';
    const mainText = firstCell.querySelector('.table-composite-text strong');
    return (mainText || firstCell).textContent.trim() || '资源';
  }

  function syncResourceDetailActions() {
    const containers = productionResourceContainers();
    if (
      !containers.some(function (content) {
        return content.getClientRects().length;
      })
    ) {
      closeResourceDetail(true, false);
      return;
    }
    containers.forEach(function (content) {
      const table = content.querySelector('.ant-table');
      const headerRow = table && table.querySelector('thead tr');
      if (!table || !headerRow) return;
      const level = selectedResourceLevel(content);
      const levelSwitch = content.querySelector('.canvas-content-title .ant-segmented');
      if (levelSwitch) levelSwitch.classList.add('dajie-resource-level-switch');

      let header = headerRow.querySelector('[data-dajie-resource-action-header]');
      if (!header) {
        header = document.createElement('th');
        header.className = 'ant-table-cell dajie-resource-action-header';
        header.dataset.dajieResourceActionHeader = 'true';
        header.setAttribute('scope', 'col');
        header.textContent = '操作';
      }
      const headerScrollbar = headerRow.querySelector('.ant-table-cell-scrollbar');
      const headerInPlace = headerScrollbar
        ? header.nextElementSibling === headerScrollbar
        : header === headerRow.lastElementChild;
      if (!headerInPlace) headerRow.insertBefore(header, headerScrollbar);

      table.querySelectorAll('colgroup').forEach(function (group) {
        let col = group.querySelector('[data-dajie-resource-action-col]');
        if (!col) {
          col = document.createElement('col');
          col.dataset.dajieResourceActionCol = 'true';
          col.className = 'dajie-resource-action-col';
          group.appendChild(col);
        }
        const beforeScrollbar = headerScrollbar && group.children.length === headerRow.children.length;
        const scrollbarCol = beforeScrollbar
          ? group.lastElementChild === col
            ? col.previousElementSibling
            : group.lastElementChild
          : null;
        const colInPlace = beforeScrollbar ? col.nextElementSibling === scrollbarCol : col === group.lastElementChild;
        if (!colInPlace) group.insertBefore(col, scrollbarCol);
      });

      table.querySelectorAll('tbody tr.ant-table-row').forEach(function (row) {
        let cell = row.querySelector(':scope > [data-dajie-resource-action-cell]');
        if (!cell) {
          cell = document.createElement('td');
          cell.className = 'ant-table-cell dajie-resource-action-cell';
          cell.dataset.dajieResourceActionCell = 'true';
          const button = document.createElement('button');
          button.type = 'button';
          button.className =
            'ant-btn ant-btn-link ant-btn-sm canvas-action-control is-text dajie-resource-detail-button';
          button.dataset.dajieResourceDetailButton = 'true';
          button.textContent = '详情';
          cell.appendChild(button);
        }
        /* 页签复用行节点时，React 可能把新数据单元格插到操作列之后。 */
        if (row.lastElementChild !== cell) row.appendChild(cell);
        row.classList.add('dajie-resource-row');
        row.tabIndex = 0;
        const name = resourceRowName(row);
        row.setAttribute('aria-label', '查看' + level + '详情：' + name);
        const button = row.querySelector('[data-dajie-resource-detail-button]');
        if (button) button.setAttribute('aria-label', '查看' + name + '详情');
      });
    });
  }

  let resourceDetailReturnFocus = null;
  let resourceDetailCloseTimer = 0;

  function closeResourceDetail(immediate, restoreFocus) {
    const root = document.querySelector('.dajie-resource-detail-root');
    if (!root) return;
    window.clearTimeout(resourceDetailCloseTimer);
    root.classList.remove('is-open');
    document.body.style.overflow = root._dajiePreviousOverflow || '';
    const focusTarget = resourceDetailReturnFocus;
    resourceDetailReturnFocus = null;
    if (restoreFocus !== false && focusTarget && focusTarget.isConnected) {
      focusTarget.focus({ preventScroll: true });
    }
    if (immediate) root.remove();
    else
      resourceDetailCloseTimer = window.setTimeout(function () {
        root.remove();
      }, 550);
  }

  function resourceDetailFields(row) {
    const table = row.closest('.ant-table');
    const headerRow = table && table.querySelector('thead tr');
    if (!headerRow) return [];
    const headers = Array.from(headerRow.children).filter(function (cell) {
      return (
        cell.tagName === 'TH' &&
        !cell.classList.contains('ant-table-cell-scrollbar') &&
        !cell.hasAttribute('data-dajie-resource-action-header')
      );
    });
    const fields = [];
    headers.forEach(function (header, index) {
      const cell = row.children[index];
      if (!cell) return;
      const label = header.textContent.trim();
      const main = cell.querySelector('.table-composite-text strong');
      const sub = cell.querySelector('.table-composite-text small');
      const value = (main || cell).textContent.trim();
      fields.push({ label: label, value: value || '—' });
      if (
        sub &&
        !headers.some(function (item) {
          return item.textContent.trim() === '所属工位';
        })
      ) {
        fields.push({ label: '所属工位', value: sub.textContent.trim() || '—' });
      }
    });
    return fields;
  }

  function openResourceDetail(row, trigger) {
    const content = row.closest('.canvas-table-content');
    if (!content) return;
    closeResourceDetail(true, false);
    const level = selectedResourceLevel(content);
    const fields = resourceDetailFields(row);
    const name = resourceRowName(row);
    const codeField = fields.find(function (field) {
      return field.label === '编码';
    });
    const selectedTree = document.querySelector('.tree-directory .ant-tree-node-selected');
    const treeText = selectedTree
      ? selectedTree.textContent
          .replace(/节点操作/g, '')
          .replace(/\s+/g, ' ')
          .trim()
      : '';

    const root = document.createElement('div');
    root.className = 'dajie-resource-detail-root';
    root.innerHTML = [
      '<aside class="dajie-resource-detail-panel" role="dialog" aria-modal="true" aria-labelledby="dajie-resource-detail-title">',
      '  <div class="dajie-resource-detail-header">',
      '    <strong id="dajie-resource-detail-title"></strong>',
      '    <button type="button" class="dajie-resource-detail-close" data-dajie-resource-close aria-label="关闭详情">',
      '      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18"></path></svg>',
      '    </button>',
      '  </div>',
      '  <div class="dajie-resource-detail-body">',
      '    <div class="dajie-resource-detail-summary">',
      '      <span class="dajie-resource-detail-summary-mark" aria-hidden="true"></span>',
      '      <div><strong class="dajie-resource-detail-name"></strong><span class="dajie-resource-detail-meta"></span></div>',
      '    </div>',
      '    <h3>基本信息</h3>',
      '    <dl class="dajie-resource-detail-grid"></dl>',
      '    <div class="dajie-resource-detail-filter" hidden></div>',
      '  </div>',
      '  <div class="dajie-resource-detail-footer"><button type="button" class="dajie-resource-detail-footer-close" data-dajie-resource-close>关闭</button></div>',
      '</aside>',
    ].join('');
    root.querySelector('#dajie-resource-detail-title').textContent = level + '详情';
    root.querySelector('.dajie-resource-detail-name').textContent = name;
    root.querySelector('.dajie-resource-detail-meta').textContent =
      level + (codeField && codeField.value !== '—' ? ' · ' + codeField.value : '');
    const grid = root.querySelector('.dajie-resource-detail-grid');
    fields.forEach(function (field) {
      const item = document.createElement('div');
      item.className = 'dajie-resource-detail-item';
      const term = document.createElement('dt');
      term.textContent = field.label;
      const description = document.createElement('dd');
      description.textContent = field.value;
      item.append(term, description);
      grid.appendChild(item);
    });
    if (treeText) {
      const filter = root.querySelector('.dajie-resource-detail-filter');
      filter.hidden = false;
      filter.textContent = '当前树筛选：' + treeText;
    }

    resourceDetailReturnFocus = trigger || row;
    root._dajiePreviousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    root.addEventListener('click', function (event) {
      if (event.target === root) closeResourceDetail(false, true);
    });
    root.querySelectorAll('[data-dajie-resource-close]').forEach(function (button) {
      button.addEventListener('click', function () {
        closeResourceDetail(false, true);
      });
    });
    root.addEventListener('keydown', function (event) {
      if (event.key !== 'Tab') return;
      const buttons = Array.from(root.querySelectorAll('button'));
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    document.body.appendChild(root);
    /* 应用内浏览器在后台标签页可能暂停 rAF；强制首帧后同步展开，避免抽屉停在屏外。 */
    void root.offsetWidth;
    root.classList.add('is-open');
    root.querySelector('.dajie-resource-detail-close').focus({ preventScroll: true });
  }

  document.addEventListener(
    'click',
    function (event) {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest('[data-dajie-resource-detail-button]');
      let row = button && button.closest('tr.ant-table-row');
      if (!row) {
        row = event.target.closest('tr.dajie-resource-row');
        if (row && event.target.closest('button,a,input,label,.ant-select,.ant-pagination')) return;
      }
      if (!row) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      openResourceDetail(row, button || row);
    },
    true
  );

  document.addEventListener(
    'keydown',
    function (event) {
      const detail = document.querySelector('.dajie-resource-detail-root');
      const detailOpen = detail && detail.classList.contains('is-open');
      if (detailOpen && event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        closeResourceDetail(false, true);
        return;
      }
      if (detailOpen || !['Enter', ' '].includes(event.key) || !(event.target instanceof Element)) return;
      const row = event.target.closest('tr.dajie-resource-row');
      if (!row || event.target !== row) return;
      event.preventDefault();
      openResourceDetail(row, row);
    },
    true
  );

  /* 操作列始终是最后一个真实数据列，并固定在横向滚动区右侧。 */
  function syncTableOperations() {
    document.querySelectorAll('.preview-mode .ant-table').forEach(function (table) {
      const headerRow = table.querySelector('thead tr');
      if (!headerRow) return;
      let headerCells = Array.from(headerRow.children).filter(function (cell) {
        return cell.tagName === 'TH';
      });
      let logicalHeaders = headerCells.filter(function (cell) {
        return !cell.classList.contains('ant-table-cell-scrollbar');
      });
      const operation = logicalHeaders.find(function (cell) {
        return cell.textContent.replace(/\s+/g, '') === '操作';
      });
      if (!operation) {
        table.querySelectorAll('.dajie-operation-cell').forEach(function (cell) {
          cell.classList.remove('dajie-operation-cell');
        });
        return;
      }

      const operationIndex = logicalHeaders.indexOf(operation);
      /* R28：项目表操作列已在实际业务 JSON 中原生置末，不再触发下方运行期 DOM 搬移。 */
      if (operationIndex !== logicalHeaders.length - 1) {
        table.querySelectorAll('colgroup').forEach(function (colGroup) {
          const cols = Array.from(colGroup.children);
          if (cols[operationIndex]) {
            const scrollbarCol = cols.length === headerCells.length ? cols[cols.length - 1] : null;
            colGroup.insertBefore(cols[operationIndex], scrollbarCol);
          }
        });
        const scrollbar = headerCells.find(function (cell) {
          return cell.classList.contains('ant-table-cell-scrollbar');
        });
        headerRow.insertBefore(operation, scrollbar || null);
        table.querySelectorAll('tbody tr').forEach(function (row) {
          const cells = Array.from(row.children).filter(function (cell) {
            return cell.tagName === 'TD' || cell.tagName === 'TH';
          });
          if (cells.length === logicalHeaders.length && cells[operationIndex]) {
            row.appendChild(cells[operationIndex]);
          }
        });
      }

      headerCells = Array.from(headerRow.children).filter(function (cell) {
        return cell.tagName === 'TH';
      });
      logicalHeaders = headerCells.filter(function (cell) {
        return !cell.classList.contains('ant-table-cell-scrollbar');
      });
      const fixedIndex = logicalHeaders.indexOf(operation);
      const fixedCells = new Set([operation]);
      table.querySelectorAll('tbody tr').forEach(function (row) {
        const cells = Array.from(row.children).filter(function (cell) {
          return cell.tagName === 'TD' || cell.tagName === 'TH';
        });
        if (cells.length === logicalHeaders.length && cells[fixedIndex]) {
          fixedCells.add(cells[fixedIndex]);
        }
      });
      fixedCells.forEach(function (cell) {
        if (!cell.classList.contains('dajie-operation-cell')) cell.classList.add('dajie-operation-cell');
      });
      table.querySelectorAll('.dajie-operation-cell').forEach(function (cell) {
        if (!fixedCells.has(cell)) cell.classList.remove('dajie-operation-cell');
      });
    });
  }

  /* v2.0：操作列统一为文字下划线；保留原按钮节点、业务事件和无障碍名称。 */
  function syncOperationTextButtons() {
    document.querySelectorAll('.preview-mode .dajie-operation-cell button').forEach(function (button) {
      if (!button.textContent.trim()) {
        const label = button.getAttribute('aria-label') || button.getAttribute('title');
        if (!label) return;
        const text = document.createElement('span');
        text.className = 'dajie-operation-label';
        text.textContent = label;
        button.appendChild(text);
        button.classList.add('is-text', 'dajie-text-operation');
        button.classList.remove('is-icon', 'ant-btn-icon-only');
        button.dataset.dajieConvertedIcon = 'true';
      }
      if (!button.matches('.canvas-action-control.is-text, .ant-btn-link, .ant-btn-text')) return;
      if (!button.dataset.dajieTextOnly) {
        button.dataset.dajieTextOnly = 'true';
        ['mouseover', 'focusin'].forEach(function (type) {
          button.addEventListener(
            type,
            function (event) {
              event.stopPropagation();
            },
            true
          );
        });
      }
      if (button.hasAttribute('title')) button.removeAttribute('title');
      button.querySelectorAll('[title]').forEach(function (element) {
        element.removeAttribute('title');
      });
    });
  }

  /* 主工单报工复用原二级工单批量报工，不再落入“报工第 N 条记录”的占位分支。 */
  const MAIN_REPORT_DISABLED_STATUSES = ['未下发', '草稿', '待下发', '已完成'];

  function mainWorkOrderStatus(row) {
    if (!row) return '';
    const statuses = ['未下发', '草稿', '待下发', '已下发', '进行中', '待报工', '已完成'];
    const cell = Array.from(row.children).find(function (element) {
      return ['TD', 'TH'].includes(element.tagName) && statuses.includes(element.textContent.trim());
    });
    return cell ? cell.textContent.trim() : '';
  }

  function syncMainWorkOrderReportStates() {
    document.querySelectorAll('.preview-mode .work-order-views .ant-table-row').forEach(function (row) {
      if (row.closest('.canvas-table-child')) return;
      const reportButton = Array.from(row.querySelectorAll('.dajie-operation-cell button')).find(function (button) {
        return !button.closest('.canvas-table-child') && button.textContent.trim() === '报工';
      });
      if (!reportButton) return;
      const disabled = MAIN_REPORT_DISABLED_STATUSES.includes(mainWorkOrderStatus(row));
      if (reportButton.disabled !== disabled) reportButton.disabled = disabled;
    });
  }

  function expandedWorkOrderRow(row) {
    const next = row && row.nextElementSibling;
    return next && next.classList.contains('ant-table-expanded-row') ? next : null;
  }

  function workOrderBatchReportButton(expandedRow) {
    if (!expandedRow) return null;
    return (
      Array.from(expandedRow.querySelectorAll('button')).find(function (button) {
        return button.textContent.replace(/\s+/g, '') === '批量报工' && button.getClientRects().length;
      }) || null
    );
  }

  function showWorkOrderReportFeedback(text) {
    let notice = document.querySelector('.dajie-operation-feedback');
    if (!notice) {
      notice = document.createElement('div');
      notice.className = 'dajie-operation-feedback';
      notice.setAttribute('role', 'status');
      document.body.appendChild(notice);
    }
    window.clearTimeout(notice._dajieTimer);
    notice.textContent = text;
    notice.classList.add('is-visible');
    notice._dajieTimer = window.setTimeout(function () {
      notice.classList.remove('is-visible');
    }, 2600);
  }

  function openMainWorkOrderReport(row) {
    const expand = row.querySelector('.ant-table-row-expand-icon');
    if (!expandedWorkOrderRow(row) && expand) expand.click();
    let attempts = 0;

    function clickBatchReport() {
      const button = workOrderBatchReportButton(expandedWorkOrderRow(row));
      if (button && !button.disabled) button.click();
      else showWorkOrderReportFeedback('当前工单暂无可报工的产线工单');
    }

    function selectLine(lineIndex) {
      const expandedRow = expandedWorkOrderRow(row);
      const lines = expandedRow ? Array.from(expandedRow.querySelectorAll('.canvas-table-child-line')) : [];
      if (lineIndex >= lines.length) {
        window.setTimeout(clickBatchReport, 80);
        return;
      }
      const selectAll = lines[lineIndex].querySelector(
        '.ant-table-thead input[aria-label="Select all"], .ant-table-thead input[type="checkbox"]'
      );
      if (selectAll && !selectAll.checked && !selectAll.disabled) {
        selectAll.click();
        window.setTimeout(function () {
          selectLine(lineIndex + 1);
        }, 70);
      } else {
        selectLine(lineIndex + 1);
      }
    }

    function waitForChildTable() {
      const expandedRow = expandedWorkOrderRow(row);
      const lines = expandedRow ? expandedRow.querySelectorAll('.canvas-table-child-line') : [];
      const batchButton = workOrderBatchReportButton(expandedRow);
      if (lines.length && batchButton) {
        selectLine(0);
        return;
      }
      attempts += 1;
      if (attempts < 40) window.setTimeout(waitForChildTable, 50);
      else showWorkOrderReportFeedback('未找到产线工单，请先检查工单拆解和下发状态');
    }

    waitForChildTable();
  }

  document.addEventListener(
    'click',
    function (event) {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest('.preview-mode .work-order-views .dajie-operation-cell button');
      if (!button || button.disabled || button.textContent.trim() !== '报工') return;
      /* 主表“报工”由应用自身的批量报工弹窗处理，适配器不再拦截，避免展开行失效导致点击无响应。 */
    },
    true
  );

  ['mouseover', 'pointerover', 'focusin'].forEach(function (type) {
    document.addEventListener(
      type,
      function (event) {
        var target = event.target;
        if (!(target instanceof Element)) return;
        var button = target.closest('.preview-mode .dajie-operation-cell button[data-dajie-text-only="true"]');
        if (button) event.stopImmediatePropagation();
      },
      true
    );
  });

  /* 流程卡片内部视觉装饰：图标、三点、分隔线和连接点；不添加业务内容或交互。 */
  function syncProcessGraphCards() {
    const namespace = 'http://www.w3.org/2000/svg';
    function setAttributes(element, attributes) {
      if (!element) return;
      Object.keys(attributes).forEach(function (key) {
        const value = String(attributes[key]);
        if (element.getAttribute(key) !== value) element.setAttribute(key, value);
      });
    }

    document.querySelectorAll('.work-order-process-graph .work-order-process-node').forEach(function (node) {
      const card = node.querySelector(':scope > rect');
      const name = node.querySelector(':scope > .work-order-process-name');
      const meta = node.querySelector(':scope > .work-order-process-meta');
      if (!card || !name || !meta) return;

      const x = Number.parseFloat(card.getAttribute('x')) || 0;
      const y = Number.parseFloat(card.getAttribute('y')) || 0;
      const width = Number.parseFloat(card.getAttribute('width')) || 0;
      const height = Number.parseFloat(card.getAttribute('height')) || 0;
      let chrome = node.querySelector(':scope > .dajie-process-card-chrome');

      if (!chrome) {
        chrome = document.createElementNS(namespace, 'g');
        chrome.setAttribute('class', 'dajie-process-card-chrome');
        chrome.setAttribute('aria-hidden', 'true');
        chrome.setAttribute('pointer-events', 'none');
        chrome.innerHTML = [
          '<rect class="dajie-process-card-header"></rect>',
          '<line class="dajie-process-card-divider"></line>',
          '<rect class="dajie-process-icon-bg"></rect>',
          '<path class="dajie-process-icon-link"></path>',
          '<circle class="dajie-process-icon-dot dajie-process-icon-dot-a"></circle>',
          '<circle class="dajie-process-icon-dot dajie-process-icon-dot-b"></circle>',
          '<circle class="dajie-process-icon-dot dajie-process-icon-dot-c"></circle>',
          '<circle class="dajie-process-menu-dot dajie-process-menu-dot-a"></circle>',
          '<circle class="dajie-process-menu-dot dajie-process-menu-dot-b"></circle>',
          '<circle class="dajie-process-menu-dot dajie-process-menu-dot-c"></circle>',
          '<circle class="dajie-process-port dajie-process-port-left"></circle>',
          '<circle class="dajie-process-port dajie-process-port-right"></circle>',
        ].join('');
        node.insertBefore(chrome, name);
      }

      setAttributes(chrome.querySelector('.dajie-process-card-header'), {
        x: x + 1,
        y: y + 1,
        width: Math.max(0, width - 2),
        height: 32,
        rx: 9,
        ry: 9,
      });
      setAttributes(chrome.querySelector('.dajie-process-card-divider'), {
        x1: x + 10,
        y1: y + 33,
        x2: x + width - 10,
        y2: y + 33,
      });
      setAttributes(chrome.querySelector('.dajie-process-icon-bg'), {
        x: x + 10,
        y: y + 8,
        width: 16,
        height: 16,
        rx: 4,
        ry: 4,
      });
      setAttributes(chrome.querySelector('.dajie-process-icon-link'), {
        d:
          'M ' +
          (x + 15.5) +
          ' ' +
          (y + 15) +
          ' L ' +
          (x + 19.5) +
          ' ' +
          (y + 13) +
          ' M ' +
          (x + 15.5) +
          ' ' +
          (y + 17) +
          ' L ' +
          (x + 19.5) +
          ' ' +
          (y + 19),
      });
      [
        ['.dajie-process-icon-dot-a', x + 14, y + 16, 1.8],
        ['.dajie-process-icon-dot-b', x + 22, y + 12, 1.8],
        ['.dajie-process-icon-dot-c', x + 22, y + 20, 1.8],
        ['.dajie-process-menu-dot-a', x + width - 12, y + 12, 1.05],
        ['.dajie-process-menu-dot-b', x + width - 12, y + 16, 1.05],
        ['.dajie-process-menu-dot-c', x + width - 12, y + 20, 1.05],
        ['.dajie-process-port-left', x, y + height / 2, 3],
        ['.dajie-process-port-right', x + width, y + height / 2, 3],
      ].forEach(function (entry) {
        setAttributes(chrome.querySelector(entry[0]), { cx: entry[1], cy: entry[2], r: entry[3] });
      });
      setAttributes(name, { x: x + 34, y: y + 22 });
      setAttributes(meta, { x: x + 12, y: y + 51 });
    });
  }

  /* v2.0 筛选栏：统一查询/重置，重置恢复初始条件并按 canReset 禁用。 */
  const FILTER_CONTAINER_SELECTOR = [
    '.preview-mode .canvas-filter-layout',
    '.preview-mode .orders-list-filters',
    '.preview-mode .weekly-schedule-filters',
    '.preview-mode .production-demo-filters',
    '.preview-mode .tree-directory .directory-list',
    'body .ant-drawer .production-monitor-detail-period',
  ].join(',');
  const filterStates = new WeakMap();

  function filterTextInputs(container) {
    return Array.from(container.querySelectorAll('input')).filter(function (input) {
      return (
        !input.closest('.dajie-filter-actions,.ant-select,.ant-segmented') &&
        ['radio', 'checkbox', 'button', 'submit'].indexOf(input.type) === -1
      );
    });
  }

  function filterSelects(container) {
    return Array.from(container.querySelectorAll('.ant-select')).filter(function (select) {
      return !select.closest('.dajie-filter-actions');
    });
  }

  function filterSegments(container) {
    return Array.from(container.querySelectorAll('.ant-segmented')).filter(function (segment) {
      return !segment.closest('.dajie-filter-actions');
    });
  }

  function selectedSegmentText(segment) {
    const selected = segment.querySelector(
      '.ant-segmented-item-selected .ant-segmented-item-label,.ant-segmented-item-selected-text .ant-segmented-item-label'
    );
    return selected ? selected.textContent.trim() : '';
  }

  function selectedSelectText(select) {
    const selected = select.querySelector('.ant-select-selection-item');
    const placeholder = select.querySelector('.ant-select-selection-placeholder,.ant-select-placeholder');
    return selected || placeholder ? (selected || placeholder).textContent.trim() : '';
  }

  function captureFilterDefaults(container) {
    return {
      inputs: filterTextInputs(container).map(function (input) {
        return input.value;
      }),
      selects: filterSelects(container).map(selectedSelectText),
      segments: filterSegments(container).map(selectedSegmentText),
    };
  }

  function filterSignature(container) {
    return JSON.stringify(captureFilterDefaults(container));
  }

  function updateFilterReset(container) {
    const state = filterStates.get(container);
    if (!state || !state.reset) return;
    state.reset.disabled = filterSignature(container) === state.defaultSignature;
  }

  function setNativeInputValue(input, value) {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function filterDelay(duration) {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, duration || 40);
    });
  }

  function closeFilterDropdowns() {
    document
      .querySelectorAll('.ant-select-open input,.ant-select-open .ant-select-selector')
      .forEach(function (element) {
        element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        if (typeof element.blur === 'function') element.blur();
      });
    document.body.click();
  }

  async function chooseFilterSelect(select, text) {
    if (!select || !select.isConnected || !text) return;
    const standardSelector = select.querySelector('.ant-select-selector');
    const customInput = select.querySelector('.ant-select-input');
    if (standardSelector) {
      standardSelector.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, view: window }));
    } else if (customInput) {
      customInput.focus();
      customInput.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, view: window }));
      customInput.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, view: window }));
      customInput.click();
    } else {
      select.click();
    }
    await filterDelay(45);
    const options = Array.from(document.querySelectorAll('.ant-select-dropdown .ant-select-item-option')).filter(
      function (option) {
        const rect = option.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      }
    );
    const target = options.find(function (option) {
      return option.textContent.trim() === text;
    });
    if (target) {
      target.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, view: window }));
      target.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, view: window }));
      target.click();
    } else {
      const clear = select.querySelector('.ant-select-clear');
      if (clear) {
        clear.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, view: window }));
        clear.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, view: window }));
        clear.click();
      } else {
        (standardSelector || customInput || select).dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
        );
        document.body.click();
      }
    }
    await filterDelay(45);
  }

  async function applyFilterQuery(container) {
    const state = filterStates.get(container);
    if (!state || state.running) return;
    state.running = true;
    state.query.setAttribute('aria-busy', 'true');
    filterTextInputs(container).forEach(function (input) {
      const value = input.value;
      setNativeInputValue(input, '');
      setNativeInputValue(input, value);
    });
    for (const segment of filterSegments(container)) {
      const selected = segment.querySelector('.ant-segmented-item-selected,.ant-segmented-item-selected-text');
      if (selected) selected.click();
      await filterDelay(25);
    }
    for (const select of filterSelects(container)) {
      await chooseFilterSelect(select, selectedSelectText(select));
    }
    closeFilterDropdowns();
    state.status.textContent = '已按当前条件查询';
    state.query.removeAttribute('aria-busy');
    state.running = false;
    updateFilterReset(container);
  }

  async function resetFilterQuery(container) {
    const state = filterStates.get(container);
    if (!state || state.running || state.reset.disabled) return;
    state.running = true;
    state.reset.setAttribute('aria-busy', 'true');
    const inputs = filterTextInputs(container);
    state.defaults.inputs.forEach(function (value, index) {
      if (inputs[index]) setNativeInputValue(inputs[index], value);
    });
    const segments = filterSegments(container);
    for (let index = 0; index < state.defaults.segments.length; index += 1) {
      const segment = segments[index];
      const text = state.defaults.segments[index];
      const target =
        segment &&
        Array.from(segment.querySelectorAll('.ant-segmented-item')).find(function (item) {
          return item.textContent.trim() === text;
        });
      if (target) target.click();
      await filterDelay(35);
    }
    const selects = filterSelects(container);
    for (let index = 0; index < state.defaults.selects.length; index += 1) {
      await chooseFilterSelect(selects[index], state.defaults.selects[index]);
    }
    closeFilterDropdowns();
    state.status.textContent = '筛选条件已重置';
    state.reset.removeAttribute('aria-busy');
    state.running = false;
    updateFilterReset(container);
  }

  function createFilterActions(container) {
    const existingQuery = Array.from(container.children).find(function (element) {
      return element.tagName === 'BUTTON' && element.textContent.replace(/\s+/g, '') === '查询';
    });
    const actions = document.createElement('div');
    actions.className = 'dajie-filter-actions';
    actions.innerHTML = [
      existingQuery
        ? ''
        : '<button type="button" class="dajie-filter-button dajie-filter-query" aria-label="查询"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="M15.5 15.5L21 21"></path></svg><span>查询</span></button>',
      '<button type="button" class="dajie-filter-button dajie-filter-reset" aria-label="重置">',
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"></path><path d="M3 4v5h5"></path></svg>',
      '<span>重置</span></button>',
      '<span class="dajie-filter-status" aria-live="polite"></span>',
    ].join('');
    if (container.matches('.directory-list')) {
      const search = container.querySelector(':scope > .ant-input-affix-wrapper');
      if (search && search.nextSibling) container.insertBefore(actions, search.nextSibling);
      else container.appendChild(actions);
    } else {
      container.appendChild(actions);
    }
    const state = {
      query: existingQuery || actions.querySelector('.dajie-filter-query'),
      reset: actions.querySelector('.dajie-filter-reset'),
      status: actions.querySelector('.dajie-filter-status'),
      running: false,
      defaults: null,
      defaultSignature: '',
    };
    if (existingQuery) {
      existingQuery.classList.add('dajie-filter-button', 'dajie-existing-query');
      existingQuery.setAttribute('aria-label', '查询');
      if (!existingQuery.querySelector(':scope > svg')) {
        existingQuery.insertAdjacentHTML(
          'afterbegin',
          '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="M15.5 15.5L21 21"></path></svg>'
        );
      }
      existingQuery.addEventListener('click', function () {
        closeFilterDropdowns();
        state.status.textContent = '已按当前条件查询';
        window.setTimeout(function () {
          updateFilterReset(container);
        }, 0);
      });
    } else {
      state.query.addEventListener('click', function () {
        applyFilterQuery(container);
      });
    }
    state.reset.addEventListener('click', function () {
      resetFilterQuery(container);
    });
    filterStates.set(container, state);
    state.defaults = captureFilterDefaults(container);
    state.defaultSignature = JSON.stringify(state.defaults);
    updateFilterReset(container);
  }

  function syncFilterActions() {
    document.querySelectorAll(FILTER_CONTAINER_SELECTOR).forEach(function (container) {
      if (!container.getClientRects().length) return;
      if (!container.querySelector(':scope > .dajie-filter-actions')) createFilterActions(container);
      else updateFilterReset(container);
    });
  }

  ['input', 'change'].forEach(function (type) {
    document.addEventListener(type, function (event) {
      const container = event.target instanceof Element && event.target.closest(FILTER_CONTAINER_SELECTOR);
      if (container)
        window.setTimeout(function () {
          updateFilterReset(container);
        }, 0);
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' || !(event.target instanceof HTMLInputElement)) return;
    const container = event.target.closest(FILTER_CONTAINER_SELECTOR);
    const state = container && filterStates.get(container);
    if (state) {
      event.preventDefault();
      state.query.click();
    }
  });

  /* 统计报表展示层：复用原有数值生成柱内标签与环形渐变参数，不改数据或事件。 */
  function syncReportVisuals() {
    document
      .querySelectorAll('.preview-mode [data-container-id="production-statistics-dashboard"] .production-demo-column')
      .forEach(function (column) {
        const source = column.querySelector(':scope > b');
        const bars = column.querySelectorAll(':scope > div > i');
        if (!source || bars.length < 2) return;
        const text = source.textContent.trim();
        const match = text.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
        if (!match) return;
        if (column.dataset.dajieBarSource === text && column.querySelectorAll('.dajie-bar-value').length === 2) return;
        column.dataset.dajieBarSource = text;
        [match[1], match[2]].forEach(function (value, index) {
          let label = bars[index].querySelector(':scope > .dajie-bar-value');
          if (!label) {
            label = document.createElement('span');
            label.className = 'dajie-bar-value';
            bars[index].appendChild(label);
          }
          if (label.textContent !== value) label.textContent = value;
        });
      });

    document
      .querySelectorAll(
        '.preview-mode [data-container-id="production-statistics-dashboard"] .production-demo-delivery-ring'
      )
      .forEach(function (ring) {
        const value = ring.querySelector('strong');
        const match = value && value.textContent.trim().match(/^(\d+(?:\.\d+)?)%$/);
        if (!match) return;
        if (ring.style.getPropertyValue('--dajie-p') !== match[1]) {
          ring.style.setProperty('--dajie-p', match[1]);
        }
      });
  }

  /* 生产建模字段卡：值列全文挂原生 title tooltip（幂等，只改属性不插节点，配合 CSS 单行省略） */
  function syncResourceCardTooltips() {
    document
      .querySelectorAll('.preview-mode .production-resource-card dl dd, .preview-mode .production-parent-model-info dd')
      .forEach(function (dd) {
        const text = dd.textContent.trim();
        if (dd.dataset.dajieTip === text) return;
        dd.dataset.dajieTip = text;
        if (text && text !== '—') dd.setAttribute('title', text);
        else dd.removeAttribute('title');
      });
  }

  function syncEnhancements() {
    syncNavigation(document);
    createInitialExpandedNavigation();
    syncInitialNavigationSelection();
    syncVisualMetadata();
    syncMonitorAnchors();
    syncGanttScheduleCells();
    syncResourceDetailActions();
    syncTableOperations();
    syncOperationTextButtons();
    syncResourceCardTooltips();
    syncMainWorkOrderReportStates();
    syncProcessGraphCards();
    syncReportVisuals();
    syncFilterActions();
  }

  /* Collapsed navigation: reuse the existing original navigation handlers. */
  function installCollapsedFlyout() {
    let panel = null, anchor = null, closeTimer = 0, restoringFocus = false;
    function isCollapsed(row) {
      return !!row?.closest('.layout-side-navigation')?.querySelector('.navigation-collapse[aria-label="展开导航栏"]');
    }
    function close() {
      clearTimeout(closeTimer);
      if (anchor) anchor.removeAttribute('aria-expanded');
      panel?.remove(); panel = null; anchor = null;
    }
    function deferClose() { clearTimeout(closeTimer); closeTimer = setTimeout(close, 180); }
    function position() {
      if (!panel || !anchor?.isConnected || !isCollapsed(anchor.closest('.navigation-page-row'))) { close(); return; }
      const r = anchor.getBoundingClientRect();
      panel.style.left = (r.right + 8) + 'px';
      panel.style.top = Math.max(8, Math.min(r.top, innerHeight - panel.offsetHeight - 8)) + 'px';
    }
    function open(row) {
      if (!isCollapsed(row)) return;
      clearTimeout(closeTimer);
      const main = row.querySelector(':scope > button:first-of-type');
      if (!main || anchor === main) return;
      close();
      anchor = main;
      const label = row.dataset.navLabel || main.getAttribute('aria-label');
      const originals = Array.from(row.parentElement.querySelectorAll(':scope > .dajie-initial-nav-list button'));
      const labels = originals.length ? originals.map(b=>b.textContent.trim()) : (INITIAL_NAV_CHILDREN[label] || [label]);
      panel = document.createElement('div');
      panel.className = 'dajie-collapsed-flyout';
      panel.setAttribute('role','group'); panel.setAttribute('aria-label',label);
      if (INITIAL_NAV_CHILDREN[label]) {
        const title = document.createElement('div'); title.className = 'dajie-flyout-title'; title.textContent = label; panel.append(title);
      }
      labels.forEach((child,i)=>{
        const button = document.createElement('button');
        button.type='button'; button.textContent=child;
        const active = originals[i]?.classList.contains('active-view') || child===persistentActiveChild || (!INITIAL_NAV_CHILDREN[label]&&main.classList.contains('active'));
        if(active) button.setAttribute('aria-current','page');
        button.addEventListener('click',()=>{
          if(INITIAL_NAV_CHILDREN[label]){
            // Collapsed groups may not have a mounted business list. Open the actual
            // parent first, then choose the original child (including remounted rows).
            function findChild(){
              const current=Array.from(document.querySelectorAll('.navigation-page-row')).find(r=>r.dataset.navLabel===label);
              return Array.from(current?.parentElement?.querySelectorAll(':scope > .sidebar-view-list:not(.dajie-initial-nav-list) button')||[]).find(b=>b.textContent.trim()===child);
            }
            const existing=findChild();
            if(existing)existing.click();
            else{
              main.click();
              let tries=0;
              const choose=()=>{const target=findChild();if(target)target.click();else if(++tries<25)setTimeout(choose,40);};
              setTimeout(choose,40);
            }
          } else main.click();
          close();
        });
        panel.append(button);
      });
      panel.addEventListener('pointerenter',()=>clearTimeout(closeTimer));
      panel.addEventListener('pointerleave',deferClose);
      panel.addEventListener('focusin',()=>clearTimeout(closeTimer));
      panel.addEventListener('focusout',e=>{if(!panel?.contains(e.relatedTarget)&&e.relatedTarget!==anchor)deferClose();});
      document.body.append(panel);
      main.removeAttribute('title'); main.setAttribute('aria-expanded','true');
      position();
    }
    document.addEventListener('pointerover',e=>{
      const row=e.target.closest?.('.layout-side-navigation .navigation-page-row');
      if(row)open(row);
      else if(panel&&!panel.contains(e.target))deferClose();
    });
    document.addEventListener('pointerout',e=>{
      const row=e.target.closest?.('.layout-side-navigation .navigation-page-row');
      if(row&&anchor&&row.contains(anchor)&&!row.contains(e.relatedTarget)&&!panel?.contains(e.relatedTarget))deferClose();
    });
    document.addEventListener('focusin',e=>{
      const row=e.target.closest?.('.layout-side-navigation .navigation-page-row');
      if(row&&!restoringFocus)open(row);
    });
    document.addEventListener('keydown',e=>{
      if(!panel)return;
      if(e.key==='Escape'){const old=anchor;close();restoringFocus=true;old?.focus({preventScroll:true});restoringFocus=false;e.stopPropagation();}
      else if(e.key==='ArrowRight'&&e.target===anchor){e.preventDefault();panel.querySelector('button')?.focus();}
    });
    document.addEventListener('pointerdown',e=>{if(panel&&!panel.contains(e.target)&&!anchor?.contains(e.target))close();});
    window.addEventListener('resize',position);
    window.addEventListener('scroll',()=>{if(panel)position();},true);
  }

  function start() {
    syncEnhancements();
    installCollapsedFlyout();
    const root = document.documentElement;
    const observerOptions = {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['aria-label', 'class', 'style'],
    };
    let followUpTimer = 0;
    function syncFromObserver() {
      /* 保持监听 React 更新，仅丢弃本次同步自身产生的 class/style 记录，避免循环。 */
      try {
        syncEnhancements();
      } finally {
        observer.takeRecords();
      }
    }
    const observer = new MutationObserver(function () {
      syncFromObserver();
      /* React 可能在同一轮提交后继续重建筛选区，补做一次延迟同步。 */
      window.clearTimeout(followUpTimer);
      followUpTimer = window.setTimeout(syncFromObserver, 80);
    });
    /* 保留观察器引用，避免无持续 DOM 写入时被回收。 */
    root._dajieV2Observer = observer;
    /* React 可能替换整个 aside 或甘特任务；直接同步，避免应用内浏览器节流。 */
    observer.observe(root, observerOptions);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();

/* =========================================================
 * 弹窗宽度规范化：antd 默认内联 width:520px 的弹窗升级为规范宽度；
 * 业务自定义内联宽度（如 684px / 1044px / min(96vw,1450px)）保持原样。
 * 标记类 .dajie-modal-auto-width = 业务宽度，CSS 层据此放行。
 * ========================================================= */
(function () {
  // 模型新增和编辑共用画布，按实际入口区分标题，不修改表单记录。
  var editingModel = false;
  document.addEventListener('click', function (event) {
    var btn = event.target.closest('button');
    if (!btn || btn.closest('.ant-modal')) return;
    if (btn.closest('[data-container-id="production-resource-table"]') && btn.textContent.trim() === '编辑') editingModel = true;
    else if (btn.textContent.trim() === '新建模型') editingModel = false;
  }, true);
  function normalizeModalWidth() {
    var modals = document.querySelectorAll('.ant-modal');
    for (var i = 0; i < modals.length; i++) {
      var m = modals[i];
      var title = m.querySelector('.ant-modal-title');
      if (title && /^(新建|编辑)模型$/.test(title.textContent)) {
        var label = editingModel ? '编辑模型' : '新建模型';
        if (title.textContent !== label) title.textContent = label;
      }
      var w = m.style ? m.style.width || '' : '';
      var isBusinessWidth = !!w && w !== '520px';
      m.classList.toggle('dajie-modal-auto-width', isBusinessWidth);
    }
  }
  var timer = null;
  var observer = new MutationObserver(function () {
    normalizeModalWidth();
    window.clearTimeout(timer);
    timer = window.setTimeout(normalizeModalWidth, 60);
  });
  function start() {
    normalizeModalWidth();
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class'],
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();

/* 文案微调：侧边导航与页面标题「生产统计报表」显示为「生产统计」（仅显示层替换，不改业务数据与路由） */
(function () {
  function renameStatistics() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var node;
    while ((node = walker.nextNode())) {
      var t = node.nodeValue;
      if (t && t.indexOf('生产统计报表') !== -1) {
        node.nodeValue = t.split('生产统计报表').join('生产统计');
      }
    }
  }
  var renameTimer = null;
  var renameObserver = new MutationObserver(function () {
    renameStatistics();
    window.clearTimeout(renameTimer);
    renameTimer = window.setTimeout(renameStatistics, 80);
  });
  function startRename() {
    renameStatistics();
    renameObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startRename, { once: true });
  } else {
    startRename();
  }
})();

/* =========================================================
 * 全站页头模块化 + 面包屑（大界 v1.0 口径）：
 * 面包屑行（父级 45% 黑可点 / chevron 68% 黑 / 当前项 85% 黑），
 * 标题注释信息移至面包屑行最右侧；
 * 页头按「标题 + 主按钮 — 过渡线 — 筛选查询」顺序组合为同一模块。
 * ========================================================= */
/* =========================================================
 * 新建工单内联页布局规整（仅作用于 .is-inline-page，其他页面不受影响）：
 * 1) 标题行（含返回按钮）已从组件整块移除，面包屑承载层级与返回
 * 2) 删除左侧栏两个小标题文字「项目」「产品构件列表」
 * 3) 检索区补「查询 / 重置」按钮，复用 dajie-filter-button 规范
 * ========================================================= */
(function () {
  var SCOPE = '.grouped-selection-form.is-inline-page';
  function svgSearch() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="M15.5 15.5L21 21"></path></svg>';
  }
  function svgReset() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"></path><path d="M3 4v5h5"></path></svg>';
  }
  function trimText(el, text) {
    if (!el) return;
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3 && n.textContent.trim() === text) n.remove();
    });
  }
  function apply() {
    var page = document.querySelector(SCOPE);
    if (!page) return;
    /* 2026-12-16：新版新建工单页（原型 bundle 渲染，带 work-order-inline-header 页头与
       套料工单页签）有自带的页头/项目选择/页签/查询区布局；旧版「外部工具条」手术
       （wo-external-toolbar 等）会破坏其两栏结构，检测到新版页头即整体跳过。 */
    if (page.querySelector('.work-order-inline-header')) return;
    /* 1) 标题行（h2 + 返回工单列表按钮）已在组件层整块移除，无需再做 DOM 删除 */
    /* 2) 左侧栏小标题 */
    var projLabel = page.querySelector('.work-order-project label');
    trimText(projLabel, '项目');
    var treeTitle = page.querySelector('.work-order-tree-toolbar > span');
    if (treeTitle && treeTitle.textContent.trim() === '产品构件列表') treeTitle.remove();
    /* 3) 检索区查询/重置按钮 */
    var toolbar = page.querySelector('.work-order-tree-toolbar');
    var actions = toolbar && toolbar.querySelector('.work-order-tree-actions');
    var input = toolbar && toolbar.querySelector('.work-order-tree-filter');
    if (actions && input && !actions.querySelector('.wo-filter-actions')) {
      var wrap = document.createElement('div');
      wrap.className = 'wo-filter-actions';
      wrap.innerHTML =
        '<button type="button" class="dajie-filter-button dajie-filter-query" aria-label="查询">' +
        svgSearch() +
        '<span>查询</span></button>' +
        '<button type="button" class="dajie-filter-button dajie-filter-reset" aria-label="重置">' +
        svgReset() +
        '<span>重置</span></button>';
      actions.appendChild(wrap);
      wrap.querySelector('.dajie-filter-query').addEventListener('click', function () {
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
      wrap.querySelector('.dajie-filter-reset').addEventListener('click', function () {
        var setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
        setter.call(input, '');
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
    }
    /* 4) 把「项目下拉 + 检索行」从左侧栏提取到页面顶部外部工具条（图二工序管理顶部横排规范）。
             React 重渲染可能把节点放回左侧栏，故每次 apply 均按 parentNode 幂等归位。 */
    var ext = page.querySelector(':scope > .wo-external-toolbar');
    if (!ext) {
      ext = document.createElement('div');
      ext.className = 'wo-external-toolbar';
      page.insertBefore(ext, page.querySelector('.work-order-preview-split'));
    }
    var project = page.querySelector('.work-order-project');
    if (project && project.parentNode !== ext) ext.appendChild(project);
    var ttbar = page.querySelector('.work-order-tree-toolbar');
    if (ttbar && ttbar.parentNode !== ext) ext.appendChild(ttbar);
    /* 5) 展开/折叠按钮：从外部工具条移回左侧树区域，两个按钮合并为一个切换按钮，
             文案按当前树状态在「一键展开 / 一键折叠」间切换，带线性 icon。
             复用原 antd 按钮的 click（保留 React 事件），仅隐藏原按钮，不删除。 */
    var scope = page.querySelector('.work-order-scope');
    var treeBox = page.querySelector('.work-order-scope-tree');
    var expandBtn = null,
      collapseBtn = null;
    Array.prototype.slice.call(page.querySelectorAll('button')).forEach(function (b) {
      var t = b.textContent.replace(/\s+/g, '');
      if (t === '全部展开') expandBtn = b;
      if (t === '全部折叠') collapseBtn = b;
    });
    var header = page.querySelector('.wo-tree-header');
    if (scope && treeBox && expandBtn && collapseBtn) {
      if (!header) {
        header = document.createElement('div');
        header.className = 'wo-tree-header';
        header.innerHTML =
          '<span class="wo-tree-header-title">产品构件列表</span>' +
          '<button type="button" class="wo-tree-toggle" aria-label="一键展开或折叠">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"></path><path d="M7 12h10"></path></svg>' +
          '<span class="wo-tree-toggle-label">一键展开</span></button>';
        treeBox.parentNode.insertBefore(header, treeBox);
      }
      var toggleBtn = header.querySelector('.wo-tree-toggle');
      if (toggleBtn && !toggleBtn._bound) {
        toggleBtn._bound = true;
        toggleBtn.addEventListener('click', function () {
          var expanded = treeBox.querySelectorAll('.ant-tree-switcher_open').length > 0;
          (expanded ? collapseBtn : expandBtn).click();
        });
      }
      /* 文案/图标随树状态同步：有展开节点 → 显示「一键折叠」(收拢图标)；否则「一键展开」(展开图标) */
      if (toggleBtn) {
        var expanded = treeBox.querySelectorAll('.ant-tree-switcher_open').length > 0;
        var wantLabel = expanded ? '一键折叠' : '一键展开';
        var labelEl = toggleBtn.querySelector('.wo-tree-toggle-label');
        if (labelEl && labelEl.textContent !== wantLabel) labelEl.textContent = wantLabel;
        var pathEl = toggleBtn.querySelector('svg path');
        var wantPath = expanded
          ? 'M4 9h6V3M20 9h-6V3M4 15h6v6M20 15h-6v6'
          : 'M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3M7 12h10';
        if (pathEl && pathEl.getAttribute('d') !== wantPath) pathEl.setAttribute('d', wantPath);
      }
    }
  }
  var timer = 0;
  var obs = new MutationObserver(function () {
    obs.takeRecords();
    apply();
    window.clearTimeout(timer);
    timer = window.setTimeout(apply, 120);
  });
  function start() {
    apply();
    obs.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
(function () {
  var PARENT_MAP = {
    工单列表: '工单管理',
    排期甘特图: '工单管理',
    工单排期: '工单管理',
    新建工单: '工单管理',
    项目列表: '项目管理',
    生产建模: '生产管理',
    工序管理: '生产管理',
    工艺路线: '生产管理',
    产品建模: '生产管理',
    生产监控: '生产可视化',
    生产统计: '生产可视化',
    用户管理: '系统管理',
    角色权限: '系统管理',
    班次管理: '生产管理',
    系统日志: '日志管理',
    操作日志: '日志管理',
  };
  var CHEVRON =
    '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false"><path d="M7 4.5L11.5 9L7 13.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function isPlainButtonSection(content) {
    return (
      content &&
      !content.querySelector(
        '.canvas-filter-content, .canvas-tree-content, .canvas-table-content, .ant-table, .canvas-title-content'
      )
    );
  }

  function findNavRowByLabel(label) {
    return Array.from(document.querySelectorAll('.layout-side-navigation .navigation-page-row')).find(function (row) {
      var main = row.querySelector(':scope > button:first-of-type');
      return main && (row.dataset.navLabel || main.getAttribute('aria-label') || main.textContent).replace(/\s+/g, '') === label;
    });
  }

  var MODULE_LANDING = {
    工单管理:'工单列表', 生产管理:'生产建模', 生产可视化:'生产监控',
    系统管理:'用户管理', 日志管理:'系统日志'
  };
  function navigateBreadcrumb(label) {
    // The engine remembers the last visited child when clicking an already active
    // module. Breadcrumb parent links must explicitly select the landing view.
    label = MODULE_LANDING[label] || label;
    var row = findNavRowByLabel(label);
    var main = row && row.querySelector(':scope > button:first-of-type');
    if (main) { main.click(); return; }
    // Child navigation works with both expanded and icon-only sidebars.
    var parent = PARENT_MAP[label];
    row = findNavRowByLabel(parent);
    function findChild() {
      var current = findNavRowByLabel(parent);
      return current && Array.from(current.parentElement.querySelectorAll(':scope > .sidebar-view-list:not(.dajie-initial-nav-list) button')).find(function (button) {
        return button.textContent.replace(/\s+/g, '') === label;
      });
    }
    var child = findChild();
    if (child) { child.click(); return; }
    main = row && row.querySelector(':scope > button:first-of-type');
    if (!main) return;
    main.click();
    var tries = 0;
    function chooseChild() {
      var target = findChild();
      if (target) target.click();
      else if (++tries < 20) window.setTimeout(chooseChild, 40);
    }
    window.setTimeout(chooseChild, 40);
  }

  function ensureBreadcrumb(content, canvas, pageTitle, opts) {
    opts = opts || {};
    var bar = content.querySelector(':scope > .dajie-breadcrumb-bar');
    if (bar && !(bar._parts && bar._parts.projectLink)) {
      bar.remove();
      bar = null;
    }
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'dajie-breadcrumb-bar';
      var crumbs = document.createElement('nav');
      crumbs.className = 'dajie-breadcrumb';
      crumbs.setAttribute('aria-label', '面包屑');
      var parentLink = document.createElement('a');
      parentLink.className = 'dajie-breadcrumb-parent';
      parentLink.href = '#';
      parentLink.addEventListener('click', function (event) {
        event.preventDefault();
        navigateBreadcrumb(parentLink.dataset.parent || '');
      });
      var sep = document.createElement('span');
      sep.className = 'dajie-breadcrumb-sep';
      sep.innerHTML = CHEVRON;
      /* 中间级（项目详情页：项目管理 / 项目列表 / 项目名） */
      var middleLink = document.createElement('a');
      middleLink.className = 'dajie-breadcrumb-parent dajie-breadcrumb-middle';
      middleLink.href = '#';
      middleLink.addEventListener('click', function (event) {
        event.preventDefault();
        navigateBreadcrumb(middleLink.dataset.target || '项目管理');
      });
      var middleSep = document.createElement('span');
      middleSep.className = 'dajie-breadcrumb-sep';
      middleSep.innerHTML = CHEVRON;
      var projectLink = document.createElement('a');
      projectLink.className = 'dajie-breadcrumb-parent dajie-breadcrumb-model-back';
      projectLink.href = '#';
      projectLink.addEventListener('click', function(event) {
        event.preventDefault();
        var back = Array.from(document.querySelectorAll('.ifc-import-page button')).find(function(button) {
          return button.textContent.replace(/\s+/g, '') === '返回项目';
        });
        if (back) back.click();
      });
      var projectSep = document.createElement('span');
      projectSep.className = 'dajie-breadcrumb-sep';
      projectSep.innerHTML = CHEVRON;
      var cur = document.createElement('span');
      cur.className = 'dajie-breadcrumb-current';
      cur.setAttribute('aria-current','page');
      crumbs.appendChild(parentLink);
      crumbs.appendChild(sep);
      crumbs.appendChild(middleLink);
      crumbs.appendChild(middleSep);
      crumbs.appendChild(projectLink);
      crumbs.appendChild(projectSep);
      crumbs.appendChild(cur);
      var note = document.createElement('span');
      note.className = 'dajie-breadcrumb-note';
      bar.appendChild(crumbs);
      bar.appendChild(note);
      content.insertBefore(bar, canvas);
      bar._parts = {
        parentLink: parentLink,
        sep: sep,
        cur: cur,
        note: note,
        middleLink: middleLink,
        middleSep: middleSep,
        projectLink: projectLink,
        projectSep: projectSep,
      };
    }
    var parts = bar._parts;
    /* 项目详情/套料页：三级面包屑（项目管理 / 项目列表 / 项目名） */
    var isProjectDetail = !!canvas.querySelector(
      '[data-container-id="project-detail-title"], [data-container-id="project-nesting-title"]'
    );
    /* 中间级通用化：项目详情默认「项目列表」，新建工单等页面可通过 opts 指定为「工单列表」并携带跳转目标 */
    var showMiddle = opts.showMiddle !== undefined ? opts.showMiddle : isProjectDetail;
    var middleLabel = opts.middleLabel || '项目列表';
    var middleTarget = opts.middleTarget || (isProjectDetail ? '项目管理' : '');
    var parent = PARENT_MAP[pageTitle] || '';
    if (isProjectDetail) parent = '项目管理';
    /* 「项目列表」是「项目管理」模块的落地页（侧边栏无「项目列表」子项）：
       面包屑只到模块本身「项目管理」，不再追加「项目列表」一级 */
    var isModuleLanding = pageTitle === '项目列表' && !isProjectDetail;
    if (isModuleLanding) parent = '';
    if (parts.parentLink.textContent !== parent) parts.parentLink.textContent = parent;
    if (parts.parentLink.dataset.parent !== parent) parts.parentLink.dataset.parent = parent;
    var wantDisplay = parent ? '' : 'none';
    if (parts.parentLink.style.display !== wantDisplay) parts.parentLink.style.display = wantDisplay;
    if (parts.sep.style.display !== wantDisplay) parts.sep.style.display = wantDisplay;
    if (parts.middleLink) {
      var midDisplay = showMiddle ? '' : 'none';
      if (parts.middleLink.textContent !== middleLabel) parts.middleLink.textContent = middleLabel;
      if (parts.middleLink.dataset.target !== middleTarget) parts.middleLink.dataset.target = middleTarget;
      if (parts.middleLink.style.display !== midDisplay) parts.middleLink.style.display = midDisplay;
      if (parts.middleSep.style.display !== midDisplay) parts.middleSep.style.display = midDisplay;
    }
    var isImport = isProjectDetail && !!canvas.querySelector('.ifc-import-page');
    var projectDisplay = isImport ? '' : 'none';
    if (parts.projectLink.style.display !== projectDisplay) parts.projectLink.style.display = projectDisplay;
    if (parts.projectSep.style.display !== projectDisplay) parts.projectSep.style.display = projectDisplay;
    if (isImport && parts.projectLink.textContent !== pageTitle) parts.projectLink.textContent = pageTitle;
    var curText = isImport ? '导入ifc模型' : isModuleLanding ? '项目管理' : pageTitle;
    if (parts.cur.textContent !== curText) parts.cur.textContent = curText;
    var noteEl = content.querySelector('.canvas-title-content p');
    var noteText = noteEl ? noteEl.textContent.trim() : '';
    if (parts.note.textContent !== noteText) parts.note.textContent = noteText;
    var noteDisplay = noteText ? '' : 'none';
    if (parts.note.style.display !== noteDisplay) parts.note.style.display = noteDisplay;
  }

  /* 新建工单是「工单列表」的子流程：菜单高亮归到工单列表，避免与三级面包屑层级冲突 */
  function syncWoNavActive() {
    var listBtn = null;
    Array.prototype.slice
      .call(document.querySelectorAll('.layout-side-navigation .navigation-page-row'))
      .forEach(function (row) {
        Array.prototype.slice.call(row.querySelectorAll('.sidebar-view-list button')).forEach(function (b) {
          var label = b.textContent.replace(/\s+/g, '');
          if (label === '新建工单') b.classList.remove('active-view');
          if (label === '工单列表') listBtn = b;
        });
      });
    if (listBtn && !listBtn.classList.contains('active-view')) listBtn.classList.add('active-view');
  }

  function syncHeaderAndBreadcrumb() {
    var content = document.querySelector('.preview-mode .page-content');
    if (!content) return;
    var canvas = content.querySelector('.content-grid-canvas');
    if (!canvas) return;
    /* 新建工单内联页：三级面包屑 工单管理 / 工单列表 / 新建工单，中间级可点击回列表 */
    var isWoInline = !!canvas.querySelector('.grouped-selection-form.is-inline-page');
    var titleEl = canvas.querySelector('.canvas-title-content h1, .canvas-title-content h2');
    if (isWoInline) {
      ensureBreadcrumb(content, canvas, '新建工单', {
        showMiddle: true,
        middleLabel: '工单列表',
        middleTarget: '工单列表',
      });
      syncWoNavActive();
      return;
    }
    if (!titleEl) return;
    var pageTitle = titleEl.textContent.trim();
    if (!pageTitle) return;
    var activeChild = document.querySelector('.layout-side-navigation .sidebar-view-list button.active-view');
    var navPage = activeChild ? activeChild.textContent.replace(/\s+/g, '') : '';
    if (!canvas.querySelector('[data-container-id="project-detail-title"],[data-container-id="project-nesting-title"]') && navPage && PARENT_MAP[navPage]) pageTitle = navPage;
    ensureBreadcrumb(content, canvas, pageTitle);
  }

  var headerTimer = 0;
  var headerObserver = new MutationObserver(function () {
    try {
      syncHeaderAndBreadcrumb();
    } finally {
      headerObserver.takeRecords();
    }
    window.clearTimeout(headerTimer);
    headerTimer = window.setTimeout(function () {
      try {
        syncHeaderAndBreadcrumb();
      } finally {
        headerObserver.takeRecords();
      }
    }, 120);
  });
  function startHeaderSync() {
    syncHeaderAndBreadcrumb();
    headerObserver.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startHeaderSync, { once: true });
  } else {
    startHeaderSync();
  }

  /* 标签页切后台视口归零、切回前台后业务引擎可能残留 0 宽塌缩布局：
     可见性恢复时补发 resize 触发引擎按真实视口重排（幂等，无副作用） */
  function kickRelayout() {
    [60, 400].forEach(function (delay) {
      window.setTimeout(function () {
        try {
          window.dispatchEvent(new Event('resize'));
        } catch (e) {
          /* 忽略 */
        }
      }, delay);
    });
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') kickRelayout();
  });
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) kickRelayout();
  });

  /* 版本角标：右下角小字标识当前构建，便于区分新构建与旧文件副本（不拦截点击） */
  (function mountVersionBadge() {
    var VERSION_TEXT = '大界 v2.0 · 构建 R32';
    function mount() {
      if (document.getElementById('dajie-version-badge')) return;
      var badge = document.createElement('div');
      badge.id = 'dajie-version-badge';
      badge.textContent = VERSION_TEXT;
      badge.setAttribute(
        'style',
        [
          'position:fixed',
          'right:12px',
          'bottom:12px',
          'z-index:9999',
          'pointer-events:none',
          'font-size:11px',
          'line-height:16px',
          'color:#94a3b8',
          'background:rgba(255,255,255,.85)',
          'border:1px solid #e2e8f0',
          'border-radius:999px',
          'padding:2px 10px',
          'box-shadow:0 1px 2px rgba(15,23,42,.06)',
          'font-family:PingFang SC,Microsoft YaHei,sans-serif',
          'white-space:nowrap',
        ].join(';')
      );
      document.body.appendChild(badge);
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mount, { once: true });
    } else {
      mount();
    }
  })();
})();

/* =========================================================
 * 再次导入：不覆盖 + 名称自动递增（2026-12-11）
 * 背景：原「导入并覆盖 / 导入不覆盖 / 取消」二次确认与覆盖清数据逻辑已整体移除，
 *       再次导入直接进入导入页，旧模型数据完全不动（导入器只追加，不覆盖）。
 * 本补丁只解决「新模块名称与已有名称冲突」：
 *   导入页草稿默认名 = 当前项目已有模块名最大序号 + 1（已有 01、02 → 新模型 03）
 * 说明：模块编号由 bundle 自身按「最大编号 + 1」生成，不在此处理。
 * ========================================================= */
(function () {
  function projectCode() {
    var c = String(window.__DJ_PROJECT_CODE__ || '');
    if (c) return c;
    var id = (window.__MES_EMBEDDED_MODEL_SELECTION__ || {}).moduleId || '';
    return String(id).split('-MIC-')[0];
  }
  /* 取模块数据集：优先 React 运行时（含本次会话刚导入、尚未保存的模块），
     取不到再退回启动时的内嵌快照——只读快照会在二次导入时算错序号 */
  function modulesDataset() {
    try {
      var root = document.getElementById('root') || document.body;
      var key = Object.keys(root).filter(function (k) {
        return k.indexOf('__reactContainer') === 0;
      })[0];
      if (key) {
        var q = [root[key]],
          seen = 0,
          hit = null;
        while (q.length && seen < 20000) {
          var f = q.shift();
          seen++;
          var mp = f.memoizedProps;
          if (mp && Array.isArray(mp.datasets)) {
            for (var i = 0; i < mp.datasets.length; i++) {
              var d = mp.datasets[i];
              if (d && d.id === 'mes-mic-modules' && d.data && d.data.rows) {
                hit = d;
                break;
              }
            }
            if (hit) break;
          }
          if (f.child) q.push(f.child);
          if (f.sibling) q.push(f.sibling);
        }
        if (hit) return hit;
      }
    } catch (e) {
      /* ignore */
    }
    try {
      var st = window.__MES_EMBEDDED_PROJECT__;
      var list = (st && st.datasets) || [];
      for (var j = 0; j < list.length; j++) {
        if (list[j].id === 'mes-mic-modules') return list[j];
      }
    } catch (e2) {
      /* ignore */
    }
    return null;
  }
  window.__djModuleBase = function () {
    try {
      var ds = modulesDataset();
      if (!ds || !ds.data || !ds.data.rows) return 0;
      var code = projectCode();
      var rows = ds.data.rows.filter(function (r) {
        return !code || String(r[1] || '') === code;
      });
      var max = 0;
      rows.forEach(function (r) {
        var m = String(r[2] || '').match(/MIC模块\s*(\d+)/);
        if (m) max = Math.max(max, Number(m[1]));
      });
      return Math.max(max, rows.length);
    } catch (e) {
      return 0;
    }
  };
  window.__djNextModuleName = function () {
    return 'MIC模块' + String(window.__djModuleBase() + 1).padStart(2, '0');
  };
})();

/* =========================================================
 * 空项目假模型树抑制（精简版）：
 * 原 ㉓ 补丁会另造一个「暂无模型数据」空态覆盖层，与 React 原生空态重复。
 * 按需求删除该覆盖层，只保留「隐藏 React 默认产品数据渲染的假模型树」能力：
 * 当 __DJ_PROJECT_HAS_MODELS__=false 且导入页未打开时，给树容器加隐藏 class（首帧生效）。
 * 不创建任何 DOM、不显示任何界面、不改业务数据。
 * ========================================================= */
(function () {
  var tip = null;
  function ensureTip() {
    if (tip) return tip;
    tip = document.createElement('div');
    tip.id = 'dj-empty-model';
    tip.style.cssText = 'position:fixed;z-index:5;pointer-events:auto;';
    tip.innerHTML =
      '<div class="dj-inline-upload"><div class="dj-inline-upload-inner">' +
      '<button type="button" class="dj-inline-pick">选择 IFC 文件</button>' +
      '<div class="dj-inline-hint">或拖放文件到这里</div>' +
      '</div></div>';
    document.body.appendChild(tip);
    // 复用现有导入流程：选文件→交给导入器解析（导入页由 openSurface 打开）
    var pick = tip.querySelector('.dj-inline-pick');
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = '.ifc,.IFC';
    input.style.display = 'none';
    document.body.appendChild(input);
    function handoff(file) {
      if (!file) return;
      window.__DJ_PENDING_IFC__ = file;
      var opener = window.__DJ_IFC_SURFACE_OPENER__;
      if (typeof opener === 'function') opener();
      else {
        var b = [].slice.call(document.querySelectorAll('button')).filter(function (x) {
          return x.offsetParent && x.textContent.trim() === '导入模型';
        })[0];
        if (b) b.click();
      }
    }
    pick.addEventListener('click', function () {
      input.value = '';
      input.click();
    });
    input.addEventListener('change', function () {
      handoff(input.files && input.files[0]);
    });
    var zone = tip.querySelector('.dj-inline-upload');
    zone.addEventListener('dragover', function (e) {
      e.preventDefault();
    });
    zone.addEventListener('drop', function (e) {
      e.preventDefault();
      handoff(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]);
    });
    return tip;
  }
  function apply() {
    var canvas = document.querySelector('.content-grid-canvas');
    var tree = document.querySelector('[data-container-id="project-detail-tree"]');
    /* 关键：离开项目详情页（项目列表、工单排期等）时必须移除内联上传区，
       否则挂在 body 上的节点会残留，覆盖到其他页面（2026-12-10 修复） */
    if (!tree) {
      if (tip) {
        tip.remove();
        tip = null;
      }
      return;
    }
    var importOpen = !!document.querySelector('.ifc-import-page, .ifc-import-modal');
    var hide =
      window.__DJ_PROJECT_HAS_MODELS__ === false &&
      !importOpen &&
      !!document.querySelector('.preview-mode') &&
      tree.offsetParent !== null;
    if (hide) {
      if (!tree.classList.contains('dj-model-hidden-empty')) tree.classList.add('dj-model-hidden-empty');
      var t = ensureTip();
      var cr = canvas.getBoundingClientRect(),
        tr = tree.getBoundingClientRect();
      var L = Math.round(cr.left),
        T = Math.round(tr.top),
        W = Math.round(cr.width),
        H = Math.max(120, Math.round(cr.bottom - tr.top));
      if (
        Math.abs(parseFloat(t.style.left || 0) - L) > 1 ||
        Math.abs(parseFloat(t.style.top || 0) - T) > 1 ||
        Math.abs(parseFloat(t.style.width || 0) - W) > 1 ||
        Math.abs(parseFloat(t.style.height || 0) - H) > 1
      ) {
        t.style.left = L + 'px';
        t.style.top = T + 'px';
        t.style.width = W + 'px';
        t.style.height = H + 'px';
      }
    } else {
      if (tree.classList.contains('dj-model-hidden-empty')) tree.classList.remove('dj-model-hidden-empty');
      if (tip) {
        tip.remove();
        tip = null;
      }
    }
  }
  var mo = new MutationObserver(apply);
  mo.observe(document.body, { childList: true, subtree: true });
  setInterval(function () {
    if (!document.hidden) apply();
  }, 300);
})();

/* =========================================================
 * ㉖ 新建套料弹窗：hover 置灰勾选框 → 固定文案「该零件为ifc指令不可选」
 * 置灰范围只包含指令类型为 IFC 的节点，NC 相关项保持正常可选（见套料判定 v3）
 * 另：打开弹窗后自动展开，使可勾选零件直接可见
 * 事件委托实现，不影响 React 渲染与其他页面
 * ========================================================= */
(function () {
  var tip = null;
  function ensure() {
    if (tip) return tip;
    tip = document.createElement('div');
    tip.id = 'dj-nesting-diabled-tip';
    tip.textContent = '该零件为ifc指令不可选';
    tip.style.cssText =
      'position:fixed;z-index:10000;background:rgba(0,0,0,0.85);color:#fff;' +
      'font-size:12px;line-height:20px;padding:6px 8px;border-radius:6px;' +
      'box-shadow:0 6px 16px rgba(0,0,0,0.15);max-width:300px;pointer-events:none;' +
      'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;display:none;';
    var arrow = document.createElement('div');
    arrow.style.cssText =
      'position:absolute;top:100%;left:50%;width:8px;height:8px;margin-left:-4px;margin-top:-4px;' +
      'background:rgba(0,0,0,0.85);transform:rotate(45deg);border-radius:0 0 2px 0;';
    tip.appendChild(arrow);
    document.body.appendChild(tip);
    return tip;
  }

  document.addEventListener('mouseover', function (e) {
    if (!e.target || !e.target.closest) return;
    var box = e.target.closest('.ant-tree-checkbox-disabled');
    if (!box) return;
    var wt = box.closest('.nesting-workspace');
    if (!wt) return;
    var t = ensure();
    var r = box.getBoundingClientRect();
    t.style.display = 'block';
    var left = Math.round(r.left + r.width / 2 - t.offsetWidth / 2);
    left = Math.max(8, Math.min(left, window.innerWidth - t.offsetWidth - 8));
    t.style.left = left + 'px';
    t.style.top = Math.round(Math.max(8, r.top - t.offsetHeight - 6)) + 'px';
  });
  document.addEventListener('mouseout', function (e) {
    if (!tip) return;
    var box = e.target && e.target.closest ? e.target.closest('.ant-tree-checkbox-disabled') : null;
    if (box && !(e.relatedTarget && box.contains(e.relatedTarget))) tip.style.display = 'none';
  });
  document.addEventListener(
    'click',
    function () {
      if (tip) tip.style.display = 'none';
    },
    true
  );

  /* 打开弹窗后自动点「全部展开」：让 NC 类别下的可勾选零件直接可见
     （不逐节点模拟点击——React 每次切换展开都会重建节点，模拟点击会互相打断、甚至反复折叠） */
  var didExpand = false;
  setInterval(function () {
    var wt = document.querySelector('.nesting-workspace');
    if (!wt) {
      didExpand = false;
      return;
    }
    if (didExpand) return;
    var scope = wt.closest('.ant-modal') || wt.parentNode || document.body;
    var btns = scope.querySelectorAll('span,a,button');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.offsetParent && b.textContent.trim() === '全部展开') {
        try {
          b.click();
        } catch (err) {}
        didExpand = true;
        return;
      }
    }
  }, 400);
})();

/* =========================================================
 * ㉗ 项目详情-模型管理画布：行轨道固定（布局引擎会以内容高度写内联行高，
 * 导致树展开/收起时全页抖动；此处以内联 important 强制等分行，与 ㉔ CSS 双保险）
 * ========================================================= */
(function () {
  function fixRows() {
    /* React 会复用同一个 .content-grid-canvas 节点渲染不同页面：
       只盖章不清理会让项目详情页的内联行模板残留在工艺路线等其他页面，
       压住对应页面的骨架模板（路线页三行模板失效 → 表格与流程区重叠、左列表裁剪）。
       因此页面匹配时盖章，不匹配时清除本补丁留下的内联模板。 */
    document.querySelectorAll('.content-grid-canvas').forEach(function (c) {
      if (c.querySelector(':scope > [data-container-id="project-detail-tree"]')) {
        c.style.setProperty('grid-template-rows', '58px 54px repeat(13, minmax(0, 1fr))', 'important');
      } else if (
        c.style.getPropertyValue('grid-template-rows') &&
        c.style.getPropertyPriority('grid-template-rows') === 'important'
      ) {
        c.style.removeProperty('grid-template-rows');
      }
    });
  }
  fixRows();
  setInterval(fixRows, 400);
})();

/* =========================================================
 * ㉙ 工单列表页头防错位保险：标题卡(orders-title)与按钮容器(orders-actions)
 * 分别由布局引擎以 grid-item / absolute 两种方式排版，个别重渲染后
 * 标题卡会整体下移而按钮容器停在画布顶部，导致「新建工单」与标题错位。
 * 此处每 300ms 把按钮容器的 top 钉到标题卡的 offsetTop 上，二者永不分家。
 * ========================================================= */
(function () {
  /* 正常排版时按钮容器顶边恒在标题卡顶边下方 5px（两个环境实测一致），
     把按钮的绝对定位 top 钉到 标题卡top+5px（换算进 offsetParent 坐标系），
     布局引擎重渲染导致标题卡位移时按钮跟随，不再分家 */
  var DELTA = 5;
  function pin() {
    var canvas = document.querySelector('.content-grid-canvas:has(.work-order-views)');
    if (!canvas) return;
    var title = canvas.querySelector('[data-container-id="orders-title"]');
    var actions = canvas.querySelector('[data-container-id="orders-actions"]');
    if (!title || !actions || !actions.offsetParent) return;
    var tr = title.getBoundingClientRect();
    var pr = actions.offsetParent.getBoundingClientRect();
    var borderTop = parseFloat(getComputedStyle(actions.offsetParent).borderTopWidth) || 0;
    var parentPadTop = pr.top + borderTop;
    /* 引擎给按钮容器挂了 translateY 变换，视觉位置 = top + translateY，需扣除 */
    var m = getComputedStyle(actions).transform;
    var ty = 0;
    if (m && m.indexOf('matrix') === 0) {
      var parts = m
        .replace(/matrix(3d)?\\(|\\)/g, '')
        .split(',')
        .map(parseFloat);
      ty = parts.length === 6 ? parts[5] || 0 : parts[13] || 0;
    }
    var top = Math.round(tr.top + DELTA - parentPadTop - ty);
    if (actions.style.getPropertyPriority('top') !== 'important' || actions.style.top !== top + 'px') {
      actions.style.setProperty('top', top + 'px', 'important');
    }
  }
  pin();
  setInterval(pin, 300);
})();

/* =========================================================
 * ㉝ 2026-12-08 工艺路线图形「缩放失配」自动校正（本次问题根因修复）
 * 现象：切到其他功能再返回工艺路线，图被整体缩小挤在左上角、下方大片空白、
 * 连线悬空（用户 12-08 两次截图）。实测返回时图形缩放层仍保持上次宽度算出的
 * 缩放比（如面板 836px 时 scale=0.581，面板变 1100px 后仍用 0.581），
 * 平台自带的 ResizeObserver 在 SPA 切页后未重新触发。
 * 处理：仅在「缩放层实际宽度 ≠ 容器可用宽度」超过 1% 时，按
 * scale = 容器可用宽度 / 图形自然宽度 重算并写回 transform（top-left 原点），
 * 与平台自身算法一致；正常状态不介入。仅作用于工艺路线图容器内部，不影响其他页面。
 * ========================================================= */
(function () {
  function findScaled(box) {
    var all = box.querySelectorAll('div');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var t = el.style.transform || '';
      if (el.children.length > 3 && /scale\(/.test(t) && el.style.width) return el;
    }
    return null;
  }
  function refit() {
    var box = document.querySelector('[data-container-id="route-operation-steps-table"]');
    if (!box) return;
    var rt = findScaled(box);
    if (!rt) return;
    var wrap = rt.parentElement;
    if (!wrap) return;
    var natW = rt.offsetWidth;
    if (!natW) return;
    var wcs = getComputedStyle(wrap);
    var avail = wrap.clientWidth - (parseFloat(wcs.paddingLeft) || 0) - (parseFloat(wcs.paddingRight) || 0);
    if (avail < 60) return; /* 页面隐藏/过渡中，不处理 */
    /* 2026-12-08 修正：钳制 ≤1。图自然宽小于容器宽时原生 React 公式（Math.min(1,…))保持 1:1，
       本补丁此前无钳制 → 短路线（如 RT-70 自然宽 818 < 容器 1252）被放大 1.5 倍、节点裁切。
       钳制后依旧保留“返回页面旧 scale 不复用”的原修复意图（0.581 旧值 → 1 正确重算） */
    var expect = Math.min(1, avail / natW);
    var m = /scale\(([^)]+)\)/.exec(rt.style.transform || '');
    var cur = m ? parseFloat(m[1]) : 0;
    if (Math.abs(cur - expect) > 0.01) {
      rt.style.transformOrigin = '0 0';
      rt.style.transform = 'scale(' + expect + ')';
    }
  }
  refit();
  setInterval(refit, 500);
})();

/* =========================================================
 * ㉟ 2026-12-08 弹窗自愈保险：新增类按钮点击后，若弹窗被引擎的 widget
 * 重挂载异常卸载（打开后瞬间消失，表现为“点击无响应”），自动补点一次。
 * 仅在弹窗存活 <3s 且用户未点关闭/取消时补点，不影响正常交互。
 * ========================================================= */
(function () {
  var lastTrigger = { btn: null, at: 0 };
  var userClosed = false;

  document.addEventListener(
    'click',
    function (ev) {
      var t = ev.target && ev.target.closest ? ev.target : null;
      if (!t) return;
      if (t.closest('.ant-modal-close, .ant-modal .ant-btn')) {
        /* 弹窗内任何按钮（取消/确认/创建/提交/保存）都是用户主动操作：不再自动补点重开弹窗 */
        userClosed = true;
      }
      var btn = t.closest('button');
      if (!btn || btn.closest('.ant-modal-content')) return;
      var txt = (btn.textContent || '').replace(/\s+/g, '');
      if (txt !== '新增工序' && txt !== '新建工艺路线') return;
      lastTrigger.btn = btn;
      lastTrigger.at = Date.now();
      lastTrigger.retried = false;
      userClosed = false;
      /* 1.2s 后仍无弹窗 → 首次点击未生效，补点一次 */
      setTimeout(function () {
        if (
          !lastTrigger.retried &&
          !userClosed &&
          Date.now() - lastTrigger.at >= 1100 &&
          Date.now() - lastTrigger.at < 4000 &&
          !document.querySelector('.ant-modal-container') &&
          lastTrigger.btn &&
          lastTrigger.btn.offsetParent
        ) {
          lastTrigger.retried = true;
          lastTrigger.btn.click();
        }
      }, 1200);
    },
    true
  );

  var had = false,
    hadAt = 0;
  setInterval(function () {
    var m = !!document.querySelector('.ant-modal-container');
    if (m) {
      had = true;
      hadAt = Date.now();
      return;
    }
    if (had) {
      var life = Date.now() - hadAt;
      had = false;
      /* 弹窗刚消失：存活 <4s 且非用户关闭 → 判定为异常卸载，补点一次 */
      if (
        life < 4000 &&
        !userClosed &&
        lastTrigger.btn &&
        lastTrigger.btn.offsetParent &&
        Date.now() - lastTrigger.at < 8000 &&
        !lastTrigger.retried
      ) {
        lastTrigger.retried = true;
        lastTrigger.btn.click();
      }
    }
  }, 350);
})();

/* =========================================================
 * R18：项目列表操作列行内入口（打开项目，编辑左侧；原模型管理/套料任务两入口已合并）
 * 点击后进入该项目详情并激活对应页签；详情标题行按钮规范化
 * ========================================================= */
(function () {
  // 项目列表的「打开项目」按钮由表格在首次渲染时创建，继续复用此处的跳转处理。
  document.addEventListener(
    'click',
    function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('.dajie-op-entry') : null;
      if (!btn) return;
      ev.preventDefault();
      ev.stopPropagation();
      var target = btn.getAttribute('data-entry-target');
      var tr = btn.closest('tr');
      var nameCell = tr ? tr.querySelector('td:nth-child(2)') : null;
      var link = nameCell ? nameCell.querySelector('a,button,span,div') || nameCell : null;
      if (link) link.click();
      var tries = 0;
      var timer = window.setInterval(function () {
        tries++;
        var tabBtn = document.querySelector('[data-node-key="' + target + '"] .ant-tabs-tab-btn');
        if (tabBtn) {
          var tab = tabBtn.closest('.ant-tabs-tab');
          if (tab && !tab.classList.contains('ant-tabs-tab-active')) tabBtn.click();
          window.clearInterval(timer);
        } else if (tries > 40) {
          window.clearInterval(timer);
        }
      }, 100);
    },
    true
  );

  /* 详情标题行按钮：返回列表 → 次按钮描边；顺序统一为次左主右 */
  function normalizeDetailButtons() {
    var groups = document.querySelectorAll(
      '.content-grid-canvas:has(> [data-container-id="project-detail-title"], > [data-container-id="project-nesting-title"]) .canvas-button-group'
    );
    Array.prototype.forEach.call(groups, function (group) {
      var btns = Array.prototype.slice.call(group.querySelectorAll('button'));
      var back = btns.find(function (b) {
        return b.textContent.indexOf('返回列表') !== -1;
      });
      if (!back) return;
      back.classList.add('dajie-btn-secondary');
      var primary = btns.find(function (b) {
        return (
          b !== back &&
          (b.classList.contains('ant-btn-primary') ||
            b.textContent.indexOf('导入模型') !== -1 ||
            b.textContent.indexOf('新建套料任务') !== -1)
        );
      });
      if (primary && !(back.compareDocumentPosition(primary) & Node.DOCUMENT_POSITION_FOLLOWING)) {
        group.insertBefore(back, primary);
      }
    });
  }

  /* 操作列宽锁定 300px：四个下划线按钮一行展示（打开项目/报工完成/编辑/删除，v1.0 单元格 nowrap 口径） */
  /* R25：仅给正文操作列保留 232px 最小内容宽，表头绝不锁宽。
     antd 会把正文测量行的实际宽度原生同步到表头；若把表头操作列锁回 232px，
     表头会被浏览器二次拉伸，导致所有列逐列错位。 */

  function syncAll() {
    normalizeDetailButtons();
  }
  var opSyncTimer = 0;
  var opObserver = new MutationObserver(function () {
    try {
      window.clearTimeout(opSyncTimer);
      opSyncTimer = window.setTimeout(syncAll, 120);
    } finally {
      opObserver.takeRecords();
    }
  });
  function startOpSync() {
    syncAll();
    opObserver.observe(document.body, { childList: true, subtree: true });
    window.setInterval(function () {
      if (!document.hidden) syncAll();
    }, 1500);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startOpSync, { once: true });
  } else {
    startOpSync();
  }
})();

/* X12.3 导入 IFC 模型页左侧树：一键折叠按钮给 .ifc-tree-preview 加 .dajie-tree-collapsed-ifc，
   该类的 CSS（:has(.ant-tree-indent-unit){display:none}）纯视觉隐藏所有子级，与 React 原生
   switcher 状态不同步——用户点父级箭头时图标会翻转，但子级仍被该类强制隐藏。
   这里在捕获阶段监听 .ifc-tree-preview 上的点击：一旦点到 switcher 就移除该类，
   把展开/收起完全交回 antd 原生状态，父子级交互恢复正常。仅作用于 IFC 导入树，不触碰数据。 */
(function () {
  'use strict';
  var bound = new WeakSet();
  function bindOne(tp) {
    if (!tp || bound.has(tp)) return;
    bound.add(tp);
    tp.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('.ant-tree-switcher')) {
        this.classList.remove('dajie-tree-collapsed-ifc');
      }
    }, true);
  }
  function apply() {
    var tps = document.querySelectorAll('.ifc-tree-preview');
    for (var i = 0; i < tps.length; i++) bindOne(tps[i]);
  }
  var mo = new MutationObserver(function () {
    apply();
  });
  function start() {
    apply();
    mo.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();

/** IFC 归类模型：每个 IFC expressID 可以有多次归类记录，保留原始对象属性。 */
const ifcAssignmentRules = Object.freeze({
  categories(value) {
    return Array.isArray(value) ? value : value ? [value] : [];
  },
  root(categories, id) {
    let current = categories.find(category => category.id === id);
    const seen = new Set();
    while (current?.parentId) {
      if (seen.has(current.id)) return undefined;
      seen.add(current.id);
      current = categories.find(category => category.id === current.parentId);
    }
    return current;
  },
  enabled(target, selectedCount, mode) {
    return Boolean(target) && (mode === 'single' ? selectedCount === 1 : selectedCount >= 2);
  },
  append(assignments, ids, categoryId) {
    const next = new Map(assignments);
    for (const id of new Set(ids)) {
      next.set(id, [...this.categories(next.get(id)), categoryId]);
    }
    return next;
  },
  createGroup(groups, parent, moduleKey) {
    const sequence = groups.filter(group => group.parentId === parent.id).length + 1;
    const label = `${parent.label} ${String(sequence).padStart(2, '0')}`;
    return {
      id: `whole-${moduleKey}-${parent.id}-${sequence}`,
      label, name: label, parentId: parent.id, afterId: parent.id,
      suffix: `W${String(groups.length + 1).padStart(2, '0')}`,
      color: parent.color, sequence
    };
  },
  items(assignments, categoryId, elements) {
    const result = [];
    for (const [expressID, value] of assignments) {
      this.categories(value).forEach((assignedId, index) => {
        if (assignedId === categoryId) {
          result.push({ key: `${expressID}-${categoryId}-${index}`, expressID, categoryId, detail: elements?.get(expressID) });
        }
      });
    }
    return result;
  },
  count(assignments) {
    return [...assignments.values()].reduce((total, value) => total + this.categories(value).length, 0);
  },
  exportCategories(base, groups) {
    // MES 原有持久化层为 MIC → 构件 → 零件；合并组作为独立构件写入。
    return [...base, ...groups.map(group => ({ ...group, parentId: '' }))];
  },
  idsForCategory(assignments, category, categories) {
    return [...assignments].flatMap(([id, value]) => this.categories(value)
      .filter(assignedId => assignedId === category.id || categories.find(item => item.id === assignedId)?.parentId === category.id)
      .map(() => id));
  },
  uniquePartId(base, reserved) {
    let id = base;
    let sequence = 2;
    while (reserved.has(id)) id = `${base}-${String(sequence++).padStart(2, '0')}`;
    reserved.add(id);
    return id;
  }
});
export { ifcAssignmentRules };

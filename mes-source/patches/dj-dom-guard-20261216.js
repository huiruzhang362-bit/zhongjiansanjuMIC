
/* ===== DOM 防御垫片（v400）=====
 * 背景：本站 v398 补丁脚本的 MutationObserver 会对 React 管理的节点做视觉增强手术，
 * 在新 bundle（原型版）的并发渲染下，偶发「React 提交阶段 removeChild/insertBefore
 * 目标节点已被补丁挪走」→ NotFoundError → 整棵 React 树卸载 → 白屏。
 * 方案：对这两个 API 做父位一致性防御——子节点已不在此父节点下时，
 * 从其实际父节点移除（或退化为尾部插入），不再抛异常崩树。 */
(function(){
  'use strict';
  if (window.__DJ_DOM_GUARD__) return; window.__DJ_DOM_GUARD__ = true;
  var _removeChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function(child){
    if (child && child.parentNode !== this) {
      try {
        if (child.parentNode) return _removeChild.call(child.parentNode, child);
        return child; /* 已游离，无需移除 */
      } catch (e) { return child; }
    }
    return _removeChild.call(this, child);
  };
  var _insertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function(node, ref){
    if (ref != null && ref.parentNode !== this) {
      try {
        if (ref == null || ref.parentNode == null) return this.appendChild(node);
        if (ref.parentNode !== this) return _insertBefore.call(ref.parentNode, node, ref);
      } catch (e) {
        try { return this.appendChild(node); } catch (e2) { return node; }
      }
    }
    return _insertBefore.call(this, node, ref);
  };
})();

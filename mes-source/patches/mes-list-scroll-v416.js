/* Always-visible body-only vertical scrolling, shared by scheduling and lists. */
(function () {
  'use strict';
  const selector='.preview-mode [data-dj-list-port], .preview-mode [data-dj-plain-list-port], .preview-mode .weekly-schedule-content, .preview-mode .ant-table-body, .preview-mode .ant-table-content, .ant-drawer .ant-table-body, .ant-drawer .ant-table-content, .ant-modal-body .ant-table-body, .ant-modal-body .ant-table-content';
  const states=new Map();
  let queued=false;
  function update(port, state) {
    const r=port.getBoundingClientRect();
    const header=port.querySelector(':scope > table > thead > tr:last-child > th, :scope > .weekly-schedule-grid > .weekly-schedule-grid-head');
    let top=Math.max(r.top,header ? header.getBoundingClientRect().bottom : r.top,0);
    let bottom=Math.min(r.bottom,innerHeight);
    for(let p=port.parentElement;p&&p!==document.body;p=p.parentElement){
      if(/hidden|clip|auto|scroll/.test(getComputedStyle(p).overflowY)){
        const bounds=p.getBoundingClientRect();
        top=Math.max(top,bounds.top);bottom=Math.min(bottom,bounds.bottom);
      }
    }
    const max=port.scrollHeight-port.clientHeight;
    const visible=port.isConnected&&r.width>16&&bottom-top>24&&max>1;
    state.bar.hidden=!visible;
    port.toggleAttribute('data-dj-vertical-scroll',visible);
    if(!visible)return;
    const height=bottom-top;
    const overlay=port.closest('.ant-modal-wrap,.ant-drawer');
    const zIndex=overlay?Number(getComputedStyle(overlay).zIndex)||1000:11;
    Object.assign(state.bar.style,{top:top+'px',left:(r.right-8)+'px',height:height+'px',zIndex:String(zIndex+1)});
    const bodyHeight=Math.max(1,port.clientHeight-(header?.offsetHeight||0));
    const thumb=Math.min(height,Math.max(24,height*bodyHeight/(max+bodyHeight)));
    state.thumb.style.height=thumb+'px';
    state.thumb.style.transform='translateY('+((height-thumb)*port.scrollTop/max)+'px)';
    state.bar.setAttribute('aria-valuemax',String(max));
    state.bar.setAttribute('aria-valuenow',String(Math.round(port.scrollTop)));
  }
  function create(port) {
    const bar=document.createElement('div'),thumb=document.createElement('div');
    bar.className='dj-list-ybar';thumb.className='dj-list-ythumb';bar.hidden=true;
    bar.setAttribute('role','scrollbar');bar.setAttribute('aria-label','列表纵向滚动');bar.setAttribute('aria-orientation','vertical');bar.setAttribute('aria-valuemin','0');bar.tabIndex=0;
    bar.append(thumb);document.body.append(bar);
    const state={bar,thumb}; let drag=null;
    function scroll(y){port.scrollTop=y;update(port,state);}
    bar.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      const r=bar.getBoundingClientRect(),t=thumb.getBoundingClientRect(),travel=r.height-t.height,max=port.scrollHeight-port.clientHeight;
      if(travel<=0||max<=0)return;
      if(e.target!==thumb)scroll((e.clientY-r.top-t.height/2)*max/travel);
      drag={y:e.clientY,scroll:port.scrollTop,ratio:max/travel};bar.setPointerCapture(e.pointerId);e.preventDefault();
    });
    bar.addEventListener('pointermove',e=>{if(drag)scroll(drag.scroll+(e.clientY-drag.y)*drag.ratio);});
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])bar.addEventListener(ev,()=>drag=null);
    bar.addEventListener('wheel',e=>{e.preventDefault();scroll(port.scrollTop+e.deltaY);},{passive:false});
    bar.addEventListener('keydown',e=>{
      const y={ArrowUp:port.scrollTop-44,ArrowDown:port.scrollTop+44,PageUp:port.scrollTop-port.clientHeight,PageDown:port.scrollTop+port.clientHeight,Home:0,End:port.scrollHeight}[e.key];
      if(y!==undefined){e.preventDefault();scroll(y);}
    });
    return state;
  }
  const resize=new ResizeObserver(schedule);
  function refresh(){
    queued=false;
    for(const [port,state] of states){
      if(!port.isConnected){state.bar.remove();resize.unobserve(port);states.delete(port);}
    }
    document.querySelectorAll(selector).forEach(port=>{
      if(!port.getClientRects().length||port.scrollHeight<=port.clientHeight+1&&!states.has(port))return;
      // Body has priority over nested duplicate scroll containers.
      if(port.closest('.ant-table-header')||port.querySelector('.ant-table-body,.ant-table-content'))return;
      if(!states.has(port)){states.set(port,create(port));resize.observe(port);}
      update(port,states.get(port));
    });
    for(const [port,state] of states)if(!port.getClientRects().length)state.bar.hidden=true;
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(refresh);}}
  function start(){
    new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
    window.addEventListener('scroll',schedule,true);window.addEventListener('resize',schedule);schedule();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

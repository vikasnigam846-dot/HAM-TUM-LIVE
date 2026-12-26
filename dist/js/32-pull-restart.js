(()=>{
/* Pull down at top to refresh the CURRENT screen (no full reload / no page jump). */
const THRESH=130;
const style=el('style');
style.textContent=`
#htPullInd{
  position:absolute;top:14px;left:50%;z-index:9999;
  transform:translate(-50%,0);pointer-events:none;
  padding:10px 18px;border-radius:999px;
  background:linear-gradient(90deg,#2c1048,#7a1f5c);
  color:#fff;font:800 13px system-ui,sans-serif;
  box-shadow:0 8px 24px rgba(0,0,0,.3);
  white-space:nowrap;transition:background .15s;
}
#htPullInd.ready{background:linear-gradient(90deg,#7c3aed,#e8336d)}
`;
document.head.append(style);
const ind=el('div');ind.id='htPullInd';ind.hidden=true;$('app').append(ind);

const app=$('app');
const scrollable=e=>{
  let n=e.target instanceof Element?e.target:null;
  while(n&&n!==app){
    const st=getComputedStyle(n);
    if(/(auto|scroll)/.test(st.overflowY)&&n.scrollHeight>n.clientHeight+2)return n;
    n=n.parentElement;
  }
  return null;
};
const blocked=e=>{
  const t=e.target;
  return t instanceof Element&&!!t.closest('input,textarea,select,#sheet,#modal,#profEditModal,#durModal');
};
const softRestart=()=>{
  try{
    const on=[...document.querySelectorAll('.s')].find(s=>s.classList.contains('on'))?.id;
    if(on==='room'){ if(typeof draw==='function') draw(); }
    else if(on==='home'){ if(typeof home==='function') home(); }
    else if(on==='msgs'){ if(typeof inbox==='function') inbox(); }
    else if(on==='moment'){ if(typeof feed==='function') feed(); }
    else if(on==='profile'){ if(typeof profile==='function') profile(); }
    else if(on==='splash'){ /* stay */ }
    else if(typeof home==='function') home();
    if(typeof profile==='function' && on!=='profile') try{profile()}catch(e){}
    // keep room/seat IDs stable: redraw seats from current room state
    if(on==='room' && typeof cur!=='undefined' && cur && typeof draw==='function') draw();
  }catch(e){ console.warn('soft restart',e); }
};
let start=null,active=false,pulled=0;
const reset=()=>{active=false;start=null;pulled=0;ind.hidden=true;ind.classList.remove('ready');ind.style.opacity='';ind.style.transform='';};

app.addEventListener('touchstart',e=>{
  if(e.touches.length!=1||blocked(e))return;
  const sc=scrollable(e),t=e.touches[0];
  start={x:t.clientX,y:t.clientY,at:Date.now(),atTop:!sc||sc.scrollTop<=1};
  active=start.atTop;
},{passive:true});

app.addEventListener('touchmove',e=>{
  if(!active||!start||e.touches.length!=1)return;
  const t=e.touches[0],dy=t.clientY-start.y,dx=t.clientX-start.x;
  if(dy<=0||Math.abs(dx)>dy*0.7){reset();return}
  const sc=scrollable(e);
  if(sc&&sc.scrollTop>1){reset();return}
  pulled=dy;
  e.preventDefault();
  const p=Math.min(1,dy/THRESH);
  ind.hidden=false;
  ind.textContent=p>=1?'↻ Chhodtein hi Refresh hoga':'↻ Refresh ke liye niche kheenchein';
  ind.style.opacity=String(.45+p*.55);
  ind.style.transform=`translate(-50%,${Math.min(70,dy*.4)}px) scale(${.92+p*.08})`;
  ind.classList.toggle('ready',p>=1);
},{passive:false});

app.addEventListener('touchend',()=>{
  if(!active||!start)return;
  const ok=pulled>=THRESH&&Date.now()-start.at<2500;
  reset();
  if(ok){
    ind.hidden=false;ind.classList.add('ready');
    ind.style.opacity='1';ind.style.transform='translate(-50%,0)';
    ind.textContent='↻ Refresh ho raha hai...';
    setTimeout(()=>{softRestart();reset();},160);
  }
},{passive:true});

app.addEventListener('touchcancel',reset,{passive:true});

// Right-side edge: swipe left OR tap = Back (works on room, shop, sheets, modals, pages)
let edgeStart=null;
const inEdge=x=>x>=app.clientWidth-32;
const backNow=()=>{
  try{
    if(typeof window.htBack==='function')return window.htBack();
    if(history.length>1){history.back();return true}
  }catch(e){}
  return false;
};
app.addEventListener('touchstart',e=>{
  if(e.touches.length!=1)return;
  const t=e.touches[0];
  edgeStart=inEdge(t.clientX)?{x:t.clientX,y:t.clientY,moved:false}:null;
},{passive:true});
app.addEventListener('touchmove',e=>{
  if(!edgeStart||e.touches.length!=1)return;
  const t=e.touches[0],dx=edgeStart.x-t.clientX,dy=Math.abs(t.clientY-edgeStart.y);
  if(Math.abs(dx)>10||dy>10)edgeStart.moved=true;
  if(dx>48&&dy<80){
    e.preventDefault();
    edgeStart=null;
    backNow();
  }
},{passive:false});
app.addEventListener('touchend',e=>{
  const s=edgeStart;edgeStart=null;
  if(!s||s.moved)return;
  // Plain tap on the right edge: go back only if it did not land on a control
  const tgt=e.target instanceof Element?e.target:null;
  if(tgt&&tgt.closest('button,a,input,textarea,select,label,.seat,.buy,.sicon,#mini'))return;
  backNow();
},{passive:true});
app.addEventListener('touchcancel',()=>{edgeStart=null},{passive:true});
})();

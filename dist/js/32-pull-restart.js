(()=>{
/* Pull down anywhere on the screen to restart the app.
   Only triggers when the visible list is already at the top, so normal scrolling is untouched. */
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
  return t instanceof Element&&!!t.closest('input,textarea,select,#sheet,#modal,#profEditModal');
};
let start=null,active=false,pulled=0;
const reset=()=>{active=false;start=null;pulled=0;ind.hidden=true;ind.classList.remove('ready')};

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
  ind.textContent=p>=1?'↻ Chhodtein hi Restart hoga':'↻ Restart ke liye niche kheenchein';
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
    ind.textContent='↻ Restart ho raha hai...';
    setTimeout(()=>location.reload(),160);
  }
},{passive:true});

app.addEventListener('touchcancel',reset,{passive:true});
})();

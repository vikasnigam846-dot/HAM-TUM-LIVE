(()=>{
/* VIP: explicit only, off by default. Do not auto-apply persisted VIP. */
try{
  localStorage.removeItem('htVip');
  localStorage.removeItem('htVipOn');
  localStorage.removeItem('htVipNew');
}catch(e){}
if(typeof vipOn==='undefined') vipOn=false;
if(!window.__htVipUserSet) vipOn=false;
if(typeof svip==='undefined') svip=false;
const _apply=typeof htApplyVip==='function'?htApplyVip:null;
const _remove=typeof htRemoveVip==='function'?htRemoveVip:null;
htApplyVip=function(v){window.__htVipUserSet=true;vipOn=true;vip=v;if(_apply)_apply(v);else{try{profile()}catch(e){} }}
htRemoveVip=function(){window.__htVipUserSet=true;vipOn=false;if(_remove)_remove();else{try{profile()}catch(e){} }}
const stripVipFx=()=>{
  if(vipOn) return;
  document.querySelectorAll('.nv-ring,.nv-crown,.nv-cbadge,.hvf,.hvc,.hvbadge,#nvEntry,.nv-spark').forEach(x=>x.remove());
  document.querySelectorAll('#chat p.nv-bub,#chat p.hvb').forEach(p=>p.classList.remove('nv-bub','hvb','hvs','p6'));
};
const d0=draw;draw=function(){if(!window.__htVipUserSet)vipOn=false;d0();stripVipFx()};
const p0=profile;profile=function(){if(!window.__htVipUserSet)vipOn=false;p0();stripVipFx()};
stripVipFx();
})();

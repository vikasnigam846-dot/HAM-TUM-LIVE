(()=>{
/* VIP & SVIP completely removed from the app */
try{
  localStorage.removeItem('htVip');
  localStorage.removeItem('htVipOn');
  localStorage.removeItem('htVipNew');
}catch(e){}
vipOn=false;svip=false;vip=1;
htApplyVip=()=>{};htRemoveVip=()=>{};
entry=()=>{};ring=()=>{};deco=()=>{};
const f0=feature;
feature=t=>{if(t=='VIP'||t=='SVIP')return;return f0(t)};
const strip=()=>{
  document.querySelectorAll('.vipchip,.hvtag,.nv-ring,.nv-crown,.nv-cbadge,.hvf,.hvc,.hvbadge,#vipbar,#nvEntry,.nv-spark').forEach(x=>x.remove());
  document.querySelectorAll('#chat p.nv-bub,#chat p.hvb').forEach(p=>p.classList.remove('nv-bub','hvb','hvs','p6'));
};
const d0=draw;draw=function(){vipOn=false;svip=false;d0();strip()};
const p0=profile;profile=function(){vipOn=false;svip=false;p0();strip()};
strip();
})();

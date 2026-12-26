(()=>{const PRICE=1500,NAME='Celestial Goddess Entry';
let S={};try{S=JSON.parse(localStorage.getItem('htEntryGoddess'))||{}}catch(e){}
const keep=()=>{try{localStorage.setItem('htEntryGoddess',JSON.stringify(S))}catch(e){}};
const checkExp=()=>{if(S.exp&&Date.now()>S.exp){S.own=false;S.on=false;S.exp=0;keep()}};
checkExp();
let live,timer;function stop(){clearTimeout(timer);if(live){live.querySelector('video').pause();live.remove();live=null}}
function play(){stop();const w=el('div'),v=el('video'),a=$('app');live=w;
w.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:40';
v.src='assets/goddess-entry.mp4';v.poster='assets/goddess-entry.jpg';v.playsInline=true;v.style.cssText='width:100%;height:100%;object-fit:cover';
const done=()=>{clearTimeout(timer);w.remove();if(live==w)live=null};v.onended=v.onerror=done;timer=setTimeout(done,17500);w.append(v);a.append(w);
v.play().catch(()=>{if(live!=w)return;v.muted=true;v.play().catch(done)})}
window.goddessEntry={stop,off(){S.on=false;keep();$('shop')?.querySelector('.goddess-entry')?.remove()}};
const e0=enter;enter=function(r){checkExp();stop();e0(r);if(S.on){window.lv2?.stop();window.vip9?.stop();window.vapLambo?.stop();window.entryNew?.stop();play()}};
$('back').addEventListener('click',stop);
const otherOff=()=>{window.lv2?.off();window.vip9?.off();window.vapLambo?.off();window.entryNew?.off?.();window.videoEntry?.off?.()};
const pvThumb=()=>{const im=el('img');im.src='assets/goddess-entry.jpg';im.alt='';im.style.cssText='width:100%;height:100%;object-fit:cover;object-position:center 25%';return im};
function card(){const shop=$('shop'),body=shop.querySelector('.sbody');if(!body||body.querySelector('.goddess-entry')||body.querySelector('.bal'))return;
checkExp();const view=shop.dataset.view||'shop';if(view=='bag'&&!S.own)return;
const c=el('div','item goddess-entry');c.dataset.cat='entry';c.append(el('span','vtag','NEW'));
const pv=el('div','epv'),im=el('img');im.src='assets/goddess-entry.jpg';im.alt='';im.style.cssText='width:100%;height:100%;object-fit:cover;object-position:center 25%';pv.append(im);
const redo=()=>{keep();c.remove();card()};
const onPick=(extend)=>(days,cost)=>{if(coins<cost)return;coins-=cost;S.own=true;if(!extend){S.on=true;otherOff()}const base=extend?Math.max(Date.now(),S.exp||0):Date.now();S.exp=base+days*864e5;profile();window.shopSyncBal?.();redo()};
const act=S.own
  ?btn(S.on?'Hatayein':'Lagayein',()=>{S.on=!S.on;if(S.on)otherOff();redo()},'buy'+(S.on?' on':''))
  :btn('Buy',()=>window.shopPick({name:NAME,basePrice:PRICE,preview:pvThumb,onBuy:onPick(false)}),'buy');
c.append(pv,el('b','',NAME),el('small','',S.own?(S.on?'Lagi hui hai ✓':'Owned ✓'):'🪙 '+PRICE+' coins'));
if(S.own&&S.exp)c.append(el('span','exp-tag','⏳ '+(window.shopExp?window.shopExp(S.exp):'')));
c.append(btn('▶ Dekhein',play,'buy prev'),act);
if(S.own)c.append(btn('+ Days',()=>window.shopPick({name:NAME,basePrice:PRICE,extend:true,preview:pvThumb,onBuy:onPick(true)}),'buy ext'));
body.prepend(c)}
new MutationObserver(card).observe($('shop'),{childList:true,subtree:true,attributes:true});})();

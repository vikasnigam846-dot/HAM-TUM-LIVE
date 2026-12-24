(()=>{
/* Curated Royal Special IDs — Shop > Special ID */
const KEY='htSpecialIds';
const SPECIAL=[
  {id:'0001',name:'Royal King',tag:'KING',icon:'👑',price:2500,c1:'#2a0a0a',c2:'#b45309',c3:'#fde68a'},
  {id:'0002',name:'Royal Queen',tag:'QUEEN',icon:'♛',price:2200,c1:'#3b0722',c2:'#be185d',c3:'#fbcfe8'},
  {id:'0003',name:'Diamond Prince',tag:'DIAMOND',icon:'💎',price:1800,c1:'#082f49',c2:'#0284c7',c3:'#bae6fd'},
  {id:'0007',name:'Lucky Emperor',tag:'LUCKY',icon:'🦁',price:1500,c1:'#2e1065',c2:'#9333ea',c3:'#e9d5ff'},
  {id:'0786',name:'Golden Heir',tag:'HEIR',icon:'⚜️',price:1200,c1:'#422006',c2:'#d97706',c3:'#fef3c7'},
  {id:'1111',name:'Silver Duke',tag:'DUKE',icon:'🛡️',price:900,c1:'#0f172a',c2:'#475569',c3:'#e2e8f0'}
];
let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const checkExp=()=>{
  let ch=false;
  for(const x of SPECIAL)if(S[x.id]&&Date.now()>S[x.id]){delete S[x.id];ch=true}
  if(cid&&!S[cid]){cid='';try{localStorage.removeItem('htCid')}catch(e){}ch=true}
  if(ch)keep();
};
checkExp();

function royalShow(x){
  $('sidRoyal')?.remove();
  const o=el('div');o.id='sidRoyal';
  o.innerHTML='<div class="sr-rays"></div><div class="sr-crown">'+x.icon+'</div>'+
    '<div class="sr-title">ROYAL SPECIAL ID</div>'+
    '<div class="sr-num">'+x.id+'</div>'+
    '<div class="sr-name">'+x.name+'</div>'+
    '<div class="sr-sparks"><i>✦</i><i>✧</i><i>✦</i><i>✧</i></div>';
  $('app').append(o);
  clearTimeout(royalShow.t);
  royalShow.t=setTimeout(()=>o.remove(),2600);
  o.onclick=()=>o.remove();
}

function makePreview(x){
  const pv=el('div','sid-pv');
  pv.style.setProperty('--g1',x.c1);pv.style.setProperty('--g2',x.c2);pv.style.setProperty('--g3',x.c3);
  pv.innerHTML='<div class="sid-rays"></div><div class="sid-crown">'+x.icon+'</div>'+
    '<div class="sid-num">'+x.id+'</div><div class="sid-sparks"><i>✦</i><i>✧</i><i>✦</i></div>';
  return pv;
}

function buySpec(x,extend){
  window.shopPick({
    name:x.name+' ('+x.id+')',
    basePrice:x.price,
    extend:!!extend,
    preview:()=>makePreview(x),
    onBuy:(days,cost)=>{
      if(coins<cost)return;
      coins-=cost;
      const base=extend?Math.max(Date.now(),S[x.id]||0):Date.now();
      S[x.id]=base+days*864e5;
      keep();
      window.htSetSpecialId(x.id);
      window.shopSyncBal?.();
      royalShow(x);
      refresh();
    }
  });
}

const e0=enter;
enter=function(r){checkExp();e0(r);if(cid){const x=SPECIAL.find(v=>v.id==cid);if(x)royalShow(x)}};

function refresh(){
  const body=$('shop')?.querySelector('.sbody');
  if(!body)return;
  body.querySelectorAll('.sid-card').forEach(n=>n.remove());
  delete body.dataset.sidDone;
  card();
}

function card(){
  const shop=$('shop'),body=shop?.querySelector('.sbody');
  if(!body||body.querySelector('.bal')||body.dataset.sidDone)return;
  body.dataset.sidDone='1';
  if(shop.dataset.view!=='shop')return;
  checkExp();
  for(const x of SPECIAL){
    const own=!!S[x.id],active=cid==x.id;
    const c=el('div','item sid-card'+(active?' sid-active':''));
    c.dataset.cat='uid';
    c.style.setProperty('--g1',x.c1);c.style.setProperty('--g2',x.c2);c.style.setProperty('--g3',x.c3);
    c.append(el('span','vtag sid-vtag',x.tag),makePreview(x),el('b','',x.name),
      el('small','',own?(active?'Lagi hui hai ✓':'Owned ✓'):'🪙 '+x.price+' coins'));
    if(own&&S[x.id])c.append(el('span','exp-tag','⏳ '+(window.shopExp?window.shopExp(S[x.id]):'')));
    c.append(btn('▶ Dekhein',()=>royalShow(x),'buy prev sid-prev'));
    if(own){
      c.append(btn(active?'Hataein':'Lagayein',()=>{window.htSetSpecialId(active?'':x.id);refresh()},'buy'+(active?' on':'')));
      c.append(btn('+ Days',()=>buySpec(x,true),'buy ext'));
    }else{
      c.append(btn('Buy',()=>buySpec(x,false),'buy'));
    }
    body.prepend(c);
  }
}
new MutationObserver(card).observe($('shop'),{childList:true,subtree:true});
card();
})();

(()=>{
const CREST_SVG=`<svg class="pbg-crest" viewBox="0 0 320 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs>
  <linearGradient id="ssMet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2fbff"/><stop offset=".5" stop-color="#9ad0f0"/><stop offset="1" stop-color="#487ea8"/></linearGradient>
  <linearGradient id="ssGlow" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#22d3ee" stop-opacity="0"/><stop offset=".5" stop-color="#7ef9ff"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></linearGradient>
  <radialGradient id="ssOrb" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#dffbff"/><stop offset=".45" stop-color="#38bdf8"/><stop offset="1" stop-color="#0369a1"/></radialGradient>
</defs>
<path d="M18 58 Q72 28 122 52 L106 66 Q66 50 18 58Z" fill="url(#ssGlow)" opacity=".65"/>
<path d="M302 58 Q248 28 198 52 L214 66 Q254 50 302 58Z" fill="url(#ssGlow)" opacity=".65"/>
<path d="M58 64 L82 40 L98 52 L120 34 L138 56 L124 72 L78 72Z" fill="url(#ssMet)" stroke="#1e3a5f" stroke-width="1.5"/>
<path d="M262 64 L238 40 L222 52 L200 34 L182 56 L196 72 L242 72Z" fill="url(#ssMet)" stroke="#1e3a5f" stroke-width="1.5"/>
<path d="M160 6 L173 28 L166 76 L160 90 L154 76 L147 28Z" fill="url(#ssMet)" stroke="#0f2942" stroke-width="1.5"/>
<path d="M128 32 L160 18 L192 32 L182 58 L160 72 L138 58Z" fill="#0d2a44" stroke="#bae6fd" stroke-width="2"/>
<circle cx="160" cy="46" r="15" fill="url(#ssOrb)" stroke="#e0f2fe" stroke-width="2.5"/>
<ellipse cx="155" cy="41" rx="5" ry="3" fill="#fff" opacity=".8" transform="rotate(-24 155 41)"/>
</svg>`;
const WM_SVG=`<svg class="pbg-wm" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<path d="M90 14 L152 38 L142 126 Q130 162 90 186 Q50 162 38 126 L28 38Z" fill="none" stroke="#8de8ff" stroke-width="4"/>
<path d="M90 30 L136 48 L128 118 Q118 148 90 168 Q62 148 52 118 L44 48Z" fill="#38bdf8" fill-opacity=".22" stroke="#bae6fd" stroke-width="2"/>
<path d="M90 44 L99 98 L90 148 L81 98Z" fill="#e0f2fe"/>
<circle cx="90" cy="96" r="16" fill="#0ea5e9" stroke="#e0f2fe" stroke-width="3"/>
</svg>`;

const ITEMS=[
  {id:'silver_sword',name:'Silver Sword',price:400,vip:'VIP',cls:'pbg-silver'}
];

let S={own:{},active:''};
try{const raw=JSON.parse(localStorage.getItem('htPBG')||'{}');if(raw&&typeof raw=='object'){S.own=raw.own||{};S.active=raw.active||''}}catch(e){}
const keep=()=>{try{localStorage.setItem('htPBG',JSON.stringify(S))}catch(e){}};
const checkExp=()=>{const now=Date.now();let ch=false;for(const id of Object.keys(S.own)){const o=S.own[id];if(o&&o.exp&&now>o.exp){delete S.own[id];if(S.active==id)S.active='';ch=true}}if(ch)keep()};
checkExp();

const decor=(node,cls)=>{
  if(!node)return;
  if(cls&&node.classList.contains(cls)&&node.querySelector(':scope>.pbg-crest'))return;
  if(!cls&&!ITEMS.some(it=>node.classList.contains(it.cls))&&!node.querySelector(':scope>.pbg-crest'))return;
  ITEMS.forEach(it=>node.classList.remove(it.cls));
  node.querySelectorAll(':scope>.pbg-crest,:scope>.pbg-wm').forEach(x=>x.remove());
  if(!cls)return;
  node.classList.add(cls);
  node.insertAdjacentHTML('afterbegin',WM_SVG+CREST_SVG);
};
const applyBG=()=>{
  checkExp();
  const it=ITEMS.find(x=>x.id==S.active);
  const cls=it?it.cls:'';
  decor(document.querySelector('#profile .hero'),cls);
  decor(document.querySelector('#npRoot'),cls);
  const pf=$('sheet');
  if(pf&&!pf.hidden&&pf.classList.contains('pf')){
    const pc=pf.querySelector('.pc');
    if(pc){
      const own=pc.querySelector('.idr')?.textContent.includes(uidNo);
      decor(pc,own?cls:'');
    }
  }
};
const p0=profile;profile=function(){p0();applyBG()};
new MutationObserver(()=>{const pf=$('sheet');if(pf&&!pf.hidden&&pf.classList.contains('pf'))setTimeout(applyBG,0)}).observe($('sheet'),{childList:true,attributes:true});
setTimeout(applyBG,40);

/* Full live preview modal matching user's screenshot */
const prev=el('div');prev.id='pbgPrev';prev.hidden=true;$('app').append(prev);
function showPreview(item){
  const card=el('div','pp-card '+item.cls);
  card.insertAdjacentHTML('afterbegin',WM_SVG+CREST_SVG);
  const av=el('div','pp-av',photo?'':me[0]);
  if(photo)av.style.backgroundImage=`url("${photo}")`;
  const bar=el('div','pp-bar');
  bar.append(el('i','','@'),el('i','','👤+ 666'),el('i','','🎁'));
  card.append(av,el('div','pp-name',me),el('div','pp-uid','UID: '+uidNo),bar);
  const close=btn('Band karein',()=>{prev.hidden=true;prev.replaceChildren()},'pp-close');
  prev.replaceChildren(el('div','pp-title',item.name),card,close);
  prev.onclick=e=>{if(e.target==prev){prev.hidden=true;prev.replaceChildren()}};
  prev.hidden=false;
}

const pvThumb=item=>()=>{
  const d=el('div',item.cls);d.style.cssText='width:100%;height:100%;border-radius:12px!important;display:grid;place-items:center;font-size:20px';d.textContent='⚔️';return d;
};

function buildCards(){
  const shop=$('shop'),body=shop.querySelector('.sbody');
  if(!body||body.querySelector('.bal')||body.dataset.pbgDone)return;
  body.dataset.pbgDone='1';
  checkExp();
  const view=shop.dataset.view||'shop';
  ITEMS.forEach(item=>{
    const own=S.own[item.id];
    if(view=='bag'&&!own)return;
    const on=S.active==item.id;
    const c=el('div','item pbg-card');c.dataset.cat='pbg';
    if(item.vip)c.append(el('span','vtag',item.vip));
    const pv=el('div','epv '+item.cls);
    pv.style.cssText='margin:14px 0 10px;height:126px;overflow:hidden!important;border-radius:16px!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:12px 6px';
    pv.insertAdjacentHTML('afterbegin',CREST_SVG.replace('class="pbg-crest"','style="width:110px;height:auto;margin-top:-6px;margin-bottom:-6px;filter:drop-shadow(0 0 6px rgba(72,226,255,.8))"')+'<div style="width:38px;height:38px;border-radius:50%;border:2px solid #9be8ff;box-shadow:0 0 12px rgba(50,215,255,.6);background:#e8336d'+(photo?` url('${photo}') center/cover`:'')+';display:grid;place-items:center;color:#fff;font:800 15px system-ui;position:relative;z-index:2">'+(photo?'':me[0])+'</div><div style="font:800 9.5px system-ui;color:#d8f3ff;letter-spacing:.08em;position:relative;z-index:2">UID:'+uidNo+'</div>');
    const refresh=()=>{keep();delete body.dataset.pbgDone;body.querySelectorAll('.pbg-card').forEach(x=>x.remove());buildCards();applyBG()};
    const onPick=extend=>(days,cost)=>{
      if(coins<cost)return;
      coins-=cost;
      const base=extend?Math.max(Date.now(),(S.own[item.id]?.exp)||0):Date.now();
      S.own[item.id]={exp:base+days*864e5};
      if(!extend)S.active=item.id;
      profile();window.shopSyncBal?.();refresh();
    };
    const act=own
      ?btn(on?'Active':'Lagayein',()=>{S.active=on?'':item.id;refresh()},'buy'+(on?' on':''))
      :btn('Buy',()=>window.shopPick({name:item.name,basePrice:item.price,preview:pvThumb(item),onBuy:onPick(false)}),'buy');
    c.append(pv,el('b','',item.name),el('small','',own?(on?'Lagi hui hai ✓':'Owned ✓'):'💎 '+item.price+' Diamonds'));
    if(own&&own.exp)c.append(el('span','exp-tag','⏳ '+(window.shopExp?window.shopExp(own.exp):'')));
    c.append(btn('▶ Dekhein',()=>showPreview(item),'buy prev'),act);
    if(own)c.append(btn('+ Days',()=>window.shopPick({name:item.name,basePrice:item.price,extend:true,preview:pvThumb(item),onBuy:onPick(true)}),'buy ext'));
    body.append(c);
  });
}
new MutationObserver(buildCards).observe($('shop'),{childList:true,subtree:true,attributes:true});
})();

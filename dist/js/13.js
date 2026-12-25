(()=>{
/* Old VIP completely removed — New VIP Center (VIP 1–5) with Frame, Entry, Bubble, Profile & Boost */
const TIERS=[
  {lv:1,name:'Sapphire Spark',icon:'💎',c1:'#0369a1',c2:'#38bdf8',c3:'#bae6fd'},
  {lv:2,name:'Emerald Crown',icon:'🌿',c1:'#047857',c2:'#10b981',c3:'#a7f3d0'},
  {lv:3,name:'Royal Amethyst',icon:'🔮',c1:'#6d28d9',c2:'#d946ef',c3:'#f5d0fe'},
  {lv:4,name:'Solar Phoenix',icon:'🔥',c1:'#c2410c',c2:'#f97316',c3:'#fde047'},
  {lv:5,name:'Sovereign Gold',icon:'👑',c1:'#1f2937',c2:'#f59e0b',c3:'#fef08a'}
];
let S={on:false,lv:1};
try{
  const raw=JSON.parse(localStorage.getItem('htVipNew')||'null');
  if(raw&&typeof raw=='object'){S.on=!!raw.on;S.lv=Math.min(5,Math.max(1,parseInt(raw.lv,10)||1))}
  localStorage.removeItem('htVip');
  localStorage.removeItem('htVipOn');
}catch(e){}
vipOn=S.on;vip=S.on?S.lv:1;
const save=()=>{try{localStorage.setItem('htVipNew',JSON.stringify(S))}catch(e){}};
const tier=()=>TIERS[Math.min(5,Math.max(1,S.lv))-1];
const app=$('app');
const syncVars=()=>{
  const t=tier();
  app.style.setProperty('--nv1',S.on?t.c1:'#444');
  app.style.setProperty('--nv2',S.on?t.c2:'#777');
  app.style.setProperty('--nv3',S.on?t.c3:'#bbb');
  vipOn=S.on;vip=S.on?S.lv:1;
};
VIPS.splice(0,VIPS.length,...TIERS.map(t=>[t.name,t.icon,t.lv*20]));
ring=()=>{};deco=()=>{};decoN=e=>{if(e&&e.id=='av'&&!e.querySelector('.nm'))e.append(el('span','nm',me))};

/* Effect 1: Entry Banner + Sparkle Burst */
let eTimer=0;
const hideEntry=()=>{$('nvEntry')?.remove();app.querySelectorAll('.nv-spark').forEach(x=>x.remove());clearTimeout(eTimer)};
entry=()=>{
  hideEntry();
  if(!S.on||!$('room').classList.contains('on'))return;
  const t=tier();
  const b=el('div');b.id='nvEntry';
  b.innerHTML=`<span>${t.icon}</span><span class="nv-tag">VIP ${t.lv}</span><span>${me} ne royal entry ki!</span><span>${t.icon}</span>`;
  app.append(b);
  for(let i=0;i<10;i++){
    const sp=el('span','nv-spark',i%2?t.icon:'✦');
    sp.style.left=(8+Math.random()*84)+'%';
    sp.style.top=(110+Math.random()*60)+'px';
    sp.style.animationDelay=(Math.random()*0.7)+'s';
    app.append(sp);
  }
  eTimer=setTimeout(hideEntry,3300);
};

/* Effect 2: Frame (respects equipped Shop/SVGA frame) + Seat Boost Halo */
const hasShopFrame=a=>a.querySelector('.sv,.sv-anim')||frame==-1;
const applyFrame=(a,isSeat)=>{
  if(!a)return;
  a.querySelectorAll('.nv-ring,.nv-crown,.hvf,.hvc,.fr6').forEach(x=>x.remove());
  a.classList.remove('nv-seat-aura');
  if(!S.on)return;
  if(isSeat)a.classList.add('nv-seat-aura');
  if(hasShopFrame(a))return;
  const t=tier();
  a.style.position='relative';a.style.overflow='visible';
  a.append(el('span','nv-ring'),el('span','nv-crown',t.icon));
};

/* Effect 3: Chat Bubble */
const applyChat=()=>{
  const t=tier();
  $('chat').querySelectorAll('p').forEach(p=>{
    if(p.classList.contains('plate')){p.remove();return}
    if(!S.on){
      p.classList.remove('nv-bub','p6','hvb','hvs');
      p.querySelectorAll('.nv-cbadge,.hvbadge').forEach(x=>x.remove());
      return;
    }
    const n=p.firstElementChild;
    if(!n||!p.textContent.includes(me+': ')||p.querySelector('.nv-cbadge'))return;
    p.classList.remove('p6','hvb','hvs');
    p.classList.add('nv-bub');
    p.prepend(el('i','nv-cbadge',`${t.icon} VIP ${t.lv}`));
  });
};
new MutationObserver(applyChat).observe($('chat'),{childList:true});

/* Effect 4: Profile Card Glow (yields to Shop Profile BG like Silver Sword!) */
const applyProfBG=()=>{
  const hero=document.querySelector('#profile .hero');
  if(hero){
    if(S.on&&!hero.classList.contains('pbg-silver'))hero.classList.add('nv-prof');
    else hero.classList.remove('nv-prof');
  }
  const pf=$('sheet');
  if(pf&&!pf.hidden&&pf.classList.contains('pf')){
    const pc=pf.querySelector('.pc');
    if(pc){
      const own=pc.querySelector('.idr')?.textContent.includes(uidNo);
      if(own&&S.on&&!pc.classList.contains('pbg-silver'))pc.classList.add('nv-prof');
      else pc.classList.remove('nv-prof');
      if(own)applyFrame(pc.querySelector('.pav, .pdp'),false);
    }
  }
};
let pfGuard=0;
new MutationObserver(()=>{const pf=$('sheet');if(pf&&!pf.hidden&&pf.classList.contains('pf')&&!pfGuard){pfGuard=1;setTimeout(()=>{pfGuard=0;applyProfBG()},0)}}).observe($('sheet'),{childList:true,attributes:true});

const d0=draw;draw=function(){syncVars();d0();if(cur){const i=cur.seats.indexOf(me);if(i>-1)applyFrame($('seats').children[i].firstElementChild,true)}applyChat()};
const p0=profile;profile=function(){syncVars();p0();applyFrame($('av'),false);applyProfBG();
  const c=$('pid').querySelector('.vipchip:not(.svip)');
  if(c){const t=tier();c.textContent=S.on?`${t.icon} VIP ${t.lv}`:'VIP Off';c.style.background=S.on?`linear-gradient(90deg,${t.c1},${t.c2})`:'#7c6c96';c.style.color='#fff';c.style.opacity='1'}
};
const e0=enter;enter=r=>{syncVars();e0(r);if(S.on)entry()};

const refresh=()=>{
  syncVars();save();hideEntry();
  $('chat').querySelectorAll('.nv-cbadge,.hvbadge').forEach(x=>x.remove());
  $('chat').querySelectorAll('p.nv-bub,p.hvb').forEach(p=>p.classList.remove('nv-bub','hvb','hvs','p6'));
  profile();if(cur)draw();applyProfBG();
};

htApplyVip=n=>{S.lv=Math.min(5,Math.max(1,parseInt(n,10)||S.lv));S.on=true;refresh();if($('room').classList.contains('on'))entry()};
htRemoveVip=()=>{S.on=false;refresh()};
window.htVipNew={apply:htApplyVip,off:htRemoveVip,previewEntry:entry};

/* Brand-New VIP Center Sheet */
const openVIP=selLv=>{
  const curLv=Math.min(5,Math.max(1,selLv||S.lv));
  const t=TIERS[curLv-1];
  const wrap=el('div','nvc');
  wrap.style.setProperty('--c1',t.c1);wrap.style.setProperty('--c2',t.c2);wrap.style.setProperty('--c3',t.c3);

  const hd=el('div','nvc-head');
  hd.append(el('span','','Frame • Entry • Bubble • Profile • Boost'),el('span','nvc-status'+(S.on&&S.lv==curLv?' on':''),S.on&&S.lv==curLv?`VIP ${S.lv} Active`:'Preview'));

  const tabs=el('div','nvc-tabs');
  TIERS.forEach(x=>{
    const b=el('button',x.lv==curLv?'sel':'',`${x.icon} V${x.lv}`);
    b.type='button';b.style.setProperty('--c1',x.c1);b.style.setProperty('--c2',x.c2);
    b.onclick=()=>openVIP(x.lv);tabs.append(b);
  });

  const hero=el('div','nvc-hero');
  const avw=el('div','nvc-avw');
  const av=el('div','nvc-av',photo?'':me[0]);
  if(photo)av.style.backgroundImage=`url("${photo}")`;
  avw.append(av,el('span','nv-ring'),el('span','nv-crown',t.icon));
  const perks=el('div','nvc-perks');
  [['🖼️','Frame'],['🚀','Entry'],['💬','Bubble'],['🪪','Profile'],['⚡','Boost']].forEach(([ic,nm])=>{
    const pk=el('div','nvc-perk');pk.append(el('i','',ic),nm);perks.append(pk);
  });
  const bub=el('div','nvc-bubprev');
  bub.innerHTML=`<i class="nv-cbadge" style="--nv3:${t.c3}">${t.icon} VIP ${t.lv}</i><span>Welcome to the room!</span>`;
  hero.append(avw,el('h3','',`VIP ${t.lv} • ${t.name}`),el('small','','Sabhi 5 royal effects ek saath included hain'),perks,bub);

  const btns=el('div','nvc-btns');
  const isAct=S.on&&S.lv==curLv;
  const go=el('button','nvc-go',isAct?`✓ VIP ${t.lv} Active`:`Activate VIP ${t.lv}`);
  go.type='button';
  go.onclick=()=>{htApplyVip(curLv);$('sheet').hidden=true};
  btns.append(go);
  if(S.on){
    const off=el('button','nvc-off','Off');off.type='button';
    off.onclick=()=>{htRemoveVip();openVIP(curLv)};
    btns.append(off);
  }
  wrap.append(hd,tabs,hero,btns);
  sheet('👑 VIP Center',[wrap]);
};

const f0=feature;feature=t=>{if(t=='VIP')return openVIP(S.lv);return f0(t)};
['back','rmin'].forEach(id=>$(id)?.addEventListener('click',hideEntry));
syncVars();profile();
})();

(()=>{
const FRAMES=[
  {id:'fr1',name:'VIP 1 · Sapphire Wings',price:80,vip:'VIP 1',url:'assets/svga/1.svga',order:2},
  {id:'fr2',name:'VIP 2 · Emerald Feathers',price:140,vip:'VIP 2',url:'assets/svga/2.svga',order:3}
];
let S={own:{},active:''};
try{const raw=JSON.parse(localStorage.getItem('htSvgaFr')||'{}');if(raw&&typeof raw=='object'){S.own=raw.own||{};S.active=raw.active||''}}catch(e){}
const keep=()=>{try{localStorage.setItem('htSvgaFr',JSON.stringify(S))}catch(e){}};
const checkExp=()=>{const now=Date.now();let ch=false;for(const id of Object.keys(S.own)){const o=S.own[id];if(o&&o.exp&&now>o.exp){delete S.own[id];if(S.active==id)S.active='';ch=true}}if(ch)keep()};
checkExp();

const loaded={};
const getMovie=it=>loaded[it.id]?Promise.resolve(loaded[it.id]):window.HT_SVGA.load(it.url).then(m=>(loaded[it.id]=m));

/* Global lightweight animation loop for all visible SVGA frame canvases */
let raf=0;
const tick=t=>{
  const nodes=[...document.querySelectorAll('canvas.sv-anim[data-fr]')];
  if(!nodes.length){raf=0;return}
  for(const c of nodes){
    const m=loaded[c.dataset.fr];
    if(!m)continue;
    const n=Math.floor((t*m.fps/1000))%m.n;
    window.HT_SVGA.paint(c.getContext('2d'),m,n);
  }
  raf=requestAnimationFrame(tick);
};
const kick=()=>{if(!raf)raf=requestAnimationFrame(tick)};

const makeCanvas=it=>{
  const c=el('canvas','sv sv-anim');
  c.dataset.fr=it.id;
  getMovie(it).then(m=>{c.width=m.w;c.height=m.h;window.HT_SVGA.paint(c.getContext('2d'),m,Math.floor(m.n/2));kick()}).catch(()=>{});
  return c;
};
const putFr=host=>{
  if(!host)return;
  const curC=host.querySelector('.sv-anim');
  if(!S.active){curC?.remove();return}
  const it=FRAMES.find(x=>x.id==S.active);
  if(!it){curC?.remove();return}
  if(curC&&curC.dataset.fr==it.id){kick();return}
  curC?.remove();
  host.style.boxShadow='none';
  host.append(makeCanvas(it));
  kick();
};

const syncAll=()=>{
  checkExp();
  putFr($('av'));
  putFr(document.querySelector('.np-av'));
  if(cur){const idx=cur.seats.indexOf(me);if(idx>-1)putFr($('seats').children[idx]?.firstElementChild)}
  $('grid').querySelectorAll('.c').forEach(c=>{const n=c.querySelector('.cardhost span span, .cardhost div span');if(n&&n.textContent.trim().endsWith(me))putFr(c.querySelector('.dp'))});
  const pf=$('sheet');
  if(pf&&!pf.hidden&&pf.classList.contains('pf')){
    const own=pf.querySelector('.idr')?.textContent.includes(uidNo)||pf.querySelector('.pid')?.textContent.includes(uidNo);
    if(own)putFr(pf.querySelector('.pav, .pdp'));
  }
};

const p0=profile;profile=function(){p0();putFr($('av'));putFr(document.querySelector('.np-av'))};
const d0=draw;draw=function(){d0();if(cur)putFr($('seats').children[cur.seats.indexOf(me)]?.firstElementChild)};
const h0=home;home=function(){h0();syncAll()};
let pfTick=0;new MutationObserver(()=>{const pf=$('sheet');if(pf&&!pf.hidden&&pf.classList.contains('pf')&&!pfTick){pfTick=1;setTimeout(()=>{pfTick=0;syncAll()},0)}}).observe($('sheet'),{childList:true,attributes:true});

window.svgaFr={sync:syncAll,off(){if(S.active){S.active='';keep();syncAll();const s=$('shop');if(s&&!s.hidden){const b=s.querySelector('.sbody');if(b){delete b.dataset.sfDone;b.querySelectorAll('.sf-card').forEach(x=>x.remove());buildCards()}}}}};
if(S.active){if(frame==-1)frame=0;setTimeout(syncAll,50)}

const pvThumb=it=>()=>{
  const d=el('div');d.style.cssText='width:34px;height:34px;border-radius:50%;background:#e8336d center/cover;position:relative;display:grid;place-items:center;color:#fff;font:800 14px system-ui';
  if(photo)d.style.backgroundImage=`url("${photo}")`;else d.textContent=me[0];
  d.append(makeCanvas(it));return d;
};

function buildCards(){
  const shop=$('shop'),body=shop.querySelector('.sbody');
  if(!body||body.querySelector('.bal')||body.dataset.sfDone)return;
  body.dataset.sfDone='1';
  checkExp();
  const view=shop.dataset.view||'shop';
  FRAMES.forEach(item=>{
    const own=S.own[item.id];
    if(view=='bag'&&!own)return;
    const on=S.active==item.id;
    const c=el('div','item sf-card');c.dataset.cat='frame';c.style.order=item.order||9;
    if(item.vip)c.append(el('span','vtag',item.vip));
    const pv=el('div','pv',photo?'':me[0]);
    if(photo)pv.style.backgroundImage=`url("${photo}")`;
    pv.append(makeCanvas(item));
    const refresh=()=>{keep();delete body.dataset.sfDone;body.querySelectorAll('.sf-card').forEach(x=>x.remove());buildCards();syncAll()};
    const onPick=extend=>(days,cost)=>{
      if(coins<cost)return;
      coins-=cost;
      const base=extend?Math.max(Date.now(),(S.own[item.id]?.exp)||0):Date.now();
      S.own[item.id]={exp:base+days*864e5};
      if(!extend){S.active=item.id;window.htFrameOff?.()}
      profile();window.shopSyncBal?.();refresh();
    };
    const act=own
      ?btn(on?'Active':'Lagayein',()=>{if(on)S.active='';else{S.active=item.id;window.htFrameOff?.()}refresh()},'buy'+(on?' on':''))
      :btn('Buy',()=>window.shopPick({name:item.name,basePrice:item.price,preview:pvThumb(item),onBuy:onPick(false)}),'buy');
    c.append(pv,el('b','',item.name),el('small','',own?(on?'Lagi hui hai ✓':'Owned ✓'):'💎 '+item.price+' Diamonds'));
    if(own&&own.exp)c.append(el('span','exp-tag','⏳ '+(window.shopExp?window.shopExp(own.exp):'')));
    c.append(act);
    if(own)c.append(btn('+ Days',()=>window.shopPick({name:item.name,basePrice:item.price,extend:true,preview:pvThumb(item),onBuy:onPick(true)}),'buy ext'));
    body.prepend(c);
  });
}
new MutationObserver(buildCards).observe($('shop'),{childList:true,subtree:true,attributes:true});
})();

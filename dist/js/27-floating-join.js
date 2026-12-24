(()=>{
/* Shared binary SVGA 2.x loader & Canvas2D renderer */
function*msg(b){let i=0;const v=()=>{let n=0,m=1,c;do{c=b[i++];n+=(c&127)*m;m*=128}while(c>127);return n};
while(i<b.length){const k=v(),w=k&7;let x;if(w==2){const n=v();x=b.subarray(i,i+=n)}else if(w==5){x=new DataView(b.buffer,b.byteOffset+i,4).getFloat32(0,true);i+=4}else x=v();yield[k>>>3,x]}}
const obj=b=>{const o={};for(const[k,v]of msg(b))o[k]=v;return o},str=b=>new TextDecoder().decode(b);
const mime=d=>d[0]==0x89?'image/png':d[0]==0xff&&d[1]==0xd8?'image/jpeg':d[0]==0x52&&d[1]==0x49?'image/webp':'image/png';
const cache={};
const load=url=>cache[url]||(cache[url]=(async()=>{
  const res=await fetch(url);if(!res.ok)throw new Error('SVGA load '+res.status);
  const z=new Uint8Array(await res.arrayBuffer());
  const raw=new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  const m={w:750,h:120,fps:15,n:45,img:{},sp:[]},jobs=[];
  for(const[k,v]of msg(raw)){
    if(k==2){const p=obj(v);if(p[1])m.w=p[1];if(p[2])m.h=p[2];if(p[3])m.fps=p[3];if(p[4])m.n=p[4]}
    if(k==3){const e=obj(v),i=new Image();i.src=URL.createObjectURL(new Blob([e[2]],{type:mime(e[2])}));m.img[str(e[1])]=i;jobs.push(i.decode().catch(()=>{}))}
    if(k==4){const s={f:[]};for(const[a,x]of msg(v)){if(a==1)s.key=str(x);if(a==2){const f=obj(x);s.f.push({a:f[1]||0,t:f[3]?obj(f[3]):null,c:f[4]?str(f[4]):''})}}m.sp.push(s)}
  }
  await Promise.all(jobs);return m;
})());
const paint=(g,m,n,ov)=>{g.clearRect(0,0,m.w,m.h);for(const s of m.sp){const f=s.f[n],i=(ov&&ov[s.key])||m.img[s.key];if(!f||!f.a||!i||!i.width)continue;const t=f.t;g.save();g.globalAlpha=f.a;
if(t)g.transform(t[1]||0,t[2]||0,t[3]||0,t[4]||0,t[5]||0,t[6]||0);if(f.c)g.clip(new Path2D(f.c));g.drawImage(i,0,0);g.restore()}};
window.HT_SVGA={load,paint};

/* FloatingJoin items — independent from Entry! */
const ITEMS=[
  {id:'ice50',name:'Ice Wing Join',price:350,vip:'',url:'assets/svga/50.svga',bg:'linear-gradient(135deg,#081822,#0d2e3d,#081822)'},
  {id:'fj3',name:'Emerald VIP3 Join',price:450,vip:'VIP 3',url:'assets/svga/3.svga',bg:'linear-gradient(135deg,#062111,#0e4722,#062111)'},
  {id:'fj7',name:'Crimson Royal Join',price:850,vip:'VIP 7',url:'assets/svga/7.svga',bg:'linear-gradient(135deg,#2b0806,#5c140e,#2b0806)'}
];

let S={own:{},active:''};
try{const raw=JSON.parse(localStorage.getItem('htFJ')||'{}');if(raw&&typeof raw=='object'){S.own=raw.own||{};S.active=raw.active||''}}catch(e){}
/* Migrate old Ice Wing purchase from htEntryICE50 if present */
try{
  const old=JSON.parse(localStorage.getItem('htEntryICE50')||'null');
  if(old&&old.own&&!S.own.ice50){
    S.own.ice50={exp:old.exp||0};
    if(old.on&&!S.active)S.active='ice50';
    localStorage.setItem('htFJ',JSON.stringify(S));
    localStorage.removeItem('htEntryICE50');
  }
}catch(e){}
const keep=()=>{try{localStorage.setItem('htFJ',JSON.stringify(S))}catch(e){}};
const checkExp=()=>{const now=Date.now();let ch=false;for(const id of Object.keys(S.own)){const o=S.own[id];if(o&&o.exp&&now>o.exp){delete S.own[id];if(S.active==id)S.active='';ch=true}}if(ch)keep()};
checkExp();

const mkAvatar=()=>new Promise(res=>{const c=el('canvas');c.width=c.height=48;const g=c.getContext('2d');
const drawBase=()=>{const gr=g.createLinearGradient(0,0,48,48);gr.addColorStop(0,'#00d4ff');gr.addColorStop(1,'#e8336d');g.fillStyle=gr;g.fillRect(0,0,48,48);
g.fillStyle='#fff';g.font='800 22px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(((typeof me=='string'&&me)||'A')[0].toUpperCase(),24,25)};
if(typeof photo=='string'&&photo){const im=new Image();im.onload=()=>{const s=Math.min(im.width,im.height);g.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,48,48);res(c)};im.onerror=()=>{drawBase();res(c)};im.src=photo}else{drawBase();res(c)}});
const mkText=()=>{const c=el('canvas');c.width=356;c.height=27;const g=c.getContext('2d');
g.font='800 18px system-ui,sans-serif';g.textBaseline='middle';g.textAlign='left';
const label=((typeof me=='string'&&me)||'Aap')+' room mein aaye ✨';
g.shadowColor='rgba(0,20,30,0.88)';g.shadowBlur=4;g.shadowOffsetY=1;g.fillStyle='#ffffff';
g.strokeStyle='rgba(8,22,32,0.92)';g.lineWidth=3.5;g.lineJoin='round';g.strokeText(label,6,14,344);g.fillText(label,6,14,344);return c};
const dyn=async()=>({Avatar:await mkAvatar(),test:mkText()});

let live,run=0;
function stop(){run++;live?.remove();live=null}
async function play(item){
  if(!item)return;
  stop();const id=run;
  try{
    const[m,ov]=await Promise.all([load(item.url),dyn()]);
    if(id!=run)return;
    const c=el('canvas');c.width=m.w;c.height=m.h;live=c;
    const g=c.getContext('2d');
    c.style.cssText='position:absolute;left:4px;right:4px;top:76px;width:calc(100% - 8px);height:auto;aspect-ratio:'+m.w+'/'+m.h+';pointer-events:none;z-index:42;filter:drop-shadow(0 4px 14px rgba(0,0,0,.45));transform:translateX(14px);opacity:0;transition:transform .28s ease-out,opacity .22s ease-out';
    $('app').append(c);
    requestAnimationFrame(()=>{if(id==run){c.style.transform='translateX(0)';c.style.opacity='1'}});
    const t0=performance.now();
    const step=t=>{if(id!=run)return;const n=Math.floor(Math.max(0,t-t0)*m.fps/1000);if(n>=m.n)return stop();paint(g,m,n,ov);requestAnimationFrame(step)};
    requestAnimationFrame(step);
  }catch(e){say('System','FloatingJoin animation load nahi hui')}
}

/* Independent room enter hook — does NOT stop Entry! */
const e0=enter;
enter=function(r){
  checkExp();stop();e0(r);
  const it=ITEMS.find(x=>x.id==S.active);
  if(it){window.vapWolf?.stop();play(it)}
};
$('back').addEventListener('click',stop);
window.htFJ={stop,play:id=>play(ITEMS.find(x=>x.id==id)),off(){if(S.active){S.active='';keep();const b=$('shop')?.querySelector('.sbody');if(b){delete b.dataset.fjDone;b.querySelectorAll('.fj-card').forEach(x=>x.remove());buildCards()}}}};

const pvThumb=item=>()=>{const d=el('div');d.style.cssText='width:100%;height:100%;display:grid;place-items:center;background:'+item.bg;Promise.all([load(item.url),dyn()]).then(([m,ov])=>{const k=el('canvas');k.width=m.w;k.height=m.h;k.style.cssText='width:100%;height:auto';paint(k.getContext('2d'),m,Math.floor(m.n/2),ov);d.append(k)}).catch(()=>d.textContent='✨');return d};

function buildCards(){
  const shop=$('shop'),body=shop.querySelector('.sbody');
  if(!body||body.querySelector('.bal')||body.dataset.fjDone)return;
  body.dataset.fjDone='1';
  checkExp();
  const view=shop.dataset.view||'shop';
  ITEMS.forEach(item=>{
    const own=S.own[item.id];
    if(view=='bag'&&!own)return;
    const on=S.active==item.id;
    const c=el('div','item fj-card fj-'+item.id);c.dataset.cat='fjoin';
    if(item.vip)c.append(el('span','vtag',item.vip));
    const pv=el('div','epv');pv.style.cssText='background:'+item.bg+';padding:6px';
    Promise.all([load(item.url),dyn()]).then(([m,ov])=>{const k=el('canvas');k.width=m.w;k.height=m.h;k.style.cssText='width:100%;height:auto;max-height:108px;object-fit:contain';paint(k.getContext('2d'),m,Math.floor(m.n/2),ov);pv.append(k)}).catch(()=>pv.textContent='✨');
    const refresh=()=>{keep();delete body.dataset.fjDone;body.querySelectorAll('.fj-card').forEach(x=>x.remove());buildCards()};
    const onPick=extend=>(days,cost)=>{
      if(coins<cost)return;
      coins-=cost;
      const base=extend?Math.max(Date.now(),(S.own[item.id]?.exp)||0):Date.now();
      S.own[item.id]={exp:base+days*864e5};
      if(!extend){S.active=item.id;window.vapWolf?.off()}
      profile();window.shopSyncBal?.();refresh();
    };
    const act=own
      ?btn(on?'Active':'Lagayein',()=>{S.active=on?'':item.id;if(S.active)window.vapWolf?.off();refresh()},'buy'+(on?' on':''))
      :btn('Buy',()=>window.shopPick({name:item.name,basePrice:item.price,preview:pvThumb(item),onBuy:onPick(false)}),'buy');
    c.append(pv,el('b','',item.name),el('small','',own?(on?'Lagi hui hai ✓':'Owned ✓'):'🪙 '+item.price+' coins'));
    if(own&&own.exp)c.append(el('span','exp-tag','⏳ '+(window.shopExp?window.shopExp(own.exp):'')));
    c.append(btn('▶ Dekhein',()=>play(item),'buy prev'),act);
    if(own)c.append(btn('+ Days',()=>window.shopPick({name:item.name,basePrice:item.price,extend:true,preview:pvThumb(item),onBuy:onPick(true)}),'buy ext'));
    body.append(c);
  });
}
new MutationObserver(buildCards).observe($('shop'),{childList:true,subtree:true,attributes:true});
})();

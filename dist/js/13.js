
(()=>{const C=[["#0033cc","#00cfff"],["#007a1f","#7dff00"],["#5b00cc","#c400ff"],["#cc0000","#ff7a00"],["#7ab8ff","#ffffff"],["#cc0077","#ff4dff"],["#cc6600","#ffd700"],["#0088aa","#00ffee"],["#7a00ff","#ff0077"],["#000000","#ffd700"]];
let level=2;try{const n=+localStorage.getItem('htVip');if(n>=1&&n<=10)level=n}catch(e){}
const app=$('app');
const colors=()=>{app.style.setProperty('--h1',C[level-1][0]);app.style.setProperty('--h2',C[level-1][1])};
VIPS.splice(0,VIPS.length,...C.map(()=>['','👑',45]));
ring=()=>{};deco=()=>{};decoN=e=>{if(e&&e.id=='av'&&!e.querySelector('.nm'))e.append(el('span','nm',me))};
let t1,t2;
const hide=()=>{$('hvfull')?.remove();$('hvban')?.remove();clearTimeout(t1);clearTimeout(t2)};
entry=()=>{hide();if(!$('room').classList.contains('on'))return;
const b=el('div','hvs','🪽 👑 VIP '+level+'  '+me+' room mein aaya 👑 🪽');b.id='hvban';app.append(b);t2=setTimeout(()=>b.remove(),3000)};
const frame_=a=>{if(!a)return;a.querySelectorAll('.hvf,.hvc,.fr6').forEach(x=>x.remove());a.style.boxShadow='';if(frame==-1)return;a.style.position='relative';a.style.overflow='visible';a.append(el('span','hvf'),el('span','hvc','👑'))};
const chat=()=>{$('chat').querySelectorAll('p').forEach(p=>{const n=p.firstElementChild;if(p.classList.contains('plate')){p.remove();return}
if(!n||!p.textContent.includes(me+': ')||p.querySelector('.hvbadge'))return;p.classList.remove('p6');p.classList.add('hvb','hvs');n.onclick=null;p.prepend(el('i','hvbadge','VIP '+level))})};
new MutationObserver(chat).observe($('chat'),{childList:true});
const d0=draw;draw=function(){vip=level;colors();d0();if(cur){const i=cur.seats.indexOf(me);if(i>-1)frame_($('seats').children[i].firstElementChild)}chat()};
const p0=profile;profile=function(){vip=level;colors();p0();frame_($('av'));const c=$('pid').querySelector('.vipchip');if(c){c.textContent='👑 VIP '+level;c.style.background=`linear-gradient(90deg,${C[level-1][0]},${C[level-1][1]})`}};
const e0=enter;enter=r=>{vip=level;colors();e0(r)};
const f0=feature;feature=t=>{if(t!='VIP')return f0(t);const g=el('div','hvgrid');
C.forEach(([a,b],i)=>{const k=el('button',level==i+1?'on':'','👑 VIP '+(i+1));k.type='button';k.style.background=`linear-gradient(135deg,${a},${b})`;k.onclick=()=>{level=i+1;frame=0;try{localStorage.setItem('htVip',level)}catch(e){}$('chat').querySelectorAll('.hvbadge').forEach(x=>x.textContent='VIP '+level);profile();$('sheet').hidden=true;if(cur)draw();entry()};g.append(k)});
sheet('VIP 1 se 10',[g])};
['back','rmin'].forEach(id=>$(id)?.addEventListener('click',hide));
vip=level;colors();profile()})();

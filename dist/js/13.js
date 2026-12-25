
(()=>{const C=[["#0033cc","#00cfff"],["#007a1f","#7dff00"],["#5b00cc","#c400ff"],["#cc0000","#ff7a00"],["#7ab8ff","#ffffff"],["#cc0077","#ff4dff"],["#cc6600","#ffd700"],["#0088aa","#00ffee"],["#7a00ff","#ff0077"],["#000000","#ffd700"]];
let level=2;try{const n=+localStorage.getItem('htVip');if(n>=1&&n<=10)level=n;vipOn=localStorage.getItem('htVipOn')==='1'}catch(e){vipOn=false}
const app=$('app');
const saveVip=()=>{try{localStorage.setItem('htVip',level);localStorage.setItem('htVipOn',vipOn?'1':'0')}catch(e){}};
const syncVip=()=>{vip=vipOn?level:1};
const colors=()=>{app.style.setProperty('--h1',vipOn?C[level-1][0]:'#444');app.style.setProperty('--h2',vipOn?C[level-1][1]:'#777')};
VIPS.splice(0,VIPS.length,...C.map(()=>['','👑',45]));
ring=()=>{};deco=()=>{};decoN=e=>{if(e&&e.id=='av'&&!e.querySelector('.nm'))e.append(el('span','nm',me))};
let t1,t2;
const hide=()=>{$('hvfull')?.remove();$('hvban')?.remove();clearTimeout(t1);clearTimeout(t2)};
entry=()=>{hide();if(!vipOn||!$('room').classList.contains('on'))return;
const b=el('div','hvs','🪽 👑 VIP '+level+'  '+me+' room mein aaya 👑 🪽');b.id='hvban';app.append(b);t2=setTimeout(()=>b.remove(),3000)};
const frame_=a=>{if(!a)return;a.querySelectorAll('.hvf,.hvc,.fr6').forEach(x=>x.remove());a.style.boxShadow='';if(!vipOn||frame==-1)return;a.style.position='relative';a.style.overflow='visible';a.append(el('span','hvf'),el('span','hvc','👑'))};
const chat=()=>{$('chat').querySelectorAll('p').forEach(p=>{const n=p.firstElementChild;if(p.classList.contains('plate')){p.remove();return}
if(!vipOn){p.classList.remove('p6','hvb','hvs');p.querySelectorAll('.hvbadge').forEach(x=>x.remove());if(n)n.onclick=null;return}
if(!n||!p.textContent.includes(me+': ')||p.querySelector('.hvbadge'))return;p.classList.remove('p6');p.classList.add('hvb','hvs');n.onclick=null;p.prepend(el('i','hvbadge','VIP '+level))})};
new MutationObserver(chat).observe($('chat'),{childList:true});
const d0=draw;draw=function(){syncVip();colors();d0();if(cur){const i=cur.seats.indexOf(me);if(i>-1)frame_($('seats').children[i].firstElementChild)}chat()};
const p0=profile;profile=function(){syncVip();colors();p0();frame_($('av'));const c=$('pid').querySelector('.vipchip:not(.svip)');if(c){c.textContent=vipOn?'👑 VIP '+level:'VIP Off';c.style.background=vipOn?`linear-gradient(90deg,${C[level-1][0]},${C[level-1][1]})`:'#8b7aa8';c.style.color='#fff';c.style.opacity=vipOn?'1':'.9'}};
const e0=enter;enter=r=>{syncVip();colors();e0(r)};
const refresh=()=>{syncVip();colors();saveVip();hide();$('chat').querySelectorAll('.hvbadge').forEach(x=>x.remove());$('chat').querySelectorAll('p.hvb').forEach(p=>{p.classList.remove('hvb','hvs','p6')});profile();if(cur)draw()};
htApplyVip=n=>{level=n>=1&&n<=10?n:level;frame=0;vipOn=true;refresh();entry()};
htRemoveVip=()=>{vipOn=false;frame=0;refresh()};
const f0=feature;feature=t=>{if(t!='VIP')return f0(t);const g=el('div','hvgrid');
C.forEach(([a,b],i)=>{const k=el('button',vipOn&&level==i+1?'on':'','👑 VIP '+(i+1));k.type='button';k.style.background=`linear-gradient(135deg,${a},${b})`;k.onclick=()=>{htApplyVip(i+1);$('sheet').hidden=true};g.append(k)});
sheet('VIP 1 se 10',[el('p','',vipOn?('Abhi VIP '+level+' laga hai. Band karne ke liye niche dabayein.'):'VIP abhi band hai. Sirf aap lagayein tabhi lagega.'),g,btn(vipOn?'VIP band karein':'VIP band hai',()=>{htRemoveVip();feature('VIP')},'pill')])};
['back','rmin'].forEach(id=>$(id)?.addEventListener('click',hide));
syncVip();colors();profile()})();

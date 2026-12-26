
(()=>{const header=document.querySelector('#home header'),top=el('div','top3'),bn=el('div','bn'),ln=el('div','ln'),q=$('q');
const mine=btn('My Room',()=>{const r=rooms.find(r=>r.mine);r?enter(r):$('new').onclick()},'g');
const srch=btn('',()=>{q.hidden=!q.hidden;if(!q.hidden)q.focus();else{q.value='';home()}},'top-ic');srch.innerHTML=HT_ICONS.svg('search',17);srch.setAttribute('aria-label','Search');
const bell=btn('',()=>sheet('Notifications',[el('p','','Abhi koi nayi notification nahi.'),btn('Rank dekhein',()=>{$('sheet').hidden=true;$('rankbtn')?.click()},'rb')]),'top-ic');bell.innerHTML=HT_ICONS.svg('bell',17);bell.setAttribute('aria-label','Notifications');
top.append(el('b','lg3 g','H'),el('b','','Ham Tum Live'),mine,srch,bell);
q.hidden=true;header.prepend(top,q,bn);$('tabs').after(ln);
const slides=[['Join Live Rooms & Make New Friends','Room mein seat par baitho aur naye dost banao.'],['Apna Room Banao','My Room dabao aur doston ko bulao.'],['Naye Frames Store Mein','Profile ke Store se apna frame chunein.']];let n=0,cat='All';
const stats=()=>[rooms.filter(r=>r.seats.some(Boolean)).length,rooms.reduce((a,r)=>a+r.seats.filter(Boolean).length,0)];
function banner(){const d=el('div','dots3');slides.forEach((_,i)=>d.append(el('i',i==n?'on':'')));
const mic=el('div','mic3');mic.innerHTML=HT_ICONS.svg('mic',28);
bn.replaceChildren(el('h2','',slides[n][0]),el('p','',slides[n][1]),mic,d)}
bn.onclick=()=>{n=(n+1)%3;banner()};
const old=home;home=function(){tab='Sab';land='Trend';old();
chips('tabs',['All','Music','Comedy','Poetry','Gaming','Dosti'],cat,x=>{cat=x;home()});
$('grid').querySelectorAll('.c').forEach(c=>{const id=c.textContent.match(/Room ID: (\d+)/)?.[1],r=rooms.find(r=>r.id==id);if(r&&cat!='All'&&(r.cat||'Dosti')!=cat)c.remove()});
if(!$('grid').querySelector('.c'))$('grid').replaceChildren(el('p','','Is category mein abhi koi room nahi.'));
const[l,o]=stats();
const lnB=el('b');lnB.innerHTML='<span class="ht-dot live"></span> Live Now';
ln.replaceChildren(lnB,el('em','',l+' Live · '+o+' Online'));banner()};
q.oninput=home;
const cats={'Priya':'Dosti','Sham ki chai':'Poetry','Dosti adda':'Dosti','Gaane sunao':'Music','Antakshari':'Music'};rooms.forEach(r=>r.cat=cats[r.host]||'Comedy');
const make=$('new').onclick;$('new').onclick=e=>{const k=cat=='All'?'Dosti':cat,before=rooms.length;make(e);const f=$('ask').onsubmit;$('ask').onsubmit=ev=>{f(ev);if(rooms.length>before)rooms[0].cat=k}};
const I={home:['Home','<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>'],moment:['Discover','<circle cx="12" cy="12" r="9"/><path d="M16 8l-2 6-6 2 2-6z"/>'],msgs:['Messages','<path d="M21 12a9 9 0 01-13 8l-5 1 1-5a9 9 0 1117-4z"/>'],profile:['Profile','<circle cx="12" cy="8" r="4"/><path d="M4 21c1-9 15-9 16 0"/>']};
let guard=false;const oldNav=navDraw;navDraw=function(){const on=document.querySelector('.s.on')?.id;$('nav').replaceChildren(...Object.entries(I).map(([id,[t,svg]])=>{const b=el('button',id==on?'sel':'');b.innerHTML='<svg viewBox="0 0 24 24">'+svg+'</svg>'+t;
b.onclick=()=>{if(id=='home'){show('home');home();return}if(guard)return;guard=true;oldNav();const want={moment:'Moment',msgs:'Message',profile:'Profile'}[id];const o=[...$('nav').children].find(x=>x.textContent.trim()==want);o?o.click():show(id);guard=false;navDraw()};return b}))};
})();

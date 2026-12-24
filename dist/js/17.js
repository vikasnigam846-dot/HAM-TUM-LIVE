
(()=>{const need=l=>10*(l-1)*(l-1);
let xp=0;try{xp=Math.max(0,+localStorage.getItem('htSent')||0)}catch(e){}
const info=()=>{const l=Math.min(100,1+Math.floor(Math.sqrt(xp/10))),pc=l==100?100:Math.floor((xp-need(l))*100/(need(l+1)-need(l)));return{l,pc}};
const paint=()=>{const b=$('mylv')?.firstElementChild;if(b){const{l,pc}=info();b.textContent='📤 Sending Lv.'+l+' · '+pc+'%';b.onclick=page}};
function page(){const{l,pc}=info(),bar=el('div','lvbar'),f=el('i');f.style.width=pc+'%';bar.append(f);
const rows=[2,5,10,20,30,40,50,60,70,80,90,100].map(n=>{const r=el('div','lvrow');r.append(el('span','',(l>=n?'✅ ':'🔒 ')+'Level '+n),el('span','',need(n).toLocaleString('en-IN')+' coins'));return r});
sheet('📤 Sending Level',[el('h3','','Level '+l+' / 100  ·  '+pc+'%'),bar,el('p','','Kul bheja: '+xp.toLocaleString('en-IN')+' coins'),el('p','',l==100?'👑 Sabse bada level mil gaya!':'Level '+(l+1)+' ke liye '+(need(l+1)-xp).toLocaleString('en-IN')+' coins aur bhejein'),...rows])}
const add=c=>{const a=info().l;xp+=c;try{localStorage.setItem('htSent',xp)}catch(e){}const b=info().l;if(b>a&&cur&&$('room').classList.contains('on'))say('System','🎉 '+me+' Sending Level '+b+' par pahunch gaye!');paint()};
const s0=say;say=function(n,t){s0(n,t);if(n==me&&String(t).includes(' bheja → ')){const g=[['🌹 Gulab',10],['🍫 Chocolate',20],['💍 Ring',50],['🚗 Car',100],['👑 Crown',200]].find(g=>String(t).startsWith(g[0]));if(g)add(g[1])}};
const sent=()=>{try{return posts.reduce((n,p)=>n+(p.g||0),0)}catch(e){return 0}};let last=sent();
document.addEventListener('click',()=>setTimeout(()=>{const n=sent();if(n>last)add((n-last)*10);last=n}),true);
const p0=profile;profile=function(){p0();paint()};
const f0=feature;feature=t=>t=='Level'?page():f0(t);paint()})();

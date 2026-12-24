
(()=>{const q=[];let busy=null;
const next=()=>{if(busy||!q.length)return;const x=q.shift(),b=el('div');b.id='gban';
const ph=el('div','ph',x.pic?'':x.from[0]);if(x.pic)ph.style.backgroundImage=`url("${x.pic}")`;
const t=el('div','tx');t.append(el('b','',x.from),el('span','',x.to+' ko '+x.name+' bheja · '+x.price+' coins'));
b.append(ph,t,el('div','gi',x.icon));$('room').append(b);busy=b;
const done=()=>{if(busy!==b)return;b.remove();busy=null;next()};b.addEventListener('animationend',e=>{if(e.target===b&&e.animationName=='gbrun')done()});setTimeout(done,5600)};
const G=[['🌹','Gulab',10],['🍫','Chocolate',20],['💍','Ring',50],['🚗','Car',100],['👑','Crown',200]];
const s0=say;say=function(n,t){s0(n,t);const m=String(t).match(/^(\S+) (.+?) bheja → (.+)$/u);if(!m)return;const g=G.find(g=>g[1]==m[2]);if(!g)return;
q.push({from:n,to:m[3],icon:g[0],name:g[1],price:g[2],pic:n==me?photo:''});next()};
['back','rmin'].forEach(id=>$(id)?.addEventListener('click',()=>{q.length=0;busy?.remove();busy=null}))})();

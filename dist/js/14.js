
(()=>{const mini=$('mini'),app=$('app');let d=null,moved=false;
const place=(x,y)=>{const w=app.clientWidth,h=app.clientHeight;x=Math.max(4,Math.min(x,w-72));y=Math.max(4,Math.min(y,h-80));
[['left',x+'px'],['top',y+'px'],['right','auto'],['bottom','auto']].forEach(([k,v])=>mini.style.setProperty(k,v,'important'));return[x,y]};
let pos=null;try{pos=JSON.parse(localStorage.getItem('htMiniPos'))}catch(e){}
new MutationObserver(()=>{if(!mini.hidden&&pos)place(...pos)}).observe(mini,{attributes:true,attributeFilter:['hidden']});
mini.addEventListener('pointerdown',e=>{moved=false;d={x:e.clientX,y:e.clientY,l:mini.offsetLeft,t:mini.offsetTop};mini.setPointerCapture(e.pointerId)});
mini.addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!moved&&Math.hypot(dx,dy)<8)return;moved=true;pos=place(d.l+dx,d.t+dy)});
const end=()=>{d=null;if(moved)try{localStorage.setItem('htMiniPos',JSON.stringify(pos))}catch(e){}};
mini.addEventListener('pointerup',end);mini.addEventListener('pointercancel',end);
mini.addEventListener('click',e=>{if(moved){e.stopImmediatePropagation();moved=false}},true);
const menu=$('morem');
[['image','Room photo',()=>document.querySelector('#room header>label.pill input').click()],['lock','Room lock',()=>$('lock').click()]].forEach(([ic,t,fn])=>{const b=el('button');b.type='button';b.innerHTML=HT_ICONS.svg(ic,16)+' '+t;b.onclick=()=>{menu.hidden=true;fn()};menu.append(b)})})();


const covers={};try{Object.assign(covers,JSON.parse(localStorage.getItem('htCovers')||'{}'))}catch(e){}
let nextId=100001;rooms.forEach(r=>{r.host=r.n.replace(/ \(.*/,'');r.seats.fill(null)});
const goIn=enter;enter=r=>{rooms.forEach(o=>{if(o!=r)o.seats=o.seats.map(x=>x==me?null:x)});goIn(r)};const rid=r=>r.id||(r.id=nextId++);[...rooms].forEach(rid);
home=function(){navDraw();chips('tabs',['Sab','Live','Voice','PK','Call','Follow'],tab,x=>{tab=x;home()});chips('lands',['Trend','India','Egypt','Russia'],land,x=>{land=x;home()});
const q=$('q').value.toLowerCase(),list=rooms.filter(r=>(tab=='Sab'||(tab=='Follow'?r.f:r.t==tab))&&(land=='Trend'||r.l==land)&&r.n.toLowerCase().includes(q));
const count=r=>r.seats.filter(Boolean).length;list.sort((a,b)=>count(b)-count(a));
$('grid').replaceChildren(...list.map(r=>{const c=el('button','c'),n=r.seats.filter(Boolean).length,pic=covers[r.n];
const top=el('div','cv'),info=el('div','inf'),who=el('div','cardhost'),host=r.host||(r.mine?me:'Ham Tum');
top.style.background=pic?`url(${pic}) center/cover`:`linear-gradient(135deg,hsl(${(rid(r)*67)%360} 65% 52%),#e8336d)`;
const badge=el('span','badge'+(n?' live':''));badge.innerHTML=`<span class="ht-dot ${n?'on':'off'}"></span> `+(n?'ONLINE':'OFF');
const cnt=el('span','cnt');cnt.innerHTML=HT_ICONS.svg('headphones',12)+' '+n;
top.append(badge,cnt);
if(!pic){const nt=el('span','note');nt.innerHTML=HT_ICONS.svg('music',24);top.append(nt)}
const d=el('div');d.append(el('span','',host),el('small','rid','Room ID: '+rid(r)));who.append(el('span','dp',host[0]),d);
const rn=el('b');if(r.pin)rn.innerHTML=HT_ICONS.svg('lock',13)+' ';rn.append(r.n);
info.append(rn,who);c.append(top,info);
c.onclick=()=>r.pin&&!r.mine?ask('Room locked hai. PIN daalein',p=>p==r.pin?enter(r):ask('Galat PIN. Dobara daalein',p=>p==r.pin&&enter(r))):enter(r);return c}));
if(!list.length)$('grid').append(el('p','','Yahan abhi koi room nahi. + Room se banayein.'))};
tab='Sab';$('q').oninput=home;
const make=$('new').onclick;$('new').onclick=e=>{if(tab=='Sab')tab='Live';make(e)};
const pick=el('label','pill'),file=el('input');pick.innerHTML=HT_ICONS.svg('camera',17);file.type='file';file.accept='image/*';file.hidden=true;pick.setAttribute('aria-label','Room photo badlein');pick.append(file);$('lock').before(pick);
file.onchange=()=>{const f=file.files[0];if(!f)return;const img=new Image(),u=URL.createObjectURL(f);
img.onload=()=>{const k=Math.min(1,600/Math.max(img.width,img.height)),cv=el('canvas');cv.width=img.width*k;cv.height=img.height*k;cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
covers[cur.n]=cv.toDataURL('image/jpeg',.8);URL.revokeObjectURL(u);try{localStorage.setItem('htCovers',JSON.stringify(covers))}catch(e){}file.value='';say('System','Room ki photo lag gayi')};img.src=u};

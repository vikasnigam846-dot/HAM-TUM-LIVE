
(()=>{const F=[['Room theme',''],['Dark','#081413'],['Teal','linear-gradient(#0d9488,#081413)'],['Orange','linear-gradient(#b45309,#140b04)'],['Neela','linear-gradient(#1d4ed8,#050a1f)'],['Gulabi','linear-gradient(#be185d,#1f0512)']];
let bg={};try{bg=JSON.parse(localStorage.getItem('htBg')||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem('htBg',JSON.stringify(bg))}catch(e){say('System','Photo badi hai, app band karne par save nahi rahegi')}};
const room=$('room'),apply=()=>{};
const d0=draw;draw=function(){d0();apply()};
const menu=el('div','pop');menu.id='bgm';menu.hidden=true;room.append(menu);
const set=v=>{if(v)bg[cur.n]=v;else delete bg[cur.n];save();draw();build()};
function build(){const g=el('div');F.forEach(([n,v])=>{const b=el('button',(bg[cur.n]||'')==v?'on':'',n);b.type='button';b.style.background=v||'#3b145c';b.onclick=()=>set(v);g.append(b)});
const l=el('label','','🖼️ Gallery'),i=el('input');l.style.background='#111';i.type='file';i.accept='image/*';
i.onchange=()=>{const f=i.files[0];if(!f)return;const img=new Image(),r=new FileReader();img.onload=()=>{const k=Math.min(1,1080/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);set(`linear-gradient(#0005,#0007),url("${c.toDataURL('image/jpeg',.8)}") center/cover`)};img.onerror=()=>say('System','Yeh photo nahi khul saki');r.onload=()=>img.src=r.result;r.readAsDataURL(f)};
l.append(i);g.append(l);menu.replaceChildren(el('b','','🎨 Background filter'),g)}
const dots=el('button','pill','⋮');dots.type='button';dots.id='dots';dots.setAttribute('aria-label','Background filter');$('title').after(dots);
menu.onclick=e=>e.stopPropagation();
dots.onclick=e=>{e.stopPropagation();if(menu.hidden)build();menu.hidden=!menu.hidden};
document.addEventListener('click',()=>menu.hidden=true);
$('back').addEventListener('click',()=>menu.hidden=true)})();

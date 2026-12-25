
(()=>{let info={};try{info=JSON.parse(localStorage.getItem('htMe')||'{}')}catch(e){}
const G={Priya:'f',Neha:'f',Simran:'f',Ravi:'m',Aman:'m'};
const apply=()=>{if(info.name&&info.name!=me){rooms.forEach(r=>r.seats=r.seats.map(x=>x==me?info.name:x));me=info.name}if(info.photo)photo=info.photo};apply();
if(info.rname&&info.name&&!rooms.some(r=>r.mine||r.n==info.rname))rooms.unshift({n:info.rname,host:info.name,id:100100,l:'India',t:'Live',v:1,pin:'',mine:1,cat:'Dosti',seats:Array(9).fill(null),chat:[]});
function mark(){document.querySelectorAll('#pn,#seats .seat>span,#home .cardhost div>span:first-child,#mbody b,#sc p').forEach(e=>{const t=e.textContent.split('·').pop().replace(/^\s*VIP\d+ /,'').replace(/[^\p{L}\p{M}\p{N} .]/gu,'').trim(),g=t==me?info.gender:G[t];
if(g){if(e.dataset.g!=g)e.dataset.g=g}else if(e.dataset.g)delete e.dataset.g});
const d=info.dob?info.dob.split('-').reverse().join('-'):'';if(d&&$('pid').dataset.dob!=d)$('pid').dataset.dob=d}
new MutationObserver(mark).observe($('app'),{childList:true,subtree:true,characterData:true});
function form(){const my=rooms.find(r=>r.mine&&!r.official);let pic=photo||'';
const pv=el('div','pv',pic?'':me[0]);pv.style.margin='4px auto 10px';const show_=()=>{if(pic){pv.textContent='';pv.style.backgroundImage=`url(${pic})`}};show_();
const inp=(type,val)=>{const i=el('input','frm');i.type=type;if(type!='file')i.value=val;return i};
const f=inp('file');f.accept='image/*';const nm=inp('text',me=='Aap'?'':me),rn=inp('text',my?my.n:''),dob=inp('date',info.dob||''),gd=el('select','frm'),err=el('p');nm.maxLength=rn.maxLength=30;dob.max=new Date().toISOString().slice(0,10);
[['','Chunein'],['m','Male'],['f','Female']].forEach(([v,t])=>gd.append(new Option(t,v)));gd.value=info.gender||'';
f.onchange=()=>{const x=f.files[0];if(!x)return;const img=new Image(),u=URL.createObjectURL(x);img.onload=()=>{const k=Math.min(1,500/Math.max(img.width,img.height)),c=el('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);pic=c.toDataURL('image/jpeg',.8);URL.revokeObjectURL(u);show_()};img.src=u};
const save=go=>{const name=nm.value.trim(),room=rn.value.trim();if(!name||!room||!gd.value||!dob.value){err.textContent='Naam, room ka naam, male/female aur date of birth bharein.';return}
if(!window.htAdult(dob.value)){err.textContent='18 saal se kam ke liye room open nahi hota. Sahi date of birth chunein.';return}
if(rooms.some(r=>r!=my&&(r.n==room||(!r.official&&r.host==name)))){err.textContent='Yeh naam pehle se hai, doosra likhein.';return}
try{info=Object.assign(JSON.parse(localStorage.getItem('htMe')||'{}'),info)}catch(e){}info=Object.assign({},info,{name,gender:gd.value,dob:dob.value,rname:room,photo:pic||info.photo||''});saveMe();apply();
let r=my;if(!r){r={n:room,l:'India',t:'Live',v:1,pin:'',mine:1,cat:'Dosti',seats:[me,null,null,null,null,null,null,null,null],chat:[]};rooms.unshift(r)}
if(r.n!=room&&covers[r.n]){covers[room]=covers[r.n];delete covers[r.n]}r.n=room;r.host=me;if(pic)covers[room]=pic;try{localStorage.setItem('htCovers',JSON.stringify(covers))}catch(e){}
$('sheet').hidden=true;if(go)enter(r);else home()};
const L=t=>el('b','',t);
openCR({nm,rn,gd,dob,err,save,pic,setPic:v=>pic=v})}
const saveMe=()=>{try{localStorage.setItem('htMe',JSON.stringify(info))}catch(e){}try{const a=JSON.parse(localStorage.getItem('htAuth')||'{}');if(info.name)a.name=info.name;if(info.photo)a.photo=info.photo;a.signedIn=true;localStorage.setItem('htAuth',JSON.stringify(a))}catch(e){}};
const syncMe=()=>{let ch=false;if(me&&me!='Aap'&&info.name!=me){info.name=me;ch=true}if(photo&&info.photo!=photo){info.photo=photo;ch=true}if(ch)saveMe()};
const p7=profile;profile=function(){p7();syncMe()};
addEventListener('pagehide',syncMe);
document.addEventListener('visibilitychange',()=>{if(document.hidden)syncMe()});
if(info.name||info.photo)profile();
const e7=enter;enter=function(r){
  if(info.dob&&!window.htAdult(info.dob)){
    sheet('⚠️ 18+ age limit',[el('p','','Aapki umar 18 saal se kam hai. Is app me room open nahi ho sakta. Sahi date of birth daalein.')]);
    return;
  }
  return e7(r);
};
const bind=()=>{const b=[...document.querySelectorAll('.top3 button')].find(x=>x.textContent=='My Room');if(b)b.onclick=()=>{const my=rooms.find(r=>r.mine&&!r.official);if(my)enter(my);else form()}};bind();
const oldNav=navDraw;navDraw=function(){oldNav();const n=$('nav'),b=[...n.children];if(b.length!=4)return;const on=document.querySelector('.s.on')?.id,[home_,disc,msg]=b,m=el('button',on=='moment'?'sel':'');
m.innerHTML='<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="1.5"/><path d="M5 19l6-7 8 8"/></svg>Moment';m.onclick=disc.onclick;disc.classList.remove('sel');
disc.onclick=()=>{show('home');home();$('q').hidden=false;$('q').focus()};n.insertBefore(m,msg)};
})();

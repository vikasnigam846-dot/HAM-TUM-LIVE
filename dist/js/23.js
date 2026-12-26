
(()=>{const G={Priya:'f',Neha:'f',Simran:'f',Ravi:'m',Aman:'m'},load=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')}catch(e){return{}}},store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const F=load('htFollow'),s0=sheet;sheet=function(t,x){$('sheet').classList.remove('pf');s0(t,x);const p=t=='Profile'&&$('sc').querySelector('.pname');if(p)prof(p.textContent)};
const can=()=>cur.mine||(cur.admins||[]).includes(me),close=()=>$('sheet').hidden=true;
const flip=(k,v)=>{const a=cur[k]=cur[k]||[],i=a.indexOf(v);i<0?a.push(v):a.splice(i,1);return i<0};
function prof(n,more){const own=n==me,at=cur.seats.indexOf(n),g=own?load('htMe').gender:G[n],box=el('div','pc');
let h=7;for(const c of n)h=(h*31+c.codePointAt(0))%89999999;const id=own?uidNo:10000000+h;
const av=el(own?'label':'div','pav',own&&photo?'':n[0]);if(own){if(photo)av.style.backgroundImage=`url("${photo}")`;const f=el('input');f.type='file';f.accept='image/*';
f.onchange=()=>{const x=f.files[0];if(!x)return;const img=new Image(),u=URL.createObjectURL(x);img.onload=()=>{const c=el('canvas'),m=Math.min(img.width,img.height);c.width=c.height=256;c.getContext('2d').drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,256,256);photo=c.toDataURL('image/jpeg',.85);const o=load('htMe');o.photo=photo;store('htMe',o);URL.revokeObjectURL(u);draw();prof(n)};img.src=u};av.append(f)}
const chips=el('div','ch'),owner=own?cur.mine:n==(cur.host||cur.n);
chips.append(...[svip&&own?'💎 SVIP'+(svip===true?'':svip):'',own&&vipOn?'👑 VIP '+vip:'Lv.1',owner?'Owner':(cur.admins||[]).includes(n)?'Admin':''].filter(Boolean).map(x=>el('i','',x)));
const bar=el('div','idr'),cpId=btn('',()=>{const no=()=>say('System','ID: '+id);navigator.clipboard?navigator.clipboard.writeText(String(id)).then(()=>say('System','ID copy ho gayi'),no):no()});cpId.innerHTML=HT_ICONS.svg('copy',14);cpId.setAttribute('aria-label','Copy ID');
const flg=el('span','flag');flg.innerHTML=HT_ICONS.svg('flagIn',18);
bar.append(flg,el('span','','| '+id),cpId);
if(own){let fr=frame==-1?$('av').querySelector('.sv')?.cloneNode():null;if(fr){av.classList.add('fr');av.append(fr)}}
const tl=el('div','tl'),tile=(ic,t,f,c,on)=>{const b=btn(t,f,(c||'')+(on?' on':''));const i=el('i');i.innerHTML=HT_ICONS.svg(ic,20);b.prepend(i);tl.append(b)};
const adm=f=>()=>{if(!can())return say('System','Yeh sirf owner ya admin kar sakte hain');f();draw();prof(n)};
const info=()=>prof(n,!more);
if(own){tile('user','Profile',info,'w');tile('sofa','Seat leave',()=>{const k=cur.seats.indexOf(me);if(k<0)return say('System','Aap seat par nahi hain');cur.seats[k]=null;close();say(me,'seat chhod di')},'w');tile('gift','Gifting',()=>giftSheet(),'w')}
else{const m=(cur.muted||[]).includes(n),ban=(cur.banned||[]).includes(n),ad=(cur.admins||[]).includes(n),lk=(cur.locked||[]).includes(at);
tile('user','Profile',info,'h');tile('comment','Chat',()=>pm(n),'h');tile(lk?'unlock':'lock',lk?'Unlock':'Lock',adm(()=>{if(at<0)return say('System',n+' seat par nahi hai');if(flip('locked',at))cur.seats[at]=null}),'',lk);
tile(m?'mic':'micOff',m?'Unmute Mic':'Mute Mic',adm(()=>say('System',n+(flip('muted',n)?' ka mic mute':' ka mic chalu'))),'',m);
tile('exit','Kick',adm(()=>{if(owner)return say('System','Owner ko kick nahi kar sakte');kick(n);cur.members=(cur.members||[]).filter(x=>x!=n);say('System',n+' ko room se nikal diya')}));
tile('ban',ban?'Unban Chat':'Ban Public Chat',adm(()=>say('System',n+(flip('banned',n)?' ki chat band':' ki chat chalu'))),'',ban);
tile('sofa','Remove',adm(()=>at<0?say('System',n+' seat par nahi hai'):kick(n)),'c2');tile('star',ad?'Remove Admin':'Make Admin',adm(()=>toggleAdmin(n)),'w')}
const fol=btn(F[n]?'Following':'Follow',()=>{F[n]=!F[n];store('htFollow',F);prof(n)});fol.prepend(HT_ICONS.svg(F[n]?'check':'plus',15),' ');
const sgBtn=btn('Send Gifts',()=>giftSheet(own?undefined:n));sgBtn.prepend(HT_ICONS.svg('gift',15),' ');
const bt=el('div','bt');if(!own)bt.append(fol,sgBtn);
const name=el('h3','',n);if(g){const gs=el('span','pf-g');gs.innerHTML=HT_ICONS.svg(g=='m'?'male':'female',15);name.append(' ',gs)}
const C=load('htCP'),mate=C[n==me?'@me':n],sky=el('div','sky');sky.append(name,bar,chips);
const menu=el('div','dm3');menu.hidden=true;const dot=btn('',()=>menu.hidden=!menu.hidden,'c3 l');dot.innerHTML=HT_ICONS.svg('more',18);dot.setAttribute('aria-label','Options');
menu.append(btn('@ Mention',()=>{close();$('msg').value='@'+n+' ';$('msg').dispatchEvent(new Event('input'));$('msg').focus()}),btn('Report',()=>{if(own)return say('System','Apni profile report nahi kar sakte');menu.replaceChildren(...['Gaali','Spam','Fake profile'].map(r=>btn(r,()=>{const R=load('htReports');R[n]=r;store('htReports',R);menu.replaceChildren(el('small','','Report is phone par note hui. Abhi kisi ko bheji nahi gayi.'))})))}));
const cp=btn('',()=>{const save=v=>{const o=load('htCP');const k=own?'@me':n;if(v){o[k]=v}else delete o[k];if(!own){if(v)o['@me']=n;else delete o['@me']}else if(v)o[v]='@me';if(!v&&mate)delete o[mate=='@me'?'@me':mate];store('htCP',o);prof(n)};
if(mate)return s0('CP hatayein?',[btn('CP hatayein',()=>save(''),'rb')]);if(!own)return save('@me');const L=[...new Set(['Priya','Ravi','Neha','Aman','Simran',...cur.seats.filter(x=>x&&x!=me)])];s0('CP chunein',L.map(x=>btn(x,()=>save(x),'rb')))},'c3 r');
cp.innerHTML=HT_ICONS.svg('heartFill',15)+(mate?'':' CP');
if(mate){const q=mate=='@me'?me:mate,d=el('span','mate',q==me&&photo?'':q[0]);if(q==me&&photo)d.style.backgroundImage=`url("${photo}")`;cp.append(d,el('small','',q))}
box.append(el('div','bar1'),dot,menu,cp,av,sky);if(more)box.append(el('p','',`${g?g=='m'?'Male':'Female':'Gender nahi bataya'} · Room: ${cur.n} · ${at<0?'Seat par nahi':at?'Seat '+at:'Host seat'}`));box.append(tl,bt);
s0(' ',[box]);$('sheet').classList.add('pf')}
window.userMenu=prof;})();

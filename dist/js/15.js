
(()=>{const idOf=n=>{if(n==me)return uidNo;let h=7;for(const c of n)h=(h*31+c.codePointAt(0))%89999999;return String(10000000+h)};
const lvl=()=>vip;
const tags=n=>{const t=[];if(n==me){if(vipOn)t.push('👑 VIP '+lvl());if(svip)t.push('💎 SVIP '+(svip===true?'':svip))}if(cur&&n==(cur.mine?me:cur.seats[0]))t.push('🏠 Host');if(cur&&cur.admins&&cur.admins.includes(n))t.push('👮 Admin');return t};
const tagRow=n=>{const d=el('div','ptags');d.append(...tags(n).map(x=>el('i','',x)));return d};
const close=()=>$('sheet').hidden=true;
const setDP=(f)=>{if(!f)return;const img=new Image(),r=new FileReader();img.onload=()=>{const c=document.createElement('canvas'),m=Math.min(img.width,img.height);c.width=c.height=256;c.getContext('2d').drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,256,256);photo=c.toDataURL('image/jpeg',.85);
try{const o=JSON.parse(localStorage.getItem('htMe')||'{}');o.photo=photo;localStorage.setItem('htMe',JSON.stringify(o))}catch(e){}profile();draw();card(me)};
img.onerror=()=>say('System','Yeh photo nahi khul saki');r.onload=()=>img.src=r.result;r.readAsDataURL(f)};
const dp=(n)=>{const mine=n==me,d=el(mine?'label':'div','pdp',mine&&photo?'':n[0]);if(mine){if(photo)d.style.backgroundImage=`url("${photo}")`;const i=el('input');i.type='file';i.accept='image/*';i.onchange=()=>setDP(i.files[0]);d.append(i)}return d};
function card(n){const list=[dp(n),el('div','pname',n),tagRow(n),el('div','pid','ID: '+idOf(n))];
if(n==me){list.push(el('div','pid','📷 DP badalne ke liye photo par touch karein'),btn('👑 VIP badlein',()=>feature('VIP'),'rb'),btn('💎 SVIP',()=>feature('SVIP'),'rb'));
if(cur.seats.includes(me))list.push(btn('🪑 Seat chhodein',()=>{cur.seats[cur.seats.indexOf(me)]=null;close();say(me,'seat chhod di')},'rb'))}
else{list.push(btn('💬 Private message',()=>pm(n),'rb'),btn('🎁 Gift bhejein',()=>giftSheet(n),'rb'));if((cur.mine||cur.admins?.includes(me))&&typeof userMenu=='function')list.push(btn('⚙️ Admin options',()=>userMenu(n),'rb'))}
sheet('Profile',list)}
const people=()=>[...new Set([me,...cur.seats.filter(Boolean)])];
function members(){sheet('👥 Joined members ('+people().length+')',[...people().map(n=>btn((n==me?'⭐ ':'👤 ')+n+'  ·  ID '+idOf(n)+(tags(n).length?'  ·  '+tags(n).join(' '):''),()=>card(n),'rb')),btn('⚙️ Room settings',()=>document.querySelector('#send .fb[aria-label="Room settings"]').click(),'rb')])}
const mem=el('button','pill');mem.type='button';mem.id='mem';mem.setAttribute('aria-label','Joined members');mem.onclick=members;$('pw').before(mem);
$('seats').addEventListener('click',e=>{const b=e.target.closest('.seat');if(!b)return;const n=cur.seats[[...$('seats').children].indexOf(b)];if(!n)return;e.stopImmediatePropagation();card(n)},true);
$('chat').addEventListener('click',e=>{const sp=e.target.closest('p>span');if(!sp)return;const n=sp.textContent.replace(/:\s*$/,'');if(n&&n!='System'){e.stopImmediatePropagation();card(n)}},true);
const d0=draw;draw=function(){d0();if(!cur)return;mem.textContent='👥 '+people().length;const i=cur.seats.indexOf(me);if(i>-1){const a=$('seats').children[i].firstElementChild;a.querySelector('.hvtag')?.remove();a.append(el('span','hvtag','VIP '+lvl()+(svip?' · SVIP':'')))}};
const e0=enter;enter=r=>{e0(r);if($('room').classList.contains('on'))say('System','👋 '+me+' room mein join hue')}})();

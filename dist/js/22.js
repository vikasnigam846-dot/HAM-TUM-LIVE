
(()=>{let M={};try{M=JSON.parse(localStorage.getItem('htMembers')||'{}')}catch(e){}
const joined=()=>(cur.members=cur.members||(M[rid(cur)]?['@me']:[]));
const owner=()=>cur.mine?me:cur.host||cur.n;
const all=()=>[...new Set([owner(),...joined().map(n=>n=='@me'?me:n)])];
window.memCount=()=>all().length;
const j=el('button','','+ Join');j.type='button';j.id='join';$('title').after(j);
j.onclick=e=>{e.stopPropagation();if(joined().includes('@me'))return;cur.members.push('@me');M[rid(cur)]=1;try{localStorage.setItem('htMembers',JSON.stringify(M))}catch(e){}
try{const jr=JSON.parse(localStorage.getItem('htJoinedRooms')||'[]');const id=rid(cur);if(!jr.some(x=>x.id==id)){jr.unshift({id,n:cur.n,host:owner(),cover:covers[cur.n]||''});localStorage.setItem('htJoinedRooms',JSON.stringify(jr))}}catch(e){}say('System','🤝 '+me+' room ke member ban gaye')};
const list=()=>sheet('👥 Members ('+all().length+')',all().map(n=>btn((n==owner()?'👑 ':(cur.admins||[]).includes(n)?'👮 ':'👤 ')+n+(n==me?' (Aap)':''),()=>{userMenu(n)},'rb')));
$('mem').onclick=list;
const d=draw;draw=function(){d();if(!cur)return;const in_=joined().includes('@me');j.textContent=in_?'Joined ✓':'Join';$('title').querySelector('small')?.append(j);$('mem').innerHTML=HT_ICONS.svg('users',14)+' '+all().length};
const s=sheet;sheet=function(t,x){s(t,x);const p=$('sc').querySelector('.pname');if(!p)return;let g;if(p.textContent==me){try{g=JSON.parse(localStorage.getItem('htMe')||'{}').gender}catch(e){}}else g={Priya:'f',Neha:'f',Simran:'f',Ravi:'m',Aman:'m'}[p.textContent];if(g)p.dataset.g=g}})();

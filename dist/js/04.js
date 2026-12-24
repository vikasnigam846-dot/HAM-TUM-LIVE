
(()=>{const nine=r=>{while(r.seats.length<9)r.seats.push(null)};
const e0=enter;enter=r=>{nine(r);e0(r)};
const d0=draw;draw=function(){nine(cur);d0();
[...$('seats').children].forEach((b,i)=>{const lab=b.lastElementChild;if(!cur.seats[i]&&lab)lab.textContent=i?'Seat '+i:'Host';
if(i==0&&!cur.mine&&!cur.seats[0])b.onclick=()=>say('System','Yeh seat sirf host ke liye hai')});
const name=$('title').textContent,ic=el('i','',covers[cur.n]?'':cur.n[0]),t=el('span','',name);if(covers[cur.n])ic.style.backgroundImage=`url(${covers[cur.n]})`;
t.append(el('small','','Room ID: '+rid(cur)));$('title').replaceChildren(ic,t)};
function setup(){const ic=el('div','pv',covers[cur.n]?'':cur.n[0]);ic.style.margin='4px auto 12px';if(covers[cur.n])ic.style.backgroundImage=`url(${covers[cur.n]})`;
const who=cur.seats.filter(Boolean);
sheet('⚙️ Room settings',[ic,el('p','',cur.n+' · Room ID: '+rid(cur)),
btn('📷 Room photo badlein',()=>{$('sheet').hidden=true;document.querySelector('label[aria-label="Room photo badlein"] input').click()},'rb'),
btn('✏️ Room ka naam badlein',()=>{$('sheet').hidden=true;ask('Room ka naya naam',n=>{if(!n||rooms.some(r=>r.n==n))return;if(covers[cur.n]){covers[n]=covers[cur.n];delete covers[cur.n];try{localStorage.setItem('htCovers',JSON.stringify(covers))}catch(e){}}cur.n=n;draw()})},'rb'),
el('b','','👥 Joined members ('+who.length+')'),...(who.length?who.map(n=>el('p','',(n==cur.seats[0]?'👑 Host · ':'🎤 ')+n)):[el('p','','Abhi koi seat par nahi hai.')])])}
$('title').onclick=setup})();

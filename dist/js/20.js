
(()=>{const get=()=>{try{return JSON.parse(localStorage.getItem('htRoom')||'{}')}catch(e){return{}}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const own=()=>rooms.find(r=>r.mine),can=()=>cur.mine||(cur.admins||[]).includes(me);
const s=get(),o=own();if(o&&s.n){const{size,...rest}=s;Object.assign(o,rest);while(o.seats.length<size)o.seats.push(null)}
const keep=()=>{if(!cur.mine)return;const{n,cat,lang,ann,hidden,pin}=cur;put('htRoom',{n,cat,lang,ann,hidden,pin,size:cur.seats.length})};
const s0=sheet;sheet=function(t,x){$('sheet').classList.remove('ri');s0(t,x)};
const done=()=>{keep();draw();info()};
const guard=f=>()=>can()?f():say('System','Yeh sirf owner ya admin badal sakte hain');
const prompt_=(t,max,f)=>{$('ans').maxLength=max;ask(t,v=>{$('ans').maxLength=30;f(v)})};
const list=(t,items,f)=>sheet(t,items.map(x=>btn(x,()=>{f(x);done()},'rb')));
function rename(){prompt_('Room ka naya naam',30,n=>{if(!n||rooms.some(r=>r.n==n))return;if(covers[cur.n]){covers[n]=covers[cur.n];delete covers[cur.n];put('htCovers',covers)}
try{const m=JSON.parse(localStorage.getItem('htMe'));if(cur.mine&&m){m.rname=n;put('htMe',m)}}catch(e){}cur.n=n;done()})}
function seats(){list('Room seats',['8 Seats','12 Seats'],x=>{const k=parseInt(x)+1;if(cur.seats.slice(k).some(Boolean))return say('System','Pehle upar wali seats khali karein');cur.seats.length=Math.min(cur.seats.length,k);while(cur.seats.length<k)cur.seats.push(null);cur.locked=(cur.locked||[]).filter(i=>i<k)})}
function entry_(){if(cur.pin){cur.pin='';done()}else prompt_('4 ank ka PIN rakhein',4,p=>{if(/^\d{4}$/.test(p))cur.pin=p;else say('System','PIN 4 ank ka hona chahiye');done()})}
function copy(){const id=String(rid(cur)),ok=()=>say('System','UID copy ho gaya: '+id),no=()=>say('System','UID: '+id);navigator.clipboard?navigator.clipboard.writeText(id).then(ok,no):no()}
const P={cover:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M4 18l6-6 4 4 2-2 4 4"/>',uid:'<path d="M5 11a7 7 0 0114 0v3M8 19v-8a4 4 0 018 0v6M12 11v10"/>',name:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-8 15-8 16 0"/>',topic:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',seat:'<path d="M7 12V5h10v7M4 11v7h16v-7M6 18v3M18 18v3"/>',level:'<path d="M3 8l5 4 4-7 4 7 5-4-2 11H5z"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-7 6-7 12 0 18 7-6 7-12 0-18"/>',theme:'<path d="M12 3a9 9 0 100 18c3 0 0-4 3-5s6 1 6-4-4-9-9-9zM7 11h.01M10 7h.01M15 7h.01"/>',people:'<circle cx="9" cy="8" r="4"/><path d="M2 21c1-8 13-8 14 0M17 5a3 3 0 010 7M19 15q3 2 3 5"/>'};
const row=(ic,label,val,f,cls)=>{const b=btn('',f),t=el('span','',label);if(ic){const i=el('i');i.innerHTML='<svg viewBox="0 0 24 24">'+P[ic]+'</svg>';b.append(i)}b.append(t,el('em',cls||'',val));return b};
const sub=(b,x)=>{b.querySelector('span').append(el('small','',x));return b};
const group=(...r)=>{const d=el('div','rg');d.append(...r);return d};
function info(){const pic=covers[cur.n],cover=row('cover','Room cover',pic?'':cur.n[0],guard(()=>{$('sheet').hidden=true;document.querySelector('label[aria-label="Room photo badlein"] input').click()}),'cv1');
if(pic)cover.lastChild.style.backgroundImage=`url("${pic}")`;
const an=el('div','an');
an.append(sub(row('', 'Room announcement','',guard(()=>prompt_('Announcement likhein',40,v=>{cur.ann=v;done()}))),cur.ann||'No announcement yet'));
const pr=sub(row('','Private room','',guard(()=>{cur.hidden=false;entry_()}),'sw'+(cur.pin?' on':'')),cur.pin?'PIN se locked':'PIN se lock karein');pr.setAttribute('aria-pressed',!!cur.pin);
sheet('Room Information',[group(cover,row('uid','UID',rid(cur)+' ⧉',copy),row('name','Room name',cur.n,guard(rename)),
row('topic','Room topic','🎵 '+(cur.cat||'Dosti'),guard(()=>list('Room topic',['Music','Comedy','Poetry','Gaming','Dosti'],x=>cur.cat=x))),
row('seat','Room seats',(cur.seats.length-1)+' Seats',guard(seats)),
row('level','Room level','Lv.'+(1+Math.floor(cur.chat.length/10)),()=>say('System','Har 10 chat message par room ka level badhta hai'),'lv1'),
row('globe','Room country / language',cur.lang||'Hindi',guard(()=>list('Language',['Hindi','English','Urdu','Arabic','Russian'],x=>cur.lang=x)))),
group(an,pr,row('theme','Themes','›',guard(themeSheet))),
group(row('people','Member List',memCount()+' people ›',()=>$('mem').click()))]);
$('sheet').classList.add('ri')}
$('title').onclick=info;
const h=home;home=function(){h();$('grid').querySelectorAll('.c').forEach(c=>{if(rooms.some(r=>r.hidden&&!r.mine&&c.textContent.includes('Room ID: '+r.id)))c.remove()})};$('q').oninput=()=>home();
const e=enter;enter=r=>{e(r);if(r.ann&&$('room').classList.contains('on'))say('System','📢 '+r.ann)};})();

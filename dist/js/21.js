
(()=>{const a=$('ans'),row=el('div'),lab=el('span'),n=el('span');row.id='qrow';n.id='qcount';row.append(lab,n);$('qtext').after(row);
const count=()=>n.textContent=a.value.length+'/'+a.maxLength;a.addEventListener('input',count);
const ask0=ask;ask=function(t,f){ask0(t,f);const k=/PIN/i.test(t)?'PIN':/announcement/i.test(t)?'Announcement':'Naam';lab.textContent=k;a.placeholder=k+' likhein…';count()};
$('ask').querySelector('.go').textContent='Theek Hai ✓';
$('no').addEventListener('click',()=>a.maxLength=30);
$('q').placeholder='Room ka naam ya ID search karein';
const h=home;home=function(){const q=$('q'),v=q.value.trim();if(!/^\d+$/.test(v))return h();q.value='';h();q.value=v;
$('grid').querySelectorAll('.c').forEach(c=>{if(!(c.textContent.match(/Room ID: (\d+)/)?.[1]||'').includes(v))c.remove()});
if(!$('grid').querySelector('.c'))$('grid').append(el('p','','Is ID ka koi room nahi mila.'))};
$('q').oninput=()=>home()})();

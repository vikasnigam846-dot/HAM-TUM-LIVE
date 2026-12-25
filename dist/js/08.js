
(()=>{
const box=$('cr');$('app').append(box);
let pic='',gender='Male';
const gs=box.querySelectorAll('[data-g]');
const pickG=g=>{gender=g;gs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.g==g))};
gs.forEach(b=>b.onclick=()=>pickG(b.dataset.g));
const clear=()=>{pic='';$('crimg').style.backgroundImage='';$('crdobt').textContent='';$('crname').value=$('crdob').value=$('crfile').value=$('crerr').textContent='';pickG('Male')};
$('crclear').onclick=clear;
$('crdob').onchange=e=>$('crdobt').textContent=e.target.value.split('-').reverse().join('/');
$('crdob').onclick=e=>{try{e.target.showPicker()}catch{}};
$('crback').onclick=()=>box.hidden=true;
$('crfile').onchange=e=>{const f=e.target.files[0];if(!f)return;const img=new Image(),u=URL.createObjectURL(f);
img.onload=()=>{const k=Math.min(1,600/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);pic=c.toDataURL('image/jpeg',.8);$('crimg').style.backgroundImage=`url(${pic})`;URL.revokeObjectURL(u)};
img.onerror=()=>$('crerr').textContent='Yeh photo nahi khul saki, doosri chunein.';img.src=u};

window.openCR=o=>{let p=o.pic;const box=$('cr');
const show=()=>$('crimg').style.backgroundImage=p?`url(${p})`:'';
const pickG=g=>box.querySelectorAll('[data-g]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g==g));
const date=()=>$('crdobt').textContent=$('crdob').value.split('-').reverse().join('/');
pickG(o.gd.value=='f'?'Female':'Male');$('crname').value=o.rn.value;$('crdob').value=o.dob.value;$('crdob').max=o.dob.max;$('crerr').textContent='';$('crfile').value='';show();date();
$('crclear').onclick=()=>{p='';$('crname').value=$('crdob').value=$('crfile').value=$('crerr').textContent='';pickG('Male');show();date()};
$('crfile').onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;
const ok=$('crok'),img=new Image(),r=new FileReader();
const fail=()=>{ok.disabled=false;show();$('crerr').textContent='Yeh photo nahi khul saki. JPG ya PNG photo ya screenshot chunein.'};
$('crerr').textContent='';ok.disabled=true;
img.onload=()=>{try{const k=Math.min(1,500/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*k));c.height=Math.max(1,Math.round(img.height*k));c.getContext('2d').drawImage(img,0,0,c.width,c.height);p=c.toDataURL('image/jpeg',.8);show();ok.disabled=false;e.target.value=''}catch(x){fail()}};
img.onerror=fail;r.onerror=fail;r.onload=()=>img.src=r.result;r.readAsDataURL(f)};
$('crok').onclick=()=>{const n=$('crname').value.trim(),d=$('crdob').value;$('crerr').textContent='';
if(!n||!d||d>o.dob.max){$('crerr').textContent=!n?'Room ka naam likhein.':'Sahi date of birth chunein.';return}
if(!window.htAdult(d)){$('crerr').textContent='18 saal se kam hain, room open nahi ho sakta. Sahi date of birth chunein.';return}
o.nm.value=o.nm.value.trim()||'Aap';o.rn.value=n;o.dob.value=d;o.gd.value=box.querySelector('[data-g=Female]').getAttribute('aria-pressed')=='true'?'f':'m';o.setPic(p);o.err.textContent='';o.save(true);
if(o.err.textContent)$('crerr').textContent=o.err.textContent;else box.hidden=true};
box.hidden=false;box.scrollTop=0};
$('new').onclick=()=>[...document.querySelectorAll('.top3 button')].find(b=>b.textContent=='My Room')?.click();
})();

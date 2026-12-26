(()=>{
const box=$('cr');
if(!box)return;
$('app').append(box);

/* Modern Create Room UI matching Profile design system (no Date of Birth) */
box.innerHTML=`
<div class="cr-wrap">
  <div class="cr-head">
    <button type="button" id="crback" class="ps-back" aria-label="Wapas">${HT_ICONS.svg('back',20)}</button>
    <b>Create Your Room</b>
    <button type="button" id="crclear" class="cr-clear">Reset</button>
  </div>
  <div class="cr-hero">
    <label class="cr-av-wrap" aria-label="Room cover photo lagao">
      <div id="crimg" class="cr-av"></div>
      <span class="cr-cam">${HT_ICONS.svg('camera',16)}</span>
      <input type="file" id="crfile" accept="image/*" hidden>
    </label>
    <b>Room Cover Photo</b>
    <small>Apne room ke liye sundar photo lagao</small>
  </div>
  <div class="cr-body">
    <div class="cr-card">
      <label class="cr-lbl" for="crname">Room Name</label>
      <input id="crname" class="cr-inp" placeholder="e.g. Doston Ki Baithak" maxlength="40" autocomplete="off">
      <span class="cr-lbl">I am</span>
      <div class="cr-ggrid">
        <button type="button" class="crg" data-g="Male" aria-pressed="true">${HT_ICONS.svg('male',18)}<span>Male</span></button>
        <button type="button" class="crg" data-g="Female" aria-pressed="false">${HT_ICONS.svg('female',18)}<span>Female</span></button>
      </div>
      <p id="crerr" class="cr-err"></p>
      <button type="button" id="crok" class="cr-submit">Confirm & Open Room</button>
    </div>
  </div>
</div>`;

let pic='',gender='Male';
const gs=box.querySelectorAll('[data-g]');
const pickG=g=>{gender=g;gs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.g==g)))};
gs.forEach(b=>b.onclick=()=>pickG(b.dataset.g));
const clear=()=>{pic='';$('crimg').style.backgroundImage='';$('crname').value=$('crfile').value=$('crerr').textContent='';pickG('Male')};
$('crclear').onclick=clear;
$('crback').onclick=()=>{if(window.HT_NAV&&window.HT_NAV._state?.().stack.includes('cr'))window.HT_NAV.back();else box.hidden=true};

window.openCR=o=>{
  let p=o.pic||'';
  const showAv=()=>{
    const av=$('crimg');
    av.style.backgroundImage=p?`url(${p})`:'';
    av.innerHTML=p?'':HT_ICONS.svg('mic',30);
  };
  pickG(o.gd.value=='f'?'Female':'Male');
  $('crname').value=o.rn.value||'';
  $('crerr').textContent='';
  $('crfile').value='';
  showAv();

  $('crclear').onclick=()=>{p='';$('crname').value=$('crfile').value=$('crerr').textContent='';pickG('Male');showAv()};
  $('crfile').onchange=e=>{
    const f=e.target.files&&e.target.files[0];if(!f)return;
    const ok=$('crok'),img=new Image(),r=new FileReader();
    const fail=()=>{ok.disabled=false;showAv();$('crerr').textContent='Yeh photo nahi khul saki. JPG ya PNG photo chunein.'};
    $('crerr').textContent='';ok.disabled=true;
    img.onload=()=>{
      try{
        const k=Math.min(1,500/Math.max(img.width,img.height)),c=document.createElement('canvas');
        c.width=Math.max(1,Math.round(img.width*k));
        c.height=Math.max(1,Math.round(img.height*k));
        c.getContext('2d').drawImage(img,0,0,c.width,c.height);
        p=c.toDataURL('image/jpeg',.8);
        showAv();ok.disabled=false;e.target.value='';
      }catch(x){fail()}
    };
    img.onerror=fail;r.onerror=fail;r.onload=()=>img.src=r.result;r.readAsDataURL(f);
  };

  $('crok').onclick=()=>{
    const n=$('crname').value.trim();
    $('crerr').textContent='';
    if(!n){$('crerr').textContent='Room ka naam likhein.';return}
    o.nm.value=o.nm.value.trim()||'Aap';
    o.rn.value=n;
    o.gd.value=box.querySelector('[data-g=Female]')?.getAttribute('aria-pressed')=='true'?'f':'m';
    o.setPic(p);
    o.err.textContent='';
    o.save(true);
    if(o.err.textContent)$('crerr').textContent=o.err.textContent;
    else box.hidden=true;
  };
  box.hidden=false;box.scrollTop=0;
  window.HT_NAV?.push?.('cr');
};
$('new').onclick=()=>[...document.querySelectorAll('.top3 button')].find(b=>b.textContent=='My Room')?.click();
})();

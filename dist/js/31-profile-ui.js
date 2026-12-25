(()=>{
const PENCIL_SVG='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>';
const readLS=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch(e){return{}}};
const saveLS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const calcAge=dob=>{
  if(!dob)return'';
  const d=new Date(dob);if(isNaN(d))return'';
  const now=new Date();let a=now.getFullYear()-d.getFullYear();
  if(now.getMonth()<d.getMonth()||(now.getMonth()==d.getMonth()&&now.getDate()<d.getDate()))a--;
  return a>0&&a<120?String(a):'';
};
const compressImg=(file,maxSide,square,q,cb)=>{
  if(!file)return;
  const img=new Image(),r=new FileReader();
  r.onload=()=>img.src=r.result;
  img.onload=()=>{
    const c=document.createElement('canvas');
    if(square){
      const m=Math.min(img.width,img.height);
      c.width=c.height=maxSide;
      c.getContext('2d').drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,maxSide,maxSide);
    }else{
      const k=Math.min(1,maxSide/Math.max(img.width,img.height));
      c.width=Math.max(1,Math.round(img.width*k));
      c.height=Math.max(1,Math.round(img.height*k));
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    }
    cb(c.toDataURL('image/jpeg',q));
  };
  r.readAsDataURL(file);
};

const body=document.querySelector('#profile>.body');
const root=el('div');root.id='npRoot';
body.prepend(root);

/* Edit Profile Modal: Name, DP Photo, Background/Cover Photo, Bio */
const modal=el('div');modal.id='profEditModal';modal.hidden=true;$('app').append(modal);
function openEdit(){
  const info=readLS('htMe');
  let draftPhoto=photo||info.photo||'';
  let draftCover=info.cover||'';
  const card=el('div','pe-card');
  const hd=el('div','pe-head');
  const close=()=>{modal.hidden=true;modal.replaceChildren()};
  const x=el('button','pe-x','×');x.type='button';x.onclick=close;
  hd.append(el('b','','Profile Edit Karein'),x);

  const covPv=el('div','pe-cover-pv');
  if(draftCover)covPv.style.backgroundImage=`url("${draftCover}")`;
  const covLbl=el('label','pe-pick','🖼️ Background Photo Badlein');
  const covInp=el('input');covInp.type='file';covInp.accept='image/*';covInp.hidden=true;
  covInp.onchange=()=>{compressImg(covInp.files[0],900,false,0.78,u=>{draftCover=u;covPv.style.backgroundImage=`url("${u}")`});covInp.value=''};
  covLbl.append(covInp);covPv.append(covLbl);

  const avRow=el('div','pe-av-row');
  const avPv=el('div','pe-av-pv',draftPhoto?'':(me||'A')[0]);
  if(draftPhoto)avPv.style.backgroundImage=`url("${draftPhoto}")`;
  const avLbl=el('label','pe-av-btn','📷 Profile Photo Badlein');
  const avInp=el('input');avInp.type='file';avInp.accept='image/*';avInp.hidden=true;
  avInp.onchange=()=>{compressImg(avInp.files[0],256,true,0.85,u=>{draftPhoto=u;avPv.textContent='';avPv.style.backgroundImage=`url("${u}")`});avInp.value=''};
  avLbl.append(avInp);avRow.append(avPv,avLbl);

  const nmInp=el('input','pe-inp');nmInp.type='text';nmInp.maxLength=30;nmInp.value=me||'';nmInp.placeholder='Apna naam likhein';
  const bioInp=el('input','pe-inp');bioInp.type='text';bioInp.maxLength=80;bioInp.value=info.bio||'';bioInp.placeholder='Apna bio / status likhein';

  const btns=el('div','pe-btns');
  const cancel=el('button','pe-cancel','Cancel');cancel.type='button';cancel.onclick=close;
  const saveBtn=el('button','pe-save','Save Profile');saveBtn.type='button';
  saveBtn.onclick=()=>{
    const newName=nmInp.value.trim()||me;
    if(newName!=me){
      rooms.forEach(r=>r.seats=r.seats.map(s=>s==me?newName:s));
      const myR=rooms.find(r=>r.mine&&!r.official);
      if(myR)myR.host=newName;
      me=newName;
    }
    if(draftPhoto)photo=draftPhoto;
    const latest=readLS('htMe');
    latest.name=me;
    if(draftPhoto)latest.photo=draftPhoto;
    if(draftCover)latest.cover=draftCover;
    latest.bio=bioInp.value.trim();
    saveLS('htMe',latest);
    const au=readLS('htAuth');
    au.signedIn=true;au.name=me;if(draftPhoto)au.photo=draftPhoto;
    saveLS('htAuth',au);
    close();
    profile();
    render();
    if(cur)draw();
  };
  btns.append(cancel,saveBtn);
  card.append(hd,covPv,avRow,el('label','pe-lbl','Naam'),nmInp,el('label','pe-lbl','Bio / Status'),bioInp,btns);
  modal.replaceChildren(card);
  modal.onclick=e=>{if(e.target==modal)close()};
  modal.hidden=false;
}

function pickRel(slot,label){
  const rel=readLS('htRel');
  const cp=readLS('htCP');
  const curName=slot=='couple'?(cp['@me']||rel.couple||''):(rel[slot]||'');
  const pool=[...new Set(['Priya','Neha','Simran','Ravi','Aman',...rooms.flatMap(r=>r.seats).filter(Boolean).filter(x=>x!=me)])];
  const btns=pool.map(n=>btn(n,()=>{
    if(slot=='couple'){cp['@me']=n;cp[n]='@me';saveLS('htCP',cp)}
    rel[slot]=n;saveLS('htRel',rel);
    $('sheet').hidden=true;render();
  },'rb'));
  if(curName)btns.unshift(btn('✕ '+curName+' ko hatayein',()=>{
    if(slot=='couple'){if(cp['@me'])delete cp[cp['@me']];delete cp['@me'];saveLS('htCP',cp)}
    delete rel[slot];saveLS('htRel',rel);
    $('sheet').hidden=true;render();
  },'rb'));
  sheet(label+' chunein',btns);
}

function render(){
  const info=readLS('htMe');
  const folObj=readLS('htFollow');
  const memObj=readLS('htMembers');
  const cp=readLS('htCP');
  const rel=readLS('htRel');

  const followers=Object.keys(folObj).filter(k=>folObj[k]).length;
  const following=followers;
  const friends=Object.keys(rel).filter(k=>rel[k]).length+(cp['@me']&&!rel.couple?1:0);
  const joinedCount=Object.keys(memObj).length;
  const myRoom=rooms.find(r=>r.mine&&!r.official);

  const isDark=localStorage.getItem('htProfMode')=='dark';
  const profSec=$('profile');
  if(profSec)profSec.classList.toggle('np-dark',isDark);

  const cover=el('div','np-cover');
  if(info.cover)cover.style.backgroundImage=`url("${info.cover}")`;
  const topActs=el('div','np-top-acts');
  const modeBtn=el('button','np-mode-btn',isDark?'☀️':'🌙');modeBtn.type='button';
  modeBtn.setAttribute('aria-label',isDark?'Light mode':'Dark mode');
  modeBtn.onclick=()=>{
    const next=!profSec.classList.contains('np-dark');
    try{localStorage.setItem('htProfMode',next?'dark':'light')}catch(e){}
    profSec.classList.toggle('np-dark',next);
    modeBtn.textContent=next?'☀️':'🌙';
    modeBtn.setAttribute('aria-label',next?'Light mode':'Dark mode');
  };
  const pencil=el('button','np-edit-btn');pencil.type='button';pencil.innerHTML=PENCIL_SVG;
  pencil.setAttribute('aria-label','Profile edit karein');
  pencil.onclick=openEdit;
  topActs.append(modeBtn,pencil);
  cover.append(topActs);

  const sheetEl=el('div','np-sheet');
  const avRow=el('div','np-avrow');
  const av=el('div','np-av',photo?'':(me||'A')[0]);
  if(photo)av.style.backgroundImage=`url("${photo}")`;
  av.onclick=openEdit;
  /* Clone active PNG/WebP frame from legacy #av if equipped */
  const legFrame=$('av')?.querySelector('img.sv');
  if(legFrame){const cl=legFrame.cloneNode(true);av.append(cl)}
  const editChip=el('button','np-edit-chip','✏️ Edit Profile');editChip.type='button';editChip.onclick=openEdit;
  avRow.append(av,editChip);

  const nameEl=el('div','np-name',me||'Aap');

  const idRow=el('div','np-idrow');
  const copyBtn=el('button','np-copy','⧉');copyBtn.type='button';copyBtn.title='Copy ID';
  copyBtn.onclick=()=>{
    const done=()=>sheet('ID Copied',[el('p','','Aapki ID copy ho gayi: '+uidNo)]);
    navigator.clipboard?navigator.clipboard.writeText(String(uidNo)).then(done,done):done();
  };
  idRow.append(el('span','np-id','ID: '+uidNo),copyBtn,el('span','np-online','Online'));

  const chips=el('div','np-chips');
  chips.append(el('span','np-flag','🇮🇳'));
  const age=calcAge(info.dob);
  const g=info.gender=='f'?'f':'m';
  chips.append(el('span','np-gchip'+(g=='f'?' f':''),(g=='f'?'♀':'♂')+(age?' '+age:'')));

  const stats=el('div','np-stats');
  const mkSt=(n,t,fn)=>{const b=el('button');b.type='button';b.innerHTML=`<b>${n}</b><span>${t}</span>`;b.onclick=fn;return b};
  stats.append(
    mkSt(followers,'Followers',()=>sheet('Followers',[el('p','',followers?('Aapke '+followers+' followers hain.'):'Abhi koi follower nahi hai.')])),
    mkSt(following,'Following',()=>{const list=Object.keys(folObj).filter(k=>folObj[k]);sheet('Following',list.length?list.map(x=>el('p','','👤 '+x)):[el('p','','Abhi kisi ko follow nahi kiya.')])}),
    mkSt(friends,'Friends',()=>{const list=Object.entries(rel).filter(([,v])=>v);sheet('Friends',list.length?list.map(([k,v])=>el('p','',k+': '+v)):[el('p','','Relationship se friends add karein.')])})
  );

  const chatCard=el('div','np-chatcard');
  const cLeft=el('div');
  cLeft.append(el('div','np-chatpill','💬 Chat'),el('p','np-bio',info.bio||'Dil se baat, pyaar se dosti ✨'));
  chatCard.append(cLeft,el('div','np-chatico','🎤'));
  chatCard.onclick=()=>{show('msgs')};

  const two=el('div','np-twocards');
  const jCard=el('button','np-scard');jCard.type='button';
  jCard.innerHTML=`<div><b>${joinedCount}</b><span>Joined Rooms</span></div><i>🏠</i>`;
  jCard.onclick=()=>{show('home');home()};
  const fCard=el('button','np-scard fl');fCard.type='button';
  fCard.innerHTML=`<div><b>${following}</b><span>Followed Rooms</span></div><i>✓</i>`;
  fCard.onclick=()=>{show('home');home()};
  two.append(jCard,fCard);

  const rCard=el('div','np-roomcard');
  const rPic=el('div','np-rpic',myRoom&&covers[myRoom.n]?'':'🎙️');
  if(myRoom&&covers[myRoom.n])rPic.style.backgroundImage=`url("${covers[myRoom.n]}")`;
  const rInfo=el('div','np-rinfo');
  rInfo.append(el('small','','🔥 '+(myRoom?'My Room':'Create Room')),el('b','',myRoom?myRoom.n:'Apna Room Banayein'),el('span','',myRoom?('👥 '+Math.max(1,myRoom.seats.filter(Boolean).length)+' live'):'Touch karke shuru karein'));
  rCard.append(rPic,rInfo,el('div','np-rbadge','🛡️'));
  rCard.onclick=()=>{if(myRoom)enter(myRoom);else document.querySelector('#new')?.click()};

  const relBox=el('div','np-rel');
  const rhd=el('div','np-rel-hd');rhd.append(el('b','','Relationship'),el('span','','›'));
  const slots=el('div','np-rel-slots');
  [['couple','Couple'],['friend','Friend'],['sister','Sister'],['bro','Bro']].forEach(([k,lbl])=>{
    const nm=k=='couple'?(cp['@me']||rel.couple||''):(rel[k]||'');
    const b=el('button','np-rslot');b.type='button';
    const cir=el('div','np-rcir',nm?nm[0]:'+');
    b.append(cir,el('span','np-rtag '+k,nm?nm:lbl));
    b.onclick=()=>pickRel(k,lbl);
    slots.append(b);
  });
  relBox.append(rhd,slots);

  const actions=el('div','np-actions');
  [['🛍️','Shop','Store'],['👛','Wallet','Wallet'],['🎒','My Bag','My Bag'],['🖼️','Moment','Moment'],['💬','Messages','Messages'],['⚙️','Settings','Settings']].forEach(([ic,lbl,act])=>{
    const b=el('button','np-act');b.type='button';b.append(el('i','',ic),lbl);
    b.onclick=()=>{
      if(act=='Moment')show('moment');
      else if(act=='Messages')show('msgs');
      else feature(act);
    };
    actions.append(b);
  });

  sheetEl.append(avRow,nameEl,idRow,chips,stats,chatCard,two,rCard,relBox,actions);
  root.replaceChildren(cover,sheetEl);
}

window.renderNewProfile=render;
const p0=profile;profile=function(){p0();render()};
render();
})();

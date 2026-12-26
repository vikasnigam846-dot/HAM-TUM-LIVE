(()=>{
const PENCIL_SVG='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>';
const BACK_SVG='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';
const SUN_SVG='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';
const MOON_SVG='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
const readLS=(k,def={})=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v!=null?v:def}catch(e){return def}};
const saveLS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const idOf=n=>{if(n==me)return String(uidNo);let h=7;for(const c of String(n))h=(h*31+c.codePointAt(0))%89999999;return String(10000000+h)};

const compressImg=(file,maxSide,square,q,cb,onErr)=>{
  if(!file)return;
  // Validate file type and size to prevent "Nila Nila" error
  if(!file.type.startsWith('image/')){ onErr?.(); return; }
  if(file.size > 10 * 1024 * 1024){ onErr?.(); return; } // 10MB limit
  const img=new Image(),r=new FileReader();
  r.onerror=()=>{ console.error('Image load error'); onErr?.(); };
  img.onerror=()=>{ console.error('Image decode error'); onErr?.(); };
  r.onload=()=>img.src=r.result;
  img.onload=()=>{
    try{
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
    }catch(e){onErr?.()}
  };
  r.readAsDataURL(file);
};

const body=document.querySelector('#profile>.body');
const root=el('div');root.id='npRoot';
body.prepend(root);

/* Migrate every name-keyed piece of state so VIP Level, Guardian Knight,
   rooms, relationships and profile details refresh instantly after a rename. */
const syncAll=()=>{profile();render();if(cur)draw();if($('msgs')?.classList.contains('on')&&typeof inbox=='function')inbox()};
function renameMe(next){
  const old=me;
  if(!next||next==old)return;
  const renameObj=(key,mapValues)=>{
    const o=readLS(key,null);if(!o||typeof o!='object'||Array.isArray(o))return;
    let ch=false;
    for(const k of Object.keys(o)){
      if(k==old){o[next]=o[k];delete o[k];ch=true}
      if(mapValues&&typeof o[k]=='string'&&o[k]==old){o[k]=next;ch=true}
    }
    if(ch)saveLS(key,o);
  };
  renameObj('htFollow',false);
  renameObj('htCP',true);
  renameObj('htReports',false);
  renameObj('htRel',true);
  renameObj('htGuard',true);
  const fam=readLS('htFamily',null);
  if(fam&&Array.isArray(fam.members)&&fam.members.includes(old)){
    fam.members=fam.members.map(x=>x==old?next:x);saveLS('htFamily',fam);
  }
  const jr=readLS('htJoinedRooms',null);
  if(Array.isArray(jr)&&jr.some(r=>r&&r.host==old)){
    jr.forEach(r=>{if(r&&r.host==old)r.host=next});saveLS('htJoinedRooms',jr);
  }
  if(typeof dms=='object'&&dms){
    if(dms[old]&&!dms[next]){dms[next]=dms[old];delete dms[old]}
    Object.keys(dms).forEach(k=>{if(Array.isArray(dms[k]))dms[k]=dms[k].map(m=>m.startsWith(old+': ')?next+': '+m.slice(old.length+2):m)});
  }
  if(Array.isArray(posts))posts.forEach(p=>{if(p&&p.n==old)p.n=next});
  const fixRoom=r=>{
    if(!r)return;
    if(Array.isArray(r.seats))r.seats=r.seats.map(s=>s==old?next:s);
    if(r.host==old)r.host=next;
    if(Array.isArray(r.members))r.members=r.members.map(s=>s==old?next:s);
    if(Array.isArray(r.admins))r.admins=r.admins.map(s=>s==old?next:s);
    if(Array.isArray(r.muted))r.muted=r.muted.map(s=>s==old?next:s);
    if(Array.isArray(r.banned))r.banned=r.banned.map(s=>s==old?next:s);
    if(r.chat&&Array.isArray(r.chat))r.chat.forEach(m=>{if(m&&m.n==old)m.n=next});
  };
  rooms.forEach(fixRoom);
  if(cur&&cur!==rooms.find(r=>r===cur))fixRoom(cur);
  const covs=readLS('htCovers',null);
  if(covs&&covs[old]&&!covs[next]){covs[next]=covs[old];delete covs[old];saveLS('htCovers',covs)}
  me=next;
}
window.htRename=name=>{
  renameMe(name);
  const latest=readLS('htMe',{});latest.name=me;saveLS('htMe',latest);
  const au=readLS('htAuth',{});au.name=me;au.signedIn=true;saveLS('htAuth',au);
  syncAll();
};
window.htSyncProfile=syncAll;

/* Edit Profile Modal: Instant Background/Cover + DP Photo + Name + Bio */
const modal=el('div');modal.id='profEditModal';modal.hidden=true;$('app').append(modal);
function openEdit(){
  const info=readLS('htMe',{});
  let draftPhoto=photo||info.photo||'';
  let draftCover=info.cover||'';
  let clearPhoto=false;
  let busy=0;
  const card=el('div','pe-card');
  const hd=el('div','pe-head');
  const close=()=>{modal.hidden=true;modal.replaceChildren()};
  const x=el('button','pe-x','←');x.type='button';x.onclick=close;x.setAttribute('aria-label','Wapas');
  const hdTx=el('div');hdTx.append(el('b','','Edit Profile'),el('span','pe-sub','Set up your identity in voice rooms'));
  hd.append(x,hdTx);

  const covPv=el('div','pe-cover-pv');
  if(draftCover)covPv.style.backgroundImage=`url("${draftCover}")`;
  const covLbl=el('label','pe-pick','🖼️ Background Photo Badlein');
  const covInp=el('input');covInp.type='file';covInp.accept='image/*';covInp.hidden=true;

  const avInp=el('input');avInp.type='file';avInp.accept='image/*';avInp.hidden=true;avInp.id='peAvInput';
  const avWrap=el('div','pe-av-wrap');
  const avRing=el('div','pe-av-ring');
  const avPv=el('label','pe-av-pv',draftPhoto?'':(me||'A')[0]);
  if(draftPhoto)avPv.style.backgroundImage=`url("${draftPhoto}")`;
  avRing.append(avPv,el('span','pe-av-badge','✏️'));
  const avLbl=el('label','pe-av-btn','🖼️ Choose Photo from Gallery');avLbl.htmlFor='peAvInput';
  const initialsBtn=el('button','pe-initials','Use initials avatar instead');initialsBtn.type='button';
  const avPickWrap=el('div','pe-av-pick-wrap');avPickWrap.append(avLbl,initialsBtn);
  avWrap.append(avRing,avPickWrap);

  const nmInp=el('input','pe-inp');nmInp.type='text';nmInp.maxLength=30;nmInp.value=me||'';nmInp.placeholder='Apna naam likhein';
  const bioInp=el('textarea','pe-inp');bioInp.rows=3;bioInp.maxLength=80;bioInp.value=info.bio||'';bioInp.placeholder='Bio';

  const saveBtn=el('button','pe-save','Save Profile');saveBtn.type='button';
  const INT_LIST=['Music','Comedy','Shayari','Gaming','Friendship','Singing'];
  const selInts=new Set(Array.isArray(info.interests)?info.interests.filter(v=>INT_LIST.includes(v)):[]);
  const chipWrap=el('div','pe-chips');
  INT_LIST.forEach(n=>{
    const on=selInts.has(n);
    const b=el('button','pe-chip'+(on?' on':''),(on?'✓ ':'')+n);b.type='button';
    b.onclick=()=>{if(selInts.has(n)){selInts.delete(n);b.className='pe-chip';b.textContent=n}else{selInts.add(n);b.className='pe-chip on';b.textContent='✓ '+n}};
    chipWrap.append(b);
  });
  const syncBusy=()=>{saveBtn.disabled=busy>0;saveBtn.textContent=busy>0?'Photo load ho rahi hai...':'Save Profile'};

  covInp.onchange=()=>{
    const f=covInp.files[0];if(!f)return;
    busy++;syncBusy();
    compressImg(f,900,false,0.78,u=>{
      draftCover=u;
      covPv.style.backgroundImage=`url("${u}")`;
      /* Apply immediately on Profile behind modal too! */
      const latest=readLS('htMe',{});latest.cover=u;saveLS('htMe',latest);
      const liveCov=root.querySelector('.vp-cover, .np-cover');
      if(liveCov)liveCov.style.backgroundImage=`linear-gradient(180deg,#0002,#0004),url("${u}")`;
      busy--;syncBusy();
    },()=>{busy--;syncBusy()});
    covInp.value='';
  };
  avInp.onchange=()=>{
    const f=avInp.files[0];if(!f)return;
    busy++;syncBusy();
    compressImg(f,256,true,0.85,u=>{
      draftPhoto=u;clearPhoto=false;photo=u;
      [...avPv.childNodes].forEach(n=>{if(n.nodeType==3)n.remove()});avPv.style.backgroundImage=`url("${u}")`;
      const latest=readLS('htMe',{});latest.photo=u;saveLS('htMe',latest);
      const au=readLS('htAuth',{});au.photo=u;au.signedIn=true;saveLS('htAuth',au);
      const liveAv=root.querySelector('.np-av');
      if(liveAv){liveAv.style.backgroundImage=`url("${u}")`;[...liveAv.childNodes].forEach(n=>{if(n.nodeType==3)n.remove()})}
      busy--;syncBusy();
    },()=>{busy--;syncBusy()});
    avInp.value='';
  };

  initialsBtn.onclick=()=>{
    draftPhoto='';clearPhoto=true;photo='';
    [...avPv.childNodes].forEach(n=>{if(n.nodeType==3)n.remove()});
    avPv.append(document.createTextNode((nmInp.value.trim()||me||'A')[0]));avPv.style.backgroundImage='';
    const latest=readLS('htMe',{});latest.photo='';saveLS('htMe',latest);
    const au=readLS('htAuth',{});au.photo='';au.signedIn=true;saveLS('htAuth',au);
    const liveAv=root.querySelector('.np-av');
    if(liveAv){liveAv.style.backgroundImage='';[...liveAv.childNodes].forEach(n=>{if(n.nodeType==3)n.remove()});liveAv.append(document.createTextNode((me||'A')[0]))}
  };

  saveBtn.onclick=()=>{
    if(busy>0)return;
    const newName=nmInp.value.trim()||me;
    if(newName!=me)renameMe(newName);
    if(clearPhoto){photo='';draftPhoto=''}else if(draftPhoto)photo=draftPhoto;
    const latest=readLS('htMe',{});
    latest.name=me;
    if(clearPhoto)latest.photo='';else if(draftPhoto)latest.photo=draftPhoto;
    if(draftCover)latest.cover=draftCover;
    latest.bio=bioInp.value.trim();
    latest.interests=[...selInts];
    saveLS('htMe',latest);
    const au=readLS('htAuth',{});
    au.signedIn=true;au.name=me;if(clearPhoto)au.photo='';else if(draftPhoto)au.photo=draftPhoto;
    saveLS('htAuth',au);
    close();
    syncAll();
  };

  covLbl.append(covInp);covPv.append(covLbl);
  avPv.append(avInp);
  const form=el('div','pe-form');
  form.append(el('label','pe-lbl','Name'),nmInp,el('label','pe-lbl','Bio'),bioInp,el('b','pe-int-title','Choose Your Interests'),el('span','pe-int-sub','Select your favorite topics'),chipWrap,saveBtn);
  card.append(hd,covPv,avWrap,form);
  modal.replaceChildren(card);
  modal.hidden=false;
}

/* Family Sheet */
function openFamily(){
  const fam=readLS('htFamily',{name:'',members:[]});
  const nm=el('input','pe-inp');nm.placeholder='Family ka naam likhein';nm.maxLength=30;nm.value=fam.name||'';
  const list=Array.isArray(fam.members)?fam.members:[];
  const rows=[];
  if(fam.name){
    rows.push(el('p','','🛡️ '+fam.name+' • '+(list.length+1)+' Members'));
  }else{
    rows.push(el('p','','Apni Family banayein aur doston ko jodein!'));
  }
  rows.push(nm,btn(fam.name?'Family Naam Update Karein':'Family Banayein',()=>{
    const v=nm.value.trim();if(!v)return;
    fam.name=v;saveLS('htFamily',fam);$('sheet').hidden=true;render();
  },'rb'));
  const pool=[...new Set(['Priya','Neha','Simran','Ravi','Aman',...rooms.flatMap(r=>r.seats).filter(Boolean).filter(x=>x!=me)])];
  if(fam.name){
    rows.push(el('b','','Members Add/Remove Karein'));
    pool.forEach(p=>{
      const has=list.includes(p);
      rows.push(btn((has?'✓ ':'+ ')+p+'  (ID: '+idOf(p)+')',()=>{
        fam.members=has?list.filter(x=>x!=p):[...list,p];
        saveLS('htFamily',fam);openFamily();render();
      },'rb'));
    });
  }
  sheet('🛡️ Family',rows);
}

/* Joined Rooms Sheet = people who joined YOUR room */
function openMyRoomJoiners(myRoom){
  if(!myRoom)return sheet('Joined Rooms',[el('p','','Pehle apna My Room banayein.')]);
  const raw=[...(myRoom.members||[]),...(myRoom.seats||[]).filter(Boolean)].map(n=>n=='@me'?me:n);
  const joiners=[...new Set(raw.filter(n=>n&&n!=me))];
  if(!joiners.length)return sheet('Joined Rooms (0)',[el('p','','Abhi aapke room ko kisi ne join nahi kiya hai.')]);
  const rows=joiners.map(n=>{
    const r=el('button','np-lrow');r.type='button';
    const av=el('div','np-lav',n[0]);
    const meta=el('div','np-lmeta');
    meta.append(el('b','',n),el('small','','ID: '+idOf(n)));
    r.append(av,meta,el('span','','›'));
    r.onclick=()=>{if(typeof userMenu=='function'){cur=myRoom;userMenu(n)}};
    return r;
  });
  sheet('Joined Rooms ('+joiners.length+')',rows);
}

/* Followed Rooms Sheet = rooms YOU joined/followed (Photo, Name, Host & Room ID) */
function openFollowedRooms(){
  const list=readLS('htJoinedRooms',[]);
  if(!Array.isArray(list)||!list.length){
    return sheet('Followed Rooms (0)',[el('p','','Abhi aapne kisi ka room join nahi kiya hai. Home se room join karein!')]);
  }
  const rows=list.map(rm=>{
    const r=el('button','np-lrow');r.type='button';
    const cv=rm.cover||covers[rm.n]||'';
    const av=el('div','np-lav',cv?'':(rm.n||'R')[0]);
    if(cv)av.style.backgroundImage=`url("${cv}")`;
    const meta=el('div','np-lmeta');
    meta.append(el('b','',rm.n||'Room'),el('small','','Host: '+(rm.host||rm.n)+'  ·  ID: '+rm.id));
    r.append(av,meta,el('span','','›'));
    r.onclick=()=>{
      const found=rooms.find(x=>String(x.id||'')==String(rm.id)||x.n==rm.n);
      $('sheet').hidden=true;
      if(found)enter(found);
      else{show('home');home()}
    };
    return r;
  });
  sheet('Followed Rooms ('+list.length+')',rows);
}

function pickRel(slot,label){
  const rel=readLS('htRel',{});
  const cp=readLS('htCP',{});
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
  const info=readLS('htMe',{});
  const folObj=readLS('htFollow',{});
  const cp=readLS('htCP',{});
  const rel=readLS('htRel',{});
  const fam=readLS('htFamily',{name:'',members:[]});
  const myRoom=rooms.find(r=>r.mine&&!r.official);

  const followers=Object.keys(folObj).filter(k=>folObj[k]).length;
  const following=followers;
  const friends=Object.keys(rel).filter(k=>rel[k]).length+(cp['@me']&&!rel.couple?1:0);

  /* Joined Rooms = members who joined YOUR room */
  const myJoiners=myRoom?[...new Set([...(myRoom.members||[]),...(myRoom.seats||[]).filter(Boolean)].map(n=>n=='@me'?me:n).filter(n=>n&&n!=me))]:[];
  /* Followed Rooms = rooms YOU joined */
  const myFollowed=readLS('htJoinedRooms',[]);
  const followedCount=Array.isArray(myFollowed)?myFollowed.length:0;

  const isDark=localStorage.getItem('htProfMode')=='dark';
  const profSec=$('profile');
  if(profSec)profSec.classList.toggle('np-dark',isDark);

  const cover=el('div','np-cover');
  if(info.cover)cover.style.backgroundImage=`url("${info.cover}")`;
  const topActs=el('div','np-top-acts');
  const modeBtn=el('button','np-mode-btn');modeBtn.type='button';
  modeBtn.innerHTML=isDark?SUN_SVG:MOON_SVG;
  modeBtn.setAttribute('aria-label',isDark?'Light mode':'Dark mode');
  modeBtn.onclick=()=>{
    const next=!profSec.classList.contains('np-dark');
    try{localStorage.setItem('htProfMode',next?'dark':'light')}catch(e){}
    profSec.classList.toggle('np-dark',next);
    modeBtn.innerHTML=next?SUN_SVG:MOON_SVG;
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
  const legFrame=$('av')?.querySelector('img.sv');
  if(legFrame)av.append(legFrame.cloneNode(true));
  avRow.append(av);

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
  const g=info.gender=='f'?'f':'m';
  chips.append(el('span','np-gchip'+(g=='f'?' f':''),g=='f'?'♀ Female':'♂ Male'));
  const vipLv=info.vipLevel||(typeof vip=='number'?vip:1);
  chips.append(el('span','np-lvchip','👑 VIP Level '+vipLv));
  const guard=readLS('htGuard',{});
  const gdChip=el('button','np-gdchip',guard.name?('🛡️ Guardian: '+guard.name):'🛡️ Guardian Knight');
  gdChip.type='button';
  gdChip.onclick=()=>openGuard();
  chips.append(gdChip);

  const stats=el('div','np-stats');
  const mkSt=(n,t,fn)=>{const b=el('button');b.type='button';b.innerHTML=`<b>${n}</b><span>${t}</span>`;b.onclick=fn;return b};
  stats.append(
    mkSt(followers,'Followers',()=>sheet('Followers',[el('p','',followers?('Aapke '+followers+' followers hain.'):'Abhi koi follower nahi hai.')])),
    mkSt(following,'Following',()=>{const list=Object.keys(folObj).filter(k=>folObj[k]);sheet('Following',list.length?list.map(x=>el('p','','👤 '+x)):[el('p','','Abhi kisi ko follow nahi kiya.')])}),
    mkSt(friends,'Friends',()=>{const list=Object.entries(rel).filter(([,v])=>v);sheet('Friends',list.length?list.map(([k,v])=>el('p','',k+': '+v)):[el('p','','Relationship se friends add karein.')])})
  );

  /* 1. Top Pastel Card = MY ROOM (replaces Chat card!) */
  const myRoomCard=el('div','np-roomcard myroom-top');
  const rPic=el('div','np-rpic',myRoom&&covers[myRoom.n]?'':'🎙️');
  if(myRoom&&covers[myRoom.n])rPic.style.backgroundImage=`url("${covers[myRoom.n]}")`;
  const rInfo=el('div','np-rinfo');
  rInfo.append(
    el('small','','🔥 '+(myRoom?'My Room':'Create Room')),
    el('b','',myRoom?myRoom.n:'Apna Room Banayein'),
    el('span','',myRoom?('👥 '+Math.max(1,myRoom.seats.filter(Boolean).length)+' live · Touch karke kholein'):'Touch karke shuru karein')
  );
  myRoomCard.append(rPic,rInfo,el('div','np-rbadge','🎤'));
  myRoomCard.onclick=()=>{if(myRoom)enter(myRoom);else document.querySelector('#new')?.click()};

  /* 2. Joined Rooms (who joined MY room) & Followed Rooms (rooms I joined) */
  const two=el('div','np-twocards');
  const jCard=el('button','np-scard');jCard.type='button';
  jCard.innerHTML=`<div><b>${myJoiners.length}</b><span>Joined Rooms</span></div><i>🏠</i>`;
  jCard.onclick=()=>openMyRoomJoiners(myRoom);
  const fCard=el('button','np-scard fl');fCard.type='button';
  fCard.innerHTML=`<div><b>${followedCount}</b><span>Followed Rooms</span></div><i>✓</i>`;
  fCard.onclick=openFollowedRooms;
  two.append(jCard,fCard);

  /* 3. Peach-Gold Card = FAMILY (replaces old My Room card!) */
  const famCard=el('div','np-roomcard');
  const fPic=el('div','np-rpic','🛡️');
  const fInfo=el('div','np-rinfo');
  const fCount=(Array.isArray(fam.members)?fam.members.length:0)+(fam.name?1:0);
  fInfo.append(
    el('small','','🛡️ Family'),
    el('b','',fam.name||'Apni Family Banayein'),
    el('span','',fam.name?('👥 '+fCount+' members'):'Touch karke family banayein')
  );
  famCard.append(fPic,fInfo,el('div','np-rbadge','👑'));
  famCard.onclick=openFamily;

  /* 4. Relationship Card — Couple has DOUBLE SEAT (You + Partner side-by-side!) */
  const relBox=el('div','np-rel');
  const rhd=el('div','np-rel-hd');rhd.append(el('b','','Relationship'),el('span','','›'));
  const slots=el('div','np-rel-slots');

  /* Double Couple Slot */
  const cpName=cp['@me']||rel.couple||'';
  const cpBtn=el('button','np-rslot');cpBtn.type='button';
  const pair=el('div','np-couple-pair');
  const meCir=el('div','np-rcir',photo?'':(me||'A')[0]);
  if(photo)meCir.style.backgroundImage=`url("${photo}")`;
  const partnerCir=el('div','np-rcir',cpName?cpName[0]:'+');
  pair.append(meCir,el('span','np-couple-heart','❤️'),partnerCir);
  cpBtn.append(pair,el('span','np-rtag couple',cpName?cpName:'Couple'));
  cpBtn.onclick=()=>pickRel('couple','Couple');
  slots.append(cpBtn);

  [['friend','Friend'],['sister','Sister'],['bro','Bro']].forEach(([k,lbl])=>{
    const nm=rel[k]||'';
    const b=el('button','np-rslot');b.type='button';
    const cir=el('div','np-rcir',nm?nm[0]:'+');
    b.append(cir,el('span','np-rtag '+k,nm?nm:lbl));
    b.onclick=()=>pickRel(k,lbl);
    slots.append(b);
  });
  relBox.append(rhd,slots);

  const ic=(d)=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IC={
    wallet:ic('<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M16 13h2"/><path d="M3 10h18"/>'),
    bag:ic('<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>'),
    store:ic('<path d="M3 9h18l-1.5 11h-15Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/>'),
    rel:ic('<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>'),
    moment:ic('<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="1.5"/><path d="m21 15-5-5L5 21"/>'),
    guard:ic('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>'),
    set:ic('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9 7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>'),
    fb:ic('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/><path d="M12 7v4"/><path d="M12 14h.01"/>')
  };
  const mkRow=(svg,lbl,onClick,opts={})=>{
    const b=el('button','np-mrow');b.type='button';
    const w=el('span','np-mic');w.innerHTML=svg;
    if(opts.dot)w.append(el('i','np-dot'));
    b.append(w,el('span','np-mtxt',lbl));
    if(opts.right)b.append(el('span','np-mval',opts.right));
    else b.append(el('span','np-marr','›'));
    b.onclick=onClick;return b;
  };
  const openGuard=()=>{
    const g=readLS('htGuard',{name:''});
    const pool=[...new Set(['Priya','Neha','Simran','Ravi','Aman',...rooms.flatMap(r=>r.seats).filter(Boolean).filter(x=>x!=me)])];
    const items=[el('p','',g.name?('🛡️ Aapka Guardian: '+g.name):'Apna Guardian Knight chunein!')];
    if(g.name)items.push(btn('✕ '+g.name+' hatayein',()=>{saveLS('htGuard',{name:''});$('sheet').hidden=true;render()},'rb'));
    pool.forEach(n=>items.push(btn((g.name==n?'✓ ':'🛡️ ')+n+'  (ID: '+idOf(n)+')',()=>{saveLS('htGuard',{name:n});$('sheet').hidden=true;render();sheet('Guardian Knight',[el('p','','🛡️ '+n+' ab aapke Guardian Knight hain!')])},'rb')));
    sheet('🛡️ Guardian Knight',items);
  };
  const openFB=()=>{
    const inp=el('input','pe-inp');inp.placeholder='Apna sujhav ya feedback likhein...';inp.maxLength=200;
    const saved=readLS('htFeedback',[]);
    const rows=[el('p','','Hamein batayein app kaisi lagi ya kya naya chahiye!'),inp,btn('Feedback Bhejein',()=>{
      const t=inp.value.trim();if(!t)return;
      const arr=Array.isArray(saved)?saved:[];arr.unshift({t,at:Date.now()});saveLS('htFeedback',arr.slice(0,20));
      sheet('Thank You!',[el('p','','Aapka feedback save ho gaya hai ✓')]);
    },'rb')];
    if(Array.isArray(saved)&&saved.length)rows.push(el('p','','Pichla feedback: "'+saved[0].t+'"'));
    sheet('💬 Feedback',rows);
  };

  const groups=el('div','np-groups');
  const g1=el('div','np-grp');
  g1.append(
    mkRow(IC.wallet,'Wallet',()=>feature('Wallet'),{right:'🪙 '+(typeof coins=='number'?coins:0)}),
    mkRow(IC.bag,'Bag',()=>feature('My Bag')),
    mkRow(IC.store,'Store',()=>feature('Store'),{dot:true}),
    mkRow(IC.rel,'Relationship',()=>pickRel('couple','Couple'))
  );
  const g2=el('div','np-grp');
  g2.append(
    mkRow(IC.moment,'Moment',()=>show('moment')),
    mkRow(IC.guard,'Guardian Knight',openGuard)
  );
  const g3=el('div','np-grp');
  g3.append(
    mkRow(IC.set,'Setting',()=>feature('Settings')),
    mkRow(IC.fb,'Feedback',openFB)
  );
  groups.append(g1,g2,g3);

  const vipProfile=el('div','vp-profile');
  const vpTop=el('div','vp-top');
  const coverHero=el('div','vp-cover');
  if(info.cover)coverHero.style.backgroundImage=`linear-gradient(180deg,#0002,#0004),url("${info.cover}")`;
  else coverHero.style.backgroundImage='linear-gradient(135deg,#351547,#e85b9d 52%,#ffb978)';
  const coverTools=el('div','vp-cover-tools');
  const backBtn=el('button','vp-cover-btn');backBtn.type='button';backBtn.innerHTML=BACK_SVG;backBtn.setAttribute('aria-label','Home par wapas jaayein');backBtn.onclick=()=>{show('home');home()};
  const coverRight=el('div','vp-cover-right');
  modeBtn.className='vp-cover-btn vp-mode-btn';
  pencil.className='vp-cover-btn vp-edit';
  coverRight.append(modeBtn,pencil);
  coverTools.append(backBtn,coverRight);coverHero.append(coverTools);
  const avatarWrap=el('div','vp-avatar-wrap');
  av.classList.add('vp-avatar');
  avatarWrap.append(av,el('span','vp-online-dot'));
  const identity=el('div','vp-identity');
  identity.append(avatarWrap,nameEl,idRow,chips,stats);
  vpTop.append(identity);

  const diamondCard=el('button','vp-diamond');diamondCard.type='button';diamondCard.onclick=()=>feature('Wallet');
  diamondCard.append(el('b','','💎 Wallet'),el('span','','🪙 '+(typeof coins=='number'?coins:0)),el('i','','›'));
  const vipCard=el('button','vp-vip');vipCard.type='button';vipCard.onclick=()=>feature('VIP');
  vipCard.append(el('b','','👑 VIP Level '+(info.vipLevel||(typeof vip=='number'?vip:1))),el('span','','VIP benefits'),el('i','','›'));
  const balances=el('div','vp-balances');balances.append(vipCard,diamondCard);
  const community=el('div','vp-community');
  community.append(el('h3','','Room and Community'));
  const extras=el('div','vp-extras');extras.append(myRoomCard,two,famCard);
  community.append(extras);
  vipProfile.append(coverHero,vpTop,balances,relBox,groups);
  root.replaceChildren(vipProfile);
  if(window.svgaFr?.sync)window.svgaFr.sync();
  const pbg=readLS('htPBG',{});
  if(pbg&&pbg.active=='silver_sword')root.classList.add('pbg-silver');else root.classList.remove('pbg-silver');
}

window.renderNewProfile=render;
const p0=profile;profile=function(){p0();render()};
if($('shop'))new MutationObserver(()=>{if($('shop').hidden)render()}).observe($('shop'),{attributes:true,attributeFilter:['hidden']});
render();
})();

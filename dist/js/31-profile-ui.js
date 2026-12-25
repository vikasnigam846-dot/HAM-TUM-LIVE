(()=>{
const PENCIL_SVG='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>';
const readLS=(k,def={})=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v!=null?v:def}catch(e){return def}};
const saveLS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const idOf=n=>{if(n==me)return String(uidNo);let h=7;for(const c of String(n))h=(h*31+c.codePointAt(0))%89999999;return String(10000000+h)};

const compressImg=(file,maxSide,square,q,cb,onErr)=>{
  if(!file)return;
  const img=new Image(),r=new FileReader();
  r.onerror=()=>onErr?.();
  img.onerror=()=>onErr?.();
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

/* Edit Profile Modal: Instant Background/Cover + DP Photo + Name + Bio */
const modal=el('div');modal.id='profEditModal';modal.hidden=true;$('app').append(modal);
function openEdit(){
  const info=readLS('htMe',{});
  let draftPhoto=photo||info.photo||'';
  let draftCover=info.cover||'';
  let busy=0;
  const card=el('div','pe-card');
  const hd=el('div','pe-head');
  const close=()=>{modal.hidden=true;modal.replaceChildren()};
  const x=el('button','pe-x','×');x.type='button';x.onclick=close;
  hd.append(el('b','','Profile Edit Karein'),x);

  const covPv=el('div','pe-cover-pv');
  if(draftCover)covPv.style.backgroundImage=`url("${draftCover}")`;
  const covLbl=el('label','pe-pick','🖼️ Background Photo Badlein');
  const covInp=el('input');covInp.type='file';covInp.accept='image/*';covInp.hidden=true;

  const avRow=el('div','pe-av-row');
  const avPv=el('div','pe-av-pv',draftPhoto?'':(me||'A')[0]);
  if(draftPhoto)avPv.style.backgroundImage=`url("${draftPhoto}")`;
  const avLbl=el('label','pe-av-btn','📷 Profile Photo Badlein');
  const avInp=el('input');avInp.type='file';avInp.accept='image/*';avInp.hidden=true;

  const nmInp=el('input','pe-inp');nmInp.type='text';nmInp.maxLength=30;nmInp.value=me||'';nmInp.placeholder='Apna naam likhein';
  const bioInp=el('input','pe-inp');bioInp.type='text';bioInp.maxLength=80;bioInp.value=info.bio||'';bioInp.placeholder='Apna bio / status likhein';

  const btns=el('div','pe-btns');
  const cancel=el('button','pe-cancel','Cancel');cancel.type='button';cancel.onclick=close;
  const saveBtn=el('button','pe-save','Save Profile');saveBtn.type='button';
  const syncBusy=()=>{saveBtn.disabled=busy>0;saveBtn.textContent=busy>0?'Photo load ho rahi hai...':'Save Profile'};

  covInp.onchange=()=>{
    const f=covInp.files[0];if(!f)return;
    busy++;syncBusy();
    compressImg(f,900,false,0.78,u=>{
      draftCover=u;
      covPv.style.backgroundImage=`url("${u}")`;
      /* Apply immediately on Profile behind modal too! */
      const latest=readLS('htMe',{});latest.cover=u;saveLS('htMe',latest);
      const liveCov=root.querySelector('.np-cover');
      if(liveCov)liveCov.style.backgroundImage=`url("${u}")`;
      busy--;syncBusy();
    },()=>{busy--;syncBusy()});
    covInp.value='';
  };
  avInp.onchange=()=>{
    const f=avInp.files[0];if(!f)return;
    busy++;syncBusy();
    compressImg(f,256,true,0.85,u=>{
      draftPhoto=u;photo=u;
      avPv.textContent='';avPv.style.backgroundImage=`url("${u}")`;
      const latest=readLS('htMe',{});latest.photo=u;saveLS('htMe',latest);
      const au=readLS('htAuth',{});au.photo=u;au.signedIn=true;saveLS('htAuth',au);
      const liveAv=root.querySelector('.np-av');
      if(liveAv){liveAv.style.backgroundImage=`url("${u}")`;[...liveAv.childNodes].forEach(n=>{if(n.nodeType==3)n.remove()})}
      busy--;syncBusy();
    },()=>{busy--;syncBusy()});
    avInp.value='';
  };

  saveBtn.onclick=()=>{
    if(busy>0)return;
    const newName=nmInp.value.trim()||me;
    if(newName!=me){
      rooms.forEach(r=>r.seats=r.seats.map(s=>s==me?newName:s));
      const myR=rooms.find(r=>r.mine&&!r.official);
      if(myR)myR.host=newName;
      me=newName;
    }
    if(draftPhoto)photo=draftPhoto;
    const latest=readLS('htMe',{});
    latest.name=me;
    if(draftPhoto)latest.photo=draftPhoto;
    if(draftCover)latest.cover=draftCover;
    latest.bio=bioInp.value.trim();
    saveLS('htMe',latest);
    const au=readLS('htAuth',{});
    au.signedIn=true;au.name=me;if(draftPhoto)au.photo=draftPhoto;
    saveLS('htAuth',au);
    close();
    profile();
    render();
    if(cur)draw();
  };

  covLbl.append(covInp);covPv.append(covLbl);
  avLbl.append(avInp);avRow.append(avPv,avLbl);
  btns.append(cancel,saveBtn);
  card.append(hd,covPv,avRow,el('label','pe-lbl','Naam'),nmInp,el('label','pe-lbl','Bio / Status'),bioInp,btns);
  modal.replaceChildren(card);
  modal.onclick=e=>{if(e.target==modal)close()};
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

  sheetEl.append(avRow,nameEl,idRow,chips,stats,myRoomCard,two,famCard,relBox,actions);
  root.replaceChildren(cover,sheetEl);
  if(window.svgaFr?.sync)window.svgaFr.sync();
  const pbg=readLS('htPBG',{});
  if(pbg&&pbg.active=='silver_sword')root.classList.add('pbg-silver');else root.classList.remove('pbg-silver');
}

window.renderNewProfile=render;
const p0=profile;profile=function(){p0();render()};
if($('shop'))new MutationObserver(()=>{if($('shop').hidden)render()}).observe($('shop'),{attributes:true,attributeFilter:['hidden']});
render();
})();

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
const applyTheme=dark=>{
  const isD=!!dark;
  document.documentElement?.classList?.toggle('ht-dark-root',isD);
  $('app')?.classList.toggle('ht-dark',isD);
  $('profile')?.classList.toggle('np-dark',isD);
  $('profSubPage')?.classList.toggle('ps-dark',isD);
  try{document.querySelector('meta[name="theme-color"]')?.setAttribute('content',isD?'#101018':'#f5f4f8')}catch(e){}
};
window.htApplyTheme=applyTheme;
applyTheme(localStorage.getItem('htProfMode')=='dark');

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
  const x=el('button','pe-x');x.type='button';x.innerHTML=HT_ICONS.svg('back',20);x.onclick=close;x.setAttribute('aria-label','Wapas');
  const hdTx=el('div');hdTx.append(el('b','','Edit Profile'),el('span','pe-sub','Set up your identity in voice rooms'));
  hd.append(x,hdTx);

  const covPv=el('div','pe-cover-pv');
  if(draftCover)covPv.style.backgroundImage=`url("${draftCover}")`;
  const covLbl=el('label','pe-pick');covLbl.innerHTML=HT_ICONS.svg('image',15)+' Background Photo Badlein';
  const covInp=el('input');covInp.type='file';covInp.accept='image/*';covInp.hidden=true;

  const avInp=el('input');avInp.type='file';avInp.accept='image/*';avInp.hidden=true;avInp.id='peAvInput';
  const avWrap=el('div','pe-av-wrap');
  const avRing=el('div','pe-av-ring');
  const avPv=el('label','pe-av-pv',draftPhoto?'':(me||'A')[0]);
  if(draftPhoto)avPv.style.backgroundImage=`url("${draftPhoto}")`;
  const avBadge=el('span','pe-av-badge');avBadge.innerHTML=HT_ICONS.svg('pencil',15);
  avRing.append(avPv,avBadge);
  const avLbl=el('label','pe-av-btn');avLbl.innerHTML=HT_ICONS.svg('image',15)+' Choose Photo from Gallery';avLbl.htmlFor='peAvInput';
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

/* Profile Sub-Pages (#profSubPage) for Relationship, Guardian, Settings, Feedback, VIP */
const subPage=el('div');subPage.id='profSubPage';subPage.hidden=true;$('app').append(subPage);
const closeSub=()=>{if(window.HT_NAV)window.HT_NAV.back();else{subPage.hidden=true;subPage.replaceChildren();render()}};
const openSub=(title,buildBody)=>{
  const isDark=localStorage.getItem('htProfMode')=='dark';
  subPage.classList.toggle('ps-dark',isDark);
  const wrap=el('div','ps-wrap');
  const hd=el('div','ps-head');
  const bk=el('button','ps-back');bk.type='button';bk.innerHTML=HT_ICONS.svg('back',20);bk.setAttribute('aria-label','Wapas');bk.onclick=closeSub;
  hd.append(bk,el('b','',title));
  const bd=el('div','ps-body');
  buildBody(bd,()=>openSub(title,buildBody));
  wrap.append(hd,bd);
  subPage.replaceChildren(wrap);
  subPage.hidden=false;
  window.HT_NAV?.push('subpage',{title});
};

function openRelPage(focusSlot){
  openSub('Relationship',(bd,refresh)=>{
    const rel=readLS('htRel',{}),cp=readLS('htCP',{});
    const slots=[
      {k:'couple',lbl:'Couple',cur:cp['@me']||rel.couple||'',tone:'couple'},
      {k:'friend',lbl:'Friend',cur:rel.friend||'',tone:'friend'},
      {k:'sister',lbl:'Sister',cur:rel.sister||'',tone:'sister'},
      {k:'bro',lbl:'Bro',cur:rel.bro||'',tone:'bro'}
    ];
    let active=focusSlot||'couple';
    const cards=el('div','ps-rel-grid');
    const picker=el('div','ps-card-box');
    const drawPicker=()=>{
      const s=slots.find(x=>x.k==active)||slots[0];
      const pool=[...new Set(['Priya','Neha','Simran','Ravi','Aman',...rooms.flatMap(r=>r.seats).filter(Boolean).filter(x=>x!=me)])];
      const rows=[el('h4','','Select '+s.lbl+' Partner')];
      if(s.cur){
        const rem=el('button','ps-row-btn danger');rem.type='button';
        rem.innerHTML=HT_ICONS.svg('ban',17)+' <span>'+s.cur+' ko hatayein</span>';
        rem.onclick=()=>{
          if(s.k=='couple'){if(cp['@me'])delete cp[cp['@me']];delete cp['@me'];saveLS('htCP',cp)}
          delete rel[s.k];saveLS('htRel',rel);refresh();
        };
        rows.push(rem);
      }
      pool.forEach(n=>{
        const on=s.cur==n;
        const b=el('button','ps-row-btn'+(on?' on':''));b.type='button';
        b.innerHTML=`<span class="ps-mini-av">${n[0]}</span><span class="ps-row-tx"><b>${n}</b><small>ID: ${idOf(n)}</small></span><span class="ps-row-act">${on?HT_ICONS.svg('check',16):HT_ICONS.svg('plus',16)}</span>`;
        b.onclick=()=>{
          if(s.k=='couple'){cp['@me']=n;cp[n]='@me';saveLS('htCP',cp)}
          rel[s.k]=n;saveLS('htRel',rel);refresh();
        };
        rows.push(b);
      });
      picker.replaceChildren(...rows);
    };
    slots.forEach(s=>{
      const c=el('button','ps-rel-tile'+(active==s.k?' on':''));c.type='button';
      c.innerHTML=`<span class="ps-rel-ic ${s.tone}">${s.cur?s.cur[0]:HT_ICONS.svg('plus',18)}</span><b>${s.lbl}</b><small>${s.cur||'Tap to add'}</small>`;
      c.onclick=()=>{active=s.k;cards.querySelectorAll('.ps-rel-tile').forEach((el_,idx)=>el_.classList.toggle('on',slots[idx].k==active));drawPicker()};
      cards.append(c);
    });
    drawPicker();
    bd.append(cards,picker);
  });
}

function openGuardPage(){
  openSub('Guardian Knight',(bd,refresh)=>{
    const g=readLS('htGuard',{name:''});
    const hero=el('div','ps-hero-card');
    hero.innerHTML=`<div class="ps-hero-ic">${HT_ICONS.svg('shield',28)}</div><div><b>${g.name?('Guardian: '+g.name):'No Guardian Selected'}</b><small>${g.name?('ID: '+idOf(g.name)+' · Active protection'):'Niche list se apna Guardian Knight chunein'}</small></div>`;
    if(g.name){
      const rm=el('button','ps-pill-btn danger','Remove');rm.type='button';
      rm.onclick=()=>{saveLS('htGuard',{name:''});refresh()};
      hero.append(rm);
    }
    const listBox=el('div','ps-card-box');
    listBox.append(el('h4','','Choose Guardian Knight'));
    const pool=[...new Set(['Priya','Neha','Simran','Ravi','Aman',...rooms.flatMap(r=>r.seats).filter(Boolean).filter(x=>x!=me)])];
    pool.forEach(n=>{
      const on=g.name==n;
      const b=el('button','ps-row-btn'+(on?' on':''));b.type='button';
      b.innerHTML=`<span class="ps-mini-av">${n[0]}</span><span class="ps-row-tx"><b>${n}</b><small>ID: ${idOf(n)}</small></span><span class="ps-row-act">${on?HT_ICONS.svg('check',16):HT_ICONS.svg('shield',16)}</span>`;
      b.onclick=()=>{saveLS('htGuard',{name:n});refresh()};
      listBox.append(b);
    });
    bd.append(hero,listBox);
  });
}

function openSettingsPage(){
  openSub('Settings',(bd,refresh)=>{
    const isDark=localStorage.getItem('htProfMode')=='dark';
    const contact=readLS('htContact',{phone:typeof phone=='string'?phone:'',mail:typeof mail=='string'?mail:''});
    const appBox=el('div','ps-card-box');
    appBox.append(el('h4','','Account & Appearance'));

    const mkOpt=(ic,title,sub,rightEl,onClick)=>{
      const b=el('button','ps-set-row');b.type='button';
      b.innerHTML=`<span class="ps-set-ic">${HT_ICONS.svg(ic,18)}</span><span class="ps-row-tx"><b>${title}</b><small>${sub}</small></span>`;
      if(rightEl)b.append(rightEl);
      if(onClick)b.onclick=onClick;
      return b;
    };
    const editArr=el('span','ps-row-act');editArr.innerHTML=HT_ICONS.svg('chevron',17);
    const themePill=el('span','ps-badge-pill',isDark?'Dark':'Light');
    const langPill=el('span','ps-badge-pill',lang=='Hindi'?'Hindi':'Hinglish');

    const backEnabled=window.HT_NAV?.getBackToggle?window.HT_NAV.getBackToggle():localStorage.getItem('htBackConfirm')!=='false';
    const backSw=el('span','ps-switch'+(backEnabled?' on':''));
    const backRow=mkOpt('back','Double-Back to Exit',backEnabled?'Home par back dabane par exit confirmation puchhega':'Home par seedhe fallback exit hoga',backSw,()=>{
      const curState=window.HT_NAV?.getBackToggle?window.HT_NAV.getBackToggle():localStorage.getItem('htBackConfirm')!=='false';
      const next=window.HT_NAV?.setBackToggle?window.HT_NAV.setBackToggle(!curState):!curState;
      backSw.classList.toggle('on',next);
      backRow.setAttribute('aria-checked',String(next));
      const subTx=backRow.querySelector('.ps-row-tx small');
      if(subTx)subTx.textContent=next?'Home par back dabane par exit confirmation puchhega':'Home par seedhe fallback exit hoga';
    });
    backRow.id='htBackToggle';
    backRow.setAttribute('role','switch');
    backRow.setAttribute('aria-checked',String(backEnabled));

    appBox.append(
      mkOpt('pencil','Edit Profile','Photo, cover, naam aur bio badlein',editArr,()=>{closeSub();openEdit()}),
      mkOpt(isDark?'moon':'sun','Theme Mode',isDark?'Dark mode chalu hai':'Light mode chalu hai',themePill,()=>{
        const next=!subPage.classList.contains('ps-dark');
        try{localStorage.setItem('htProfMode',next?'dark':'light')}catch(e){}
        applyTheme(next);
        refresh();
      }),
      mkOpt('compass','App Language','Abhi: '+(lang=='Hindi'?'Hindi':'Hinglish'),langPill,()=>{
        lang=lang=='Hindi'?'Hinglish':'Hindi';
        refresh();
      }),
      backRow
    );

    const cntBox=el('div','ps-card-box');
    cntBox.append(el('h4','','Contact Details'));
    const phInp=el('input','pe-inp');phInp.type='tel';phInp.placeholder='Mobile number (10 digits)';phInp.maxLength=10;phInp.value=contact.phone||'';
    const mlInp=el('input','pe-inp');mlInp.type='email';mlInp.placeholder='Gmail address';mlInp.value=contact.mail||'';
    const msgEl=el('p','ps-note','');
    const saveBtn=el('button','pe-save','Save Contact');saveBtn.type='button';
    saveBtn.onclick=()=>{
      const a=phInp.value.trim(),b=mlInp.value.trim();
      if(a&&!/^\d{10}$/.test(a)){msgEl.textContent='Mobile number 10 ank ka likhein.';return}
      if(b&&!/^\S+@gmail\.com$/i.test(b)){msgEl.textContent='Sahi Gmail address likhein.';return}
      phone=a;mail=b;saveLS('htContact',{phone:a,mail:b});
      msgEl.textContent='Contact save ho gaya ✓';
    };
    cntBox.append(phInp,mlInp,msgEl,saveBtn);

    const aboutBox=el('div','ps-card-box');
    aboutBox.append(el('h4','','About & Account'),el('p','ps-note','Ham Tum Live · Voice Chat & Social Rooms (ID: '+uidNo+')'));
    const outBtn=el('button','ps-logout-btn');outBtn.type='button';
    outBtn.innerHTML=HT_ICONS.svg('exit',18)+' Logout';
    outBtn.onclick=()=>{
      if(typeof window.htLogout=='function')window.htLogout();
      else{try{localStorage.removeItem('htAuth')}catch(e){}location.reload()}
    };
    const exitAppBtn=el('button','ps-row-btn danger');exitAppBtn.type='button';
    exitAppBtn.innerHTML=`<span class="ps-set-ic" style="background:transparent;color:inherit">${HT_ICONS.svg('exit',18)}</span><span class="ps-row-tx"><b>Exit App</b><small>App band karein</small></span>`;
    exitAppBtn.onclick=()=>window.HT_NAV?.requestExit();
    aboutBox.append(outBtn,exitAppBtn);
    bd.append(appBox,cntBox,aboutBox);
  });
}

function openFeedbackPage(){
  openSub('Feedback',(bd,refresh)=>{
    const cats=['Feature','Bug','Design','Other'];
    let selCat='Feature';
    const saved=readLS('htFeedback',[]);
    const box=el('div','ps-card-box');
    box.append(el('h4','','Send Feedback'));
    const chips=el('div','pe-chips');
    cats.forEach(c=>{
      const b=el('button','pe-chip'+(selCat==c?' on':''),c);b.type='button';
      b.onclick=()=>{selCat=c;chips.querySelectorAll('.pe-chip').forEach((x,i)=>x.classList.toggle('on',cats[i]==selCat))};
      chips.append(b);
    });
    const inp=el('textarea','pe-inp');inp.rows=4;inp.maxLength=200;inp.placeholder='Apna sujhav ya samasya yahan likhein...';
    const note=el('p','ps-note','');
    const sub=el('button','pe-save','Submit Feedback');sub.type='button';
    sub.onclick=()=>{
      const t=inp.value.trim();if(!t){note.textContent='Pehle feedback likhein.';return}
      const arr=Array.isArray(saved)?saved:[];
      arr.unshift({cat:selCat,t,at:Date.now()});
      saveLS('htFeedback',arr.slice(0,20));
      refresh();
    };
    box.append(chips,inp,note,sub);
    bd.append(box);
    if(Array.isArray(saved)&&saved.length){
      const hist=el('div','ps-card-box');
      hist.append(el('h4','','Submitted Feedback ('+saved.length+')'));
      saved.slice(0,8).forEach(it=>{
        const row=el('div','ps-fb-item');
        row.append(el('small','',it.cat||'Feedback'),el('p','',it.t));
        hist.append(row);
      });
      bd.append(hist);
    }
  });
}

function openVIPPage(){
  openSub('VIP Center',(bd,refresh)=>{
    const list=[
      ['Ankur',140],['Sitara',45],['Heera',195],['Shola',12],['Titli',285],
      ['Sher',30],['Dragon',165],['Samrat',260],['Rocket King',335]
    ];
    const hero=el('div','ps-hero-card');
    hero.innerHTML=`<div class="ps-hero-ic">${HT_ICONS.svg('crown',28)}</div><div><b>${vipOn?('VIP Level '+vip+' Active'):'VIP Normal'}</b><small>${vipOn?'Entry & profile VIP badge active hai':'Neeche se VIP level select karke try karein'}</small></div>`;
    if(vipOn){
      const off=el('button','ps-pill-btn danger','Turn Off');off.type='button';
      off.onclick=()=>{if(typeof htRemoveVip=='function')htRemoveVip();else{vipOn=false;profile()}refresh()};
      hero.append(off);
    }
    const grid=el('div','ps-vip-grid');
    list.forEach(([nm,hue],i)=>{
      const lv=i+1,on=vipOn&&vip==lv;
      const b=el('button','ps-vip-card'+(on?' on':''));b.type='button';
      b.style.setProperty('--vh',hue);
      b.innerHTML=`<span class="ps-vip-ic">${HT_ICONS.svg('crown',20)}</span><b>VIP ${lv}</b><small>${nm}</small><span class="ps-vip-tag">${on?'Active ✓':'Apply'}</span>`;
      b.onclick=()=>{
        if(typeof htApplyVip=='function')htApplyVip(lv);
        else{vip=lv;vipOn=true;frame=0;profile()}
        refresh();
      };
      grid.append(b);
    });
    bd.append(hero,grid);
  });
}

function pickRel(slot){openRelPage(slot)}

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
  applyTheme(isDark);

  const cover=el('div','np-cover');
  if(info.cover)cover.style.backgroundImage=`url("${info.cover}")`;
  const topActs=el('div','np-top-acts');
  const modeBtn=el('button','np-mode-btn');modeBtn.type='button';
  modeBtn.innerHTML=isDark?SUN_SVG:MOON_SVG;
  modeBtn.setAttribute('aria-label',isDark?'Light mode':'Dark mode');
  modeBtn.onclick=()=>{
    const next=!profSec.classList.contains('np-dark');
    try{localStorage.setItem('htProfMode',next?'dark':'light')}catch(e){}
    applyTheme(next);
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
  const copyBtn=el('button','np-copy');copyBtn.type='button';copyBtn.title='Copy ID';copyBtn.innerHTML=HT_ICONS.svg('copy',14);copyBtn.setAttribute('aria-label','Copy ID');
  copyBtn.onclick=()=>{
    const done=()=>sheet('ID Copied',[el('p','','Aapki ID copy ho gayi: '+uidNo)]);
    navigator.clipboard?navigator.clipboard.writeText(String(uidNo)).then(done,done):done();
  };
  idRow.append(el('span','np-id','ID: '+uidNo),copyBtn,el('span','np-online','Online'));

  const chips=el('div','np-chips');
  const flgChip=el('span','np-flag');flgChip.innerHTML=HT_ICONS.svg('flagIn',18);
  chips.append(flgChip);
  const g=info.gender=='f'?'f':'m';
  const gChip=el('span','np-gchip'+(g=='f'?' f':''));gChip.innerHTML=HT_ICONS.svg(g=='f'?'female':'male',13)+' '+(g=='f'?'Female':'Male');
  chips.append(gChip);
  const vipLv=info.vipLevel||(typeof vip=='number'?vip:1);
  const lvChip=el('span','np-lvchip');lvChip.innerHTML=HT_ICONS.svg('crown',13)+' VIP Level '+vipLv;
  chips.append(lvChip);
  const guard=readLS('htGuard',{});
  const gdChip=el('button','np-gdchip');gdChip.innerHTML=HT_ICONS.svg('shield',13)+' '+(guard.name?('Guardian: '+guard.name):'Guardian Knight');
  gdChip.type='button';
  gdChip.onclick=openGuardPage;
  chips.append(gdChip);

  const stats=el('div','np-stats');
  const mkSt=(n,t,fn)=>{const b=el('button');b.type='button';b.innerHTML=`<b>${n}</b><span>${t}</span>`;b.onclick=fn;return b};
  stats.append(
    mkSt(followers,'Followers',()=>sheet('Followers',[el('p','',followers?('Aapke '+followers+' followers hain.'):'Abhi koi follower nahi hai.')])),
    mkSt(following,'Following',()=>{const list=Object.keys(folObj).filter(k=>folObj[k]);sheet('Following',list.length?list.map(x=>el('p','',x)):[el('p','','Abhi kisi ko follow nahi kiya.')])}),
    mkSt(friends,'Friends',()=>{const list=Object.entries(rel).filter(([,v])=>v);sheet('Friends',list.length?list.map(([k,v])=>el('p','',k+': '+v)):[el('p','','Relationship se friends add karein.')])})
  );

  /* 4. Relationship Card — Couple has DOUBLE SEAT (You + Partner side-by-side!) */
  const relBox=el('div','np-rel');
  const rhd=el('div','np-rel-hd'),rArr=el('span');rArr.innerHTML=HT_ICONS.svg('chevron',16);rhd.append(el('b','','Relationship'),rArr);
  const slots=el('div','np-rel-slots');

  /* Double Couple Slot */
  const cpName=cp['@me']||rel.couple||'';
  const cpBtn=el('button','np-rslot');cpBtn.type='button';
  const pair=el('div','np-couple-pair');
  const meCir=el('div','np-rcir',photo?'':(me||'A')[0]);
  if(photo)meCir.style.backgroundImage=`url("${photo}")`;
  const partnerCir=el('div','np-rcir');
  if(cpName)partnerCir.textContent=cpName[0];else partnerCir.innerHTML=HT_ICONS.svg('plus',16);
  const cpHeart=el('span','np-couple-heart');cpHeart.innerHTML=HT_ICONS.svg('heartFill',11);
  pair.append(meCir,cpHeart,partnerCir);
  cpBtn.append(pair,el('span','np-rtag couple',cpName?cpName:'Couple'));
  cpBtn.onclick=()=>pickRel('couple','Couple');
  slots.append(cpBtn);

  [['friend','Friend'],['sister','Sister'],['bro','Bro']].forEach(([k,lbl])=>{
    const nm=rel[k]||'';
    const b=el('button','np-rslot');b.type='button';
    const cir=el('div','np-rcir');
    if(nm)cir.textContent=nm[0];else cir.innerHTML=HT_ICONS.svg('plus',16);
    b.append(cir,el('span','np-rtag '+k,nm?nm:lbl));
    b.onclick=()=>pickRel(k,lbl);
    slots.append(b);
  });
  relBox.append(rhd,slots);

  const ic=(k)=>HT_ICONS.svg(k,20);
  /* Menu Grid (4x2) with crisp SVG icons — each opens a dedicated full page */
  const menuGrid=el('div','vp-menu-grid');
  const mkTile=(k,lbl,onClick,opts={})=>{
    const b=el('button','vp-gbtn'+(opts.tone?' '+opts.tone:''));b.type='button';
    const w=el('span','vp-gic');w.innerHTML=ic(k);
    if(opts.dot)w.append(el('i','np-dot'));
    b.append(w,el('span','vp-glbl',lbl));
    if(opts.badge)b.append(el('small','vp-gbadge',opts.badge));
    b.onclick=onClick;
    return b;
  };
  menuGrid.append(
    mkTile('wallet','Wallet',()=>feature('Wallet'),{tone:'t-amber',badge:String(typeof coins=='number'?coins:0)}),
    mkTile('bag','Bag',()=>feature('My Bag'),{tone:'t-violet'}),
    mkTile('store','Store',()=>feature('Store'),{tone:'t-pink',dot:true}),
    mkTile('heart','Relationship',()=>openRelPage('couple'),{tone:'t-rose'}),
    mkTile('image','Moment',()=>show('moment'),{tone:'t-cyan'}),
    mkTile('shield','Guardian',openGuardPage,{tone:'t-indigo'}),
    mkTile('settings','Setting',openSettingsPage,{tone:'t-slate'}),
    mkTile('feedback','Feedback',openFeedbackPage,{tone:'t-emerald'})
  );

  const vipProfile=el('div','vp-profile');
  const vpCard=el('div','vp-card');
  const vpTop=el('div','vp-top');
  const coverHero=el('div','vp-cover');
  if(info.cover)coverHero.style.backgroundImage=`linear-gradient(180deg,#0002,#0004),url("${info.cover}")`;
  else coverHero.style.backgroundImage='linear-gradient(135deg,#351547,#e85b9d 52%,#ffb978)';
  const coverTools=el('div','vp-cover-tools');
  const backBtn=el('button','vp-cover-btn');backBtn.type='button';backBtn.innerHTML=BACK_SVG;backBtn.setAttribute('aria-label','Home par wapas jaayein');backBtn.onclick=()=>{if(window.HT_NAV)window.HT_NAV.goHome();else{show('home');home()}};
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
  const dTit=el('b');dTit.innerHTML=HT_ICONS.svg('diamond',15)+' Wallet';
  const dSub=el('span');dSub.innerHTML=HT_ICONS.svg('coin',13)+' '+(typeof coins=='number'?coins:0);
  const dArr=el('i');dArr.innerHTML=HT_ICONS.svg('chevron',16);
  diamondCard.append(dTit,dSub,dArr);

  const vipCard=el('button','vp-vip');vipCard.type='button';vipCard.onclick=openVIPPage;
  const vTit=el('b');vTit.innerHTML=HT_ICONS.svg('crown',15)+' VIP Level '+(info.vipLevel||(typeof vip=='number'?vip:1));
  const vSub=el('span','','VIP benefits');
  const vArr=el('i');vArr.innerHTML=HT_ICONS.svg('chevron',16);
  vipCard.append(vTit,vSub,vArr);

  const balances=el('div','vp-balances');balances.append(vipCard,diamondCard);
  vpCard.append(vpTop,balances,relBox,menuGrid);
  vipProfile.append(coverHero,vpCard);
  root.replaceChildren(vipProfile);
  if(window.svgaFr?.sync)window.svgaFr.sync();
  const pbg=readLS('htPBG',{});
  if(pbg&&pbg.active=='silver_sword')root.classList.add('pbg-silver');else root.classList.remove('pbg-silver');
}

window.renderNewProfile=render;
const f31=feature;
feature=function(t){
  if(t=='Settings')return openSettingsPage();
  if(t=='VIP')return openVIPPage();
  if(t=='Feedback')return openFeedbackPage();
  if(t=='CP')return openRelPage('couple');
  return f31(t);
};
const p0=profile;profile=function(){p0();render()};
if($('shop'))new MutationObserver(()=>{if($('shop').hidden)render()}).observe($('shop'),{attributes:true,attributeFilter:['hidden']});
render();
})();

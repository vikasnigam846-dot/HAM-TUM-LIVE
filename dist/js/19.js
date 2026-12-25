(()=>{
/* '🎨 Themes' removed from bottom-right message bar menu (#morem). */
/* Upgraded Room Music Player & Multi-Song Playlist */
const playlist=[];let idx=-1,vol=0.85,repeat=true;
const fmt=s=>{if(!isFinite(s)||s<0)return'0:00';const m=Math.floor(s/60),sec=Math.floor(s%60);return m+':'+(sec<10?'0':'')+sec};
const playItem=i=>{
  const item=playlist[i];if(!item)return;
  idx=i;stopMusic();
  const au=new Audio(item.url);
  au.volume=vol;au.loop=repeat;
  au.play().catch(()=>{});
  au.onended=()=>{if(!repeat&&playlist.length>1)playItem((idx+1)%playlist.length)};
  mus={tm:null,au,name:item.name};
  say('System','🎵 '+item.name.slice(0,30)+' chal raha hai');
};

musicSheet=function(){
  const wrap=el('div');wrap.style.cssText='display:flex;flex-direction:column;gap:12px';

  /* Now Playing card */
  const np=el('div');
  np.style.cssText='border-radius:18px;padding:14px;background:linear-gradient(135deg,#2a1045,#5b21b6);color:#fff;box-shadow:0 6px 18px rgba(42,16,69,.3)';
  const title=el('div');title.style.cssText='font-weight:800;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
  title.textContent=mus.name?('🎵 '+mus.name):'🎧 Koi music nahi chal raha';
  const prog=el('input');prog.type='range';prog.min=0;prog.max=100;prog.value=0;prog.style.cssText='width:100%;margin:10px 0 4px;accent-color:#ff8fc0';
  const tmRow=el('div');tmRow.style.cssText='display:flex;justify-content:space-between;font-size:11px;opacity:.85';
  const tCur=el('span','','0:00'),tTot=el('span','','0:00');tmRow.append(tCur,tTot);

  const syncTime=()=>{
    if(mus.au&&isFinite(mus.au.duration)&&mus.au.duration>0){
      prog.max=Math.floor(mus.au.duration);
      prog.value=Math.floor(mus.au.currentTime);
      tCur.textContent=fmt(mus.au.currentTime);
      tTot.textContent=fmt(mus.au.duration);
    }
  };
  prog.oninput=()=>{if(mus.au&&isFinite(mus.au.duration))mus.au.currentTime=+prog.value};
  const iv=setInterval(()=>{if($('sheet').hidden){clearInterval(iv);return}syncTime()},500);
  syncTime();

  /* Playback controls */
  const ctrls=el('div');ctrls.style.cssText='display:flex;align-items:center;justify-content:center;gap:10px;margin-top:10px';
  const mkC=(txt,fn)=>{const b=el('button','',txt);b.type='button';b.style.cssText='border:1px solid #fff4;background:#fff2;color:#fff;border-radius:999px;padding:7px 14px;font-weight:800;font-size:13px;cursor:pointer';b.onclick=fn;return b};
  const pp=mkC(mus.au&&!mus.au.paused?'⏸ Pause':'▶️ Play',()=>{
    if(mus.au){if(mus.au.paused){mus.au.play().catch(()=>{});pp.textContent='⏸ Pause'}else{mus.au.pause();pp.textContent='▶️ Play'}}
    else if(playlist.length){playItem(0);musicSheet()}
    else say('System','Pehle phone se gaana add karein ya niche se chunein');
  });
  ctrls.append(
    mkC('⏮',()=>{if(playlist.length){playItem((idx-1+playlist.length)%playlist.length);musicSheet()}}),
    pp,
    mkC('⏭',()=>{if(playlist.length){playItem((idx+1)%playlist.length);musicSheet()}}),
    mkC('⏹',()=>{stopMusic();clearInterval(iv);musicSheet()})
  );

  /* Volume + Repeat */
  const vRow=el('div');vRow.style.cssText='display:flex;align-items:center;gap:8px;margin-top:10px';
  const vInp=el('input');vInp.type='range';vInp.min=0;vInp.max=1;vInp.step=0.05;vInp.value=vol;vInp.style.cssText='flex:1;accent-color:#f9a825';
  vInp.oninput=()=>{vol=+vInp.value;if(mus.au)mus.au.volume=vol};
  const rep=mkC(repeat?'🔁 On':'🔁 Off',()=>{repeat=!repeat;if(mus.au)mus.au.loop=repeat;rep.textContent=repeat?'🔁 On':'🔁 Off'});
  vRow.append(el('span','','🔊'),vInp,rep);

  np.append(title,prog,tmRow,ctrls,vRow);

  /* Styled Add Song from Phone button (multiple files supported!) */
  const addLbl=el('label');
  addLbl.style.cssText='display:flex;align-items:center;justify-content:center;gap:8px;padding:12px;border-radius:999px;background:linear-gradient(90deg,#9b4dff,#ff7038);color:#fff;font-weight:800;font-size:14px;cursor:pointer;box-shadow:0 5px 14px rgba(155,77,255,.3)';
  addLbl.textContent='➕ Phone se Gaana Add Karein';
  const f=el('input');f.type='file';f.accept='audio/*';f.multiple=true;f.hidden=true;
  f.onchange=()=>{
    const files=[...(f.files||[])];if(!files.length)return;
    const firstNew=playlist.length;
    files.forEach(x=>playlist.push({name:x.name.replace(/\.[^.]+$/,''),url:URL.createObjectURL(x)}));
    f.value='';
    playItem(firstNew);
    clearInterval(iv);
    musicSheet();
  };
  addLbl.append(f);

  /* Playlist section */
  wrap.append(np,addLbl);
  if(playlist.length){
    const plHead=el('b','','📋 Playlist ('+playlist.length+')');plHead.style.cssText='font-size:13px;opacity:.9;margin-top:2px';
    wrap.append(plHead);
    playlist.forEach((it,i)=>{
      const row=el('div');
      row.style.cssText='display:flex;align-items:center;gap:8px;padding:9px 12px;border-radius:14px;background:'+(i==idx?'rgba(155,77,255,.22)':'rgba(255,255,255,.07)')+';border:1px solid '+(i==idx?'#9b4dff':'rgba(255,255,255,.12)');
      const nm=el('button','', (i==idx?'▶ ':'🎵 ')+it.name);nm.type='button';
      nm.style.cssText='flex:1;text-align:left;background:none;border:0;color:inherit;font-weight:700;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer';
      nm.onclick=()=>{playItem(i);clearInterval(iv);musicSheet()};
      const del=el('button','','✕');del.type='button';
      del.style.cssText='border:0;background:rgba(255,255,255,.14);color:inherit;width:28px;height:28px;border-radius:50%;font-weight:800;cursor:pointer';
      del.onclick=()=>{
        const wasPlaying=i==idx;
        URL.revokeObjectURL(it.url);
        playlist.splice(i,1);
        if(wasPlaying){stopMusic();idx=-1}else if(i<idx)idx--;
        clearInterval(iv);musicSheet();
      };
      row.append(nm,del);wrap.append(row);
    });
  }

  /* Quick built-in demo tracks */
  const qHead=el('b','','⚡ Quick Music');qHead.style.cssText='font-size:13px;opacity:.85;margin-top:4px';
  const qRow=el('div');qRow.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);gap:8px';
  TR.forEach(([n],k)=>{
    const b=el('button','',n);b.type='button';
    b.style.cssText='border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:inherit;border-radius:14px;padding:9px 4px;font-weight:700;font-size:12px;cursor:pointer';
    b.onclick=()=>{idx=-1;playTrack(k);clearInterval(iv);musicSheet()};
    qRow.append(b);
  });
  wrap.append(qHead,qRow);
  sheet('🎵 Music Player',[wrap]);
};
})();

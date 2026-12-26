(()=>{
/* Reusable VAP (RGB + Alpha matte) video renderer using WebGL (with 2D fallback) */
function createGL(canvas,v,cfg){
  const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:true});
  if(!gl)return null;
  const vsSrc='attribute vec2 aPos;varying vec2 vUv;void main(){vUv=vec2(aPos.x*0.5+0.5,0.5-aPos.y*0.5);gl_Position=vec4(aPos,0.0,1.0);}';
  const fsSrc='precision mediump float;varying vec2 vUv;uniform sampler2D uTex;uniform vec4 uRgb;uniform vec4 uAlpha;void main(){vec2 ruv=vec2(uRgb.x+vUv.x*uRgb.z,uRgb.y+vUv.y*uRgb.w);vec2 auv=vec2(uAlpha.x+vUv.x*uAlpha.z,uAlpha.y+vUv.y*uAlpha.w);vec3 rgb=texture2D(uTex,ruv).rgb;float a=texture2D(uTex,auv).r;gl_FragColor=vec4(rgb,a);}';
  const comp=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s};
  const pr=gl.createProgram();
  gl.attachShader(pr,comp(gl.VERTEX_SHADER,vsSrc));
  gl.attachShader(pr,comp(gl.FRAGMENT_SHADER,fsSrc));
  gl.linkProgram(pr);gl.useProgram(pr);
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(pr,'aPos');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  const [rx,ry,rw,rh]=cfg.rgb,[ax,ay,aw,ah]=cfg.alpha,vw=cfg.videoW,vh=cfg.videoH;
  gl.uniform4f(gl.getUniformLocation(pr,'uRgb'),rx/vw,ry/vh,rw/vw,rh/vh);
  gl.uniform4f(gl.getUniformLocation(pr,'uAlpha'),ax/vw,ay/vh,aw/vw,ah/vh);
  gl.viewport(0,0,canvas.width,canvas.height);
  gl.clearColor(0,0,0,0);
  return {
    draw(){
      if(v.readyState<2)return;
      gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,v);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    },
    destroy(){try{gl.getExtension('WEBGL_lose_context')?.loseContext()}catch(e){}}
  };
}

function create2D(canvas,v,cfg){
  const g=canvas.getContext('2d',{willReadFrequently:true});
  const ac=document.createElement('canvas');ac.width=canvas.width;ac.height=canvas.height;
  const ag=ac.getContext('2d',{willReadFrequently:true});
  const [rx,ry,rw,rh]=cfg.rgb,[ax,ay,aw,ah]=cfg.alpha,W=canvas.width,H=canvas.height;
  return {
    draw(){
      if(v.readyState<2)return;
      g.drawImage(v,rx,ry,rw,rh,0,0,W,H);
      ag.drawImage(v,ax,ay,aw,ah,0,0,W,H);
      const id=g.getImageData(0,0,W,H),ad=ag.getImageData(0,0,W,H);
      const d=id.data,a=ad.data;
      for(let i=0;i<d.length;i+=4)d[i+3]=a[i];
      g.putImageData(id,0,0);
    },
    destroy(){}
  };
}

/* Cache decoded static transparent thumbnails (Canvas2D only — 0 WebGL contexts!) */
const thumbCache={};
function getThumb(cfg,seekSec){
  if(thumbCache[cfg.url])return Promise.resolve(thumbCache[cfg.url]);
  return (thumbCache[cfg.url]=new Promise((ok,no)=>{
    const v=document.createElement('video');
    v.src=cfg.url;v.muted=true;v.playsInline=true;v.preload='auto';
    const fail=()=>{v.removeAttribute('src');v.load();no()};
    v.onerror=fail;
    const capture=()=>{
      try{
        const maxW=260,k=Math.min(1,maxW/cfg.w);
        const W=Math.max(1,Math.round(cfg.w*k)),H=Math.max(1,Math.round(cfg.h*k));
        const c=document.createElement('canvas');c.width=W;c.height=H;
        const r=create2D(c,v,cfg);r.draw();
        const url=c.toDataURL('image/png');
        v.removeAttribute('src');v.load();ok(url);
      }catch(e){fail()}
    };
    v.onloadeddata=()=>{
      if(seekSec>0&&v.duration>seekSec){v.onseeked=capture;v.currentTime=seekSec}
      else capture();
    };
  }));
}

window.HT_VAP={createGL,create2D,getThumb};

/* Shared factory to mount a VAP Store item cleanly */
function mountVAP(spec){
  let S={};try{S=JSON.parse(localStorage.getItem(spec.lsKey)||'{}')||{}}catch(e){}
  const keep=()=>{try{localStorage.setItem(spec.lsKey,JSON.stringify(S))}catch(e){}};
  const checkExp=()=>{if(S.exp&&Date.now()>S.exp){S.own=false;S.on=false;S.exp=0;keep()}};
  checkExp();

  let live=null,run=0;
  function stop(){
    run++;
    if(live){live.v.pause();live.v.removeAttribute('src');live.v.load();live.r?.destroy();live.wrap.remove();live=null}
  }
  function play(){
    stop();const id=run;
    const wrap=el('div'),v=document.createElement('video'),c=el('canvas');
    v.src=spec.cfg.url;v.playsInline=true;v.preload='auto';
    v.style.cssText='position:absolute;width:1px;height:1px;opacity:0;pointer-events:none';
    const maxDim=spec.isFull?750:640,sc=Math.min(1,maxDim/Math.max(spec.cfg.w,spec.cfg.h));
    c.width=Math.max(1,Math.round(spec.cfg.w*sc));c.height=Math.max(1,Math.round(spec.cfg.h*sc));
    if(spec.isFull){
      wrap.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:40';
      c.style.cssText='width:100%;height:100%;object-fit:cover;display:block';
    }else{
      wrap.style.cssText='position:absolute;left:4px;right:4px;top:62px;display:flex;flex-direction:column;align-items:center;pointer-events:none;z-index:42;opacity:0;transform:translateY(-8px);transition:opacity .25s ease,transform .28s ease';
      c.style.cssText='width:100%;height:auto;aspect-ratio:'+spec.cfg.w+'/'+spec.cfg.h+';display:block;filter:drop-shadow(0 6px 18px rgba(0,180,255,.35))';
    }
    wrap.append(v,c);
    if(spec.overlay){wrap.append(spec.overlay())}
    $('app').append(wrap);
    const r=createGL(c,v,spec.cfg)||create2D(c,v,spec.cfg);
    live={wrap,v,r};
    const done=()=>{if(id==run)stop()};
    v.onended=v.onerror=done;
    const loop=()=>{
      if(id!=run)return;
      if(v.ended)return done();
      r.draw();
      requestAnimationFrame(loop);
    };
    const startDraw=()=>{
      if(id!=run)return;
      if(!spec.isFull){wrap.style.opacity='1';wrap.style.transform='translateY(0)'}
      requestAnimationFrame(loop);
    };
    v.onplaying=startDraw;
    v.play().catch(()=>{if(id!=run)return;v.muted=true;v.play().catch(done)});
  }

  const doneKey='done_'+spec.cls.replace(/-/g,'_');
  const api={stop,isOn:()=>!!S.on,off(){S.on=false;keep();const b=$('shop')?.querySelector('.sbody');if(b){b.querySelector('.'+spec.cls)?.remove();delete b.dataset[doneKey]}}};
  window[spec.global]=api;

  const e0=enter;
  enter=function(r){
    checkExp();stop();e0(r);
    // Apply theme on room entry
    const isDark=localStorage.getItem('htProfMode')=='dark';
    if(isDark){ 
      const profSec=document.querySelector('#profile'); 
      if(profSec) profSec.classList.add('np-dark'); 
    }else{
      const profSec=document.querySelector('#profile'); 
      if(profSec) profSec.classList.remove('np-dark'); 
    }
    if(S.on){spec.stopOthers?.();play()}
  };
  $('back').addEventListener('click',stop);

  const pvThumb=()=>{
    const im=el('img');im.alt='';im.style.cssText='width:100%;height:100%;object-fit:contain';
    getThumb(spec.cfg,spec.seekSec).then(u=>{im.src=u}).catch(()=>{});
    return im;
  };

  function card(){
    const shop=$('shop'),body=shop.querySelector('.sbody');
    if(!body||body.querySelector('.bal')||body.dataset[doneKey])return;
    body.dataset[doneKey]='1';
    checkExp();
    const view=shop.dataset.view||'shop';
    if(view=='bag'&&!S.own)return;
    const c=el('div','item '+spec.cls);c.dataset.cat=spec.cat;
    if(spec.vip)c.append(el('span','vtag',spec.vip));
    const pv=el('div','epv');pv.style.cssText='background:'+spec.bg+';padding:6px';
    const im=el('img');im.alt='';im.style.cssText='width:100%;height:100%;object-fit:contain';
    getThumb(spec.cfg,spec.seekSec).then(u=>{im.src=u}).catch(()=>{pv.textContent=spec.fallbackEmoji||'🎬'});
    pv.append(im);
    const redo=()=>{keep();delete body.dataset[doneKey];c.remove();card()};
    const onPick=extend=>(days,cost)=>{
      if(coins<cost)return;
      coins-=cost;S.own=true;
      if(!extend){S.on=true;spec.offOthers?.()}
      const base=extend?Math.max(Date.now(),S.exp||0):Date.now();
      S.exp=base+days*864e5;
      profile();window.shopSyncBal?.();redo();
    };
    const act=S.own
      ?btn(S.on?'Hatayein':'Lagayein',()=>{S.on=!S.on;if(S.on)spec.offOthers?.();redo()},'buy'+(S.on?' on':''))
      :btn('Buy',()=>window.shopPick({name:spec.name,basePrice:spec.price,preview:pvThumb,onBuy:onPick(false)}),'buy');
    c.append(pv,el('b','',spec.name),el('small','',S.own?(S.on?'Lagi hui hai ✓':'Owned ✓'):'🪙 '+spec.price+' coins'));
    if(S.own&&S.exp)c.append(el('span','exp-tag','⏳ '+(window.shopExp?window.shopExp(S.exp):'')));
    c.append(btn('▶ Dekhein',play,'buy prev'),act);
    if(S.own)c.append(btn('+ Days',()=>window.shopPick({name:spec.name,basePrice:spec.price,extend:true,preview:pvThumb,onBuy:onPick(true)}),'buy ext'));
    body.prepend(c);
  }
  new MutationObserver(card).observe($('shop'),{childList:true,subtree:true,attributes:true});
}

/* 1. Emerald Lambo Entry (Full-screen Entry tab — independent from FloatingJoin!) */
mountVAP({
  global:'vapLambo',
  cls:'vap-lambo',
  lsKey:'htEntryLambo',
  cat:'entry',
  isFull:true,
  name:'Emerald Lambo Entry',
  price:1200,
  vip:'VIP 8',
  bg:'linear-gradient(135deg,#062216,#0d4a2a,#061812)',
  fallbackEmoji:'🏎️',
  seekSec:1.5,
  cfg:{url:'assets/vap/emerald-lambo.mp4',videoW:1136,videoH:1632,w:750,h:1624,rgb:[0,0,750,1624],alpha:[754,0,375,812]},
  stopOthers:()=>{window.lv2?.stop();window.vip9?.stop();window.goddessEntry?.stop();window.entryNew?.stop()},
  offOthers:()=>{window.lv2?.off();window.vip9?.off();window.goddessEntry?.off();window.entryNew?.off?.();window.videoEntry?.off?.()}
});

/* 2. Ice Wolf VIP2 Join (Horizontal FloatingJoin tab — independent from Entry!) */
mountVAP({
  global:'vapWolf',
  cls:'vap-wolf',
  lsKey:'htFJWolf',
  cat:'fjoin',
  isFull:false,
  name:'Ice Wolf VIP2 Join',
  price:280,
  vip:'VIP 2',
  bg:'linear-gradient(135deg,#081529,#103358,#071222)',
  fallbackEmoji:'🐺',
  seekSec:1.2,
  cfg:{url:'assets/vap/ice-wolf-vip2.mp4',videoW:752,videoH:320,w:750,h:210,rgb:[0,0,750,210],alpha:[0,214,375,105]},
  overlay:()=>{
    const p=el('div','',((typeof me=='string'&&me)||'Aap')+' room mein aaye ✨');
    p.style.cssText='margin-top:-10px;padding:4px 14px;border-radius:999px;background:rgba(5,20,44,.78);border:1px solid rgba(130,220,255,.55);color:#fff;font:800 12.5px system-ui;box-shadow:0 4px 14px rgba(0,180,255,.35);backdrop-filter:blur(4px)';
    return p;
  },
  stopOthers:()=>{window.htFJ?.stop()},
  offOthers:()=>{window.htFJ?.off?.()}
});
})();

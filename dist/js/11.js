
(()=>{const L=d=>'<svg class="ln" viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
const I={'Gift':'<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M2 9h20M12 9v12M12 9C8 9 6 3 9 3s3 6 3 6 0-6 3-6 1 6-3 6"/>',
'Private message':'<path d="M21 11.5a8.4 8.4 0 01-12 7.6L3 21l1.9-6A8.4 8.4 0 1121 11.5z"/>',
'Game':'<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M6 12.5h4M8 10.5v4M16 11h.01M18 14h.01"/>',
'Music':'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
'Video aur YouTube':'<rect x="3" y="5" width="18" height="14" rx="4"/><path d="M10 9l5 3-5 3z"/>',
'Room settings':'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'};
document.querySelectorAll('#send>.fb').forEach(b=>{const d=I[b.getAttribute('aria-label')];if(d)b.innerHTML=L(d)});
const mic=$('mic'),mi=()=>{if(!mic.querySelector('.ln'))mic.innerHTML=L('<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3M8 21h8"/>')};
new MutationObserver(mi).observe(mic,{childList:true,characterData:true,subtree:true});mi();
const f=$('send'),m=$('msg'),sync=()=>f.classList.toggle('typing',document.activeElement==m||!!m.value);
['focus','blur','input'].forEach(t=>m.addEventListener(t,sync));
f.querySelector('.go').addEventListener('pointerdown',e=>e.preventDefault());
f.addEventListener('submit',()=>setTimeout(sync));
const pw=el('button','pill');pw.type='button';pw.id='pw';pw.setAttribute('aria-label','Room band ya minimize');
pw.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 3v9M7 6a8 8 0 1010 0"/></svg>';
const menu=el('div');menu.id='pwm';menu.hidden=true;
const item=(icon,label,id)=>{const b=el('button');b.type='button';b.innerHTML='<svg viewBox="0 0 24 24">'+icon+'</svg>';b.append(label);b.onclick=()=>{menu.hidden=true;$(id).click()};menu.append(b)};
item('<path d="M4 14h6v6M10 14l-7 7M20 10h-6V4M14 10l7-7"/>','Minimize','rmin');
item('<path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9"/>','Room se bahar','rexit');
$('rexit').after(pw);$('room').append(menu);
pw.onclick=e=>{e.stopPropagation();menu.hidden=!menu.hidden};
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.hidden=true});
const mini=$('mini'),paint=()=>{if(mini.hidden)return;const t=mini.firstElementChild.textContent.replace('🎤 ','').split(' · ')[0],r=rooms.find(x=>x.n.slice(0,18)==t);if(!r)return;const c=covers[r.n];mini.style.backgroundImage=c?`url("${c}")`:'';mini.dataset.letter=c?'':r.n[0]};
new MutationObserver(paint).observe(mini,{attributes:true,attributeFilter:['hidden'],childList:true,subtree:true});
mini.setAttribute('role','button');mini.setAttribute('aria-label','Room mein wapas');
mini.addEventListener('click',e=>{if(e.target==mini)mini.querySelector('.go').click()});})();

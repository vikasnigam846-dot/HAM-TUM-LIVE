
(()=>{const strip=()=>document.querySelectorAll('#seats .seat>span').forEach(e=>e.childNodes.forEach(n=>{if(n.nodeType==3){const t=n.textContent.replace(/VIP\s*\d+\s*/g,'');if(t!=n.textContent)n.textContent=t}}));
new MutationObserver(strip).observe($('seats'),{childList:true,subtree:true,characterData:true});strip();
let timer;const prev=enter;enter=function(r){prev(r);$('royal')?.remove();clearTimeout(timer);
const d=el('div');d.id='royal';const t=el('div');t.append(el('b','','👑 '+me),el('small','','India se room mein aaye'));d.append(el('i','','🇮🇳'),t);$('room').append(d);timer=setTimeout(()=>d.remove(),4000)}})();

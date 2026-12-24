
(()=>{const fill=e=>{if(!e||!photo)return;const u=`url("${photo}")`;if(e.style.backgroundImage!=u){e.style.backgroundImage=u;e.style.backgroundSize='cover';e.style.backgroundPosition='center'}
[...e.childNodes].forEach(n=>{if(n.nodeType==3)n.remove()})};
const run=()=>{document.querySelectorAll('#home .cardhost .dp').forEach(d=>{const n=d.parentElement.querySelector(':scope>div>span');if(n&&n.textContent.trim().endsWith(me))fill(d)});
if(cur){const i=cur.seats.indexOf(me);if(i>-1)fill($('seats').children[i]?.firstElementChild)}};
new MutationObserver(run).observe($('app'),{childList:true,subtree:true});run()})();

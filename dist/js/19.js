
(()=>{const b=el('button','','🎨 Themes');b.type='button';b.onclick=()=>{$('morem').hidden=true;if(cur.mine||(cur.admins||[]).includes(me))themeSheet();else say('System','Theme sirf admin badal sakte hain')};$('morem').prepend(b)})();

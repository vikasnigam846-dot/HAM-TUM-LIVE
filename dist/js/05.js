(()=>{
/* Firebase Console se apna web config yahan bharein */
const FIREBASE_CONFIG={apiKey:"",authDomain:"",projectId:"",appId:""};
const ready=!!FIREBASE_CONFIG.apiKey;let signup=false,auth;
const readLS=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch(e){return{}}};
const saveLS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const savedAuth=readLS('htAuth'),savedMe=readLS('htMe');
const restoreUser=()=>{
  const n=savedMe.name||savedAuth.name||'';
  const p=savedMe.photo||savedAuth.photo||'';
  if(n&&n!=me){rooms.forEach(r=>r.seats=r.seats.map(x=>x==me?n:x));me=n}
  if(p&&!photo)photo=p;
};
window.htLogout=()=>{try{localStorage.removeItem('htAuth')}catch(e){}location.reload()};
/* Agar ID pehle se bani hai ya user login hai, to seedha app kholein */
if(savedAuth.signedIn||savedMe.name){
  restoreUser();
  show('home');
  setTimeout(()=>{restoreUser();enterApp();if(typeof profile=='function')profile();window.HT_NAV?.restoreRoute?.()},0);
  return;
}
const box=el('div');box.id='auth';
box.innerHTML=`<div class="logo2"><img src="assets/logo.png" alt="Ham Tum Live" style="width:58px;height:58px;border-radius:16px;object-fit:cover;box-shadow:0 6px 18px rgba(155,77,255,.35)"><div class="eq">${[0,.3,.6,.15,.45,.75].map(d=>`<i style="animation-delay:-${d}s"></i>`).join('')}</div></div><h1>Ham Tum Live</h1><div>Live Voice Chat, Meet New Friends</div>
<div class="card2"><div class="tabs2"><button id="tl" class="sel">Log In</button><button id="ts">Sign Up</button></div><h2 id="ah">Sign In with Email</h2>
<label for="ae">EMAIL ADDRESS</label><div class="field"><input id="ae" type="email" placeholder="you@example.com" autocomplete="email"></div>
<label for="ap">PASSWORD</label><div class="field"><input id="ap" type="password" placeholder="••••••••"><button id="eye" aria-label="Password dekhein">👁</button></div>
<div style="text-align:right"><button class="link2" id="fp">Forgot password?</button></div><button class="main2" id="al">Log In</button><p style="text-align:center">— OR —</p>
<button class="goog" id="ag"><b style="color:#4285f4">G</b>&nbsp; Continue with Google</button><p id="amsg" role="status"></p></div>`;
$('app').append(box);
const msg=t=>$('amsg').textContent=t;
const mode=v=>{signup=v;$('tl').className=v?'':'sel';$('ts').className=v?'sel':'';$('ah').textContent=v?'Sign Up with Email':'Sign In with Email';$('al').textContent=v?'Sign Up':'Log In';msg('')};
$('tl').onclick=()=>mode(false);$('ts').onclick=()=>mode(true);
$('eye').onclick=()=>$('ap').type=$('ap').type=='password'?'text':'password';
function open_(u){
  const curMe=readLS('htMe');
  const fallback=u.displayName||(u.email||'User').split('@')[0];
  const n=(curMe.name&&curMe.name!='Aap')?curMe.name:(fallback||'Aap');
  rooms.forEach(r=>r.seats=r.seats.map(x=>x==me?n:x));
  me=n;
  const p=curMe.photo||photo||u.photoURL||'';
  if(p)photo=p;
  if(n&&n!='Aap')curMe.name=n;
  if(p)curMe.photo=p;
  saveLS('htMe',curMe);
  saveLS('htAuth',{signedIn:true,email:u.email||'',name:me,photo:photo||''});
  box.remove();if($('splash'))$('splash').classList.remove('on');enterApp();if(typeof profile=='function')profile();
}
const load=u=>new Promise((ok,no)=>{const x=document.createElement('script');x.src=u;x.onload=ok;x.onerror=no;document.head.append(x)});
if(ready){const b='https://www.gstatic.com/firebasejs/10.12.2/';load(b+'firebase-app-compat.js').then(()=>load(b+'firebase-auth-compat.js')).then(()=>{firebase.initializeApp(FIREBASE_CONFIG);auth=firebase.auth();return auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL)}).catch(()=>{auth=null;msg('Login load nahi hua. Internet check karke dobara kholein.')})}
else msg('Abhi bina password ke seedha entry hoti hai.');
const need=()=>{if(auth)return true;msg(ready?'Login load ho raha hai, ek pal baad dabayein.':'Login abhi juda nahi hai: Firebase config bharna baaki hai.');return false};
const bad=e=>msg('Login nahi hua: '+(e.code||e.message));
$('ag').onclick=()=>{if(!ready)return open_({displayName:'Aap'});if(!need())return;const g=new firebase.auth.GoogleAuthProvider();g.setCustomParameters({prompt:'select_account'});auth.signInWithPopup(g).then(r=>open_(r.user)).catch(bad)};
$('al').onclick=()=>{if(!ready)return open_({email:$('ae').value.trim()||'Aap'});if(!need())return;const e=$('ae').value.trim(),p=$('ap').value;if(!e||!p)return msg('Email aur password bharein.');(signup?auth.createUserWithEmailAndPassword(e,p):auth.signInWithEmailAndPassword(e,p)).then(r=>open_(r.user)).catch(bad)};
$('fp').onclick=()=>{if(!need())return;const e=$('ae').value.trim();if(!e)return msg('Pehle email likhein.');auth.sendPasswordResetEmail(e).then(()=>msg('Reset link email par bhej diya.')).catch(bad)};
})();

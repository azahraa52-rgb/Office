import {initializeApp} from 'firebase/app';
import {initializeAuth,browserLocalPersistence,indexedDBLocalPersistence,onAuthStateChanged,signInWithEmailAndPassword,signOut,sendPasswordResetEmail,connectAuthEmulator} from 'firebase/auth';
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,connectFirestoreEmulator,doc,collection,writeBatch,serverTimestamp,query,orderBy,limit,onSnapshot} from 'firebase/firestore';
const $=i=>document.getElementById(i),cfg=window.OFFICE_CONFIG||{};
let resolveDb;const dbReady=new Promise(r=>resolveDb=r);
const downloads={save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8'}));a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}};
window.claude={use:n=>n==='db'?dbReady:Promise.resolve(n==='downloads'?downloads:null)};
const note=t=>{$('net').hidden=!t;$('net').textContent=t||''};
if(!cfg.apiKey){$('lg').hidden=false;$('lf').hidden=true;$('lg-m').textContent='الموقع بعده ما مربوط بقاعدة البيانات.'}
else{
 const app=initializeApp(cfg),auth=initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence]});
 const fs=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})});
 if(cfg.emulator){connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectFirestoreEmulator(fs,'127.0.0.1',8080)}
 let pending=0;
 // بدون إنترنت: الحركة تبقى محفوظة بالجهاز وتنرفع وحدها، فما نخلي النموذج معلق
 const write=p=>{let late=false;const w=p.then(()=>{if(late&&!--pending)note('')},e=>{if(late){pending--;note('حركة ما انقبلت وما انحفظت. راجع السجل وسجلها من جديد.')}throw e});
  return Promise.race([w,new Promise(r=>setTimeout(r,5000,'late'))]).then(x=>{if(x==='late'){late=true;pending++;note('الإنترنت ضعيف. الحركة محفوظة بهذا الجهاز، وتنرفع وحدها من يرجع. لا تسجلها مرة ثانية.');w.catch(()=>{})}})};
 const snap=d=>({id:d.id,exists:d.exists(),data:()=>d.data({serverTimestamps:'estimate'}),metadata:d.metadata});
 const o={includeMetadataChanges:true};
 const db={me:'',commit:xs=>{const b=writeBatch(fs);for(const x of xs){b.set(doc(fs,x.c,x.id),x.after);b.set(doc(fs,'log',`${x.c}_${x.id}_${x.after.v}`),{c:x.c,id:x.id,by:x.after.by,at:serverTimestamp(),before:x.before,after:x.after})}return write(b.commit())},
  doc:p=>{const r=doc(fs,p);return{onSnapshot:(n,e)=>onSnapshot(r,o,s=>n(snap(s)),e)}},
  collection:(c,top)=>({onSnapshot:(n,e)=>onSnapshot(top?query(collection(fs,c),orderBy('at','desc'),limit(top)):collection(fs,c),o,s=>n({docs:s.docs.map(snap),metadata:s.metadata}),e)})};
 let inn=false;
 onAuthStateChanged(auth,u=>{if(u){inn=true;db.me=u.email;$('lg').hidden=true;$('out').hidden=false;$('app').hidden=false;resolveDb(db)}else if(inn)location.reload();else $('lg').hidden=false});
 const M={'auth/invalid-credential':'الإيميل أو كلمة السر غلط.','auth/wrong-password':'الإيميل أو كلمة السر غلط.','auth/user-not-found':'الإيميل أو كلمة السر غلط.','auth/invalid-email':'اكتب الإيميل كامل.','auth/missing-password':'اكتب كلمة السر.','auth/too-many-requests':'محاولات هواية. انتظر شوية وجرب.','auth/network-request-failed':'ماكو إنترنت. تأكد وجرب مرة ثانية.','auth/user-disabled':'هذا الحساب موقوف.'};
 const say=e=>$('lg-m').textContent=M[e.code]||'ما صار الدخول. جرب مرة ثانية.';
 $('lf').onsubmit=async ev=>{ev.preventDefault();$('lg-m').textContent='';$('l-ok').disabled=true;try{await signInWithEmailAndPassword(auth,$('l-em').value.trim(),$('l-pw').value);$('l-pw').value=''}catch(e){say(e)}$('l-ok').disabled=false};
 $('l-fg').onclick=async()=>{const m=$('l-em').value.trim();if(!m)return $('lg-m').textContent='اكتب إيميلك أول.';try{await sendPasswordResetEmail(auth,m);$('lg-m').textContent='إذا الإيميل مسجل، راح يوصلك رابط لتغيير كلمة السر.'}catch(e){say(e)}};
 $('out').onclick=()=>signOut(auth);
}

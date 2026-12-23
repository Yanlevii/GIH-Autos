/* TESTE: imita o Firebase dentro do navegador, sem rede. Dividido entre as janelas desta origem. */
(function(){
  const Q=new URLSearchParams(location.search);if(Q.has('u'))sessionStorage.setItem('falso_u',Q.get('u'));if(Q.has('r'))localStorage.setItem('falso_regras',Q.get('r'));if(Q.has('zera'))indexedDB.deleteDatabase('gih-falso');
  const abre=new Promise(ok=>{const r=indexedDB.open('gih-falso',1);r.onupgradeneeded=()=>r.result.createObjectStore('d');r.onsuccess=()=>ok(r.result)});
  const tx=(m,f)=>abre.then(d=>new Promise((ok,no)=>{const t=d.transaction('d',m),q=f(t.objectStore('d'));t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>no(t.error)}));
  const ler=k=>tx('readonly',s=>s.get(k)), por=(k,v)=>tx('readwrite',s=>s.put(v,k)), tira=k=>tx('readwrite',s=>s.delete(k)), T=ms=>new Promise(r=>setTimeout(r,ms));
  const err=c=>Object.assign(new Error(c),{code:c}), cl=o=>JSON.parse(JSON.stringify(o)), regras=()=>localStorage.getItem('falso_regras')!=='0';
  const fs=v=>v===null?{nullValue:null}:typeof v==='string'?{stringValue:v}:typeof v==='boolean'?{booleanValue:v}:typeof v==='number'?(Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v}):Array.isArray(v)?{arrayValue:{values:v.map(fs)}}:{mapValue:{fields:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,fs(x)]))}};
  const real=window.fetch.bind(window);
  window.fetch=async(u,o)=>{u=String(u);if(!u.startsWith('https://firestore.googleapis.com'))return real(u,o);await T(60);const k=decodeURIComponent(u.split('/documents/')[1].split('?')[0]),v=await ler(k),auth=o&&o.headers&&o.headers.Authorization;
    const pode=regras()&&(k==='site/vitrine'||auth||(v&&v.pub&&/^(fotos|minis)/.test(k)));if(!pode)return new Response('{}',{status:403});if(!v)return new Response('{}',{status:404});return new Response(JSON.stringify(fs(v).mapValue),{status:200})};
  window.GIH_FIREBASE=function(){
    const auth={currentUser:null};let cb;const U=e=>({uid:e.startsWith('intruso')?'UID-intruso':'k3Jd9sLqXhT2vWbN7yRzPcQe5Ma1',email:e,getIdToken:async()=>'x'});
    const s=sessionStorage.getItem('falso_u');if(s)auth.currentUser=U(s);
    const snap=(id,v)=>({id,exists:()=>!!v,data:()=>v&&cl(v)}), dono=()=>{if(!regras()||!auth.currentUser||auth.currentUser.uid==='UID-intruso')throw err('permission-denied')};
    const junta=(a,b)=>{const o=Object.assign({},a);for(const k in b)o[k]=b[k];return o};
    const api={auth,db:{},onAuthStateChanged:(a,f)=>{cb=f;setTimeout(()=>f(auth.currentUser),50)},signInWithEmailAndPassword:async(a,e,p)=>{await T(500);if(p!=='gih-teste')throw err('auth/invalid-credential');sessionStorage.setItem('falso_u',e);auth.currentUser=U(e);cb(auth.currentUser);return{user:auth.currentUser}},signOut:async()=>{sessionStorage.removeItem('falso_u');auth.currentUser=null;cb(null)},
      doc:(d,...p)=>p.join('/'),collection:(d,p)=>p,getDoc:async k=>{dono();await T(40);return snap(k.split('/')[1],await ler(k))},
      getDocs:async c=>{dono();const ks=(await tx('readonly',s=>s.getAllKeys())).filter(k=>k.startsWith(c+'/')),l=[];for(const k of ks)l.push(snap(k.split('/')[1],await ler(k)));return{forEach:f=>l.forEach(f)}},
      setDoc:async(k,v,o)=>{dono();await T(80);if(JSON.stringify(v).length>1048000)throw err('invalid-argument');const a=o&&o.merge?await ler(k):{};await por(k,junta(a||{},cl(v)))},deleteDoc:async k=>{dono();await tira(k)},
      runTransaction:(d,f)=>navigator.locks.request('falso',async()=>{dono();const w=[];const r=await f({get:async k=>snap(k.split('/')[1],await ler(k)),set:(k,v,o)=>w.push([k,v,o])});await T(120);for(const[k,v,o]of w)await por(k,junta(o&&o.merge?(await ler(k))||{}:{},cl(v)));return r})};
    return api};
})();

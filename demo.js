/* Wise Kids Center — DEMO ONLY. Loads the fictional demonstration families and offers a safe reset.
   It only works in the development copy: it can touch nothing but this copy's own storage names
   ("daycare-dev-…" and "wise-kids-dev-…"), which the storage guard at the top of index.html enforces as well.
   It never exists in the real daycare app. */
(function(){'use strict';
if(!window.WK||WK.env==='live')return;
if(/^7stevecarrasco\.github\.io$/i.test(location.hostname))return;   // never on the production website
const L=(en,es)=>WK.lang()==='es'?es:en, esc=WK.esc;
const FLAG='daycare-dev-demo-loaded', SKIP=new Set(['daycare-dev-lang','daycare-dev-backup-meta',FLAG]);
const OKDB=n=>/^wise-kids-dev-/.test(n)&&n!=='wise-kids-dev-vault';
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function revive(v){if(v&&typeof v==='object'){if(v.__b64!==undefined){const u=unb64(v.__b64);return v.kind==='blob'?new Blob([u],{type:v.type||''}):v.kind==='u8'?u:u.buffer}
 if(Array.isArray(v))return v.map(revive);const o={};for(const k in v)o[k]=revive(v[k]);return o}return v}
const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>ok(null)});
async function load(){
 const seed=await (await fetch('demo-seed.json',{cache:'no-store'})).json();
 if(seed.kind!=='wise-kids-demo-seed')throw new Error('not a demo seed');
 /* 1. clear this copy's own storage only */
 for(const k of Object.keys(localStorage))if(/^daycare-dev-/.test(k)&&k!=='daycare-dev-lang')localStorage.removeItem(k);
 let dbs=[];try{dbs=(await indexedDB.databases()).map(d=>d.name)}catch(e){dbs=Object.keys(seed.idb)}
 for(const n of new Set([...dbs,...Object.keys(seed.idb)]))if(OKDB(n))await req(indexedDB.deleteDatabase(n));
 /* 2. recreate the fictional records */
 for(const [name,db] of Object.entries(seed.idb)){if(!OKDB(name))continue;
  const r=indexedDB.open(name,db.version);r.onupgradeneeded=()=>{const d=r.result;for(const [sn,st] of Object.entries(db.stores)){const os=d.createObjectStore(sn,{keyPath:st.keyPath||undefined,autoIncrement:!!st.autoIncrement});for(const ix of st.indexes||[])os.createIndex(ix.name,ix.keyPath,{unique:ix.unique,multiEntry:ix.multiEntry})}};
  const d=await req(r);
  for(const [sn,st] of Object.entries(db.stores)){await new Promise((ok,no)=>{const t=d.transaction(sn,'readwrite');const os=t.objectStore(sn);for(const rec of st.records){const v=revive(rec.v);os.keyPath?os.put(v):os.put(v,revive(rec.k))}t.oncomplete=ok;t.onerror=()=>no(t.error)})}
  d.close()}
 for(const [k,v] of Object.entries(seed.ls))if(/^daycare-dev-/.test(k)&&!SKIP.has(k))localStorage.setItem(k,v);
 localStorage.setItem(FLAG,seed.version+'|'+new Date().toISOString())}
async function firstOpen(){try{if(localStorage.getItem(FLAG))return;await load();location.reload()}catch(e){console.error('demo seed',e)}}
async function reset(){
 const msg=L('Reset the demonstration?\n\nEverything you tried here is replaced with the original fictional families. Only this demo website is affected; the real daycare app is a different website and is never touched.','¿Restablecer la demostración?\n\nTodo lo que probó aquí se reemplaza con las familias ficticias originales. Solo cambia este sitio de demostración; la app real de la guardería es otro sitio y nunca se toca.');
 if(!confirm(msg))return;
 try{await load();WK.toast(L('Demonstration restored.','Demostración restablecida.'));setTimeout(()=>location.replace(location.pathname+'#office'),400);setTimeout(()=>location.reload(),600)}catch(e){alert(L('The demo could not be reset: ','No se pudo restablecer la demostración: ')+e.message)}}
/* a demo banner at the top of Office, with the reset button */
const prev=window.WK9&&WK9.officeBanner;
if(window.WK9)WK9.officeBanner=()=>`<div class="banner" style="background:#f3e8ff;border-color:#c4b5fd"><span><b>${esc(L('Demonstration','Demostración'))}</b> — ${esc(L('every family, document, signature and amount here is fictional. This is not your daycare app. Administrator PIN for the demo: 123456.','todas las familias, documentos, firmas y cantidades aquí son ficticios. Esta no es la app de su guardería. PIN de administradora para la demostración: 123456.'))}</span><button type="button" data-demo="reset">${esc(L('Reset demo','Restablecer demostración'))}</button></div>`+(prev?prev():'');
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-demo=reset]');if(b)reset()});
window.WKDemo={reset,load};
firstOpen();
})();

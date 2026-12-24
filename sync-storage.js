(function(root){
"use strict";
let connection;
function open(){
 if(!connection)connection=new Promise((resolve,reject)=>{
  const req=indexedDB.open("generation-brustring-autosync",1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains("settings"))req.result.createObjectStore("settings")};
  req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();connection=null};resolve(db)};
  req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error("Browser-Datenbank blockiert"));
 }).catch(e=>{connection=null;throw e});
 return connection;
}
async function access(key,value,write=false){
 const db=await open();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction("settings",write?"readwrite":"readonly"),store=tx.objectStore("settings");
  const req=write?(value===null?store.delete(key):store.put(value,key)):store.get(key);
  tx.oncomplete=()=>resolve(req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error("Speicherung abgebrochen"));
 });
}
root.GB_syncStorage={get:key=>access(key),set:(key,value)=>access(key,value,true)};
})(window);

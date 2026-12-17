export function connect(){
  return new Promise((ok,fail)=>{
    const req=indexedDB.open('cafeteria-pilotaje-v1',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('sessions');
    req.onerror=()=>fail(req.error);
    req.onsuccess=()=>ok(req.result);
  });
}
export function session(db,key,value){
  return new Promise((ok,fail)=>{
    const tx=db.transaction('sessions',value?'readwrite':'readonly');
    const store=tx.objectStore('sessions');
    const request=value?store.put(value,key):store.get(key);
    tx.oncomplete=()=>ok(request.result);
    tx.onabort=()=>fail(tx.error||Error('No se pudo guardar'));
  });
}

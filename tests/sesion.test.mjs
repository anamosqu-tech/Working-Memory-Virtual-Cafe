import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {script} from '../pilotaje/audio.js';
const data=JSON.parse(readFileSync(new URL('../pilotaje/estimulos.json',import.meta.url)));
test('Interfaz simulada · fallo de escritura, reintento, 18 filas y recarga',async()=>{
  let nodes,storage,fail=true,download;
  function element(){
    return {style:{},children:[],append(x){this.children.push(x);},click(){return this.onclick?.();}};
  }
  globalThis.window={addEventListener(){},dispatchEvent(){}};
  globalThis.Image=class{async decode(){}};
  globalThis.fetch=async()=>({json:()=>data});
  globalThis.AudioContext=class{
    currentTime=0;
    async resume(){}
    async decodeAudioData(){return {duration:2};}
    createBufferSource(){return {connect(){},start(){},stop(){}};}
    createGain(){return {gain:{}};}
    createOscillator(){return {frequency:{},connect:()=>({connect(){}}),start:at=>{this.currentTime=at;},stop(){}};}
  };
  globalThis.indexedDB={open(){
    const req={result:{transaction(){
      const tx={objectStore:()=>({
        get(){queueMicrotask(()=>tx.oncomplete());return {result:structuredClone(storage)};},
        put(v){
          if(fail){fail=false;queueMicrotask(()=>tx.onabort());}
          else {storage=structuredClone(v);queueMicrotask(()=>tx.oncomplete());}
          return {};
        }
      })};
      return tx;
    }}};
    queueMicrotask(()=>req.onsuccess());return req;
  }};
  globalThis.document={getElementById:id=>nodes[id]??=element(),createElement:element};
  URL.createObjectURL=blob=>{download=blob;return 'blob:demo';};
  globalThis.setTimeout=fn=>queueMicrotask(fn);
  async function load(version){
    nodes={pid:{value:1},files:{files:[...Object.keys(script(data)),'ambiente'].map(k=>({name:k+'.wav',arrayBuffer:async()=>null}))}};
    await import('../pilotaje/app.js?test='+version);
    await nodes.open.click();
  }
  await load(1);
  for(let i=0;i<18;i++){
    await nodes.start.click();
    assert.equal(nodes.menu.hidden,false);
    for(const j of [1,2,2,4])nodes.grid.children[j].click();
    await nodes.confirm.click();
    if(i===0){
      assert.match(nodes.statusLine.textContent,/Sin guardar/);
      assert.equal(storage,undefined);
      await nodes.retry.click();
    }
    assert.equal(storage.rows.length,i+1);
    const r=storage.rows[i];
    if('CD'.includes(r.condicion)){
      assert.deepEqual(r.respuesta,[1,4]);assert.equal(r.acciones.length,4);
    }else assert.equal(r.aciertos,null);
  }
  nodes.export.click();const before=await download.text();
  await load(2);
  assert.equal(nodes.start.hidden,true);
  nodes.export.click();assert.equal(await download.text(),before);
  assert.equal(before.split('\r\n').length,19);
});

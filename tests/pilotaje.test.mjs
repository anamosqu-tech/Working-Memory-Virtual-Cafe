import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {schedule,score,csv,overlap} from '../pilotaje/design.js';
import {script,present} from '../pilotaje/audio.js';
const data=JSON.parse(readFileSync(new URL('../pilotaje/estimulos.json',import.meta.url)));
test('18 pedidos, 4 productos y sustitución dentro de la categoría',()=>{
  assert.equal(Object.keys(script(data)).length,45);
  assert.equal(new Set(data.orders.map(o=>[...o.final].sort().join())).size,18);
  const counts=Array(6).fill(0);
  data.orders.forEach((o,i)=>{
    assert.equal(o.initial.length,4);
    assert.equal(new Set(o.initial.map(x=>x>>1)).size,4);
    assert.deepEqual(o.final,o.initial.map((x,j)=>j===o.pos?x^1:x));
    assert.ok(o.cambio.includes(data.items[o.final[o.pos]]));
    if(i<16)o.initial.forEach(x=>counts[x>>1]++);
  });
  assert.deepEqual(counts.sort(),[10,10,11,11,11,11]);
});
test('64 códigos, 16 celdas, 1152 ensayos y rotación de preguntas',()=>{
  const cells={}, q={}, materials={},practices={};
  const inc=(x,k)=>x[k]=(x[k]||0)+1;
  for(let id=1;id<=64;id++){
    const rows=schedule(data,id),exp=rows.slice(2);
    assert.equal(rows.length,18);
    inc(cells,rows[0].sequence+rows[0].rotation);
    inc(practices,rows[0].condition+rows[1].condition);
    assert.equal(rows[0].oral,!rows[1].oral);
    assert.equal(rows[0].call,!rows[1].call);
    assert.equal(new Set(exp.map(t=>t.order.id)).size,16);
    assert.deepEqual(exp.filter(t=>t.call).map(t=>t.question).sort(),[0,1,2,3,4,5,6,7]);
    for(const c of 'ABCD'){
      const block=exp.filter(t=>t.condition===c);
      assert.deepEqual(block.map(t=>t.order.pos).sort(),[0,1,2,3]);
      for(const t of block){
        inc(materials,c+t.order.id);
        if(t.call)inc(q,c+t.question);
      }
    }
    assert.equal(csv(rows).split('\r\n').length,19);
  }
  for(const [x,n,size] of [[cells,4,16],[q,32,16],[materials,16,64],[practices,16,4]]){
    assert.equal(Object.keys(x).length,size);
    assert.ok(Object.values(x).every(v=>v===n));
  }
  for(const id of [0,65,3.2])assert.throws(()=>schedule(data,id));
});
test('Rectificación, adiciones y solapamiento temporal',()=>{
  assert.deepEqual(score([1,2,3,4],[1,1,3,4,5]),{hits:3,extra:2});
  assert.equal(overlap(2,0,2,5),false);
  assert.equal(overlap(2,1,3,5),true);
  assert.equal(overlap(null,1,3,5),null);
});
test('Reloj WAV simulado con y sin pregunta',async()=>{
  for(const t of schedule(data,1)){
    const starts=[];
    const ctx={currentTime:0,destination:{},createBufferSource:()=>({
      connect(){},start(at){starts.push(at);}
    }),createGain:()=>({gain:{}}),createOscillator:()=>({
      frequency:{},connect:()=>({connect(){}}),start(at){ctx.currentTime=at;},stop(){}
    })};
    const clips={ambiente:{duration:6}};
    for(const line in script(data))clips[line]={duration:line.startsWith('Q')?2:3};
    await present(ctx,{mode:'wav',clips,gap:4},t,c=>{
      assert.equal(starts[2]-starts[1],5);
      assert.ok(Math.abs(c.at-c.changeEnd-4)<1e-8);
      assert.equal(c.questionStart,t.call?c.at-2:null);
      assert.equal(starts.length,t.call?4:3);
    });
  }
});

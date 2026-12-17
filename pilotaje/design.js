export const sequences = ['ABDC','BCAD','CDBA','DACB'];

export function schedule(data,id) {
  if(!Number.isInteger(id)||id<1||id>64) throw Error('Usa un código del 1 al 64');
  const n=id-1, sequence=sequences[Math.floor(n/16)], rotation=Math.floor(n/4)%4;
  const trials=[];
  function add(condition,order,question,block) {
    const call='BD'.includes(condition);
    trials.push({id,sequence,rotation:rotation+1,trial:trials.length+1,practice:block===0,
      block,condition,oral:'AB'.includes(condition),call,order,question:call?question:null});
  }
  const practice=['BC','CB','AD','DA'][n%4];
  [...practice].forEach((c,i)=>add(c,data.orders[16+i],8,0));
  [...sequence].forEach((c,b)=>{
    const set=('ABCD'.indexOf(c)+rotation)%4;
    // El orden interno varía de forma reproducible para evitar cambios predecibles.
    const positions=[0,1,2,3];
    let seed=(id*1031+set*157)>>>0;
    for(let i=3;i>0;i--){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const j=Math.floor(seed/4294967296*(i+1));
      [positions[i],positions[j]]=[positions[j],positions[i]];
    }
    const offset=(n%4+Math.floor(n/16)+4*(rotation%2))%8;
    positions.forEach((pos,i)=>add(c,data.orders[4*set+pos],(i+(c==='D'?4:0)+offset)%8,b+1));
  });
  return trials;
}

export function score(expected,response) {
  const hits=new Set(response.filter(x=>expected.includes(x))).size;
  return {hits,extra:response.length-hits};
}

export function overlap(first,start,end,confirmation) {
  if([first,start,end].some(v=>v==null)) return null;
  return Math.max(first,start)<Math.min(confirmation,end);
}

export function csv(rows) {
  const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"';
  const keys=Object.keys(rows[0]);
  return [keys,...rows.map(row=>keys.map(k=>typeof row[k]==='object'&&row[k]!==null?
    JSON.stringify(row[k]):row[k]))].map(r=>r.map(quote).join(';')).join('\r\n');
}

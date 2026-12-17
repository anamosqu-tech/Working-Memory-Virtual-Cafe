export function script(data){
  const lines={};
  for(const o of data.orders) for(const key of ['pedido','cambio']) lines[o.id+'_'+key]=o[key];
  data.questions.forEach((q,i)=>lines['Q'+(i+1)]=q);
  return lines;
}
export async function prepare(ctx,data,files){
  const lines=script(data);
  if(!files.length){
    if(!window.speechSynthesis) throw Error('Carga los WAV o utiliza un navegador con voz española.');
    return {mode:'demo', lines};
  }
  const clips={};
  for(const key of [...Object.keys(lines),'ambiente']){
    const file=Array.from(files).find(f=>f.name===key+'.wav');
    if(!file) throw Error('Falta '+key+'.wav');
    clips[key]=await ctx.decodeAudioData(await file.arrayBuffer());
  }
  const gap=Math.ceil(Math.max(...data.questions.map((_,i)=>clips['Q'+(i+1)].duration))*10)/10;
  return {mode:'wav',clips,gap};
}
function speak(line){
  return new Promise((ok,fail)=>{
    const u=new SpeechSynthesisUtterance(line);
    u.lang='es-ES';
    u.onend=ok;
    u.onerror=()=>fail(Error('No se pudo reproducir la voz. Comprueba la voz española o carga los WAV.'));
    speechSynthesis.speak(u);
  });
}
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export async function present(ctx,bank,t,signal){
  const p=t.order.id+'_pedido', c=t.order.id+'_cambio', q='Q'+(t.question+1);
  let at,background,changeEnd,questionStart=null;
  if(bank.mode==='wav'){
    const play=(key,time,loop=false)=>{
      const s=ctx.createBufferSource();
      s.buffer=bank.clips[key]; s.loop=loop; s.connect(ctx.destination); s.start(time);
      return s;
    };
    const begin=ctx.currentTime+0.15;
    background=play('ambiente',begin,true);
    const changeAt=begin+play(p,begin).buffer.duration+2;
    changeEnd=changeAt+play(c,changeAt).buffer.duration;
    at=changeEnd+bank.gap;
    if(t.call){questionStart=at-bank.clips[q].duration;play(q,questionStart);}
  }else{
    await speak(bank.lines[p]); await delay(2000); await speak(bank.lines[c]);
    changeEnd=ctx.currentTime;
    if(t.call){questionStart=ctx.currentTime;await speak(bank.lines[q]);}
    else await delay(4000);
    at=ctx.currentTime+0.025;
  }
  const beep=ctx.createOscillator(),gain=ctx.createGain();
  beep.frequency.value=740;gain.gain.value=.065;
  beep.connect(gain).connect(ctx.destination);beep.start(at);beep.stop(at+.12);
  await new Promise(resolve=>{
    function check(){if(ctx.currentTime>=at)resolve();else setTimeout(check,Math.min(15,Math.max(1,(at-ctx.currentTime)*1000)));}
    check();
  });
  signal({at,changeEnd,questionStart,background});
}

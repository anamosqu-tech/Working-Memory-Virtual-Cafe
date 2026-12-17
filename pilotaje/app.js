import {schedule,score,csv,overlap} from './design.js';
import {prepare,present} from './audio.js';
import {connect,session} from './store.js';
const $=id=>document.getElementById(id);
const update=()=>window.dispatchEvent(new Event('pilotupdate'));
const status=s=>$('statusLine').textContent=s;
let data,db,key,state,trials,ctx,bank,stream,rec,recording,recordStart;
let t,chosen,events,clock,active=false;
const round=n=>Math.round(n*1000)/1000;
const elapsed=()=>round(ctx.currentTime-clock.at);
const buttons=Array.from({length:12},(_,i)=>{
  const b=document.createElement('button');
  b.style.backgroundPosition=(i%4*100/3)+'% '+(Math.floor(i/4)*50)+'%';
  b.onclick=()=>{
    if(!active||t.oral)return;
    const add=!chosen.has(i);
    if(add)chosen.add(i);else chosen.delete(i);
    events.push({s:elapsed(),item:i,action:add?'añadir':'retirar'});
    b.ariaPressed=String(add);
    update();
  };
  $('grid').append(b);
  return b;
});
try{
  const img=new Image();img.src='pilotaje/carta.webp';
  [data,db]=await Promise.all([fetch('pilotaje/estimulos.json').then(r=>r.json()),connect(),img.decode()]);
  status('Prueba técnica · Utiliza datos ficticios');
  $('open').disabled=false;
}catch(e){status('Error de inicio · '+e.message);}

$('open').onclick=async()=>{
  $('open').disabled=true;
  try{
    ctx??=new AudioContext();await ctx.resume();
    key=Number($('pid').value);
    trials=schedule(data,key);
    state=await session(db,key)||{rows:[],clips:{}};
    if(state.rows.length<18){
      bank=await prepare(ctx,data,$('files').files);
      if(state.rows.length && state.rows[0].modo!==bank.mode)throw Error('Recupera la sesión con el mismo modo de audio.');
      if($('consent').checked){
        if(!window.MediaRecorder)throw Error('Este navegador no admite grabación.');
        stream=await navigator.mediaDevices.getUserMedia({audio:true});
      }
    }
    $('setup').hidden=true;
    ready();
  }catch(e){status(e.message);$('open').disabled=false;}
};
function ready(){
  t=trials[state.rows.length];
  $('panel').hidden=$('ready').hidden=false;
  $('export').hidden=!state.rows.length;
  $('review').hidden=!!t;
  $('start').hidden=!t;
  if(t){
    status((t.practice?'Práctica '+t.trial:'Bloque '+t.block+' · '+(t.trial-2)+'/16')+
      (t.oral?' · Mostrador':' · Quiosco'));
    $('message').textContent=(t.oral?'Di el pedido al camarero. ':'Toca las fotos para añadir o retirar productos. ')+
      'Espera al pitido. Si recibes una llamada, contesta y haz el pedido. Pulsa ✓ al terminar. '+
      (bank.mode==='demo'?'Voz sintética · tiempos orientativos. ':'WAV · intervalo '+bank.gap+' s. ')+
      (stream?'Micrófono activo.':'Sin grabación.');
  }else{
    stream?.getTracks().forEach(track=>track.stop());
    status('Sesión '+key+' completa · 18 ensayos');
    $('message').textContent='Revisa las respuestas pendientes antes de analizar el CSV.';
    $('vr').hidden=true;
  }
  update();
}
$('close').onclick=()=>location.reload();
$('start').onclick=async()=>{
  if(!t||$('ready').hidden)return;
  $('ready').hidden=$('panel').hidden=true;update();
  chosen=new Set();events=[];clock=null;
  buttons.forEach(b=>{b.disabled=t.oral;b.ariaPressed='false';});
  try{
    await ctx.resume();
    rec=null;recordStart=null;
    if(stream&&(t.oral||t.call)){
      if(!stream.active)throw Error('Micrófono desconectado');
      rec=new MediaRecorder(stream);
      const chunks=[];
      recording=new Promise(resolve=>{
        rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
        rec.onerror=()=>resolve(null);
        rec.onstop=()=>resolve(chunks.length?new Blob(chunks,{type:rec.mimeType}):null);
      });
      recordStart=ctx.currentTime;
      rec.start();
    }
    await present(ctx,bank,t,c=>{
      clock=c;active=true;
      clock.visible=elapsed();
      $('menu').hidden=false;update();
    });
  }catch(e){
    if(rec?.state==='recording')rec.stop();
    ready();status('Ensayo interrumpido · '+e.message);
  }
};
$('confirm').onclick=async()=>{
  if(!active)return;
  const seconds=elapsed();
  active=false;
  clock.background?.stop();
  $('menu').hidden=true;update();
  const response=t.oral?null:[...chosen];
  const clip=rec?recording:null;
  if(rec?.state==='recording')rec.stop();
  const blob=await clip;
  if(blob)state.clips[t.trial]=blob;
  const row={id:key,secuencia:t.sequence,rotacion:t.rotation,ensayo:t.trial,practica:+t.practice,
    bloque:t.block,condicion:t.condition,pedido:t.order.id,pregunta:t.call?t.question+1:null,
    modo:bank.mode,objetivo:t.order.final,respuesta:response,aciertos:null,adiciones:null,
    tiempo_s:seconds,intervalo_s:round(clock.at-clock.changeEnd),senal_s:round(clock.at),
    pregunta_s:t.call?round(clock.questionStart):null,confirmacion_s:round(clock.at+seconds),
    retraso_panel_s:clock.visible,acciones:events,primera_s:events[0]?.s??null,
    llamada:t.call?'pendiente':'no_aplica',inicio_voz_s:null,fin_voz_s:null,coincide:null,
    audio:blob?'local':rec?'fallo':'sin_grabacion',
    senal_en_audio_s:blob?round(clock.at-recordStart):null};
  if(response)applyScore(row);
  state.rows.push(row);
  await save();
};
function applyScore(row){
  const result=score(row.objetivo,row.respuesta);
  row.aciertos=result.hits;row.adiciones=result.extra;
}
async function save(){
  $('panel').hidden=false;$('ready').hidden=$('retry').hidden=$('coding').hidden=true;
  status('Guardando…');
  try{
    await session(db,key,state);ready();
    if(state.rows.at(-1)?.audio==='fallo')status('Aviso · Falló la grabación del último ensayo.');
  }catch(e){
    status('Sin guardar. No cierres la página. '+e.message);
    $('retry').hidden=false;update();
  }
}
$('retry').onclick=save;
$('export').onclick=()=>{
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob(['\uFEFF',csv(state.rows)],{type:'text/csv;charset=utf-8'}));
  link.download='cafeteria-'+key+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
};
let audioUrl;
$('review').onclick=()=>review(0);
function review(i){
  if(audioUrl)URL.revokeObjectURL(audioUrl);
  const r=state.rows[i],oral='AB'.includes(r.condicion),call=r.llamada!=='no_aplica';
  const div=$('coding');
  $('ready').hidden=true;div.hidden=false;
  status('Codificación · '+r.ensayo+' / 18 · '+r.condicion+' · '+r.tiempo_s+' s');
  div.innerHTML=`
    <select id="which">${state.rows.map((v,j)=>'<option value="'+j+'">Ensayo '+v.ensayo+' · '+v.condicion+(v.aciertos===null||v.llamada==='pendiente'?' (pendiente)':'')+'</option>').join('')}</select>
    <div id="player"></div>
    <form id="form">
    ${oral?'<p>Marca los productos finales. Deja vacío si no pidió nada.</p><div id="choices"></div>':''}
    <p>Tiempos en segundos desde la señal. Para una respuesta telefónica anticipada usa valores negativos.</p>
    ${oral?'<label>Primera palabra del pedido <input id="first" type="number" step="any" min="0"></label>':'Primera selección · '+(r.primera_s??'—')}
    ${call?'<label>Llamada <select id="answer"><option>pendiente</option><option>contesta</option><option>no_contesta</option><option>sin_oportunidad</option></select></label><label>Inicio <input id="from" type="number" step="any"></label><label>Fin <input id="to" type="number" step="any"></label>':''}
    <button>Guardar codificación</button><button type="button" id="cancel">Volver</button></form>`;
  $('which').value=i;$('which').onchange=e=>review(+e.target.value);
  const clip=state.clips[r.ensayo];
  if(clip){
    audioUrl=URL.createObjectURL(clip);
    $('player').innerHTML='<p>Señal estimada en '+r.senal_en_audio_s+' s del audio</p><audio controls src="'+audioUrl+'"></audio>';
  }else $('player').textContent='Sin audio disponible';
  if(oral){
    $('first').value=r.primera_s??'';
    $('choices').innerHTML=data.items.map((item,j)=>'<label><input type="checkbox" value="'+j+'" '+(r.respuesta?.includes(j)?'checked':'')+'>'+item+'</label>').join('');
  }
  if(call){
    $('answer').value=r.llamada;$('from').value=r.inicio_voz_s??'';$('to').value=r.fin_voz_s??'';
  }
  $('cancel').onclick=()=>{div.replaceChildren();ready();};
  $('form').onsubmit=async e=>{
    e.preventDefault();
    const num=id=>$(id).value===''?null:Number($(id).value);
    const first=oral?num('first'):r.primera_s;
    const answered=call&&$('answer').value==='contesta';
    const start=answered?num('from'):null,end=answered?num('to'):null;
    if(first>r.tiempo_s||answered&&(start===null||end===null||end<=start||end>r.tiempo_s)){
      status('Revisa los tiempos respecto a la confirmación ('+r.tiempo_s+' s).');return;
    }
    if(oral){
      r.respuesta=Array.from($('choices').querySelectorAll(':checked'),b=>+b.value);
      applyScore(r);
    }
    if(call)r.llamada=$('answer').value;
    Object.assign(r,{primera_s:first,inicio_voz_s:start,fin_voz_s:end,coincide:overlap(first,start,end,r.tiempo_s)});
    div.replaceChildren();await save();
  };
}

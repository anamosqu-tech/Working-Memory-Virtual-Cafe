import {
  CATEGORIES,
  CATEGORY_LABELS,
  anonymousId,
  assignmentForParticipant,
  callStartOffsetMs,
  itemIndex,
  normalizeSelection,
  summarizeRows,
  toCsv,
  validateStimuli,
  williamsBalance,
} from "./design.js";
import { PHASES, SessionEngine } from "./engine.js";
import { RowStore, downloadText } from "./storage.js";
import { AudioPlayer, CallSimulator } from "./audio.js";
import { CafeScene } from "./scene.js";

const CONFIG_KEY = "cafeteriaWM.config.v1";
const DEFAULT_CONFIG = {
  mostrarCartaMostrador: false,
  camareroVirtual: true,
  modoLlamada: "auto",
  volumenPedido: 1,
  volumenLlamada: 0.85,
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let stimuli;
let scene;
let engine;
let store;
let audio;
let callSimulator = null;
let config = loadConfig();
let timerRaf = null;
let audioToken = 0;
let modalKind = null;
let lastState = null;
let codingSelection = {};
let pendingParticipationDefault = null;
let sessionStartedAt = null;

function loadConfig() {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    return { ...DEFAULT_CONFIG, ...(raw ? JSON.parse(raw) : {}) };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

function saveConfig() {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  } catch {
    /* modo privado */
  }
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function fmtTime(ms) {
  if (ms === null || ms === undefined) return "—";
  return `${(Math.max(0, ms) / 1000).toFixed(2)} s`;
}

function toast(message, ms = 2600) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.remove("hidden");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => el.classList.add("hidden"), ms);
}

async function loadStimuli() {
  try {
    const response = await fetch("estimulos.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    if (globalThis.ESTIMULOS_FALLBACK) return globalThis.ESTIMULOS_FALLBACK;
    throw new Error(`No se pudo cargar estimulos.json (${error.message}). Abre la demo con el servidor local.`);
  }
}

function setModal(html, { kind = "generic", focus = null } = {}) {
  modalKind = kind;
  const content = $("#modalContent");
  content.innerHTML = html;
  $("#modalLayer").classList.remove("hidden");
  if (focus) {
    requestAnimationFrame(() => {
      const el = $(focus, content);
      el?.focus?.();
    });
  }
}

function closeModal() {
  modalKind = null;
  $("#modalLayer").classList.add("hidden");
  $("#modalContent").innerHTML = "";
}

function isModalOpen() {
  return !$("#modalLayer").classList.contains("hidden");
}

function participantsLabel(state) {
  if (!state?.trial) return "Sin sesión";
  const trial = state.trial;
  const prefix = trial.es_practica ? "Práctica · " : "";
  return `${prefix}${trial.condicion.etiqueta}`;
}

function trialLabel(state) {
  if (!state?.trial) return "—";
  const trial = state.trial;
  if (trial.es_practica) return `${trial.ensayo_id} · práctica`;
  return `${trial.ensayo_id} · bloque ${trial.bloque}`;
}

function syncHud(state = engine?.getState()) {
  if (!state) return;
  lastState = state;
  $("#conditionBadge").textContent = participantsLabel(state);
  $("#trialBadge").textContent = state.trial
    ? `${state.trial.ensayo_id} · ${state.trial.es_practica ? "práctica" : `bloque ${state.trial.bloque}`} · ensayo ${state.trialNumber}/${state.total}`
    : "—";
  $("#williamsBadge").textContent = `Orden ${state.williamsOrder || "—"} · Rotación ${state.rotation || "—"} · ${state.participantId || ""}`;
  $("#savedCount").textContent = `${store.count()} ${store.count() === 1 ? "ensayo guardado" : "ensayos guardados"}`;
  updateTimers(state);
  const running = state.phase === PHASES.RUNNING || state.phase === PHASES.SUMMARY;
  $("#timer").classList.toggle("running", running);
  $("#statusLine").textContent = statusText(state);
  $("#hintLine").textContent = hintText(state);
  $("#callBadge").classList.toggle("hidden", !callSimulator?.active);
}

function updateTimers(state = engine?.getState()) {
  if (!state) return;
  const value = state.phase === PHASES.RUNNING || state.phase === PHASES.SUMMARY
    ? state.elapsedMs
    : state.phase === PHASES.CODING
      ? state.pendingTimeMs
      : state.phase === PHASES.FEEDBACK
        ? state.lastRow?.tiempo_ms
        : null;
  $("#timer").textContent = fmtTime(value);
  if (!$("#waiterPanel").classList.contains("hidden")) {
    $("#waiterTimer").textContent = fmtTime(state.phase === PHASES.RUNNING ? state.elapsedMs : state.pendingTimeMs);
  }
}

function statusText(state) {
  if (!state?.trial) return "Pulsa «Comenzar sesión» para preparar la demostración.";
  const trial = state.trial;
  switch (state.phase) {
    case PHASES.INTRO:
      return trial.es_practica
        ? "Ensayo de práctica. Lee las instrucciones y pulsa Comenzar ensayo."
        : "Ensayo experimental. Lee las instrucciones y pulsa Comenzar ensayo.";
    case PHASES.AUDIO:
      return "Escucha el pedido inicial. No podrás avanzar hasta que termine el audio.";
    case PHASES.CHANGE:
      return "Escucha el cambio del pedido. Después llegará la señal.";
    case PHASES.PRE_SIGNAL:
      return "Prepárate: la señal está a punto de llegar.";
    case PHASES.RUNNING:
      if (trial.condicion.interfaz === "quiosco") {
        return "Elige los productos en el quiosco. Puedes omitir elementos. Pulsa VER RESUMEN al terminar.";
      }
      return "Pide en voz alta. El camarero repetirá solo lo que ha oído. El experimentador marca la confirmación con ESPACIO.";
    case PHASES.SUMMARY:
      return "Revisa el pedido. Puedes rectificar antes de confirmar.";
    case PHASES.CODING:
      return "Codifica el pedido final en el panel privado. El tiempo del pedido ya está congelado.";
    case PHASES.PARTICIPATION:
      return "Codifica la participación observada en la llamada. El tiempo del pedido ya está congelado.";
    case PHASES.FEEDBACK:
      return "Ensayo guardado. Los datos están en el almacenamiento local.";
    case PHASES.FINISHED:
      return "Sesión completada. Descarga el CSV o comienza otra sesión.";
    default:
      return "";
  }
}

function hintText(state) {
  if (!state?.trial) return "";
  const trial = state.trial;
  if (state.phase === PHASES.RUNNING) {
    if (trial.condicion.interfaz === "quiosco") {
      return `${state.selection.length}/4 elementos · ${trial.condicion.llamada ? "llamada en curso por auriculares" : "sin llamada"}`;
    }
    return trial.condicion.llamada
      ? "La compañera conversa por los auriculares mientras pides."
      : "Sin llamada. El camarero puede repetir el pedido.";
  }
  if (state.phase === PHASES.SUMMARY) return "Los huecos vacíos se registrarán como elementos omitidos, sin avisos.";
  if (state.phase === PHASES.CODING) return "Panel del experimentador: no se muestra el pedido esperado.";
  if (state.phase === PHASES.PARTICIPATION) return "Valores: sí, no, sin oportunidad. «No procede» solo para condiciones sin llamada.";
  if (trial.es_practica) return "Los ensayos de práctica se guardan con es_practica = sí y no cuentan como experimentales.";
  return `Orden ${state.williamsOrder} · rotación ${state.rotation} · ${trial.condicion.interfaz} · ${trial.condicion.llamada ? "con llamada" : "sin llamada"}.`;
}

function syncScene(state = engine?.getState()) {
  if (!scene || !state?.trial) return;
  scene.setCondition(state.trial.condicion);
  scene.setMenuVisible(config.mostrarCartaMostrador);
  scene.setSelection(state.selection, { summary: state.phase === PHASES.SUMMARY });
  scene.setPhase(state.phase, state);
  scene.setCallActive(Boolean(callSimulator?.active));
}

function handleEngineEvent(event) {
  lastState = event.state;
  syncHud(event.state);
  switch (event.type) {
    case "trial":
      stopTimerLoop();
      stopCall();
      closeWaiterPanel();
      syncScene(event.state);
      showIntro(event.state);
      break;
    case "phase":
      syncScene(event.state);
      syncHud(event.state);
      break;
    case "signal":
      onSignal(event.state);
      break;
    case "selection":
      syncScene(event.state);
      syncHud(event.state);
      break;
    case "summary":
      syncScene(event.state);
      showSummary(event.state);
      break;
    case "rectify":
      syncScene(event.state);
      closeModal();
      startTimerLoop();
      syncHud(event.state);
      break;
    case "coding":
      stopCall();
      stopTimerLoop();
      closeWaiterPanel();
      syncScene(event.state);
      showCoding(event.state, event.prefill);
      break;
    case "awaiting_participation":
      stopCall();
      stopTimerLoop();
      showParticipation(event.state);
      break;
    case "saved":
      stopCall();
      stopTimerLoop();
      closeWaiterPanel();
      syncScene(event.state);
      showFeedback(event.state, event.row);
      break;
    case "finished":
      stopCall();
      stopTimerLoop();
      showFinished(event.state);
      break;
    case "storage_error":
      stopCall();
      stopTimerLoop();
      closeWaiterPanel();
      showSaveError(event.state, event.error);
      break;
    default:
      break;
  }
}

/* ------------------------------------------------------------------ */
/* Inicio y sesión                                                     */
/* ------------------------------------------------------------------ */

function showStart() {
  closeWaiterPanel();
  stopCall();
  stopTimerLoop();
  if (scene) scene.setCondition(null);
  const saved = store.count();
  const checkMenu = config.mostrarCartaMostrador ? "checked" : "";
  const checkWaiter = config.camareroVirtual ? "checked" : "";
  setModal(`
    <div class="eyebrow">Demostración funcional · A-Frame · WebXR</div>
    <h1>Cafetería<br>UCM</h1>
    <p class="lead">Experimento de memoria de trabajo con pedidos de cafetería. Cada participante recorre cuatro condiciones: mostrador o quiosco, con o sin conversación telefónica. Primero hay dos ensayos de práctica y después dieciséis ensayos experimentales.</p>
    <div class="start-grid">
      <label>ID anónimo
        <input id="participantId" value="${escapeHtml(anonymousId())}" autocomplete="off" spellcheck="false" maxlength="24">
      </label>
      <label>Nº de participante (1-64)
        <input id="participantNumber" type="number" min="1" step="1" value="${saved ? "" : 1}" placeholder="1">
      </label>
      <label>Orden de condiciones (Williams)
        <select id="williamsOrder">
          <option value="1">1 · A B D C</option>
          <option value="2">2 · B C A D</option>
          <option value="3">3 · C D B A</option>
          <option value="4">4 · D A C B</option>
        </select>
      </label>
      <label>Rotación de materiales
        <select id="rotation">
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="4">4</option>
        </select>
      </label>
    </div>
    <div class="note tiny" id="assignmentNote">Al indicar el número de participante se rellenan orden, rotación y práctica. Puedes cambiarlos a mano.</div>
    <details style="margin-top:10px">
      <summary class="tiny muted" style="cursor:pointer">Opciones de demostración</summary>
      <div class="toggle-row">
        <span>Mostrar carta en el mostrador <span class="tiny muted">(decisión pendiente)</span></span>
        <label class="switch"><input id="cfgMenu" type="checkbox" ${checkMenu}><span></span></label>
      </div>
      <div class="toggle-row">
        <span>Camarero virtual para repetir lo oído</span>
        <label class="switch"><input id="cfgWaiter" type="checkbox" ${checkWaiter}><span></span></label>
      </div>
      <div class="toggle-row">
        <span>Modo de llamada</span>
        <select id="cfgCall" style="max-width:190px">
          <option value="auto" ${config.modoLlamada === "auto" ? "selected" : ""}>Automática (demo)</option>
          <option value="dirigida" ${config.modoLlamada === "dirigida" ? "selected" : ""}>Dirigida (teclas 1-7)</option>
        </select>
      </div>
    </details>
    ${saved ? `<div class="note">Hay ${saved} ${saved === 1 ? "ensayo" : "ensayos"} guardados en este navegador. La nueva sesión se añadirá a ellos; el CSV conserva todo.</div>` : ""}
    <div class="actions">
      <button id="btnStartSession" class="primary" type="button">Comenzar sesión</button>
      ${saved ? `<button id="btnStartCsv" class="secondary" type="button">Descargar CSV guardado</button>` : ""}
      <span class="spacer"></span>
      <span class="tiny muted">Audio e iconos provisionales · funciona sin conexión</span>
    </div>
    <div class="note">Para la demostración en clase: usa auriculares, mantén el volumen del sistema audible y prueba primero el recorrido de práctica. La carta del mostrador está desactivada por defecto porque su presencia sigue pendiente de decisión.</div>
  `, { kind: "start", focus: "#btnStartSession" });

  $("#btnStartSession").addEventListener("click", async () => {
    const participantId = $("#participantId").value.trim() || anonymousId();
    const williamsOrder = Number($("#williamsOrder").value);
    const rotation = Number($("#rotation").value);
    const assigned = currentAssignment();
    config.mostrarCartaMostrador = $("#cfgMenu").checked;
    config.camareroVirtual = $("#cfgWaiter").checked;
    config.modoLlamada = $("#cfgCall").value;
    saveConfig();
    await audio.unlock();
    startSession({
      participantId,
      williamsOrder,
      rotation,
      practiceFirst: assigned?.practiceFirst ?? null,
      practiceCall: assigned?.practiceCall ?? null,
    });
  });
  const applyAssignment = () => {
    const assigned = currentAssignment();
    if (!assigned) return;
    $("#williamsOrder").value = String(assigned.williamsOrder);
    $("#rotation").value = String(assigned.rotation);
    $("#assignmentNote").textContent = `Asignación: orden ${assigned.williamsOrder}, rotación ${assigned.rotation}. Práctica: primero ${assigned.practiceFirst}, llamada en ${assigned.practiceCall}.`;
  };
  $("#participantNumber").addEventListener("input", applyAssignment);
  applyAssignment();
  $("#btnStartCsv")?.addEventListener("click", downloadCsv);
}

function currentAssignment() {
  const raw = $("#participantNumber")?.value;
  const number = Number(raw);
  if (!raw || !Number.isInteger(number) || number < 1) return null;
  return assignmentForParticipant(number - 1);
}

function startSession({ participantId, williamsOrder, rotation = 1, practiceFirst = null, practiceCall = null }) {
  stopTimerLoop();
  stopCall();
  closeModal();
  sessionStartedAt = new Date().toISOString();
  store.saveMeta({
    participantId,
    williamsOrder,
    rotation,
    practiceFirst,
    practiceCall,
    startedAt: sessionStartedAt,
    config: { ...config },
  });
  engine = new SessionEngine({
    stimuli,
    williamsOrder,
    rotation,
    practiceFirst,
    practiceCall,
    participantId,
    onEvent: handleEngineEvent,
    onTrialComplete: (row) => store.append(row),
  });
  engine.begin();
}

function showIntro(state) {
  const trial = state.trial;
  if (!trial) return;
  const isKiosk = trial.condicion.interfaz === "quiosco";
  const isPractice = trial.es_practica;
  const call = trial.condicion.llamada;
  const practiceNote = isPractice
    ? `<div class="note"><strong>Práctica ${trial.ensayo_id}.</strong> Este ensayo no forma parte de los 16 experimentales. Los datos se guardan con <span class="mono">es_practica = sí</span>. ${isKiosk ? "Aquí puedes aprender a usar las imágenes y el resumen." : "Aquí puedes aprender el ritmo del mostrador y la repetición del camarero."}</div>`
    : "";
  const callNote = call
    ? `<div class="info-card"><strong>Llamada</strong><p>Mientras pides, una compañera conversa por los auriculares. ${trial.audio_pregunta ? "La pregunta de la llamada termina justo cuando suena la señal. Si recibes una llamada, contesta y haz el pedido como lo harías normalmente." : "La llamada empieza con la señal."} La llamada no forma parte del pedido. El experimentador codificará después si participaste: sí, no o sin oportunidad.</p></div>`
    : `<div class="info-card"><strong>Sin llamada</strong><p>No hay conversación telefónica. El intervalo previo a la señal es el mismo que en la condición con llamada.</p></div>`;
  const interfaceNote = isKiosk
    ? `<div class="info-card"><strong>Quiosco</strong><p>Después de la señal, elige cuatro elementos con imágenes sin etiquetas. Ninguna opción está premarcada. Puedes omitir cualquiera y confirmar sin avisos. El resumen aparece al final y permite rectificar antes de confirmar.</p></div>`
    : `<div class="info-card"><strong>Mostrador</strong><p>Después de la señal, pide oralmente. El camarero repite solo lo que ha oído y permite rectificar. El experimentador marca el momento de confirmación; su anotación posterior queda fuera del tiempo del pedido.</p></div>`;
  const transition = !isPractice && state.index > 0 && state.trial.ensayo_global === 1
    ? `<div class="note">Las dos prácticas han terminado. Comienzan los 16 ensayos experimentales.</div>`
    : "";
  setModal(`
    <div class="eyebrow">${isPractice ? "Práctica" : `Ensayo ${state.trial.ensayo_global} de 16`} · ${escapeHtml(trial.condicion.etiqueta)}</div>
    <h2 id="modalTitle">${isKiosk ? "Quiosco" : "Mostrador"}${call ? " · con llamada" : " · sin llamada"}</h2>
    <p class="lead">Escucharás primero el pedido inicial y después un cambio. Espera a que terminen los dos audios. Luego verás la señal y empezará el cronómetro: termina cuando confirmes el pedido.</p>
    <div class="info-grid">
      ${interfaceNote}
      ${callNote}
    </div>
    ${transition}
    ${practiceNote}
    <div class="actions">
      <button id="btnBeginTrial" class="primary" type="button">Comenzar ensayo</button>
      <span class="spacer"></span>
      <span class="tiny muted">${isPractice ? "Práctica" : `Bloque ${trial.bloque}`} · orden ${state.williamsOrder} · rotación ${state.rotation} · ${trial.ensayo_id}</span>
    </div>
  `, { kind: "intro", focus: "#btnBeginTrial" });
  $("#btnBeginTrial").addEventListener("click", beginTrialAudio);
}

/* ------------------------------------------------------------------ */
/* Audio, señal y cronómetro                                           */
/* ------------------------------------------------------------------ */

function beginTrialAudio() {
  if (!engine || engine.phase !== PHASES.INTRO) return;
  audioToken += 1;
  engine.startTrial();
  scene.setPhase(PHASES.AUDIO, engine.getState());
  playInitialAudio(audioToken);
}

async function playInitialAudio(token) {
  const state = engine.getState();
  showAudioStage("inicial");
  try {
    await audio.play(state.trial.audio_inicial, { volume: config.volumenPedido });
  } catch (error) {
    if (error?.name === "AbortError") return;
    if (token !== audioToken) return;
    showAudioError("inicial", error);
    return;
  }
  if (token !== audioToken) return;
  engine.initialEnded();
  scene.setPhase(PHASES.CHANGE, engine.getState());
  await sleep(Number(stimuli.diseno.retencion_inicial_ms) || 2000);
  if (token !== audioToken) return;
  playChangeAudio(token);
}

async function playChangeAudio(token) {
  const state = engine.getState();
  showAudioStage("cambio");
  try {
    await audio.play(state.trial.audio_cambio, { volume: config.volumenPedido });
  } catch (error) {
    if (error?.name === "AbortError") return;
    if (token !== audioToken) return;
    showAudioError("cambio", error);
    return;
  }
  if (token !== audioToken) return;
  engine.changeEnded();
  scene.setPhase(PHASES.PRE_SIGNAL, engine.getState());
  startPreSignal(token);
}

function showAudioStage(which) {
  const initial = which === "inicial";
  setModal(`
    <div class="audio-stage">
      <div class="wave" aria-hidden="true">
        <span></span><span></span><span></span><span></span><span></span><span></span><span></span>
      </div>
      <div class="eyebrow">${initial ? "Pedido inicial" : "Cambio del pedido"}</div>
      <h2 id="modalTitle">${initial ? "Escucha el pedido" : "Escucha el cambio"}</h2>
      <p class="lead" style="margin-left:auto;margin-right:auto;max-width:560px">${initial ? "Después de este audio escucharás un cambio. Los dos audios deben terminar antes de la señal." : "Atiende al cambio: el pedido final es el que tendrás que registrar."}</p>
      <p class="tiny muted" style="margin-top:18px">Sin botón de avance: el ensayo continúa automáticamente cuando termina el audio.</p>
    </div>
  `, { kind: "audio" });
}

function showAudioError(step, error) {
  setModal(`
    <div class="eyebrow">Problema de audio</div>
    <h2 id="modalTitle">No se pudo reproducir</h2>
    <p class="lead">Comprueba que el archivo <span class="mono">${escapeHtml(step === "inicial" ? engine.getState().trial.audio_inicial : engine.getState().trial.audio_cambio)}</span> existe y que el navegador tiene permiso de audio.</p>
    <p class="tiny error">${escapeHtml(error?.message || "Error desconocido")}</p>
    <div class="actions">
      <button id="btnRetryAudio" class="primary" type="button">Reintentar</button>
      <span class="spacer"></span>
      <span class="tiny muted">No se puede saltar el audio: el ensayo espera a que termine.</span>
    </div>
  `, { kind: "audio-error", focus: "#btnRetryAudio" });
  $("#btnRetryAudio").addEventListener("click", () => {
    if (!engine) return;
    if (engine.phase === PHASES.AUDIO) playInitialAudio(audioToken);
    else if (engine.phase === PHASES.CHANGE) playChangeAudio(audioToken);
    else if (engine.phase === PHASES.PRE_SIGNAL) startPreSignal(audioToken);
    else playInitialAudio(audioToken);
  });
}

/**
 * Comprueba antes de la cuenta atrás que la pregunta cabe en el intervalo.
 * Si no cabe o no se puede leer, el ensayo se detiene: no se continúa sin llamada.
 */
async function prepareCallQuestion(token, ms, src) {
  try {
    const duration = await audio.duration(src);
    return callStartOffsetMs(ms, duration * 1000);
  } catch (error) {
    if (token === audioToken) showCallQuestionError(error);
    return null;
  }
}

async function playCallQuestion(token, offset, src) {
  await sleep(offset);
  if (token !== audioToken || engine?.phase !== PHASES.PRE_SIGNAL) return;
  try {
    await audio.playOverlay(src, { volume: config.volumenLlamada });
  } catch (error) {
    if (error?.name === "AbortError" || token !== audioToken) return;
    audioToken += 1; // cancela la cuenta atrás: el ensayo no sigue sin la pregunta
    showCallQuestionError(error);
  }
}

function showCallQuestionError(error) {
  setModal(`
    <div class="eyebrow">Problema con la llamada</div>
    <h2 id="modalTitle">La pregunta de la llamada no se puede presentar</h2>
    <p class="lead">El ensayo se ha detenido para no continuar sin la interferencia prevista. Revisa el archivo de la pregunta y su duración frente al intervalo común.</p>
    <p class="tiny error">${escapeHtml(error?.message || "Error desconocido")}</p>
    <div class="actions">
      <button id="btnRetryCall" class="primary" type="button">Reintentar</button>
    </div>
  `, { kind: "audio-error", focus: "#btnRetryCall" });
  $("#btnRetryCall").addEventListener("click", () => {
    if (engine?.phase === PHASES.PRE_SIGNAL) startPreSignal(audioToken);
  });
}

async function startPreSignal(token) {
  const ms = Number(stimuli.diseno.intervalo_comun_ms) || 2000;
  const questionSrc = engine.getState().trial.audio_pregunta;
  let offset = null;
  if (engine.current.condicion.llamada && questionSrc) {
    offset = await prepareCallQuestion(token, ms, questionSrc);
    if (offset === null || token !== audioToken || engine?.phase !== PHASES.PRE_SIGNAL) return;
  }
  const started = performance.now();
  if (offset !== null) playCallQuestion(token, offset, questionSrc);
  setModal(`
    <div class="signal-stage">
      <div class="signal-ring"><span id="countdown">${Math.ceil(ms / 1000)}</span></div>
      <div class="eyebrow" style="margin-top:24px">Señal</div>
      <h2 id="modalTitle">Prepárate</h2>
      <p class="lead">El cronómetro empezará con la señal. En todas las condiciones el intervalo previo es el mismo: ${(ms / 1000).toFixed(1)} s.</p>
    </div>
  `, { kind: "pre-signal" });
  const tick = () => {
    if (token !== audioToken || !engine || engine.phase !== PHASES.PRE_SIGNAL) return;
    const remaining = ms - (performance.now() - started);
    if (remaining <= 0) {
      closeModal();
      engine.signal();
      return;
    }
    const el = $("#countdown");
    if (el) el.textContent = String(Math.max(1, Math.ceil(remaining / 1000)));
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function onSignal(state) {
  scene.setPhase(PHASES.RUNNING, state);
  syncHud(state);
  startTimerLoop();
  if (state.trial.condicion.llamada && !state.trial.audio_pregunta) startCall();
  if (state.trial.condicion.interfaz === "mostrador") {
    if (config.camareroVirtual) showWaiterPanel();
    else toast("Pide en voz alta. Pulsa ESPACIO al confirmar.", 3500);
  }
  audio.beep(880, 170);
}

function startTimerLoop() {
  stopTimerLoop();
  const tick = () => {
    if (!engine) return;
    const state = engine.getState();
    updateTimers(state);
    if (state.phase === PHASES.RUNNING || state.phase === PHASES.SUMMARY) {
      timerRaf = requestAnimationFrame(tick);
    }
  };
  tick();
}

function stopTimerLoop() {
  if (timerRaf) cancelAnimationFrame(timerRaf);
  timerRaf = null;
}

/* ------------------------------------------------------------------ */
/* Llamada telefónica                                                  */
/* ------------------------------------------------------------------ */

function startCall() {
  stopCall();
  callSimulator = new CallSimulator(stimuli.llamada.audio, {
    mode: config.modoLlamada,
    volume: config.volumenLlamada,
    onLine: () => {},
  });
  scene.setCallActive(true);
  $("#callBadge").classList.remove("hidden");
  callSimulator.start();
}

function stopCall() {
  if (callSimulator) callSimulator.stop();
  callSimulator = null;
  scene?.setCallActive(false);
  $("#callBadge")?.classList.add("hidden");
}

/* ------------------------------------------------------------------ */
/* Quiosco                                                             */
/* ------------------------------------------------------------------ */

function onItem(itemId) {
  if (!engine || engine.phase !== PHASES.RUNNING) return;
  const result = engine.toggleItem(itemId);
  if (!result.ok && result.reason === "max") {
    toast("Máximo 4 elementos. Quita uno para cambiarlo.", 2400);
  }
  syncScene(engine.getState());
  syncHud(engine.getState());
}

function onSlot(itemId) {
  if (!engine) return;
  const result = engine.removeItem(itemId);
  if (result.ok) {
    syncScene(engine.getState());
    syncHud(engine.getState());
  }
}

function onSummary() {
  if (!engine) return;
  if (engine.phase === PHASES.RUNNING) engine.openSummary();
}

function onRectify() {
  if (!engine) return;
  if (engine.phase === PHASES.SUMMARY) engine.rectify();
}

function onConfirm() {
  if (!engine) return;
  if (engine.phase === PHASES.SUMMARY) engine.confirmKiosk();
}

function showSummary(state) {
  const cards = Array.from({ length: 4 }, (_, i) => {
    const id = state.selection[i];
    const item = id ? itemIndex(stimuli).get(id) : null;
    return `<div class="summary-card">${item ? `<img src="${escapeHtml(item.icono)}" alt="">` : `<span class="empty">—</span>`}</div>`;
  }).join("");
  setModal(`
    <div class="eyebrow">Resumen · ${escapeHtml(state.trial.condicion.etiqueta)}</div>
    <h2 id="modalTitle">Revisa tu pedido</h2>
    <p class="lead">Este es el pedido que se registrará. Puedes rectificar antes de confirmar. Si has omitido algún elemento, se guardará como omitido, sin avisos.</p>
    <div class="summary-grid">${cards}</div>
    <div class="actions">
      <button id="btnRectify" class="secondary" type="button">Rectificar</button>
      <button id="btnConfirmKiosk" class="primary" type="button">Confirmar pedido</button>
      <span class="spacer"></span>
      <span class="tiny muted">El cronómetro sigue activo hasta confirmar.</span>
    </div>
  `, { kind: "summary", focus: "#btnConfirmKiosk" });
  $("#btnRectify").addEventListener("click", onRectify);
  $("#btnConfirmKiosk").addEventListener("click", onConfirm);
}

function showParticipation(state) {
  setModal(`
    <div class="eyebrow">Registro del experimentador · ${escapeHtml(state.trial.condicion.etiqueta)}</div>
    <h2 id="modalTitle">Participación en la llamada</h2>
    <p class="lead">El tiempo del pedido ya está congelado (${fmtTime(state.pendingTimeMs)}). Indica lo que has observado durante la llamada. No se muestra al participante.</p>
    <div class="radio-row" id="participationRow">
      <label class="radio-pill"><input type="radio" name="participacion" value="sí"> sí</label>
      <label class="radio-pill"><input type="radio" name="participacion" value="no"> no</label>
      <label class="radio-pill"><input type="radio" name="participacion" value="sin oportunidad"> sin oportunidad</label>
    </div>
    <div class="actions">
      <button id="btnSaveParticipation" class="primary" type="button" disabled>Guardar ensayo</button>
      <span class="spacer"></span>
      <span class="tiny muted">«No procede» se reserva para las condiciones sin llamada.</span>
    </div>
  `, { kind: "participation", focus: "#btnSaveParticipation" });
  const save = $("#btnSaveParticipation");
  $$("input[name='participacion']").forEach((input) => {
    input.addEventListener("change", () => { save.disabled = false; });
  });
  save.addEventListener("click", () => {
    const value = $("input[name='participacion']:checked")?.value;
    if (!value) return;
    engine.setParticipation(value);
  });
}

/* ------------------------------------------------------------------ */
/* Mostrador                                                           */
/* ------------------------------------------------------------------ */

function populateWaiterSelects() {
  for (const cat of CATEGORIES) {
    const select = $(`#waiter-${cat}`);
    if (!select) continue;
    const items = stimuli.items.filter((item) => item.categoria === cat);
    select.innerHTML = `<option value="">—</option>${items.map((item) => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.nombre)}</option>`).join("")}`;
  }
}

function showWaiterPanel() {
  $("#waiterPanel").classList.remove("hidden");
  updateTimers(engine.getState());
}

function closeWaiterPanel() {
  $("#waiterPanel").classList.add("hidden");
  $("#waiterSpeech").textContent = "";
}

function readWaiterSelection() {
  return CATEGORIES.map((cat) => $(`#waiter-${cat}`).value).filter(Boolean);
}

function speakWaiterOrder() {
  const selection = readWaiterSelection();
  const names = selection.map((id) => itemIndex(stimuli).get(id)?.nombre).filter(Boolean);
  const text = names.length
    ? `Ha pedido: ${names.join(", ")}.`
    : "No he oído el pedido.";
  $("#waiterSpeech").textContent = `El camarero repite: ${text}`;
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "es-ES";
  utterance.rate = 0.95;
  const voices = window.speechSynthesis.getVoices();
  const spanish = voices.find((voice) => voice.lang?.startsWith("es"));
  if (spanish) utterance.voice = spanish;
  window.speechSynthesis.speak(utterance);
}

function confirmCounter() {
  if (!engine || engine.phase !== PHASES.RUNNING) return;
  if (engine.current?.condicion.interfaz !== "mostrador") return;
  stopCall();
  const waiter = readWaiterSelection();
  const result = engine.markCounterConfirm(waiter);
  if (!result.ok) return;
  closeWaiterPanel();
  window.speechSynthesis?.cancel?.();
}

function showCoding(state, prefill) {
  codingSelection = {};
  for (const cat of CATEGORIES) codingSelection[cat] = null;
  const index = itemIndex(stimuli);
  for (const id of normalizeSelection(prefill)) {
    const item = index.get(id);
    if (item) codingSelection[item.categoria] = id;
  }
  const blocks = CATEGORIES.map((cat) => {
    const items = stimuli.items.filter((item) => item.categoria === cat);
    const buttons = items.map((item) => `
      <button type="button" class="coding-item ${codingSelection[cat] === item.id ? "selected" : ""}" data-cat="${cat}" data-id="${escapeHtml(item.id)}">
        <img src="${escapeHtml(item.icono)}" alt="">
        <span>${escapeHtml(item.nombre)}</span>
      </button>
    `).join("");
    return `
      <div class="coding-block">
        <h3>${CATEGORY_LABELS[cat]}</h3>
        <div class="coding-items">
          ${buttons}
          <button type="button" class="coding-item none ${codingSelection[cat] === null ? "selected" : ""}" data-cat="${cat}" data-id="">Sin pedido</button>
        </div>
      </div>
    `;
  }).join("");
  const participation = state.trial.condicion.llamada
    ? `<div class="coding-block" style="grid-column: 1 / -1">
        <h3>Participación en la llamada</h3>
        <div class="radio-row">
          <label class="radio-pill"><input type="radio" name="codingPart" value="sí"> sí</label>
          <label class="radio-pill"><input type="radio" name="codingPart" value="no"> no</label>
          <label class="radio-pill"><input type="radio" name="codingPart" value="sin oportunidad"> sin oportunidad</label>
        </div>
        <p class="tiny muted" style="margin:8px 0 0">Selecciona un valor para poder guardar.</p>
      </div>`
    : "";
  setModal(`
    <div class="eyebrow">Panel privado del experimentador · ${escapeHtml(state.trial.condicion.etiqueta)}</div>
    <h2 id="modalTitle">Codifica el pedido final</h2>
    <p class="lead">Marca lo que finalmente pidió el participante. El pedido esperado no se muestra aquí. El tiempo del pedido está congelado en <strong>${fmtTime(state.pendingTimeMs)}</strong>; lo que tardes en codificar no se suma.</p>
    <div class="coding-grid">${blocks}</div>
    ${participation}
    <div class="actions">
      <button id="btnSaveCoding" class="primary" type="button" ${state.trial.condicion.llamada ? "disabled" : ""}>Guardar ensayo</button>
      <span class="spacer"></span>
      <span class="tiny muted">Los elementos sin marcar cuentan como omitidos.</span>
    </div>
  `, { kind: "coding", focus: "#btnSaveCoding" });

  $$(".coding-item").forEach((button) => {
    button.addEventListener("click", () => {
      const cat = button.dataset.cat;
      const id = button.dataset.id || null;
      codingSelection[cat] = codingSelection[cat] === id ? null : id;
      $$(`.coding-item[data-cat="${cat}"]`).forEach((el) => {
        el.classList.toggle("selected", (el.dataset.id || null) === codingSelection[cat]);
      });
    });
  });
  const save = $("#btnSaveCoding");
  if (state.trial.condicion.llamada) {
    $$("input[name='codingPart']").forEach((input) => {
      input.addEventListener("change", () => { save.disabled = false; });
    });
  }
  save.addEventListener("click", () => {
    let participation = "no procede";
    if (state.trial.condicion.llamada) {
      participation = $("input[name='codingPart']:checked")?.value;
      if (!participation) {
        toast("Indica la participación en la llamada antes de guardar.");
        return;
      }
    }
    engine.submitCoding({
      selection: CATEGORIES.map((cat) => codingSelection[cat]).filter(Boolean),
      participation,
    });
  });
}

/* ------------------------------------------------------------------ */
/* Feedback y cierre                                                   */
/* ------------------------------------------------------------------ */

function showFeedback(state, row) {
  const practice = row.es_practica === "sí";
  const expected = practice ? `
    <div class="info-grid">
      <div class="info-card"><strong>Pedido esperado</strong><p>${escapeHtml(row.pedido_esperado || "(ninguno)")}</p></div>
      <div class="info-card"><strong>Pedido realizado</strong><p>${escapeHtml(row.pedido_realizado || "(ninguno)")}</p></div>
      <div class="info-card"><strong>Errores por elemento</strong><p>Comida ${row.error_comida} · Guarnición ${row.error_guarnicion} · Bebida ${row.error_bebida} · Postre ${row.error_postre}</p></div>
      <div class="info-card"><strong>Total</strong><p>${row.errores_totales} de 4 · tiempo ${fmtTime(row.tiempo_ms)}</p></div>
    </div>
  ` : `
    <div class="info-grid">
      <div class="info-card"><strong>Registrado</strong><p>${escapeHtml(row.pedido_realizado || "(ninguno)")}</p></div>
      <div class="info-card"><strong>Datos</strong><p>${escapeHtml(row.condicion_etiqueta)} · bloque ${escapeHtml(row.bloque)} · ${fmtTime(row.tiempo_ms)}</p></div>
    </div>
  `;
  const nextLabel = state.trial?.es_ultimo ? "Ver cierre de sesión" : "Siguiente ensayo";
  setModal(`
    <div class="eyebrow">${practice ? "Práctica guardada" : "Ensayo guardado"} · ${escapeHtml(row.ensayo_id)}</div>
    <h2 id="modalTitle">${practice ? "Práctica completada" : "Ensayo registrado"}</h2>
    <p class="lead">${practice ? "La práctica se guarda con es_practica = sí. Revisa el resultado y continúa cuando quieras." : "Los ensayos experimentales no muestran retroalimentación de errores para no influir en el aprendizaje. El experimentador puede revisar los datos en el panel «Datos»."}</p>
    ${expected}
    <div class="actions">
      <button id="btnNextTrial" class="primary" type="button">${nextLabel}</button>
      <span class="spacer"></span>
      <span class="tiny muted">${state.rows.length} ensayo(s) en esta sesión · ${store.count()} en total</span>
    </div>
  `, { kind: "feedback", focus: "#btnNextTrial" });
  $("#btnNextTrial").addEventListener("click", () => {
    engine.next();
  });
}

function showSaveError(state, message) {
  setModal(`
    <div class="eyebrow">Error de guardado · ${escapeHtml(state.lastRow?.ensayo_id || "")}</div>
    <h2 id="modalTitle">El ensayo NO se ha guardado</h2>
    <p class="lead">El navegador no ha podido guardar este ensayo en el almacenamiento local. No continúes hasta resolverlo: los datos de esta sesión siguen en memoria y puedes descargarlos.</p>
    <p class="tiny error">${escapeHtml(message || "Error desconocido")}</p>
    <div class="actions">
      <button id="btnRetrySave" class="primary" type="button">Reintentar guardado</button>
      <button id="btnSessionCsv" class="secondary" type="button">Descargar filas de esta sesión</button>
    </div>
  `, { kind: "save-error", focus: "#btnRetrySave" });
  $("#btnRetrySave").addEventListener("click", () => {
    if (engine?.phase === PHASES.SAVE_ERROR) engine.retrySave();
  });
  $("#btnSessionCsv").addEventListener("click", () => {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    downloadText(`cafeteria_sesion_${state.participantId}_${stamp}.csv`, toCsv(engine.rows));
  });
}

function showFinished(state) {
  const rows = engine?.rows || [];
  const summary = summarizeRows(rows);
  const conditions = stimuli.diseno.condiciones.map((condition) => {
    const bucket = summary.porCondicion[condition.id] || { n: 0, errores: 0, tiempoMs: 0 };
    return `<tr><td>${escapeHtml(condition.etiqueta)}</td><td class="num">${bucket.n}</td><td class="num">${bucket.errores}</td><td class="num">${bucket.tiempoMs ? fmtTime(bucket.tiempoMs / Math.max(1, bucket.n)) : "—"}</td></tr>`;
  }).join("");
  setModal(`
    <div class="eyebrow">Cierre de sesión · ID ${escapeHtml(state.participantId)}</div>
    <h2 id="modalTitle">Sesión completada</h2>
    <p class="lead">Se han registrado ${summary.total} ensayos: ${summary.practica} de práctica y ${summary.experimental} experimentales. El CSV conserva todos los bloques y todas las sesiones guardadas en este navegador.</p>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Condición</th><th class="num">Ensayos</th><th class="num">Errores</th><th class="num">Tiempo medio</th></tr></thead>
        <tbody>${conditions}</tbody>
      </table>
    </div>
    <div class="actions">
      <button id="btnFinishCsv" class="primary" type="button">Descargar CSV</button>
      <button id="btnFinishData" class="secondary" type="button">Ver datos</button>
      <button id="btnNewSession" class="secondary" type="button">Nueva sesión</button>
    </div>
    <div class="note">Antes de cerrar, comprueba que el CSV contiene una fila por ensayo, que las prácticas aparecen con <span class="mono">es_practica = sí</span> y que están los bloques A, B, C y D.</div>
  `, { kind: "finished", focus: "#btnFinishCsv" });
  $("#btnFinishCsv").addEventListener("click", downloadCsv);
  $("#btnFinishData").addEventListener("click", showDataPanel);
  $("#btnNewSession").addEventListener("click", () => {
    engine = null;
    showStart();
  });
}

function showDataPanel() {
  const rows = store.loadRows();
  const summary = summarizeRows(rows);
  const recent = rows.slice(-12).reverse();
  const table = recent.length
    ? `<div class="table-wrap"><table>
        <thead><tr><th>ID</th><th>Ensayo</th><th>Condición</th><th class="num">Errores</th><th class="num">Tiempo</th><th>Práctica</th></tr></thead>
        <tbody>${recent.map((row) => `<tr>
          <td>${escapeHtml(row.id_anonimo)}</td>
          <td>${escapeHtml(row.ensayo_id)}</td>
          <td>${escapeHtml(row.condicion_etiqueta)}</td>
          <td class="num">${escapeHtml(row.errores_totales)}</td>
          <td class="num">${fmtTime(Number(row.tiempo_ms))}</td>
          <td>${escapeHtml(row.es_practica)}</td>
        </tr>`).join("")}</tbody>
      </table></div>`
    : `<p class="lead">Todavía no hay ensayos guardados.</p>`;
  setModal(`
    <div class="eyebrow">Datos locales</div>
    <h2 id="modalTitle">Ensayos guardados</h2>
    <p class="lead">${summary.total} filas en total · ${summary.practica} de práctica · ${summary.experimental} experimentales. El CSV incluye todas las filas, no solo las de la sesión actual.</p>
    ${table}
    <div class="actions">
      <button id="btnDataCsv" class="primary" type="button">Descargar CSV</button>
      <button id="btnDataClose" class="secondary" type="button">Cerrar</button>
      <span class="spacer"></span>
      <button id="btnDataClear" class="danger" type="button">Borrar todos los datos</button>
    </div>
    <div class="note">Los datos se guardan en <span class="mono">localStorage</span> después de cada ensayo. No se envía nada a ningún servidor. Descarga el CSV antes de borrar o de cambiar de navegador.</div>
  `, { kind: "data", focus: "#btnDataClose" });
  $("#btnDataCsv").addEventListener("click", downloadCsv);
  $("#btnDataClose").addEventListener("click", () => {
    closeModal();
    if (engine) {
      const state = engine.getState();
      if (state.phase === PHASES.INTRO) showIntro(state);
      else if (state.phase === PHASES.FEEDBACK) showFeedback(state, state.lastRow);
      else if (state.phase === PHASES.FINISHED) showFinished(state);
    } else {
      showStart();
    }
  });
  $("#btnDataClear").addEventListener("click", () => {
    if (!window.confirm("¿Borrar todos los ensayos guardados? Descarga antes el CSV. Esta acción no se puede deshacer.")) return;
    store.clear();
    store.clearMeta();
    syncHud();
    toast("Datos borrados.");
    showDataPanel();
  });
}

function showSettings() {
  setModal(`
    <div class="eyebrow">Configuración</div>
    <h2 id="modalTitle">Ajustes de la demo</h2>
    <p class="lead">Estos ajustes no modifican los datos ya guardados. La carta del mostrador sigue pendiente de decisión.</p>
    <div class="toggle-row">
      <span>Mostrar carta en el mostrador</span>
      <label class="switch"><input id="setMenu" type="checkbox" ${config.mostrarCartaMostrador ? "checked" : ""}><span></span></label>
    </div>
    <div class="toggle-row">
      <span>Camarero virtual para repetir lo oído</span>
      <label class="switch"><input id="setWaiter" type="checkbox" ${config.camareroVirtual ? "checked" : ""}><span></span></label>
    </div>
    <div class="toggle-row">
      <span>Modo de llamada</span>
      <select id="setCall" style="max-width:210px">
        <option value="auto" ${config.modoLlamada === "auto" ? "selected" : ""}>Automática (demo)</option>
        <option value="dirigida" ${config.modoLlamada === "dirigida" ? "selected" : ""}>Dirigida (teclas 1-7)</option>
      </select>
    </div>
    <div class="actions">
      <button id="btnSaveSettings" class="primary" type="button">Guardar ajustes</button>
      <button id="btnCloseSettings" class="secondary" type="button">Cancelar</button>
    </div>
    <div class="note">En el modo dirigido, una confederada pulsa las teclas 1-7 durante la condición con llamada para lanzar cada frase por los auriculares. En el modo automático, la demo reproduce una conversación provisional en bucle.</div>
  `, { kind: "settings", focus: "#btnSaveSettings" });
  $("#btnSaveSettings").addEventListener("click", () => {
    config.mostrarCartaMostrador = $("#setMenu").checked;
    config.camareroVirtual = $("#setWaiter").checked;
    config.modoLlamada = $("#setCall").value;
    saveConfig();
    scene.setMenuVisible(config.mostrarCartaMostrador);
    closeModal();
    toast("Ajustes guardados.");
  });
  $("#btnCloseSettings").addEventListener("click", closeModal);
}

function downloadCsv() {
  const rows = store.loadRows();
  if (!rows.length) {
    toast("No hay ensayos guardados todavía.");
    return;
  }
  const csv = toCsv(rows);
  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  downloadText(`cafeteria_wm_${stamp}.csv`, csv);
  toast(`CSV descargado con ${rows.length} filas.`);
}

/* ------------------------------------------------------------------ */
/* Eventos de interfaz                                                 */
/* ------------------------------------------------------------------ */

function bindUi() {
  $("#btnData").addEventListener("click", () => {
    if (isModalOpen() && modalKind !== "data") return;
    showDataPanel();
  });
  $("#btnCsv").addEventListener("click", downloadCsv);
  $("#btnSettings").addEventListener("click", () => {
    if (isModalOpen() && modalKind !== "settings") return;
    showSettings();
  });
  $("#btnWaiterSpeak").addEventListener("click", speakWaiterOrder);
  $("#btnWaiterConfirm").addEventListener("click", confirmCounter);

  document.addEventListener("keydown", (event) => {
    const target = event.target;
    const typing = target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement;
    if (typing) return;
    if (event.code === "Space" && engine?.phase === PHASES.RUNNING && engine.current?.condicion.interfaz === "mostrador") {
      event.preventDefault();
      confirmCounter();
      return;
    }
    if (engine?.phase === PHASES.RUNNING && engine.current?.condicion.llamada && config.modoLlamada === "dirigida") {
      const match = /^Digit([1-7])$/.exec(event.code);
      if (match) {
        event.preventDefault();
        callSimulator?.playLine(Number(match[1]) - 1);
      }
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (modalKind === "data" || modalKind === "settings") closeModal();
  });
}

/* ------------------------------------------------------------------ */
/* API de prueba / depuración                                          */
/* ------------------------------------------------------------------ */

function exposeDebugApi() {
  window.__cafe = {
    get stimuli() { return stimuli; },
    get engine() { return engine; },
    get scene() { return scene; },
    get store() { return store; },
    get config() { return { ...config }; },
    get state() { return engine?.getState() || null; },
    get rows() { return store.loadRows(); },
    start({ participantId = "P-DEBUG", williamsOrder = 1, rotation = 1, practiceFirst = null, practiceCall = null } = {}) {
      if (engine) throw new Error("Ya hay una sesión activa.");
      startSession({ participantId, williamsOrder, rotation, practiceFirst, practiceCall });
      return engine.getState();
    },
    jump(ensayoId, condicionId = null) {
      if (!engine) throw new Error("No hay sesión.");
      return engine.jumpTo(ensayoId, condicionId);
    },
    beginTrial() {
      beginTrialAudio();
    },
    skipAudioToSignal() {
      if (!engine) return;
      audioToken += 1;
      audio.stop();
      closeModal();
      if (engine.phase === PHASES.AUDIO) engine.initialEnded();
      if (engine.phase === PHASES.CHANGE) engine.changeEnded();
      if (engine.phase === PHASES.PRE_SIGNAL) engine.signal();
      return engine.getState();
    },
    select(itemId) { onItem(itemId); },
    summary() { onSummary(); },
    rectify() { onRectify(); },
    confirm() { onConfirm(); },
    markCounter() { confirmCounter(); },
    submitCoding(selection, participation = "no procede") {
      return engine.submitCoding({ selection: normalizeSelection(selection), participation });
    },
    participate(value) {
      return engine.setParticipation(value);
    },
    next() { engine.next(); },
    downloadCsv,
    clear() { store.clear(); syncHud(); },
    projectItem(id) { return scene?.projectItem(id); },
    raycastClick(id) {
      const point = scene?.projectItem(id);
      if (!point) return false;
      const canvas = document.querySelector("a-scene canvas");
      const opts = { clientX: point.x, clientY: point.y, bubbles: true, cancelable: true, view: window, button: 0 };
      canvas.dispatchEvent(new MouseEvent("mousemove", opts));
      canvas.dispatchEvent(new MouseEvent("mousedown", opts));
      canvas.dispatchEvent(new MouseEvent("mouseup", opts));
      return point;
    },
  };
}

/* ------------------------------------------------------------------ */
/* Arranque                                                            */
/* ------------------------------------------------------------------ */

async function boot() {
  try {
    stimuli = await loadStimuli();
    const errors = validateStimuli(stimuli);
    if (errors.length) {
      throw new Error(`estimulos.json no es válido:\n${errors.join("\n")}`);
    }
    const balance = williamsBalance(stimuli);
    if (!balance.ok) {
      throw new Error(`Secuencias de condiciones inválidas:\n${balance.issues.join("\n")}`);
    }
    store = new RowStore();
    audio = new AudioPlayer();
    scene = new CafeScene(stimuli, {
      onItem,
      onSlot,
      onSummary,
      onRectify,
      onConfirm,
    });
    await scene.init();
    scene.setMenuVisible(config.mostrarCartaMostrador);
    populateWaiterSelects();
    bindUi();
    exposeDebugApi();
    showStart();
  } catch (error) {
    console.error(error);
    setModal(`
      <div class="eyebrow">Error de arranque</div>
      <h2 id="modalTitle">La demo no pudo iniciarse</h2>
      <p class="lead">${escapeHtml(error.message)}</p>
      <div class="note">Comprueba que estás abriendo la carpeta con el servidor local (<span class="mono">./abrir.command</span> o <span class="mono">python3 -m http.server 8080</span>) y que los archivos <span class="mono">estimulos.json</span>, <span class="mono">assets/aframe.min.js</span> y <span class="mono">assets/audio/</span> existen.</div>
    `, { kind: "fatal" });
  }
}

boot();

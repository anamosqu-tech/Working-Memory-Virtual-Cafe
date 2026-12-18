import {
  CATEGORIES,
  buildSchedule,
  expectedIds,
  formatCorrecto,
  formatPedido,
  formatPedidoIds,
  normalizeSelection,
  scoreSelection,
} from "./design.js";

export const PHASES = {
  IDLE: "idle",
  INTRO: "intro",
  AUDIO: "audio",
  CHANGE: "change",
  PRE_SIGNAL: "pre_signal",
  RUNNING: "running",
  SUMMARY: "summary",
  CODING: "coding",
  PARTICIPATION: "participation",
  SAVE_ERROR: "save_error",
  FEEDBACK: "feedback",
  FINISHED: "finished",
};

/**
 * Máquina de estados de una sesión. No toca el DOM ni reproduce audio:
 * la interfaz llama a los métodos cuando termina cadaaudio/intervalo.
 */
export class SessionEngine {
  constructor({ stimuli, williamsOrder, rotation = 1, practiceFirst = null, practiceCall = null, participantId, now = () => performance.now(), onEvent = () => {}, onTrialComplete = () => {} }) {
    this.stimuli = stimuli;
    this.williamsOrder = Number(williamsOrder);
    this.rotation = Number(rotation);
    this.participantId = participantId;
    this.now = now;
    this.onEvent = onEvent;
    this.onTrialComplete = onTrialComplete;
    this.schedule = buildSchedule(stimuli, this.williamsOrder, {
      rotation: this.rotation,
      includePractice: true,
      practiceFirst,
      practiceCall,
    });
    this.index = -1;
    this.phase = PHASES.IDLE;
    this.current = null;
    this.selection = [];
    this.rectifications = 0;
    this.timerStart = null;
    this.pendingTimeMs = null;
    this.pendingSelection = null;
    this.pendingWaiterSelection = [];
    this.lastRow = null;
    this.rows = [];
    this.callPlayed = false;
    this.saveError = null;
  }

  emit(type, detail = {}) {
    this.onEvent({ type, ...detail, state: this.getState() });
  }

  begin() {
    this.index = 0;
    this.prepareTrial();
    return this.getState();
  }

  prepareTrial() {
    if (this.index < 0 || this.index >= this.schedule.length) {
      this.phase = PHASES.FINISHED;
      this.emit("finished");
      return;
    }
    this.current = this.schedule[this.index];
    this.selection = [];
    this.rectifications = 0;
    this.timerStart = null;
    this.pendingTimeMs = null;
    this.pendingSelection = null;
    this.pendingWaiterSelection = [];
    this.lastRow = null;
    this.callPlayed = false;
    this.phase = PHASES.INTRO;
    this.emit("trial", { trial: this.current });
  }

  require(phase, action) {
    if (this.phase !== phase) {
      throw new Error(`Acción ${action} no permitida en fase ${this.phase}.`);
    }
  }

  startTrial() {
    this.require(PHASES.INTRO, "startTrial");
    this.phase = PHASES.AUDIO;
    this.emit("phase");
  }

  initialEnded() {
    this.require(PHASES.AUDIO, "initialEnded");
    this.phase = PHASES.CHANGE;
    this.emit("phase");
  }

  changeEnded() {
    this.require(PHASES.CHANGE, "changeEnded");
    this.phase = PHASES.PRE_SIGNAL;
    this.emit("phase");
  }

  signal() {
    this.require(PHASES.PRE_SIGNAL, "signal");
    this.timerStart = this.now();
    this.phase = PHASES.RUNNING;
    this.emit("signal");
  }

  toggleItem(itemId) {
    if (this.phase !== PHASES.RUNNING || this.current?.condicion.interfaz !== "quiosco") {
      return { ok: false, reason: "phase" };
    }
    const at = this.selection.indexOf(itemId);
    if (at >= 0) {
      this.selection.splice(at, 1);
      this.rectifications += 1;
      this.emit("selection");
      return { ok: true, action: "removed" };
    }
    if (this.selection.length >= 4) {
      return { ok: false, reason: "max" };
    }
    this.selection.push(itemId);
    this.emit("selection");
    return { ok: true, action: "added" };
  }

  removeItem(itemId) {
    if (this.phase !== PHASES.RUNNING && this.phase !== PHASES.SUMMARY) return { ok: false, reason: "phase" };
    const at = this.selection.indexOf(itemId);
    if (at < 0) return { ok: false, reason: "not_found" };
    this.selection.splice(at, 1);
    this.rectifications += 1;
    this.emit("selection");
    return { ok: true };
  }

  openSummary() {
    if (this.current?.condicion.interfaz === "quiosco") {
      this.require(PHASES.RUNNING, "openSummary");
      this.phase = PHASES.SUMMARY;
      this.emit("summary");
    }
  }

  rectify() {
    this.require(PHASES.SUMMARY, "rectify");
    this.rectifications += 1;
    this.phase = PHASES.RUNNING;
    this.emit("rectify");
  }

  confirmKiosk() {
    this.require(PHASES.SUMMARY, "confirmKiosk");
    this.pendingTimeMs = Math.max(0, Math.round(this.now() - this.timerStart));
    this.pendingSelection = [...this.selection];
    if (this.current.condicion.llamada) {
      this.phase = PHASES.PARTICIPATION;
      this.emit("awaiting_participation");
      return { ok: true, needsParticipation: true };
    }
    this.finalize(this.pendingSelection, "no procede");
    return { ok: true, needsParticipation: false, row: this.lastRow };
  }

  setParticipation(value) {
    this.require(PHASES.PARTICIPATION, "setParticipation");
    this.finalize(this.pendingSelection, value);
    return this.lastRow;
  }

  markCounterConfirm(waiterSelection = []) {
    if (this.phase !== PHASES.RUNNING || this.current?.condicion.interfaz !== "mostrador") {
      return { ok: false, reason: "phase" };
    }
    this.pendingTimeMs = Math.max(0, Math.round(this.now() - this.timerStart));
    this.pendingWaiterSelection = normalizeSelection(waiterSelection);
    this.phase = PHASES.CODING;
    this.emit("coding", { prefill: this.pendingWaiterSelection });
    return { ok: true, timeMs: this.pendingTimeMs };
  }

  submitCoding({ selection, participation }) {
    this.require(PHASES.CODING, "submitCoding");
    const value = this.current.condicion.llamada ? participation || "sin oportunidad" : "no procede";
    this.finalize(normalizeSelection(selection), value);
    return this.lastRow;
  }

  finalize(selection, participation) {
    const timeMs = this.pendingTimeMs ?? Math.max(0, Math.round(this.now() - this.timerStart));
    const trial = this.current;
    const score = scoreSelection(this.stimuli, trial.pedido.correcto, selection);
    const row = {
      id_anonimo: this.participantId,
      orden_williams: trial.orden_williams,
      rotacion_materiales: trial.rotacion_materiales,
      bloque: trial.bloque,
      ensayo_id: trial.ensayo_id,
      ensayo_condicion: trial.ensayo_condicion,
      ensayo_global: trial.ensayo_global,
      es_practica: trial.es_practica ? "sí" : "no",
      condicion: trial.condicion.id,
      condicion_etiqueta: trial.condicion.etiqueta,
      interfaz: trial.condicion.interfaz,
      llamada: trial.condicion.llamada ? "sí" : "no",
      pedido_esperado: formatCorrecto(this.stimuli, trial.pedido.correcto),
      pedido_realizado: formatPedido(this.stimuli, selection),
      pedido_esperado_ids: expectedIds(trial.pedido.correcto).join("|"),
      pedido_realizado_ids: formatPedidoIds(selection),
      error_comida: score.errors.comida,
      error_guarnicion: score.errors.guarnicion,
      error_bebida: score.errors.bebida,
      error_postre: score.errors.postre,
      errores_totales: score.total,
      tiempo_ms: timeMs,
      tiempo_s: Number((timeMs / 1000).toFixed(3)),
      participacion_llamada: participation,
      rectificaciones: this.rectifications,
      audio_inicial: trial.pedido.audio_inicial,
      audio_cambio: trial.pedido.audio_cambio,
      fecha_hora: new Date().toISOString(),
    };
    this.rows.push(row);
    this.lastRow = row;
    this.trySave(row);
  }

  /**
   * Solo pasa a FEEDBACK (y emite "saved") si el guardado ha funcionado.
   * Si falla, el ensayo queda en this.rows y la sesión espera en SAVE_ERROR.
   */
  trySave(row) {
    try {
      this.onTrialComplete(row);
    } catch (error) {
      this.saveError = String(error?.message || error);
      this.phase = PHASES.SAVE_ERROR;
      this.emit("storage_error", { error: this.saveError, row });
      return false;
    }
    this.saveError = null;
    this.phase = PHASES.FEEDBACK;
    this.emit("saved", { row });
    return true;
  }

  retrySave() {
    this.require(PHASES.SAVE_ERROR, "retrySave");
    return this.trySave(this.lastRow);
  }

  next() {
    this.require(PHASES.FEEDBACK, "next");
    if (this.index + 1 >= this.schedule.length) {
      this.phase = PHASES.FINISHED;
      this.emit("finished");
      return false;
    }
    this.index += 1;
    this.prepareTrial();
    return true;
  }

  /** Solo para pruebas y para el botón de demostración. */
  jumpTo(ensayoId, condicionId = null) {
    const index = this.schedule.findIndex(
      (trial) => trial.ensayo_id === ensayoId && (!condicionId || trial.condicion.id === condicionId),
    );
    if (index < 0) throw new Error(`No existe el ensayo ${ensayoId} ${condicionId || ""}.`);
    this.index = index;
    this.prepareTrial();
    return this.getState();
  }

  getExpected() {
    return this.current?.pedido.correcto || null;
  }

  getState() {
    const trial = this.current;
    const condition = trial?.condicion;
    const elapsedMs = this.phase === PHASES.RUNNING && this.timerStart !== null
      ? Math.max(0, Math.round(this.now() - this.timerStart))
      : this.pendingTimeMs;
    return {
      phase: this.phase,
      index: this.index,
      total: this.schedule.length,
      trialNumber: this.index + 1,
      trial: trial
        ? {
            kind: trial.kind,
            es_practica: trial.es_practica,
            ensayo_id: trial.ensayo_id,
            bloque: trial.bloque,
            ensayo_condicion: trial.ensayo_condicion,
            ensayo_global: trial.ensayo_global,
            orden_williams: trial.orden_williams,
            rotacion_materiales: trial.rotacion_materiales,
            condicion: condition,
            es_ultimo: this.index === this.schedule.length - 1,
            siguiente_es_practica: this.schedule[this.index + 1]?.es_practica ?? null,
            audio_inicial: trial.pedido.audio_inicial,
            audio_cambio: trial.pedido.audio_cambio,
            audio_pregunta: trial.pedido.audio_pregunta ?? null,
            texto_inicial: trial.pedido.texto_inicial,
            cambio_texto: trial.pedido.cambio.texto,
          }
        : null,
      selection: [...this.selection],
      pendingWaiterSelection: [...this.pendingWaiterSelection],
      timerStart: this.timerStart,
      elapsedMs,
      pendingTimeMs: this.pendingTimeMs,
      lastRow: this.lastRow,
      rows: [...this.rows],
      intervalMs: this.stimuli.diseno.intervalo_comun_ms,
      saveError: this.saveError || null,
      williamsOrder: this.williamsOrder,
      rotation: this.rotation,
      participantId: this.participantId,
    };
  }
}

export { CATEGORIES };

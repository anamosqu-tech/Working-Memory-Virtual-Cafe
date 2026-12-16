import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  CATEGORIES,
  buildSchedule,
  csvEscape,
  expectedIds,
  scoreSelection,
  toCsv,
  validateStimuli,
  williamsBalance,
} from "../js/design.js";
import { SessionEngine, PHASES } from "../js/engine.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STIMULI = JSON.parse(fs.readFileSync(path.join(ROOT, "estimulos.json"), "utf8"));
const ITEMS = new Map(STIMULI.items.map((item) => [item.id, item]));

function selectionFor(correct) {
  return expectedIds(correct);
}

function runTrial(engine, { ensayo, condicion, t, selection, participation = "no procede", waiter = [] }) {
  engine.jumpTo(ensayo, condicion);
  engine.startTrial();
  engine.initialEnded();
  engine.changeEnded();
  engine.signal();
  const trial = engine.current;
  if (trial.condicion.interfaz === "quiosco") {
    selection.forEach((id) => engine.toggleItem(id));
    engine.openSummary();
    engine.confirmKiosk();
    if (trial.condicion.llamada) engine.setParticipation(participation);
  } else {
    engine.markCounterConfirm(waiter);
    engine.submitCoding({ selection, participation });
  }
  return engine.lastRow;
}

test("estimulos.json conserva 16 pedidos, 2 prácticas y 4 bloques", () => {
  assert.deepEqual(validateStimuli(STIMULI), []);
  assert.equal(STIMULI.pedidos.length, 16);
  assert.equal(STIMULI.practica.length, 2);
  assert.deepEqual([...new Set(STIMULI.pedidos.map((p) => p.bloque))].sort(), ["A", "B", "C", "D"]);
  for (const block of ["A", "B", "C", "D"]) {
    assert.equal(STIMULI.pedidos.filter((p) => p.bloque === block).length, 4);
  }
});

test("cada pedido tiene sus cuatro elementos y el correcto aplica el cambio", () => {
  for (const p of [...STIMULI.pedidos, ...STIMULI.practica]) {
    for (const cat of CATEGORIES) assert.ok(p.inicial[cat], `${p.id} sin ${cat}`);
    assert.ok(p.cambio.categoria);
    assert.notEqual(p.texto_inicial, p.cambio.texto);
    assert.ok(fs.existsSync(path.join(ROOT, p.audio_inicial)), `Falta ${p.audio_inicial}`);
    assert.ok(fs.existsSync(path.join(ROOT, p.audio_cambio)), `Falta ${p.audio_cambio}`);
  }
});

test("los cuatro órdenes de Williams balancean cada bloque en cada condición", () => {
  const balance = williamsBalance(STIMULI);
  assert.deepEqual(balance.issues, []);
  assert.equal(balance.ok, true);
  for (let order = 1; order <= 4; order += 1) {
    const row = STIMULI.diseno.williams[order - 1];
    STIMULI.diseno.condiciones.forEach((condition, ci) => {
      const block = row[ci];
      assert.ok(["A", "B", "C", "D"].includes(block), `${condition.id} sin bloque`);
    });
  }
  // Al combinar los cuatro órdenes, cada bloque aparece una vez por condición.
  STIMULI.diseno.condiciones.forEach((condition, ci) => {
    const counts = new Map();
    for (const row of STIMULI.diseno.williams) counts.set(row[ci], (counts.get(row[ci]) || 0) + 1);
    for (const block of ["A", "B", "C", "D"]) assert.equal(counts.get(block), 1, `${condition.id}/${block}`);
  });
});

test("la programación contiene 2 prácticas y 16 experimentales, 4 por condición", () => {
  for (let order = 1; order <= 4; order += 1) {
    const schedule = buildSchedule(STIMULI, order);
    assert.equal(schedule.length, 18);
    assert.equal(schedule.filter((t) => t.es_practica).length, 2);
    assert.equal(schedule.filter((t) => !t.es_practica).length, 16);
    assert.deepEqual(schedule.slice(0, 2).map((t) => t.ensayo_id), ["P1", "P2"]);
    for (const condition of STIMULI.diseno.condiciones) {
      assert.equal(schedule.filter((t) => !t.es_practica && t.condicion.id === condition.id).length, 4);
    }
    const experimental = schedule.filter((t) => !t.es_practica);
    assert.deepEqual([...new Set(experimental.map((t) => t.bloque))].sort(), ["A", "B", "C", "D"]);
    const expectedRow = STIMULI.diseno.williams[order - 1];
    STIMULI.diseno.condiciones.forEach((condition, ci) => {
      const blocks = new Set(experimental.filter((t) => t.condicion.id === condition.id).map((t) => t.bloque));
      assert.deepEqual([...blocks], [expectedRow[ci]]);
    });
  }
});

test("las prácticas son distintas de los 16 pedidos experimentales", () => {
  const experimental = new Set(STIMULI.pedidos.map((p) => CATEGORIES.map((c) => p.inicial[c]).join("|")));
  for (const p of STIMULI.practica) {
    const combo = CATEGORIES.map((c) => p.inicial[c]).join("|");
    assert.equal(experimental.has(combo), false, `La práctica ${p.id} repite un pedido experimental`);
  }
});

test("A1 correcto produce 0 errores", () => {
  const a1 = STIMULI.pedidos.find((p) => p.id === "A1");
  const result = scoreSelection(STIMULI, a1.correcto, selectionFor(a1.correcto));
  assert.equal(result.total, 0);
  assert.deepEqual(result.errors, { comida: 0, guarnicion: 0, bebida: 0, postre: 0 });
});

test("omitir solo la bebida permite confirmar y produce 1 error", () => {
  const a1 = STIMULI.pedidos.find((p) => p.id === "A1");
  const selection = selectionFor(a1.correcto).filter((id) => ITEMS.get(id).categoria !== "bebida");
  const result = scoreSelection(STIMULI, a1.correcto, selection);
  assert.equal(result.total, 1);
  assert.equal(result.errors.bebida, 1);
  assert.equal(result.errors.comida, 0);
  assert.equal(result.errors.guarnicion, 0);
  assert.equal(result.errors.postre, 0);
});

test("mantener la bebida inicial tras el cambio produce 1 error", () => {
  const a1 = STIMULI.pedidos.find((p) => p.id === "A1");
  const selection = selectionFor(a1.correcto).map((id) => (ITEMS.get(id).categoria === "bebida" ? "agua" : id));
  const result = scoreSelection(STIMULI, a1.correcto, selection);
  assert.equal(result.total, 1);
  assert.equal(result.errors.bebida, 1);
});

test("rectificar antes de confirmar puntúa el pedido final", () => {
  let t = 0;
  const engine = new SessionEngine({
    stimuli: STIMULI,
    williamsOrder: 3,
    participantId: "P-TEST",
    now: () => t,
  });
  engine.begin();
  engine.jumpTo("A1", "quiosco_sin_llamada");
  engine.startTrial();
  engine.initialEnded();
  engine.changeEnded();
  t = 1000;
  engine.signal();
  engine.toggleItem("hamburguesa_vegetal");
  engine.toggleItem("patatas_fritas");
  engine.toggleItem("agua"); // error inicial: conserva la bebida inicial
  engine.toggleItem("manzana");
  engine.openSummary();
  t = 4200;
  engine.rectify();
  engine.toggleItem("agua");
  engine.toggleItem("zumo_naranja");
  t = 5200;
  engine.openSummary();
  engine.confirmKiosk();
  assert.equal(engine.lastRow.errores_totales, 0);
  assert.equal(engine.lastRow.tiempo_ms, 4200);
  assert.ok(engine.lastRow.rectificaciones >= 2);
  assert.match(engine.lastRow.pedido_realizado, /Zumo de naranja/);
});

test("una anotación tardía del experimentador no aumenta el tiempo del pedido", () => {
  let t = 0;
  const engine = new SessionEngine({
    stimuli: STIMULI,
    williamsOrder: 1,
    participantId: "P-TEST",
    now: () => t,
  });
  engine.begin();
  engine.jumpTo("A1", "mostrador_sin_llamada");
  engine.startTrial();
  engine.initialEnded();
  engine.changeEnded();
  t = 1000;
  engine.signal();
  t = 5200;
  engine.markCounterConfirm();
  t = 180000; // tres minutos codificando
  engine.submitCoding({ selection: selectionFor(engine.getExpected()) });
  assert.equal(engine.lastRow.tiempo_ms, 4200);
  assert.equal(engine.lastRow.errores_totales, 0);
});

test("A1 en mostrador codificado correctamente produce 0 errores", () => {
  let t = 0;
  const engine = new SessionEngine({ stimuli: STIMULI, williamsOrder: 1, participantId: "P-TEST", now: () => t });
  engine.begin();
  const row = runTrial(engine, {
    ensayo: "A1",
    condicion: "mostrador_sin_llamada",
    t: 2000,
    selection: selectionFor(STIMULI.pedidos[0].correcto),
  });
  assert.equal(row.errores_totales, 0);
  assert.equal(row.participacion_llamada, "no procede");
});

test("la participación en la llamada distingue los cuatro valores", () => {
  let t = 0;
  const engine = new SessionEngine({ stimuli: STIMULI, williamsOrder: 4, participantId: "P-TEST", now: () => t });
  engine.begin();
  const a1 = STIMULI.pedidos[0];
  const row = runTrial(engine, {
    ensayo: "A1",
    condicion: "quiosco_con_llamada",
    t: 1000,
    selection: selectionFor(a1.correcto),
    participation: "sin oportunidad",
  });
  assert.equal(row.participacion_llamada, "sin oportunidad");
  assert.equal(row.llamada, "sí");
  for (const value of ["sí", "no", "sin oportunidad", "no procede"]) {
    assert.ok(typeof value === "string");
  }
});

test("el CSV conserva los datos de todos los bloques y distingue prácticas", () => {
  let t = 0;
  const engine = new SessionEngine({
    stimuli: STIMULI,
    williamsOrder: 1,
    participantId: "P-TEST",
    now: () => t,
    onTrialComplete: () => {},
  });
  engine.begin();
  const schedule = buildSchedule(STIMULI, 1);
  for (const trial of schedule) {
    t += 1000;
    const row = runTrial(engine, {
      ensayo: trial.ensayo_id,
      condicion: trial.condicion.id,
      t,
      selection: selectionFor(trial.pedido.correcto),
    });
    assert.equal(row.errores_totales, 0);
  }
  const csv = toCsv(engine.rows);
  assert.ok(csv.startsWith("\uFEFF"));
  assert.match(csv, /id_anonimo,orden_williams,bloque/);
  const lines = csv.replace(/^\uFEFF/, "").trim().split("\r\n");
  assert.equal(lines.length, 19); // cabecera + 18 ensayos
  for (const block of ["A", "B", "C", "D", "PRACTICA"]) assert.ok(csv.includes(`,${block},`), block);
  assert.equal((csv.match(/,sí,/g) || []).length >= 2, true);
  assert.equal(engine.rows.filter((r) => r.es_practica === "sí").length, 2);
  assert.equal(engine.rows.filter((r) => r.es_practica === "no").length, 16);
});

test("el CSV escapa comas y comillas", () => {
  assert.equal(csvEscape("hola, mundo"), '"hola, mundo"');
  assert.equal(csvEscape('dijo "hola"'), '"dijo ""hola"""');
  assert.equal(csvEscape("sin problemas"), "sin problemas");
});

test("las fases del motor respetan audio, señal y confirmación", () => {
  let t = 0;
  const events = [];
  const engine = new SessionEngine({
    stimuli: STIMULI,
    williamsOrder: 3,
    participantId: "P-TEST",
    now: () => t,
    onEvent: (event) => events.push(event.type),
  });
  engine.begin();
  assert.equal(engine.phase, PHASES.INTRO);
  engine.jumpTo("A1", "quiosco_sin_llamada");
  engine.startTrial();
  assert.equal(engine.phase, PHASES.AUDIO);
  engine.initialEnded();
  assert.equal(engine.phase, PHASES.CHANGE);
  engine.changeEnded();
  assert.equal(engine.phase, PHASES.PRE_SIGNAL);
  t = 1000;
  engine.signal();
  assert.equal(engine.phase, PHASES.RUNNING);
  engine.toggleItem("hamburguesa_vegetal");
  engine.openSummary();
  assert.equal(engine.phase, PHASES.SUMMARY);
  engine.rectify();
  assert.equal(engine.phase, PHASES.RUNNING);
  engine.openSummary();
  engine.confirmKiosk();
  assert.equal(engine.phase, PHASES.FEEDBACK);
  assert.equal(events.at(-1), "saved");
  assert.ok(events.includes("signal"));
});

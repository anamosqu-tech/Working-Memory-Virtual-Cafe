/**
 * Lógica pura del experimento: diseño, programación de ensayos, corrección y CSV.
 * Sin dependencias del DOM para poder probarla con Node.
 */

export const CATEGORIES = ["comida", "guarnicion", "bebida", "postre"];
export const CATEGORY_LABELS = {
  comida: "Comida",
  guarnicion: "Guarnición",
  bebida: "Bebida",
  postre: "Postre",
};
export const PRACTICE_BLOCKS = new Set(["PRACTICA", "PRÁCTICA"]);
export const PARTICIPATION_VALUES = ["sí", "no", "sin oportunidad", "no procede"];

export const CSV_COLUMNS = [
  "id_anonimo",
  "orden_williams",
  "rotacion_materiales",
  "bloque",
  "ensayo_id",
  "ensayo_condicion",
  "ensayo_global",
  "es_practica",
  "condicion",
  "condicion_etiqueta",
  "interfaz",
  "llamada",
  "pedido_esperado",
  "pedido_realizado",
  "pedido_esperado_ids",
  "pedido_realizado_ids",
  "error_comida",
  "error_guarnicion",
  "error_bebida",
  "error_postre",
  "errores_totales",
  "tiempo_ms",
  "tiempo_s",
  "participacion_llamada",
  "rectificaciones",
  "audio_inicial",
  "audio_cambio",
  "fecha_hora",
];

const VALID_CATEGORIES = new Set(CATEGORIES);

export function itemIndex(stimuli) {
  return new Map(stimuli.items.map((item) => [item.id, item]));
}

export function itemName(stimuli, id) {
  if (!id) return "—";
  const item = itemIndex(stimuli).get(id);
  return item ? item.nombre : id;
}

export function normalizeSelection(selection) {
  if (Array.isArray(selection)) return selection.filter(Boolean);
  if (selection && typeof selection === "object") {
    return CATEGORIES.map((cat) => selection[cat]).filter(Boolean);
  }
  return [];
}

export function conditionById(stimuli, id) {
  return stimuli.diseno.condiciones.find((c) => c.id === id);
}

export function practiceCondition(stimuli, interfaz, llamada = false) {
  return stimuli.diseno.condiciones.find((c) => c.interfaz === interfaz && c.llamada === llamada);
}

const BLOCKS = ["A", "B", "C", "D"];
const CONDITION_LETTERS = ["A", "B", "C", "D"];

/**
 * Asignación de un participante (índice 0-63 en adelante, base cero).
 * El orden de las condiciones (4 secuencias de Williams) y la rotación de los
 * conjuntos de pedidos (4) se reparten de forma independiente: 16 combinaciones,
 * cuatro participantes por combinación cada 64. Las prácticas se reparten con
 * dos bits adicionales: qué modalidad se practica primero y en cuál hay llamada.
 */
export function assignmentForParticipant(index) {
  const n = Number(index);
  if (!Number.isInteger(n) || n < 0) throw new Error("El índice de participante debe ser un entero ≥ 0.");
  const combo = n % 16;
  return {
    williamsOrder: (combo % 4) + 1,
    rotation: Math.floor(combo / 4) + 1,
    practiceFirst: Math.floor(n / 16) % 2 === 0 ? "mostrador" : "quiosco",
    practiceCall: Math.floor(n / 32) % 2 === 0 ? "mostrador" : "quiosco",
  };
}

/** Conjunto de pedidos (A-D) que recibe cada condición con una rotación dada. */
export function materialBlockFor(conditionIndex, rotation) {
  const r = Number(rotation);
  if (!Number.isInteger(r) || r < 1 || r > 4) throw new Error("La rotación de materiales debe ser 1-4.");
  return BLOCKS[(conditionIndex + r - 1) % 4];
}

/**
 * Desplazamiento (ms desde el final de la actualización) con el que debe
 * empezar la pregunta de la llamada para que termine justo en la señal.
 */
export function callStartOffsetMs(intervalMs, questionDurationMs) {
  const interval = Number(intervalMs);
  const duration = Number(questionDurationMs);
  if (!(interval > 0) || !(duration > 0)) throw new Error("El intervalo y la duración deben ser positivos.");
  if (duration > interval) {
    throw new Error(`La pregunta (${Math.round(duration)} ms) es más larga que el intervalo común (${Math.round(interval)} ms).`);
  }
  return Math.round(interval - duration);
}

export function validateStimuli(stimuli) {
  const errors = [];
  if (!stimuli || typeof stimuli !== "object") return ["estimulos.json no es un objeto válido"];
  if (!Array.isArray(stimuli.items) || stimuli.items.length === 0) errors.push("Faltan items.");
  if (!Array.isArray(stimuli.pedidos)) errors.push("Faltan pedidos experimentales.");
  if (!Array.isArray(stimuli.practica)) errors.push("Faltan pedidos de práctica.");
  if (!stimuli.diseno || !Array.isArray(stimuli.diseno.secuencias_condiciones)) errors.push("Faltan las secuencias de condiciones.");
  if (!(Number(stimuli.diseno?.intervalo_comun_ms) > 0)) errors.push("Falta intervalo_comun_ms.");
  if (!(Number(stimuli.diseno?.retencion_inicial_ms) > 0)) errors.push("Falta retencion_inicial_ms.");

  const ids = new Set();
  for (const item of stimuli.items || []) {
    if (!item.id || ids.has(item.id)) errors.push(`Item duplicado o sin id: ${item.id}`);
    ids.add(item.id);
    if (!VALID_CATEGORIES.has(item.categoria)) errors.push(`Categoría inválida en ${item.id}: ${item.categoria}`);
    if (!item.nombre || !item.icono) errors.push(`Item incompleto: ${item.id}`);
  }

  if ((stimuli.pedidos || []).length !== 16) errors.push(`Se esperaban 16 pedidos experimentales; hay ${(stimuli.pedidos || []).length}.`);
  if ((stimuli.practica || []).length !== 2) errors.push(`Se esperaban 2 pedidos de práctica; hay ${(stimuli.practica || []).length}.`);

  const blocks = new Map();
  const orderIds = new Set();
  for (const p of stimuli.pedidos || []) {
    if (orderIds.has(p.id)) errors.push(`Pedido duplicado: ${p.id}`);
    orderIds.add(p.id);
    blocks.set(p.bloque, (blocks.get(p.bloque) || 0) + 1);
    for (const cat of CATEGORIES) {
      if (!(cat in (p.inicial || {}))) errors.push(`${p.id}: falta ${cat} en el pedido inicial.`);
    }
    if (!p.cambio || !VALID_CATEGORIES.has(p.cambio.categoria)) errors.push(`${p.id}: cambio inválido.`);
    if (!p.audio_inicial || !p.audio_cambio) errors.push(`${p.id}: faltan rutas de audio.`);
    const expected = p.correcto || {};
    for (const cat of CATEGORIES) {
      const value = expected[cat] ?? null;
      if (value !== null && !ids.has(value)) errors.push(`${p.id}: ${cat} correcta desconocida (${value}).`);
    }
    // El pedido correcto debe ser el inicial con el cambio aplicado.
    for (const cat of CATEGORIES) {
      let value = p.inicial[cat] ?? null;
      if (cat === p.cambio?.categoria) value = p.cambio.tipo === "quitar" ? null : p.cambio.a;
      if (value !== (expected[cat] ?? null)) {
        errors.push(`${p.id}: correcto.${cat} no coincide con inicial+cambio.`);
      }
    }
  }
  for (const [block, count] of blocks) {
    if (count !== 4) errors.push(`El bloque ${block} tiene ${count} pedidos; deben ser 4.`);
  }
  if (blocks.size !== 4) errors.push(`Se esperaban 4 bloques A-D; hay ${blocks.size}.`);

  const practiceCombos = new Set();
  for (const p of stimuli.practica || []) {
    if (orderIds.has(p.id)) errors.push(`Práctica duplicada: ${p.id}`);
    orderIds.add(p.id);
    const combo = CATEGORIES.map((c) => p.inicial?.[c] ?? "").join("|");
    practiceCombos.add(combo);
    for (const cat of CATEGORIES) {
      if (!(cat in (p.inicial || {}))) errors.push(`${p.id}: falta ${cat} en la práctica.`);
    }
    if (!p.audio_inicial || !p.audio_cambio) errors.push(`${p.id}: faltan rutas de audio de práctica.`);
  }
  for (const p of stimuli.pedidos || []) {
    const combo = CATEGORIES.map((c) => p.inicial?.[c] ?? "").join("|");
    if (practiceCombos.has(combo)) errors.push(`La práctica repite un pedido experimental: ${p.id}`);
  }
  return errors;
}

/**
 * Comprueba las secuencias de condiciones (cuadrado de Williams para 4):
 * cada condición ocupa cada posición una vez y cada condición precede
 * exactamente una vez a cada una de las demás.
 */
export function williamsBalance(stimuli) {
  const rows = stimuli.diseno?.secuencias_condiciones || [];
  const conditions = stimuli.diseno?.condiciones || [];
  const issues = [];
  if (rows.length !== 4) issues.push(`Debe haber 4 secuencias; hay ${rows.length}.`);
  if (conditions.length !== 4) issues.push(`Debe haber 4 condiciones; hay ${conditions.length}.`);
  const positions = CONDITION_LETTERS.map(() => new Map());
  const pairs = new Map();
  rows.forEach((row, ri) => {
    const letters = [...String(row)];
    if (letters.length !== 4) issues.push(`La secuencia ${ri + 1} no tiene 4 condiciones.`);
    const seen = new Set();
    letters.forEach((letter, pi) => {
      if (!CONDITION_LETTERS.includes(letter)) issues.push(`Secuencia ${ri + 1}, posición ${pi + 1}: condición inválida ${letter}.`);
      if (seen.has(letter)) issues.push(`Secuencia ${ri + 1}: condición repetida ${letter}.`);
      seen.add(letter);
      positions[pi]?.set(letter, (positions[pi].get(letter) || 0) + 1);
      if (pi > 0) {
        const key = `${letters[pi - 1]}>${letter}`;
        pairs.set(key, (pairs.get(key) || 0) + 1);
      }
    });
  });
  positions.forEach((counts, pi) => {
    for (const letter of CONDITION_LETTERS) {
      const count = counts.get(letter) || 0;
      if (count !== 1) issues.push(`La condición ${letter} aparece ${count} veces en la posición ${pi + 1} (debe ser 1).`);
    }
  });
  for (const first of CONDITION_LETTERS) {
    for (const second of CONDITION_LETTERS) {
      if (first === second) continue;
      const count = pairs.get(`${first}>${second}`) || 0;
      if (count !== 1) issues.push(`${first} precede inmediatamente a ${second} ${count} veces (debe ser 1).`);
    }
  }
  return { ok: issues.length === 0, issues };
}

export function buildSchedule(
  stimuli,
  williamsOrder,
  { rotation = 1, includePractice = true, practiceFirst = null, practiceCall = null } = {},
) {
  const errors = validateStimuli(stimuli);
  if (errors.length) throw new Error(`Estímulos inválidos:\n- ${errors.join("\n- ")}`);
  const balance = williamsBalance(stimuli);
  if (!balance.ok) throw new Error(`Secuencias de condiciones inválidas:\n- ${balance.issues.join("\n- ")}`);
  const order = Number(williamsOrder);
  if (!Number.isInteger(order) || order < 1 || order > 4) throw new Error("El orden de Williams debe ser 1-4.");
  const rot = Number(rotation);
  if (!Number.isInteger(rot) || rot < 1 || rot > 4) throw new Error("La rotación de materiales debe ser 1-4.");

  const schedule = [];
  if (includePractice) {
    let practices = [...stimuli.practica];
    if (practiceFirst) practices.sort((a, b) => (a.interfaz === practiceFirst ? -1 : 0) - (b.interfaz === practiceFirst ? -1 : 0));
    for (const p of practices) {
      const withCall = practiceCall ? p.interfaz === practiceCall : false;
      const condition = practiceCondition(stimuli, p.interfaz, withCall);
      if (!condition) throw new Error(`No hay condición de práctica para ${p.interfaz}.`);
      schedule.push({
        kind: "practice",
        es_practica: true,
        ensayo_id: p.id,
        bloque: "PRACTICA",
        ensayo_condicion: p.orden_bloque,
        ensayo_global: 0,
        orden_williams: order,
        rotacion_materiales: rot,
        condicion: condition,
        pedido: p,
      });
    }
  }

  let global = 0;
  const sequence = [...stimuli.diseno.secuencias_condiciones[order - 1]];
  for (const letter of sequence) {
    const ci = CONDITION_LETTERS.indexOf(letter);
    const condition = stimuli.diseno.condiciones[ci];
    const block = materialBlockFor(ci, rot);
    const orders = stimuli.pedidos
      .filter((p) => p.bloque === block)
      .sort((a, b) => a.orden_bloque - b.orden_bloque);
    if (orders.length !== 4) throw new Error(`El bloque ${block} no tiene 4 pedidos.`);
    for (const p of orders) {
      global += 1;
      schedule.push({
        kind: "experimental",
        es_practica: false,
        ensayo_id: p.id,
        bloque: block,
        ensayo_condicion: p.orden_bloque,
        ensayo_global: global,
        orden_williams: order,
        rotacion_materiales: rot,
        condicion: condition,
        pedido: p,
      });
    }
  }
  return schedule;
}

export function scoreSelection(stimuli, correct, selection) {
  const index = itemIndex(stimuli);
  const selected = normalizeSelection(selection).map((id) => {
    const item = index.get(id);
    if (!item) throw new Error(`Item desconocido: ${id}`);
    return item;
  });
  const byCategory = new Map(CATEGORIES.map((cat) => [cat, []]));
  for (const item of selected) byCategory.get(item.categoria).push(item.id);
  const errors = {};
  const actual = {};
  let total = 0;
  for (const cat of CATEGORIES) {
    const ids = byCategory.get(cat);
    const value = ids.length === 0 ? null : ids.length === 1 ? ids[0] : "__multiple__";
    actual[cat] = value;
    const expected = correct?.[cat] ?? null;
    const error = value === expected ? 0 : 1;
    errors[cat] = error;
    total += error;
  }
  return { errors, total, actual, selected };
}

export function expectedIds(correct) {
  return CATEGORIES.map((cat) => correct?.[cat] ?? null).filter(Boolean);
}

export function formatPedido(stimuli, selection) {
  const index = itemIndex(stimuli);
  const byCategory = new Map(CATEGORIES.map((cat) => [cat, []]));
  for (const id of normalizeSelection(selection)) {
    const item = index.get(id);
    if (item) byCategory.get(item.categoria).push(item.nombre);
  }
  const parts = [];
  for (const cat of CATEGORIES) {
    const names = byCategory.get(cat);
    if (names.length) parts.push(names.join(" + "));
  }
  return parts.length ? parts.join(" · ") : "(ninguno)";
}

export function formatPedidoIds(selection) {
  const ids = normalizeSelection(selection);
  return ids.length ? ids.join("|") : "";
}

export function formatCorrecto(stimuli, correct) {
  return formatPedido(stimuli, expectedIds(correct));
}

export function csvEscape(value) {
  const text = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function rowToCsv(row) {
  return CSV_COLUMNS.map((column) => csvEscape(row[column])).join(",");
}

export function toCsv(rows, { bom = true } = {}) {
  const lines = [CSV_COLUMNS.join(","), ...rows.map(rowToCsv)];
  return `${bom ? "\uFEFF" : ""}${lines.join("\r\n")}\r\n`;
}

export function anonymousId() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  const bytes = new Uint8Array(4);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  for (const byte of bytes) code += alphabet[byte % alphabet.length];
  return `P-${code}`;
}

export function summarizeRows(rows) {
  const experimental = rows.filter((row) => row.es_practica === "no");
  const practice = rows.filter((row) => row.es_practica === "sí");
  const byCondition = {};
  for (const row of experimental) {
    const bucket = (byCondition[row.condicion] ||= { n: 0, errores: 0, tiempoMs: 0 });
    bucket.n += 1;
    bucket.errores += Number(row.errores_totales) || 0;
    bucket.tiempoMs += Number(row.tiempo_ms) || 0;
  }
  return {
    total: rows.length,
    experimental: experimental.length,
    practica: practice.length,
    porCondicion: byCondition,
  };
}

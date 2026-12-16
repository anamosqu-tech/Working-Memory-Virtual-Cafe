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

export function practiceCondition(stimuli, interfaz) {
  return stimuli.diseno.condiciones.find((c) => c.interfaz === interfaz && c.llamada === false);
}

export function validateStimuli(stimuli) {
  const errors = [];
  if (!stimuli || typeof stimuli !== "object") return ["estimulos.json no es un objeto válido"];
  if (!Array.isArray(stimuli.items) || stimuli.items.length === 0) errors.push("Faltan items.");
  if (!Array.isArray(stimuli.pedidos)) errors.push("Faltan pedidos experimentales.");
  if (!Array.isArray(stimuli.practica)) errors.push("Faltan pedidos de práctica.");
  if (!stimuli.diseno || !Array.isArray(stimuli.diseno.williams)) errors.push("Falta el diseño Williams.");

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
 * Comprueba el cuadrado de Williams: al combinar los cuatro órdenes,
 * cada bloque A-D aparece exactamente una vez en cada condición.
 */
export function williamsBalance(stimuli) {
  const rows = stimuli.diseno?.williams || [];
  const conditions = stimuli.diseno?.condiciones || [];
  const issues = [];
  if (rows.length !== 4) issues.push(`Williams debe tener 4 órdenes; hay ${rows.length}.`);
  if (conditions.length !== 4) issues.push(`Debe haber 4 condiciones; hay ${conditions.length}.`);
  const blocks = ["A", "B", "C", "D"];
  const matrix = conditions.map(() => new Map());
  rows.forEach((row, ri) => {
    if (row.length !== 4) issues.push(`El orden ${ri + 1} no tiene 4 bloques.`);
    const seen = new Set();
    row.forEach((block, ci) => {
      if (!blocks.includes(block)) issues.push(`Orden ${ri + 1}, posición ${ci + 1}: bloque inválido ${block}.`);
      if (seen.has(block)) issues.push(`Orden ${ri + 1}: bloque repetido ${block}.`);
      seen.add(block);
      if (matrix[ci]) matrix[ci].set(block, (matrix[ci].get(block) || 0) + 1);
    });
  });
  conditions.forEach((condition, ci) => {
    for (const block of blocks) {
      const count = matrix[ci]?.get(block) || 0;
      if (count !== 1) issues.push(`La condición ${condition.id} recibe el bloque ${block} ${count} veces (debe ser 1).`);
    }
  });
  return { ok: issues.length === 0, issues, matrix: matrix.map((m) => Object.fromEntries(m)) };
}

export function buildSchedule(stimuli, williamsOrder, { includePractice = true } = {}) {
  const errors = validateStimuli(stimuli);
  if (errors.length) throw new Error(`Estímulos inválidos:\n- ${errors.join("\n- ")}`);
  const balance = williamsBalance(stimuli);
  if (!balance.ok) throw new Error(`Diseño Williams inválido:\n- ${balance.issues.join("\n- ")}`);
  const order = Number(williamsOrder);
  if (!Number.isInteger(order) || order < 1 || order > 4) throw new Error("El orden de Williams debe ser 1-4.");

  const schedule = [];
  if (includePractice) {
    for (const p of stimuli.practica) {
      const condition = practiceCondition(stimuli, p.interfaz);
      if (!condition) throw new Error(`No hay condición de práctica para ${p.interfaz}.`);
      schedule.push({
        kind: "practice",
        es_practica: true,
        ensayo_id: p.id,
        bloque: "PRACTICA",
        ensayo_condicion: p.orden_bloque,
        ensayo_global: 0,
        orden_williams: order,
        condicion: condition,
        pedido: p,
      });
    }
  }

  let global = 0;
  const row = stimuli.diseno.williams[order - 1];
  stimuli.diseno.condiciones.forEach((condition, ci) => {
    const block = row[ci];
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
        condicion: condition,
        pedido: p,
      });
    }
  });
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

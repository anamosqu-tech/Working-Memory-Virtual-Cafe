/**
 * Escena A-Frame: cafetería, quiosco con tarjetas-imagen y mostrador.
 * La escena no contiene lógica experimental; solo representa el estado y
 * avisa a main.js mediante callbacks.
 */

/** Texto como textura local (evita depender de fuentes CDN de A-Frame). */
function textDataUrl(text, { width = 1.2, height = 0.3, color = "#F7EBD2", align = "center", weight = 600 } = {}) {
  const aspect = Math.max(1.2, width / height);
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = Math.max(96, Math.round(1024 / aspect));
  const ctx = canvas.getContext("2d");
  const pad = 18;
  const family = '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
  let fontSize = Math.round(canvas.height * 0.48);
  const maxWidth = canvas.width - pad * 2;
  const wrap = (size) => {
    ctx.font = `${weight} ${size}px ${family}`;
    const out = [];
    for (const paragraph of String(text).split("\n")) {
      const words = paragraph.split(/\s+/).filter(Boolean);
      if (!words.length) {
        out.push("");
        continue;
      }
      let line = "";
      for (const word of words) {
        const next = line ? `${line} ${word}` : word;
        if (ctx.measureText(next).width > maxWidth && line) {
          out.push(line);
          line = word;
        } else {
          line = next;
        }
      }
      if (line) out.push(line);
    }
    return out;
  };
  let lines = wrap(fontSize);
  while (lines.length * fontSize * 1.15 > canvas.height - pad * 2 && fontSize > 16) {
    fontSize -= 2;
    lines = wrap(fontSize);
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = `${weight} ${fontSize}px ${family}`;
  ctx.fillStyle = color;
  ctx.textAlign = align === "left" ? "left" : align === "right" ? "right" : "center";
  ctx.textBaseline = "middle";
  const x = align === "left" ? pad : align === "right" ? canvas.width - pad : canvas.width / 2;
  const lineHeight = fontSize * 1.15;
  const startY = canvas.height / 2 - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, i) => ctx.fillText(line, x, startY + i * lineHeight));
  return canvas.toDataURL("image/png");
}

export class CafeScene {
  constructor(stimuli, handlers = {}) {
    this.stimuli = stimuli;
    this.handlers = handlers;
    this.items = new Map(stimuli.items.map((item) => [item.id, item]));
    this.scene = null;
    this.phase = "idle";
    this.condition = null;
    this.selection = [];
    this.itemEls = new Map();
    this.slotEls = [];
    this.summaryEls = [];
    this.menuVisible = false;
    this.callActive = false;
  }

  async init() {
    this.scene = document.querySelector("a-scene");
    if (!this.scene) throw new Error("No se encontró a-scene.");
    if (!this.scene.hasLoaded) {
      await new Promise((resolve) => this.scene.addEventListener("loaded", resolve, { once: true }));
    }
    this.buildEnvironment();
    this.buildKiosk();
    this.buildCounter();
    this.buildCallIndicator();
    this.setCondition(null);
    return this;
  }

  entity(tag, attrs = {}, parent = this.scene) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (typeof value === "object") el.setAttribute(key, value);
      else el.setAttribute(key, value);
    }
    parent.appendChild(el);
    return el;
  }

  box({ position, width, height, depth, color, parent = this.scene, opacity = 1, roughness = 0.9 }) {
    const el = this.entity("a-box", {
      position,
      geometry: { primitive: "box", width, height, depth },
      material: { color, roughness, metalness: 0.05, opacity, transparent: opacity < 1 },
    }, parent);
    return el;
  }

  plane({ position, width, height, color, parent = this.scene, opacity = 1, rotation = "0 0 0" }) {
    return this.entity("a-plane", {
      position,
      rotation,
      geometry: { primitive: "plane", width, height },
      material: { color, opacity, transparent: opacity < 1, side: "double", shader: "flat" },
    }, parent);
  }

  text({ position, value, width = 1.2, height = null, color = "#F7EBD2", parent = this.scene, align = "center", opacity = 1, weight = 600 }) {
    const h = height || width / 4;
    const plane = this.entity("a-plane", {
      position,
      geometry: { primitive: "plane", width, height: h },
      material: { src: textDataUrl(value, { width, height: h, color, align, weight }), transparent: true, shader: "flat", side: "double", opacity },
    }, parent);
    plane.dataset.text = value;
    return plane;
  }

  imagePlane({ position, src, size, parent = this.scene, opacity = 1 }) {
    return this.entity("a-plane", {
      position,
      geometry: { primitive: "plane", width: size, height: size },
      material: { src, transparent: true, alphaTest: 0.06, shader: "flat", side: "double", opacity },
    }, parent);
  }

  buildEnvironment() {
    const root = this.entity("a-entity", { id: "environment" });
    this.environment = root;

    this.entity("a-sky", { color: "#1B1411" });
    this.entity("a-light", { type: "ambient", color: "#F2D9B8", intensity: 0.55 });
    this.entity("a-light", {
      type: "directional",
      color: "#FFE0B8",
      intensity: 0.75,
      position: "-3 6 2",
    });
    this.entity("a-light", {
      type: "point",
      color: "#FFC98A",
      intensity: 0.55,
      distance: 12,
      position: "0 3.2 -1.5",
    });

    // Suelo de madera y alfombra.
    this.plane({ position: "0 0 0", width: 18, height: 18, rotation: "-90 0 0", color: "#3A2A20" });
    this.plane({ position: "0 0.012 0", width: 6.5, height: 5.2, rotation: "-90 0 0", color: "#4A3427" });

    // Pared del fondo y zócalo.
    this.plane({ position: "0 2.2 -4.9", width: 11, height: 4.6, color: "#5B4030" });
    this.box({ position: "0 0.12 -4.82", width: 11, height: 0.24, depth: 0.1, color: "#2B1D17" });

    // Estantería y detalles.
    for (let i = 0; i < 4; i += 1) {
      this.box({
        position: `${-3.6 + i * 2.4} 2.9 -4.72`,
        width: 1.6,
        height: 0.08,
        depth: 0.22,
        color: "#2B1D17",
      });
      for (let j = 0; j < 4; j += 1) {
        this.box({
          position: `${-4.1 + i * 2.4 + j * 0.32} 3.06 -4.68`,
          width: 0.13,
          height: 0.24,
          depth: 0.13,
          color: ["#B36A3C", "#6E8C5A", "#C9A05A", "#8C4B3A"][(i + j) % 4],
        });
      }
    }

    // Mesas y sillas laterales, fuera del eje de la tarea.
    for (const side of [-1, 1]) {
      const x = side * 2.45;
      this.box({ position: `${x} 0.72 0.4`, width: 1.05, height: 0.08, depth: 1.05, color: "#8A5B3A" });
      for (const [dx, dz] of [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]]) {
        this.box({ position: `${x + dx} 0.36 ${0.4 + dz}`, width: 0.07, height: 0.7, depth: 0.07, color: "#3B2A21" });
      }
      for (const dz of [-0.82, 0.82]) {
        this.box({ position: `${x} 0.45 ${0.4 + dz}`, width: 0.5, height: 0.06, depth: 0.45, color: "#6B4A32" });
        this.box({ position: `${x} 0.72 ${0.4 + dz * 1.22}`, width: 0.5, height: 0.55, depth: 0.06, color: "#6B4A32" });
      }
    }

    // Plantas.
    for (const [x, z] of [[-3.6, -2.7], [3.6, -2.7]]) {
      this.box({ position: `${x} 0.28 ${z}`, width: 0.42, height: 0.56, depth: 0.42, color: "#2B1D17" });
      for (let k = 0; k < 5; k += 1) {
        this.box({
          position: `${x + Math.cos(k * 1.2) * 0.18} 0.72 ${z + Math.sin(k * 1.2) * 0.18}`,
          width: 0.08,
          height: 0.55,
          depth: 0.08,
          color: "#4C7A40",
        });
      }
    }

    // Cartel de la cafetería.
    this.text({ position: "0 3.55 -4.7", value: "CAFETERÍA  ·  UCM", width: 2.8, color: "#F2C14E", wrapCount: 30 });
    this.text({ position: "0 3.28 -4.7", value: "memoria de trabajo", width: 1.5, color: "#D9C3A8", wrapCount: 30 });
  }

  buildKiosk() {
    this.kioskGroup = this.entity("a-entity", { id: "kioskGroup" });
    const g = this.kioskGroup;

    this.box({ position: "0 1.52 -2.22", width: 3.05, height: 2.7, depth: 0.16, color: "#241A15", parent: g });
    this.box({ position: "0 0.58 -2.12", width: 2.85, height: 0.78, depth: 0.12, color: "#2D2019", parent: g });
    this.plane({ position: "0 1.55 -2.13", width: 2.9, height: 2.55, color: "#33251D", parent: g });
    this.text({ position: "0 2.76 -2.11", value: "ELIGE LOS CUATRO ELEMENTOS", width: 2.1, color: "#F2C14E", parent: g, wrapCount: 32 });
    this.text({ position: "0 2.58 -2.11", value: "Toca una imagen para elegir o quitar", width: 1.7, color: "#C9B39C", parent: g, wrapCount: 40 });

    this.kioskStatus = this.text({
      position: "0 2.98 -2.11",
      value: "Escucha el pedido",
      width: 2.2,
      height: 0.28,
      color: "#F7EBD2",
      parent: g,
    });
    this.kioskStatusConfig = { width: 2.2, height: 0.28, color: "#F7EBD2", weight: 600 };

    // Rejilla 6x4 de imágenes sin etiquetas.
    const cols = 6;
    const rows = 4;
    const size = 0.4;
    const gap = 0.045;
    const startX = -((cols - 1) * (size + gap)) / 2;
    const startY = 1.72 + ((rows - 1) * (size + gap)) / 2;
    this.stimuli.items.forEach((item, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * (size + gap);
      const y = startY - row * (size + gap);
      const card = this.entity("a-entity", {
        position: `${x} ${y} -2.08`,
        class: "clickable",
        "data-item-id": item.id,
        id: `item-${item.id}`,
      }, g);
      card.dataset.itemId = item.id;
      const border = this.plane({
        position: "0 0 -0.006",
        width: size * 1.08,
        height: size * 1.08,
        color: "#F2C14E",
        parent: card,
        opacity: 0,
      });
      border.setAttribute("class", "clickable");
      card.border = border;
      const img = this.imagePlane({ position: "0 0 0", src: item.icono, size, parent: card });
      img.setAttribute("class", "clickable");
      card.icon = img;
      card.addEventListener("click", () => this.handlers.onItem?.(item.id));
      card.addEventListener("mouseenter", () => {
        card.setAttribute("scale", "1.1 1.1 1");
        border.setAttribute("material", "opacity", 0.55);
      });
      card.addEventListener("mouseleave", () => {
        card.setAttribute("scale", "1 1 1");
        if (!this.selection.includes(item.id)) border.setAttribute("material", "opacity", 0);
      });
      this.itemEls.set(item.id, card);
    });

    // Cuatro ranuras de selección.
    const slotXs = [-0.72, -0.24, 0.24, 0.72];
    slotXs.forEach((x, i) => {
      const frame = this.entity("a-entity", {
        position: `${x} 0.46 -2.07`,
        class: "clickable",
        "data-slot": i,
      }, g);
      const back = this.plane({ position: "0 0 -0.005", width: 0.37, height: 0.37, color: "#1D1410", parent: frame });
      const inner = this.plane({ position: "0 0 0", width: 0.33, height: 0.33, color: "#4A382D", parent: frame, opacity: 0.55 });
      back.setAttribute("class", "clickable");
      inner.setAttribute("class", "clickable");
      const img = this.imagePlane({ position: "0 0 0.004", src: this.stimuli.items[0].icono, size: 0.33, parent: frame, opacity: 0 });
      frame.back = back;
      frame.inner = inner;
      frame.img = img;
      frame.addEventListener("click", () => {
        const item = this.selection[i];
        if (item) this.handlers.onSlot?.(item);
      });
      frame.addEventListener("mouseenter", () => {
        if (this.selection[i]) inner.setAttribute("material", "color", "#6B4F3A");
      });
      frame.addEventListener("mouseleave", () => inner.setAttribute("material", "color", "#4A382D"));
      this.slotEls.push(frame);
    });

    this.summaryButton = this.button({
      id: "btn3dSummary",
      label: "VER RESUMEN",
      position: "0 0.14 -2.06",
      width: 1.05,
      height: 0.17,
      color: "#F2C14E",
      textColor: "#241A15",
      parent: g,
      onClick: () => this.handlers.onSummary?.(),
    });

    // Panel de resumen para VR (en escritorio queda tras el modal).
    this.summaryGroup = this.entity("a-entity", { id: "summaryGroup" });
    const sg = this.summaryGroup;
    this.plane({ position: "0 1.55 -2.0", width: 2.8, height: 2.3, color: "#2A1E18", parent: sg });
    this.text({ position: "0 2.48 -1.98", value: "REVISA TU PEDIDO", width: 2.0, color: "#F2C14E", parent: sg, wrapCount: 30 });
    this.text({ position: "0 2.26 -1.98", value: "Puedes rectificar antes de confirmar", width: 1.8, color: "#C9B39C", parent: sg, wrapCount: 40 });
    const summaryXs = [-0.69, -0.23, 0.23, 0.69];
    summaryXs.forEach((x, i) => {
      const frame = this.entity("a-entity", { position: `${x} 1.55 -1.97` }, sg);
      this.plane({ position: "0 0 -0.004", width: 0.4, height: 0.4, color: "#4A382D", parent: frame });
      const img = this.imagePlane({ position: "0 0 0.004", src: this.stimuli.items[0].icono, size: 0.36, parent: frame, opacity: 0 });
      this.summaryEls.push(img);
    });
    this.button({
      id: "btn3dRectify",
      label: "RECTIFICAR",
      position: "-0.62 0.72 -1.96",
      width: 1.0,
      height: 0.2,
      color: "#8A6A52",
      textColor: "#FFF6E6",
      parent: sg,
      onClick: () => this.handlers.onRectify?.(),
    });
    this.button({
      id: "btn3dConfirm",
      label: "CONFIRMAR",
      position: "0.62 0.72 -1.96",
      width: 1.0,
      height: 0.2,
      color: "#7FB069",
      textColor: "#15200F",
      parent: sg,
      onClick: () => this.handlers.onConfirm?.(),
    });
    this.summaryGroup.setAttribute("visible", false);
  }

  buildCounter() {
    this.counterGroup = this.entity("a-entity", { id: "counterGroup" });
    const g = this.counterGroup;

    this.box({ position: "0 0.55 -2.9", width: 4.1, height: 1.05, depth: 0.75, color: "#6B442E", parent: g });
    this.box({ position: "0 1.1 -2.9", width: 4.25, height: 0.08, depth: 0.86, color: "#D9C3A8", parent: g });
    this.box({ position: "0 0.28 -2.53", width: 4.05, height: 0.5, depth: 0.05, color: "#4A2F22", parent: g });

    // Vitrina.
    this.box({ position: "0.95 1.3 -2.95", width: 1.3, height: 0.42, depth: 0.5, color: "#B9D3CE", opacity: 0.55, parent: g });
    for (let i = 0; i < 5; i += 1) {
      this.box({ position: `${0.5 + i * 0.23} 1.3 -2.78`, width: 0.16, height: 0.1, depth: 0.16, color: ["#C98A5A", "#E0B06A", "#8C4B3A"][i % 3], parent: g });
    }

    // Cafetera.
    this.box({ position: "-1.35 1.35 -3.0", width: 0.6, height: 0.55, depth: 0.45, color: "#2B2B2B", parent: g });
    this.box({ position: "-1.35 1.12 -2.8", width: 0.35, height: 0.14, depth: 0.2, color: "#C9C9C9", parent: g });
    this.box({ position: "-1.35 0.98 -2.75", width: 0.22, height: 0.16, depth: 0.16, color: "#FFFFFF", parent: g });

    // Camarero.
    const waiter = this.entity("a-entity", { position: "0 0 -3.75" }, g);
    this.entity("a-cylinder", {
      position: "0 1.15 0",
      geometry: { primitive: "cylinder", radius: 0.26, height: 0.9 },
      material: { color: "#E8E1D6", roughness: 0.9 },
    }, waiter);
    this.box({ position: "0 1.05 0.02", width: 0.35, height: 0.5, depth: 0.05, color: "#6E8C5A", parent: waiter });
    this.entity("a-sphere", {
      position: "0 1.78 0",
      geometry: { primitive: "sphere", radius: 0.2 },
      material: { color: "#D9A97A", roughness: 0.85 },
    }, waiter);
    this.box({ position: "0 1.95 0", width: 0.42, height: 0.08, depth: 0.42, color: "#3B2A21", parent: waiter });

    // Carta del mostrador, configurable y desactivada por defecto.
    this.menuGroup = this.entity("a-entity", { id: "menuGroup" });
    const m = this.menuGroup;
    this.box({ position: "0 2.28 -4.02", width: 2.5, height: 1.18, depth: 0.06, color: "#2B1D17", parent: m });
    this.plane({ position: "0 2.28 -3.98", width: 2.38, height: 1.06, color: "#F7EBD2", parent: m });
    this.text({ position: "0 2.72 -3.95", value: "CARTA", width: 0.8, color: "#6B442E", parent: m, wrapCount: 20 });
    const menuItems = this.stimuli.items.filter((item) => ["comida", "bebida"].includes(item.categoria)).slice(0, 8);
    menuItems.forEach((item, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const x = -0.87 + col * 0.58;
      const y = 2.36 - row * 0.34;
      this.imagePlane({ position: `${x} ${y} -3.95`, src: item.icono, size: 0.22, parent: m });
      this.text({ position: `${x} ${y - 0.16} -3.95`, value: item.nombre, width: 0.5, color: "#3A2A20", parent: m, wrapCount: 18 });
    });
    this.menuGroup.setAttribute("visible", false);
  }

  buildCallIndicator() {
    this.callGroup = this.entity("a-entity", { id: "callIndicator", position: "0 3.15 -1.7" });
    this.plane({ position: "0 0 0", width: 1.15, height: 0.22, color: "#C94D32", parent: this.callGroup });
    this.text({ position: "0 0.005 0.01", value: "LLAMADA EN CURSO", width: 0.9, color: "#FFF6E6", parent: this.callGroup, wrapCount: 26 });
    this.callGroup.setAttribute("visible", false);
  }

  button({ id, label, position, width, height, color, textColor, parent = this.scene, onClick }) {
    const group = this.entity("a-entity", { id, position, class: "clickable" }, parent);
    const face = this.plane({ position: "0 0 0", width, height, color, parent: group });
    face.setAttribute("class", "clickable");
    this.text({
      position: "0 0 0.008",
      value: label,
      width: width * 0.86,
      height: height * 0.72,
      color: textColor,
      parent: group,
      weight: 700,
    });
    group.addEventListener("click", () => onClick?.());
    group.addEventListener("mouseenter", () => group.setAttribute("scale", "1.06 1.06 1"));
    group.addEventListener("mouseleave", () => group.setAttribute("scale", "1 1 1"));
    return group;
  }

  setCondition(condition) {
    this.condition = condition;
    const isKiosk = condition?.interfaz === "quiosco";
    this.kioskGroup?.setAttribute("visible", isKiosk);
    this.counterGroup?.setAttribute("visible", condition?.interfaz === "mostrador");
    if (!isKiosk) this.summaryGroup?.setAttribute("visible", false);
  }

  setMenuVisible(visible) {
    this.menuVisible = Boolean(visible);
    this.menuGroup?.setAttribute("visible", this.menuVisible && this.condition?.interfaz === "mostrador");
  }

  setPhase(phase, state = {}) {
    this.phase = phase;
    const isKiosk = this.condition?.interfaz === "quiosco";
    if (!isKiosk) {
      this.kioskGroup?.setAttribute("visible", false);
      return;
    }
    this.kioskGroup.setAttribute("visible", true);
    const summary = phase === "summary";
    this.summaryGroup.setAttribute("visible", summary);
    this.summaryButton.setAttribute("visible", !summary);
    for (const el of this.itemEls.values()) el.setAttribute("visible", !summary);
    for (const el of this.slotEls) el.setAttribute("visible", !summary);
    if (phase === "summary") this.renderSummary(state.selection || []);
    if (phase === "running") this.setKioskStatus("Selecciona los productos · pulsa VER RESUMEN al terminar");
    else if (phase === "summary") this.setKioskStatus("Revisa y confirma");
    else if (phase === "intro") this.setKioskStatus("Escucha el pedido");
    else if (phase === "audio" || phase === "change") this.setKioskStatus("Escuchando…");
    else if (phase === "pre_signal") this.setKioskStatus("Prepárate…");
  }

  setKioskStatus(text) {
    if (!this.kioskStatus) return;
    const cfg = this.kioskStatusConfig;
    this.kioskStatus.setAttribute("material", "src", textDataUrl(text, cfg));
    this.kioskStatus.dataset.text = text;
  }

  setSelection(selection, { summary = false } = {}) {
    this.selection = [...selection];
    this.slotEls.forEach((frame, i) => {
      const id = this.selection[i];
      const item = id ? this.items.get(id) : null;
      frame.img.setAttribute("material", "opacity", item ? 1 : 0);
      if (item) frame.img.setAttribute("material", "src", item.icono);
      frame.inner.setAttribute("material", "color", item ? "#2B1D17" : "#4A382D");
    });
    for (const [id, card] of this.itemEls) {
      const selected = this.selection.includes(id);
      card.border.setAttribute("material", "opacity", selected ? 0.9 : 0);
    }
    if (summary) this.renderSummary(selection);
  }

  renderSummary(selection) {
    this.summaryEls.forEach((img, i) => {
      const id = selection[i];
      const item = id ? this.items.get(id) : null;
      img.setAttribute("material", "opacity", item ? 1 : 0);
      if (item) img.setAttribute("material", "src", item.icono);
    });
  }

  setCallActive(active) {
    this.callActive = Boolean(active);
    this.callGroup?.setAttribute("visible", this.callActive);
  }

  /** Coordenadas de pantalla de una tarjeta, para pruebas de raycasting. */
  projectItem(id) {
    const el = this.itemEls.get(id);
    if (!el) return null;
    const cameraEl = document.querySelector("[camera]");
    const camera = cameraEl?.getObject3D("camera");
    if (!camera) return null;
    const THREE = window.AFRAME?.THREE;
    if (!THREE) return null;
    const world = new THREE.Vector3();
    el.object3D.getWorldPosition(world);
    world.project(camera);
    const rect = this.scene.canvas.getBoundingClientRect();
    return {
      x: rect.left + (world.x * 0.5 + 0.5) * rect.width,
      y: rect.top + (-world.y * 0.5 + 0.5) * rect.height,
      visible: world.z < 1,
    };
  }
}

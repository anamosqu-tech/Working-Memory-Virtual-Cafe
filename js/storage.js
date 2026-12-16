const ROWS_KEY = "cafeteriaWM.rows.v1";
const META_KEY = "cafeteriaWM.meta.v1";

export class RowStore {
  constructor(storage = globalThis.localStorage) {
    this.storage = storage;
    this.memoryRows = [];
    this.memoryMeta = null;
    this.available = true;
    try {
      const probe = "__cafeteria_probe__";
      storage.setItem(probe, "1");
      storage.removeItem(probe);
    } catch {
      this.available = false;
    }
  }

  loadRows() {
    if (!this.available) return [...this.memoryRows];
    try {
      const raw = this.storage.getItem(ROWS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  append(row) {
    const rows = this.loadRows();
    rows.push(row);
    this.memoryRows = rows;
    if (this.available) this.storage.setItem(ROWS_KEY, JSON.stringify(rows));
    return rows;
  }

  clear() {
    this.memoryRows = [];
    if (this.available) this.storage.removeItem(ROWS_KEY);
  }

  loadMeta() {
    if (!this.available) return this.memoryMeta;
    try {
      const raw = this.storage.getItem(META_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  saveMeta(meta) {
    this.memoryMeta = meta;
    if (this.available) this.storage.setItem(META_KEY, JSON.stringify(meta));
  }

  clearMeta() {
    this.memoryMeta = null;
    if (this.available) this.storage.removeItem(META_KEY);
  }

  count() {
    return this.loadRows().length;
  }
}

export function downloadText(filename, text, mime = "text/csv;charset=utf-8") {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

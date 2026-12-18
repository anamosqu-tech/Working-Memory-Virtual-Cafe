/** Reproducción de audio local y simulación de la llamada telefónica. */

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export class AudioPlayer {
  constructor() {
    this.current = null;
    this.context = null;
    this.pendingReject = null;
  }

  async unlock() {
    if (!this.context) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) this.context = new Ctx();
    }
    if (this.context?.state === "suspended") await this.context.resume();
    return this.context;
  }

  stop() {
    if (this.overlay) {
      this.overlay.pause();
      this.overlay.src = "";
      this.overlay = null;
    }
    if (this.current) {
      this.current.pause();
      this.current.src = "";
      this.current = null;
    }
    if (this.pendingReject) {
      const reject = this.pendingReject;
      this.pendingReject = null;
      reject(new DOMException("Audio detenido", "AbortError"));
    }
  }

  play(src, { volume = 1 } = {}) {
    this.stop();
    return new Promise((resolve, reject) => {
      const audio = new Audio(src);
      audio.preload = "auto";
      audio.volume = volume;
      this.current = audio;
      this.pendingReject = reject;
      let settled = false;
      const finish = (fn, value) => {
        if (settled) return;
        settled = true;
        this.pendingReject = null;
        if (this.current === audio) this.current = null;
        fn(value);
      };
      audio.addEventListener("ended", () => finish(resolve, true), { once: true });
      audio.addEventListener("error", () => finish(reject, new Error(`No se pudo reproducir ${src}`)), { once: true });
      audio.play().catch((error) => finish(reject, error));
    });
  }

  /** Duración en segundos de un archivo, sin reproducirlo. */
  duration(src) {
    return new Promise((resolve, reject) => {
      const probe = new Audio();
      probe.preload = "metadata";
      probe.addEventListener("loadedmetadata", () => {
        Number.isFinite(probe.duration) && probe.duration > 0
          ? resolve(probe.duration)
          : reject(new Error(`Duración desconocida: ${src}`));
      }, { once: true });
      probe.addEventListener("error", () => reject(new Error(`No se pudo leer ${src}`)), { once: true });
      probe.src = src;
    });
  }

  /** Reproduce sin detener el audio principal (la pregunta de la llamada). */
  playOverlay(src, { volume = 1 } = {}) {
    return new Promise((resolve, reject) => {
      const overlay = new Audio(src);
      overlay.volume = volume;
      this.overlay = overlay;
      overlay.addEventListener("ended", () => resolve(true), { once: true });
      overlay.addEventListener("error", () => reject(new Error(`No se pudo reproducir ${src}`)), { once: true });
      overlay.play().catch(reject);
    });
  }

  beep(frequency = 880, durationMs = 160) {
    if (!this.context) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = "sine";
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.35, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);
    osc.connect(gain).connect(this.context.destination);
    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.02);
  }
}

/**
 * Llamada telefónica.
 * - auto: reproduce las frases en secuencia, con pausas, en bucle.
 * - dirigida: una confederada pulsa 1-7 para lanzar cada frase en directo.
 */
export class CallSimulator {
  constructor(lines, { mode = "auto", volume = 0.85, gapMs = 1100, onLine = () => {} } = {}) {
    this.lines = lines;
    this.mode = mode;
    this.volume = volume;
    this.gapMs = gapMs;
    this.onLine = onLine;
    this.active = false;
    this.token = 0;
    this.audio = null;
  }

  async start() {
    this.stop();
    this.active = true;
    const token = ++this.token;
    if (this.mode === "dirigida") {
      this.onLine(null);
      return;
    }
    let i = 0;
    while (this.active && token === this.token) {
      await this.playLine(i);
      if (!this.active || token !== this.token) break;
      await wait(this.gapMs);
      i = (i + 1) % this.lines.length;
    }
  }

  playLine(index) {
    if (!this.lines[index]) return Promise.resolve(false);
    this.stopCurrentAudio();
    return new Promise((resolve) => {
      const audio = new Audio(this.lines[index].archivo);
      audio.preload = "auto";
      audio.volume = this.volume;
      this.audio = audio;
      this.onLine(this.lines[index]);
      let done = false;
      const finish = (value) => {
        if (done) return;
        done = true;
        if (this.audio === audio) this.audio = null;
        this.onLine(null);
        resolve(value);
      };
      audio.addEventListener("ended", () => finish(true), { once: true });
      audio.addEventListener("error", () => finish(false), { once: true });
      audio.play().catch(() => finish(false));
    });
  }

  stopCurrentAudio() {
    if (this.audio) {
      this.audio.pause();
      this.audio.src = "";
      this.audio = null;
    }
  }

  stop() {
    this.active = false;
    this.token += 1;
    this.stopCurrentAudio();
    this.onLine(null);
  }
}

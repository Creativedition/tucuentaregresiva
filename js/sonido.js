// Toca los audios ya hechos (carpeta audio/) y da la pista para el video.
export const HZ = 44100;
const ARCHIVOS = { lanzamiento: "audio/lanzamiento.mp3", ceba: "audio/ceba.mp3", fiesta: "audio/fiesta.mp3" };
const V = new URL(import.meta.url).search;
const listos = {};
export function pista(n) { // AudioBuffer a 44100
  return (listos[n] ||= (async () => { const r = await fetch(new URL("../" + ARCHIVOS[n] + V, import.meta.url)); if (!r.ok) throw new Error("audio " + r.status); const d = await r.arrayBuffer(), O = window.OfflineAudioContext || window.webkitOfflineAudioContext; return new Promise((ok, mal) => new O(2, 1, HZ).decodeAudioData(d, ok, mal)); })().catch((e) => { delete listos[n]; throw e; }));
}
export const sonido = {
  ctx: null, prendido: true, s: null, g: null, hechos: {}, inicio: 0,
  preparar() { for (const n in ARCHIVOS) pista(n).then((b) => { this.hechos[n] = b; }).catch((e) => console.warn("audio", n, e)); },
  despertar() { try { this.ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state !== "running") this.ctx.resume(); } catch (e) { console.warn("audio", e); } },
  callar(seg = 0.06) { const { s, g, ctx } = this; this.s = this.g = null; if (!s) return; try { const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + seg); s.stop(t + seg + 0.02); } catch {} },
  tocar(n, { vuelta = false, vol = 1, entra = 0 } = {}) {
    this.callar(); const b = this.hechos[n]; if (!b || !this.ctx) return false; const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; s.loop = vuelta; const v = this.prendido ? vol : 0, t = this.ctx.currentTime; this.vol = vol; if (entra) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + entra); } else g.gain.value = v; s.connect(g).connect(this.ctx.destination); s.start(); this.s = s; this.g = g; this.inicio = t; return true;
  },
  poner(si) { this.prendido = si; if (this.g) this.g.gain.setTargetAtTime(si ? this.vol : 0, this.ctx.currentTime, 0.03); },
  // Segundos que lleva sonando, contando lo que tarda en salir por la bocina.
  va() { return this.s && this.ctx.state === "running" ? this.ctx.currentTime - this.inicio - Math.min(this.ctx.outputLatency || 0, 0.25) : null; },
};

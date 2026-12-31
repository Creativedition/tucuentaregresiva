// Arma el video: repite el lanzamiento (con las mismas vueltas) y le pone el sonido.
import { limitar, lienzo, testigo, ponerFirme } from "./base.js?v=7";
import { DURA } from "./config.js?v=7";
import { pista, HZ } from "./sonido.js?v=7";
const W = 720, H = 1280, CPS = 30, BITS = 5_000_000;

// Reparte el trabajo: arma cuadros unos milisegundos y suelta la pantalla para que las luces se sigan moviendo.
const BORRADO = "se borraron los dibujos", aLaVista = () => new Promise((r) => { const f = () => { if (document.hidden) return; document.removeEventListener("visibilitychange", f); setTimeout(r, 700); }; document.addEventListener("visibilitychange", f); f(); });
const cuadro = () => new Promise((r) => { if (document.hidden) { const m = new MessageChannel(); m.port1.onmessage = () => { m.port1.close(); r(); }; m.port2.postMessage(0); } else requestAnimationFrame(() => setTimeout(r, 0)); });

// Camino 1: convierte cuadro por cuadro. Da MP4, el que aceptan WhatsApp y los demás.
async function porCuadros(vuelo, audio, avisar, cancelado) {
  if (typeof VideoEncoder === "undefined") throw new Error("sin VideoEncoder");
  const B = await import("mediabunny"), op = { width: W, height: H, bitrate: BITS }, son = { numberOfChannels: 2, sampleRate: HZ, bitrate: 128000 };
  let vc = null, ac = null, mp4 = true;
  if (await B.canEncodeVideo("avc", op)) vc = "avc"; else { mp4 = false; for (const q of ["vp9", "vp8"]) if (!vc && (await B.canEncodeVideo(q, op))) vc = q; }
  if (!vc) throw new Error("sin códec de video");
  if (audio) {
    const puede = (q) => B.canEncodeAudio(q, son).catch(() => false);
    if (mp4) { if (!(await puede("aac"))) { try { (await import("../vendor/mediabunny-aac-encoder.min.js")).registerAacEncoder(); } catch (e) { console.warn("aac", e); } } if (await puede("aac")) ac = "aac"; }
    else if (await puede("opus")) ac = "opus";
  }
  const c = lienzo(W, H), x = c.getContext("2d", { alpha: false }), out = new B.Output({ format: mp4 ? new B.Mp4OutputFormat({ fastStart: "in-memory" }) : new B.WebMOutputFormat(), target: new B.BufferTarget() });
  const vs = new B.CanvasSource(c, { codec: vc, bitrate: BITS, keyFrameInterval: 2 }); out.addVideoTrack(vs, { frameRate: CPS });
  let as = null; if (ac) { as = new B.AudioBufferSource({ codec: ac, bitrate: 128000 }); out.addAudioTrack(as); }
  try {
    await out.start(); if (as) { await as.add(audio); as.close(); }
    const n = Math.round(DURA * CPS), siguen = testigo(); let ini = performance.now();
    for (let k = 0; k < n; k++) { if (cancelado()) throw new Error("cancelado"); vuelo.pintar(x, k / CPS); if ((k % 20 === 19 || k === n - 1) && (!siguen() || !vuelo.sano())) throw new Error(BORRADO); await vs.add(k / CPS, 1 / CPS); if (performance.now() - ini > 26) { avisar(k / n); await cuadro(); ini = performance.now(); } }
    vs.close(); await out.finalize();
  } catch (e) { await out.cancel().catch(() => {}); throw e; }
  return { blob: new Blob([out.target.buffer], { type: mp4 ? "video/mp4" : "video/webm" }), ext: mp4 ? "mp4" : "webm" };
}

// Camino 2: para navegadores más viejos, graba el lienzo mientras se reproduce.
async function grabando(vuelo, audio, avisar, cancelado) {
  if (typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream) throw new Error("sin grabadora");
  const tipo = ["video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find((q) => MediaRecorder.isTypeSupported(q)); if (!tipo) throw new Error("sin formato");
  const c = lienzo(W, H), x = c.getContext("2d", { alpha: false }); vuelo.pintar(x, 0); const flujo = c.captureStream(CPS); let ctx = null, s = null;
  if (audio) try { ctx = new (window.AudioContext || window.webkitAudioContext)(); await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 400))]); s = ctx.createBufferSource(); s.buffer = audio; const d = ctx.createMediaStreamDestination(); s.connect(d); d.stream.getAudioTracks().forEach((q) => flujo.addTrack(q)); } catch (e) { console.warn("audio", e); }
  const g = new MediaRecorder(flujo, { mimeType: tipo, videoBitsPerSecond: BITS }), partes = []; g.ondataavailable = (e) => e.data.size && partes.push(e.data);
  const fin = new Promise((ok, mal) => { g.onstop = ok; g.onerror = (e) => mal(e.error || new Error("grabadora")); }); g.start(1000); s?.start();
  await new Promise((ok, mal) => { const ini = performance.now(), paso = (ya) => { if (cancelado()) { try { g.stop(); } catch {} return mal(new Error("cancelado")); } const t = Math.max(0, (ya - ini) / 1000); vuelo.pintar(x, Math.min(t, DURA)); avisar(t / DURA); if (t >= DURA) ok(); else requestAnimationFrame(paso); }; requestAnimationFrame(paso); });
  g.stop(); await fin; ctx?.close(); const mp4 = tipo.startsWith("video/mp4"); return { blob: new Blob(partes, { type: mp4 ? "video/mp4" : "video/webm" }), ext: mp4 ? "mp4" : "webm" };
}

export async function hacerVideo(vuelo, ruta, avisar = () => {}, cancelado = () => false) {
  const audio = await pista("lanzamiento").catch((e) => { console.warn("video sin audio", e); return null; }), va = (p) => avisar(limitar(p, 0, 1)), nuevo = () => vuelo.copia(H, ruta);
  for (let vez = 1; ; vez++) try { return await porCuadros(nuevo(), audio, va, cancelado); }
  catch (e) { if (cancelado()) throw e; if (e.message === BORRADO && vez < 12) { await aLaVista(); if (cancelado()) throw e; ponerFirme(); vuelo.repintar(true); va(0); continue; } console.warn("cuadro por cuadro no se pudo:", e); return grabando(nuevo(), audio, va, cancelado); }
}

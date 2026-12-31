// Tu cuenta regresiva: nombre → decorar → plataforma → vuelo con el dedo → estallido → video.
import { limitar, lienzo, testigo, alBorrarse, ponerFirme } from "./base.js?v=7";
import { APP, NUEVO, VIEJO, TEXTO, LIBRE, ESTALLA, ANIO, CIERRE, DURA } from "./config.js?v=7";
import { FIGURAS, ADORNOS, TEMAS, FUEGOS, LUCES, dibujarCohete, ponerCohete } from "./cohete.js?v=7";
import { TIPOS, METALES, BRILLOS, cargar } from "./letras.js?v=7";
import { Vuelo, Ruta, FIN_VUELO, ANCHO } from "./escena.js?v=7";
import { sonido, pista } from "./sonido.js?v=7";
import { hacerVideo } from "./video.js?v=7";
import { leer, guardar, leerArchivo, guardarArchivo } from "./guardado.js?v=7";

const $ = (s) => document.querySelector(s), body = document.body, tela = $("#lienzo"), c = tela.getContext("2d", { alpha: false });
const nuevo = (t, p = {}, ...h) => { const n = Object.assign(document.createElement(t), p); n.append(...h); return n; };
const alAzar = (l) => l[Math.floor(Math.random() * l.length)];
const PAGINA = location.origin + location.pathname.replace(/index\.html$/, ""), CORTA = PAGINA.replace(/^https?:\/\//, "").replace(/\/$/, "");
const limpio = (t, n) => t.replace(/\s+/g, " ").trimStart().slice(0, n);

// ——— Diseño guardado, revisado pieza por pieza por si viene de otra versión ———
const esColor = (x) => typeof x === "string" && /^#[0-9a-f]{6}$/i.test(x), lista = (l, base) => base.map((b, i) => (esColor(l?.[i]) ? l[i] : b)), de = (v, l, b) => (l.includes(v) ? v : b);
function revisar(d = {}) {
  d ||= {}; const L = d.letra || {};
  return { figura: de(d.figura, FIGURAS.map((f) => f.id), "varilla"), adorno: de(d.adorno, ADORNOS.map((a) => a[0]), "liso"), colores: lista(d.colores, TEMAS[0][1]), fuego: lista(d.fuego, FUEGOS[0][1]), energia: esColor(d.energia) ? d.energia : "#2f8cff", luces: lista(d.luces, LUCES[0][1]),
    letra: { tipo: de(L.tipo, TIPOS.map((t) => t.id), "pincel"), metal: METALES[L.metal] ? L.metal : 0, brillo: esColor(L.brillo) ? L.brillo : BRILLOS[0] } };
}
let nombre = limpio(leer("nombre") || "", 26).trim(), diseno = revisar(leer("diseno")), texto = leer("texto") ?? TEXTO, modo = "inicio", hoja = "cohete", vuelta = 0, video = null;
const mostrado = () => nombre || "Tu nombre";

// ——— Pantalla ———
let alto = 1280, escala = 1, libre = 700; const vuelo = new Vuelo({ diseno, nombre: mostrado(), texto, alto, direccion: CORTA });
function medir() {
  const w = tela.clientWidth || 390, h = tela.clientHeight || 800, dpr = Math.min(window.devicePixelRatio || 1, 720 / w > 1 ? 720 / w : 1.5); alto = limitar((ANCHO * h) / w, 900, 1800);
  const tw = Math.round(w * dpr), th = Math.round(h * dpr); if (tela.width !== tw || tela.height !== th) { tela.width = tw; tela.height = th; } escala = tela.width / ANCHO; vuelo.H = alto; libre = ((h - $("#panel").offsetHeight) * ANCHO) / w;
}
let pendiente = 0; const refrescar = () => { cancelAnimationFrame(pendiente); pendiente = requestAnimationFrame(() => { vuelo.cambiar(diseno, mostrado(), texto); body.style.setProperty("--aura", diseno.energia); }); };
function ponerModo(m) { modo = m; body.dataset.modo = m; $("#cebado").hidden = m !== "ceba" || !juego?.listo; $("#armando").hidden = m !== "fiesta"; if (m !== "final") { $("#final").hidden = true; $("#video").pause(); } if (m !== "vuelo") $("#dedo").classList.remove("ver"); medir(); }

// ——— Panel para decorar ———
const PALETA = ["#ffffff", "#c9d3e3", "#5b6478", "#1b1730", "#c81e3a", "#ff5a1f", "#ffb01f", "#ffe45c", "#7ed957", "#0b7a45", "#12c2b0", "#29a8ff", "#1746e0", "#6a35c9", "#c25bff", "#ff62ae"];
const NEON = ["#ff2bd6", "#ff2f6d", "#ff5a1f", "#ffb400", "#fff21a", "#b4ff1a", "#2bff6b", "#19ffb2", "#16f2ff", "#2b9bff", "#5a4dff", "#a83bff", "#ff8ae2", "#ffffff"];
const HOJAS = [["cohete", "Cohete"], ["colores", "Colores"], ["fuego", "Fuego"], ["luces", "Luces"], ["letras", "Letras"]], pintores = [];
const cambio = () => { guardar("diseno", diseno); refrescar(); pintores.forEach((f) => f()); };
const marcar = (b, si) => b.setAttribute("aria-pressed", String(!!si));
function opciones(padre, l, leer_, poner, armar) { l.forEach((x, i) => { const b = nuevo("button", { type: "button" }); armar(b, x, i); b.onclick = () => { poner(x, i); cambio(); }; pintores.push(() => marcar(b, leer_(x, i))); padre.append(b); }); }
// Muestras de combinaciones ya hechas
function combinaciones(l, leer_, poner) { const t = nuevo("div", { className: "tiras" }); opciones(t, l, (x) => leer_() === x[1].join(), (x) => poner([...x[1]]), (b, x) => { const i = nuevo("i"); x[1].forEach((q) => { const s = nuevo("b"); s.style.background = q; i.append(s); }); b.append(i, x[0]); }); return t; }
// Partes + paleta: se elige la parte y luego su color
function partes(l, paleta) {
  let cual = 0; const p = nuevo("div", { className: "partes" }), q = nuevo("div", { className: "paleta" }), otro = nuevo("input", { type: "color", ariaLabel: "Elegir otro color" });
  l.forEach(([n, lee], i) => { const m = nuevo("i"), b = nuevo("button", { type: "button" }, m, n); b.onclick = () => { cual = i; pintores.forEach((f) => f()); }; pintores.push(() => { marcar(b, cual === i); m.style.background = lee(); }); p.append(b); });
  paleta.forEach((x) => { const b = nuevo("button", { type: "button", ariaLabel: `Color ${x}` }); b.style.background = x; b.onclick = () => { l[cual][2](x); cambio(); }; pintores.push(() => marcar(b, l[cual][1]().toLowerCase() === x)); q.append(b); });
  otro.oninput = () => { l[cual][2](otro.value); cambio(); }; pintores.push(() => { otro.value = l[cual][1](); }); q.append(nuevo("label", {}, "Otro", otro)); const caja = nuevo("div"); if (l.length > 1) caja.append(p); caja.append(q); return caja;
}
const de3 = (k, ns) => ns.map((n, i) => [n, () => diseno[k][i], (x) => { diseno[k][i] = x; }]);
function muestra(d) { const L = lienzo(150, 210), x = L.getContext("2d"); x.translate(75, 158); x.scale(0.27, 0.27); ponerCohete(x, dibujarCohete(d, String(VIEJO), 0.6)); return L; }
function armarPanel() {
  const ps = $(".pestanas"), hs = $(".hojas"), h3 = (t) => nuevo("h3", { textContent: t }), H = {};
  HOJAS.forEach(([id, n], i) => { const b = nuevo("button", { type: "button", role: "tab", id: "t-" + id, textContent: n }); b.setAttribute("aria-controls", "p-" + id); b.onclick = () => verHoja(id); b.onkeydown = (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { const [k] = HOJAS[(i + s + HOJAS.length) % HOJAS.length]; verHoja(k); $("#t-" + k).focus(); } }; ps.append(b); H[id] = nuevo("div", { id: "p-" + id, role: "tabpanel" }); H[id].setAttribute("aria-labelledby", "t-" + id); hs.append(H[id]); });
  { const f = nuevo("div", { className: "rejilla" }); opciones(f, FIGURAS, (x) => diseno.figura === x.id, (x) => { diseno.figura = x.id; }, (b, x) => { const pon = () => { b.replaceChildren(muestra({ ...diseno, figura: x.id }), x.n); }; pon(); let k = ""; pintores.push(() => { const q = diseno.colores.join() + diseno.adorno + repuestos; if (q !== k && hoja === "cohete") { k = q; pon(); } }); });
    const a = nuevo("div", { className: "rejilla" }); a.style.setProperty("--c", 4); opciones(a, ADORNOS, (x) => diseno.adorno === x[0], (x) => { diseno.adorno = x[0]; }, (b, x) => b.append(x[1]));
    H.cohete.append(f, h3("Adornos"), a); }
  H.colores.append(combinaciones(TEMAS, () => diseno.colores.join(), (x) => { diseno.colores = x; }), partes(de3("colores", ["Papel", "Punta", "Mecate", "2026", "Varilla"].map((x) => (x === "2026" ? String(VIEJO) : x))), PALETA));
  H.fuego.append(combinaciones(FUEGOS, () => diseno.fuego.join(), (x) => { diseno.fuego = x; }), partes([...de3("fuego", ["Orilla", "Llama", "Centro"]), ["Energía", () => diseno.energia, (x) => { diseno.energia = x; }]], PALETA));
  H.luces.append(h3("Los 3 colores con que estalla"), combinaciones(LUCES, () => diseno.luces.join(), (x) => { diseno.luces = x; }), partes(de3("luces", ["Luz 1", "Luz 2", "Luz 3"]), NEON));
  { const t = nuevo("div", { className: "rejilla tipos" }); opciones(t, TIPOS, (x) => diseno.letra.tipo === x.id, (x) => { diseno.letra.tipo = x.id; cargar(x.id).then(() => { vuelo.kLetras = ""; refrescar(); }); }, (b, x) => { b.append(x.n); b.style.fontFamily = `"${x.fam}"`; b.style.fontWeight = x.p || 400; });
    const m = nuevo("div", { className: "tiras" }); opciones(m, METALES, (x, i) => diseno.letra.metal === i, (x, i) => { diseno.letra.metal = i; }, (b, x) => { const i = nuevo("i"); i.style.background = `linear-gradient(${x[1][0]}, ${x[1][1]} 45%, ${x[1][2]} 52%, ${x[1][3]} 70%, ${x[1][4]})`; b.append(i, x[0]); });
    const a = nuevo("textarea", { maxLength: 70, value: texto, ariaLabel: "Mensaje que sale después de tu nombre" }); a.oninput = () => { texto = limpio(a.value, 70); guardar("texto", texto === TEXTO ? null : texto); refrescar(); }; a.onblur = () => { texto = texto.trim() || TEXTO; a.value = texto; guardar("texto", texto === TEXTO ? null : texto); refrescar(); };
    H.letras.append(t, h3("Metal"), m, h3("Brillo de la orilla"), partes([["Brillo", () => diseno.letra.brillo, (x) => { diseno.letra.brillo = x; }]], [...new Set([...BRILLOS, ...NEON])].slice(0, 16)), h3("Mensaje después de tu nombre"), a); }
  verHoja("cohete");
}
function verHoja(id) { hoja = id; HOJAS.forEach(([k]) => { const si = k === id; $("#t-" + k).setAttribute("aria-selected", si); $("#t-" + k).tabIndex = si ? 0 : -1; $("#p-" + k).hidden = !si; }); $(".hojas").scrollTop = 0; pintores.forEach((f) => f()); }
function sorpresa() { diseno = revisar({ figura: alAzar(FIGURAS).id, adorno: alAzar(ADORNOS)[0], colores: alAzar(TEMAS)[1], fuego: alAzar(FUEGOS)[1], energia: alAzar(NEON), luces: alAzar(LUCES)[1], letra: { tipo: alAzar(TIPOS).id, metal: Math.floor(Math.random() * METALES.length), brillo: alAzar(BRILLOS) } }); diseno = structuredClone(diseno); cambio(); cargar(diseno.letra.tipo).then(() => { vuelo.kLetras = ""; refrescar(); }); }

// Si el celular borró los dibujos guardados, los vuelve a hacer. Al regresar a la página los hace siempre, y revisa otra vez al ratito.
let repuestos = 0, recuperados = 0, revisado = 0, siguen = testigo(), relojRepuesto = 0;
function reponer() { clearTimeout(relojRepuesto); if (document.hidden) return; repuestos++; if (!siguen() || !vuelo.sano()) { ponerFirme(); recuperados++; } vuelo.repintar(modo !== "inicio" && modo !== "taller"); siguen = testigo(); pintores.forEach((f) => f()); }
alBorrarse(() => { clearTimeout(relojRepuesto); ponerFirme(); relojRepuesto = setTimeout(reponer, 150); });
const revisarDibujos = () => { if (recuperados < 9 && !document.hidden && (!siguen() || !vuelo.sano())) reponer(); };

// ——— Vuelo ———
let juego = null; // { t, ruta, dedo, x0, id, soltado }
function aPlataforma() { sonido.despertar(); sonido.callar(); vuelta++; juego = null; vuelo.ruta = new Ruta(); vuelo.d = diseno; vuelo.nombre = mostrado(); vuelo.texto = texto; vuelo.semilla = Math.floor(Math.random() * 1e9); vuelo.repintar(true, true); siguen = testigo(); if (!vuelo.sano()) { ponerFirme(); recuperados++; vuelo.repintar(true, true); } ponerModo("rampa"); invitar(); try { if (history.state?.lugar !== "rampa") history.pushState({ lugar: "rampa" }, ""); } catch {} }
function invitar() { // si el sonido todavía viene en camino, lo dice; igual se puede lanzar
  const yo = vuelta, di = () => pistaTexto("Deja el dedo para encenderlo", "Sin soltar, muévelo a los lados para girarlo"); if (sonido.hechos.lanzamiento) return di();
  pistaTexto("Preparando el sonido…"); Promise.race([pista("lanzamiento").then((b) => { sonido.hechos.lanzamiento = b; }), new Promise((ok) => setTimeout(ok, 6000))]).catch(() => {}).then(() => yo === vuelta && modo === "rampa" && di());
}
function pistaTexto(a, b = "") { const p = $("#pista"); p.replaceChildren(a); if (b) p.append(nuevo("small", { textContent: b })); p.style.opacity = a ? 1 : 0; }
let vela = null; async function pantallaPrendida() { try { if (!vela || vela.released) vela = await navigator.wakeLock?.request("screen"); } catch { vela = null; } }
function encender(x, id) {
  if (modo !== "rampa") return; revisarDibujos(); sonido.despertar(); vuelta++; juego = { ini: performance.now(), t: 0, ruta: new Ruta(), dedo: 0, x0: x, id, dichos: 0 }; vuelo.ruta = juego.ruta; ponerModo("vuelo"); pistaTexto("¡No lo sueltes!"); sonido.tocar("lanzamiento"); navigator.vibrate?.([30, 40, 40, 30, 60, 20, 90]); pantallaPrendida();
}
const mover = (x) => { if (juego) juego.dedo = limitar((x - juego.x0) / (tela.clientWidth * 0.26), -1, 1); };
function soltar() {
  const j = juego; if (!j || modo !== "vuelo" || j.t >= LIBRE) { $("#dedo").classList.remove("ver"); return; }
  if (j.t < 0.22) { sonido.callar(); juego = null; vuelo.ruta = new Ruta(); ponerModo("rampa"); pistaTexto("Déjalo presionado", "Mantén el dedo hasta que llegue al 1"); return; } // fue solo un toque
  const yo = vuelta; j.ceba = performance.now(); ponerModo("ceba"); pistaTexto(""); if (!sonido.tocar("ceba")) sonido.callar(); navigator.vibrate?.([60, 90, 60, 90, 220]);
  setTimeout(() => { if (yo !== vuelta) return; j.listo = true; $("#cebado").hidden = false; $("#reintentar").focus({ preventScroll: true }); }, 1700);
}
function reloj(j, ya) { // el tiempo lo lleva el audio; la pantalla lo sigue suavecito
  let t = (ya - j.ini) / 1000; const a = sonido.va(); if (!j.solo && a !== null && a > 0.05 && a < DURA - 0.4) { const d = a - t; j.ini -= (Math.abs(d) > 0.12 ? d : d * 0.06) * 1000; t = (ya - j.ini) / 1000; } return Math.max(j.t, t);
}
async function grabar(j) { // el video se arma mientras siguen las luces
  const yo = vuelta, no = () => yo !== vuelta; guardarArchivo("video", null); video = null; let v = null, falla = null;
  try { v = await hacerVideo(vuelo, j.ruta.p, (p) => { if (no()) return; $(".barra i").style.transform = `scaleX(${p})`; $("#por").textContent = Math.round(p * 100) + "%"; }, no); } catch (e) { falla = e; }
  if (no()) return; const falta = CIERRE + 0.6 - j.t; if (falta > 0) await new Promise((r) => setTimeout(r, falta * 1000)); if (no()) return;
  if (falla) { console.warn("video", falla); verFinal(null, "Este navegador no pudo armar el video. Abre la página en Chrome o Safari y lánzalo otra vez."); return; }
  v.nombre = nombre; v.anio = NUEVO; guardarArchivo("video", v); verFinal(v);
}
let antes = 0, lento = 16;
function cuidar(ms) { if (ms > 250) return; lento += (ms - lento) * 0.05; if (lento > 27 && vuelo.q > 0.45) { vuelo.q -= 0.08; lento = 20; } } // si el celular se atora, menos chispas (el video siempre lleva todas)
function cuadro(ya) {
  requestAnimationFrame(cuadro); if (modo === "final" || document.hidden) return; const t = ya / 1000; if (modo === "inicio" && ya - antes < 30) return; cuidar(ya - antes); antes = ya;
  if (ya - revisado > (modo === "vuelo" ? 700 : 1500)) { revisado = ya; revisarDibujos(); } // un vistazo: si falta el cohete, lo vuelve a pintar
  c.setTransform(escala, 0, 0, tela.height / alto, 0, 0);
  if (modo === "inicio") vuelo.taller(c, t, alto * 0.62); else if (modo === "taller") vuelo.taller(c, t, libre, hoja); else if (modo === "rampa") vuelo.rampa(c, t);
  else if (modo === "ceba") vuelo.cebar(c, juego.t, (performance.now() - juego.ceba) / 1000);
  else if (modo === "vuelo" || modo === "fiesta") {
    const j = juego; j.t = reloj(j, performance.now()); if (j.t < FIN_VUELO + 0.1) j.ruta.hasta(j.t + 0.05, j.dedo);
    if (modo === "vuelo") { if (j.dichos === 0 && j.t > 2.4) { j.dichos = 1; pistaTexto(""); } if (j.dichos === 1 && j.t > LIBRE) { j.dichos = 2; pistaTexto("¡Ya va solo!"); $("#dedo").classList.remove("ver"); } if (j.t >= FIN_VUELO) { pistaTexto(""); ponerModo("fiesta"); $("#armando").hidden = true; navigator.vibrate?.(0); } }
    if (modo === "fiesta" && !j.video && j.t > ANIO + 0.7) { j.video = true; $("#armando").hidden = false; $(".barra i").style.transform = "scaleX(0)"; $("#por").textContent = "0%"; grabar(j); } if (j.t > ESTALLA && !j.trueno) { j.trueno = true; navigator.vibrate?.([260, 60, 120]); }
    const seguir = CIERRE - 0.35; if (j.t < seguir) vuelo.pintar(c, j.t); else { if (!j.sigue) { j.sigue = j.t; } vuelo.sinFin(c, j.t, j.t - j.sigue); if (!j.solo && j.t > DURA - 0.2) { j.solo = true; j.ini = performance.now() - j.t * 1000; sonido.tocar("fiesta", { vuelta: true, vol: 0.55, entra: 0.8 }); } }
  }
}

// ——— Final: video y compartir ———
function avisar(t) { $("#aviso").textContent = t; $("#aviso").hidden = !t; }
let url = "";
function verFinal(v, falla = "") {
  sonido.callar(0.5); video = v; const e = $("#video"); ponerModo("final"); $("#titulo-final").textContent = v ? `Así recibió ${v.nombre} su ${v.anio}` : "¡Qué lanzamiento!"; avisar(falla || (v.ext !== "mp4" ? "Tu navegador hizo el video en formato WebM. Si WhatsApp no lo acepta, abre la página en Chrome o Safari." : "")); $("#compartir").hidden = $("#bajar").hidden = !v; e.hidden = !v;
  if (v) { URL.revokeObjectURL(url); url = URL.createObjectURL(v.blob); e.src = url; e.muted = !sonido.prendido; e.play().catch(() => {}); } $("#final").hidden = false; $("#final").scrollTop = 0; vela?.release?.().catch(() => {}); revisarUltimo();
}
let relojRecado = 0;
function recado(t) { const r = $("#recado"); r.textContent = t; r.classList.add("ver"); clearTimeout(relojRecado); relojRecado = setTimeout(() => r.classList.remove("ver"), 4200); }
const mensaje = () => `Así recibió ${video.nombre} su ${video.anio} 🚀🎆 Lanza tu cohete en ${APP}: ${PAGINA}`, archivo = () => `feliz-${video.anio}.${video.ext}`;
function descargar(blob, n) { const u = URL.createObjectURL(blob), a = nuevo("a", { href: u, download: n }); body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
async function copiar(t) { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } }
async function compartir() {
  const f = new File([video.blob], archivo(), { type: video.blob.type });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], text: mensaje() }); return; } catch (e) { if (e.name === "AbortError") return; console.warn("compartir", e); } }
  descargar(video.blob, archivo()); recado((await copiar(mensaje())) ? "Se descargó y copié el mensaje con la página: pégalo al mandarlo." : "Se descargó. Mándalo desde tu galería.");
}
async function mandarPagina() { if (navigator.share) { try { await navigator.share({ title: APP, text: `Lanza tu cohete y recibe el ${NUEVO} 🚀`, url: PAGINA }); return; } catch (e) { if (e.name === "AbortError") return; } } recado((await copiar(PAGINA)) ? "Listo, copié la dirección de la página." : PAGINA); }
async function revisarUltimo() { const v = await leerArchivo("video"); document.querySelectorAll("[data-ultimo]").forEach((b) => { b.hidden = !v?.blob; }); }
function aTaller() { vuelta++; juego = null; sonido.callar(); vuelo.ruta = new Ruta(); pistaTexto(""); ponerModo(nombre ? "taller" : "inicio"); revisarUltimo(); }

// ——— Arranque ———
$("#nombre").value = nombre; $("#nombre").oninput = (e) => { nombre = limpio(e.target.value, 26).trim(); guardar("nombre", nombre); refrescar(); };
$("#inicio").onsubmit = (e) => { e.preventDefault(); if (!nombre) { $("#nombre").value = ""; $("#nombre").focus(); return; } $("#nombre").blur(); sonido.despertar(); aTaller(); };
$("#sorpresa").onclick = sorpresa; $("#lanzar").onclick = $("#reintentar").onclick = $("#otra").onclick = aPlataforma; $("#cebado-editar").onclick = $("#editar").onclick = $("#cerrar-final").onclick = aTaller;
$("#volver").onclick = () => { if (modo === "taller") { ponerModo("inicio"); revisarUltimo(); } else aTaller(); };
$("#compartir").onclick = compartir; $("#bajar").onclick = () => { descargar(video.blob, archivo()); recado("Descargando tu video…"); }; $("#enlace").onclick = mandarPagina;
document.querySelectorAll("[data-ultimo]").forEach((b) => { b.onclick = async () => { const v = await leerArchivo("video"); if (v?.blob) { vuelta++; verFinal(v); } }; });
{ sonido.prendido = leer("sonido") !== false; const b = $("#sonido"), p = () => marcar(b, sonido.prendido); b.onclick = () => { sonido.poner(!sonido.prendido); guardar("sonido", sonido.prendido); p(); }; p(); }
const dedo = (e) => { const r = $("#app").getBoundingClientRect(); $("#dedo").style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`; };
tela.addEventListener("pointerdown", (e) => { if (modo !== "rampa" || e.isPrimary === false || e.button) return; e.preventDefault(); try { tela.setPointerCapture(e.pointerId); } catch {} encender(e.clientX, e.pointerId); dedo(e); $("#dedo").classList.add("ver"); });
tela.addEventListener("pointermove", (e) => { if (juego && e.pointerId === juego.id && modo === "vuelo") { mover(e.clientX); dedo(e); } });
for (const q of ["pointerup", "pointercancel"]) tela.addEventListener(q, (e) => { if (juego && e.pointerId === juego.id) soltar(); });
$("#app").addEventListener("contextmenu", (e) => { if (modo === "rampa" || modo === "vuelo") e.preventDefault(); }); for (const q of ["touchstart", "touchmove"]) tela.addEventListener(q, (e) => { if ((modo === "rampa" || modo === "vuelo") && e.cancelable) e.preventDefault(); }, { passive: false });
{ const b = $("#encender"), si = (e) => e.key === " " || e.key === "Enter"; b.onkeydown = (e) => { if (si(e)) { e.preventDefault(); if (!e.repeat) encender(0, "tecla"); } else if (juego && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); juego.dedo = e.key === "ArrowLeft" ? -1 : 1; } }; b.onkeyup = (e) => { if (si(e)) { e.preventDefault(); soltar(); } else if (juego && /^Arrow/.test(e.key)) juego.dedo = 0; }; b.onblur = () => { if (juego?.id === "tecla") soltar(); }; }
document.addEventListener("visibilitychange", () => { if (!document.hidden) { reponer(); setTimeout(revisarDibujos, 900); return; } if (modo === "vuelo") soltar(); sonido.callar(); });
addEventListener("popstate", () => { if (modo === "rampa" || modo === "vuelo" || modo === "ceba" || modo === "fiesta" || modo === "final") aTaller(); });
addEventListener("resize", medir); new ResizeObserver(medir).observe($("#panel"));

// ——— Ajustes: la versión sale de la dirección con que index.html pidió este archivo ———
const VERSION = +new URL(import.meta.url).searchParams.get("v");
async function verAjustes() {
  const d = $("#ajustes"), nota = $("#hay-nueva"), b = $("#actualizar"); $("#version").textContent = `Versión ${VERSION}${recuperados ? ` · dibujos recuperados: ${recuperados}` : ""}`; nota.textContent = "Revisando si hay una más nueva…"; b.hidden = true; b.disabled = false; if (!d.open) d.showModal();
  try { if (navigator.onLine === false) throw 0; const r = await fetch("./index.html", { cache: "no-store" }), ultima = +/app\.js\?v=(\d+)/.exec(await r.text())[1]; b.hidden = ultima <= VERSION; nota.textContent = b.hidden ? "Tienes la más nueva." : `Ya salió la versión ${ultima}. Tu cohete y tu video se quedan guardados.`; }
  catch { nota.textContent = "No pude revisar si hay una más nueva. Checa tu internet."; }
}
async function actualizar() { $("#actualizar").disabled = true; $("#hay-nueva").textContent = "Actualizando…"; try { await (await navigator.serviceWorker?.getRegistration())?.update(); } catch {} try { await fetch("./", { cache: "reload" }); } catch {} location.reload(); } // no borra nada guardado
document.querySelectorAll("[data-ajustes]").forEach((b) => { b.onclick = verAjustes; }); $("#actualizar").onclick = actualizar; $("#ajustes-cerrar").onclick = () => $("#ajustes").close(); $("#ajustes").onclick = (e) => { if (e.target === $("#ajustes")) $("#ajustes").close(); };

if (new URLSearchParams(location.search).has("firme")) { ponerFirme(); vuelo.repintar(); } // para probar
armarPanel(); medir(); body.style.setProperty("--aura", diseno.energia); revisarUltimo(); requestAnimationFrame(cuadro); sonido.preparar();
Promise.all([document.fonts.load('60px "Anton"', "0123456789"), document.fonts.load('700 40px "Saira Condensed"'), document.fonts.load('500 40px "Saira Condensed"'), cargar(diseno.letra.tipo), cargar("pincel")]).catch(() => {}).then(() => { vuelo.kCohete = vuelo.kLetras = ""; vuelo.cifras = {}; refrescar(); });

// El cohete: figuras, adornos y colores. Se dibuja una vez en un lienzo aparte y luego solo se mueve.
import { TAU, azar, lienzo, claro, oscuro, mezclaColor, luz, alfa, limitar } from "./base.js?v=1";

export const TINTA = "#0a0614";
const ESC = 2, IZQ = 250, ARRIBA = 640, ABAJO = 360; // la punta queda en y = -600 y la tobera en y = 0

// cuerpo: [y, medio ancho] de la punta a la tobera. punta: hasta dónde llega el color de la punta.
// alas: contornos del lado derecho (se repiten en espejo). frente: aleta de en medio.
export const FIGURAS = [
  { id: "lanza", n: "Lanza", punta: -430, ventana: -350, cuerpo: [[-600, 0], [-560, 15], [-480, 38], [-380, 53], [-240, 58], [-110, 52], [-40, 40], [0, 32]],
    alas: [[[40, -250], [92, -170], [196, 40], [110, -8], [82, 22], [46, -60]], [[36, -470], [78, -420], [104, -350], [54, -392]]], frente: [[0, -200], [15, -120], [0, 34], [-15, -120]], placas: [-240, -150] },
  { id: "clasico", n: "Clásico", punta: -430, ventana: -335, cuerpo: [[-600, 0], [-585, 18], [-530, 50], [-430, 88], [-310, 104], [-190, 98], [-80, 70], [-30, 50], [0, 42]],
    alas: [[[78, -190], [150, -120], [186, -10], [176, 62], [140, 4], [58, -50]]], frente: [[0, -170], [18, -90], [14, 44], [-14, 44], [-18, -90]], placas: [-170] },
  { id: "coheton", n: "Cohetón", punta: -420, ventana: 0, vara: true, cuerpo: [[-600, 0], [-420, 96], [-420.1, 72], [-60, 72], [-40, 60], [0, 50]],
    alas: [], placas: [-400, -92], papel: true },
  { id: "aguila", n: "Águila", punta: -445, ventana: -340, cuerpo: [[-600, 0], [-570, 24], [-520, 34], [-430, 60], [-320, 68], [-180, 60], [-60, 46], [0, 38]],
    alas: [[[50, -330], [120, -350], [226, -262], [150, -262], [206, -196], [132, -206], [176, -138], [108, -156], [130, -92], [48, -150]], [[42, -120], [120, -40], [138, 50], [84, 8], [40, -40]]], frente: [[0, -230], [14, -130], [0, 10], [-14, -130]], placas: [-190] },
  { id: "titan", n: "Titán", punta: -470, ventana: -400, cuerpo: [[-600, 0], [-580, 30], [-530, 60], [-470, 74], [-300, 78], [-120, 78], [-50, 64], [0, 56]],
    alas: [[[126, -80], [190, 0], [196, 66], [128, 20]]], tanques: true, frente: [[0, -140], [16, -70], [12, 36], [-12, 36], [-16, -70]], placas: [-300, -140] },
  { id: "dragon", n: "Dragón", punta: -410, ventana: -330, cuerpo: [[-600, 0], [-575, 12], [-545, 40], [-480, 50], [-430, 78], [-330, 84], [-200, 66], [-90, 58], [0, 40]],
    alas: [[[40, -500], [96, -560], [118, -640], [130, -540], [98, -462], [62, -440]], [[62, -260], [150, -300], [210, -200], [168, -196], [190, -130], [140, -140], [150, -70], [60, -140]], [[44, -110], [110, -30], [150, 74], [92, 30], [66, 48], [40, -20]]], frente: [[0, -240], [17, -200], [6, -170], [17, -130], [6, -100], [15, -60], [0, 20], [-15, -60], [-6, -100], [-17, -130], [-6, -170], [-17, -200]], placas: [-120] },
];

export const ADORNOS = [["liso", "Liso"], ["franjas", "Franjas"], ["rayo", "Rayo"], ["flamas", "Flamas"], ["estrellas", "Estrellas"], ["escamas", "Escamas"], ["cometa", "Cometas"], ["zigzag", "Zigzag"]];

// Colores del cohete: cuerpo, punta, alas, detalle.
export const TEMAS = [
  ["Armadura", ["#e9edf5", "#c81e3a", "#c81e3a", "#f3b52c"]], ["Medianoche", ["#23275e", "#f3b52c", "#3a3f9a", "#f3b52c"]], ["Imperial", ["#f0b429", "#7a1230", "#7a1230", "#fff0c2"]], ["Glaciar", ["#d8f1fb", "#1f7fc4", "#1f7fc4", "#8be3ff"]],
  ["Sombra", ["#2a2433", "#8c1f2f", "#46394f", "#e3425a"]], ["Jade", ["#0f7a5a", "#e6c65c", "#0b5946", "#e6c65c"]], ["Violeta", ["#6a35c9", "#f3e9ff", "#4a1f97", "#ff7bd1"]], ["Fuego", ["#ff7a1a", "#b3121d", "#b3121d", "#ffe27a"]], ["Bandera", ["#f5f3ea", "#0b7a45", "#c4202f", "#d9a62e"]], ["Rosa acero", ["#f7a8c4", "#8a1f55", "#c23a7c", "#ffe9a8"]],
];
// Fuego: afuera, en medio, adentro.
export const FUEGOS = [
  ["Fuego", ["#f0341a", "#ff9a1f", "#fff2a8"]], ["Azul", ["#1746e0", "#29a8ff", "#e6fbff"]], ["Verde", ["#08863f", "#3fe06a", "#f1ffd2"]], ["Violeta", ["#6a1fd6", "#c25bff", "#ffe6ff"]], ["Rosa", ["#d4126e", "#ff62ae", "#fff0f4"]], ["Dorado", ["#c97a06", "#ffcf33", "#fffbe0"]], ["Hielo", ["#4aa9d6", "#b7ecff", "#ffffff"]], ["Negro", ["#1b1030", "#a3123c", "#ff8f5a"]],
];

// Luces del estallido: tres colores neón.
export const LUCES = [["Neón", ["#ff2bd6", "#16f2ff", "#b4ff1a"]], ["Fiesta", ["#ff3b4e", "#ffe21a", "#2b8bff"]], ["Aurora", ["#19ffb2", "#4a7dff", "#c04bff"]], ["Brasa", ["#ff3a1a", "#ff9d00", "#fff04a"]], ["Dulce", ["#ff5fa8", "#ffb3f0", "#8f6bff"]], ["México", ["#12e06a", "#ffffff", "#ff2f4a"]], ["Oro", ["#ffd21a", "#fff3b0", "#ff9a1f"]], ["Hielo", ["#5fe0ff", "#ffffff", "#5b7cff"]]];

const suaveCurva = (c, p) => { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } c.lineTo(...p[p.length - 1]); };
const cerrada = (c, p, s = 1) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x * s, y) : c.moveTo(x * s, y))); c.closePath(); };
function contorno(c, f, k = 1, dx = 0) {
  const d = f.cuerpo.map(([y, w]) => [w * k + dx, y]), z = [...f.cuerpo].reverse().map(([y, w]) => [-w * k + dx, y]); c.beginPath();
  if (f.papel) { [...d, ...z].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); } else { suaveCurva(c, d); const [a, ...r] = z; c.lineTo(...a); for (let i = 0; i < r.length - 1; i++) { const p = r[i], q = r[i + 1]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } c.lineTo(...r[r.length - 1]); }
  c.closePath();
}
const anchoEn = (f, y) => { const p = f.cuerpo; for (let i = 1; i < p.length; i++) if (y <= p[i][0]) { const k = (y - p[i - 1][0]) / (p[i][0] - p[i - 1][0] || 1); return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k; } return p[p.length - 1][1]; };
const estrella = (c, x, y, r, n = 5, k = 0.42, g = -Math.PI / 2) => { c.moveTo(x + Math.cos(g) * r, y + Math.sin(g) * r); for (let i = 1; i < n * 2; i++) { const a = g + (i * Math.PI) / n, q = i % 2 ? r * k : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };

// Sombreado de caricatura: tonos planos con orilla dura, brillo de metal y luz de regreso en la orilla.
function metal(c, f, color) {
  const o = oscuro(color, 0.42), oo = oscuro(color, 0.7), l = claro(color, 0.55);
  c.fillStyle = color; c.fillRect(-260, -640, 520, 700);
  contorno(c, f, 1, 0); c.save(); c.clip();
  const franja = (a, b, col) => { c.fillStyle = col; c.beginPath(); for (let y = -604; y <= 6; y += 6) { const w = anchoEn(f, y); c.lineTo(w * a, y); } for (let y = 6; y >= -604; y -= 6) c.lineTo(anchoEn(f, y) * b, y); c.closePath(); c.fill(); };
  franja(0.22, 1.1, o); franja(0.58, 1.1, oo); franja(0.88, 1.1, mezclaColor(o, color, 0.5)); franja(-0.72, -0.44, l); franja(-0.36, -0.3, l); franja(-1.1, -0.9, o);
  c.restore();
}
function sombraAla(c, p, s, color) {
  c.save(); cerrada(c, p, s); c.clip(); c.fillStyle = s > 0 ? oscuro(color, 0.25) : color; c.fillRect(-300, -660, 600, 760);
  c.fillStyle = s > 0 ? oscuro(color, 0.58) : oscuro(color, 0.36); c.beginPath(); p.forEach(([x, y], i) => { const X = (x - 26) * s, Y = y + 44; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); c.fill();
  c.strokeStyle = claro(color, 0.7); c.lineWidth = 9; c.beginPath(); c.moveTo(p[0][0] * s, p[0][1] + 5); p.slice(1, 3).forEach(([x, y]) => c.lineTo(x * s, y + 5)); c.stroke();
  c.restore(); c.lineJoin = "miter"; c.miterLimit = 3; c.strokeStyle = TINTA; c.lineWidth = 8; cerrada(c, p, s); c.stroke();
}
const PINTAR_ADORNO = {
  liso() {},
  franjas(c) { for (const y of [-300, -262]) c.fillRect(-160, y, 320, 22); for (const y of [-120, -88]) c.fillRect(-160, y, 320, 14); },
  rayo(c) { c.beginPath(); [[-6, -440], [44, -440], [10, -300], [54, -300], [-30, -70], [-4, -240], [-46, -240]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); },
  flamas(c) { c.beginPath(); c.moveTo(-130, 10); [[-130, -200], [-92, -120], [-70, -300], [-38, -150], [-6, -370], [22, -160], [58, -310], [84, -130], [130, -230], [130, 10]].forEach(([x, y], i) => c.quadraticCurveTo(x - 14, y + (i % 2 ? 60 : -10), x, y)); c.closePath(); c.fill(); },
  estrellas(c) { const r = azar(12); c.beginPath(); for (let i = 0; i < 24; i++) estrella(c, -95 + (i % 4) * 62 + (Math.floor(i / 4) % 2) * 31, -420 + Math.floor(i / 4) * 74, 14 + r() * 11); c.fill(); },
  escamas(c) { c.lineWidth = 5; for (let j = 0; j < 11; j++) for (let i = -4; i < 5; i++) { c.beginPath(); c.arc(i * 40 + (j % 2) * 20, -430 + j * 38, 21, 0, Math.PI); c.stroke(); } },
  cometa(c) { const r = azar(5); for (let i = 0; i < 9; i++) { const x = r.entre(-70, 70), y = -420 + i * 44; c.beginPath(); c.arc(x, y, 8, Math.PI, 0); c.lineTo(x + 1, y + 76); c.closePath(); c.fill(); } },
  zigzag(c) { c.lineWidth = 17; c.lineJoin = "miter"; for (const y of [-330, -275, -110]) { c.beginPath(); for (let i = -5; i < 6; i++) c.lineTo(i * 34, y + (i % 2 ? 24 : -14)); c.stroke(); } },
};

export function dibujarCohete(d, nombre = "") {
  const f = FIGURAS.find((x) => x.id === d.figura) || FIGURAS[0], [cuerpo, punta, alas, detalle] = d.colores, L = lienzo((IZQ * 2) * ESC, (ARRIBA + ABAJO) * ESC), c = L.getContext("2d");
  c.scale(ESC, ESC); c.translate(IZQ, ARRIBA); c.lineJoin = "round"; c.lineCap = "round";
  if (f.vara) { c.fillStyle = "#c08a4a"; c.fillRect(38, -70, 17, 410); c.fillStyle = "#83562a"; c.fillRect(48, -70, 7, 410); c.strokeStyle = TINTA; c.lineWidth = 7; c.strokeRect(38, -70, 17, 410); }
  if (f.tanques) for (const s of [-1, 1]) { const t = { cuerpo: [[-390, 0], [-370, 18], [-320, 33], [-60, 35], [-20, 28], [6, 24]] }; c.save(); c.translate(103 * s, 0); contorno(c, t); c.save(); c.clip(); metal(c, t, alas); c.fillStyle = detalle; c.fillRect(-40, -290, 80, 12); c.fillRect(-40, -90, 80, 12); c.restore(); c.strokeStyle = TINTA; c.lineWidth = 8; contorno(c, t); c.stroke(); c.restore(); }
  for (const p of f.alas) for (const s of [-1, 1]) sombraAla(c, p, s, alas);
  // tobera
  const wt = f.cuerpo[f.cuerpo.length - 1][1]; c.beginPath(); c.moveTo(-wt * 0.8, -10); c.lineTo(-wt * 1.15, 26); c.lineTo(wt * 1.15, 26); c.lineTo(wt * 0.8, -10); c.closePath(); c.fillStyle = "#4b4658"; c.fill(); c.fillStyle = "#231e30"; c.fillRect(wt * 0.2, -8, wt * 0.8, 32); c.strokeStyle = TINTA; c.lineWidth = 8; c.stroke();
  // cuerpo y punta
  c.save(); contorno(c, f); c.clip(); metal(c, f, cuerpo);
  c.save(); c.globalAlpha = 0.95; c.fillStyle = c.strokeStyle = detalle; PINTAR_ADORNO[d.adorno]?.(c); c.globalAlpha = 1; // el adorno también lleva su sombra
  c.globalCompositeOperation = "multiply"; c.fillStyle = "rgba(60,40,90,.55)"; c.beginPath(); for (let y = -604; y <= 6; y += 8) c.lineTo(anchoEn(f, y) * 0.22, y); c.lineTo(150, 6); c.lineTo(150, -604); c.closePath(); if (d.adorno !== "liso") c.fill(); c.restore();
  c.save(); c.beginPath(); c.moveTo(-200, -660); c.lineTo(200, -660); c.lineTo(200, f.punta); if (f.papel) c.lineTo(-200, f.punta); else c.quadraticCurveTo(0, f.punta + 46, -200, f.punta); c.closePath(); c.clip(); metal(c, f, punta); c.restore();
  const aro = (y, g, col = detalle) => { for (const [dy, cc, gg] of [[0, TINTA, g + 11], [0, col, g], [-g * 0.2, claro(col, 0.6), g * 0.22]]) { c.strokeStyle = cc; c.lineWidth = gg; c.beginPath(); c.moveTo(-200, y + dy - (f.papel ? 0 : 23)); if (f.papel) c.lineTo(200, y + dy); else c.quadraticCurveTo(0, y + dy + 46, 200, y + dy - 23); c.stroke(); } };
  aro(f.punta + (f.papel ? 8 : 0), 15); f.placas.forEach((y) => aro(y, 8)); c.restore();
  c.strokeStyle = TINTA; c.lineWidth = 10; contorno(c, f); c.stroke();
  if (f.frente) { cerrada(c, f.frente); c.fillStyle = claro(alas, 0.12); c.fill(); c.save(); c.clip(); c.fillStyle = oscuro(alas, 0.45); c.fillRect(1, -300, 60, 400); c.restore(); c.strokeStyle = TINTA; c.lineWidth = 6; c.stroke(); }
  if (f.ventana) { // cabina: gema con brillo
    const y = f.ventana, r = Math.min(34, anchoEn(f, y) * 0.5); for (const [rr, col] of [[r + 11, TINTA], [r + 7, detalle], [r, TINTA], [r - 3, "#0d2f66"]]) { c.fillStyle = col; c.beginPath(); c.ellipse(0, y, rr * 0.86, rr * 1.12, 0, 0, TAU); c.fill(); }
    c.save(); c.beginPath(); c.ellipse(0, y, (r - 3) * 0.86, (r - 3) * 1.12, 0, 0, TAU); c.clip(); c.fillStyle = "#2f9bea"; c.beginPath(); c.ellipse(-r * 0.2, y - r * 0.25, r * 0.8, r, 0, 0, TAU); c.fill(); c.fillStyle = "#e8fbff"; c.beginPath(); c.moveTo(-r, y - r * 0.2); c.lineTo(r * 0.4, y - r * 1.3); c.lineTo(r * 0.75, y - r * 1.3); c.lineTo(-r, y + r * 0.25); c.closePath(); c.fill(); c.restore();
  }
  if (f.papel) { c.strokeStyle = TINTA; c.lineWidth = 9; c.beginPath(); c.moveTo(-10, 20); c.quadraticCurveTo(-40, 60, -16, 92); c.stroke(); c.strokeStyle = "#e9dfc8"; c.lineWidth = 4; c.stroke(); }
  if (nombre && d.conNombre) { // el nombre pintado a lo largo del cuerpo
    const y0 = f.ventana ? f.ventana + 62 : f.punta + 36, y1 = f.papel ? -106 : -46, largo = y1 - y0, alto = Math.min(66, anchoEn(f, (y0 + y1) / 2) * 0.86); c.save(); c.translate(-2, (y0 + y1) / 2); c.rotate(-Math.PI / 2); c.textAlign = "center"; let q = alto; const n = nombre.toUpperCase(); do c.font = `${q}px Anton`; while (c.measureText(n).width > largo - 16 && (q -= 2) > 12);
    c.lineJoin = "round"; c.strokeStyle = TINTA; c.lineWidth = 13; c.strokeText(n, 0, q * 0.4); c.fillStyle = luz(detalle) > 0.35 ? claro(detalle, 0.45) : "#fff6dc"; c.fillText(n, 0, q * 0.4); c.restore();
  }
  // destello en el filo
  c.save(); contorno(c, f, 0.93); c.clip(); c.fillStyle = "rgba(255,255,255,.34)"; c.beginPath(); c.moveTo(-250, -500); c.lineTo(250, -610); c.lineTo(250, -590); c.lineTo(-250, -476); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-250, -462); c.lineTo(250, -576); c.lineTo(250, -570); c.lineTo(-250, -454); c.closePath(); c.fill(); c.restore();
  return L;
}
// Pinta el lienzo del cohete con la tobera en (0,0).
export const ponerCohete = (c, L) => c.drawImage(L, -IZQ, -ARRIBA, IZQ * 2, ARRIBA + ABAJO);
export const anchoTobera = (d) => (FIGURAS.find((x) => x.id === d.figura) || FIGURAS[0]).cuerpo.at(-1)[1];

// Lenguas de fuego con picos. Cambian de forma 14 veces por segundo, como animación dibujada a mano.
export function lenguas(c, x, y, ancho, largo, cuadro, s, picos = 6, cierra = 1) {
  const r = azar(cuadro * 977 + s * 131), lado = (q) => { const l = []; for (let i = 1; i <= picos; i++) { const k = i / (picos + 0.6), w = ancho * (k < 0.22 ? 0.72 + k * 1.3 : 1) * Math.pow(1 - k * cierra, 0.8); l.push([q * w * r.entre(0.92, 1.28), k * largo * 1.02 + largo * r.entre(0.05, 0.13), q * w * r.entre(0.62, 0.8), k * largo + largo * 0.01]); } return l; };
  const d = lado(1), z = lado(-1).reverse(); c.beginPath(); c.moveTo(x - ancho * 0.62, y); c.quadraticCurveTo(x, y - ancho * 0.3, x + ancho * 0.62, y); let ay = 0;
  for (const [px, py, mx, my] of d) { c.quadraticCurveTo(x + px * 1.12, y + (ay + py) / 2, x + px, y + py); c.lineTo(x + mx, y + my); ay = my; }
  c.quadraticCurveTo(x + ancho * 0.12, y + largo * 0.94, x + r.entre(-0.12, 0.12) * ancho, y + largo * r.entre(1.04, 1.16));
  c.quadraticCurveTo(x - ancho * 0.12, y + largo * 0.94, x + z[0][2], y + z[0][3]);
  z.forEach(([px, py, mx, my], i) => { if (i) c.lineTo(x + mx, y + my); else c.lineTo(x + px, y + py); const sig = z[i + 1]; if (i) c.lineTo(x + px, y + py); c.quadraticCurveTo(x + px * 1.12, y + my * 0.8, x + (sig ? sig[2] * 1.02 : -ancho * 0.62), y + (sig ? sig[3] : 0)); });
  c.closePath();
}
export function fuego(c, colores, ancho, largo, t, fuerza = 1) {
  if (largo < 4) return; const q = Math.floor(t * 14), [a, m, n] = colores;
  c.fillStyle = a; lenguas(c, 0, 0, ancho * 1.5, largo, q, 1); c.fill();
  c.fillStyle = m; lenguas(c, 0, 0, ancho * 1.08, largo * 0.76, q, 2); c.fill();
  c.fillStyle = n; lenguas(c, 0, 0, ancho * 0.66, largo * 0.5, q, 3, 4); c.fill();
  c.fillStyle = "#ffffff"; lenguas(c, 0, 0, ancho * 0.34, largo * 0.27, q, 4, 3); c.fill();
  const r = azar(q * 31 + 7); for (let i = 0; i < 7 * fuerza; i++) { const x = r.entre(-1.5, 1.5) * ancho, y = largo * r.entre(0.55, 1.35), h = r.entre(8, 26); c.fillStyle = r() < 0.5 ? a : m; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 7, y + h * 0.5, x, y + h); c.quadraticCurveTo(x - 7, y + h * 0.5, x, y); c.fill(); }
}
// Energía que rodea al cohete.
export function aura(c, color, t, fuerza) {
  if (fuerza <= 0.01) return; const q = Math.floor(t * 12); c.save(); c.globalCompositeOperation = "lighter";
  for (const [k, al, s] of [[1.32, 0.2, 5], [1, 0.3, 6]]) { c.fillStyle = alfa(color, al * limitar(fuerza, 0, 1.4)); c.save(); c.translate(0, -640 - 40 * k * fuerza); lenguas(c, 0, 0, 150 * k * (0.5 + 0.5 * fuerza), (610 + 260 * limitar(fuerza, 0, 1)) * k, q, s, 8, 0.98); c.fill(); c.restore(); }
  c.restore();
}

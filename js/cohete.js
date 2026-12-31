// El cohetón: tubos de papel amarrados a su vara, con el año viejo pintado. Figuras, adornos y colores.
import { TAU, azar, lienzo, claro, oscuro, mezclaColor, luz, alfa, limitar, mezclar } from "./base.js?v=7";

export const TINTA = "#07060f";
const ESC = 1.7, IZQ = 230, ARRIBA = 640, ABAJO = 860; // la punta queda cerca de y = -600 y la boca del cohete en y = 0

// tubos: x al centro, r medio ancho, de arriba (y0) a abajo (y1), p alto de la punta. El último es el de enfrente y lleva el año.
// mec: alto del amarre de mecate de arriba. Sin "p" no lleva punta: se le asoma el papel torcido, como la varilla de luz y sonido.
export const FIGURAS = [
  { id: "varilla", n: "Varilla", tubos: [{ x: 0, r: 84, y0: -500, y1: -14, mec: 158 }] },
  { id: "coheton", n: "Cohetón", tubos: [{ x: 0, r: 84, y0: -440, y1: -14, p: 160 }] },
  { id: "trueno", n: "Trueno", tubos: [{ x: 0, r: 108, y0: -500, y1: -20, mec: 92, mecate: true }] },
  { id: "chiflador", n: "Chiflador", tubos: [{ x: 0, r: 64, y0: -430, y1: -10, p: 175 }] },
  { id: "gemelos", n: "Gemelos", tubos: [{ x: -96, r: 44, y0: -370, y1: -40, p: 90 }, { x: 96, r: 44, y0: -370, y1: -40, p: 90 }, { x: 0, r: 80, y0: -440, y1: -14, p: 150 }] },
  { id: "manojo", n: "Manojo", varas: [-104, -58, 66, 112], tubos: [{ x: -62, r: 50, y0: -560, y1: -150, mec: 130, k: "#6fae2c" }, { x: 62, r: 50, y0: -560, y1: -150, mec: 130, k: "#e8731c" }, { x: -112, r: 46, y0: -480, y1: -90, mec: 120, k: "#0e5a4e" }, { x: 112, r: 46, y0: -480, y1: -90, mec: 120, k: "#7b1fa2" }, { x: 0, r: 80, y0: -480, y1: -14, mec: 146 }] },
  // "atras" y "cima": piezas que no son tubos (rueda, castillo, bola, paloma)
  { id: "bomba", n: "Bomba", cima: "bola", punta: -590, tubos: [{ x: 0, r: 80, y0: -372, y1: -14, liso: true }] },
  { id: "paloma", n: "Paloma", cima: "paloma", punta: -600, tubos: [{ x: 0, r: 82, y0: -390, y1: -14, liso: true }] },
  { id: "buscapies", n: "Buscapiés", atras: "cruzados", cima: "mecha", punta: -596, tubos: [{ x: 0, r: 68, y0: -404, y1: -14, liso: true }] },
  { id: "canon", n: "Cañón", cima: "canon", punta: -590, tubos: [{ x: 0, r: 96, y0: -440, y1: -20, liso: true }] },
  { id: "girandula", n: "Girándula", atras: "rueda", punta: -520, tubos: [{ x: 0, r: 76, y0: -470, y1: -14, mec: 96 }] },
  { id: "castillo", n: "Castillo", atras: "castillo", punta: -600, tubos: [{ x: 0, r: 78, y0: -440, y1: -14, mec: 84 }] },
  { id: "doble", n: "Doble", tubos: [{ x: 0, r: 58, y0: -590, y1: -340, mec: 86, k: "#8f1d22" }, { x: 0, r: 98, y0: -372, y1: -14, liso: true }] },
  { id: "bateria", n: "Batería", varas: [-150, 122], tubos: [{ x: -158, r: 40, y0: -330, y1: -40, mec: 70, k: "#123f8f" }, { x: 158, r: 40, y0: -330, y1: -40, mec: 70, k: "#c4202f" }, { x: -100, r: 44, y0: -420, y1: -30, mec: 80, k: "#e0a030" }, { x: 100, r: 44, y0: -420, y1: -30, mec: 80, k: "#0d8a4c" }, { x: 0, r: 78, y0: -520, y1: -14, mec: 104 }] },
  { id: "barril", n: "Barril", tubos: [{ x: 0, r: 112, y0: -430, y1: -20, mecate: true, liso: true }] },
  { id: "bengala", n: "Bengala", tubos: [{ x: 0, r: 54, y0: -590, y1: -10, mec: 110 }] },
];
export const ADORNOS = [["liso", "Liso"], ["franjas", "Franjas"], ["rayo", "Rayo"], ["flamas", "Flamas"], ["estrellas", "Estrellas"], ["greca", "Greca"], ["picado", "Picado"], ["zigzag", "Zigzag"]];

// Colores del cohete: papel, punta, mecate, número, varilla.
export const TEMAS = [
  ["Varilla", ["#0f6354", "#d8dde8", "#2f9fd6", "#fff0cc", "#d3117a"]], ["Barrio", ["#b3202c", "#1c1a26", "#d9a441", "#ffe9b0", "#b07c43"]], ["Kraft", ["#b98a56", "#8f1d22", "#5b3a20", "#1a1216", "#b07c43"]], ["Noche", ["#1b2148", "#0c0d1c", "#4aa3ff", "#bfe4ff", "#3a4fae"]], ["Imperial", ["#17141f", "#b8892b", "#b8892b", "#f7cf66", "#7a1230"]],
  ["Mexicano", ["#0d6b43", "#b3202c", "#f1ead6", "#ffffff", "#c4202f"]], ["Rosa", ["#c2185b", "#3a0f2c", "#ffc14d", "#fff0d8", "#ff5fae"]], ["Añil", ["#123f8f", "#e0a030", "#e0a030", "#fff3cf", "#d3117a"]], ["Sangre", ["#5c0a14", "#0e0a10", "#c4222f", "#ff8f6b", "#3a0a10"]], ["Sombra", ["#2a2733", "#101018", "#7a3cff", "#d9c4ff", "#5a2bd0"]],
];
// Fuego: afuera, en medio, adentro.
export const FUEGOS = [
  ["Pólvora", ["#e2541b", "#ffb03a", "#fff3c4"]], ["Azul", ["#1746e0", "#29a8ff", "#e6fbff"]], ["Verde", ["#08863f", "#3fe06a", "#f1ffd2"]], ["Violeta", ["#6a1fd6", "#c25bff", "#ffe6ff"]], ["Rosa", ["#d4126e", "#ff62ae", "#fff0f4"]], ["Dorado", ["#c97a06", "#ffcf33", "#fffbe0"]], ["Hielo", ["#4aa9d6", "#b7ecff", "#ffffff"]], ["Rojo", ["#a3101c", "#ff4a32", "#ffd9b8"]],
];
// Luces del estallido: tres colores neón.
export const LUCES = [["Neón", ["#ff2bd6", "#16f2ff", "#b4ff1a"]], ["Fiesta", ["#ff3b4e", "#ffe21a", "#2b8bff"]], ["Aurora", ["#19ffb2", "#4a7dff", "#c04bff"]], ["Brasa", ["#ff3a1a", "#ff9d00", "#fff04a"]], ["Dulce", ["#ff5fa8", "#ffb3f0", "#8f6bff"]], ["México", ["#12e06a", "#ffffff", "#ff2f4a"]], ["Oro", ["#ffd21a", "#fff3b0", "#ff9a1f"]], ["Hielo", ["#5fe0ff", "#ffffff", "#5b7cff"]]];

// Luz de noche sobre un cilindro: filo azul del cielo, brillo, corte seco de sombra y filo tibio de la lumbre.
const LUZ = [[0, [0, 0, 0, 0.8]], [0.035, [120, 160, 255, 0.5]], [0.075, [30, 40, 90, 0.55]], [0.2, [0, 0, 0, 0.28]], [0.33, [0, 0, 0, 0]], [0.4, [255, 244, 224, 0.34]], [0.47, [255, 244, 224, 0.06]], [0.6, [0, 0, 10, 0.16]], [0.615, [4, 2, 18, 0.5]], [0.86, [4, 2, 18, 0.78]], [0.93, [255, 128, 48, 0.42]], [0.965, [255, 170, 90, 0.62]], [1, [0, 0, 0, 0.7]]];
const tono = (k) => { let i = 1; while (i < LUZ.length - 1 && LUZ[i][0] < k) i++; const [a, x] = LUZ[i - 1], [b, y] = LUZ[i], f = limitar((k - a) / (b - a), 0, 1); return x.map((v, j) => v + (y[j] - v) * f); };
const rgba = (q) => `rgba(${q[0] | 0},${q[1] | 0},${q[2] | 0},${q[3].toFixed(3)})`;
function sombraCilindro(c, x, r, y0, y1) { const g = c.createLinearGradient(x - r, 0, x + r, 0); LUZ.forEach(([k, q]) => g.addColorStop(k, rgba(q))); c.fillStyle = g; c.fillRect(x - r, y0, r * 2, y1 - y0); }
const curva = (c, x, r, y, h) => { c.moveTo(x - r, y); c.quadraticCurveTo(x, y + h * 2, x + r, y); };
function trazoTubo(c, t) { const h = t.r * 0.16; c.beginPath(); c.moveTo(t.x - t.r, t.y0); c.lineTo(t.x - t.r, t.y1); c.quadraticCurveTo(t.x, t.y1 + h * 2, t.x + t.r, t.y1); c.lineTo(t.x + t.r, t.y0); c.closePath(); }

const estrella = (c, x, y, r, n = 5, k = 0.42, g = -Math.PI / 2) => { c.moveTo(x + Math.cos(g) * r, y + Math.sin(g) * r); for (let i = 1; i < n * 2; i++) { const a = g + (i * Math.PI) / n, q = i % 2 ? r * k : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
const ADORNAR = { // se pintan dentro del tubo de enfrente: R medio ancho, a..b alto
  liso() {},
  franjas(c, R, a, b) { for (let y = a + 14; y < b; y += 54) { c.beginPath(); c.moveTo(-R, y); c.quadraticCurveTo(0, y + R * 0.32, R, y); c.lineTo(R, y + 20); c.quadraticCurveTo(0, y + 20 + R * 0.32, -R, y + 20); c.fill(); } },
  rayo(c, R, a, b) { const h = b - a; c.beginPath(); [[-0.1, 0], [0.75, 0], [0.2, 0.36], [0.9, 0.36], [-0.7, 1], [-0.1, 0.5], [-0.85, 0.5]].forEach(([x, y], i) => (i ? c.lineTo(x * R, a + y * h) : c.moveTo(x * R, a + y * h))); c.fill(); },
  flamas(c, R, a, b) { const h = b - a; c.beginPath(); c.moveTo(-R, b + 40); [[-1, 0.5], [-0.72, 0.72], [-0.52, 0.22], [-0.25, 0.62], [0, 0.04], [0.25, 0.6], [0.5, 0.2], [0.75, 0.7], [1, 0.42]].forEach(([x, y], i) => c.quadraticCurveTo(x * R - 9, a + y * h + (i % 2 ? 40 : 16), x * R, a + y * h)); c.lineTo(R, b + 40); c.fill(); },
  estrellas(c, R, a, b) { const r = azar(12); c.beginPath(); for (let j = 0, y = a + 26; y < b; j++, y += 48) for (let i = -2; i < 3; i++) estrella(c, i * 46 + (j % 2) * 23, y, 8 + r() * 9); c.fill(); },
  greca(c, R, a, b) { c.lineWidth = 7; c.lineJoin = "miter"; for (const y of [a + 34, b - 34]) { c.beginPath(); for (let x = -R - 20; x < R + 20; x += 44) { c.moveTo(x, y + 18); c.lineTo(x, y - 18); c.lineTo(x + 32, y - 18); c.lineTo(x + 32, y + 6); c.lineTo(x + 14, y + 6); c.lineTo(x + 14, y - 5); } c.stroke(); c.fillRect(-R, y + 24, R * 2, 5); c.fillRect(-R, y - 30, R * 2, 5); } },
  picado(c, R, a, b) { for (const y of [a + 8, b - 78]) { c.beginPath(); c.rect(-R, y, R * 2, 44); for (let x = -R; x < R; x += 24) { c.moveTo(x, y + 44); c.lineTo(x + 12, y + 66); c.lineTo(x + 24, y + 44); } c.fill(); c.save(); c.globalCompositeOperation = "destination-out"; c.beginPath(); for (let x = -R + 14; x < R; x += 28) { c.moveTo(x + 8, y + 22); c.arc(x, y + 22, 8, 0, TAU); c.moveTo(x + 15, y + 8); c.rect(x + 11, y + 6, 6, 6); c.rect(x + 11, y + 33, 6, 6); } c.fill(); c.restore(); } },
  zigzag(c, R, a, b) { c.lineWidth = 11; c.lineJoin = "miter"; for (const y of [a + 34, a + 62, b - 44]) { c.beginPath(); for (let i = -4; i < 5; i++) c.lineTo((i * R) / 3, y + (i % 2 ? 18 : -10)); c.stroke(); } },
};

function tubo(c, t, papel, punta, cinta, numero, frente, adorno, anio) {
  const alto = t.y1 - t.y0, r = azar(Math.round(t.x * 3 + t.r)), z0 = t.y0 + (t.mec || 26), libre = t.y1 - 40 - z0; c.save(); trazoTubo(c, t); c.clip();
  c.fillStyle = papel; c.fillRect(t.x - t.r, t.y0 - 4, t.r * 2, alto + 60);
  if (frente && adorno !== "liso") { const L = lienzo(t.r * 4, alto * 2 + 40), k = L.getContext("2d"); k.scale(2, 2); k.translate(t.r, -t.y0); k.fillStyle = k.strokeStyle = cinta; ADORNAR[adorno]?.(k, t.r, z0, t.y1 - 30); c.globalAlpha = 0.9; c.drawImage(L, t.x - t.r, t.y0, t.r * 2, alto + 20); c.globalAlpha = 1; }
  c.lineCap = "round"; for (let i = 0; i < (frente ? 170 : 40); i++) { const x = t.x + r.entre(-t.r, t.r), y = r.entre(t.y0, t.y1), l = r.entre(6, 46); c.strokeStyle = r() < 0.55 ? "rgba(0,0,0,.13)" : "rgba(255,240,215,.09)"; c.lineWidth = r.entre(0.4, 1.5); c.beginPath(); c.moveTo(x, y); c.lineTo(x + r.entre(-4, 4), y + l); c.stroke(); } // fibra del papel
  c.strokeStyle = "rgba(0,0,0,.3)"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(t.x - t.r * 0.62, t.y0); c.lineTo(t.x - t.r * 0.56, t.y1); c.stroke(); // la orilla donde se pegó
  if (frente) { // el año viejo, pintado a mano a lo largo
    const q = Math.min(t.r * 1.8, libre * 0.5); c.save(); c.translate(t.x - 2, z0 + libre / 2 + 6); c.rotate(-Math.PI / 2); c.textAlign = "center"; c.font = `${q}px Anton`; c.lineJoin = "round"; const b = q * 0.43, fondo = luz(numero) > 0.45 ? "#0b0810" : "#f3e3c4"; c.strokeStyle = fondo; c.lineWidth = q * 0.13; c.strokeText(anio, 0, b); c.strokeStyle = cinta; c.lineWidth = q * 0.055; c.strokeText(anio, 0, b);
    const g = c.createLinearGradient(0, -b, 0, b); g.addColorStop(0, claro(numero, 0.35)); g.addColorStop(0.5, numero); g.addColorStop(0.52, mezclaColor(numero, cinta, 0.45)); g.addColorStop(1, numero); c.fillStyle = g; c.fillText(anio, 0, b); c.restore();
    c.fillStyle = "rgba(0,0,0,.16)"; for (let i = 0; i < 46; i++) { const x = t.x + r.entre(-t.r, t.r), y = mezclar(t.y0, t.y1, r.entre(0.1, 0.9)); c.beginPath(); c.ellipse(x, y, r.entre(0.6, 3.6), r.entre(0.6, 6), r.entre(0, 3), 0, TAU); c.fill(); } // despostillado
  }
  sombraCilindro(c, t.x, t.r, t.y0 - 4, t.y1 + 60);
  const s = c.createLinearGradient(0, t.y0, 0, t.y1 + 20); s.addColorStop(0, "rgba(2,2,14,.42)"); s.addColorStop(0.35, "rgba(2,2,14,.1)"); s.addColorStop(0.78, "rgba(255,120,40,0)"); s.addColorStop(1, "rgba(255,132,48,.34)"); c.fillStyle = s; c.fillRect(t.x - t.r, t.y0 - 4, t.r * 2, alto + 60); c.restore();
  c.strokeStyle = TINTA; c.lineWidth = 3.4; trazoTubo(c, t); c.stroke();
  if (t.p) {
  const W = t.r * 1.2, yb = t.y0 + 4, yt = t.y0 - t.p, forma = () => { c.beginPath(); c.moveTo(t.x - W, yb); c.lineTo(t.x - 3, yt); c.lineTo(t.x + 3, yt); c.lineTo(t.x + W, yb); c.quadraticCurveTo(t.x, yb + W * 0.3, t.x - W, yb); c.closePath(); };
  c.save(); forma(); c.clip(); c.fillStyle = punta; c.fillRect(t.x - W, yt - 4, W * 2, t.p + 60); for (let i = 0; i < 60; i++) { const a = i / 60, q = tono((i + 0.5) / 60); c.fillStyle = rgba(q); c.beginPath(); { c.moveTo(t.x, yt); c.lineTo(t.x - W + a * W * 2, yb + W * 0.32); c.lineTo(t.x - W + (a + 1 / 60) * W * 2 + 0.6, yb + W * 0.32); } c.fill(); } c.restore(); c.strokeStyle = TINTA; c.lineWidth = 3.4; forma(); c.stroke();
  } else if (t.liso) { // tapa de cartón
    c.beginPath(); c.ellipse(t.x, t.y0, t.r, t.r * 0.2, 0, 0, TAU); c.fillStyle = oscuro(punta, 0.35); c.fill(); c.strokeStyle = TINTA; c.lineWidth = 3.4; c.stroke(); c.beginPath(); c.ellipse(t.x, t.y0, t.r * 0.78, t.r * 0.14, 0, 0, TAU); c.fillStyle = oscuro(punta, 0.62); c.fill();
  } else { // papel torcido que se asoma arriba
    const y = t.y0 + 6, W = t.r; for (let i = 0; i < 9; i++) { const a = -W * 0.86 + (i * W * 1.72) / 8, h = r.entre(16, 40); c.beginPath(); c.moveTo(t.x + a - W * 0.17, y); c.lineTo(t.x + a - W * 0.1 + r.entre(-6, 6), y - h); c.lineTo(t.x + a + W * 0.12 + r.entre(-6, 6), y - h * r.entre(0.55, 1)); c.lineTo(t.x + a + W * 0.18, y); c.closePath(); c.fillStyle = oscuro(punta, 0.12 + 0.62 * ((i + 1) / 9)); c.fill(); c.strokeStyle = TINTA; c.lineWidth = 2; c.stroke(); }
  }
  // cintas y mecate: vueltas de hilo con su propia luz
  const vueltas = (y, n, col, g = 5.4) => { for (let i = 0; i < n; i++) { const yy = y + i * g; for (const [d, w, k] of [[1.4, g, "#050308"], [0, g * 0.72, col], [-g * 0.18, g * 0.2, claro(col, 0.45)]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); curva(c, t.x, t.r + 2, yy + d, t.r * 0.16); c.stroke(); } } c.save(); c.beginPath(); c.rect(t.x - t.r - 3, y - 5, t.r * 2 + 6, n * g + t.r * 0.34 + 6); c.clip(); const gr = c.createLinearGradient(t.x - t.r, 0, t.x + t.r, 0); LUZ.forEach(([k, q]) => gr.addColorStop(k, rgba([q[0], q[1], q[2], q[3] * 0.85]))); c.fillStyle = gr; c.beginPath(); c.moveTo(t.x - t.r - 2, y - 3); c.quadraticCurveTo(t.x, y - 3 + t.r * 0.32, t.x + t.r + 2, y - 3); c.lineTo(t.x + t.r + 2, y + (n - 0.4) * g); c.quadraticCurveTo(t.x, y + (n - 0.4) * g + t.r * 0.32, t.x - t.r - 2, y + (n - 0.4) * g); c.fill(); c.restore(); };
  if (t.mec) { // el amarre: hilo negro y de color, vueltas apretadas y disparejas
    c.save(); c.beginPath(); c.rect(t.x - t.r - 5, t.y0 - 6, t.r * 2 + 10, t.mec + t.r * 0.34); c.clip(); const col = t.mecate ? "#a37a48" : cinta, g = t.mecate ? 9 : 8; for (let y = t.y0 + 2, i = 0; y < t.y0 + t.mec - 4; y += g, i++) { const k = i % 3 === 2 ? "#0c0c14" : col, d = r.entre(-5, 5); for (const [e, w, q] of [[1.6, g + 1.5, "#050308"], [0, g * 0.78, k], [-g * 0.2, g * 0.2, claro(k, 0.42)]]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(t.x - t.r - 2.5, y + e + d); c.quadraticCurveTo(t.x, y + e + t.r * 0.32, t.x + t.r + 2.5, y + e - d); c.stroke(); } }
    c.strokeStyle = "#0b0b13"; c.lineWidth = 5; for (const [a, b] of [[-0.7, 0.35], [0.2, -0.5]]) { c.beginPath(); c.moveTo(t.x + a * t.r, t.y0 + 4); c.quadraticCurveTo(t.x + ((a + b) / 2) * t.r + 14, t.y0 + t.mec * 0.5, t.x + b * t.r, t.y0 + t.mec); c.stroke(); } const gr = c.createLinearGradient(t.x - t.r, 0, t.x + t.r, 0); LUZ.forEach(([k, q]) => gr.addColorStop(k, rgba(q))); c.fillStyle = gr; c.beginPath(); c.moveTo(t.x - t.r - 4, t.y0 - 3); c.quadraticCurveTo(t.x, t.y0 - 3 + t.r * 0.32, t.x + t.r + 4, t.y0 - 3); c.lineTo(t.x + t.r + 4, t.y0 + t.mec - 5); c.quadraticCurveTo(t.x, t.y0 + t.mec - 5 + t.r * 0.32, t.x - t.r - 4, t.y0 + t.mec - 5); c.fill(); c.restore(); vueltas(t.y1 - 30, frente ? 3 : 2, t.mecate ? col : "#15151f", 6);
  } else if (t.mecate) { vueltas(t.y0 + 6, 5, "#a37a48", 7); vueltas(t.y1 - 58, 6, "#a37a48", 7); } else { vueltas(t.y0 + 8, frente ? 4 : 3, cinta); vueltas(t.y1 - 34, frente ? 5 : 3, cinta); }
}
// Piezas que no son tubos. Cada una se pinta de lado, con la misma luz de noche.
function bulto(c, camino, col, x, r, y0, y1, dentro) { c.save(); c.beginPath(); camino(); c.clip(); c.fillStyle = col; c.fillRect(x - r - 4, y0 - 4, r * 2 + 8, y1 - y0 + 8); dentro?.(); sombraCilindro(c, x, r, y0 - 4, y1 + 4); const s = c.createLinearGradient(0, y0, 0, y1); s.addColorStop(0, "rgba(2,2,14,.4)"); s.addColorStop(0.5, "rgba(2,2,14,0)"); s.addColorStop(1, "rgba(255,132,48,.22)"); c.fillStyle = s; c.fillRect(x - r - 4, y0 - 4, r * 2 + 8, y1 - y0 + 8); c.restore(); c.strokeStyle = TINTA; c.lineWidth = 3.4; c.beginPath(); camino(); c.stroke(); }
function tubito(c, x, y, g, r, l, col, hilo) { c.save(); c.translate(x, y); c.rotate(g); bulto(c, () => c.rect(-r, -l / 2, r * 2, l), col, 0, r, -l / 2, l / 2, () => { c.fillStyle = hilo; for (const k of [-0.36, -0.28, 0.3]) c.fillRect(-r, l * k, r * 2, 4.5); }); c.restore(); }
function carrizo(c, l, w = 9) { for (const [col, q, d] of [[TINTA, w + 4, 0], ["#8a6a3c", w, 0], ["#4c3820", w * 0.4, w * 0.24], ["#d9b878", w * 0.18, -w * 0.24]]) { c.strokeStyle = col; c.lineWidth = q; c.beginPath(); for (const [a, b, x, y] of l) { c.moveTo(a + d, b + d); c.lineTo(x + d, y + d); } c.stroke(); } }
function mechita(c, l, w) { // mecha torcida, con la punta ya prendida
  const via = () => { c.beginPath(); c.moveTo(...l[0]); for (let i = 1; i < l.length - 1; i++) c.quadraticCurveTo(l[i][0], l[i][1], (l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2); c.lineTo(...l[l.length - 1]); }; c.save(); c.lineCap = "round"; for (const [q, k] of [[w + 5, TINTA], [w, "#b59a66"], [w * 0.45, "#e6d3a2"]]) { c.lineWidth = q; c.strokeStyle = k; via(); c.stroke(); } c.setLineDash([3, 7]); c.lineCap = "butt"; c.lineWidth = w; c.strokeStyle = "rgba(50,34,16,.75)"; via(); c.stroke(); c.setLineDash([]);
  const [x, y] = l[l.length - 1], g = c.createRadialGradient(x, y, 0, x, y, w * 3.4); g.addColorStop(0, "#fff6d8"); g.addColorStop(0.25, "#ffb347"); g.addColorStop(1, "rgba(255,90,20,0)"); c.fillStyle = g; c.fillRect(x - w * 4, y - w * 4, w * 8, w * 8); c.restore();
}
const PIEZAS = {
  bola(c, { papel, cinta, punta }) { const y = -462, R = 118, vuelta = (rx, g) => { for (const [d, w, k] of [[2, 11, "#050308"], [0, 7.5, cinta], [-1.6, 2, claro(cinta, 0.45)]]) { c.strokeStyle = k; c.lineWidth = w; c.save(); c.translate(0, y + d); c.rotate(g); c.beginPath(); c.ellipse(0, 0, rx, R + 2, 0, 0, TAU); c.stroke(); c.restore(); } };
    bulto(c, () => c.arc(0, y, R, 0, TAU), oscuro(papel, 0.12), 0, R, y - R, y + R, () => { const r = azar(31); for (let i = 0; i < 130; i++) { c.strokeStyle = r() < 0.6 ? "rgba(0,0,0,.16)" : "rgba(255,240,215,.1)"; c.lineWidth = r.entre(0.5, 2); const a = r() * TAU, q = r() * R; c.beginPath(); c.moveTo(Math.cos(a) * q, y + Math.sin(a) * q); c.lineTo(Math.cos(a) * q + r.entre(-26, 26), y + Math.sin(a) * q + r.entre(-26, 26)); c.stroke(); } for (const [rx, g] of [[40, 0], [88, 0], [40, Math.PI / 2], [88, Math.PI / 2], [6, 0.78], [6, -0.78]]) vuelta(rx, g); const s = c.createRadialGradient(-30, y - 40, 20, 0, y, R); s.addColorStop(0, "rgba(255,246,226,.2)"); s.addColorStop(0.6, "rgba(4,2,18,0)"); s.addColorStop(1, "rgba(4,2,18,.6)"); c.fillStyle = s; c.fillRect(-R, y - R, R * 2, R * 2); });
    tubito(c, 0, y - R - 2, 0, 13, 34, oscuro(punta, 0.3), cinta); },
  paloma(c, { papel, cinta, punta }) { const a = [-142, -384], b = [142, -384], p = [6, -606], tri = () => { c.moveTo(...a); c.quadraticCurveTo(0, -352, ...b); c.lineTo(p[0] + 9, p[1]); c.lineTo(p[0] - 9, p[1]); c.closePath(); };
    bulto(c, tri, mezclaColor(papel, "#c9b58c", 0.35), 0, 142, -606, -366, () => { const r = azar(17); c.fillStyle = "rgba(10,8,16,.32)"; for (let y = -590; y < -370; y += 11) for (let x = -140; x < 140; x += r.entre(14, 34)) c.fillRect(x, y + x * 0.1, r.entre(6, 20), 3); c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.moveTo(6, -606); c.lineTo(-54, -366); c.lineTo(142, -384); c.fill(); c.fillStyle = "rgba(255,240,210,.16)"; c.beginPath(); c.moveTo(6, -606); c.lineTo(-54, -366); c.lineTo(-84, -372); c.fill(); for (const [d, w, k] of [[2, 12, "#050308"], [0, 8, cinta], [-2, 2, claro(cinta, 0.45)]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(-96, -470 + d); c.lineTo(110, -440 + d); c.moveTo(-60, -520 + d); c.lineTo(126, -404 + d); c.moveTo(-130, -406 + d); c.lineTo(64, -506 + d); c.stroke(); } });
    tubito(c, 0, -376, Math.PI / 2, 12, 176, oscuro(punta, 0.35), cinta); },
  cruzados(c, { papel, cinta, punta }) { for (const s of [-1, 1]) { mechita(c, [[s * 116, -392], [s * 168, -440], [s * 122, -478], [s * 190, -520]], 7); mechita(c, [[-s * 116, -206], [-s * 170, -176], [-s * 128, -146], [-s * 188, -112]], 7); tubito(c, 0, -298, s * 0.9, 27, 300, s > 0 ? cinta : oscuro(punta, 0.25), "#0c0c14"); } },
  mecha(c, { cinta }) { mechita(c, [[0, -404], [-52, -446], [46, -478], [-40, -520], [24, -552], [6, -590]], 13); for (const [d, w, k] of [[2, 9, "#050308"], [0, 6, cinta], [-1.6, 1.6, claro(cinta, 0.45)]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); for (const a of [-1, 1]) { c.moveTo(a * 70, -350 + d); c.lineTo(-a * 70, -378 + d); } c.stroke(); } },
  canon(c, { papel, cinta, punta }) { const y = -500, fierro = mezclaColor(punta, "#2a2c3a", 0.5), aro = (y0, y1, r0, r1) => { const h = (r) => r * 0.16; bulto(c, () => { c.moveTo(-r0, y0); c.quadraticCurveTo(0, y0 + h(r0) * 2, r0, y0); c.lineTo(r1, y1); c.quadraticCurveTo(0, y1 + h(r1) * 2, -r1, y1); c.closePath(); }, fierro, 0, Math.max(r0, r1), y0, y1 + h(r1) * 1.2); };
    c.beginPath(); c.ellipse(0, y, 124, 24, 0, 0, TAU); c.fillStyle = "#07060d"; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 3.4; c.stroke(); // boca del cañón, con su bomba asomada
    bulto(c, () => c.arc(0, y - 14, 74, 0, TAU), oscuro(papel, 0.2), 0, 74, y - 88, y + 60, () => { for (const [rx, g] of [[26, 0], [58, 0], [26, Math.PI / 2], [58, Math.PI / 2]]) for (const [w, k] of [[9, "#050308"], [6, cinta], [1.6, claro(cinta, 0.45)]]) { c.strokeStyle = k; c.lineWidth = w; c.save(); c.translate(0, y - 14); c.rotate(g); c.beginPath(); c.ellipse(0, 0, rx, 76, 0, 0, TAU); c.stroke(); c.restore(); } });
    aro(y, y + 26, 124, 124); aro(y + 26, y + 74, 118, 101); aro(-62, -30, 107, 107);
    for (const [Y, R] of [[y + 13, 124], [-46, 107]]) for (let i = -3; i < 4; i++) { const x = Math.sin(i * 0.42) * R * 0.94, Z = Y + Math.cos(i * 0.42) * R * 0.16; c.beginPath(); c.arc(x, Z, 4.6, 0, TAU); c.fillStyle = "#0a0a12"; c.fill(); c.beginPath(); c.arc(x - 1.2, Z - 1.4, 2, 0, TAU); c.fillStyle = "rgba(255,236,205,.7)"; c.fill(); } },
  rueda(c, { papel, cinta, numero }) { const y = -300, R = 178; for (const [col, w, d] of [[TINTA, 17, 0], ["#8a6a3c", 12, 0], ["#4c3820", 4, 3], ["#e2c48a", 1.8, -3]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, y, R + d, 0, TAU); c.stroke(); } const l = []; for (let i = 0; i < 10; i++) { const a = (i * TAU) / 10 + 0.16; l.push([0, y, Math.cos(a) * R, y + Math.sin(a) * R]); } carrizo(c, l, 7); for (let i = 0; i < 10; i++) { const a = (i * TAU) / 10 + 0.16; tubito(c, Math.cos(a) * (R + 4), y + Math.sin(a) * (R + 4), a + 0.32, 17, 84, [cinta, papel, oscuro(numero, 0.2)][i % 3], "#0c0c14"); } },
  castillo(c, { papel, cinta, numero }) { const l = [], X = (y) => 86 + ((y + 600) / 560) * 92; for (let i = 0; i < 5; i++) { const y = -590 + i * 134, y2 = y + 134; l.push([-X(y), y, X(y), y]); if (i < 4) l.push([-X(y), y, -X(y2), y2], [X(y), y, X(y2), y2], [-X(y), y, X(y2), y2], [X(y), y, -X(y2), y2]); } carrizo(c, l, 9); for (let i = 0; i < 5; i++) { const y = -590 + i * 134; for (const s of [-1, 1]) tubito(c, s * (X(y) + 14), y, s * 0.42, 15, 88, [cinta, oscuro(numero, 0.15), papel][(i + (s > 0 ? 1 : 0)) % 3], "#0c0c14"); } for (const s of [-1, 0, 1]) tubito(c, s * 46, -606, s * 0.3, 13, 62, s ? cinta : papel, "#0c0c14"); },
};
// Dibuja el cohete en cualquier lienzo, con la boca en (0, 0). Sirve igual para la copia guardada y para el acercamiento.
export function trazarCohete(c, d, anio) {
  const f = FIGURAS.find((x) => x.id === d.figura) || FIGURAS[0], [papel, punta, cinta, numero, palo] = d.colores, F = f.tubos[f.tubos.length - 1]; c.save(); c.lineJoin = "round"; c.lineCap = "butt";
  const vara = (x, y0, y1, w = 19) => { const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, oscuro(palo, 0.75)); g.addColorStop(0.28, claro(palo, 0.22)); g.addColorStop(0.5, palo); g.addColorStop(0.82, oscuro(palo, 0.72)); g.addColorStop(1, mezclaColor(palo, "#ff9a4a", 0.55)); c.fillStyle = g; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + w, y0); c.lineTo(x + w - 3, y1); c.lineTo(x + 3, y1); c.closePath(); c.fill(); c.strokeStyle = TINTA; c.lineWidth = 2.8; c.stroke(); c.strokeStyle = alfa(oscuro(palo, 0.7), 0.6); c.lineWidth = 1.2; c.beginPath(); for (let y = y0 + 80, i = 0; y < y1; y += 96, i++) { c.moveTo(x + 3, y); c.quadraticCurveTo(x + 5 + (i % 3) * 4, y + 16, x + w - 4, y + 4); } c.stroke(); };
  (f.varas || []).forEach((x, i) => vara(x, -200, 700 + (i % 3) * 34, 15)); vara(F.r * 0.42, -60, 830);
  const tintes = { papel, punta, cinta, numero }; if (f.atras) PIEZAS[f.atras](c, tintes);
  f.tubos.forEach((t, i) => { const fr = i === f.tubos.length - 1; tubo(c, t, fr ? papel : t.k || (i % 2 ? oscuro(cinta, 0.18) : oscuro(papel, 0.25)), punta, fr || t.k ? cinta : papel, numero, fr, d.adorno, anio); }); if (f.cima) PIEZAS[f.cima](c, tintes);
  c.fillStyle = "#16110f"; c.beginPath(); c.ellipse(0, F.y1 + F.r * 0.16, F.r * 0.36, F.r * 0.11, 0, 0, TAU); c.fill(); c.strokeStyle = "#5b4a3c"; c.lineWidth = 3; c.stroke(); // la boca, de barro
  c.restore();
}
export function dibujarCohete(d, anio, esc = ESC) { const L = lienzo(IZQ * 2 * esc, (ARRIBA + ABAJO) * esc), c = L.getContext("2d"); c.scale(esc, esc); c.translate(IZQ, ARRIBA); trazarCohete(c, d, anio); return L; }
export const puntoCohete = (L, y) => [L.width / 2, (L.height * (ARRIBA + y)) / (ARRIBA + ABAJO)], puntoCerca = (L, y) => [L.width / 2, (L.height * (CERCA[1] + y)) / (CERCA[1] + CERCA[2])]; // para revisar que siga pintado
export const ponerCohete = (c, L) => c.drawImage(L, -IZQ, -ARRIBA, IZQ * 2, ARRIBA + ABAJO);
// El tubo de enfrente en grande, para el acercamiento al año.
export const CERCA = [110, 580, 40];
export function dibujarCerca(d, anio) { const [x, a, b] = CERCA, e = 3.6, L = lienzo(x * 2 * e, (a + b) * e), c = L.getContext("2d"); c.scale(e, e); c.translate(x, a); trazarCohete(c, d, anio); return L; }
export const ponerCerca = (c, L) => { const [x, a, b] = CERCA; c.drawImage(L, -x, -a, x * 2, a + b); };
export const medidas = (d) => { const f = FIGURAS.find((x) => x.id === d.figura) || FIGURAS[0], t = f.tubos[f.tubos.length - 1], z0 = t.y0 + (t.mec || 26), libre = t.y1 - 40 - z0; return { r: t.r, boca: t.r * 0.42, centro: z0 + libre / 2 + 6, largo: Math.min(t.r * 1.8, libre * 0.5) * 1.95, vara: t.r * 0.42 + 9, punta: f.punta ?? Math.min(...f.tubos.map((q) => q.y0 - (q.p || 30))) }; };

// Lenguas de fuego con picos.
export function lenguas(c, x, y, ancho, largo, cuadro, s, picos = 6, cierra = 1) {
  const r = azar(cuadro * 977 + s * 131), lado = (q) => { const l = []; for (let i = 1; i <= picos; i++) { const k = i / (picos + 0.6), w = ancho * (k < 0.22 ? 0.72 + k * 1.3 : 1) * Math.pow(1 - k * cierra, 0.8); l.push([q * w * r.entre(0.92, 1.28), k * largo * 1.02 + largo * r.entre(0.05, 0.13), q * w * r.entre(0.62, 0.8), k * largo + largo * 0.01]); } return l; };
  const d = lado(1), z = lado(-1).reverse(); c.beginPath(); c.moveTo(x - ancho * 0.62, y); c.quadraticCurveTo(x, y - ancho * 0.3, x + ancho * 0.62, y); let ay = 0;
  for (const [px, py, mx, my] of d) { c.quadraticCurveTo(x + px * 1.12, y + (ay + py) / 2, x + px, y + py); c.lineTo(x + mx, y + my); ay = my; }
  c.quadraticCurveTo(x + ancho * 0.12, y + largo * 0.94, x + r.entre(-0.12, 0.12) * ancho, y + largo * r.entre(1.04, 1.16)); c.quadraticCurveTo(x - ancho * 0.12, y + largo * 0.94, x + z[0][2], y + z[0][3]);
  z.forEach(([px, py, mx, my], i) => { if (i) c.lineTo(x + mx, y + my); c.lineTo(x + px, y + py); const sig = z[i + 1]; c.quadraticCurveTo(x + px * 1.12, y + my * 0.8, x + (sig ? sig[2] * 1.02 : -ancho * 0.62), y + (sig ? sig[3] : 0)); }); c.closePath();
}
// Chorro de pólvora: núcleo blanco, llama que se transparenta y lluvia de chispas.
export function chorro(c, colores, ancho, largo, t, n = 70) {
  if (largo < 4) return; const q = Math.floor(t * 24), [a, m, w] = colores; c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round";
  for (const [col, an, la, al, s] of [[a, 1.9, 1, 0.4, 1], [m, 1.2, 0.78, 0.5, 2], [w, 0.7, 0.5, 0.75, 3], ["#ffffff", 0.42, 0.34, 0.95, 4]]) { const g = c.createLinearGradient(0, 0, 0, largo * la * 1.1); g.addColorStop(0, alfa(col, al)); g.addColorStop(0.55, alfa(col, al * 0.55)); g.addColorStop(1, alfa(col, 0)); c.fillStyle = g; lenguas(c, 0, 0, ancho * an, largo * la, q, s, 7); c.fill(); }
  const r = azar(77), L = [[], [], []]; for (let i = 0; i < n; i++) { const v = r.entre(0.7, 1.9), f = (t * r.entre(1.7, 3.2) + r()) % 1, ab = r.entre(-1, 1) ** 3 * 1.7 + r.entre(-0.25, 0.25), y = largo * v * f, x = ab * (ancho * 0.6 + y * 0.42), l = 0.035 + 0.05 * v, y2 = y + largo * v * l, x2 = ab * (ancho * 0.6 + y2 * 0.42); L[f < 0.25 ? 2 : f < 0.62 ? 1 : 0].push(x, y, x2, y2, 1 - f); }
  c.beginPath(); for (let i = 0; i < n * 1.3; i++) { const f = (t * r.entre(0.9, 1.9) + r()) % 1, ab = r.entre(-1, 1), y = largo * (0.25 + 1.5 * f), x = ab * (ancho + y * 0.62), q = r.entre(1.2, 3.4) * (1 - f * 0.7); c.rect(x, y, q, q); } c.fillStyle = w; c.globalAlpha = 0.85; c.fill();
  L.forEach((l, i) => { c.strokeStyle = [a, m, w][i]; c.lineWidth = [2, 2.8, 3.6][i]; c.globalAlpha = [0.75, 0.95, 1][i]; c.beginPath(); for (let j = 0; j < l.length; j += 5) { c.moveTo(l[j], l[j + 1]); c.lineTo(l[j + 2], l[j + 3]); } c.stroke(); }); c.restore();
}
// Energía que rodea al cohete: vapor de luz que sube por los lados.
export function aura(c, color, t, fuerza) {
  if (fuerza <= 0.01) return; const q = Math.floor(t * 12); c.save(); c.globalCompositeOperation = "lighter"; for (const [k, al, s] of [[1.25, 0.16, 5], [0.95, 0.24, 6]]) { const g = c.createLinearGradient(0, -650, 0, 160); g.addColorStop(0, alfa(claro(color, 0.4), al * limitar(fuerza, 0, 1.4))); g.addColorStop(1, alfa(color, 0)); c.fillStyle = g; c.save(); c.translate(0, -650 - 40 * k * fuerza); lenguas(c, 0, 0, 150 * k * (0.5 + 0.5 * fuerza), (620 + 230 * limitar(fuerza, 0, 1)) * k, q, s, 9, 0.98); c.fill(); c.restore(); } c.restore();
}

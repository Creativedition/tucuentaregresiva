// Todo lo que se ve: plataforma, vuelo por tomas, estallido, letras y tarjeta final.
// Se dibuja a partir del segundo "t", así el video repite el lanzamiento tal cual, con las vueltas que dio cada quien.
import { TAU, limitar, mezclar, suave, rebote, azar, lienzo, claro, oscuro, mezclaColor, alfa } from "./base.js?v=1";
import { DESPEGA, CUENTA, PULSO, ESTALLA, LIBRE, NOMBRE, RENGLON, ANIO, CIERRE, CREDITO, NUEVO } from "./config.js?v=1";
import { TINTA, dibujarCohete, ponerCohete, anchoTobera, fuego, aura, lenguas } from "./cohete.js?v=1";
import { mensaje, renglon, poner } from "./letras.js?v=1";

export const ANCHO = 720;
export const PASO = 1 / 60;
const GIRO = 0.6; // lo más que se inclina la punta, en radianes

// Tomas, como cortes de caricatura. y: altura de la tobera (0 arriba, 1 abajo). e: tamaño. g: inclinación de la cámara.
const TOMAS = [
  { t: 0, n: "suelo", y: 0.665, e: 0.62, g: 0 }, { t: 2.6, n: "nubes", y: 0.72, e: 0.78, g: -0.14 }, { t: 4.2, n: "corte", y: 0.99, e: 1.3, g: 0.12 },
  { t: 5, n: "cosmos", y: 0.6, e: 0.52, g: 0.05 }, { t: 6.6, n: "perfil", y: 0.66, e: 0.72, g: 1.3 }, { t: LIBRE, n: "tunel", y: 0.7, e: 0.78, g: 0 },
];
const tomaEn = (t) => { let k = TOMAS[0]; for (const x of TOMAS) if (t >= x.t) k = x; return k; };
export const FIN_VUELO = ESTALLA - 0.2; // el silencio de antes del trueno
const LADO = 108; // cuánto se corre el cohete hacia los lados
const vel = (t) => (t < DESPEGA ? 0 : limitar((t - DESPEGA) * 640, 0, 1250) + Math.max(0, t - 6.6) * 420); // unidades por segundo
const altura = (() => { const l = [0]; for (let i = 1; i <= 60 * 10; i++) l.push(l[i - 1] + vel(i * PASO) * PASO); return (t) => { const k = limitar(t * 60, 0, l.length - 1), i = Math.floor(k); return mezclar(l[i], l[Math.min(i + 1, l.length - 1)], k - i); }; })();

// El volante: el dedo jala la punta y el cohete la sigue con un poquito de rebote. Guarda el camino para repetirlo.
export class Ruta {
  constructor(puntos = [[0, 0, 0]]) { this.p = puntos; this.va = 0; this.vx = 0; }
  hasta(t, dedo) { while (this.p.length <= t * 60) this.paso(dedo); }
  paso(dedo) {
    const t = this.p.length * PASO, u = t < DESPEGA + 0.25 || t > LIBRE ? 0 : dedo; let [a, x, bx] = this.p[this.p.length - 1];
    this.va += ((u - a) * 120 - this.va * 12) * PASO; a = limitar(a + this.va * PASO, -1.25, 1.25);
    this.vx += (a * 5.4 - this.vx * 1.9 - x * (t > LIBRE ? 5 : 1.9)) * PASO; x = limitar(x + this.vx * PASO, -1.05, 1.05);
    bx += Math.sin(a * GIRO) * vel(t) * PASO; this.p.push([a, x, bx].map((v) => Math.round(v * 1e4) / 1e4));
  }
  en(t) { const l = this.p, k = limitar(t * 60, 0, l.length - 1), i = Math.floor(k), a = l[i], b = l[Math.min(i + 1, l.length - 1)]; return [0, 1, 2].map((j) => mezclar(a[j], b[j], k - i)); }
}

// [segundo, lado, altura, tamaño]. Son los mismos truenos que trae el audio.
const FUEGOS = [[9.75, -0.5, 0.2, 0.6], [10.2, 0.5, 0.26, 0.65], [10.6, -0.4, 0.13, 0.9], [10.72, 0.5, 0.3, 0.9], [11.4, 0.1, 0.12, 0.7], [11.85, -0.6, 0.24, 0.65], [12.2, 0.6, 0.16, 0.8], [12.65, 0, 0.1, 0.7], [13.15, -0.5, 0.16, 0.6], [13.8, 0.5, 0.13, 0.75], [14.3, -0.2, 0.1, 0.6], [14.75, 0.45, 0.24, 0.45]];

// ——— Piezas pintadas una sola vez ———
function hacerCosmos(color) {
  const L = lienzo(720, 1440), c = L.getContext("2d"), r = azar(88); c.fillStyle = "#0b0826"; c.fillRect(0, 0, 720, 1440);
  const nube = (x, y, q, col, a) => { for (const dy of [-1440, 0, 1440]) { const g = c.createRadialGradient(x, y + dy, 0, x, y + dy, q); g.addColorStop(0, alfa(col, a)); g.addColorStop(0.5, alfa(col, a * 0.42)); g.addColorStop(1, alfa(col, 0)); c.fillStyle = g; c.fillRect(0, y + dy - q, 720, q * 2); } };
  for (let i = 0; i < 9; i++) nube(r.entre(0, 720), i * 160, r.entre(260, 420), ["#2a1a7a", "#14357f", "#3b1568"][i % 3], 0.55);
  c.globalCompositeOperation = "lighter"; for (let i = 0; i < 46; i++) { const k = i / 46, x = 360 + Math.sin(k * TAU) * 190 + r.entre(-120, 120); nube(x, k * 1440, r.entre(60, 190), [color, "#c23a8a", "#3b6cf0", "#7a35d9"][i % 4], r.entre(0.1, 0.24)); }
  c.globalCompositeOperation = "source-over"; for (let i = 0; i < 16; i++) { const k = i / 16; nube(360 + Math.sin(k * TAU + 0.5) * 150, k * 1440 + r.entre(-40, 40), r.entre(50, 110), "#070417", 0.42); }
  c.globalCompositeOperation = "lighter"; for (let i = 0; i < 420; i++) { c.fillStyle = `rgba(255,255,255,${r.entre(0.15, 0.7)})`; const q = r() < 0.9 ? 1.4 : 2.6; c.fillRect(r.entre(0, 720), r.entre(0, 1440), q, q); }
  return L;
}
function hacerNube(s) { // sombra morada, cuerpo y filo de luz
  const L = lienzo(560, 260), c = L.getContext("2d"), r = azar(s), b = []; for (let i = 0; i < 13; i++) { const k = i / 12; b.push([60 + k * 440, 170 - Math.sin(k * Math.PI) * r.entre(20, 74), 34 + Math.sin(k * Math.PI) * r.entre(26, 54)]); }
  const bola = (dx, dy, e) => { c.beginPath(); for (const [x, y, q] of b) { c.moveTo(x + dx + q * e, y + dy); c.arc(x + dx, y + dy, q * e, 0, TAU); } };
  bola(0, 0, 1); c.fillStyle = "#4a3f8f"; c.fill(); c.globalCompositeOperation = "source-atop"; bola(-7, -20, 0.98); c.fillStyle = "#8a86d6"; c.fill(); bola(-13, -40, 0.9); c.fillStyle = "#e6e2ff"; c.fill(); bola(-17, -58, 0.76); c.fillStyle = "#ffffff"; c.fill();
  c.globalCompositeOperation = "destination-out"; const g = c.createLinearGradient(0, 150, 0, 250); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,1)"); c.fillStyle = g; c.fillRect(0, 140, 560, 120); return L;
}
function hacerPlaneta() {
  const L = lienzo(420, 420), c = L.getContext("2d"); c.translate(210, 210); const anillo = (a, b) => { for (const [q, w, col] of [[196, 17, TINTA], [196, 11, "#f3c86a"], [172, 10, "#b0632f"], [158, 6, "#ffe9b0"]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(0, 0, q, q * 0.24, -0.32, a, b); c.stroke(); } };
  anillo(Math.PI, TAU); c.save(); c.beginPath(); c.arc(0, 0, 112, 0, TAU); c.fillStyle = "#d9502f"; c.fill(); c.clip(); c.rotate(-0.32); [["#f08a45", -84, 26], ["#ffc67a", -44, 15], ["#a82c33", -10, 24], ["#f08a45", 26, 14], ["#7c1f3b", 60, 40]].forEach(([k, y, h]) => { c.fillStyle = k; c.fillRect(-130, y, 260, h); }); c.rotate(0.32);
  c.fillStyle = "rgba(20,6,40,.62)"; c.beginPath(); c.arc(0, 0, 114, 0, TAU); c.arc(-44, -34, 122, 0, TAU, true); c.fill("evenodd"); c.restore(); c.strokeStyle = TINTA; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 112, 0, TAU); c.stroke(); anillo(0, Math.PI); return L;
}
const SUELO = 470;
function hacerSuelo(fuegoCol) { // mar de noche, cerros con luces y la plataforma
  const L = lienzo(1000, SUELO), c = L.getContext("2d"), r = azar(41), cerro = (y, a, col, s) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, SUELO); for (let x = 0; x <= 1000; x += 20) c.lineTo(x, y - a * (0.5 + 0.5 * Math.sin(x * 0.009 + s)) - a * 0.35 * Math.sin(x * 0.027 + s * 2) - (x % 40 ? 5 : 0)); c.lineTo(1000, SUELO); c.fill(); };
  cerro(128, 74, "#35296b", 1); cerro(150, 46, "#221a4c", 3.4); for (let i = 0; i < 150; i++) { c.fillStyle = r() < 0.7 ? "#ffcf6b" : "#ff8f5a"; c.globalAlpha = r.entre(0.35, 1); c.fillRect(r.entre(0, 1000), r.entre(128, 158), 3, r() < 0.2 ? 6 : 3); } c.globalAlpha = 1;
  const g = c.createLinearGradient(0, 160, 0, 330); g.addColorStop(0, "#4a3b98"); g.addColorStop(1, "#140e35"); c.fillStyle = g; c.fillRect(0, 160, 1000, 200); for (let i = 0; i < 120; i++) { const y = 164 + r() * r() * 170, k = (y - 160) / 170; c.fillStyle = r() < 0.4 ? "#ffd58a" : "#9d92ea"; c.globalAlpha = r.entre(0.15, 0.6); c.fillRect(r.entre(-20, 1000), y, 14 + k * 90, 2 + k * 3); } c.globalAlpha = 1;
  c.fillStyle = "#0f0a26"; c.beginPath(); c.moveTo(0, 330); c.quadraticCurveTo(260, 292, 500, 300); c.quadraticCurveTo(740, 292, 1000, 336); c.lineTo(1000, SUELO); c.lineTo(0, SUELO); c.fill(); c.strokeStyle = "#5a49b5"; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 330); c.quadraticCurveTo(260, 292, 500, 300); c.quadraticCurveTo(740, 292, 1000, 336); c.stroke();
  const losa = (y, w, h, col, luz_) => { c.fillStyle = TINTA; c.fillRect(500 - w - 5, y - 5, w * 2 + 10, h + 10); c.fillStyle = col; c.fillRect(500 - w, y, w * 2, h); c.fillStyle = oscuro(col, 0.45); c.fillRect(500 + w * 0.35, y, w * 0.65, h); c.fillStyle = luz_; c.fillRect(500 - w, y, w * 2, 5); };
  losa(352, 262, 34, "#3a3463", "#8d82d8"); losa(318, 196, 34, "#4b4480", "#a79cf0"); losa(290, 122, 28, "#5d5597", "#f3c65c"); c.fillStyle = fuegoCol; for (let i = -5; i < 6; i++) { c.beginPath(); c.moveTo(500 + i * 34 - 9, 346); c.lineTo(500 + i * 34, 326); c.lineTo(500 + i * 34 + 9, 346); c.fill(); }
  return L;
}
function hacerGlobo(col) { const L = lienzo(256, 256), c = L.getContext("2d"), g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, alfa(claro(col, 0.6), 1)); g.addColorStop(0.25, alfa(col, 0.6)); g.addColorStop(1, alfa(col, 0)); c.fillStyle = g; c.fillRect(0, 0, 256, 256); return L; }
let comunes = null;

export class Vuelo {
  // diseno: { figura, adorno, colores, conNombre, fuego, energia, letra }
  constructor({ diseno, nombre, texto, alto = 1280, direccion = "", ruta = null }) { this.H = alto; this.dir = direccion; this.ruta = ruta || new Ruta(); this.cambiar(diseno, nombre, texto); }
  cambiar(d, nombre, texto) {
    this.d = d; this.nombre = nombre; this.texto = texto; comunes ||= { nubes: [3, 9, 21].map(hacerNube), planeta: hacerPlaneta(), blanco: hacerGlobo("#ffffff") };
    const k = d.energia; if (this.kCosmos !== k) { this.kCosmos = k; this.cosmos = hacerCosmos(k); this.brillo = hacerGlobo(k); } const nn = d.luces.join(); if (this.kLuces !== nn) { this.kLuces = nn; this.neones = d.luces.map(hacerGlobo); } const f = d.fuego.join(); if (this.kFuego !== f) { this.kFuego = f; this.suelo = hacerSuelo(d.fuego[1]); this.lumbre = hacerGlobo(d.fuego[1]); this.cifras = {}; }
    const q = JSON.stringify([d.figura, d.adorno, d.colores, d.conNombre && nombre]); if (this.kCohete !== q) { this.kCohete = q; this.cohete = dibujarCohete(d, nombre); this.tob = anchoTobera(d); }
    const m = JSON.stringify([d.letra, nombre, texto]); if (this.kLetras !== m) { this.kLetras = m; this.letras = mensaje(nombre, texto, d.letra); this.final = null; }
  }
  halo(c, L, x, y, q, a = 1) { c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = limitar(a, 0, 1); c.drawImage(L, x - q, y - q, q * 2, q * 2); c.restore(); }
  temblor(t, f) { const r = azar(Math.floor(t * 30) + 5); return [r.entre(-f, f), r.entre(-f, f)]; }

  // ——— Fondos ———
  estrellas(c, bx, by, largo, dir, n = 1) { // rayitas en la dirección del vuelo
    const H = this.H + 200, r = azar(17); c.strokeStyle = "#fff"; c.lineCap = "round";
    for (const [p, w, a, m] of [[0.25, 1.8, 0.55, 46], [0.55, 2.8, 0.8, 30], [1, 4.4, 0.95, 14]]) { c.globalAlpha = a; c.lineWidth = w; c.beginPath(); const dx = Math.sin(dir) * largo * p, dy = Math.cos(dir) * largo * p; for (let i = 0; i < m * n; i++) { const x = ((((r() * 920 - bx * p) % 920) + 920) % 920) - 100, y = ((((r() * H + by * p) % H) + H) % H) - 100; c.moveTo(x, y); c.lineTo(x + dx + 0.1, y - dy); } c.stroke(); } c.globalAlpha = 1;
  }
  fondoCosmos(c, bx, by) { const y = (by * 0.1) % 1440; c.save(); c.translate(360 - ((bx * 0.03) % 60), 0); c.scale(1.24, 1); for (let k = -1; k * 1440 + y < this.H + 80; k++) c.drawImage(this.cosmos, -360, k * 1440 + y - 60); c.restore(); }
  cielo(c, alto) { const H = this.H, k = limitar(alto / 2600, 0, 1), g = c.createLinearGradient(0, -80, 0, H + 80); g.addColorStop(0, mezclaColor("#0a0730", "#070522", k)); g.addColorStop(0.45, mezclaColor("#2b1a74", "#182a86", k)); g.addColorStop(0.78, mezclaColor("#93328c", "#5a56d6", k)); g.addColorStop(1, mezclaColor("#ff8a5c", "#ffb27a", k)); c.fillStyle = g; c.fillRect(-120, -120, 960, H + 240); }
  luna(c, y) { if (y > this.H) return; this.halo(c, comunes.blanco, 566, y, 190, 0.4); c.fillStyle = "#fff4d6"; c.beginPath(); c.arc(566, y, 56, 0, TAU); c.fill(); c.fillStyle = "#e3c9a8"; c.beginPath(); c.arc(566, y, 56, -0.9, 2.2); c.arc(550, y - 12, 58, 1.95, -0.65, true); c.fill(); }
  bancoNubes(c, bx, by, n, e, p, s, a = 1) { const r = azar(s), H = this.H + 700; c.globalAlpha = a; for (let i = 0; i < n; i++) { const q = e * r.entre(0.8, 1.5), x = ((((r() * 1300 - bx * p) % 1300) + 1300) % 1300) - 290, y = ((((i / n) * H + r() * 160 + by * p) % H) + H) % H - 350; c.drawImage(comunes.nubes[i % 3], x - 280 * q, y - 130 * q, 560 * q, 260 * q); } c.globalAlpha = 1; }
  suelos(c, t, by, bx) { // cae hacia abajo conforme sube el cohete
    const y0 = this.H * TOMAS[0].y - 290 + 26 + by; if (y0 > this.H + 80) return; c.drawImage(this.suelo, -140 - bx * 0.6, y0, 1000, SUELO); c.fillStyle = "#0f0a26"; if (y0 + SUELO < this.H + 100) c.fillRect(-140, y0 + SUELO - 2, 1000, this.H + 100 - y0 - SUELO + 4);
  }
  humo(c, t, by, fuerza = 1) { // bolas de humo de caricatura: orilla oscura, cuerpo y luz
    const u = t - 0.35; if (u < 0) return; const r = azar(63), piso = this.H * TOMAS[0].y + 34 + by, l = []; for (let i = 0; i < 46; i++) { const b = i * 0.046, s = i % 2 ? 1 : -1, v = u - b, d = r.entre(120, 430), g = r.entre(34, 82), z = r.entre(-6, 70), al = r.entre(0, 60); if (v < 0) continue; const k = 1 - Math.exp(-v * 1.7); l.push([360 + s * d * k * fuerza, piso + z - al * v * 0.7 * k, g * (0.35 + 0.9 * k) * limitar(3.4 - v * 0.62, 0, 1)]); }
    const [a, m] = this.d.fuego, tono = (col, dx, dy, e) => { c.fillStyle = col; c.beginPath(); for (const [x, y, q] of l) if (q > 1) { c.moveTo(x + dx * q + q * e, y + dy * q); c.arc(x + dx * q, y + dy * q, Math.max(0.1, q * e), 0, TAU); } c.fill(); }; tono(TINTA, 0, 0, 1.09); tono(mezclaColor("#5b4a86", a, 0.35), 0, 0, 1); tono(mezclaColor("#b9acd8", m, 0.4), 0.06, -0.14, 0.82); tono(mezclaColor("#ffffff", m, 0.22), 0.1, -0.3, 0.55);
  }
  rayas(c, x, y, t, col, a, n = 44, dentro = 250, s = 1) { // líneas de concentración hacia el cohete
    if (a <= 0) return; const r = azar(Math.floor(t * 15) * 71 + s), R = Math.hypot(ANCHO, this.H); c.fillStyle = alfa(col, a); c.beginPath(); for (let i = 0; i < n; i++) { const g = ((i + r()) / n) * TAU, w = r.entre(0.004, 0.026), d = dentro * r.entre(0.85, 1.9); c.moveTo(x + Math.cos(g) * d, y + Math.sin(g) * d); c.lineTo(x + Math.cos(g - w) * R, y + Math.sin(g - w) * R); c.lineTo(x + Math.cos(g + w) * R, y + Math.sin(g + w) * R); c.closePath(); } c.fill();
  }
  ventarron(c, t, dir, col1, col2) { // fondo de puras líneas rápidas, para el corte de cerca
    { const g = c.createLinearGradient(0, 0, 0, this.H); g.addColorStop(0, claro(col2, 0.25)); g.addColorStop(0.45, col2); g.addColorStop(1, col1); c.fillStyle = g; } c.fillRect(-300, -300, 1320, this.H + 600); c.save(); c.translate(360, this.H / 2); c.rotate(dir); const r = azar(29), L = this.H * 1.5; for (let i = 0; i < 150; i++) { const x = r.entre(-640, 640), w = r.entre(3, 40) * (r() < 0.25 ? 1.6 : 0.6), h = r.entre(300, 900), v = r.entre(2600, 4300), y = ((r() * (L + h) + t * v) % (L + h)) - L / 2 - h; c.fillStyle = [col2, claro(col2, 0.45), "#ffffff", oscuro(col1, 0.5)][Math.floor(r() * 4)]; c.globalAlpha = r.entre(0.25, 0.85); c.beginPath(); c.moveTo(x, y); c.lineTo(x + w / 2, y + h * 0.5); c.lineTo(x, y + h); c.lineTo(x - w / 2, y + h * 0.5); c.fill(); } c.restore(); c.globalAlpha = 1;
  }
  fondo(c, n, t, by, bx, dir, px, py) {
    const v = vel(t), H = this.H;
    if (n === "suelo") { this.cielo(c, by); this.estrellas(c, bx * 0.2, by * 0.2, v * 0.006, dir, 0.7); this.luna(c, H * 0.17 + by * 0.12); if (by > 60) this.bancoNubes(c, bx, by - 900, 6, 0.8, 0.5, 5, limitar(by / 500, 0, 0.75)); this.suelos(c, t, by, bx); if (t > 0.2) this.halo(c, this.lumbre, 360, H * 0.68 + by, 420, suave((t - 0.2) / 1) * 0.75); this.humo(c, t, by); }
    else if (n === "nubes") { this.cielo(c, 2600); this.estrellas(c, bx, by, v * 0.02, dir, 0.6); this.bancoNubes(c, bx, by, 9, 0.7, 0.5, 5, 0.55); this.bancoNubes(c, bx, by, 6, 1.15, 1.05, 14, 0.95); }
    else if (n === "corte") this.ventarron(c, t, dir * 0.8, oscuro(this.d.energia, 0.55), this.d.energia);
    else { this.fondoCosmos(c, bx, by); if (n === "cosmos") c.drawImage(comunes.planeta, 40 - bx * 0.05, H * 0.1 + (t - 5) * 90, 340, 340); if (n === "tunel") this.halo(c, comunes.blanco, 360, H * 0.36, 240 + (t - LIBRE) * 900, 0.5 + (t - LIBRE) * 0.6); this.estrellas(c, bx, by, v * (n === "cosmos" ? 0.05 : 0.1), dir, n === "cosmos" ? 1 : 1.5); }
  }

  // ——— Cohete en vuelo ———
  estela(c, t, px, py, e, fuerza) { // se dobla según el camino que lleva
    const [, x0, b0] = this.ruta.en(t), a0 = altura(t), n = 30, l = []; for (let j = 0; j <= n; j++) { const s = t - j * 0.03; if (s < DESPEGA - 0.02) break; const [, x, bx] = this.ruta.en(s); l.push([px + ((x - x0) * LADO + (bx - b0) * 0.8) * (0.6 + e * 0.4), py + (a0 - altura(s)) * 0.95 * (0.6 + e * 0.4)]); } if (l.length < 3) return;
    const [f, m, w] = this.d.fuego; c.save(); c.globalCompositeOperation = "lighter"; for (const [col, an, al] of [[f, 1.5, 0.34], [m, 0.9, 0.42], [w, 0.4, 0.55]]) { const r = azar(Math.floor(t * 14) + 3); c.fillStyle = alfa(col, al * fuerza); c.beginPath(); const L = [], R = []; l.forEach(([x, y], j) => { const k = j / n, q = this.tob * e * an * (1.1 + k * 0.9) * Math.pow(1 - k, 0.7) * r.entre(0.85, 1.2), p = l[Math.min(j + 1, l.length - 1)], o = l[Math.max(j - 1, 0)], g = Math.atan2(p[1] - o[1], p[0] - o[0]); L.push([x + Math.sin(g) * q, y - Math.cos(g) * q]); R.push([x - Math.sin(g) * q, y + Math.cos(g) * q]); }); [...L, ...R.reverse()].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.fill(); } c.restore();
  }
  nave(c, x, y, e, g, t, llama, energia, chorro = 0) {
    c.save(); c.translate(x, y); c.rotate(g); c.scale(e, e); if (energia > 0) { this.halo(c, this.brillo, 0, -280, 470, 0.5 * energia); aura(c, this.d.energia, t, energia); } if (llama > 2) this.halo(c, this.lumbre, 0, 40, 150 + llama * 0.5, 0.75);
    c.save(); c.translate(0, 18); fuego(c, this.d.fuego, this.tob, llama, t); c.restore(); ponerCohete(c, this.cohete);
    if (Math.abs(chorro) > 0.12) { const s = Math.sign(chorro), r = azar(Math.floor(t * 14) + 90); c.save(); c.translate(-s * 52, -470); c.rotate(s * 1.35); for (const [i, k] of [[1, 1], [2, 0.6]]) { c.fillStyle = this.d.fuego[i]; lenguas(c, 0, 0, 20 * k, 150 * Math.min(1.2, Math.abs(chorro)) * k * r.entre(0.8, 1.2), Math.floor(t * 14), i, 3); c.fill(); } c.restore(); } // chorro que empuja la punta
    c.restore();
  }
  cifra(n) { return (this.cifras[n] ||= (() => { const [a, m] = this.d.fuego, L = lienzo(480, 400), c = L.getContext("2d"); c.translate(240, 300); c.transform(1, -0.05, -0.16, 1, 0, 0); c.textAlign = "center"; c.lineJoin = "round"; c.font = "270px Anton"; const t = String(n); c.strokeStyle = TINTA; c.lineWidth = 46; c.strokeText(t, 6, 10); c.strokeStyle = a; c.lineWidth = 26; c.strokeText(t, 0, 0); c.strokeStyle = TINTA; c.lineWidth = 10; c.strokeText(t, 0, 0); const g = c.createLinearGradient(0, -250, 0, 10); g.addColorStop(0, "#fff"); g.addColorStop(0.5, claro(m, 0.55)); g.addColorStop(0.52, m); g.addColorStop(1, claro(m, 0.35)); c.fillStyle = g; c.fillText(t, 0, 0); return { L, w: 480, h: 400 }; })()); }
  cuentaAtras(c, t) {
    const k = Math.floor((t - CUENTA) / PULSO + 1e-6); if (t < CUENTA || k > 9) return; const u = t - CUENTA - k * PULSO, x = tomaEn(t).n === "perfil" ? 0 : this.ruta.en(CUENTA + k * PULSO)[1], lado = Math.abs(x) > 0.12 ? -Math.sign(x) : k % 2 ? 1 : -1, y = Math.max(230, this.H * 0.2), e = u < 0.13 ? mezclar(2.5, 0.96, suave(u / 0.13)) : 1 + 0.05 * u; if (u < 0.16) { c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = alfa(this.d.fuego[1], 0.26 * (1 - u / 0.16)); c.fillRect(-10, -10, 740, this.H + 20); c.restore(); }
    poner(c, this.cifra(10 - k), 360 + lado * 212 * (k ? 1 : 0.9), y, e * 0.92, 0, limitar(u / 0.07, 0, 1) * (1 - suave((u - 0.64) / 0.14)));
  }
  volar(c, t) {
    const H = this.H, k = tomaEn(t), u = t - k.t, n = k.n, [a, x, bx] = this.ruta.en(t), by = altura(t), dir = a * GIRO, sube = n === "suelo" ? suave((t - DESPEGA) / 1.7) : 0, enc = limitar((t - 0.08) / (DESPEGA - 0.08), 0, 1), perfil = n === "perfil", [sx, sy] = this.temblor(t, t < DESPEGA ? enc * enc * 7 : n === "tunel" ? 5 + u * 12 : 7 * Math.exp(-(t - DESPEGA) * 0.7) + 2.2);
    let e = k.e * (1 + 0.045 * u) + sube * 0.04, px = 360 + x * (n === "corte" ? 30 : LADO), py = H * (k.y - sube * 0.05) + Math.sin(t * 5) * 5, g = n === "corte" ? dir * 0.55 : dir;
    if (n === "corte") py += 60 * (1 - suave(u / 0.35)); // entra de golpe a cuadro
    if (n === "tunel") { const v = suave(u / (FIN_VUELO - LIBRE)); e = mezclar(0.86, 0.1, v ** 1.5); py = mezclar(H * 0.72, H * 0.4, v); px = mezclar(px, 360, v); g += Math.sin(u * 30) * 0.02; } // se va solo hacia la luz
    c.save(); c.translate(360 + sx, H / 2 + sy);
    if (perfil) { c.save(); c.scale(1.08, 1.08); c.translate(-360, -H / 2); this.fondoCosmos(c, by * 0.05, 900); const m = 640 - u * 210; this.halo(c, this.brillo, m, H * 0.44, 520, 0.75); c.fillStyle = "#fff1cf"; c.beginPath(); c.arc(m, H * 0.44, 208, 0, TAU); c.fill(); c.fillStyle = "#ecd2ae"; c.beginPath(); for (const [ox, oy, q] of [[-70, -60, 38], [40, -110, 22], [60, 40, 52], [-50, 90, 27], [-120, 30, 18]]) { c.moveTo(m + ox + q, H * 0.44 + oy); c.arc(m + ox, H * 0.44 + oy, q, 0, TAU); } c.fill(); c.restore(); }
    c.rotate(k.g + (perfil ? 0 : a * 0.05)); const z = perfil ? 1 : 1.05 + Math.abs(k.g) * 0.75; c.scale(z, z); c.translate(-360, -H / 2);
    if (perfil) { c.save(); c.translate(360, H / 2); c.scale(1.7, 1); c.translate(-360, -H / 2); this.estrellas(c, bx, by, vel(t) * 0.12, dir * 0.5, 1.3); c.restore(); px = 360 + x * 90; py = H / 2 + 330 - suave(u / 0.5) * 90; g = dir * 0.8; } else this.fondo(c, n, t, by, bx, dir, px, py);
    const ener = t < DESPEGA ? enc : n === "tunel" ? 1.15 : 0.8 + 0.2 * Math.sin(t * 3);
    if (t < DESPEGA) this.rayas(c, px, py - 180, t, this.d.fuego[2], enc * 0.42, 40, 330); if (n === "tunel") this.rayas(c, 360, H * 0.38, t, "#ffffff", 0.5, 64, 170);
    this.estela(c, t, px, py, e, n === "tunel" ? 0.5 : 1); const llama = t < 0.1 ? 0 : t < DESPEGA ? 40 + 120 * enc * enc : t < DESPEGA + 0.35 ? 430 : { suelo: 330, nubes: 330, corte: 300, cosmos: 380, perfil: 440, tunel: 620 }[n]; this.nave(c, px, py, e, g, t, llama, ener, n === "tunel" ? 0 : (this.ruta.en(t + 0.02)[0] - this.ruta.en(t - 0.06)[0]) * 5);
    if (t < DESPEGA + 0.4) { this.piedras(c, px, H * k.y, t, enc); if (t < DESPEGA) this.chispas(c, px, py, t, enc); } if (n === "nubes") this.bancoNubes(c, bx * 1.4, by * 1.7, 3, 1.5, 1, 33, 0.5);
    if (n === "tunel") this.halo(c, comunes.blanco, 360, H * 0.4 - 40, 120 + 900 * suave((u - 0.25) / 0.35), suave((u - 0.2) / 0.3)); if (perfil && u < 0.5) { c.save(); c.translate(px, py); c.rotate(g); c.translate(0, -600 * e); this.lucero(c, 0, 0, 165 * Math.sin((u / 0.5) * Math.PI), u); c.restore(); }
    c.restore(); this.vineta(c, 0.5); this.cuentaAtras(c, t); if (u < 0.09 && k.t) { c.fillStyle = `rgba(255,255,255,${0.7 * (1 - u / 0.09)})`; c.fillRect(0, 0, 720, H); }
  }
  lucero(c, x, y, q, g = 0) { if (q < 1) return; this.halo(c, comunes.blanco, x, y, q * 0.6, 0.9); c.save(); c.translate(x, y); c.rotate(g); c.fillStyle = "#fff"; c.beginPath(); for (let j = 0; j < 8; j++) { const a = (j * Math.PI) / 4, d = j % 2 ? q * 0.07 : q; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.closePath(); c.fill(); c.restore(); }
  piedras(c, x, y, t, enc) { // la energía levanta piedritas del piso
    const r = azar(314), v = Math.max(0, t - DESPEGA); for (let i = 0; i < 20; i++) { const s = i % 2 ? 1 : -1, d = r.entre(110, 330), b = r.entre(0.05, 0.4), q = r.entre(6, 21), u = t - b, h = r.entre(90, 420), g = r.entre(-3, 3); if (u < 0) continue; const X = x + s * (d + v * 900), Y = y + 30 - h * suave(u / 0.9) + 20 * Math.sin(u * 5 + i) - v * 300; c.save(); c.translate(X, Y); c.rotate(g * u); c.beginPath(); for (let j = 0; j < 6; j++) { const a = (j / 6) * TAU, k = q * (0.75 + 0.4 * Math.sin(i * 7 + j * 2.4)); c.lineTo(Math.cos(a) * k, Math.sin(a) * k); } c.closePath(); c.fillStyle = "#4b4480"; c.fill(); c.lineWidth = 4; c.strokeStyle = TINTA; c.stroke(); c.fillStyle = alfa(this.d.energia, 0.8 * enc); c.beginPath(); c.arc(-q * 0.25, -q * 0.25, q * 0.32, 0, TAU); c.fill(); c.restore(); }
  }
  chispas(c, x, y, t, k) { const r = azar(Math.floor(t * 20)), [, m, w] = this.d.fuego; c.lineCap = "round"; for (let i = 0; i < 26 * k + 4; i++) { const g = r.entre(0.1, Math.PI - 0.1), d = r.entre(20, 190 * (0.4 + k)), q = r.entre(8, 34); c.strokeStyle = r() < 0.5 ? m : w; c.lineWidth = r.entre(2, 5); c.beginPath(); c.moveTo(x + Math.cos(g) * d, y + 14 + Math.sin(g) * d * 0.4); c.lineTo(x + Math.cos(g) * (d + q), y + 14 + Math.sin(g) * (d + q) * 0.4); c.stroke(); } }
  vineta(c, a) { const H = this.H, g = c.createRadialGradient(360, H / 2, H * 0.32, 360, H / 2, H * 0.72); g.addColorStop(0, "rgba(4,2,16,0)"); g.addColorStop(1, `rgba(4,2,16,${a})`); c.fillStyle = g; c.fillRect(0, 0, 720, H); }

  // ——— Estallido y fiesta ———
  flor(c, t, x, y, tam, s, n, cols) { // luz en círculo: anillos de chispas neón que se abren parejos, cuelgan y titilan
    const vida = 1.35 + tam * 0.55; if (t < 0 || t > vida) return; const r = azar(s), K = 2.7, cola = 0.09 + 0.05 * tam, pos = (vx, vy, q) => { const m = (1 - Math.exp(-K * q)) / K; return [x + vx * m, y + vy * m + 62 * q * q]; }, grupos = cols.map(() => []), brasa = [], cuadro = Math.floor(t * 18);
    const cual = this.neones[this.d.luces.indexOf(cols[0])] || this.brillo; this.halo(c, cual, x, y, tam * (330 + 260 * suave(t / 0.5)), 0.62 * (1 - t / vida) ** 1.5);
    const aros = tam > 1 ? [1, 0.78, 0.56, 0.34] : [1, 0.68, 0.36], total = aros.reduce((a, b) => a + b, 0); aros.forEach((q, k) => { const m = Math.round((n * q) / total), giro = r() * TAU; for (let i = 0; i < m; i++) { const g = giro + (i / m) * TAU + r.entre(-0.02, 0.02), v = tam * 1420 * q * r.entre(0.96, 1.04), vx = Math.cos(g) * v, vy = Math.sin(g) * v, muere = vida * r.entre(0.72, 1); if (t > muere || (t > muere * 0.6 && (cuadro + i * 5) % 3 === 0)) continue; const [ax, ay] = pos(vx, vy, t), [bx, by] = pos(vx, vy, Math.max(0, t - cola - t * 0.07)); grupos[k % cols.length].push(ax, ay, bx, by); brasa.push(ax, ay); } });
    c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round"; const al = 1 - suave((t - vida * 0.6) / (vida * 0.4)), traza = (l, w, col, a) => { c.strokeStyle = col; c.lineWidth = w; c.globalAlpha = a; c.beginPath(); for (let i = 0; i < l.length; i += 4) { c.moveTo(l[i], l[i + 1]); c.lineTo(l[i + 2], l[i + 3]); } c.stroke(); };
    grupos.forEach((l, i) => { const m = l.map((q, j) => (j % 4 < 2 ? q : q + (q - l[j - 2]) * 1.5)); traza(m, 2.4, cols[i], 0.5 * al); traza(l, 17 * (0.6 + tam * 0.5), cols[i], 0.15 * al); traza(l, 8 * (0.6 + tam * 0.5), cols[i], 0.4 * al); traza(l, 3.8, claro(cols[i], 0.3), al); }); c.globalAlpha = al; c.fillStyle = "#fff"; c.beginPath(); const q = 2.4 + tam * 1.2; for (let i = 0; i < brasa.length; i += 2) { c.moveTo(brasa[i] + q, brasa[i + 1]); c.arc(brasa[i], brasa[i + 1], q, 0, TAU); } c.fill(); c.restore();
  }
  picos(c, x, y, R, r, n, s, col) { const q = azar(s); c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU, d = i % 2 ? r * q.entre(0.8, 1.2) : R * q.entre(0.55, 1.1); c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } c.closePath(); c.fill(); }
  fiesta(c, t) {
    const H = this.H, u = t - ESTALLA, X = 360, Y = H * 0.4;
    if (u < 0) { c.fillStyle = "#05030f"; c.fillRect(0, 0, 720, H); const k = 1 + u / 0.2; this.halo(c, comunes.blanco, X, Y, 26 + 60 * k * k, 1); c.fillStyle = "#fff"; c.fillRect(X - 360 * k * k, Y - 1.5, 720 * k * k, 3); return; } // silencio
    if (u < 0.09) { c.fillStyle = "#fff"; c.fillRect(0, 0, 720, H); this.picos(c, X, Y, 900, 250, 22, 4, TINTA); this.picos(c, X, Y, 560, 170, 18, 9, "#fff"); return; } // cuadro de impacto
    const [sx, sy] = this.temblor(t, 22 * Math.exp(-u * 3.2)); c.save(); c.translate(sx, sy); this.cielo(c, 0); this.fondoTenue(c, u); this.luna(c, H * 0.17); c.drawImage(this.suelo, -140, H - SUELO + 150, 1000, SUELO);
    const luz_ = Math.exp(-u * 2.2); if (luz_ > 0.02) { this.halo(c, comunes.blanco, X, Y, 900, luz_); this.picos(c, X, Y, 260 + 900 * suave(u * 2.4), 60, 16, 12, `rgba(255,255,255,${0.85 * Math.max(0, 1 - u * 2.6)})`); }
    c.save(); c.globalCompositeOperation = "lighter"; for (const [d, col] of [[0, "#ffffff"], [0.09, this.d.energia], [0.2, this.d.fuego[1]]]) { const v = u - d; if (v < 0 || v > 1.1) continue; const q = 1100 * (1 - Math.exp(-v * 2.4)); c.strokeStyle = alfa(col, 0.8 * (1 - v / 1.1)); c.lineWidth = 34 * (1 - v / 1.1) + 1; c.beginPath(); c.ellipse(X, Y, q, q * 0.92, 0, 0, TAU); c.stroke(); } c.restore();
    const N = this.neon(); this.flor(c, u - 0.02, X, Y, 1.3, 77, 300, N(0)); this.flor(c, u - 0.28, X, Y, 0.86, 78, 150, N(1));
    FUEGOS.forEach(([tt, l, h, z], i) => { const v = t - tt, fx = 360 + l * 420, fy = H * h; if (v < 0 && v > -0.7) { const k = 1 + v / 0.7, yy = mezclar(H - 120, fy, 1 - (1 - k) ** 2); c.save(); c.globalCompositeOperation = "lighter"; const g = c.createLinearGradient(0, yy, 0, yy + 170); g.addColorStop(0, "#fff"); g.addColorStop(0.2, this.d.luces[i % 3]); g.addColorStop(1, alfa(this.d.luces[i % 3], 0)); c.strokeStyle = g; c.lineWidth = 6; c.beginPath(); c.moveTo(fx, yy); c.quadraticCurveTo(fx + 6, yy + 90, fx - 4, yy + 170); c.stroke(); c.restore(); } if (v >= 0 && v < 0.25) this.halo(c, comunes.blanco, fx, fy, 260 * z, 0.8 * (1 - v * 4)); this.flor(c, v, fx, fy, z * 0.72, 200 + i, 108, N(i)); });
    c.restore(); this.vineta(c, 0.45); if (t < CIERRE + 0.3) this.mensajes(c, t); if (t > CIERRE) this.tarjeta(c, t - CIERRE); if (u < 0.35) { c.fillStyle = `rgba(255,255,255,${0.9 * (1 - (u - 0.09) / 0.26)})`; c.fillRect(0, 0, 720, H); }
  }
  neon() { const l = this.d.luces; return (i) => [l[i % 3], l[(i + 1) % 3], l[(i + 2) % 3]]; }
  // Luces en círculo por toda la pantalla, una y otra vez, mientras se arma el video. "s": segundos desde que empezó.
  sinFin(c, t, s) {
    const H = this.H, N = this.neon(), cada = 0.31; this.cielo(c, 0); this.fondoTenue(c, 3 + s); this.luna(c, H * 0.17); c.drawImage(this.suelo, -140, H - SUELO + 150, 1000, SUELO); const [x0, x1] = [60, 660], ult = Math.floor(s / cada);
    for (let i = Math.max(0, ult - 6); i <= ult; i++) { const r = azar(i * 7919 + 3), v = s - i * cada, x = i % 2 ? r.entre(x0, 360) : r.entre(360, x1), y = H * (0.06 + 0.86 * ((i * 0.382 + r() * 0.12) % 1)), z = r.entre(0.62, 1.02); if (v < 0.25) this.halo(c, comunes.blanco, x, y, 230 * z, 0.7 * (1 - v * 4)); this.flor(c, v, x, y, z, i + 900, 96, N(i)); }
    FUEGOS.forEach(([tt, l, h, z], i) => tt < t - s && this.flor(c, t - tt, 360 + l * 420, H * h, z * 0.72, 200 + i, 108, N(i))); this.vineta(c, 0.4); this.mensajes(c, t, false, true);
  }
  fondoTenue(c, u) { c.save(); c.globalAlpha = 0.75 * suave(u); this.fondoCosmos(c, 0, u * 160); c.restore(); }
  mensajes(c, t, quieto = false, fijo = false) {
    const H = this.H, cy = quieto ? 0 : H * 0.46, e0 = Math.min(1, (H * 0.74) / this.letras.alto), sale = quieto || fijo ? 0 : suave((t - CIERRE + 0.1) / 0.35); c.save(); c.translate(360, cy); c.scale(e0 * (1 + sale * 0.25), e0 * (1 + sale * 0.25)); c.globalAlpha = 1 - sale; let i = 0, m = 0;
    if (!quieto && t > NOMBRE) { const g = c.createRadialGradient(0, 0, 60, 0, 0, 520); g.addColorStop(0, `rgba(6,3,24,${0.62 * suave((t - NOMBRE) * 2)})`); g.addColorStop(1, "rgba(6,3,24,0)"); c.fillStyle = g; c.fillRect(-520, -620, 1040, 1240); }
    for (const k of this.letras) { const ini = k.q === "nombre" ? NOMBRE + 0.14 * m++ : k.q === "renglon" ? RENGLON + 0.2 * i++ : ANIO, u = quieto ? 9 : t - ini; if (u < 0) continue; const flota = Math.sin(t * 2.1 + k.y * 0.01) * 4;
      if (k.q === "renglon") poner(c, k.s, (1 - suave(u / 0.28)) * (i % 2 ? -420 : 420), k.y + flota, 1, 0, suave(u / 0.2)); else { const golpe = u < 0.16 ? mezclar(3.2, 0.94, suave(u / 0.16)) : u < 0.3 ? mezclar(0.94, 1, (u - 0.16) / 0.14) : 1 + 0.015 * Math.sin(t * 3); if (u > 0.13 && u < 0.6) { c.save(); c.globalCompositeOperation = "lighter"; c.strokeStyle = alfa(this.d.letra.brillo === "#12061f" ? this.d.energia : this.d.letra.brillo, 1 - u / 0.6); c.lineWidth = 16 * (1 - u / 0.6); c.beginPath(); c.ellipse(0, k.y, 260 + u * 700, 90 + u * 240, 0, 0, TAU); c.stroke(); c.restore(); } poner(c, k.s, 0, k.y + flota, golpe, 0, suave(u / 0.08)); }
      if (u > 0.3) this.destellos(c, k, t); }
    c.restore();
  }
  destellos(c, k, t) { const r = azar(Math.round(k.y) + 900), n = k.q === "renglon" ? 2 : 4; c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < n; i++) { const f = (t * 0.7 + r()) % 1, x = r.entre(-0.42, 0.42) * (k.s.w - 60), y = k.y + r.entre(-0.3, 0.2) * k.s.tinta, q = Math.sin(Math.min(1, f * 2.4) * Math.PI) * r.entre(20, 44); if (q < 1) continue; c.fillStyle = "#fff"; c.beginPath(); for (let j = 0; j < 8; j++) { const a = (j * Math.PI) / 4, d = j % 2 ? q * 0.09 : q; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } c.closePath(); c.fill(); } c.restore(); }
  tarjeta(c, u) { // "Así recibió … su 2027", dirección y crédito
    const H = this.H, L = this.d.letra; this.final ||= { a: renglon("Así recibió", L, 92, 600), n: renglon(this.nombre || "", L, 150, 676), b: renglon(`su ${NUEVO}`, L, 128, 600) }; const { a, n, b } = this.final, k = suave(u / 0.4), cy = H * 0.5; c.fillStyle = `rgba(6,3,24,${0.5 * k})`; c.fillRect(0, 0, 720, H);
    c.save(); c.globalAlpha = k; this.nave(c, 360 + (1 - rebote(u / 0.6)) * -500, cy - 128, 0.62, 0.3 + Math.sin(u * 2) * 0.03, u + 3, 200, 0.55); c.restore();
    const y = [cy + 70, cy + 200, cy + 326]; [a, n, b].forEach((s, i) => poner(c, s, 360, y[i], rebote((u - 0.2 - i * 0.14) / 0.4), 0, suave((u - 0.2 - i * 0.14) / 0.15)));
    const v = suave((u - 0.8) / 0.4); if (v <= 0) return; c.save(); c.globalAlpha = v; c.translate(360, H - 118 + (1 - v) * 40); c.beginPath(); [[-306, -62], [306, -62], [326, -42], [326, 42], [306, 62], [-306, 62], [-326, 42], [-326, -42]].forEach(([x, yy], i) => (i ? c.lineTo(x, yy) : c.moveTo(x, yy))); c.closePath(); c.fillStyle = "rgba(10,6,32,.88)"; c.fill(); c.strokeStyle = "#f3c65c"; c.lineWidth = 3; c.stroke(); c.textAlign = "center"; const ajustar = (t, p, q, m) => { do c.font = `${p} ${q}px "Saira Condensed"`; while (c.measureText(t).width > m && --q > 12); };
    c.fillStyle = "#fff3d0"; const uno = this.dir ? `Lanza el tuyo: ${this.dir}` : "Lanza el tuyo"; ajustar(uno, 700, 40, 600); c.fillText(uno, 0, -10); c.fillStyle = "#f3c65c"; ajustar(CREDITO, 500, 32, 600); c.fillText(CREDITO, 0, 36); c.restore();
  }
  pintar(c, t) { if (t < FIN_VUELO) this.volar(c, t); else this.fiesta(c, t); }

  // ——— Se ceba: tose, echa humo y se cae ———
  cebar(c, t0, u) {
    const H = this.H, k = tomaEn(t0), [a, x, bx] = this.ruta.en(t0), enPiso = t0 < DESPEGA, r = azar(Math.floor(u * 12) + 40), frena = 1 - Math.exp(-u * 2.4), by = enPiso ? 0 : altura(t0) + vel(t0) * 0.16 * frena * (k.n === "suelo" ? 0.4 : 1), cae = Math.max(0, u - 0.75), px = 360 + x * LADO + (enPiso ? 0 : (a >= 0 ? 1 : -1) * cae * 60), py = H * k.y - (enPiso ? 0 : 60 * frena) + (enPiso ? 0 : 640 * cae * cae), s = a >= 0 ? 1 : -1, g = enPiso ? 0.13 * suave((u - 0.7) / 0.3) * (1 + 0.3 * Math.sin(u * 14) * Math.exp(-(u - 0.7) * 3)) : a * GIRO + s * (0.12 * Math.sin(u * 26) * Math.exp(-u * 2) + 2.7 * suave((u - 0.5) / 1.5)), tos = u < 0.56 ? (r() < 0.55 ? r.entre(20, 150) : 0) : 0;
    c.save(); c.translate(360, H / 2); const gk = k.n === "perfil" ? 0 : k.g; c.rotate(gk); const z = 1.05 + Math.abs(gk) * 0.75; c.scale(z, z); c.translate(-360, -H / 2); if (k.n === "corte" || k.n === "perfil" || k.n === "tunel") { this.fondoCosmos(c, bx, by); this.estrellas(c, bx, by, 3, 0); } else this.fondo(c, k.n, t0, by, bx, 0, px, py);
    c.fillStyle = `rgba(14,10,34,${0.42 * suave(u / 0.8)})`; c.fillRect(-200, -200, 1120, H + 400); const bolas = []; for (let i = 0; i < 22; i++) { const b = i * 0.085, v = u - b; if (v < 0) continue; const q = azar(i + 500), cb = Math.max(0, b - 0.75), yb = H * k.y - (enPiso ? -10 : 60 * (1 - Math.exp(-b * 2.4))) + (enPiso ? 0 : 640 * cb * cb), xb = 360 + x * LADO + (enPiso ? q.entre(-60, 60) * v : s * cb * 60); bolas.push([xb + q.entre(-22, 22) - s * v * 20, yb - v * q.entre(50, 150), (22 + 46 * (1 - Math.exp(-v * 2))) * (k.e + 0.3) * limitar(2.2 - v, 0, 1)]); }
    for (const [col, e, dy] of [[TINTA, 1.1, 0], ["#3b3650", 1, 0], ["#6c6685", 0.74, -0.2], ["#a39dba", 0.42, -0.36]]) { c.fillStyle = col; c.beginPath(); for (const [bx_, y, q] of bolas) if (q > 1) { c.moveTo(bx_ + q * e, y + dy * q); c.arc(bx_, y + dy * q, q * e, 0, TAU); } c.fill(); }
    if (py < H + 900) this.nave(c, px, py, k.e, g, u, tos, 0); c.restore(); this.vineta(c, 0.6); this.cebado ||= renglon("¡Se cebó!", { tipo: "accion", metal: 1, brillo: "#3d3470" }, 170, 640); if (u > 0.75) { const v = u - 0.75; poner(c, this.cebado, 360, H * 0.34 + (v < 0.5 ? -(1 - rebote(v / 0.5)) * 400 : 0), 1, -0.06 + 0.03 * Math.sin(v * 9) * Math.exp(-v * 2)); }
  }

  // ——— Para decorar y para esperar el dedo ———
  taller(c, t, visible, que) { // "visible": alto que deja libre el panel. que: "letras", "luces" o el cohete
    const by = t * 130; this.fondoCosmos(c, 0, by); this.estrellas(c, 0, by * 3, 16, 0);
    if (que === "letras") { const e = Math.min(1, (visible * 0.84) / this.letras.alto); c.save(); c.translate(360, visible * 0.54); c.scale(e, e); c.translate(-360, 0); const H = this.H; this.H = 9999; this.mensajes(c, t, true); this.H = H; c.restore(); }
    else if (que === "luces") { const N = this.neon(), s = t % 1000, ult = Math.floor(s / 0.62); for (let i = Math.max(0, ult - 3); i <= ult; i++) { const r = azar(i * 31 + 9); this.flor(c, s - i * 0.62, r.entre(150, 570), visible * r.entre(0.3, 0.75), 0.72, i + 60, 96, N(i)); } }
    else { const e = limitar((visible - 60) / 940, 0.3, 0.86), y = visible * 0.5 + 215 * e + Math.sin(t * 1.7) * 9; this.nave(c, 360 + Math.sin(t * 0.9) * 8, y, e, Math.sin(t * 1.1) * 0.045, t, 220, 0.62); }
    this.vineta(c, 0.4);
  }
  // Mismo vuelo con otro alto de pantalla (para el video), sin volver a dibujar las piezas.
  copia(alto, ruta) { return Object.assign(Object.create(Vuelo.prototype), this, { H: alto, ruta: new Ruta(ruta) }); }
  rampa(c, t) { this.fondo(c, "suelo", 0, 0, 0, 0, 360, 0); this.nave(c, 360, this.H * TOMAS[0].y, TOMAS[0].e, 0, t, 0, 0.16 + 0.1 * Math.sin(t * 2.4)); this.vineta(c, 0.5); }
}

// Todo lo que se ve: calle, vuelo por tomas, estallido, letras y tarjeta final.
// Se dibuja a partir del segundo "t", así el video repite el lanzamiento tal cual, con las vueltas que dio cada quien.
import { TAU, limitar, mezclar, suave, rebote, azar, lienzo, claro, oscuro, mezclaColor, alfa, visto } from "./base.js?v=7";
import { DESPEGA, CUENTA, PULSO, ESTALLA, LIBRE, NOMBRE, RENGLON, ANIO, CIERRE, CREDITO, NUEVO, VIEJO } from "./config.js?v=7";
import { TINTA, dibujarCohete, ponerCohete, dibujarCerca, ponerCerca, medidas, chorro, aura, lenguas, puntoCohete, puntoCerca } from "./cohete.js?v=7";
import { hacerHumo, hacerNube, hacerCiudad, hacerCalle, hacerAzotea, hacerTubo, TUBO, CALLE, CIUDAD, AZOTEA, PISO } from "./mexico.js?v=7";
import { FUEGOS } from "./fuegos.js?v=7";
import { mensaje, renglon, poner } from "./letras.js?v=7";

export const ANCHO = 720;
export const PASO = 1 / 60;
const GIRO = 0.6; // lo más que se inclina la punta, en radianes

// Tomas, como cortes de película. y: altura de la boca del cohete (0 arriba, 1 abajo). e: tamaño. g: inclinación de la cámara.
const TOMAS = [
  { t: 0, n: "calle", y: 0.605, e: 0.4, g: 0 }, { t: 2.6, n: "ciudad", y: 0.6, e: 0.56, g: -0.07 }, { t: 4.2, n: "frente", y: 0.94, e: 1.34, g: 0.1 },
  { t: 5, n: "nubes", y: 0.6, e: 0.5, g: 0.04 }, { t: 6.6, n: "perfil", y: 0.5, e: 1, g: 0 }, { t: LIBRE, n: "cima", y: 0.62, e: 0.42, g: 0 },
];
const SUELO = 0.605, CERO = 330; // dónde queda la boca mientras está parado, y cuánto le cuelga la varilla
const tomaEn = (t) => { let k = TOMAS[0]; for (const x of TOMAS) if (t >= x.t) k = x; return k; };
export const FIN_VUELO = ESTALLA - 0.2; // el silencio de antes del trueno
const LADO = 104;
const vel = (t) => (t < DESPEGA ? 0 : limitar((t - DESPEGA) * 720, 0, 1250) * (t > LIBRE ? Math.max(0.12, 1 - (t - LIBRE) * 1.6) : 1)); // unidades por segundo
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

// ——— Piezas pintadas una sola vez ———
function hacerGlobo(col) { const L = lienzo(256, 256), c = L.getContext("2d"), g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, alfa(claro(col, 0.6), 1)); g.addColorStop(0.22, alfa(col, 0.6)); g.addColorStop(0.55, alfa(col, 0.16)); g.addColorStop(1, alfa(col, 0)); c.fillStyle = g; c.fillRect(0, 0, 256, 256); return L; }
function hacerLuna() { const L = lienzo(300, 300), c = L.getContext("2d"), r = azar(9); c.beginPath(); c.arc(150, 150, 120, 0, TAU); c.clip(); const g = c.createRadialGradient(112, 108, 10, 150, 150, 150); g.addColorStop(0, "#f2f5ff"); g.addColorStop(0.6, "#b9c4e2"); g.addColorStop(1, "#4d587f"); c.fillStyle = g; c.fillRect(0, 0, 300, 300); for (let i = 0; i < 46; i++) { const x = r.entre(40, 260), y = r.entre(40, 260), q = r.entre(5, 34), h = c.createRadialGradient(x, y, 0, x, y, q); h.addColorStop(0, "rgba(70,84,130,.32)"); h.addColorStop(0.8, "rgba(70,84,130,.16)"); h.addColorStop(1, "rgba(70,84,130,0)"); c.fillStyle = h; c.fillRect(x - q, y - q, q * 2, q * 2); } return L; }
function hacerGrano() { const L = lienzo(240, 240), c = L.getContext("2d"), r = azar(3); for (let y = 0; y < 240; y += 2) for (let x = 0; x < 240; x += 2) { const v = r() < 0.5 ? 0 : 255; c.fillStyle = `rgba(${v},${v},${v},${r() * 0.16})`; c.fillRect(x, y, 2, 2); } return L; }
let comunes = null;

export class Vuelo {
  // diseno: { figura, adorno, colores, fuego, energia, luces, letra }
  constructor({ diseno, nombre, texto, alto = 1280, direccion = "", ruta = null }) { this.H = alto; this.dir = direccion; this.ruta = ruta || new Ruta(); this.q = 1; this.sembrar(2026); this.cambiar(diseno, nombre, texto); }
  cambiar(d, nombre, texto) {
    this.d = d; this.nombre = nombre; this.texto = texto; comunes ||= { humo: [2, 5, 8, 13].map(hacerHumo), nubes: [4, 11, 23].map(hacerNube), blanco: hacerGlobo("#ffffff"), tibio: hacerGlobo("#ff9a4a"), luna: hacerLuna(), grano: hacerGrano(), tubo: hacerTubo() };
    if (this.kEnergia !== d.energia) { this.kEnergia = d.energia; this.brillo = hacerGlobo(d.energia); } const f = d.fuego.join(); if (this.kFuego !== f) { this.kFuego = f; this.lumbre = hacerGlobo(d.fuego[1]); this.cifras = {}; }
    const l = d.luces.join(); if (this.kLuces !== l) { this.kLuces = l; this.neones = d.luces.map(hacerGlobo); }
    const q = JSON.stringify([d.figura, d.adorno, d.colores]); if (this.kCohete !== q) { this.kCohete = q; this.cohete = dibujarCohete(d, String(VIEJO)); this.cerca = null; this.med = medidas(d); }
    const m = JSON.stringify([d.letra, nombre, texto]); if (this.kLetras !== m) { this.kLetras = m; this.letras = mensaje(nombre, texto, d.letra); this.final = null; }
  }
  // Cada lanzamiento trae su propia semilla: otra calle, otra ciudad, otra luna y los fuegos en otro lugar. El video usa la misma.
  sembrar(semilla) { const r = azar(semilla); this.semilla = semilla; this.vista = { calle: hacerCalle(semilla), ciudad: hacerCiudad(semilla), azotea: hacerAzotea(semilla) }; this.lx = r() < 0.5 ? r.entre(110, 190) : r.entre(540, 610); this.ly = r.entre(0.1, 0.17); this.nb = r.entero(2, 900); const m = r() < 0.5 ? -1 : 1, g = r.entero(0, 2); this.fuegos = FUEGOS.map(([t, l, h, z, tipo], i) => [t, limitar(l * m + r.entre(-0.14, 0.14), -0.8, 0.8), Math.max(0.07, h + r.entre(-0.04, 0.05)), z, tipo, i + 1 + g]); this.lista = null; }
  dibujos() { return [this.cohete, this.cerca, this.brillo, this.lumbre, ...(this.neones || []), ...Object.values(this.vista || {}), ...Object.values(this.cifras || {}), ...Object.values(comunes || {}).flat(), ...(this.letras || []).map((l) => l.s.L), ...Object.values(this.final || {}).map((s) => s.L)].filter(Boolean); }
  repintar(listo, suelta) { // vuelve a hacer todos los dibujos guardados, con la misma calle; "listo" incluye los del despegue y "suelta" devuelve la memoria de los viejos
    if (suelta) for (const L of this.dibujos()) L.width = L.height = 1;
    comunes = null; this.kEnergia = this.kFuego = this.kLuces = this.kCohete = this.kLetras = ""; this.cifras = {}; this.cerca = this.final = null; this.cambiar(this.d, this.nombre, this.texto); this.sembrar(this.semilla); if (listo) this.alistar();
  }
  sano() { // revisa, en los dibujos de verdad, que el cohete, la luna, el brillo y la ciudad sigan pintados
    const y = this.med.centro, { calle, ciudad } = this.vista; return visto(this.cohete, ...puntoCohete(this.cohete, y)) && (!this.cerca || visto(this.cerca, ...puntoCerca(this.cerca, y))) && visto(comunes.luna, 150, 150) && visto(comunes.tibio, 128, 128) && visto(ciudad, ciudad.width / 2, ciudad.height * 0.7) && visto(calle, calle.width / 2, calle.height - 8);
  }
  alistar() { this.cerca ||= dibujarCerca(this.d, String(VIEJO)); for (let i = 1; i <= 10; i++) this.cifra(i); this.armarFinal(); } // lo pesado, antes de despegar
  copia(alto, ruta) { return Object.assign(Object.create(Vuelo.prototype), this, { H: alto, ruta: new Ruta(ruta), q: 1 }); } // mismo vuelo con otro alto, para el video
  halo(c, L, x, y, q, a = 1) { if (a <= 0) return; c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = Math.min(a, 1); c.drawImage(L, x - q, y - q, q * 2, q * 2); c.restore(); }
  temblor(t, f) { const r = azar(Math.floor(t * 30) + 5); return [r.entre(-f, f), r.entre(-f, f)]; }

  // ——— Fondos ———
  cielo(c, tibio = 1) { const H = this.H, g = c.createLinearGradient(0, -80, 0, H + 80); g.addColorStop(0, "#03040c"); g.addColorStop(0.4, "#090d22"); g.addColorStop(0.72, mezclaColor("#10162f", "#241c36", tibio)); g.addColorStop(1, mezclaColor("#121833", "#4a2a2e", tibio)); c.fillStyle = g; c.fillRect(-160, -160, 1040, H + 320); }
  estrellas(c, bx, by, a = 1) { const H = this.H + 200, r = azar(17); c.fillStyle = "#cfdcff"; for (let i = 0; i < 90; i++) { const p = 0.04 + r() * 0.05, x = ((((r() * 900 - bx * p) % 900) + 900) % 900) - 90, y = ((((r() * H + by * p) % H) + H) % H) - 100, q = r() < 0.86 ? 1.5 : 2.6; c.globalAlpha = a * r.entre(0.2, 0.85); c.fillRect(x, y, q, q); } c.globalAlpha = 1; }
  luna(c, x, y, q, a = 1) { this.halo(c, comunes.blanco, x, y, q * 3.4, 0.24 * a); c.globalAlpha = a; c.drawImage(comunes.luna, x - q * 1.25, y - q * 1.25, q * 2.5, q * 2.5); c.globalAlpha = 1; }
  nubes(c, bx, by, n, e, p, s, a) { const r = azar(s + this.nb), H = this.H + 900; for (let i = 0; i < n; i++) { const q = e * r.entre(0.85, 1.6), x = ((((r() * 1500 - bx * p) % 1500) + 1500) % 1500) - 390, y = ((((i / n) * H + r() * 200 + by * p) % H) + H) % H - 450; c.globalAlpha = a * r.entre(0.7, 1); c.drawImage(comunes.nubes[i % 3], x - 380 * q, y - 165 * q, 760 * q, 330 * q); } c.globalAlpha = 1; }
  calle(c, by, bx) { const y = this.H * SUELO + CERO - PISO + by; if (y > this.H + 60) return; c.drawImage(this.vista.calle, 360 + this.med.vara * 0.4 - 658 - bx * 0.5, y, ...CALLE); if (y + CALLE[1] < this.H + 120) { c.fillStyle = "#040409"; c.fillRect(-300, y + CALLE[1] - 1, 1400, this.H + 200 - y - CALLE[1]); } }
  ciudad(c, y, bx, e = 1, a = 1) { c.globalAlpha = a; c.drawImage(this.vista.ciudad, 360 - (CIUDAD[0] / 2) * e - bx, y, CIUDAD[0] * e, CIUDAD[1] * e); const b = y + CIUDAD[1] * e; if (b < this.H + 120) { c.fillStyle = "#070918"; c.fillRect(-300, b - 1, 1400, this.H + 200 - b); } c.globalAlpha = 1; }
  humo(c, x, y, q, a, g = 0, i = 0) { if (a <= 0.01) return; c.save(); c.globalAlpha = Math.min(a, 1); c.translate(x, y); c.rotate(g); c.drawImage(comunes.humo[i % 4], -q, -q, q * 2, q * 2); c.restore(); }
  polvareda(c, t, by, n = 44) { // el humo del despegue corre por el piso
    const u = t - 0.12; if (u < 0) return; const piso = this.H * SUELO + CERO + by - 6, r = azar(63); this.halo(c, this.lumbre, 360, piso - 60, 330, 0.5 * suave(u / 0.7) * (t > 1.8 ? Math.max(0, 1 - (t - 1.8)) : 1));
    for (let i = 0; i < n; i++) { const b = (i / n) * 1.5, s = i % 2 ? 1 : -1, d = r.entre(60, 430), z = r.entre(-10, 60), g = r.entre(70, 170), al = r.entre(20, 130), gi = r.entre(-2, 2), v = u - b; if (v < 0) continue; const k = 1 - Math.exp(-v * 1.5); this.humo(c, 360 + s * d * k, piso + 24 + z - al * v * 0.6, g * (0.35 + 0.9 * k), 0.62 * Math.min(1, v * 5) * limitar(1.4 - v * 0.42, 0, 1), gi * (0.4 + v * 0.3), i); }
    this.halo(c, this.lumbre, 360, piso - 20, 210, 0.45 * suave(u / 0.6) * (t > 1.6 ? Math.max(0, 1 - (t - 1.6) * 1.6) : 1));
  }
  filos(c, t, dir, n, col, a, largo = 1) { // viento: hebras finas de luz en la dirección del vuelo
    c.save(); c.globalCompositeOperation = "lighter"; c.translate(360, this.H / 2); c.rotate(dir); c.lineCap = "round"; const r = azar(29), L = this.H * 1.4; for (let i = 0; i < n; i++) { const x = r.entre(-620, 620), h = r.entre(140, 620) * largo, v = r.entre(2200, 4600), y = ((r() * (L + h) + t * v) % (L + h)) - L / 2 - h; c.strokeStyle = alfa(i % 4 ? col : "#ffffff", a * r.entre(0.25, 1)); c.lineWidth = r.entre(0.8, i % 9 ? 2.4 : 6); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + h); c.stroke(); } c.restore();
  }
  bokeh(c, t, n, a, vx = 0, vy = 1) { const r = azar(51), H = this.H + 300; for (let i = 0; i < n; i++) { const q = r.entre(16, 58), v = r.entre(500, 1100), x = ((((r() * 1100 + vx * v * t) % 1100) + 1100) % 1100) - 190, y = ((((r() * H + vy * v * t) % H) + H) % H) - 150; this.halo(c, i % 5 ? comunes.tibio : this.brillo, x, y, q, a * r.entre(0.3, 1)); } }

  // ——— Cohete en vuelo ———
  estela(c, t, px, py, e, fuerza = 1) { // humo iluminado y chispas, siguiendo el camino que lleva
    const [, x0, b0] = this.ruta.en(t), a0 = altura(t), n = 34, r = azar(8), k0 = 0.55 + e * 0.45, pt = (s) => { const [, x, bx] = this.ruta.en(s); return [px + ((x - x0) * LADO + (bx - b0) * 0.8) * k0, py + (a0 - altura(s)) * 0.95 * k0]; };
    for (let j = n; j >= 1; j--) { const s = t - j * 0.036, gi = r() * TAU, dx = r.entre(-1, 1), i = Math.floor(s / 0.036); if (s < DESPEGA) continue; const [x, y] = pt(s), k = j / n; if (y > this.H + 160) continue; this.humo(c, x + dx * 26 * k, y + 30 * e, (24 + 92 * k) * (0.5 + e * 0.6), 0.5 * fuerza * (1 - k) ** 0.7, gi + s, ((i % 4) + 4) % 4); }
    for (let j = 1; j < 9; j++) { const s = t - j * 0.03; if (s < DESPEGA) break; const [x, y] = pt(s); this.halo(c, this.lumbre, x, y + 20 * e, (95 - j * 6) * (0.4 + e * 0.6), 0.5 * fuerza * (1 - j / 9)); }
    c.save(); c.globalCompositeOperation = "lighter"; const [a, m, w] = this.d.fuego; [w, m, a].forEach((col, z) => { c.fillStyle = col; c.globalAlpha = 0.9 * fuerza; c.beginPath(); for (let i = 0; i < 46; i++) { const edad = ((i * 0.618 + t * 1.6) % 1) * 1.05; if ((edad < 0.3 ? 0 : edad < 0.65 ? 1 : 2) !== z || t - edad < DESPEGA) continue; const s = azar(i + 70 + 97 * Math.floor(i * 0.618 + t * 1.6)), [x, y] = pt(t - edad), q = s.entre(1.4, 4) * (1.1 - edad * 0.6); c.rect(x + s.entre(-1, 1) * 120 * edad * (0.5 + e * 0.6), y + s.entre(-20, 60) * edad, q, q * 1.7); } c.fill(); }); c.restore();
  }
  nave(c, x, y, e, g, t, llama, energia, jala = 0) {
    c.save(); c.translate(x, y); c.rotate(g); c.scale(e, e); if (energia > 0) { this.halo(c, this.brillo, 0, -260, 480, 0.3 * energia); aura(c, this.d.energia, t, energia); }
    ponerCohete(c, this.cohete); if (llama > 2) { this.halo(c, this.lumbre, 0, 60, 170 + llama * 0.55, 0.8); c.save(); c.translate(0, 6); chorro(c, this.d.fuego, this.med.boca, llama, t, Math.round(80 * this.q)); c.restore(); }
    if (Math.abs(jala) > 0.12) { const s = Math.sign(jala), k = Math.min(1.2, Math.abs(jala)); c.save(); c.globalCompositeOperation = "lighter"; c.translate(-s * this.med.r, -420); c.rotate(s * 1.3); for (const [i, q] of [[1, 1], [2, 0.55]]) { c.fillStyle = alfa(this.d.fuego[i], 0.8); lenguas(c, 0, 0, 13 * q, 150 * k * q, Math.floor(t * 20), i, 4); c.fill(); } c.restore(); } // chispazo que empuja la punta
    c.restore();
  }
  cifra(n) { return (this.cifras[n] ||= (() => { const [a, m, w] = this.d.fuego, L = lienzo(460, 380), c = L.getContext("2d"); c.translate(230, 285); c.transform(1, 0, -0.13, 1, 0, 0); c.textAlign = "center"; c.lineJoin = "miter"; c.miterLimit = 3; c.font = "250px Anton"; const t = String(n); c.save(); c.shadowColor = a; c.shadowBlur = 46; c.fillStyle = a; c.fillText(t, 0, 0); c.fillText(t, 0, 0); c.restore(); c.strokeStyle = "rgba(6,4,12,.9)"; c.lineWidth = 7; c.strokeText(t, 0, 0); const g = c.createLinearGradient(0, -232, 0, 6); g.addColorStop(0, "#ffffff"); g.addColorStop(0.45, claro(w, 0.3)); g.addColorStop(0.72, m); g.addColorStop(1, oscuro(a, 0.35)); c.fillStyle = g; c.fillText(t, 0, 0); c.globalCompositeOperation = "source-atop"; const r = azar(n * 7); c.fillStyle = "rgba(8,4,10,.3)"; for (let i = 0; i < 16; i++) { const y = r.entre(-230, 0); c.beginPath(); c.moveTo(-240, y); c.lineTo(240, y - 60); c.lineTo(240, y - 60 + r.entre(0.6, 3.4)); c.lineTo(-240, y + r.entre(0, 1.6)); c.fill(); } return { L, w: 460, h: 380 }; })()); }
  cuentaAtras(c, t) { // el número cae con un eco que se abre y se apaga
    const k = Math.floor((t - CUENTA) / PULSO + 1e-6); if (t < CUENTA || k > 9) return; const u = t - CUENTA - k * PULSO, chico = tomaEn(t).n === "perfil", x = chico ? 0 : this.ruta.en(CUENTA + k * PULSO)[1], lado = chico ? -1 : Math.abs(x) > 0.12 ? -Math.sign(x) : k % 2 ? 1 : -1, y = chico ? Math.max(120, this.H * 0.1) : Math.max(220, this.H * 0.185), E = chico ? 0.5 : 0.95, X = 360 + lado * (chico ? 262 : 214), s = this.cifra(10 - k), al = limitar(u / 0.05, 0, 1) * (1 - suave((u - 0.58) / 0.2));
    if (u < 0.34) poner(c, s, X, y, E * (1 + u * 3.2), 0, 0.42 * (1 - u / 0.34)); poner(c, s, X, y, E * (u < 0.1 ? mezclar(1.9, 1, suave(u / 0.1)) : 1 + 0.03 * u), 0, al); if (u < 0.12) { c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = alfa(this.d.fuego[1], 0.16 * (1 - u / 0.12)); c.fillRect(0, 0, 720, this.H); c.restore(); }
  }
  chispazo(c, x, y, t, k) { const r = azar(Math.floor(t * 24)), [, m, w] = this.d.fuego; c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round"; for (let i = 0; i < 10 + 34 * k; i++) { const g = r.entre(-0.5, Math.PI + 0.5), d = r.entre(4, 60 + 150 * k) * r(), q = r.entre(6, 34); c.strokeStyle = r() < 0.5 ? m : w; c.lineWidth = r.entre(1, 2.8); c.beginPath(); c.moveTo(x + Math.cos(g) * d, y + Math.sin(g) * d * 0.8); c.lineTo(x + Math.cos(g) * (d + q), y + Math.sin(g) * (d + q) * 0.8); c.stroke(); } c.restore(); }
  acabado(c, t, a = 0.6) { const H = this.H, g = c.createRadialGradient(360, H * 0.5, H * 0.28, 360, H * 0.5, H * 0.7); g.addColorStop(0, "rgba(2,3,12,0)"); g.addColorStop(1, `rgba(2,3,12,${a})`); c.fillStyle = g; c.fillRect(0, 0, 720, H); if (this.q > 0.7) { const r = azar(Math.floor(t * 24)), dx = -r() * 240, dy = -r() * 240; c.globalAlpha = 0.22; for (let y = dy; y < H; y += 240) for (let x = dx; x < 720; x += 240) c.drawImage(comunes.grano, x, y); c.globalAlpha = 1; } } // viñeta y grano de película

  volar(c, t) {
    const H = this.H, k = tomaEn(t), u = t - k.t, n = k.n, [a, x, bx] = this.ruta.en(t), by = altura(t), dir = a * GIRO, enc = limitar((t - 0.06) / (DESPEGA - 0.06), 0, 1), [sx, sy] = this.temblor(t, t < DESPEGA ? enc * enc * 6 : n === "cima" ? 1 : 9 * Math.exp(-(t - DESPEGA) * 1.1) + 1.8), jala = (this.ruta.en(t + 0.02)[0] - this.ruta.en(t - 0.06)[0]) * 5;
    if (n === "perfil") { this.perfil(c, t, u, a, sx, sy); this.acabado(c, t, 0.6); this.cuentaAtras(c, t); this.corte(c, u); return; }
    let e = k.e * (1 + 0.05 * u), px = 360 + x * LADO, py = H * k.y + Math.sin(t * 5) * 4, g = dir, llama = 330;
    c.save(); c.translate(360 + sx, H / 2 + sy); c.rotate(k.g + a * 0.05); let z = 1.04 + Math.abs(k.g) * 0.75;
    if (n === "calle") { z = t < DESPEGA ? 1 + 0.34 * suave(t / DESPEGA) : mezclar(1.34, 1.04, suave((t - DESPEGA) / 0.7)); e = k.e; const F = H * 0.52; c.scale(z, z); c.translate(-360, -mezclar(H / 2, F, 0.9)); py = H * SUELO - Math.min(by, 60) * 0.6 - suave((t - DESPEGA) / 1.5) * 20; llama = t < 0.1 ? 0 : t < DESPEGA ? 20 + 150 * enc * enc : 420; }
    else { c.scale(z, z); c.translate(-360, -H / 2); }
    if (n === "calle") {
      this.cielo(c); this.estrellas(c, 0, by); this.luna(c, this.lx, H * this.ly + by * 0.1, 46); this.nubes(c, bx * 0.2, by * 0.3 - 260, 5, 0.8, 1, 5, 0.5); this.lejanos(c, t, H * 0.44 + by * 0.4, 0.8); const vb = Math.max(0, by - 40); this.calle(c, vb, bx);
      this.halo(c, this.lumbre, px, H * SUELO + 60 + vb * 0.6, 560, 0.62 * enc * (0.86 + 0.14 * Math.sin(t * 61)) * Math.max(0, 1 - (t - 1.6) * 0.7)); if (t < DESPEGA) this.rayitos(c, px, H * SUELO - 120, t, enc);
      if (t < DESPEGA + 0.05 && t > 0.02) this.chispazo(c, px, H * SUELO + 8, t, enc); this.estela(c, t, px, py, e, 1); this.nave(c, px, py, e, g, t, llama, enc * 0.8, jala); this.tapa(c, vb, bx); this.polvareda(c, t, vb);
    } else if (n === "ciudad") {
      this.cielo(c); this.estrellas(c, bx, by); this.luna(c, this.lx - bx * 0.02, H * (this.ly + 0.03), 42); this.nubes(c, bx, by, 5, 0.9, 0.12, 5, 0.55); this.lejanos(c, t, H * 0.5, 1); this.ciudad(c, H * 0.47 + u * 58, bx * 0.05, 1.06); this.halo(c, this.lumbre, px, H * 0.9, 420, 0.22); this.filos(c, t, dir, 26, "#8fa8ff", 0.22); this.estela(c, t, px, py, e); this.nave(c, px, py, e, g, t, 340, 0.55, jala); this.nubes(c, bx * 1.3, by, 3, 1.5, 0.9, 33, 0.35);
    } else if (n === "frente") {
      const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#04050d"); gr.addColorStop(0.6, "#0d1230"); gr.addColorStop(1, "#2b1712"); c.fillStyle = gr; c.fillRect(-200, -200, 1120, H + 400); this.bokeh(c, t, 26, 0.42); this.halo(c, this.brillo, 360, H * 0.4, 620, 0.42); this.filos(c, t, dir * 0.7, 90, claro(this.d.energia, 0.35), 0.6); py += 90 * (1 - suave(u / 0.3)); this.halo(c, this.lumbre, px, H, 620, 0.6); this.nave(c, 360 + x * 30, py, e, dir * 0.55, t, 380, 1, jala); this.lluvia(c, t, 60); this.filos(c, t + 3, dir * 0.7, 14, "#ffffff", 0.5, 1.3);
    } else if (n === "nubes") {
      this.cielo(c, 0.3); this.estrellas(c, bx, by); this.luna(c, (this.lx < 360 ? 200 : 520) - bx * 0.03, H * 0.27, 118); this.nubes(c, bx, by, 6, 1, 0.35, 5, 0.75); this.filos(c, t, dir, 30, "#a9bcff", 0.25); this.estela(c, t, px, py, e); this.nave(c, px, py, e, g, t, 360, 0.6, jala); this.nubes(c, bx, by, 4, 1.7, 1.15, 14, 0.6);
    } else this.cima(c, t, u, px);
    c.restore(); this.acabado(c, t, 0.62); if (n === "calle" && t > DESPEGA && t < DESPEGA + 0.16) { c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = alfa(this.d.fuego[1], 0.55 * (1 - (t - DESPEGA) / 0.16)); c.fillRect(0, 0, 720, H); c.restore(); } this.cuentaAtras(c, t); if (k.t) this.corte(c, u);
  }
  corte(c, u) { if (u < 0.06) { c.fillStyle = `rgba(3,4,12,${0.5 * (1 - u / 0.06)})`; c.fillRect(0, 0, 720, this.H); } } // entre toma y toma, un parpadeo
  tapa(c, by, bx) { const y = this.H * SUELO + CERO - PISO + by, X = 360 + this.med.vara * 0.4 - 658 - bx * 0.5; if (y < this.H) c.drawImage(comunes.tubo, X + TUBO[0], y + TUBO[1], TUBO[2], TUBO[3]); } // el tubo tapa la punta de la varilla
  lejanos(c, t, y, a) { for (let i = 0; i < 7; i++) { const s = 1.7 + (i % 3) * 0.4, f = (t + i * 0.77) % s, r = azar(this.nb + i * 13 + Math.floor((t + i * 0.77) / s) * 7), x = r.entre(20, 700), yy = y - r.entre(20, 150), q = r.entre(0.1, 0.2); this.flor(c, f * 1.3, x, yy, q, i * 5 + 11, 34, [this.d.luces[i % 3], this.d.luces[(i + 1) % 3]], 0, a * 0.8, true); } } // otras colonias también truenan los suyos
  lluvia(c, t, n) { const r = azar(19), H = this.H + 100, [, m, w] = this.d.fuego; c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < n; i++) { const x = r.entre(0, 720), v = r.entre(900, 2100), y = ((r() * H + v * t) % H) - 50, q = r.entre(1.4, 5); c.fillStyle = i % 3 ? m : w; c.globalAlpha = r.entre(0.3, 1); c.fillRect(x, y, q, q * 3.4); } c.restore(); }
  rayitos(c, x, y, t, enc) { // energía que se junta antes de salir: hilos eléctricos y piedritas que se levantan
    const r = azar(Math.floor(t * 18) + 400), col = this.d.energia; c.save(); c.globalCompositeOperation = "lighter"; c.lineJoin = "round"; for (let i = 0; i < Math.round(1 + 6 * enc); i++) { let g = r() * TAU, d = r.entre(70, 210), X = x + Math.cos(g) * d * 0.7, Y = y + Math.sin(g) * d; const p = [[X, Y]]; for (let j = 0; j < 6; j++) { X += r.entre(-26, 26); Y += r.entre(-34, 34); p.push([X, Y]); } for (const [w, k, al] of [[6, col, 0.3], [1.8, claro(col, 0.6), 0.95]]) { c.strokeStyle = alfa(k, al * enc); c.lineWidth = w; c.beginPath(); p.forEach(([q, z], j) => (j ? c.lineTo(q, z) : c.moveTo(q, z))); c.stroke(); } } c.restore();
    const s = azar(314), base = this.H * SUELO + CERO; for (let i = 0; i < 22; i++) { const X = x + s.entre(-330, 330), b = s.entre(0.05, 0.4), q = s.entre(2.5, 8), h = s.entre(60, 330), gi = s.entre(-4, 4), u = t - b; if (u < 0) continue; c.save(); c.translate(X, base + 10 - h * suave(u / 0.95)); c.rotate(gi * u); c.fillStyle = "#1c1a28"; c.fillRect(-q, -q * 0.7, q * 2, q * 1.4); c.fillStyle = alfa(this.d.fuego[1], 0.7 * enc); c.fillRect(-q, q * 0.45, q * 2, 1.6); c.restore(); }
  }
  // De perfil: la cámara recorre el año pegada al papel, lo deja ver a pantalla completa y luego se aleja hasta que cabe todo el cohete.
  perfil(c, t, u, a, sx, sy) {
    const H = this.H, { centro, largo } = this.med, k2 = 676 / (largo + 16), k1 = Math.min(6.4, k2 * 2.5), va = suave(u / 0.42), al = suave((u - 0.36) / 0.3), ab = suave((u - 0.84) / 0.42), Z0 = mezclar(k1, k2, al), zf = 0.47, z = mezclar(Z0, zf, ab) * (1 + 0.02 * u), fy = mezclar(mezclar(centro + mezclar(largo * 0.33, -largo * 0.33, va), centro, al), 150, ab), gi = Math.PI / 2 - 0.1 * al * (1 - ab) - 0.34 * ab + a * 0.12 * (0.3 + ab);
    c.save(); c.translate(360 + sx * 0.6, H / 2 + sy * 0.6); c.save(); c.translate(-360, -H / 2); this.cielo(c, 0.4); this.estrellas(c, t * 900, 0, ab); this.luna(c, 600 - u * 60, H * 0.24, 92, 0.3 + 0.7 * ab); this.nubes(c, t * 1500, 0, 6, 1.3, 0.55, 5, 0.75); this.ciudad(c, H * mezclar(0.98, 0.76, ab), u * 40, 1.05); this.bokeh(c, t, 14, 0.35 * (1 - ab), -1, 0); c.restore();
    c.save(); c.translate(-360, -H / 2); this.filos(c, t, Math.PI / 2 - 0.08, 46, "#9fb4ff", 0.35, 1.3); c.restore(); c.rotate(gi); c.scale(z, z); c.translate(0, -fy);
    for (let j = 26; j >= 1; j--) { const r = azar(j * 3 + Math.floor(t / 0.03 + 1e-6) - j), q = j / 26; this.humo(c, r.entre(-30, 30) * q, 40 + j * 38, 40 + 120 * q, 0.55 * (1 - q) ** 0.6, r() * TAU, j); } this.halo(c, this.brillo, 0, -260, 520, 0.42); aura(c, this.d.energia, t, 0.8 * ab); ponerCohete(c, this.cohete); if (z > 1.2 && this.cerca) ponerCerca(c, this.cerca);
    if (z > 1.2) { const b = mezclar(120, -620, (u % 0.5) / 0.5); c.save(); c.beginPath(); c.rect(-this.med.r, -480, this.med.r * 2, 470); c.clip(); c.globalCompositeOperation = "lighter"; const g = c.createLinearGradient(0, b, 0, b + 130); g.addColorStop(0, "rgba(190,210,255,0)"); g.addColorStop(0.5, "rgba(210,225,255,.34)"); g.addColorStop(1, "rgba(190,210,255,0)"); c.fillStyle = g; c.fillRect(-120, b, 240, 130); c.restore(); } // destello que corre por el papel
    this.halo(c, this.lumbre, 0, 70, 380, 0.85); c.save(); c.translate(0, 6); chorro(c, this.d.fuego, this.med.boca, 430, t, 90); c.restore(); c.restore();
  }
  // Arriba de la ciudad se le acaba la pólvora, se queda quieto un instante…
  cima(c, t, u, px) { const H = this.H, k = suave(u / (FIN_VUELO - LIBRE)), py = mezclar(H * 0.66, H * 0.46, 1 - (1 - k) ** 2), e = mezclar(0.46, 0.4, k); this.cielo(c); this.estrellas(c, 0, 400); this.luna(c, this.lx, H * this.ly, 40); this.nubes(c, 300, 300 + u * 60, 5, 0.9, 1, 5, 0.5); this.lejanos(c, t, H * 0.7, 1); this.ciudad(c, H * 0.7 + u * 26, 0, 1.06); this.estela(c, t, mezclar(px, 360, k), py, e, 1 - k * 0.5); this.nave(c, mezclar(px, 360, k), py, e, this.ruta.en(t)[0] * GIRO + 0.05 * Math.sin(u * 5), t, mezclar(330, 36, k), 0.5 + 0.7 * k); }

  // ——— Estallido y fiesta ———
  // Un fuego artificial como de foto: rayos finos que nacen blancos, toman color, cuelgan y se deshacen en brillo.
  flor(c, t, x, y, tam, s, n, cols, tipo = 0, al = 1, lejos = false) {
    const vida = (tipo === 2 ? 2.5 : 1.9) * (0.75 + tam * 0.35); if (t < 0 || t > vida) return; const r = azar(s), K = tipo === 2 ? 2.1 : 3.1, V = tam * (tipo === 2 ? 760 : 1180), G = tipo === 2 ? 105 : 48, pos = (vx, vy, q) => { const m = (1 - Math.exp(-K * q)) / K; return [x + vx * m, y + vy * m + G * q * q * (0.4 + tam * 0.6)]; }, apaga = 1 - suave((t - vida * 0.5) / (vida * 0.5)), cuadro = Math.floor(t * 24);
    n = Math.round(n * (lejos ? 1 : this.q)); const [col, col2, col3 = "#ffffff"] = cols; c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round"; const L = [[], [], [], []], P = [], P2 = [], cola = tipo === 2 ? 0.62 : tipo === 1 ? 0.34 : 0.42;
    for (let i = 0; i < n; i++) { const g = (i / n) * TAU + r.entre(-0.06, 0.06), z = r(), f = tipo === 0 ? 0.42 + 0.58 * Math.sqrt(1 - z * z * 0.92) : r.entre(0.35, 1), q = V * f * r.entre(0.95, 1.05), vx = Math.cos(g) * q, vy = Math.sin(g) * q, m = vida * r.entre(0.66, 1); if (t > m) continue;
      if (tipo === 1) { for (let j = 0; j < 11; j++) { const e = r(), T = t - cola * (j / 11) * (0.5 + t); if (T < 0.03) break; const [a, b] = pos(vx, vy, T), d = (1.5 + 9 * T) * (j / 11), w = (4.4 - j * 0.28) * (0.55 + tam * 0.5); if ((cuadro * 7 + i * 3 + j * 5) % 4 === 0) continue; (j < 3 ? P2 : P).push(a + (e - 0.5) * d * 2, b + (((e * 7) % 1) - 0.5) * d * 2, w); } continue; }
      let ant = pos(vx, vy, t); if (!lejos) P2.push(ant[0], ant[1], 2.6 + tam * 1.4); for (let j = 0; j < (lejos ? 1 : 4); j++) { const T = Math.max(0, t - (cola * (j + 1)) / (lejos ? 1 : 4)), w = pos(vx, vy, T); L[j].push(ant[0], ant[1], w[0], w[1]); ant = w; if (!T) break; } }
    const blanca = Math.max(0, 1 - t / 0.34); L.forEach((l, j) => { if (!l.length) return; const w = ([2.9, 2.5, 1.9, 1.2][j]) * (0.6 + tam * 0.55), traza = (gr, co, a) => { c.lineWidth = gr; c.strokeStyle = co; c.globalAlpha = a; c.beginPath(); for (let i = 0; i < l.length; i += 4) { c.moveTo(l[i], l[i + 1]); c.lineTo(l[i + 2], l[i + 3]); } c.stroke(); }; if (!lejos && j < 3) traza(w * 3.6, col, 0.17 * apaga * al); traza(w, mezclaColor(claro(col, j ? 0.12 : 0.4), "#ffffff", blanca), [1, 0.78, 0.5, 0.26][j] * apaga * al); });
    const puntos = (l, co, a) => { if (!l.length) return; c.fillStyle = co; c.globalAlpha = a * al; c.beginPath(); for (let i = 0; i < l.length; i += 3) { const q = l[i + 2]; c.rect(l[i] - q / 2, l[i + 1] - q / 2, q, q); } c.fill(); }; puntos(P, claro(col, 0.15), 0.85 * apaga); puntos(P2, claro(col, 0.72), apaga);
    if (tipo === 0 && !lejos) { const l = [], l2 = []; for (let i = 0; i < n * 0.42; i++) { const g = r() * TAU, q = V * r.entre(0.08, 0.5), [a, b] = pos(Math.cos(g) * q, Math.sin(g) * q, t); if ((cuadro + i) % 5) (i % 2 ? l : l2).push(a, b, r.entre(2.6, 5.4) * (0.5 + tam * 0.6)); } puntos(l, col2, apaga); puntos(l2, col3, apaga); } // el corazón, de los otros colores
    c.restore(); if (!lejos) { const z = this.d.luces.indexOf(col), G_ = this.neones[z < 0 ? 0 : z]; this.halo(c, G_, x, y, tam * (260 + 240 * suave(t / 0.4)), 0.7 * al * Math.max(0, 1 - t / 1.1) ** 1.5); if (t < 0.22) this.halo(c, comunes.blanco, x, y, tam * 330, 0.95 * (1 - t / 0.22)); for (let i = 0; i < 4; i++) this.humo(c, x + r.entre(-90, 90) * tam + t * 14, y + r.entre(-70, 80) * tam + t * 10, tam * (90 + 60 * t), 0.15 * al * suave(t / 0.4) * (1 - t / vida), r() * TAU, i); }
  }
  neon() { const l = this.d.luces; return (i) => [l[i % 3], l[(i + 1) % 3], l[(i + 2) % 3]]; }
  subida(c, v, fx, fy, col) { if (v > -0.62 && v < 0) { const k = 1 + v / 0.62, y = mezclar(this.H * 0.86, fy, 1 - (1 - k) ** 2), r = azar(Math.floor(v * 30) + 900); c.save(); c.globalCompositeOperation = "lighter"; const g = c.createLinearGradient(0, y, 0, y + 150); g.addColorStop(0, "#fff"); g.addColorStop(0.15, col); g.addColorStop(1, alfa(col, 0)); c.strokeStyle = g; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.moveTo(fx, y); c.quadraticCurveTo(fx + 5, y + 80, fx - 3, y + 150); c.stroke(); c.fillStyle = "#ffd9a0"; for (let i = 0; i < 9; i++) c.fillRect(fx + r.entre(-9, 9), y + r.entre(10, 120), 2, 3); c.restore(); } }
  noche(c, t, lista) { // la ciudad de abajo se pinta con cada trueno
    const H = this.H; this.cielo(c); this.estrellas(c, 0, 400, 0.6); this.nubes(c, 300 + t * 10, 330, 5, 1, 1, 5, 0.55); let luz_ = 0, col = this.d.luces[0]; for (const [tt, , , z, , cc] of lista) { const v = t - tt; if (v >= 0 && v < 1) { const q = z * Math.exp(-v * 4.5); if (q > luz_) col = cc; luz_ += q; } } luz_ = Math.min(1, luz_); this.ciudad(c, H * 0.75, 0, 1.06); c.save(); c.globalCompositeOperation = "lighter"; const g = c.createLinearGradient(0, H * 0.45, 0, H); g.addColorStop(0, alfa(col, 0)); g.addColorStop(0.62, alfa(col, 0.34 * luz_)); g.addColorStop(1, alfa(col, 0.1 * luz_)); c.fillStyle = g; c.fillRect(-60, H * 0.45, 840, H * 0.6); c.restore(); return luz_;
  }
  primerPlano(c) { c.drawImage(this.vista.azotea, -190, this.H - AZOTEA[1] + 64, ...AZOTEA); }
  fiesta(c, t) {
    const H = this.H, u = t - ESTALLA, X = 360, Y = H * 0.36, N = this.neon();
    if (u < 0) { const k = 1 + u / 0.2; c.save(); c.translate(360, H / 2); c.scale(1.04, 1.04); c.translate(-360, -H / 2); this.cima(c, FIN_VUELO - 0.001, FIN_VUELO - LIBRE, 360); c.restore(); c.fillStyle = `rgba(2,2,8,${0.55 + 0.4 * k})`; c.fillRect(0, 0, 720, H); const y = H * 0.46 * 1.04 - H * 0.02 - 90; this.halo(c, comunes.blanco, X, y, 30 + 90 * k * k, 1); c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = "#fff"; c.globalAlpha = 0.9; c.fillRect(X - 340 * k * k, y - 1, 680 * k * k, 2); c.fillRect(X - 1, y - 120 * k, 2, 240 * k); c.restore(); return; } // silencio: solo una luz
    if (u < 0.05) { c.fillStyle = "#fff"; c.fillRect(0, 0, 720, H); return; }
    if (u < 0.1) { c.fillStyle = "#020208"; c.fillRect(0, 0, 720, H); this.halo(c, comunes.blanco, X, Y, 330, 1); c.save(); c.globalCompositeOperation = "lighter"; c.strokeStyle = "#fff"; const r = azar(6); for (let i = 0; i < 70; i++) { const a = r() * TAU, d = r.entre(120, 900); c.lineWidth = r.entre(0.8, 4); c.beginPath(); c.moveTo(X + Math.cos(a) * 70, Y + Math.sin(a) * 70); c.lineTo(X + Math.cos(a) * d, Y + Math.sin(a) * d); c.stroke(); } c.restore(); return; } // golpe de luz en negativo
    const lista = (this.lista ||= [[ESTALLA, 0, 0.36, 1.6, 0, 0], ...this.fuegos].map((f) => [...f.slice(0, 5), 0, f[5]])), L = lista.map((f) => { f[5] = this.d.luces[f[6] % 3]; return f; }), [sx, sy] = this.temblor(t, 26 * Math.exp(-u * 2.6)); c.save(); c.translate(sx, sy); this.noche(c, t, L);
    const l0 = Math.exp(-u * 2.4); this.halo(c, comunes.blanco, X, Y, 900, l0 * 0.62); c.save(); c.globalCompositeOperation = "lighter"; for (const [d, col] of [[0, "#ffffff"], [0.1, this.d.luces[1]]]) { const v = u - d; if (v < 0 || v > 0.9) continue; const q = 1300 * (1 - Math.exp(-v * 2.6)); c.strokeStyle = alfa(col, 0.5 * (1 - v / 0.9)); c.lineWidth = 22 * (1 - v / 0.9) + 1; c.beginPath(); c.ellipse(X, Y, q, q * 0.94, 0, 0, TAU); c.stroke(); } c.restore(); // onda
    this.flor(c, u - 0.04, X, Y, 1.42, 77, 380, N(0), 0); this.flor(c, u - 0.14, X, Y, 1.05, 78, 90, N(1), 1); this.flor(c, u - 0.34, X, Y, 1.25, 79, 70, N(2), 2); // el trueno grande lleva tres capas
    this.fuegos.forEach(([tt, l, h, z, tipo, k], i) => { const v = t - tt, fx = 360 + l * 400, fy = H * h; if (t > 9.9) this.subida(c, v, fx, fy, this.d.fuego[1]); this.flor(c, v, fx, fy, z, 200 + i + this.nb, [170, 64, 74][tipo], N(k), tipo); });
    this.primerPlano(c); c.restore(); this.acabado(c, t, 0.5); if (t < CIERRE + 0.3) this.mensajes(c, t); if (t > CIERRE) this.tarjeta(c, t - CIERRE); if (u < 0.4) { c.fillStyle = `rgba(255,255,255,${0.95 * (1 - (u - 0.1) / 0.3) ** 2})`; c.fillRect(0, 0, 720, H); }
  }
  // Luces en círculo por toda la pantalla, una y otra vez, mientras se arma el video. "s": segundos desde que empezó.
  sinFin(c, t, s) {
    const H = this.H, N = this.neon(), cada = 0.27, ult = Math.floor(s / cada), l = []; for (let i = Math.max(0, ult - 8); i <= ult; i++) { const r = azar(i * 7919 + this.nb); l.push([i * cada, i % 2 ? r.entre(40, 340) : r.entre(380, 680), H * (0.05 + 0.72 * ((i * 0.382 + r() * 0.12) % 1)), r.entre(0.66, 1.08), i % 4 === 1 ? 1 : i % 4 === 3 ? 2 : 0, this.d.luces[i % 3], i]); }
    this.noche(c, s, l.map(([tt, , , z, , k]) => [tt, 0, 0, z, 0, k])); this.fuegos.forEach(([tt, k, h, z, tipo, n], i) => tt < t - s && this.flor(c, t - tt, 360 + k * 400, H * h, z, 200 + i + this.nb, [170, 64, 74][tipo], N(n), tipo)); for (const [tt, x, y, z, tipo, , i] of l) this.flor(c, s - tt, x, y, z, i + 900, [150, 58, 66][tipo], N(i), tipo);
    this.primerPlano(c); this.acabado(c, t, 0.45); this.mensajes(c, t, false, true);
  }
  mensajes(c, t, quieto = false, fijo = false) {
    const H = this.H, cy = quieto ? 0 : H * 0.44, e0 = Math.min(1, (H * 0.72) / this.letras.alto), sale = quieto || fijo ? 0 : suave((t - CIERRE + 0.1) / 0.35); c.save(); c.translate(360, cy); c.scale(e0 * (1 + sale * 0.25), e0 * (1 + sale * 0.25)); c.globalAlpha = 1 - sale; let i = 0, m = 0;
    if (!quieto && t > NOMBRE) { const g = c.createRadialGradient(0, 0, 60, 0, 0, 520); g.addColorStop(0, `rgba(3,3,12,${0.66 * suave((t - NOMBRE) * 2)})`); g.addColorStop(1, "rgba(3,3,12,0)"); c.fillStyle = g; c.fillRect(-520, -620, 1040, 1240); }
    for (const k of this.letras) { const ini = k.q === "nombre" ? NOMBRE + 0.14 * m++ : k.q === "renglon" ? RENGLON + 0.2 * i++ : ANIO, u = quieto ? 9 : t - ini; if (u < 0) continue; const flota = Math.sin(t * 2.1 + k.y * 0.01) * 4;
      if (k.q === "renglon") poner(c, k.s, (1 - suave(u / 0.28)) * (i % 2 ? -420 : 420), k.y + flota, 1, 0, suave(u / 0.2)); else { const golpe = u < 0.14 ? mezclar(2.6, 0.97, suave(u / 0.14)) : u < 0.28 ? mezclar(0.97, 1, (u - 0.14) / 0.14) : 1 + 0.012 * Math.sin(t * 3); if (u > 0.1 && u < 0.5) poner(c, k.s, 0, k.y, 1 + (u - 0.1) * 1.6, 0, 0.4 * (1 - (u - 0.1) / 0.4)); poner(c, k.s, 0, k.y + flota, golpe, 0, suave(u / 0.08)); }
      if (u > 0.3) this.destellos(c, k, t); }
    c.restore();
  }
  destellos(c, k, t) { const r = azar(Math.round(k.y) + 900), n = k.q === "renglon" ? 2 : 4; c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < n; i++) { const f = (t * 0.7 + r()) % 1, x = r.entre(-0.42, 0.42) * (k.s.w - 60), y = k.y + r.entre(-0.3, 0.2) * k.s.tinta, q = Math.sin(Math.min(1, f * 2.4) * Math.PI) * r.entre(20, 44); if (q < 1) continue; c.fillStyle = "#fff"; c.beginPath(); for (let j = 0; j < 8; j++) { const a = (j * Math.PI) / 4, d = j % 2 ? q * 0.07 : q; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } c.closePath(); c.fill(); } c.restore(); }
  armarFinal() { const L = this.d.letra; return (this.final ||= { a: renglon("Así recibió", L, 92, 600), n: renglon(this.nombre || " ", L, 150, 676), b: renglon(`su ${NUEVO}`, L, 128, 600) }); }
  tarjeta(c, u) { // "Así recibió … su 2027", dirección y crédito
    const H = this.H, { a, n, b } = this.armarFinal(), k = suave(u / 0.4), cy = H * 0.36; c.fillStyle = `rgba(3,3,12,${0.42 * k})`; c.fillRect(0, 0, 720, H); const y = [cy, cy + 136, cy + 268]; [a, n, b].forEach((s, i) => poner(c, s, 360, y[i], rebote((u - 0.1 - i * 0.12) / 0.35), 0, suave((u - 0.1 - i * 0.12) / 0.15)));
    const v = suave((u - 0.4) / 0.3); if (v <= 0) return; c.save(); c.globalAlpha = v; c.translate(360, H * 0.76 + (1 - v) * 40); c.fillStyle = "rgba(4,5,16,.86)"; c.fillRect(-342, -84, 684, 168); c.fillStyle = this.d.fuego[1]; c.fillRect(-342, -84, 684, 3); c.fillRect(-342, 81, 684, 3); c.textAlign = "center"; const ajustar = (t, p, q, m) => { do c.font = `${p} ${q}px "Saira Condensed"`; while (c.measureText(t).width > m && --q > 12); };
    c.fillStyle = this.d.fuego[1]; ajustar(this.dir ? "Lanza el tuyo en" : "Lanza el tuyo", 700, 36, 610); c.fillText(this.dir ? "Lanza el tuyo en" : "Lanza el tuyo", 0, -40); c.fillStyle = "#ffffff"; if (this.dir) { ajustar(this.dir, 700, 46, 656); c.fillText(this.dir, 0, 8); } c.fillStyle = "#d8c9a4"; ajustar(CREDITO, 500, 34, 620); c.fillText(CREDITO, 0, 58); c.restore();
  }
  pintar(c, t) { if (t < FIN_VUELO) this.volar(c, t); else this.fiesta(c, t); }

  // ——— Se ceba: tose, echa humo y se cae ———
  cebar(c, t0, u) {
    const H = this.H, k = tomaEn(t0), [a, x] = this.ruta.en(t0), piso = t0 < DESPEGA, calle = k.n === "calle", r = azar(Math.floor(u * 12) + 40), frena = 1 - Math.exp(-u * 2.4), by = piso ? 0 : altura(t0) + vel(t0) * 0.14 * frena, cae = Math.max(0, u - 0.7), s = a >= 0 ? 1 : -1, e = calle ? 0.4 : 0.5, y0 = H * (calle ? SUELO : 0.58), Y = (q) => y0 - (piso ? 0 : 60 * (1 - Math.exp(-q * 2.4))) + (piso ? 0 : 760 * Math.max(0, q - 0.7) ** 2), X0 = 360 + x * LADO, X = (q) => X0 + (piso ? 0 : s * Math.max(0, q - 0.7) * 70), g = piso ? 0.09 * suave((u - 0.6) / 0.3) : a * GIRO + s * (0.12 * Math.sin(u * 26) * Math.exp(-u * 2) + 2.8 * suave((u - 0.45) / 1.4)), tos = u < 0.55 && r() < 0.55 ? r.entre(20, 170) : 0;
    c.save(); c.translate(360, H / 2); c.scale(1.05, 1.05); c.translate(-360, -H / 2); this.cielo(c); this.estrellas(c, 0, by); this.luna(c, this.lx, H * this.ly, 44); if (calle) { this.nubes(c, 0, by * 0.3 - 260, 5, 0.8, 1, 5, 0.5); this.calle(c, Math.max(0, by - 40), 0); } else { this.nubes(c, 0, by, 5, 1, 0.12, 5, 0.6); this.ciudad(c, H * 0.62, 0, 1.06); }
    c.fillStyle = `rgba(4,5,14,${0.5 * suave(u / 0.8)})`; c.fillRect(-200, -200, 1120, H + 400); for (let i = 0; i < 40; i++) { const b = i * 0.05, v = u - b, q = azar(i + 500); if (v < 0) continue; this.humo(c, X(b) + q.entre(-24, 24) - s * v * 18, Y(b) + 14 - v * q.entre(40, 130), (34 + 90 * (1 - Math.exp(-v * 1.8))) * (e + 0.35), 0.6 * limitar(1.5 - v * 0.8, 0, 1), q() * TAU + v * 0.4, i); }
    if (Y(u) < H + 900) this.nave(c, X(u), Y(u), e, g, u, tos, 0); if (piso) this.tapa(c, 0, 0); c.restore(); this.acabado(c, u, 0.72); this.cebado ||= renglon("¡Se cebó!", { tipo: "pincel", metal: 1, brillo: "#1b1c2c" }, 164, 640); if (u > 0.7) { const v = u - 0.7; poner(c, this.cebado, 360, H * 0.3 + (v < 0.4 ? -(1 - suave(v / 0.4)) * 300 : 0), 1, -0.05, suave(v / 0.2)); }
  }

  // ——— Para decorar y para esperar el dedo ———
  taller(c, t, visible, que) { // "visible": alto que deja libre el panel. que: "letras", "luces" o el cohete
    const H = this.H; this.cielo(c, 0.6); this.estrellas(c, 0, t * 200); this.nubes(c, t * 14, 200, 5, 0.9, 1, 5, 0.55); this.ciudad(c, visible * 0.72, 0, 1.06, 0.9);
    if (que === "letras") { c.fillStyle = "rgba(3,4,12,.5)"; c.fillRect(0, 0, 720, H); const e = Math.min(1, (visible * 0.84) / this.letras.alto); c.save(); c.translate(360, visible * 0.54); c.scale(e, e); c.translate(-360, 0); this.H = 9999; this.mensajes(c, t, true); this.H = H; c.restore(); }
    else if (que === "luces") { const N = this.neon(), s = t % 1000, ult = Math.floor(s / 0.7); for (let i = Math.max(0, ult - 3); i <= ult; i++) { const r = azar(i * 31 + 9); this.flor(c, s - i * 0.7, r.entre(150, 570), visible * r.entre(0.25, 0.62), 0.86, i + 60, [170, 60, 70][i % 3], N(i), i % 3); } }
    else { const e = limitar((visible - 40) / 1160, 0.3, 0.78); this.halo(c, this.brillo, 360, visible * 0.45, 420, 0.3); this.nave(c, 360 + Math.sin(t * 0.9) * 6, visible * 0.5 + 180 * e + Math.sin(t * 1.7) * 7, e, Math.sin(t * 1.1) * 0.035, t, 240, 0.45); }
    this.acabado(c, t, 0.5);
  }
  rampa(c, t) { const H = this.H; c.save(); c.translate(360, H / 2); c.translate(-360, -mezclar(H / 2, H * 0.52, 0.9)); this.cielo(c); this.estrellas(c, 0, 0); this.luna(c, this.lx, H * this.ly, 46); this.nubes(c, t * 6, -260, 5, 0.8, 1, 5, 0.5); this.lejanos(c, t, H * 0.44, 0.8); this.calle(c, 0, 0); this.nave(c, 360, H * SUELO, 0.4, 0, t, 0, 0.12 + 0.08 * Math.sin(t * 2.4)); this.tapa(c, 0, 0); c.restore(); this.acabado(c, t, 0.62); }
}

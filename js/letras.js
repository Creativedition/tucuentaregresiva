// Las letras del mensaje: tipos, metales y brillo. Cada letrero se dibuja una vez y luego solo se mueve.
import { lienzo, claro, oscuro, alfa, luz } from "./base.js?v=2";
import { TINTA } from "./cohete.js?v=2";

// f: archivo en fuentes/. t: qué tan gruesa va la orilla. e: ajuste de tamaño.
export const TIPOS = [
  { id: "pincel", n: "Pincel", f: "kaushan-script", fam: "Kaushan Script", t: 1, e: 1 }, { id: "olimpo", n: "Leyenda", f: "cinzel-decorative", fam: "Cinzel Decorative", p: 900, t: 0.85, e: 0.82 },
  { id: "accion", n: "Acción", f: "bangers", fam: "Bangers", t: 1, e: 1.1 }, { id: "elegante", n: "Elegante", f: "great-vibes", fam: "Great Vibes", t: 0.7, e: 1.22 },
  { id: "suave", n: "Suave", f: "pacifico", fam: "Pacifico", t: 0.95, e: 0.92 }, { id: "carrera", n: "Veloz", f: "racing-sans-one", fam: "Racing Sans One", t: 0.95, e: 1.05 },
  { id: "antigua", n: "Antigua", f: "metamorphous", fam: "Metamorphous", t: 0.8, e: 0.86 }, { id: "listones", n: "Listones", f: "berkshire-swash", fam: "Berkshire Swash", t: 0.95, e: 1.05 },
  { id: "disco", n: "Disco", f: "righteous", fam: "Righteous", t: 0.95, e: 0.96 }, { id: "clasica", n: "Clásica", f: "lobster", fam: "Lobster", t: 0.95, e: 1.08 }, { id: "neon", n: "Neón", f: "monoton", fam: "Monoton", t: 0.42, e: 0.82 },
];
// De arriba a abajo: cielo, luz, filo oscuro, rebote, base.
export const METALES = [
  ["Oro", ["#fff3b8", "#ffd23c", "#a65a08", "#ffb51f", "#fff0a0"]], ["Plata", ["#ffffff", "#cfdcec", "#51617d", "#a9bdd6", "#ffffff"]], ["Fuego", ["#fff2a0", "#ff9d1e", "#a30f16", "#f0461c", "#ffd45a"]], ["Hielo", ["#ffffff", "#8be6ff", "#155fae", "#46b4f0", "#e2fbff"]],
  ["Rosa", ["#fff0f7", "#ff8cc2", "#9c1259", "#f2559b", "#ffd9ea"]], ["Jade", ["#f2ffd9", "#66e59a", "#08623f", "#25b872", "#d5ffe0"]], ["Amatista", ["#f9ecff", "#c78cff", "#4a1696", "#9a4ff0", "#ecd6ff"]], ["Bronce", ["#ffe8cc", "#e59c5c", "#5e2a12", "#b8683a", "#ffd9b0"]],
];
export const BRILLOS = ["#7a2cff", "#e0232f", "#0b6bff", "#ff2f92", "#00a88f", "#ff8a00", "#12061f", "#ffffff"];
export const tipo = (id) => TIPOS.find((t) => t.id === id) || TIPOS[0];
const fuente = (t, q) => `${t.p || 400} ${q}px "${t.fam}"`;
export const cargar = (id) => { const t = tipo(id); return document.fonts.load(fuente(t, 60), "Año 2027").catch(() => {}); };

// Letrero de un renglón que cabe en "max". Devuelve { L, w, h }; se pinta centrado.
export function renglon(texto, letra, tam, max) {
  const t = tipo(letra.tipo), m = lienzo(4, 4).getContext("2d"); let q = Math.round(tam * t.e); const grueso = (x) => x * 0.145 * t.t;
  do m.font = fuente(t, q); while (m.measureText(texto).width + grueso(q) > max && (q -= 2) > 14);
  const a = m.measureText(texto), sube = Math.max(a.actualBoundingBoxAscent || q * 0.8, q * 0.6), baja = Math.max(a.actualBoundingBoxDescent || q * 0.25, q * 0.08), izq = Math.max(a.actualBoundingBoxLeft || 0, 0), der = Math.max(a.actualBoundingBoxRight || a.width, a.width), M = 26 + grueso(q), w = izq + der + M * 2, h = sube + baja + M * 2, E = 1.5;
  const hacer = () => { const L = lienzo(w * E, h * E), c = L.getContext("2d"); c.scale(E, E); c.translate(M + izq, M + sube); c.font = fuente(t, q); c.lineJoin = "round"; return [L, c]; };
  const [L, c] = hacer(), g = grueso(q), metal = METALES[letra.metal]?.[1] || METALES[0][1];
  c.save(); c.shadowColor = alfa(letra.brillo, 1); c.shadowBlur = 22 * E; c.strokeStyle = letra.brillo; c.lineWidth = g; c.strokeText(texto, 0, 0); c.strokeText(texto, 0, 0); c.restore();
  c.strokeStyle = TINTA; c.lineWidth = g * 1.5; c.strokeText(texto, g * 0.18, g * 0.34); c.strokeStyle = luz(letra.brillo) < 0.12 ? claro(letra.brillo, 0.25) : letra.brillo; c.lineWidth = g * 1.02; c.strokeText(texto, 0, 0); c.strokeStyle = oscuro(metal[2], 0.55); c.lineWidth = g * 0.5; c.strokeText(texto, 0, 0);
  const [R, r] = hacer(); r.fillStyle = "#fff"; r.fillText(texto, 0, 0); r.globalCompositeOperation = "source-atop"; const cx = Math.min(sube, q * 0.78), G = r.createLinearGradient(0, -cx, 0, baja * 0.5);
  [[0, 0], [0.4, 1], [0.52, 1], [0.54, 2], [0.72, 3], [1, 4]].forEach(([k, i]) => G.addColorStop(k, metal[i])); r.fillStyle = G; r.fillRect(-w, -h, w * 2, h * 2);
  r.fillStyle = "rgba(255,255,255,.5)"; for (let x = -h; x < w; x += 210) { r.beginPath(); r.moveTo(x, h); r.lineTo(x + 22, h); r.lineTo(x + 22 + h, -h); r.lineTo(x + h, -h); r.closePath(); r.fill(); }
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(R, 0, 0);
  return { L, w, h, tinta: sube + baja };
}
export function poner(c, s, x, y, e = 1, giro = 0, al = 1) { if (e <= 0 || al <= 0) return; c.save(); c.globalAlpha *= al; c.translate(x, y); if (giro) c.rotate(giro); c.scale(e, e); c.drawImage(s.L, -s.w / 2, -s.h / 2, s.w, s.h); c.restore(); }

// Reparte un texto en renglones parejos.
export function partir(texto, largo) {
  const p = texto.trim().split(/\s+/).filter(Boolean); if (!p.length) return []; const n = Math.max(1, Math.ceil(texto.length / largo)), meta = texto.length / n, l = [""];
  for (const x of p) { const u = l.length - 1; if (l[u] && l.length < n && (l[u] + " " + x).length > meta + 3) l.push(x); else l[u] += (l[u] ? " " : "") + x; }
  return l;
}
// Todo el mensaje: nombre, renglones y, si termina en un año, el año en grande.
export function mensaje(nombre, texto, letra) {
  const m = /^(.*?)\s*(\d{4})\s*([!.]*)\s*$/s.exec(texto || ""), cuerpo = m ? m[1] : texto || "", anio = m ? m[2] + m[3] : "", nn = nombre.length > 15 && nombre.includes(" ") ? partir(nombre, 13) : [nombre];
  const N = nn.filter(Boolean).slice(0, 2).map((x) => renglon(x, letra, nn.length > 1 ? 122 : 156, 676)), R = partir(cuerpo, 17).slice(0, 4).map((x) => renglon(x, letra, 96, 650)), A = anio ? renglon(anio, letra, 250, 640) : null;
  const l = [...N.map((s) => ({ s, q: "nombre" })), ...R.map((s) => ({ s, q: "renglon" })), ...(A ? [{ s: A, q: "anio" }] : [])], alto = l.reduce((a, i) => a + i.s.tinta + 26, -26); let y = -alto / 2;
  for (const i of l) { i.y = y + i.s.tinta / 2; y += i.s.tinta + 26; } l.alto = alto; return l;
}

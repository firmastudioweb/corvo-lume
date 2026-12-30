// Reglas del calendario: qué días se abre y qué horas quedan libres
const D = window.DATOS;
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const fecha = s => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d, 12); };
export const suma = (s, n) => { const d = fecha(s); d.setDate(d.getDate() + n); return iso(d); };
export const hora = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
export const minutos = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
export const texto = (s, o = { weekday: "long", day: "numeric", month: "long" }) => new Intl.DateTimeFormat("es-ES", o).format(fecha(s));
export const hoy = () => iso(new Date()), ahora = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
export const semana = s => suma(s, -((fecha(s).getDay() + 6) % 7)); // lunes de esa semana
/** Tramos en los que está abierto: [[540, 750], [900, 1200]] */
export const tramos = s => { if (D.citas?.festivos?.includes(s)) return []; const h = D.horario[(fecha(s).getDay() + 6) % 7]?.horas || ""; return [...h.matchAll(/(\d{1,2}:\d{2})\s*(?:a|-|–)\s*(\d{1,2}:\d{2})/g)].map(m => [minutos(m[1]), minutos(m[2])]); };
export const CADA = D.citas?.cadaMinutos || 30, ultimo = () => suma(hoy(), D.citas?.diasVista || 60);
/** Horas de inicio de un día: [{ ini, libre }]. Las que ya han pasado no salen. */
export function huecos(s, dura, ocupado) {
  if (s < hoy() || s > ultimo()) return []; const O = ocupado.filter(x => x.dia === s), R = [], min = s === hoy() ? ahora() : -1;
  for (const [a, b] of tramos(s)) for (let t = a; t + dura <= b; t += CADA) if (t > min) R.push({ ini: t, libre: !O.some(x => x.ini < t + dura && t < x.fin) }); return R;
}
/** Deja el teléfono limpio, o "" si no es válido. Acepta 9 cifras de España o un número con prefijo. */
export function telefono(t) { let n = t.replace(/[\s().-]/g, "").replace(/^00/, "+"); if (/^[6789]\d{8}$/.test(n)) n = "+34" + n; if (/^\+34/.test(n)) return /^\+34[6789]\d{8}$/.test(n) ? n : ""; return /^\+\d{8,15}$/.test(n) ? n : ""; }
export const telBonito = t => /^\+34\d{9}$/.test(t) ? t.slice(3).replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3") : t;

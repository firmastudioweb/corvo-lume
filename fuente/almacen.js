/* CAPA DE DATOS DE LAS CITAS. Es el único archivo que hay que cambiar para conectar una base de datos:
   mantén los nombres y lo que devuelven (todo son promesas) y la web y el panel seguirán igual.
   Hoy guarda en este navegador (localStorage): solo se ve en este mismo aparato.

   Cita:    { id, tipo:"cita", dia:"2027-01-04", ini:540, fin:570, servicio, nombre, telefono, correo, estado:"pendiente"|"confirmada"|"cancelada", origen:"web"|"panel", creada }
   Bloqueo: { id, tipo:"bloqueo", dia, ini, fin, motivo }        ini y fin son minutos desde medianoche */
const CLAVE = "corvolume.agenda.v1", oyentes = new Set();
const lee = () => { try { const x = JSON.parse(localStorage.getItem(CLAVE)); return Array.isArray(x) ? x : []; } catch { return []; } };
const guarda = L => { localStorage.setItem(CLAVE, JSON.stringify(L)); oyentes.forEach(f => f()); };
const choca = (L, n) => L.some(x => x.id !== n.id && x.dia === n.dia && x.estado !== "cancelada" && x.ini < n.fin && n.ini < x.fin);
export const DEMO = true; // false cuando haya una base de datos de verdad

export async function entradas(desde, hasta) { return lee().filter(x => x.dia >= desde && x.dia <= hasta).sort((a, b) => a.dia.localeCompare(b.dia) || a.ini - b.ini); }
/** Solo los tramos ocupados, sin datos personales: es lo único que necesita ver la web. */
export async function ocupado(desde, hasta) { return lee().filter(x => x.dia >= desde && x.dia <= hasta && x.estado !== "cancelada").map(({ dia, ini, fin }) => ({ dia, ini, fin })); }
/** Guarda una cita o un bloqueo. Lanza Error("ocupado") si alguien se ha adelantado. */
export async function crea(e) { const L = lee(), n = { ...e, id: crypto.randomUUID?.() || String(Date.now() + Math.random()), creada: new Date().toISOString() }; if (n.tipo === "cita" && choca(L, n)) throw new Error("ocupado"); L.push(n); guarda(L); return n; }
export async function cambia(id, datos) { const L = lee(), x = L.find(x => x.id === id); if (!x) throw new Error("no existe"); const n = { ...x, ...datos }; if (n.tipo === "cita" && n.estado !== "cancelada" && x.estado === "cancelada" && choca(L, n)) throw new Error("ocupado"); Object.assign(x, datos); guarda(L); return x; }
export async function borra(id) { guarda(lee().filter(x => x.id !== id)); }
export async function vacia() { localStorage.removeItem(CLAVE); oyentes.forEach(f => f()); }
/** Avisa cuando algo cambia, también desde otra pestaña. */
export function alCambiar(f) { oyentes.add(f); addEventListener("storage", e => { if (e.key === CLAVE || e.key === null) f(); }); }

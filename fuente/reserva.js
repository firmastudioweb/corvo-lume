// Calendario para pedir cita
import * as A from "./almacen.js"; import * as H from "./horas.js"; import { D, B, esc, falta } from "./datos-web.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const FLECHA = (izq) => `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true"><path d="${izq ? "M11 3 5 9l6 6" : "m7 3 6 6-6 6"}"/></svg>`;
/** Dibuja un mes. estado(dia) -> { off, lleno } ; al elegir llama a elige(dia) */
export function mes(caja, m, sel, { min, max, estado, elige, mueve }) {
  const pri = m + "-01", ini = H.semana(pri), f = H.fecha(pri), dias = new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate(), hue = (f.getDay() + 6) % 7, foco = caja.contains(document.activeElement) ? document.activeElement.dataset : null;
  let h = `<div class="mes-c"><h3 aria-live="polite">${H.texto(pri, { month: "long", year: "numeric" })}</h3><div style="display:flex"><button type="button" data-mv="-1" aria-label="Mes anterior"${m <= min.slice(0, 7) ? " disabled" : ""}>${FLECHA(1)}</button><button type="button" data-mv="1" aria-label="Mes siguiente"${m >= max.slice(0, 7) ? " disabled" : ""}>${FLECHA()}</button></div></div><div class="mes-d">${["L", "M", "X", "J", "V", "S", "D"].map(x => `<i aria-hidden="true">${x}</i>`).join("")}${"<span></span>".repeat(hue)}`;
  for (let i = 0; i < dias; i++) { const s = H.suma(pri, i), e = estado(s), no = e.off || e.lleno; h += `<button type="button" data-dia="${s}" aria-pressed="${s === sel}" aria-label="${H.texto(s)}${e.lleno ? ", completo" : e.off ? ", no disponible" : ""}"${s === H.hoy() ? ' aria-current="date"' : ""}${no ? " disabled" : ""}${e.lleno ? ' class="lleno"' : ""}>${i + 1}</button>`; }
  caja.innerHTML = h + "</div>"; caja.onclick = ev => { const b = ev.target.closest("button"); if (!b) return; if (b.dataset.dia) elige(b.dataset.dia); else mueve(+b.dataset.mv); };
  caja.onkeydown = ev => { const d = document.activeElement?.dataset?.dia, n = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[ev.key]; if (!d || !n) return; ev.preventDefault(); const p = n / Math.abs(n); let s = H.suma(d, n); for (let k = 0; k < 14; k++, s = H.suma(s, p)) { const b = $(`[data-dia="${s}"]`, caja); if (b && !b.disabled) { b.focus(); return; } } };
  if (foco?.mv) $(`[data-mv="${foco.mv}"]`, caja)?.focus(); else if (foco?.dia) $(`[data-dia="${foco.dia}"]`, caja)?.focus();
}
export const mesMas = (m, n) => { const d = H.fecha(m + "-01"); d.setMonth(d.getMonth() + n); return H.iso(d).slice(0, 7); };
export function reserva() {
  const form = $(".agenda"), hecha = $(".hecha"); if (!form) return; let dia = "", ini = null, serv = 0, ocup = [], m = H.hoy().slice(0, 7), enviando = false; const dura = () => D.servicios[serv].minutos || 30;
  $(".op-serv").innerHTML = D.servicios.map((s, i) => `<label><input type="radio" name="servicio" value="${i}"${i ? "" : " checked"}><span>${esc(s.nombre)}<small>${s.minutos || 30} min${s.precio ? `, ${esc(s.precio)}` : ""}</small></span></label>`).join("");
  const carga = async () => { ocup = await A.ocupado(H.hoy(), H.ultimo()); };
  const libres = s => H.huecos(s, dura(), ocup).filter(x => x.libre).length;
  function pintaMes() { mes($(".mes"), m, dia, { min: H.hoy(), max: H.ultimo(), estado: s => { const off = s < H.hoy() || s > H.ultimo() || !H.tramos(s).length; return { off, lleno: !off && !libres(s) }; }, elige: s => { dia = s; ini = null; pinta(); if (matchMedia("(max-width:820px)").matches) $(".op-hora").scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, mueve: n => { m = mesMas(m, n); pintaMes(); } }); }
  function pintaHoras() {
    const c = $(".op-hora"); $(".dia-t").textContent = dia ? H.texto(dia) : "Elige un día"; if (!dia) { c.innerHTML = "<p>Los días en gris están cerrados. Al elegir uno verás aquí las horas libres.</p>"; return; }
    const L = H.huecos(dia, dura(), ocup), g = (t, X) => X.length ? `<h4>${t}</h4><div>${X.map(x => `<button type="button" data-ini="${x.ini}" aria-pressed="${x.ini === ini}"${x.libre ? "" : ' disabled aria-label="' + H.hora(x.ini) + ', ocupada"'}>${H.hora(x.ini)}</button>`).join("")}</div>` : ""; c.innerHTML = g("Mañana", L.filter(x => x.ini < 840)) + g("Tarde", L.filter(x => x.ini >= 840)) || "<p>No quedan horas este día.</p>";
  }
  function resumen() { $(".resumen").textContent = dia && ini != null ? `${D.servicios[serv].nombre}, ${H.texto(dia)} a las ${H.hora(ini)}` : dia ? "Falta elegir la hora" : "Elige día y hora"; }
  const pinta = () => { pintaMes(); pintaHoras(); resumen(); };
  const revisa = () => { if (ini != null && !H.huecos(dia, dura(), ocup).some(x => x.ini === ini && x.libre)) ini = null; };
  form.addEventListener("change", e => { if (e.target.name === "servicio") { serv = +e.target.value; revisa(); pinta(); } });
  $(".op-hora").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; ini = +b.dataset.ini; $$("button", $(".op-hora")).forEach(x => x.setAttribute("aria-pressed", x === b)); resumen(); $(".aviso-form").textContent = ""; });
  const reglas = { nombre: v => v.trim().length > 1 ? "" : "Escribe tu nombre.", telefono: v => !v.trim() ? "Necesitamos un teléfono para confirmarte la cita." : H.telefono(v) ? "" : "Revisa el teléfono: son 9 cifras, o con prefijo si es de fuera.", correo: v => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Revisa el correo, o déjalo vacío.", acepta: (_, el) => el.checked ? "" : "Marca la casilla para poder guardar la cita." };
  const mira = n => { const el = form.elements[n], t = reglas[n](el.value, el), e = $("#e-" + n); e.textContent = t; el.setAttribute("aria-invalid", !!t); el.setAttribute("aria-describedby", "e-" + n); return !t; };
  for (const n in reglas) { form.elements[n].addEventListener("blur", () => { if (form.elements[n].value && n !== "acepta") mira(n); }); form.elements[n].addEventListener("input", () => { if (form.elements[n].getAttribute("aria-invalid") === "true") mira(n); }); }
  form.addEventListener("submit", async e => {
    e.preventDefault(); if (enviando) return; const av = $(".aviso-form"); av.textContent = ""; const mal = Object.keys(reglas).filter(n => !mira(n));
    if (!dia || ini == null) { av.textContent = dia ? "Falta elegir la hora." : "Falta elegir el día y la hora."; $(".dos").scrollIntoView({ block: "center" }); return; } if (mal.length) { form.elements[mal[0]].focus(); return; }
    enviando = true; const f = form.elements, s = D.servicios[serv];
    try {
      await carga(); revisa(); if (ini == null) throw new Error("ocupado");
      await A.crea({ tipo: "cita", dia, ini, fin: ini + dura(), servicio: s.nombre, nombre: f.nombre.value.trim(), telefono: H.telefono(f.telefono.value), correo: f.correo.value.trim(), estado: "pendiente", origen: "web" });
      hecha.innerHTML = `<h3>Cita pedida para ${H.texto(dia)} a las ${H.hora(ini)}</h3><p>${esc(s.nombre)}, a nombre de ${esc(f.nombre.value.trim())}. La barbería la revisa y te la confirma en el ${esc(H.telBonito(H.telefono(f.telefono.value)))}.</p>${B && A.DEMO ? '<p class="hueco">Demostración: esta cita solo se ha guardado en este aparato. No le ha llegado a nadie.</p>' : ""}${D.telefono ? `<p>Para cambiarla o anularla, llama al ${esc(D.telefono)}.</p>` : ""}<button type="button" class="boton">Pedir otra cita</button>`;
      form.hidden = true; hecha.hidden = false; hecha.scrollIntoView({ block: "center" }); hecha.focus({ preventScroll: true }); form.reset(); serv = 0; dia = ""; ini = null; await carga(); pinta();
    } catch (x) { if (x.message === "ocupado") { ini = null; await carga(); pinta(); av.textContent = "Esa hora se acaba de ocupar. Elige otra."; } else { console.warn(x); av.textContent = `No se ha podido guardar la cita. Llama al ${D.telefono || "local"} y te la apuntamos.`; } } finally { enviando = false; }
  });
  hecha.addEventListener("click", e => { if (e.target.closest("button")) { hecha.hidden = true; form.hidden = false; $(".op-serv input").focus(); } });
  const refresca = async () => { await carga(); revisa(); if (!H.huecos(dia, dura(), ocup).length) { dia = ""; ini = null; } pinta(); };
  A.alCambiar(refresca); document.addEventListener("visibilitychange", () => { if (!document.hidden) refresca(); }); carga().then(() => { if (Array.from({ length: 31 }, (_, i) => H.suma(m + "-01", i)).filter(s => s.startsWith(m) && libres(s)).length < 3) m = mesMas(m, 1); // a fin de mes abre ya el siguiente
 pinta(); }); pinta();
}

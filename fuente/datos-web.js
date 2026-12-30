// Pinta los textos de la página con lo que haya en datos.js
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const D = window.DATOS, B = D.borrador !== false;
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const url = u => /^(https?:|tel:|mailto:)/i.test(u || "") ? esc(u) : "";
export const falta = t => B ? `<span class="hueco">Pendiente: ${esc(t)}</span>` : "";
const o = (v, t) => v ? esc(v) : falta(t);
const tel = D.telefono ? "tel:" + D.telefono.replace(/[^\d+]/g, "") : "";
export const wa = t => D.whatsapp ? `https://wa.me/${D.whatsapp.replace(/\D/g, "")}${t ? "?text=" + encodeURIComponent(t) : ""}` : "";
const fuera = 'target="_blank" rel="noopener noreferrer"';
export function pie() {
  $$(".borrador").forEach(e => e.hidden = !B);
  $$(".solo-borrador").forEach(e => e.hidden = !B); $$("[data-tel]").forEach(e => { if (tel) e.href = tel; else e.hidden = true; });
  $$("[data-d]").forEach(e => e.textContent = D[e.dataset.d] || "");
  $$("[data-hueco]").forEach(e => { const k = e.dataset.hueco, [v, t] = { ciudad: [D.ciudad && `Barbería en ${D.ciudad}`, "ciudad"], direccion: [D.direccion, "dirección"], quien: [D.peluqueria?.quien, "quién es ella y cómo trabaja, en dos o tres frases suyas"], titular: [D.legal.titular, "nombre del titular"], nif: [D.legal.nif, "NIF"], domicilio: [D.legal.domicilio, "domicilio"], correo: [D.correo, "correo"], telefono: [D.telefono, "teléfono"] }[k]; e.innerHTML = o(v, t); });
}
function aviso(t) { let n = $(".toast-ej"); if (!n) { n = document.createElement("div"); n.className = "toast-ej"; n.setAttribute("role", "status"); n.popover = "manual"; document.body.append(n); } n.textContent = t; if (n.matches(":popover-open")) n.hidePopover(); n.showPopover(); clearTimeout(n.t); n.t = setTimeout(() => n.hidePopover(), 2600); }
export function pinta() {
  pie(); document.title = D.nombre + (D.ciudad ? `, barbería y peluquería en ${D.ciudad}` : ""); 
  $(".fotos").innerHTML = D.peluqueria.fotos.filter(f => f.archivo || f.ambiente).map(f => `<figure class="foto"><img src="${f.archivo ? `img/fotos/${esc(f.archivo)}` : `img/${esc(f.ambiente)}.webp`}" alt="${f.archivo ? esc(f.alt) : "Imagen de ambiente creada en 3D"}" loading="lazy">${f.archivo || !f.pide ? "" : falta(f.pide)}</figure>`).join("");
  $(".lista").innerHTML = D.servicios.filter(s => s.nombre).map(s => `<li><h3>${esc(s.nombre)}</h3><div class="pr">${o(s.precio, "precio")}</div><p>${[s.detalle && esc(s.detalle), s.minutos && B && `Unos ${s.minutos} minutos`, !s.confirmado && B && '<span class="hueco">Pendiente: que lo confirme ella</span>'].filter(Boolean).join(". ")}</p></li>`).join("");
  if (!$(".lista").innerHTML) $("#servicios").hidden = true;

  // --- escaparate
  const P = D.productos.map((p, i) => ({ ...p, i, img: p.foto ? `img/productos/${p.foto}` : `img/productos/muestra-${p.muestra}.webp` })).filter(p => p.nombre || B), titulo = p => p.nombre ? esc(p.nombre) : esc(p.es), tipos = ["Todos", ...new Set(P.map(p => p.tipo))], rej = $(".rejilla");
  $(".filtro").innerHTML = tipos.map((t, i) => `<button type="button" aria-pressed="${!i}" data-t="${esc(t)}">${esc(t)}</button>`).join("");
  const lista = t => { const L = P.filter(p => t === "Todos" || p.tipo === t); rej.classList.toggle("todo", t === "Todos" && L.length === 5); rej.innerHTML = L.map(p => `<li><button type="button" class="prod" data-i="${p.i}"><span class="im"><img src="${esc(p.img)}" alt="${esc([p.marca, p.nombre || p.es].filter(Boolean).join(" "))}" width="880" height="1100" loading="lazy"></span><small>${o(p.marca, "marca")}</small><strong>${titulo(p)}</strong>${p.nombre ? `<em>${esc(p.es)}</em>` : ""}</button></li>`).join(""); }; lista("Todos");
  $(".filtro").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; $$(".filtro button").forEach(x => x.setAttribute("aria-pressed", x === b)); lista(b.dataset.t); });
  $(".aviso-muestra").textContent = P.some(p => !p.foto) ? "Los envases son dibujos en 3D de cada producto, no fotos." : "";
  const fi = $(".ficha"); fi.addEventListener("click", e => { if (e.target === fi || e.target.closest("[data-cierra]")) fi.close(); });
  const abre = i => { const p = P.find(x => x.i === +i); if (!p) return; const w = wa(`Hola, quería preguntar por: ${p.nombre || p.corto}`);
    fi.innerHTML = `<button type="button" class="cierra" data-cierra aria-label="Cerrar"><svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="m2 2 14 14M16 2 2 16"/></svg></button><div><img src="${esc(p.img)}" alt=""><section><p class="marca">${o(p.marca, "marca")}</p><h2 id="ficha-t">${titulo(p)}</h2>${p.nombre ? `<p class="es">${esc(p.es)}${p.tamano ? `, ${esc(p.tamano)}` : ""}</p>` : '<p class="es"></p>'}${p.descripcion ? `<p class="que">${esc(p.descripcion)}</p>` : `<p class="que">${falta("para qué sirve")}</p>`}${p.detalles?.length ? `<ul>${p.detalles.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${p.uso ? `<p class="uso"><strong>Cómo se usa.</strong> ${esc(p.uso)}</p>` : ""}${p.duda && B ? `<p class="duda"><span class="hueco">Por confirmar: ${esc(p.duda)}</span></p>` : ""}${w ? `<a class="boton" href="${esc(w)}" ${fuera}>Preguntar por WhatsApp</a>` : tel ? `<a class="boton" href="${tel}">Llamar y preguntar si queda</a>` : ""}</section></div>`; fi.showModal(); fi.scrollTop = 0; };
  rej.addEventListener("click", e => { const b = e.target.closest(".prod"); if (b) abre(b.dataset.i); });

  // --- reseñas: solo reales
  const R = D.resenas, g = url(R.enlaceGoogle), ES = `<div class="estrellas" role="img" aria-label="5 estrellas">${'<svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m10 1.500 2.600 5.700 6.200.700-4.600 4.200 1.300 6.100L10 15.100l-5.500 3.100 1.300-6.100L1.200 7.900l6.200-.700z"/></svg>'.repeat(5)}</div>`;
  $(".nota-g").innerHTML = D.ejemplo ? `<div class="gr"><b>${esc(R.nota)}</b><div>${ES}Opiniones de ejemplo, inventadas</div></div>` : `${R.nota ? `<div class="gr"><b>${esc(R.nota)}</b><div>${ES}${esc(R.total)} reseñas en Google</div></div>` : falta("nota de Google")}${g ? `<a class="boton linea" href="${g}" ${fuera}>Ver todas en Google</a>` : falta("enlace a sus reseñas de Google")}`;
  $(".opiniones").innerHTML = R.lista.map(r => `<figure class="opinion${r.texto.length > 130 ? " larga" : ""}"><div>${ES}<blockquote>${esc(r.texto)}</blockquote></div><figcaption><strong>${esc(r.nombre)}</strong><br><span>${D.ejemplo ? "Opinión de ejemplo" : "Reseña de Google"}</span></figcaption></figure>`).join(""); if (!R.lista.length) $("#resenas").hidden = true;

  // --- mapa: no se conecta con Google hasta que lo tocas
  const m = $(".mapa"), calles = '<svg class="calles" viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" aria-hidden="true"><g stroke-width="16"><path d="M-20 560C180 520 300 420 420 260S640 20 820-20"/><path d="M-20 180C200 220 480 430 820 640"/></g><g stroke-width="6"><path d="M60-20 230 820M250-20 400 820M520-20 560 820M700-20 690 820M-20 40l840 90M-20 330l840 60M-20 480l840 10M-20 700l840-40"/></g></svg>';
  if (D.ejemplo) m.innerHTML = `${calles}<div class="toca"><span class="boton">${esc(D.direccion)}</span><small>Mapa de ejemplo: la dirección no existe.</small></div>`;
  else if (D.direccion) { m.innerHTML = `${calles}<button type="button" class="toca"><span class="boton">Ver el mapa</span><small>Al tocar se carga Google Maps, que puede guardar cookies.</small></button>`; $(".toca", m).addEventListener("click", () => { m.innerHTML = `<iframe title="Mapa de ${esc(D.nombre)}" src="https://www.google.com/maps?q=${encodeURIComponent(D.nombre + ", " + D.direccion)}&output=embed" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`; $("iframe", m).focus(); }); }
  else m.innerHTML = `${calles}<div class="toca">${falta("dirección para el mapa")}<small>El mapa saldrá aquí al tocarlo.</small></div>`;
  const ir = url(D.mapaEnlace) || (D.direccion ? "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(D.nombre + ", " + D.direccion) : ""); $(".ir").innerHTML = ir ? `<a class="boton" href="${ir}" ${fuera}>Cómo llegar</a>` : "";
  const hoy = (new Date().getDay() + 6) % 7; $(".horas").innerHTML = `<tbody>${D.horario.map((h, i) => `<tr${i === hoy ? ' class="hoy"' : ""}><th scope="row">${esc(h.dia)}</th><td>${o(h.horas, "horario")}</td></tr>`).join("")}</tbody>`;

  const w = wa("Hola, quería pedir cita."); $(".o-llama").innerHTML = tel ? `¿Prefieres hablar? Llama al <a href="${tel}">${esc(D.telefono)}</a>${w ? ` o <a href="${esc(w)}" ${fuera}>escribe por WhatsApp</a>` : ""}` : "";
  $(".fijos").innerHTML = (tel ? `<a class="boton" href="${tel}">Llamar</a>` : "") + (w ? `<a class="boton" href="${esc(w)}" ${fuera}>WhatsApp</a>` : "") + '<a class="boton" href="#cita">Pedir cita</a>'; $(".fijos").style.gridTemplateColumns = `repeat(${$(".fijos").children.length},1fr)`;
  $(".p-contacto").innerHTML = [tel ? `<a href="${tel}">${esc(D.telefono)}</a>` : falta("teléfono"), D.correo ? `<a href="mailto:${esc(D.correo)}">${esc(D.correo)}</a>` : falta("correo")].join(" ");
  $(".p-redes").innerHTML = [["TikTok", D.tiktok], ["Instagram", D.instagram]].filter(x => url(x[1])).map(([n, u]) => `<a href="${url(u)}" ${fuera}>${n}</a>`).join("");
  if (D.ejemplo) document.addEventListener("click", e => { const a = e.target.closest('a[href^="tel:"],a[href^="mailto:"],a[href^="http"]'); if (!a) return; e.preventDefault(); aviso("Es una web de ejemplo: aquí no se llama ni se abre nada."); }, true);
  return { P, abre };
}

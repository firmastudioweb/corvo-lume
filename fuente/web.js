import Lenis from "../lib/lenis.mjs";
import { crear, clamp, paso } from "./escena.js";
import { pinta as pintaDatos, D, esc } from "./datos-web.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], raiz = document.documentElement;
import { reserva } from "./reserva.js";
const { P: prods, abre } = pintaDatos(); reserva();

// la barra de arriba y la de abajo toman el tono de la zona que tienen debajo
const barra = $(".barra"), fijos = $(".fijos"), Z = [["#inicio", 0, ""], ["#peluqueria", 1, "#f3f4f5"], ["#servicios", 0, "#050506"], ["#productos", 1, "#fff"], ["#resenas", 1, "#e7e9ec"], ["#cita", 0, "#050506"], ["#donde", 1, "#f3f4f5"], [".pie", 0, "#050506"]].map(([s, c, f]) => ({ e: $(s), c, f }));
let diaEsc = false; function tono() { const en = y => Z.findLast(z => !z.e.hidden && z.e.getBoundingClientRect().top <= y) || Z[0], a = en(36), b = en(innerHeight - 40), cl = z => z.c || (z.e.id === "inicio" && diaEsc);
  barra.classList.toggle("clara", !!cl(a)); barra.classList.toggle("solida", !!a.f); barra.style.setProperty("--fb", a.f || "transparent"); fijos.classList.toggle("clara", !!cl(b)); fijos.style.setProperty("--ff", b.f || "transparent"); raiz.classList.toggle("arriba", raiz.classList.contains("con3d") && scrollY < innerHeight * .5); $("meta[name=theme-color]").content = a.f || (diaEsc ? "#f3f4f5" : "#050506"); }
$("#menu").addEventListener("click", ev => { if (ev.target.closest("a")) $("#menu").hidePopover(); });
let tick = 0; addEventListener("scroll", () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; tono(); }); }, { passive: true }); addEventListener("resize", tono);

function sin3d() { raiz.classList.remove("con3d", "listo3d"); $$(".acto").forEach(a => { a.inert = false; a.style.cssText = ""; }); tono(); window.listo = 1; }
if (raiz.classList.contains("con3d")) arranca().catch(e => { console.warn(e); sin3d(); }); else sin3d();
tono();

async function arranca() {
  const zona = $("#inicio"), fijo = $(".fijo"), lienzo = $(".lienzo"), carga = $(".carga"), movil = matchMedia("(pointer: coarse)").matches || innerWidth < 760;
  const lenis = movil ? null : new Lenis({ lerp: .1, anchors: true, autoRaf: false });
  await document.fonts.load("80px Tenor", D.nombre); const e = await crear(lienzo, { movil, nombre: D.nombre, papel: "#f3f4f5", alCargar: v => carga.style.setProperty("--c", v * .9) });
  lienzo.addEventListener("webglcontextlost", ev => { ev.preventDefault(); muerto = true; sin3d(); });
  let ancho = 0, alto = 0, tramo = 1, top = 0, P = 0, meta = 0, antes = 0, t = 0, sucio = 3, sobre = true, parado = false, muerto = false, ult = 0; const fr = [];
  // nombres sobre los envases, al final
  const caja = $(".nombres"), et = prods.filter(p => p.forma).map(p => { const b = document.createElement("button"); b.type = "button"; b.textContent = p.corto; b.addEventListener("click", () => abre(p.i)); caja.append(b); return { b, f: p.forma, w: 0 }; });
  function mide() { const w = fijo.clientWidth, h = fijo.clientHeight; if (w === ancho && Math.abs(h - alto) < 2) return; ancho = w; alto = h; top = zona.offsetTop; tramo = zona.offsetHeight - h; e.est.cima = w < h ? (74 + 0) / h : 84 / h; { const d = $(".acto.dia"); e.est.texto = h - (d.offsetTop) + 14; } e.tam(w, h); et.forEach(x => x.w = x.b.offsetWidth); sucio = 3; }
  const lee = () => { meta = clamp((scrollY - top) / tramo); };
  const actos = $$(".acto").map(a => ({ a, de: +a.dataset.de, h: +a.dataset.a }));
  function textos(p) {
    for (const o of actos) { const a = o.de < 0 ? 1 : paso(o.de - .022, o.de + .022, p), b = o.h > 5 ? 0 : paso(o.h - .022, o.h + .022, p), v = a * (1 - b); if (v === o.v && a === o.x) continue; o.v = v; o.x = a; o.a.style.opacity = v.toFixed(3); o.a.style.transform = `translate3d(0,${((1 - a) * 40 - b * 46).toFixed(1)}px,0)`; const i = v < .5; if (i !== o.i) { o.i = i; o.a.inert = i; } }
    fijo.style.setProperty("--velo", (1 - paso(.82, .88, p)).toFixed(3)); const n = paso(.90, .955, p); caja.classList.toggle("ver", n > .6); caja.inert = n < .6;
    if (n > 0 || caja._n) { caja._n = n; for (const x of et) { const [px, py] = e.punto(x.f); x.b.style.opacity = n.toFixed(3); x.b.style.transform = `translate3d(${(clamp(px - x.w / 2, 4, ancho - x.w - 4)).toFixed(1)}px,${(py - 50 - (1 - n) * 14).toFixed(1)}px,0)`; } }
    const d = p > .885; if (d !== diaEsc) { diaEsc = d; tono(); }
  }
  function pinta(p, tt) { e.prepara(p, tt); e.pinta(); textos(p); }
  addEventListener("resize", () => { mide(); lee(); }); new IntersectionObserver(x => { sobre = x[0].isIntersecting; sucio = 2; }).observe(fijo);
  function cuadro(ahora) {
    if (muerto) return; requestAnimationFrame(cuadro); lenis?.raf(ahora); if (parado) return; const dt = Math.min(.05, (ahora - antes) / 1000 || .016); antes = ahora; if (!sobre) { ult = 0; return; } lee();
    P += (meta - P) * (1 - Math.exp(-dt * (movil ? 12 : 10))); const mov = Math.abs(meta - P) > 1e-5; if (!mov) P = meta; const viva = P > .17 && P < .43; if (viva) t += dt;
    if (!(mov || viva || sucio > 0)) { ult = 0; return; } sucio--; pinta(P, t);
    if (ult) { fr.push(ahora - ult); if (fr.length >= 24) { fr.sort((a, b) => a - b); const m = fr[15]; fr.length = 0; if (m > 24 && e.calidad.dpr > 1) e.tam(ancho, alto, Math.max(1, e.calidad.dpr * .85)); } } ult = ahora; // si el móvil no llega, baja un poco la nitidez
  }
  mide(); lee(); P = meta; await e.calienta(); pinta(P, 0); carga.style.setProperty("--c", 1); raiz.classList.add("listo3d"); requestAnimationFrame(cuadro);
  window.pelu = { e, pinta, para: v => parado = v, estado: () => ({ P, meta, dpr: e.calidad.dpr }), get top() { return top; }, get tramo() { return tramo; } }; window.listo = 1;
}

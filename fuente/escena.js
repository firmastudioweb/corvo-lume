import { WebGLRenderer, Scene, PerspectiveCamera, Color, Vector3, Mesh, Group, TextureLoader, CanvasTexture, PlaneGeometry, BoxGeometry, MeshBasicMaterial, PMREMGenerator, NoToneMapping, LinearSRGBColorSpace, LinearMipmapLinearFilter, NoColorSpace, SRGBColorSpace, ShaderChunk, BackSide, MathUtils, AdditiveBlending, NormalBlending } from "three";
import { GLTFLoader } from "../lib/loaders/GLTFLoader.js";
import { DRACOLoader } from "../lib/loaders/DRACOLoader.js";
import { U, ponEnv, materiales, matEtiqueta, matFondo, matMesa, matSombra, matNombre } from "./materiales.js";
import { crearPost, inversa } from "./post.js";
import DISP from "../modelo/mesa.json";
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const paso = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t, G = MathUtils.degToRad;
// curva suave por puntos [p, v…]: velocidad continua, sin pasarse de largo
function curva(K) {
  const n = K.length, d = K[0].length - 1, M = K.map(() => []); for (let j = 1; j <= d; j++) { const s = []; for (let i = 0; i < n - 1; i++) s.push((K[i + 1][j] - K[i][j]) / (K[i + 1][0] - K[i][0])); for (let i = 0; i < n; i++) M[i][j] = i === 0 ? s[0] * 0 : i === n - 1 ? 0 : s[i - 1] * s[i] <= 0 ? 0 : 2 * s[i - 1] * s[i] / (s[i - 1] + s[i]); }
  return p => { p = clamp(p, K[0][0], K[n - 1][0]); let i = 0; while (i < n - 2 && p > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], t = (p - K[i][0]) / h, a = 2 * t ** 3 - 3 * t * t + 1, b = t ** 3 - 2 * t * t + t, c = 1 - a, e = t ** 3 - t * t, r = []; for (let j = 1; j <= d; j++) r.push(a * K[i][j] + b * h * M[i][j] + c * K[i + 1][j] + e * h * M[i + 1][j]); return r; };
}
const ALT = 6; // altura a la que flota la máquina al empezar
// cámara: p, mira x,y,z, giro°, altura°, tamaño del encuadre, desplazamiento en pantalla x,y, foco
const CAM_V = curva([ // vertical: tamaño = ancho visible
  [0, 0, ALT + .02, 0, 0, 3, 1.40, .31, .035, 0], [.09, 0, ALT + .1, 0, 3, 5, 1.30, .14, .08, 0], [.17, .0, ALT + .42, 0, 10, 13, .98, .04, .14, .25], [.25, 0, ALT + .62, .02, 20, 24, .66, .02, .20, 1], [.33, 0, ALT + .60, .02, 6, 20, .74, .0, .20, .8],
  [.43, 0, ALT - .5, 0, -8, 10, 2.5, 0, .10, .1], [.56, 0, ALT - 3.2, 0, -12, 14, 3.5, 0, .08, 0], [.68, -.02, 1.0, -.2, -8, 34, 3.75, 0, .14, 0], [.79, -.02, .12, -.12, -2, 49, 3.75, 0, .17, 0], [1, -.02, .06, -.14, 5, 52, 3.72, 0, .165, 0]]);
const CAM_H = curva([ // apaisado: tamaño = alto visible
  [0, 0, ALT + .02, 0, 0, 3, 2.35, .175, -.02, 0], [.09, 0, ALT + .1, 0, 3, 5, 2.1, .22, 0, 0], [.17, 0, ALT + .42, 0, 10, 13, 1.35, .30, 0, .25], [.25, 0, ALT + .60, .02, 20, 22, .86, .36, -.02, 1], [.33, 0, ALT + .58, .02, 6, 18, .95, .36, -.02, .8],
  [.43, 0, ALT - .5, 0, -8, 9, 3.2, .26, 0, .1], [.56, 0, ALT - 3.2, 0, -12, 12, 4.7, .24, -.05, 0], [.68, -.02, 1.0, -.2, -8, 32, 5.1, .28, -.06, 0], [.79, -.02, .22, -.25, -2, 45, 6.15, .30, -.185, 0], [1, -.02, .16, -.25, 5, 48, 6.1, .30, -.20, 0]]);
// máquina: p, altura, giro°, inclinación x°, inclinación z°
const MAQ = curva([[0, ALT, -26, 6, -13], [.09, ALT + .02, 60, 4, -10], [.17, ALT + .02, 200, 0, -6], [.25, ALT, 335, -4, -3], [.33, ALT, 372, -4, -2], [.43, ALT - .55, 385, -16, 6], [.56, ALT - 3.35, 420, -52, 9], [.67, 1.0, 390, -82, 3], [.745, DISP.maquina.alto, 360 + DISP.maquina.yaw, -90, 0], [1, DISP.maquina.alto, 360 + DISP.maquina.yaw, -90, 0]]);
// lo que cae: [entra, se posa, altura extra, dx, dz, vueltas x, y, z]
const CAE = { limpiador: [.34, .70, 4.2, -.10, .5, -.30, 1.1, .16], tijeras: [.35, .80, 5.6, .15, -.5, .62, .55, -.8], bote: [.36, .74, 5.0, .15, .6, .70, .4, .22], espuma: [.38, .73, 6.0, .55, -.2, .20, -1.2, -.26], peine: [.37, .82, 6.9, -.35, .45, -.7, .6, 1.0], brocha: [.40, .775, 7.0, -.35, .4, .55, .5, .35], caja: [.41, .765, 7.6, -.05, .3, -.65, .4, -.35], espray: [.42, .755, 8.2, .25, -.1, -.35, 1.0, .3] };
const posa = t => { t = clamp(t); return 1 - (1 - t) ** 2.35 * (1 + 1.1 * t); }; // cae y frena justo al llegar

function luces(rend, dia) { // plató: paneles de luz que solo se ven reflejados
  const s = new Scene(), g = new PlaneGeometry(1, 1), lz = document.createElement("canvas"); lz.width = lz.height = 128; { const x = lz.getContext("2d"), im = x.createImageData(128, 128); for (let i = 0; i < 16384; i++) { const u = (i % 128) / 63.5 - 1, w = (i >> 7) / 63.5 - 1, v = Math.max(0, 1 - Math.abs(u) ** 2.4) * Math.max(0, 1 - Math.abs(w) ** 2.4); im.data.set([255 * v, 255 * v, 255 * v, 255], i * 4); } x.putImageData(im, 0, 0); }
  const suave = new CanvasTexture(lz); suave.colorSpace = NoColorSpace; // cada panel se apaga hacia los bordes, como una ventana de luz real
  const p = (c, k, x, y, z, w, h) => { const m = new Mesh(g, new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), map: k > .45 ? suave : null, blending: k > .45 ? AdditiveBlending : NormalBlending, depthWrite: false })); m.position.set(x, y, z); m.scale.set(w * 1.25, h * 1.15, 1); m.lookAt(0, 0, 0); s.add(m); };
  const cu = new Mesh(new BoxGeometry(20, 20, 20), new MeshBasicMaterial({ side: BackSide, color: new Color(dia ? "#ffffff" : "#e9eef6").multiplyScalar(dia ? .62 : .034) })); s.add(cu);
  if (dia) { p("#ffffff", 5.2, -3.5, 7, 3, 7, 6); p("#ffffff", 2.4, 7, 3.2, 1, 2.4, 6); p("#ffffff", 1.6, -8, 1.5, -2, 3, 6); p("#121316", .4, 3, .2, 8.5, 5, 2.4); p("#121316", .4, 0, 1.4, -9, 12, 2.2); }
  else { p("#f4f7ff", 24, -7, 1.4, -3.4, 1.5, 10); p("#eef3ff", 19, 7.2, 1.2, -4.0, 1.3, 10); p("#ffffff", 3.2, -6.6, 2.2, 4.2, 2.0, 7); p("#ffffff", 1.1, -4.9, 2.4, 6.4, 2.2, 7); p("#eaf0fa", 2.2, 7.4, .6, 3.2, 1.0, 7); p("#eaf0fa", .7, 6.0, .6, 5.2, 1.8, 7); p("#ffffff", 9, 0, 8.8, -1.2, 6, 2.4); p("#e6ecf6", .35, 0, -5, 6, 8, 2); p("#f2f5fa", .30, .4, 2.6, 9, 6, 3.4); }
  const G_ = new PMREMGenerator(rend), t = G_.fromScene(s, dia ? .035 : .012, .1, 40).texture; return t;
}
function rotulo(nombre) { // el nombre, dibujado con su letra, detrás de la máquina
  const hz = (L) => { const c = document.createElement("canvas"), x = c.getContext("2d"), F = 300; x.font = `${F}px Tenor`; const mm = L.map(t => x.measureText(t)), w = Math.max(...mm.map(m => m.actualBoundingBoxRight + m.actualBoundingBoxLeft)), it = F * .86, asc = F * .735; c.width = Math.min(2048, Math.ceil(w + 24)); const k = c.width / (w + 24); c.height = Math.ceil((it * (L.length - 1) + asc + 24) * k); x.scale(k, k); x.font = `${F}px Tenor`; x.fillStyle = "#fff"; L.forEach((t, i) => x.fillText(t, 12 + mm[i].actualBoundingBoxLeft, asc + 8 + i * it)); const t = new CanvasTexture(c); t.colorSpace = NoColorSpace; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; return { t, r: c.height / c.width }; };
  const N = nombre.toUpperCase(), pal = N.replace(/ & /, "\u00a0& ").split(/ +/); let m = pal.length; if (m > 3) { const a = Math.ceil(m / 2); return { v: hz([pal.slice(0, a).join(" "), pal.slice(a).join(" ")]), h: hz([N]) }; } return { v: hz(pal), h: hz([pal.join("   ")]) };
}
export async function crear(lienzo, { movil, nombre, papel, alCargar }) {
  const rend = new WebGLRenderer({ canvas: lienzo, antialias: false, alpha: false, powerPreference: "high-performance", stencil: false }); rend.toneMapping = NoToneMapping; rend.outputColorSpace = LinearSRGBColorSpace; rend.autoClear = true;
  ponEnv(ShaderChunk.envmap_physical_pars_fragment); U.uPap.value.set(...inversa(new Color(papel).toArray()));
  const esc = new Scene(), cam = new PerspectiveCamera(26, 1, .1, 60); esc.environment = luces(rend, false); U.envB.value = luces(rend, true);
  const post = crearPost(rend, { muestras: 4, tomas: movil ? 26 : 44 }), mats = materiales();
  const dr = new DRACOLoader().setDecoderPath("lib/draco/"); const gl = new GLTFLoader().setDRACOLoader(dr), tl = new TextureLoader();
  const nombres = Object.keys(DISP); let hechas = 0, peso = 0; const avisa = () => alCargar(peso * .75 + hechas / nombres.length * .25); const ETI = ["limpiador", "bote", "espuma", "caja", "cajalado"], eti = {};
  const cargaEti = Promise.all(ETI.map(async n => { const t = await tl.loadAsync(`modelo/etiqueta-${n}.webp`); t.flipY = false; t.colorSpace = SRGBColorSpace; t.anisotropy = 8; eti[n] = matEtiqueta(t, n === "bote"); }));
  const [glb, ...som] = await Promise.all([new Promise((ok, no) => gl.load("modelo/mesa.glb", ok, e => { peso = e.total ? Math.min(1, e.loaded / e.total) : .5; avisa(); }, no)), ...nombres.map(n => tl.loadAsync(`modelo/sombra-${n}.webp`).then(t => { hechas++; avisa(); return t; }))]); await cargaEti; peso = 1; avisa(); dr.dispose();
  // fondo y mesa
  const f = new Mesh(new PlaneGeometry(2, 2), matFondo()); f.frustumCulled = false; f.renderOrder = -10; esc.add(f);
  const mesa = new Mesh(new PlaneGeometry(60, 60), matMesa()); mesa.rotation.x = -Math.PI / 2; mesa.renderOrder = -9; esc.add(mesa);
  const R = rotulo(nombre), rot = new Mesh(new PlaneGeometry(1, 1), matNombre(R.v.t)); rot.renderOrder = -8; cam.add(rot); esc.add(cam);
  // objetos: cada grupo gira entero, con sus letras y sus piezas
  const O = {}; nombres.forEach((n, i) => { const g = new Group(), s = new Mesh(new PlaneGeometry(1, 1), matSombra(som[i])), d = DISP[n]; som[i].colorSpace = NoColorSpace; som[i].anisotropy = 4; s.rotation.x = -Math.PI / 2; s.renderOrder = -7 + i * .01; g.rotation.order = "YXZ"; esc.add(g, s); O[n] = { g, s, d, c: CAE[n] }; });
  let cuchilla = null; glb.scene.updateMatrixWorld(true); const piezas = []; glb.scene.traverse(o => o.isMesh && piezas.push(o));
  for (const o of piezas) { const [n, m] = o.name.split("__"), k = n === "maquinacorta" ? "maquina" : n; o.material = mats[m.replace(/_?\d*$/, x => m === "acero2" ? x : "")] || mats[m] || mats.acero; if (n === "maquinacorta") cuchilla = o; const et = m.match(/^eti_([a-z]+)/); if (et) { o.material = eti[et[1]]; o.renderOrder = 1; } const inn = O[k].g; inn.add(o); o.frustumCulled = true; }
  const alt = {}; for (const n of nombres) alt[n] = DISP[n].h;
  let W = 1, H = 1, dpr = 1, vert = true; const calidad = { dpr: 1 }, mira = new Vector3(), v = new Vector3();
  function tam(w, h, q) { W = w; H = h; dpr = q || Math.min(devicePixelRatio || 1, movil ? 2 : 1.75, Math.sqrt((movil ? 2.2e6 : 4.2e6) / (w * h))); calidad.dpr = dpr; rend.setPixelRatio(dpr); rend.setSize(w, h, false); const a = Math.round(w * dpr), b = Math.round(h * dpr); post.tam(a, b); U.uRes.value.set(a, b); vert = w / h < 1; cam.aspect = w / h; cam.updateProjectionMatrix(); }
  const est = {};
  function prepara(p, t) {
    const K = (vert ? CAM_V : CAM_H)(p), [mx, my, mz, az, el, tm, sx, , foco] = K, fin = paso(.55, .76, p), libre = clamp((H - 118 - (est.texto || 270)) / H, .26, .9), sy = K[7] + (vert ? (1 - 2 * (118 / H + libre / 2) - .056 - .165) * fin : 0), as = W / H, alto = (vert ? Math.max(tm / as, tm * 2.14) * (1 + clamp(.60 / libre - 1, 0, 1.1) * fin) : Math.max(tm, tm * 1.45 / as)) * (H < 520 ? 1 + .32 * paso(.4, .7, p) : 1), dist = alto / 2 / Math.tan(G(13)), a = G(az), e = G(el);
    mira.set(mx, my, mz); cam.position.set(mx + Math.sin(a) * Math.cos(e) * dist, my + Math.sin(e) * dist, mz + Math.cos(a) * Math.cos(e) * dist); cam.lookAt(mira); cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] = -sx; cam.projectionMatrix.elements[9] = -sy; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
    const dia = paso(.83, .95, p); U.uDia.value = .002 + dia * .996; /* nunca 0 ni 1 justos: algunas gráficas recompilan ahí y dan un tirón */ U.uLuz.value = -1 + 14.5 * paso(.815, .975, p) ** 1.25; U.uMesa.value = paso(.50, .70, p); U.uBrillo.value = mix(1, .75, paso(.45, .7, p)); U.uGlow.value.set(.5 + sx * .5, .5 + sy * .5 + .04);
    // máquina
    const M = MAQ(p), m = O.maquina, viva = paso(.17, .21, p) * (1 - paso(.385, .43, p)); est.viva = viva; m.g.position.set(mix(0, m.d.x, paso(.45, .74, p)), M[0], mix(0, m.d.z, paso(.45, .74, p))); m.g.rotation.set(G(M[2]), G(M[1]), G(M[3]));
    cuchilla.position.x = Math.sin(t * 118) * .0075 * viva; mats.led.emissiveIntensity = 5 * paso(.12, .17, p) * (1 - paso(.40, .45, p));
    sombra(m, M[0] - m.d.alto, p);
    for (const n in CAE) { const o = O[n], [i, b, h, dx, dz, rx, ry, rz] = o.c, q = posa((p - i) / (b - i)), k = 1 - q, y = (h + ALT * .72) * k; o.g.visible = p > i - .002; o.g.position.set(o.d.x + dx * k, y, o.d.z + dz * k); o.g.rotation.set(rx * Math.PI * k, G(o.d.yaw) + ry * Math.PI * k, rz * Math.PI * k); sombra(o, y, p, n); }
    // nombre al fondo: sube con el dedo, como el resto de la página
    const D = 9, vh = 2 * D * Math.tan(G(13)), vw = vh * as, r = vert ? R.v : R.h, w = vw * (vert ? .885 : .915), hh = w * r.r; rot.material.uniforms.t.value = r.t; rot.scale.set(w, hh, 1); rot.position.set(-sx * vw / 2, vh * (.5 - (est.cima ?? .13)) - hh / 2 + vh * p * 6.2 - sy * vh / 2, -D); rot.visible = p < .2;
    const pf = post.m.uniforms; pf.uAp.value = foco * .95; m.g.updateMatrixWorld(); pf.uFoco.value = Math.max(.5, -v.set(0, .66, .15).applyMatrix4(m.g.matrixWorld).applyMatrix4(cam.matrixWorldInverse).z); pf.uVin.value = .22 * (1 - dia); pf.uFlor.value = .05 * (1 - dia); pf.uCerca.value = cam.near; pf.uLejos.value = cam.far;
  }
  function sombra(o, y, p) { const d = o.d, s = o.s, u = s.material.uniforms; const h = Math.max(0, y); s.visible = h < 2.2; if (!s.visible) return; s.position.set(d.sx + h * .22, .002, d.sz + h * .22); const e = d.st * (1 + h * .22); s.scale.set(e, e, 1); u.uF.value = Math.exp(-h * 1.7) * paso(2.2, 1.2, h) * mix(.95, .80, U.uDia.value); u.uL.value = Math.min(5, h * 4.2); }
  function pinta() { rend.setRenderTarget(post.rt); rend.render(esc, cam); post.pinta(); }
  async function calienta() { O.maquina.g.visible = true; for (const n in O) O[n].g.visible = O[n].s.visible = true; rot.visible = true; await rend.compileAsync(esc, cam); for (const p of [0, .25, .6, .9, 1]) { prepara(p, 0); pinta(); } }
  // punto en pantalla (px) de la parte alta de un envase, para su nombre
  function punto(n) { const o = O[n]; v.set(o.d.x + (n === "bote" ? .26 : 0), o.d.h, o.d.z - (n === "caja" ? .42 : n === "bote" ? .40 : 0)).project(cam); return [(v.x * .5 + .5) * W, (-v.y * .5 + .5) * H]; }
  return { rend, tam, prepara, pinta, calienta, punto, calidad, est, O };
}

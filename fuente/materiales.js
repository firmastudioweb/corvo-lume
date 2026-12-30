import { MeshPhysicalMaterial, Color, ShaderMaterial, Vector2, Vector3, MultiplyBlending } from "three";
export const U = { uDia: { value: 0 }, envB: { value: null }, uLuz: { value: -2 }, uPap: { value: new Vector3() }, uGlow: { value: new Vector2(.5, .6) }, uRes: { value: new Vector2(1, 1) }, uBrillo: { value: 1 }, uBase: { value: new Vector3(.0017, .0017, .0019) }, uMesa: { value: 0 } };
const RUIDO = /* glsl */`
float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n3(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
function parchea(m, { var: va = .12, esc = 5, cep = 0 } = {}) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uDia: U.uDia, envB: U.envB });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vObj;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvObj=position;");
    const env = `#include <envmap_physical_pars_fragment>`;
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vObj; uniform float uDia; uniform samplerCube envB;${RUIDO}`)
      .replace("#include <color_fragment>", "") // el color por vértice es la oclusión, no el tono
      .replace("#include <roughnessmap_fragment>", `float roughnessFactor=roughness; roughnessFactor=clamp(roughnessFactor+${va.toFixed(3)}*(n3(vObj*${esc.toFixed(1)})*.65+n3(vObj*${(esc * 3.1).toFixed(1)})*.35-.5)${cep ? `+${cep.toFixed(3)}*(n3(vObj*vec3(6.,150.,6.))-.5)*smoothstep(.02,.0,fwidth(vObj.y))` : ""},.05,1.);`)
      .replace(env, SUBENV)
      .replace("#include <aomap_fragment>", `
        #ifdef SIN_AO
        float ambientOcclusion=1.;
        #else
        float ambientOcclusion=mix(.06,1.,clamp(vColor.r,0.,1.));
        #endif
        reflectedLight.indirectDiffuse*=ambientOcclusion; float dotNV=saturate(dot(geometryNormal,geometryViewDir)); reflectedLight.indirectSpecular*=computeOclu(dotNV,ambientOcclusion,material.roughness);
        #ifdef USE_CLEARCOAT
        clearcoatSpecularIndirect*=computeOclu(saturate(dot(geometryClearcoatNormal,geometryViewDir)),ambientOcclusion,material.clearcoatRoughness);
        #endif`)
      .replace("void main() {", "float computeOclu(float nv,float ao,float r){ return saturate(pow(nv+ao,exp2(-16.*r-1.))-1.+ao); }\nvoid main() {");
  }; m.customProgramCacheKey = () => `p${va}${esc}${cep}${m.map ? "e" : ""}`; return m;
}
let SUBENV = ""; // mezcla dos luces de estudio (de noche y de día) dentro del mismo material
export const ponEnv = chunk => { SUBENV = chunk.replaceAll(/textureLod\(\s*envMap\s*,/g, "envDos(").replace("#ifdef USE_ENVMAP", "#if defined(USE_ENVMAP) && defined(ENVMAP_TYPE_PMREM)\nvec4 envDos(vec3 d,float r){ vec4 a=vec4(0.),b=vec4(0.); if(uDia<.997) a=textureLod(envMap,d,r); if(uDia>.003) b=textureLod(envB,d,r); return mix(a,b,uDia); }\n#endif\n#ifdef USE_ENVMAP"); };
const M = (c, r, me = 0, o = {}, q) => parchea(new MeshPhysicalMaterial({ color: new Color(c), roughness: r, metalness: me, vertexColors: true, ...o }), q);
export const materiales = () => ({
  grafito: M("#0c0c0d", .40, 0, { specularIntensity: .75 }, { var: .10 }), negro: M("#050506", .5), cromo: M("#d4d7db", .15, 1, {}, { var: .07, cep: .10 }), acero: M("#c3c6ca", .25, 1, {}, { var: .10, cep: .22 }), acero2: M("#8f9296", .3, 1),
  asta: M("#c4c8cd", .24, 1, {}, { var: .08 }), laca: M("#060607", .3, 0, { clearcoat: 1, clearcoatRoughness: .06 }), pelo: M("#dcdbd7", .72, 0, {}, { var: 0 }),
  ambar: M("#1a0503", .22, 0, { clearcoat: 1, clearcoatRoughness: .05 }), papel: M("#e3e3e1", .52, 0, {}, { var: .05, esc: 3 }), negrosat: M("#0a0a0b", .42, 0, { specularIntensity: .5 }, { var: .1 }), negrobrillo: M("#050506", .34, 0, { specularIntensity: .4, clearcoat: .55, clearcoatRoughness: .1 }), azul: M("#0c3587", .3, 0, { clearcoat: .6, clearcoatRoughness: .12 }),
  carton: M("#e6e6e4", .62, 0, {}, { var: .05 }), led: M("#111214", .4, 0, { emissive: new Color("#ffffff"), emissiveIntensity: 0 }) });
export const matEtiqueta = (t, oro) => { const m = M("#ffffff", oro ? .34 : .46, oro ? .7 : 0, { map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexColors: false }, { var: 0 }); m.defines.SIN_AO = 1; return m; };
const FONDO = /* glsl */`uniform vec2 uGlow,uRes; uniform vec3 uBase,uPap; uniform float uBrillo,uLuz;
vec3 fondo(){ vec2 u=gl_FragCoord.xy/uRes; vec2 d=(u-uGlow)*vec2(min(1.,uRes.x/uRes.y)*1.15,.92); float r=dot(d,d); vec3 g=vec3(.024,.0248,.0268)*exp(-r*8.)+vec3(.0088,.0091,.0099)*exp(-r*2.2); return uBase+g*uBrillo; }
float luz(float r){ return smoothstep(0.,1.,(uLuz-r)/3.4); }`;
export const matFondo = () => new ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: U, vertexShader: "void main(){ gl_Position=vec4(position.xy,1.,1.); }", fragmentShader: `${FONDO}\nvoid main(){ gl_FragColor=vec4(mix(fondo(),uPap,luz(9.)),1.); }` });
export const matMesa = () => new ShaderMaterial({ depthWrite: false, uniforms: U, vertexShader: "varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }", fragmentShader: `${FONDO}\nuniform float uMesa; varying vec3 w;\nvoid main(){ vec2 q=w.xz-vec2(-.25,-.35); float r=length(q*vec2(1.,.86)); vec3 f=fondo(); vec3 c=f*mix(1.,.6,uMesa*exp(-r*r*.045))+vec3(.056,.0575,.062)*exp(-r*r*.17)*uMesa; gl_FragColor=vec4(mix(c,uPap,luz(r)),1.); }` });
export const matSombra = tex => new ShaderMaterial({ transparent: true, depthWrite: false, blending: MultiplyBlending, premultipliedAlpha: true, uniforms: { t: { value: tex }, uF: { value: 0 }, uL: { value: 0 } }, vertexShader: "varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "uniform sampler2D t; uniform float uF,uL; varying vec2 v; void main(){ float s=texture2D(t,v,uL).r; s=mix(1.,s,uF); gl_FragColor=vec4(vec3(s),1.); }" });
export const matNombre = tex => new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: tex }, uO: { value: 1 } }, vertexShader: "varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "uniform sampler2D t; uniform float uO; varying vec2 v; void main(){ float a=texture2D(t,v).a; vec3 c=mix(vec3(.40,.42,.45),vec3(.93,.94,.96),smoothstep(0.,1.,v.y)); gl_FragColor=vec4(c,a*uO); }" });

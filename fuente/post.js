// Imagen final: desenfoque de lente, halo suave y curva de color. Sin grano.
import { WebGLRenderTarget, HalfFloatType, LinearMipmapLinearFilter, LinearFilter, DepthTexture, UnsignedIntType, Scene, OrthographicCamera, Mesh, BufferGeometry, BufferAttribute, ShaderMaterial, Vector2 } from "three";
export function crearPost(rend, { muestras = 4, tomas = 40 } = {}) {
  const rt = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: muestras, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter });
  rt.depthTexture = new DepthTexture(4, 4, UnsignedIntType);
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const m = new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: rt.texture }, td: { value: rt.depthTexture }, px: { value: new Vector2() }, uFoco: { value: 5 }, uAp: { value: 0 }, uCerca: { value: .1 }, uLejos: { value: 60 }, uFlor: { value: .05 }, uVin: { value: .25 } },
    vertexShader: `varying vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: /* glsl */`precision highp float; varying vec2 v; uniform sampler2D t; uniform highp sampler2D td; uniform vec2 px; uniform float uFoco,uAp,uCerca,uLejos,uFlor,uVin;
float dep(vec2 u){ float z=texture2D(td,u).x*2.-1.; return 2.*uCerca*uLejos/(uLejos+uCerca-z*(uLejos-uCerca)); }
float coc(float d){ return clamp(uAp*(1./uFoco-1./d)*uFoco,-1.,1.); }
vec3 neutro(vec3 c){ const float s=.8-.04,d=.15; float x=min(c.r,min(c.g,c.b)); float o=.04*smoothstep(0.,.24,x); c-=o; float p=max(c.r,max(c.g,c.b)); if(p<s) return c; float k=1.-s; float n=1.-k*k/(p+k-s); c*=n/p; float g=1.-1./(d*(p-n)+1.); return mix(c,vec3(n),g); }
void main(){
  vec3 c;
  if(uAp>.001){ float c0=coc(dep(v)); float R=.015; vec3 s=vec3(0.); float w=0.; vec2 as=vec2(px.x/px.y,1.);
    for(int i=0;i<${tomas};i++){ float r=sqrt((float(i)+.5)/${tomas}.); float a=float(i)*2.39996; vec2 o=vec2(cos(a),sin(a))*r*R*as; float ci=coc(dep(v+o)); float m=(ci>c0?min(abs(ci),abs(c0)+(ci<0.?abs(ci):0.)):abs(ci)); float k=(i==0?1.:smoothstep(r-.05,r+.02,m)*(.25+.75*smoothstep(0.,.12,m))); s+=min(textureLod(t,v+o,clamp(m*3.4-.3,0.,2.6)).rgb,vec3(10.))*k; w+=k; }
    c=s/max(w,1e-3);
  } else c=texture2D(t,v,-10.).rgb;
  vec3 b=vec3(0.); for(int i=0;i<5;i++){ float l=float(i)+2.6; vec2 o=px*exp2(l)*.5; vec3 q=(textureLod(t,v+o,l).rgb+textureLod(t,v-o,l).rgb+textureLod(t,v+vec2(o.x,-o.y),l).rgb+textureLod(t,v+vec2(-o.x,o.y),l).rgb)*.25; b+=max(q-.6,0.); }
  c+=b*uFlor;
  vec2 q=v-.5; c*=1.-uVin*smoothstep(.18,.85,dot(q,q)*2.2);
  c=neutro(c);
  c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));
  c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.; // medio nivel de 255: evita bandas, no se ve
  gl_FragColor=vec4(c,1.); }` });
  const e = new Scene(), k = new OrthographicCamera(); const me = new Mesh(g, m); me.frustumCulled = false; e.add(me);
  return { rt, m, tam(w, h) { rt.setSize(w, h); m.uniforms.px.value.set(1 / w, 1 / h); }, pinta() { rend.setRenderTarget(null); rend.render(e, k); } };
}
// color lineal que, tras la curva de arriba, sale exactamente como el color CSS pedido
export function inversa(lin) {
  const f = ([r, g, b]) => { const s = .76, d = .15; let c = [r, g, b]; const x = Math.min(...c), q = Math.min(1, x / .24), o = .04 * q * q * (3 - 2 * q); c = c.map(v => v - o); const p = Math.max(...c); if (p < s) return c; const k = 1 - s, n = 1 - k * k / (p + k - s); c = c.map(v => v * n / p); const h = 1 - 1 / (d * (p - n) + 1); return c.map(v => v * (1 - h) + n * h); };
  let x = [...lin]; for (let i = 0; i < 400; i++) { const y = f(x); x = x.map((v, j) => Math.max(0, v + (lin[j] - y[j]) * .5)); } return x;
}

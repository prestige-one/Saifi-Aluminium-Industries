import * as T from 'three'
const { sin, cos, abs, sqrt } = Math
export const smooth = T.MathUtils.smoothstep
export const course = (d) => 7 * sin(0.047 * d - 0.86) + 3.8 * sin(0.078 * d - 0.57)
export const altitude = (d) => 1.75 * sin(0.038 * d) + 1.17 * sin(0.069 * d - 0.4)
function height(x, d) {
  const u = x - course(d)
  const span = smooth(abs(u), 2, 25)
  const p = 0.071 * x + 0.096 * d + 1.48 * sin(0.048 * x - 0.054 * d) + 0.95 * sin(0.075 * d + 0.035 * x)
  const q = 0.04 * d - 0.09 * x + 1.1 * cos(0.092 * d - 0.038 * x)
  const ridge = 1.0 - sqrt(0.5001 + 0.5 * cos(p - 0.1 * sin(p)))
  const crest = 1.0 - sqrt(0.503 + 0.5 * cos(q - 0.39 * sin(q)))
  const wind = 0.27 * sin(0.57 * x + 0.23 * d + 0.93 * cos(0.18 * d + 0.2 * x))
  const bank = 1.0 + 0.64 * sin(0.033 * d + 0.055 * x) + 0.24 * cos(0.17 * x - 0.11 * d)
  return (
    altitude(d) -
    1.35 +
    wind * (0.12 + 0.41 * span) +
    span * (bank * (4.6 * ridge + 2.3 * crest) - 1.9) +
    0.29 * sin(x * 0.27 + d * 0.055) +
    0.046 * sin(x * 0.71 - d * 0.08)
  )
}
export function dunes(uniforms) {
  // Fixed world coordinates. Only keep the nearby slices in the draw range.
  const nx = 181,
    nz = 730
  const vertices = new Float32Array(nx * nz * 3),
    indices = new Uint32Array((nx - 1) * (nz - 1) * 6)
  let cursor = 0
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const t = (i / (nx - 1)) * 2 - 1,
        x = 51 * t + 172 * t ** 5,
        d = j * 0.84 - 22
      const k = j * nx + i
      vertices[3 * k] = x
      vertices[3 * k + 1] = height(x, d)
      vertices[3 * k + 2] = -d
      if (j && i) {
        indices[cursor++] = k - nx - 1
        indices[cursor++] = k - nx
        indices[cursor++] = k
        indices[cursor++] = k - nx - 1
        indices[cursor++] = k
        indices[cursor++] = k - 1
      }
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(vertices, 3))
  geo.setIndex(new T.BufferAttribute(indices, 1))
  geo.computeVertexNormals()
  // Bake soft self-shadow from the low sun along the longitudinal axis.
  const shade = new Float32Array(nx * nz)
  for (let i = 0; i < nx; i++) {
    let peak = -999
    for (let j = nz - 1; j >= 0; j--) {
      const id = j * nx + i,
        y = vertices[id * 3 + 1]
      peak = Math.max(y, peak - 0.123)
      shade[id] = 1 - smooth(peak - y, 0, 2.65)
    }
  }
  geo.setAttribute('sun', new T.BufferAttribute(shade, 1))
  const mat = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
 attribute float sun;varying vec3 N,P;varying float lum;
 uniform float time;
 void main(){
 P=position;N=normal;lum=sun;
 // Curve distant terrain below the sightline, keeping each ridge solid.
 float climb=smoothstep(16.,20.5,time);
 float edge=max(0.,length(cameraPosition.xz-P.xz)-mix(78.,12.,climb));
 P.y-=edge*edge*mix(.006,.027,climb);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);
 }`,
    fragmentShader: `
 varying vec3 N,P;varying float lum;
 uniform float time,night;uniform sampler2D surface;
 float noise(vec2 uv){return fract(52.982*fract(dot(uv,vec2(.06711,.005837))));}
 void main(){
 vec3 V=normalize(cameraPosition-P);
 float z=length(cameraPosition-P);
 vec3 n=normalize(N);
 float angle=dot(n,normalize(vec3(-.22,.145,-1.)));
 float day=smoothstep(-.125,.51,angle)*(.47+.53*lum);
 float glow=pow(max(0.,1.-abs(dot(V,n))),3.);
 vec2 sand=P.xz+vec2(.9*sin(.28*P.z+.077*P.x),.62*sin(.4*P.x+.21*P.z));
 float grain=noise(gl_FragCoord.xy)-.5;
 float detail=texture2D(surface,sand*.074).g-.37;
 float drift=texture2D(surface,mat2(.87,.49,-.49,.87)*sand*.026).g-.37;
 vec3 bronze=mix(vec3(.128,.081,.074),vec3(.84,.545,.327),day*day*.92);
 bronze+=vec3(1.,.68,.41)*(glow*.16*(.21+.79*lum));
 bronze+=vec3(.86,.68,.52)*(detail*.52+drift*.3)*(.26+.48*day); vec3 blue=mix(vec3(.018,.026,.056),vec3(.18,.28,.46),day);
 blue+=glow*vec3(.21,.29,.40);
 vec3 color=mix(bronze,blue,night);
 float u=P.x-7.*sin(-.047*P.z-.86)-3.8*sin(-.078*P.z-.57);
 float shine=exp(-abs(u)*.53)*exp(-z*.024);
 float pulse=exp(-abs(z-mod(time*36.,85.))*.16);
 color+=vec3(1.,.45,.08)*shine*(.18+.56*pulse)*(1.-smoothstep(13.,15.,time));
 vec3 haze=mix(vec3(.79,.53,.38),vec3(.098,.17,.32),night);
 float fog=1.-exp(-z*.012);
 color=mix(color,haze,fog*.86);
 color+=grain*.021;
 gl_FragColor=vec4(color,1.);
 }`,
  })
  const mesh = new T.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.renderOrder = 1
  mesh.onBeforeRender = () => {
    const start = Math.max(0, Math.floor((uniforms.distance.value + 6) / 0.84))
    geo.setDrawRange(start * (nx - 1) * 6, 221 * (nx - 1) * 6)
  }
  return mesh
}

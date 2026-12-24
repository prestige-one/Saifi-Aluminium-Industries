import * as T from 'three'

// Ribbons follow a world-space spline before spiralling into the brand mark.
export function ribbons(uniforms) {
  const geo = new T.PlaneGeometry(1, 1, 1, 400)
  const mat = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    vertexShader: `
 uniform float time,distance,aspect;
 uniform vec2 framing;
 varying vec3 tex;
 vec3 point(float z,float i){
 float s=distance+z;
 float angle=i*2.0944;
 float x=7.*sin(.047*s-.86)+3.8*sin(.078*s-.57);
 float h=1.75*sin(.038*s)+1.17*sin(.069*s-.4);
 float a=smoothstep(220.,330.,s);
 float bank=smoothstep(70.,124.,s)*(1.-smoothstep(150.,210.,s));
 float w=min(1.,framing.x*1.3);
 x+=w*(i*.76+1.03*sin(s*.139+i*.48)+bank*2.*cos(s*.094+i*.5));
 float y=h+1.81+.4*sin(.14*s+i*.81)+i*.14+bank*9.8;
 y+=a*64.;
 x+=w*a*sin(s*.076+angle)*(3.2+1.1*sin(time));
 y+=a*cos(s*.076+angle)*3.2;
 return vec3(x,y,-s);
 }
 vec4 screen(float z,float i,float along){
 vec4 p=projectionMatrix*modelViewMatrix*vec4(point(z,i),1.);
 float wrap=smoothstep(18.4,21.44,time);
 float angle=2.094395*i+time*1.95+along*9.25;
 float rad=(1.6+.2*along)*pow(max(.001,1.-along),2.1)*(1.-smoothstep(21.6,23.65,time));
 vec2 spiral=vec2(cos(angle)/aspect,sin(angle))*rad;
 spiral.y+=.19*smoothstep(21.,23.7,time);
 vec4 end=vec4(spiral*p.w,p.w*.1,p.w);
 return mix(p,end,wrap);
 }
 void main(){
 float i=float(gl_InstanceID)-1.;
 float t=uv.y;
 float z=.35+134.*t*t;
 vec4 p=screen(z,i,t);
 vec4 q=screen(z+.015,i,t+.015/(268.*t+.5));
 vec2 dir=(q.xy/q.w-p.xy/p.w)*vec2(aspect,1.);
 vec2 norm=normalize(vec2(-dir.y,dir.x)+vec2(.000001));
 float width=mix(.015+min(.13,.74/z),.048,smoothstep(18.5,21.,time));
 p.xy+=norm/vec2(aspect,1.)*width*position.x*2.*p.w*framing.y;
 tex=vec3(position.x*2.,t,i);
 gl_Position=p;
 }`,
    fragmentShader: `
 varying vec3 tex;
 uniform float time;
 void main(){
 float x=abs(tex.x),t=tex.y;
 float aa=min(.4,fwidth(tex.x)*.66);
 float core=1.-smoothstep(.036-aa,.036+aa,x);
 float pulse=pow(.5+.5*cos(19.*t-time*7.+tex.z*.5),6.);
 float streak=.68*exp(-x*6.)+.26*exp(-x*2.8);
 float fade=mix(1.-smoothstep(.45,.73,t),smoothstep(0.,.22,t),smoothstep(18.2,21.,time));
 fade*=1.-smoothstep(23.08,23.68,time);
 vec3 c=vec3(1.,.49,.085)*streak*(.84+.66*pulse)+vec3(1.2,1.,.6)*core;
 gl_FragColor=vec4(c*fade,1.);
 }`,
  })
  mat.forceSinglePass = true
  const mesh = new T.InstancedMesh(geo, mat, 3)
  mesh.frustumCulled = false
  mesh.renderOrder = 2
  return mesh
}
export function dust(uniforms) {
  let seed = 59
  function rand() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const vertices = []
  for (let i = 0; i < 1600; i++) vertices.push(rand(), rand(), rand())
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  const mat = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
 uniform float time,distance,aspect,dpr;
 varying float a;
 void main(){
 float z=mod(position.z*105.-distance,105.);
 float s=distance+z;
 float x=7.*sin(.047*s-.86)+3.8*sin(.078*s-.57);
 float y=1.75*sin(.038*s)+1.17*sin(.069*s-.4)+64.*smoothstep(220.,330.,s);
 vec3 p=vec3(x+38.*(position.x-.5),y+22.*position.y,-s);
 vec4 v=projectionMatrix*modelViewMatrix*vec4(p,1.);
 float swirl=time*1.55+position.z*6.283;
 float end=smoothstep(19.,21.,time);
 float rad=position.x*(1.4-smoothstep(21.,23.4,time)*1.39);
 vec2 target=vec2(cos(swirl)/aspect,sin(swirl))*rad+vec2(.0,.19*smoothstep(21.,23.65,time));
 gl_Position=mix(v,vec4(target,0.,1.),end);
 a=(.1+.75*position.y)*smoothstep(0.,10.,z)*(1.-smoothstep(26.,90.,z));
 a*=1.-smoothstep(22.96,23.5,time);
 gl_PointSize=dpr*(.84+position.y*1.91);
 }`,
    fragmentShader: `
 varying float a;
 void main(){
 float b=1.-smoothstep(0.,.49,length(gl_PointCoord-.5));
 gl_FragColor=vec4(vec3(1.,.68,.28)*a*b,.78);
 }`,
  })
  const mesh = new T.Points(geo, mat)
  mesh.renderOrder = 3
  mesh.frustumCulled = false
  return mesh
}
export function mark(uniforms) {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `
 varying vec2 v;
 uniform float aspect,time;
 void main(){
 vec2 p=vec2(v.x*aspect,v.y-.19);
 float radius=length(p);
 float flash=exp(-abs(time-23.48)*4.);
 float light=flash*exp(-radius*5.)+flash*exp(-abs(p.y)*110.)*exp(-abs(p.x)*2.);
 gl_FragColor=vec4(1.,.75,.38,min(.78,light));
 }`,
    }),
  )
  mesh.frustumCulled = false
  mesh.renderOrder = 4
  return mesh
}

import * as T from 'three';

const LOGV = `#include <common>\n#include <logdepthbuf_pars_vertex>`;
const LOGF = `#include <common>\n#include <logdepthbuf_pars_fragment>`;

export const NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;

/** Day/night Earth with city lights, clouds and a limb haze. */
export function earthMaterial(day: T.Texture, night: T.Texture, clouds: T.Texture) {
	return new T.ShaderMaterial({
		uniforms: { day: { value: day }, night: { value: night }, clouds: { value: clouds }, sun: { value: new T.Vector3() }, eye: { value: new T.Vector3() }, lights: { value: 1 }, near: { value: 0 } },
		vertexShader: `${LOGV}\nvarying vec2 vUv;varying vec3 vN;varying vec3 vP;
void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;\n#include <logdepthbuf_vertex>\n}`,
		fragmentShader: `${LOGF}\nuniform sampler2D day,night,clouds;uniform vec3 sun,eye;uniform float lights,near;varying vec2 vUv;varying vec3 vN,vP;${NOISE}
void main(){
#include <logdepthbuf_fragment>
vec3 n=normalize(vN),v=normalize(eye-vP);float c=dot(n,sun);
vec3 d=texture2D(day,vUv).rgb;float sea=smoothstep(.02,.12,d.b-d.r);
float cl=texture2D(clouds,vUv).r;cl*=.55+.9*fbm(n*60.);
float lit=smoothstep(-.08,.35,c)*1.25;
vec3 warm=mix(vec3(1.,.5,.25),vec3(1.),smoothstep(-.02,.3,c));
vec3 col=d*lit*warm*1.15;
vec3 h=normalize(sun+v);col+=sea*pow(max(dot(n,h),0.),220.)*vec3(1.,.8,.55)*.3*smoothstep(0.,.1,c);
col=mix(col,vec3(1.)*lit*warm,clamp(cl,0.,1.)*.8);
float nt=1.-smoothstep(-.12,.08,c);
vec3 ci=texture2D(night,vUv).rgb;col+=ci*ci*vec3(1.,.72,.4)*3.2*nt*lights*(1.-cl*.6);
float fr=pow(1.-max(dot(n,v),0.),3.);
col+=vec3(.25,.5,1.)*fr*smoothstep(-.2,.35,c)*.9;
col+=vec3(.012,.02,.04);
col=mix(col,mix(vec3(.012,.014,.03),vec3(.30,.17,.17),pow(1.-max(dot(n,v),0.),5.)),near);
gl_FragColor=vec4(col,1.);}`
	});
}

export function haloMaterial() {
	return new T.ShaderMaterial({
		uniforms: { sun: { value: new T.Vector3() }, eye: { value: new T.Vector3() }, k: { value: 1 } },
		transparent: true, depthWrite: false, side: T.BackSide, blending: T.AdditiveBlending,
		vertexShader: `${LOGV}\nvarying vec3 vN;varying vec3 vP;
void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;\n#include <logdepthbuf_vertex>\n}`,
		fragmentShader: `${LOGF}\nuniform vec3 sun,eye;uniform float k;varying vec3 vN,vP;
void main(){
#include <logdepthbuf_fragment>
vec3 n=normalize(vN),v=normalize(eye-vP);float a=max(-dot(n,v),0.);
float c=dot(n,sun);float g=pow(smoothstep(0.,.26,a),2.2);
vec3 col=mix(vec3(1.,.42,.18),vec3(.28,.56,1.),smoothstep(-.12,.2,c));
gl_FragColor=vec4(col*g*smoothstep(-.3,.25,c)*1.3*k,1.);}`
	});
}

/** Evening sky seen from inside the atmosphere. */
export function skyMaterial() {
	return new T.ShaderMaterial({
		uniforms: { up: { value: new T.Vector3() }, sun: { value: new T.Vector3() }, k: { value: 1 } },
		transparent: false, blending: T.CustomBlending, depthWrite: false, depthTest: false, side: T.BackSide, // drawn with the opaque pass, before the ground
		vertexShader: `varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
		fragmentShader: `uniform vec3 up,sun;uniform float k;varying vec3 vD;
void main(){vec3 d=normalize(vD);float e=dot(d,up);vec3 h=normalize(d-up*e),s=normalize(sun-up*dot(sun,up));
float az=.5+.5*dot(h,s);float a=max(e,0.);
vec3 zen=vec3(.006,.014,.045),mid=mix(vec3(.02,.03,.085),vec3(.075,.085,.2),az);
vec3 hor=mix(vec3(.06,.05,.12),vec3(1.05,.34,.10),pow(az,5.));
vec3 c=mix(mid,zen,smoothstep(.05,.65,a));c=mix(hor,c,1.-exp(-a*mix(9.,6.5,az)));
c+=vec3(.9,.55,.22)*pow(max(dot(d,normalize(s+up*-.02)),0.),40.)*.5*exp(-a*10.);
float op=k*mix(.97,.78,smoothstep(.05,.6,a));
gl_FragColor=vec4(c,op);}`
	});
}

/** Points with a physical size and a minimum on-screen size. */
export function pointMaterial(additive = true) {
	return new T.ShaderMaterial({
		uniforms: { px: { value: 1 }, minPx: { value: 1.6 }, gain: { value: 1 } },
		transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending,
		vertexShader: `${LOGV}\nattribute float size;attribute vec4 tint;uniform float px,minPx;varying vec4 vC;
void main(){vec4 m=modelViewMatrix*vec4(position,1.);float s=length(modelMatrix[0].xyz)*size*px/max(-m.z,1e-9);vC=tint;gl_PointSize=min(max(s,minPx),900.);if(tint.a<=0.)gl_PointSize=0.;gl_Position=projectionMatrix*m;\n#include <logdepthbuf_vertex>\n}`,
		fragmentShader: `${LOGF}\nuniform float gain;varying vec4 vC;
void main(){
#include <logdepthbuf_fragment>
float r=length(gl_PointCoord-.5)*2.;float a=exp(-r*r*3.2)*(1.-smoothstep(.8,1.,r));if(a*vC.a<.002)discard;gl_FragColor=vec4(vC.rgb*gain,a*vC.a);}`
	});
}

/**
 * 100,000 collectors on 44 orbits. orb = departure (turns), inclination, node, radius. A collector leaves
 * the factories beside Earth, falls half a turn along a transfer ellipse to 0.7 AU while its plane tilts,
 * then keeps circling; those behind it fill in the ring. Works in AU, time in turns.
 */
export const SWARM_GLSL = `
vec3 track(vec4 o,float tau,vec3 src){
float u=clamp(tau*2.,0.,1.),nu=3.14159265*u;float e=(1.-o.w)/(1.+o.w),r=o.w*(1.+e)/(1.-e*cos(nu));
if(u>=1.)r=o.w;float s=u*u*(3.-2.*u);
float a=(u<1.?nu:3.14159265+6.2831853*(tau-.5)*.98)-o.z*s;float inc=o.y*s,nd=o.z*s;
vec3 p=vec3(cos(a)*r,0.,-sin(a)*r);p=vec3(p.x,p.z*-sin(inc),p.z*cos(inc));float c=cos(nd),q=sin(nd);
return vec3(c*p.x+q*p.z,p.y,-q*p.x+c*p.z)+(src-vec3(1.,0.,0.))*(1.-s);}`;
export function swarmMaterial() {
	return new T.ShaderMaterial({
		uniforms: { src: { value: new T.Vector3() }, cam: { value: new T.Vector3() }, scale: { value: 1 }, frac: { value: 0 }, time: { value: 0 }, dot: { value: 2 }, gain: { value: 1 } },
		transparent: true, depthWrite: false, blending: T.AdditiveBlending,
		vertexShader: `${LOGV}\nattribute vec4 orb;attribute float birth;uniform vec3 cam,src;uniform float scale,time,dot;varying vec3 vC;varying float vA;${SWARM_GLSL}
void main(){float tau=time-orb.x;vec3 p=track(orb,max(tau,0.),src);
vec4 m=viewMatrix*vec4((p-cam)*scale,1.);gl_Position=projectionMatrix*m;
float glint=pow(.5+.5*sin(time*9.+birth*40.),18.);float fresh=1.-smoothstep(.35,1.1,tau);
vC=mix(vec3(1.,.6,.24),vec3(1.,.86,.62),birth*birth)+glint*.8;vC=mix(vC,vec3(1.15,1.,.86),fresh*.7);
vA=tau>0.?(.32+.5*birth+glint+.5*fresh):0.;
gl_PointSize=vA>0.?dot*(.75+.6*birth+glint*.8+.35*fresh):0.;\n#include <logdepthbuf_vertex>\n}`,
		fragmentShader: `${LOGF}\nuniform float gain;varying vec3 vC;varying float vA;
void main(){
#include <logdepthbuf_fragment>
float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.1,r);gl_FragColor=vec4(vC*gain,a*vA);}`
	});
}
/** Same path on the CPU, once in orbit, for the beams (AU). */
export function orbitJS(o: number[], time: number): [number, number, number] {
	const a = Math.PI + 2 * Math.PI * (Math.max(0.5, time - o[0]) - 0.5) * 0.98 - o[2];
	const x = Math.cos(a) * o[3], z = -Math.sin(a) * o[3];
	const y1 = z * -Math.sin(o[1]), z1 = z * Math.cos(o[1]);
	const c = Math.cos(o[2]), s = Math.sin(o[2]);
	return [c * x + s * z1, y1, -s * x + c * z1];
}

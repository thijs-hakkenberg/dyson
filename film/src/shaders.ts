import * as T from 'three';
import { NOISE } from '$explore/scene/models/kit';

const LOGV = `#include <common>\n#include <logdepthbuf_pars_vertex>`;
const LOGF = `#include <common>\n#include <logdepthbuf_pars_fragment>`;

export { NOISE };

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

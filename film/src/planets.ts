/** Earth, its air and the Moon as seen from space. Lengths inside the shaders are in radii of the body. */
import * as T from 'three';
import { NOISE } from '$explore/scene/models/kit';

const LOGV = `#include <common>\n#include <logdepthbuf_pars_vertex>`;
const LOGF = `#include <common>\n#include <logdepthbuf_pars_fragment>`;
const VERT = `${LOGV}\nvarying vec2 vUv;varying vec3 vN,vO,vP;
void main(){vUv=uv;vO=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;\n#include <logdepthbuf_vertex>\n}`;

/**
 * Sunlight scattered once by air (Rayleigh), haze (Mie) and dimmed by ozone. Sea-level values per metre 5.8, 13.5, 33.1e-6
 * (red, green, blue), scale height 8 km; haze 4e-6, 1.2 km; ozone 0.65, 1.88, 0.085e-6 around 25 km. E = sunlight, so that a
 * white surface under the overhead Sun shines 1.25.
 */
const AIR = `
const float TOP=1.0126;const vec3 BR=vec3(36.9,86.,211.),BO=vec3(4.1,12.,.54);const float BM=20.,E=3.93;
vec2 hit(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,q=b*b-c;if(q<0.)return vec2(1e9,-1e9);q=sqrt(q);return vec2(-b-q,-b+q);}
vec3 dens(float h){return vec3(exp(-h*796.),exp(-h*5309.),max(0.,1.-abs(h-.00392)*425.));}
vec3 ext(vec3 t){return exp(-(BR*t.x+BM*1.11*t.y+BO*t.z));}
vec3 toSun(vec3 p,vec3 s){float b=dot(p,s);if(b<0.&&dot(p,p)-b*b<.9985)return vec3(1e3);float L=hit(p,s,TOP).y;vec3 t=vec3(0.);float x0=0.;
for(int i=0;i<8;i++){float x1=L*pow(float(i+1)/8.,1.6);t+=dens(max(length(p+s*(x0+x1)*.5)-1.,0.))*(x1-x0);x0=x1;}return t;}
/** light added between a and b on the ray; T = what is left of the light from behind */
vec3 air(vec3 o,vec3 d,vec3 s,float a,float b,out vec3 T){vec3 t=vec3(0.),R=vec3(0.),M=vec3(0.);float mu=dot(d,s),st=(b-a)/20.;
for(int i=0;i<20;i++){vec3 p=o+d*(a+st*(float(i)+.5));vec3 q=dens(max(length(p)-1.,0.))*st;t+=q;vec3 e=ext(t-q*.5+toSun(p,s));R+=q.x*e;M+=q.y*e;}
T=ext(t);float g=.76,pr=.0596831*(1.+mu*mu),pm=.0795775*(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5);return E*(R*BR*pr*1.25+M*BM*pm);}`;

/** Layered noise on a unit sphere; layers finer than a pixel fade to their mean, so nothing shimmers when the camera moves. */
const FB = `
float fb(vec3 o,float f,float px){float a=.5,s=0.;for(int i=0;i<6;i++){float k=1.-smoothstep(.25,.7,px*f);s+=a*(k>0.?mix(.5,vn(o*f+float(i)*7.1),k):.5);f*=2.03;a*=.5;}return s;}`;

/** Earth: relief, dark sea with a rough glint, clouds that throw shadows, city lights, and the air in front of it. */
export function earthMaterial(t: Record<'day' | 'night' | 'clouds' | 'normal' | 'sea', T.Texture>) {
	return new T.ShaderMaterial({
		uniforms: {
			day: { value: t.day }, night: { value: t.night }, clouds: { value: t.clouds }, nrm: { value: t.normal }, seaT: { value: t.sea },
			sun: { value: new T.Vector3() }, org: { value: new T.Vector3() }, lights: { value: 1 }, near: { value: 0 }, rot: { value: new T.Matrix3() }, unit: { value: 1 }
		},
		vertexShader: VERT,
		fragmentShader: `${LOGF}\nuniform sampler2D day,night,clouds,nrm,seaT;uniform vec3 sun,org;uniform mat3 rot;uniform float lights,near,unit;varying vec2 vUv;varying vec3 vN,vO,vP;${NOISE}${FB}${AIR}
float cloud(vec2 u,vec3 o,float px){float c=texture2D(clouds,u).r;
float f=fb(o+(fb(o,90.,px)-.48)*.008,260.,px)-.48,g=fb(o,2400.,px)-.48;
return clamp((c+(f*.55+g*.4)*smoothstep(.02,.35,c)*(1.2-c)-.05)*1.12,0.,1.);}
void main(){
#include <logdepthbuf_fragment>
vec3 g=normalize(vN),o=normalize(vO),v=-normalize(vP);float px=length(fwidth(vO));
vec3 east=normalize(rot*vec3(o.z,0.,-o.x)+1e-6),north=cross(g,east);
// relief on land
float sea=smoothstep(.35,.75,texture2D(seaT,vUv).r);vec3 m=texture2D(nrm,vUv).xyz*2.-1.;vec3 n=normalize(g+(east*m.x+north*m.y)*1.6*(1.-sea));
float c=dot(g,sun);
// colour: the map's sea is a flat bright blue; real sea returns 2-6% of the light
vec3 land=texture2D(day,vUv).rgb;float l=dot(land,vec3(.3,.59,.11));land=mix(vec3(l),land,.82)*(.82+.36*fb(o,700.,px))*.92;
float shelf=smoothstep(.05,.3,land.g-land.r*.6);vec3 water=mix(vec3(.005,.014,.036),vec3(.012,.055,.07),shelf);
vec3 alb=mix(land,water,sea);
// clouds, and their shadow: look up the cloud that stands between this point and the Sun
float cl=cloud(vUv,o,px);vec3 so=sun*rot;vec3 dp=normalize(o+(so-o*dot(so,o))*.0021/max(c,.18));
vec2 su=vec2(atan(dp.z,-dp.x)/6.2831853,.5+asin(clamp(dp.y,-1.,1.))/3.14159265);su.x=vUv.x+fract(su.x-vUv.x+.5)-.5;
float sh=textureLod(clouds,su,1.).r;
vec3 Ts=ext(toSun(g*1.0002,sun));vec3 E1=E*Ts/3.14159265;
float day1=max(dot(n,sun),0.)*smoothstep(-.02,.06,c);vec3 skyl=vec3(.06,.10,.17)*smoothstep(-.2,.35,c);
vec3 col=alb*(E1*day1*(1.-.62*sh)+skyl);
// Sun on waves: a wide patch, not a mirror image (slope variance after Cox and Munk, wind 7 m/s)
vec3 h=normalize(sun+v);float nh=max(dot(g,h),1e-3),tn=(1.-nh*nh)/(nh*nh),sl=.022*(.6+.8*fb(o,30.,px));
float F=.02+.98*pow(1.-max(dot(v,h),0.),5.);col+=sea*E*Ts*F*exp(-tn/sl)/(3.14159265*sl*pow(nh,4.)*4.*max(dot(g,v),.12))*.2*smoothstep(0.,.08,c)*(1.-sh*.8)*(.55+.9*fb(o,22.,px));
// cloud tops, shaded by their own slope towards the Sun
float dc=cl-texture2D(clouds,su).r;// their light and ours pass only the thin air above 9 km
vec3 ct=vec3(.92)*E/3.14159265*ext(toSun(g*1.0014,sun))*(max(c,0.)*(1.+clamp(dc,-.5,.5)*.75)+.02)*smoothstep(-.05,.05,c)+skyl*.8;
float cc=smoothstep(0.,.95,cl)*.96;
// cities: the map gives districts, noise breaks them into streets
float nt=1.-smoothstep(-.14,.04,c);vec3 ci=texture2D(night,vUv).rgb;float lum=max(ci.r-.035,0.);
float L=min(log2(.3/px),15.5),f0=exp2(floor(L)-1.);
float fine=pow(mix(vn(o*f0),vn(o*f0*2.+5.),fract(L))*.65+mix(vn(o*f0*2.+5.),vn(o*f0*4.+9.),fract(L))*.55,4.)*4.2;fine=fine/(1.+fine*.28)*1.15;
col+=lum*lum*vec3(1.,.66,.34)*2.6*fine*nt*lights*(1.-cl*.75);
ct+=vec3(.0036,.0056,.0100)*(1.-smoothstep(-.1,.1,c));
// the air in between
vec3 d=-v;vec2 a=hit(org,d,TOP);float far=length(vP)*unit;vec3 Tv;vec3 in1=air(org,d,sun,max(a.x,0.),far,Tv);col=mix(col*Tv*1.25+in1*1.15,ct*pow(Tv,vec3(.35))+in1*.4,cc);
col=mix(col,mix(vec3(.012,.014,.03),vec3(.30,.17,.17),pow(1.-max(dot(g,v),0.),5.)),near);
gl_FragColor=vec4(col,1.);}`
	});
}

/** The air beyond the edge of the globe: a shell seen from the inside, so only rays that miss the ground reach it. */
export function airMaterial() {
	return new T.ShaderMaterial({
		uniforms: { sun: { value: new T.Vector3() }, org: { value: new T.Vector3() }, k: { value: 1 } },
		transparent: true, depthWrite: false, side: T.BackSide, blending: T.AdditiveBlending,
		vertexShader: VERT,
		fragmentShader: `${LOGF}\nuniform vec3 sun,org;uniform float k;varying vec3 vP;${AIR}
void main(){
#include <logdepthbuf_fragment>
vec3 d=normalize(vP),T;vec2 a=hit(org,d,TOP);if(a.y<0.)discard;vec3 c=air(org,d,sun,max(a.x,0.),a.y,T);// airglow: the faint shell of light at night
float q=(length(org-d*dot(org,d))-1.-.0098)/.0021;c+=vec3(.007,.012,.010)*exp(-q*q);gl_FragColor=vec4(c*k*1.35,1.);}`
	});
}

/** Lunar powder for the ground patches: small worn craters of every size down to a hand's width, and fine grain. For skin('none', S, soil(size)). */
export const soil = (size: number) => (s: { fragmentShader: string }) => {
	s.fragmentShader = s.fragmentShader
		.replace('#include <color_fragment>', `#include <color_fragment>
{float w=length(fwidth(vO));diffuseColor.rgb*=.86+.30*fbm(vO*${(0.35 / size).toFixed(5)})+.12*(vn(vO*${(9 / size).toFixed(4)})-.5)*(1.-smoothstep(.2,.8,w*${(9 / size).toFixed(4)}));}`)
		.replace('#include <lights_physical_fragment>', `{float w=length(fwidth(vO)),hh=0.;float f=${(0.28 / size).toFixed(5)};
for(int k=0;k<6;k++){float vis=1.-smoothstep(.12,.45,w*f);if(vis<=0.)break;vec2 p=vO.xz*f+float(k)*5.3,c0=floor(p);
for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 c=c0+vec2(x,y);float a=h31(vec3(c,1.7+float(k)));if(a>.5)continue;
float R=.10+.34*pow(h31(vec3(c,8.3)),2.),d=length(p-c-vec2(h31(vec3(c,3.1)),h31(vec3(c,5.9)))*.7-.15)/R;
float age=.18+.5*h31(vec3(c,6.6));hh+=vis*age*R/f*(d<1.?.34*(d*d-1.)+.07:.07*exp(-(d-1.)*3.6));}
f*=2.45;}
float g=${(7 / size).toFixed(4)};for(int k=0;k<4;k++){hh+=(vn(vO*g)-.5)*.10/g*(1.-smoothstep(.2,.7,w*g));g*=2.6;}
normal=bump(normal,hh);}\n#include <lights_physical_fragment>`);
};

/**
 * The Moon: NASA colour and height maps, and below their 2 km detail craters of every size, as many small ones for each
 * large one as the real Moon has. Shaded like powder, which stays bright to the edge.
 */
export function moonMaterial(color: T.Texture, normal: T.Texture) {
	return new T.ShaderMaterial({
		uniforms: { map: { value: color }, nrm: { value: normal }, sun: { value: new T.Vector3() }, rot: { value: new T.Matrix3() }, gain: { value: 1 } },
		vertexShader: VERT,
		fragmentShader: `${LOGF}\nuniform sampler2D map,nrm;uniform vec3 sun;uniform mat3 rot;uniform float gain;varying vec2 vUv;varying vec3 vN,vO,vP;${NOISE}${FB}
vec3 h33(vec3 p){return vec3(h31(p),h31(p+17.3),h31(p+41.9));}
/** slope of a layer of bowls with raised rims, one in some of the cells of a grid; w = brighter fresh rims */
vec4 bowls(vec3 p){vec3 i=floor(p),g=vec3(0.);float w=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 c=i+vec3(x,y,z),r=h33(c);if(r.x>.42)continue;
vec3 q=p-(c+.2+.6*h33(c+7.7));float R=.12+.30*r.y*r.y,d=length(q)/R;if(d>2.)continue;float age=.25+.75*r.z;
float s=d<1.?1.55*d*(1.-smoothstep(.86,1.,d)):-1.1*exp(-(d-1.)*4.2)*smoothstep(1.,1.08,d)*(1.-smoothstep(1.6,2.,d));g+=q/(d*R+1e-5)*s*age;w+=(age-.7)*smoothstep(1.9,.9,d)*step(.7,age);}
return vec4(g,w);}
void main(){
#include <logdepthbuf_fragment>
vec3 g=normalize(vN),o=normalize(vO),v=-normalize(vP);float px=length(fwidth(vO));
vec3 east=normalize(rot*vec3(o.z,0.,-o.x)+1e-6),north=cross(g,east);
vec3 m=texture2D(nrm,vUv).xyz*2.-1.;vec3 n=normalize(m.z*g+m.x*east+m.y*north);
vec3 a=texture2D(map,vUv).rgb;vec3 s=vec3(0.);float br=0.;
float f=150.;for(int k=0;k<6;k++){float vis=1.-smoothstep(.10,.32,px*f);if(vis>0.){vec4 b=bowls(o*f+float(k)*3.7);s+=b.xyz*vis;br+=b.w*vis;}f*=2.7;}
s-=o*dot(s,o);n=normalize(n+rot*s*.36);
float mott=fb(o,380.,px)-.48;a*=1.+.35*mott+.10*br;
float i0=max(dot(n,sun),0.)*smoothstep(-.01,.03,dot(g,sun)+.02),e=max(dot(n,v),.02);
float ls=i0/(i0+e);float ph=dot(sun,v);float refl=mix(i0,ls*1.5,.55)*(.82+.30*pow(max(ph,0.),6.));
gl_FragColor=vec4(a*refl*gain+a*.004,1.);}`
	});
}

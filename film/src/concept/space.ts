/** Shared stage for the concept films: Sun, stars, light, swarm and helpers. Heliocentric metres, +y = north. */
import * as T from 'three';
import { createProceduralSun } from 'photosphere';
import { add, len, mix, mul, norm, smooth, sub, type V3, type View } from '../camera';
import { rng } from '../build';
import { NOISE, pointMaterial, swarmMaterial } from '../shaders';

export const AU = 1.495978707e11, R_SUN = 6.957e8;
export const v3 = (a: V3) => new T.Vector3(...a);
export const UP: V3 = [0, 1, 0];
/** Rotation taking local +y to `up` and local +x as close to `x` as it can */
export const frame = (x: V3, up: V3) => {
	const y = v3(up).normalize(), xx = v3(x).addScaledVector(y, -v3(x).dot(y)).normalize();
	return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(xx, y, xx.clone().cross(y)));
};
const LOGV = '#include <common>\n#include <logdepthbuf_pars_vertex>', LOGF = '#include <common>\n#include <logdepthbuf_pars_fragment>';

export class Particles {
	pts: T.Points; n = 0; private pos: Float32Array; private tint: Float32Array; private size: Float32Array;
	constructor(max: number, additive = true, minPx = 1.6) {
		const g = new T.BufferGeometry(); this.pos = new Float32Array(max * 3); this.tint = new Float32Array(max * 4); this.size = new Float32Array(max);
		g.setAttribute('position', new T.BufferAttribute(this.pos, 3)); g.setAttribute('tint', new T.BufferAttribute(this.tint, 4)); g.setAttribute('size', new T.BufferAttribute(this.size, 1));
		const m = pointMaterial(additive); m.uniforms.minPx.value = minPx; this.pts = new T.Points(g, m); this.pts.frustumCulled = false; this.pts.renderOrder = 5;
	}
	begin() { this.n = 0; }
	put(x: number, y: number, z: number, s: number, r: number, g: number, b: number, a: number) { const i = this.n; if ((i + 1) * 3 > this.pos.length) return; this.n++; this.pos.set([x, y, z], i * 3); this.tint.set([r, g, b, a], i * 4); this.size[i] = s; }
	end(px: number) { const g = this.pts.geometry; g.setDrawRange(0, this.n); for (const k of ['position', 'tint', 'size']) g.attributes[k].needsUpdate = true; (this.pts.material as T.ShaderMaterial).uniforms.px.value = px; }
}

/**
 * A see-through sphere of separate sheets. `cover` fills it in cell by cell; `polar` limits it to a cap
 * around +y (cosine of the half angle), `gap` leaves a band open around the plane of the planets.
 */
export function shellMesh(color: T.ColorRepresentation, cells: number, gap = 0, polar = -1) {
	const m = new T.ShaderMaterial({
		uniforms: { col: { value: new T.Color(color) }, cover: { value: 0 }, k: { value: 1 }, cells: { value: cells }, gap: { value: gap }, polar: { value: polar } },
		transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
		vertexShader: `${LOGV}\nvarying vec3 vL,vN,vP;void main(){vL=position;vN=normalize(mat3(modelMatrix)*position);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;\n#include <logdepthbuf_vertex>\n}`,
		fragmentShader: `${LOGF}\nuniform vec3 col;uniform float cover,k,cells,gap,polar;varying vec3 vL,vN,vP;${NOISE}
vec3 vor(vec3 p){vec3 c=floor(p);float a=9.,b=9.,id=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)for(int l=-1;l<2;l++){vec3 q=c+vec3(i,j,l);vec3 o=vec3(h31(q),h31(q+17.3),h31(q+41.7));float d=length(q+o-p);if(d<a){b=a;a=d;id=o.x;}else if(d<b)b=d;}return vec3(a,b-a,id);}
void main(){
#include <logdepthbuf_fragment>
vec3 n=normalize(vL);float g=gap>0.?smoothstep(gap,gap*1.25,abs(n.y)):1.;if(polar>-1.)g*=smoothstep(polar,polar+.012,n.y);if(g<=0.)discard;
vec3 w=vor(n*cells);float on=smoothstep(w.z*.94,w.z*.94+.06,cover);if(cover<=0.)discard;
float edge=smoothstep(.02,.09,w.y);float c=abs(dot(normalize(vN),normalize(vP)));float rim=min(1./(c+.14),6.);
float tex=.72+.5*fract(w.z*37.);gl_FragColor=vec4(col*k*g*on*mix(.35,1.,edge)*tex*(.05+.085*rim),1.);}`
	});
	const o = new T.Mesh(new T.SphereGeometry(1, 192, 128), m); o.frustumCulled = false; o.renderOrder = 2;
	return { o, u: m.uniforms };
}

/** A glowing tube along local y from 0 to 1, with bands of gas running along it. */
export function jetMesh(color: T.ColorRepresentation, r0: number, r1: number, speed: number, reps: number) {
	const m = new T.ShaderMaterial({
		uniforms: { col: { value: new T.Color(color) }, time: { value: 0 }, k: { value: 0 }, sp: { value: speed }, reps: { value: reps } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
		vertexShader: `${LOGV}\nvarying vec3 vN,vP;varying vec2 vU;void main(){vU=vec2(atan(position.z,position.x),position.y+.5);vN=normalize(mat3(modelMatrix)*vec3(normal.x,0.,normal.z));vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;\n#include <logdepthbuf_vertex>\n}`,
		fragmentShader: `${LOGF}\nuniform vec3 col;uniform float time,k,sp,reps;varying vec3 vN,vP;varying vec2 vU;${NOISE}
void main(){
#include <logdepthbuf_fragment>
float a=abs(dot(normalize(vN),normalize(vP)));float y=vU.y;float f=fbm(vec3(cos(vU.x)*1.4,sin(vU.x)*1.4,y*reps-time*sp));
gl_FragColor=vec4(mix(col,vec3(1.),pow(a,6.)*.35)*k*pow(a,1.6)*(.35+1.3*f)*smoothstep(1.,.45,y)*smoothstep(0.,.01,y),1.);}`
	});
	const o = new T.Mesh(new T.CylinderGeometry(r1, r0, 1, 64, 60, true), m); o.frustumCulled = false; o.renderOrder = 3;
	return { o, u: m.uniforms };
}

export async function createSpace(renderer: T.WebGLRenderer, scene: T.Scene) {
	const milky = await new T.TextureLoader().loadAsync('/textures/milkyway_eso0932a.webp'); milky.colorSpace = T.SRGBColorSpace; milky.anisotropy = 8;
	type At = V3 | ((t: number) => V3);
	const items: { o: T.Object3D; at: At; k: number; from: number; to: number }[] = [];
	/** Register an object: world position, metres per local unit, visible film window. */
	const place = <O extends T.Object3D>(o: O, at: At, from = -1, to = 999, k = 1): O => { items.push({ o, at, k, from, to }); scene.add(o); return o; };

	const env = new T.Scene(); env.background = new T.Color('#070b14');
	const blob = (c: string, k: number, r: number, p: V3) => { const m = new T.Mesh(new T.SphereGeometry(r, 24, 16), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) })); m.position.set(...p); env.add(m); };
	blob('#fff1dc', 2.6, 2.6, [-9, 3, 2]); blob('#5f86c8', 0.8, 5, [10, -3, -4]); blob('#8ea2c4', 0.5, 4, [0, 11, 6]);
	scene.environment = new T.PMREMGenerator(renderer).fromScene(env, 0.05).texture; scene.environmentIntensity = 0.55;
	const sunL = new T.DirectionalLight('#fff3e2', 3.6); sunL.castShadow = true; sunL.shadow.mapSize.set(4096, 4096); sunL.shadow.bias = -0.0006; sunL.shadow.normalBias = 0.002;
	Object.assign(sunL.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.1, far: 12 });
	const hemi = new T.HemisphereLight('#7f97c8', '#2a2622', 0.09); scene.add(sunL, sunL.target, hemi);

	const mw = new T.Mesh(new T.SphereGeometry(1, 64, 32), new T.ShaderMaterial({
		uniforms: { map: { value: milky }, k: { value: 1 } }, side: T.BackSide, depthTest: false, depthWrite: false,
		vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*viewMatrix*vec4(mat3(modelMatrix)*position,1.);}',
		fragmentShader: 'uniform sampler2D map;uniform float k;varying vec2 vUv;void main(){vec3 c=texture2D(map,vUv).rgb;c=min(max(c-.018,0.)*smoothstep(.2,.42,min(vUv.y,1.-vUv.y)),vec3(.6));gl_FragColor=vec4(pow(c,vec3(1.25))*k,1.);}'
	})); mw.rotation.set(1.05, 0.5, 0.35); mw.renderOrder = -20; mw.frustumCulled = false; scene.add(mw);
	const stars = new T.Points(new T.BufferGeometry(), new T.ShaderMaterial({
		uniforms: { k: { value: 1 }, px: { value: 1 } }, depthTest: false, depthWrite: false, blending: T.AdditiveBlending,
		vertexShader: 'attribute float mag;varying float vM;uniform float px;void main(){vM=mag;gl_PointSize=(1.3+mag*2.2)*px;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
		fragmentShader: 'varying float vM;uniform float k;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.86,.92,1.)*k*(.25+vM*1.4),smoothstep(1.,.1,r));}'
	}));
	{ const r = rng(5), p: number[] = [], m: number[] = []; for (let i = 0; i < 5200; i++) { const v = new T.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); p.push(v.x, v.y, v.z); m.push(Math.pow(r(), 9)); } stars.geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3)); stars.geometry.setAttribute('mag', new T.Float32BufferAttribute(m, 1)); }
	stars.renderOrder = -19; stars.frustumCulled = false; scene.add(stars);

	const sun = createProceduralSun({ radius: 1, style: 'white' }); scene.add(sun.object);
	const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d')!, r = g.createRadialGradient(256, 256, 0, 256, 256, 256); for (const [s, a] of [[0, 1], [0.03, 0.85], [0.08, 0.36], [0.2, 0.12], [0.45, 0.035], [1, 0]]) r.addColorStop(s, `rgba(255,${Math.round(238 - s * 60)},${Math.round(214 - s * 110)},${a})`); g.fillStyle = r; g.fillRect(0, 0, 512, 512); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
	/** Star-like glow; size is set as a fraction of its distance, so it reads at any zoom */
	const glow = (color = '#ffffff') => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, color, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); s.renderOrder = 1; scene.add(s); return s; };
	const glare = glow();
	// light around the Sun's edge, seen from nearby
	const limb = glow(); { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d')!, r = g.createRadialGradient(256, 256, 0, 256, 256, 256); for (const [s, a] of [[0, 1], [0.3, 1], [0.325, 0.8], [0.37, 0.42], [0.45, 0.2], [0.6, 0.075], [0.8, 0.02], [1, 0]]) r.addColorStop(s, `rgba(255,${Math.round(214 - s * 40)},${Math.round(160 - s * 60)},${a})`); g.fillStyle = r; g.fillRect(0, 0, 512, 512); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; (limb.material as T.SpriteMaterial).map = t; }
	const circle = (r: number, color = '#7fa8e8', from = -1, to = 999) => { const p: number[] = []; for (let i = 0; i <= 512; i++) p.push(Math.cos((i / 256) * Math.PI), 0, Math.sin((i / 256) * Math.PI)); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const l = new T.Line(g, new T.LineBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false })); l.frustumCulled = false; return place(l, [0, 0, 0], from, to, r); };

	/** The finished Phase 2 swarm: 100,000 collectors at 0.7 AU */
	const swarm = (() => {
		const N = 100000, RINGS = 44, PER = Math.ceil(N / RINGS), orb = new Float32Array(N * 4), birth = new Float32Array(N), r = rng(42);
		for (let i = 0; i < N; i++) { const k = Math.floor(i / PER), j = i % PER; orb.set([-50 + j / PER + r() * 0.0004, ((k + 0.5) / RINGS) * 1.12 * (k % 2 ? 1 : -1) + (r() + r() - 1) * 0.018, k * 2.39996, 0.7 + (r() + r() - 1) * 0.009], i * 4); birth[i] = r(); }
		const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('orb', new T.BufferAttribute(orb, 4)); g.setAttribute('birth', new T.BufferAttribute(birth, 1));
		const p = new T.Points(g, swarmMaterial()); p.frustumCulled = false; p.renderOrder = 2; scene.add(p); return p;
	})();

	/** Call first in every frame. `light`: direction towards the light at the focus (default: the Sun). */
	function begin(t: number, view: View, camera: T.PerspectiveCamera, W: number, H: number, o: { light?: V3; glare?: number; swarm?: number; milky?: number; sunK?: number } = {}) {
		const D = view.d, eye = add(view.focus, mul(view.dir, D)), px = H / (2 * Math.tan((camera.fov * Math.PI) / 360)); void W;
		const rel = (p: V3) => { const q = sub(p, eye); return new T.Vector3(q[0] / D, q[1] / D, q[2] / D); };
		for (const it of items) { it.o.visible = t >= it.from && t <= it.to; if (!it.o.visible) continue; it.o.position.copy(rel(typeof it.at === 'function' ? it.at(t) : it.at)); it.o.scale.setScalar(it.k / D); }
		const f = rel(view.focus), sd = v3(o.light ?? (len(view.focus) < 1e9 ? view.dir : norm(mul(view.focus, -1))));
		sunL.position.copy(f).addScaledVector(sd, 5); sunL.target.position.copy(f); sunL.intensity = 3.6;
		(mw.material as T.ShaderMaterial).uniforms.k.value = (o.milky ?? 1) * 0.9 * mix(0.22, 1, smooth(6, 9, Math.log10(D))); (stars.material as T.ShaderMaterial).uniforms.px.value = H / 1080;
		const sp = rel([0, 0, 0]), sk = o.sunK ?? 1; sun.object.position.copy(sp); sun.object.scale.setScalar(R_SUN / D); sun.object.visible = sk > 0.02; sun.update({ year: 2142 + t * 0.02, elapsed: t, camera, far: 1 }); sun.object.children[1].visible = sp.length() * D > 4e10; // its corona assumes an unscaled Sun; `limb` stands in nearby
		glare.position.copy(sp); glare.scale.setScalar(sp.length() * 0.62 * (o.glare ?? 1)); (glare.material as T.SpriteMaterial).opacity = sk; glare.visible = sk > 0.01 && (o.glare ?? 1) > 0.001;
		limb.position.copy(sp); limb.scale.setScalar((6.4 * R_SUN) / D); (limb.material as T.SpriteMaterial).opacity = 0.9 * sk * smooth(6e10, 1e10, D); limb.visible = sp.length() * D > 1.02 * R_SUN && D < 6e10 && sp.length() * D < 2e10;
		const u = (swarm.material as T.ShaderMaterial).uniforms, g = o.swarm ?? 1; u.src.value.set(1, 0, 0); u.cam.value.set(eye[0] / AU, eye[1] / AU, eye[2] / AU); u.scale.value = AU / D; u.time.value = t * 0.006; u.dot.value = (H / 1080) * 1.9; u.gain.value = 0.34 * g; swarm.visible = g > 0.01 && D > 2e9;
		return { rel, eye, D, px };
	}
	return { scene, place, glow, circle, begin, sunL, sun };
}
export type Space = Awaited<ReturnType<typeof createSpace>>;

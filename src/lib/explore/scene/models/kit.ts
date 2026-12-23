/**
 * Parts kit for the machines in the explorer and the film (film/): surfaces drawn in metres by shader,
 * and a builder that merges parts by material.
 */
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type V3 = [number, number, number];
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number) => {
	const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};
/** Value noise for shaders */
export const NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;

type Kind = 'panel' | 'foil' | 'pv' | 'rad' | 'haz' | 'rock' | 'brushed' | 'none';
const COLOR: Record<Kind, string> = {
	none: '',
	panel: `vec2 q=face(vO,vOn)/S;vec2 w=fwidth(q);float mw=max(w.x,w.y),aa=1.-smoothstep(.12,.5,mw);float ed=seam(q);float ln=1.-smoothstep(.008,.012+mw*1.1,ed);
vec2 rv=abs(fract(q*9.)-.5);float rr=(1.-smoothstep(.09,.18,length(rv)))*step(ed,.05)*step(.012,ed)*(1.-smoothstep(.015,.05,mw));
diffuseColor.rgb*=(1.-.42*ln*aa)*(1.-.2*rr);diffuseColor.rgb*=.8+.4*fbm(vO*.8/S);diffuseColor.rgb*=1.-.12*step(.72,h31(vec3(floor(q*2.),5.)))*aa;kR=.8+.5*fbm(vO*2.3/S);`,
	foil: `kR=.8+.5*vn(vO*5.);`,
	brushed: `float br=vn(vec3(vO.x*3.,vO.y*3.,vO.z*3.)*4.);diffuseColor.rgb*=.82+.3*br;kR=.75+.6*br;`,
	pv: `vec2 q=face(vO,vOn)/S;vec2 w=fwidth(q);float mw=max(w.x,w.y),aa=1.-smoothstep(.2,.8,mw);vec2 id=floor(q),f=fract(q),ed=min(f,1.-f);float hs=h31(vec3(id,3.));
float ln=1.-smoothstep(.012,.02+mw,min(ed.x,ed.y));vec2 g=abs(fract(f*vec2(10.,5.))-.5);float fine=(1.-smoothstep(.0,.06,.5-max(g.x,g.y)))*(1.-smoothstep(.02,.08,mw));
diffuseColor.rgb*=mix(1.,.65+.7*hs,aa);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.62,.36),ln*aa*.8+fine*.35);kR=.7+.6*hs;`,
	rad: `vec2 q=face(vO,vOn)/S;vec2 w=fwidth(q);float mw=max(w.x,w.y),aa=1.-smoothstep(.15,.5,mw);vec2 f=fract(q),ed=min(f,1.-f);diffuseColor.rgb*=1.-.45*(1.-smoothstep(.02,.03+mw,ed.x))*aa;diffuseColor.rgb*=1.-.35*(1.-smoothstep(.01,.02+mw,min(fract(q.y*.2),1.-fract(q.y*.2))*5.))*aa;`,
	haz: `vec3 hp=vO/S;float hz=fract((hp.x+hp.y+hp.z)*.7);float hw=fwidth(hz)*1.5;diffuseColor.rgb=mix(vec3(.02),diffuseColor.rgb,smoothstep(.5-min(hw,.3),.5+min(hw,.3),hz));`,
	rock: `float rk=fbm(vO*.35/S)*.6+fbm(vO*2.7/S)*.4;diffuseColor.rgb*=.55+.95*rk;`
};
const BUMP: Partial<Record<Kind, string>> = {
	foil: `normal=bump(normal,(vn(vO*6.)*.09+vn(vO*15.+3.)*.035)*(1.-smoothstep(.05,.3,length(fwidth(vO)))));`,
	panel: `vec2 q2=face(vO,vOn)/S;float m2=max(fwidth(q2.x),fwidth(q2.y));if(m2<.1)normal=bump(normal,smoothstep(0.,.02,seam(q2))*.008*S);`,
	rock: `float hh=0.,fq=.8/S,am=.5*S;float fw=length(fwidth(vO));for(int i=0;i<6;i++){float k=1.-smoothstep(.25,.8,fw*fq);if(k<=0.)break;float v=vn(vO*fq+float(i)*3.7);hh+=am*k*(i%2==0?v:abs(v-.5)*1.4)*.42;fq*=2.4;am*=.43;}normal=bump(normal,hh);`,
	pv: `vec2 q2=floor(face(vO,vOn)/S);vec3 tl=vec3(h31(vec3(q2,1.)),h31(vec3(q2,5.)),h31(vec3(q2,9.)))-.5;normal=normalize(normal+tl*.05*(1.-smoothstep(.3,1.2,fwidth(face(vO,vOn).x/S))));`
};
/** Adds a surface pattern in object metres. `S` is the pattern size. `extra` patches the vertex stage. */
export function skin<M extends T.MeshStandardMaterial>(m: M, kind: Kind, S = 1, extra?: (s: { uniforms: Record<string, T.IUniform>; vertexShader: string; fragmentShader: string }) => void): M {
	m.onBeforeCompile = (s) => {
		s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO,vOn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vOn=normal;');
		s.fragmentShader = s.fragmentShader
			.replace('#include <common>', `#include <common>\n#define S ${S.toFixed(3)}\nvarying vec3 vO,vOn;${NOISE}
vec2 face(vec3 p,vec3 n){vec3 a=abs(n);return a.x>a.y&&a.x>a.z?p.zy:a.y>a.z?p.xz:p.xy;}
float seam(vec2 q){vec2 i=floor(q),f=q-i;float d=1.;if(h31(vec3(i,1.))>.42)d=min(d,f.x);if(h31(vec3(i.x+1.,i.y,1.))>.42)d=min(d,1.-f.x);if(h31(vec3(i,2.))>.42)d=min(d,f.y);if(h31(vec3(i.x,i.y+1.,2.))>.42)d=min(d,1.-f.y);return d;}
vec3 bump(vec3 n,float h){vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);float k=max(length(px)/max(length(dFdx(vO)),1e-6),1e-30);px/=k;py/=k;vec3 a=cross(py,n),b=cross(n,px);float d=dot(px,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*n-g);}`)
			.replace('#include <color_fragment>', `#include <color_fragment>\nfloat kR=1.;{${COLOR[kind]}}`)
			.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*kR,.04,1.);')
			.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{${BUMP[kind] ?? ''}}`);
		extra?.(s);
	};
	m.customProgramCacheKey = () => kind + S + (extra ? extra.toString() : '');
	return m;
}
const std = (color: string, metalness: number, roughness: number, o: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color, metalness, roughness, ...o });
const lamp = (c: string, k: number) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) });
const makeMats = () => ({
	white: skin(std('#a9adb2', 0.15, 0.5), 'panel', 1.3),
	big: skin(std('#a2a7ae', 0.2, 0.5), 'panel', 4.5),
	grey: skin(std('#5d636c', 0.45, 0.5), 'panel', 0.9),
	dark: skin(std('#23272e', 0.55, 0.5), 'panel', 0.7),
	graphite: std('#191c21', 0.5, 0.45),
	steel: skin(std('#9aa1aa', 0.95, 0.32), 'brushed', 1),
	copper: skin(std('#c47a46', 1, 0.3), 'brushed', 1),
	foil: skin(std('#d9a347', 1, 0.27), 'foil', 1),
	silver: skin(std('#c8ccd2', 1, 0.25), 'foil', 1),
	orange: skin(std('#c9571c', 0.1, 0.5), 'panel', 0.8),
	haz: skin(std('#d8a118', 0.1, 0.55), 'haz', 0.35),
	pv: skin(std('#2a4cab', 0.35, 0.3, { side: T.DoubleSide }), 'pv', 0.9),
	pvBig: skin(std('#2a4cab', 0.35, 0.3, { side: T.DoubleSide }), 'pv', 7),
	rad: skin(std('#c3c8ce', 0.1, 0.42, { side: T.DoubleSide }), 'rad', 0.6),
	radBig: skin(std('#b4bac2', 0.1, 0.42, { side: T.DoubleSide }), 'rad', 4),
	mirror: std('#74859a', 0.45, 0.5, { side: T.DoubleSide }),
	rubber: std('#c8641e', 0, 0.6),
	glass: new T.MeshStandardMaterial({ color: '#9fc4e8', metalness: 0.2, roughness: 0.06, transparent: true, opacity: 0.13, depthWrite: false, side: T.DoubleSide }),
	lampW: lamp('#fff2dc', 2.6), lampA: lamp('#ff9c33', 2.4), lampG: lamp('#4dffa0', 1.6), lampB: lamp('#6fb7ff', 3), hot: lamp('#ff7a22', 3.2), white_hot: lamp('#ffd08a', 4)
});
/** Shared palette. `renewMats` swaps in fresh materials, so one model can be changed or disposed without touching another. */
export const M = makeMats();
export const renewMats = () => void Object.assign(M, makeMats());
export type Mat = keyof typeof M;
type V = [number, number, number];
const UP = new T.Vector3(0, 1, 0);

/** Collects geometry per material, then merges it: many parts, few draw calls. */
export class Kit {
	by = new Map<T.Material, T.BufferGeometry[]>();
	constructor(public seg = 1) {}
	add(m: Mat | T.Material, g: T.BufferGeometry, p: V = [0, 0, 0], r: V = [0, 0, 0]) {
		const mt = new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(1, 1, 1));
		return this.raw(m, g, mt);
	}
	raw(m: Mat | T.Material, g: T.BufferGeometry, mt: T.Matrix4) {
		const mat = typeof m === 'string' ? M[m] : m, h = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(mt);
		for (const k of Object.keys(h.attributes)) if (k !== 'position' && k !== 'normal') h.deleteAttribute(k);
		if (!this.by.has(mat)) this.by.set(mat, []);
		this.by.get(mat)!.push(h);
		return this;
	}
	box(m: Mat | T.Material, w: number, h: number, d: number, p: V, r: V = [0, 0, 0], bevel?: number) {
		const s = Math.min(w, h, d), b = bevel ?? Math.min(0.08, s * 0.18);
		return this.add(m, this.seg < 1 || b < 0.004 ? new T.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, b), p, r);
	}
	/** cylinder along axis x, y or z */
	cyl(m: Mat | T.Material, r: number, l: number, p: V, ax: 'x' | 'y' | 'z' = 'y', r2 = r, open = false) {
		return this.add(m, new T.CylinderGeometry(r2, r, l, Math.max(8, Math.round(28 * this.seg)), 1, open), p, ax === 'x' ? [0, 0, -Math.PI / 2] : ax === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, 0]);
	}
	/** ring whose axis is x, y or z */
	ring(m: Mat | T.Material, R: number, r: number, p: V, ax: 'x' | 'y' | 'z' = 'y', n = 56) {
		return this.add(m, new T.TorusGeometry(R, r, Math.max(5, Math.round(10 * this.seg)), Math.max(16, Math.round(n * this.seg))), p, ax === 'x' ? [0, Math.PI / 2, 0] : ax === 'y' ? [Math.PI / 2, 0, 0] : [0, 0, 0]);
	}
	ball(m: Mat | T.Material, r: number, p: V, s: V = [1, 1, 1]) { return this.add(m, new T.SphereGeometry(r, Math.round(24 * this.seg) + 6, Math.round(16 * this.seg) + 4).scale(...s), p); }
	lathe(m: Mat | T.Material, pts: [number, number][], p: V, r: V = [0, 0, 0]) { return this.add(m, new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), Math.max(12, Math.round(40 * this.seg))), p, r); }
	rod(m: Mat | T.Material, a: V, b: V, r: number, n = 6) {
		const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), l = d.length();
		return this.raw(m, new T.CylinderGeometry(r, r, l, n), new T.Matrix4().compose(A.add(B).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(UP, d.normalize()), new T.Vector3(1, 1, 1)));
	}
	pipe(m: Mat | T.Material, pts: V[], r: number) { const c = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)), false, 'catmullrom', 0.25); return this.add(m, new T.TubeGeometry(c, pts.length * 10, r, 8)); }
	/** square lattice beam from a to b */
	truss(m: Mat | T.Material, a: V, b: V, w: number, r = w * 0.045, bay = w) {
		const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), l = d.length(); d.normalize();
		const u = new T.Vector3().crossVectors(d, Math.abs(d.y) > 0.9 ? new T.Vector3(1, 0, 0) : UP).normalize(), v = new T.Vector3().crossVectors(d, u), n = Math.max(1, Math.round(l / bay));
		const c = (i: number, k: number): V => { const s = [[1, 1], [1, -1], [-1, -1], [-1, 1]][k % 4]; return A.clone().addScaledVector(d, (i / n) * l).addScaledVector(u, (s[0] * w) / 2).addScaledVector(v, (s[1] * w) / 2).toArray() as V; };
		for (let k = 0; k < 4; k++) this.rod(m, c(0, k), c(n, k), r * 1.3, 6);
		for (let i = 0; i <= n; i++) for (let k = 0; k < 4; k++) { this.rod(m, c(i, k), c(i, k + 1), r, 5); if (i < n && this.seg >= 1) this.rod(m, c(i, k + (i % 2)), c(i + 1, k + 1 - (i % 2)), r * 0.8, 5); }
		return this;
	}
	/** Hall-effect thruster firing along -z */
	thruster(r: number, p: V, rot: V = [0, 0, 0]) {
		const e = new T.Quaternion().setFromEuler(new T.Euler(...rot)), at = (z: number): V => new T.Vector3(0, 0, z).applyQuaternion(e).add(new T.Vector3(...p)).toArray() as V;
		this.add('dark', new T.CylinderGeometry(r, r * 1.1, r * 0.9, 24).rotateX(Math.PI / 2), at(0), rot);
		this.add('copper', new T.TorusGeometry(r * 0.9, r * 0.1, 8, 28), at(-r * 0.45), rot);
		this.add('lampB', new T.TorusGeometry(r * 0.62, r * 0.13, 8, 28), at(-r * 0.46), rot);
		return this;
	}
	/** solar wing in the plane of `u` (length) and `v` (width), both unit axes */
	wing(m: Mat, c: V, u: V, v: V, L: number, W: number, n = 6) {
		const U = new T.Vector3(...u), V_ = new T.Vector3(...v), N = new T.Vector3().crossVectors(U, V_), B = new T.Matrix4().makeBasis(U, N, V_);
		for (let i = 0; i < n; i++) { const p = new T.Vector3(...c).addScaledVector(U, ((i + 0.5) / n - 0.5) * L); this.raw(m, new T.BoxGeometry((L / n) * 0.95, W * 0.004 + 0.01, W), B.clone().setPosition(p)); }
		const e = (s: number, w: number): V => new T.Vector3(...c).addScaledVector(U, s * L * 0.5).addScaledVector(V_, w * W * 0.5).toArray() as V;
		for (const w of [-1, 0, 1]) this.rod('steel', e(-1, w), e(1, w), W * 0.008 + 0.01);
		return this;
	}
	build(shadow = true): T.Group {
		const g = new T.Group();
		for (const [m, gs] of this.by) { const o = new T.Mesh(mergeGeometries(gs), m); o.castShadow = o.receiveShadow = shadow && !(m as T.Material).transparent && !(m instanceof T.MeshBasicMaterial); if ((m as T.Material).transparent) o.renderOrder = 3; g.add(o); }
		return g;
	}
}

/** A cylinder stretched between two moving points. */
export class Strut {
	o: T.Mesh; private d = new T.Vector3();
	constructor(m: Mat, r: number, r2 = r) { this.o = new T.Mesh(new T.CylinderGeometry(r2, r, 1, 10), M[m]); this.o.castShadow = true; }
	set(a: T.Vector3, b: T.Vector3) { this.d.subVectors(b, a); const l = this.d.length() || 1e-6; this.o.position.addVectors(a, b).multiplyScalar(0.5); this.o.scale.set(1, l, 1); this.o.quaternion.setFromUnitVectors(UP, this.d.divideScalar(l)); }
}
/** Two-segment limb with a knee that bends towards `bend`. */
export class Limb {
	a: Strut; b: Strut; j: T.Mesh; e: T.Mesh; k = new T.Vector3();
	constructor(parent: T.Object3D, private L: number, r: number, m: Mat = 'white', m2: Mat = 'steel', end?: T.Object3D) {
		this.a = new Strut(m, r, r * 0.8); this.b = new Strut(m2, r * 0.75, r * 0.45);
		this.j = new T.Mesh(new T.SphereGeometry(r * 1.35, 14, 10), M.graphite); this.e = (end as T.Mesh) ?? new T.Mesh(new T.SphereGeometry(r * 1.2, 12, 8), M.orange);
		parent.add(this.a.o, this.b.o, this.j, this.e);
	}
	set(h: T.Vector3, f: T.Vector3, bend: T.Vector3) { const d = h.distanceTo(f), half = this.L / 2, rise = Math.sqrt(Math.max(0.01, half * half - (d * d) / 4)); this.k.addVectors(h, f).multiplyScalar(0.5).addScaledVector(bend, rise); this.a.set(h, this.k); this.b.set(this.k, f); this.j.position.copy(this.k); this.e.position.copy(f); }
}
/** Lit loose bits: grains, ingots, packages. */
export class Bits {
	o: T.InstancedMesh; n = 0; private m = new T.Matrix4(); private q = new T.Quaternion(); private e = new T.Euler(); private p = new T.Vector3(); private s = new T.Vector3(); private c = new T.Color();
	constructor(g: T.BufferGeometry, m: T.Material, max: number) { this.o = new T.InstancedMesh(g, m, max); this.o.setColorAt(0, this.c); this.o.frustumCulled = false; this.o.castShadow = this.o.receiveShadow = !(m instanceof T.MeshBasicMaterial); }
	begin() { this.n = 0; }
	put(x: number, y: number, z: number, s: number | V, rx = 0, ry = 0, rz = 0, r = 1, g = 1, b = 1) {
		if (this.n >= this.o.instanceMatrix.count) return;
		if (typeof s === 'number') this.s.setScalar(s); else this.s.set(...s);
		this.o.setMatrixAt(this.n, this.m.compose(this.p.set(x, y, z), this.q.setFromEuler(this.e.set(rx, ry, rz)), this.s)); this.o.setColorAt(this.n++, this.c.setRGB(r, g, b));
	}
	end() { this.o.count = this.n; this.o.instanceMatrix.needsUpdate = true; this.o.instanceColor!.needsUpdate = true; }
}
/** Material whose instance colour is also light: brightness above 1 glows. Use with Bits. */
export const glowMat = (metal = 0.6, rough = 0.5) => {
	const m = new T.MeshStandardMaterial({ color: '#ffffff', metalness: metal, roughness: rough });
	m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', 'vec3 gl=max(vColor.rgb-vec3(1.),0.);diffuseColor.rgb*=min(vColor.rgb,vec3(1.));').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gl;'); };
	return m;
};
/** Colour of cooling metal, h from 0 (cold grey) to 1 (just cast). Channels above 1 glow. */
export const heat = (h: number): V => { const k = Math.pow(Math.max(0, h), 1.5); return [0.34 + 4.6 * k + 1.2 * Math.max(0, h - 0.12) * (h > 0.12 ? 1 : 0), 0.35 + 2.4 * k * h, 0.38 + 0.9 * k * h * h]; };

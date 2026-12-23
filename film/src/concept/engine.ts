/** Concept film: the stellar engine (Phase 3b). Figures checked by film/concept-check.mjs. */
import * as T from 'three';
import { add, clamp, cross, mix, mul, norm, smooth, type Key, type V3, type View } from '../camera';
import { noise, rng } from '../build';
import { DESIGNS } from '$explore/scene/models/designs';
import { NOISE } from '../shaders';
import { AU, Particles, R_SUN, UP, createSpace, frame, jetMesh, shellMesh, v3 } from './space';
import { makeHud } from './hud';

export const FPS = 30, DURATION = 146;
const END = 133;
const O: V3 = [0, 0, 0], fixed = (p: V3) => () => p;

// ── The push. Specification: 3e18 N along the axis (north). ──
const M_SUN = 1.989e30, YEAR = 3.15576e7, ACC = 3e18 / M_SUN, FLYBY = 1.3e6;
/** Years from now: the story opens at the flyby, runs back to today, then lets the engine work */
const years = (t: number) => (t < 40 ? FLYBY * (1 - smooth(10.5, 16, t)) : FLYBY * (t < 124 ? clamp(smooth(99, 126, t) / smooth(99, 126, 124)) : 1) + 12000 * clamp((t - 124) / 9));
const drift = (t: number) => (t < 40 ? 0 : 0.5 * ACC * (years(t) * YEAR) ** 2);
const speed = (t: number) => ACC * years(t) * YEAR * 3.6;
/** Gliese 710: 0.0636 pc at its closest (Bailer-Jones 2022), about 14 km/s. Its side is a choice made for the film. */
const CLOSE = 13100 * AU, CDIR = norm([0.3, -0.9, 0.16]), CV = norm(cross([1, 0.35, 0.2], CDIR)), VSTAR = 14000 * YEAR;
/** Local clock for the star near the flyby, so it is seen to move during the opening */
const sinceFlyby = (t: number) => (t < 40 ? mix(-7000, 2500, clamp(t / 11)) - (FLYBY - years(t)) : years(t) - FLYBY - 1500);
const star = (t: number): V3 => add(add(mul(CDIR, CLOSE), mul(CV, sinceFlyby(t) * VSTAR)), [0, -drift(t), 0]);
/** Where the Sun would have been without the engine */
const ghost = (t: number): V3 => [0, -drift(t), 0];

// ── Places ──
const CAP_R = 0.1 * AU, CAP_HALF = 60;
const MD = norm([0.52, 0.7, 0.49]), MIR: V3 = mul(MD, CAP_R), mx = norm(cross(UP, MD)), mz = cross(mx, mul(MD, -1));
const mir = (x: number, y: number, z: number): V3 => add(MIR, add(mul(mx, x), add(mul(MD, -y), mul(mz, z)))), dirM = (x: number, y: number, z: number) => norm(add(mul(mx, x), add(mul(MD, -y), mul(mz, z))));
const LD = norm([0.45, -0.56, 0.7]), LIFT: V3 = mul(LD, R_SUN + 9e6), lx = norm(cross(UP, LD)), lz = cross(lx, LD);
const lift = (x: number, y: number, z: number): V3 => add(LIFT, add(mul(lx, x), add(mul(LD, y), mul(lz, z)))), dirL = (x: number, y: number, z: number) => norm(add(mul(lx, x), add(mul(LD, y), mul(lz, z))));
const ENG: V3 = [0, -0.055 * AU, 0], PLANT: V3 = add(ENG, [1.4e6, 9e5, 5e5]);

export const KEYS: Key[] = [
	{ t: 0, focus: () => mul(CDIR, CLOSE * 0.42), d: 38000 * AU, dir: norm([-0.9, 0.24, -0.16]), up: UP, sx: 0.1 },
	{ t: 10.5, focus: () => mul(CDIR, CLOSE * 0.4), d: 32000 * AU, dir: norm([-0.95, 0.24, 0.06]), up: UP, sx: 0.12 },
	{ t: 20, focus: fixed(O), d: 1.5 * AU, dir: norm([0.1, 0.3, 0.95]), up: UP, sx: 0.12 },
	{ t: 27, focus: fixed(mir(0, 0, 0)), d: 250000, dir: dirM(0.62, 0.5, 0.6), up: mz, sx: 0.12 },
	{ t: 32, focus: fixed(mir(0, 0, 0)), d: 520000, dir: dirM(0.35, 0.72, 0.6), up: mz, sx: 0.12 },
	{ t: 41, focus: fixed([0, 0.03 * AU, 0]), d: 0.42 * AU, dir: norm([0.5, 0.22, 0.84]), up: UP, sx: 0.14 },
	{ t: 49, focus: fixed(lift(0, -2e6, 0)), d: 2.1e7, dir: dirL(0.5, 0.42, 0.76), up: LD, sx: 0.12 },
	{ t: 56.5, focus: fixed(lift(0, 0, 0)), d: 620000, dir: dirL(-0.25, 0.4, 0.88), up: LD, sx: 0.14 },
	{ t: 65.5, focus: fixed(PLANT), d: 460000, dir: norm([0.35, 0.36, 0.86]), up: UP, sx: 0.12 },
	{ t: 72, focus: fixed(add(PLANT, [2e4, 0, 0])), d: 560000, dir: norm([-0.2, 0.3, 0.93]), up: UP, sx: 0.12 },
	{ t: 79, focus: fixed(add(ENG, [0, -4e4, 0])), d: 640000, dir: norm([0.62, -0.42, 0.66]), up: UP, sx: 0.14 },
	{ t: 86, focus: fixed(add(ENG, [0, 0, 0])), d: 2.6e6, dir: norm([0.8, 0.12, 0.58]), up: UP, sx: 0.14 },
	{ t: 94, focus: fixed([0, -0.01 * AU, 0]), d: 0.5 * AU, dir: norm([0.6, 0.16, 0.78]), up: UP, sx: 0.14 },
	{ t: 102, focus: fixed(O), d: 7 * AU, dir: norm([0.3, 0.3, 0.9]), up: UP, sx: 0.12 },
	{ t: 111, focus: (t) => mul(ghost(t), 0.5), d: 13000 * AU, dir: norm([-0.86, 0.2, 0.42]), up: UP, sx: 0.08 },
	{ t: 124, focus: (t) => add(mul(ghost(t), 0.5), mul(CDIR, CLOSE * 0.5)), d: 43000 * AU, dir: norm([-0.96, 0.24, 0.06]), up: UP, sx: 0.06 },
	{ t: DURATION, focus: (t) => add(mul(ghost(t), 0.5), mul(CDIR, CLOSE * 0.5)), d: 50000 * AU, dir: norm([-0.94, 0.24, -0.2]), up: UP, sx: 0 }
];

const cap = (t: number) => smooth(33, 41, t), jets = (t: number) => smooth(74.5, 78, t), lifted = (t: number) => smooth(45, 50, t);
const n = (x: number) => Math.round(x).toLocaleString('en-US');
export const drawHud = makeHud({
	duration: DURATION,
	captions: [
		{ a: 1.4, b: 9.8, title: 'The stellar engine', body: ['A concept, not a plan. In 1.3 million years the', 'star Gliese 710 passes 13,000 AU from the Sun.'] },
		{ a: 13, b: 21, title: 'Could the Sun step aside?', body: ['Nothing solid can push a star.', 'Light and gas can.'] },
		{ a: 25, b: 33.4, title: 'A mirror that hangs still', body: ['At 1.5 grams per square metre, sunlight', 'pushes up as hard as gravity pulls down.'] },
		{ a: 35.4, b: 44, title: 'Thrust from light', body: ['A cap of mirrors turns light back to one side.', 'Sun and mirrors drift slowly to the other.'] },
		{ a: 48, b: 59.4, title: 'Lift', body: ['Magnetic rings draw hot gas off the Sun,', 'a billion tonnes every second.'] },
		{ a: 62.6, b: 73, title: 'Sort', body: ['Three quarters is hydrogen: it goes back.', 'Most of the rest is helium: it becomes the exhaust.'] },
		{ a: 76, b: 88.6, title: 'Fire', body: ['Helium leaves at 1% of the speed of light.', 'A second jet, aimed at the Sun,', 'keeps the engine from falling in.'] },
		{ a: 91, b: 98.6, title: 'The whole machine', body: ['Mirrors and jets push the same way.', 'Gravity holds it all together.'] },
		{ a: 100, b: 106.4, title: 'The planets come along', body: ['They follow the Sun, as they always have.'] },
		{ a: 109, b: 118.6, title: 'Patience', body: ['After a million years the Sun', 'has gained the speed of a fast car.'] },
		{ a: 120, b: 131, title: 'Enough', body: ['Yet it is thousands of AU away', 'from where it would have been.'] }
	],
	labels: [
		{ a: 2.4, b: 11, at: () => O, text: 'Sun' }, { a: 3, b: 11, at: star, text: 'Gliese 710' },
		{ a: 26, b: 31.6, at: () => mir(26000, 0, 30000), text: 'Mirror, 100 km across' },
		{ a: 37, b: 43, at: () => mul(norm([0.35, 0.9, 0.3]), CAP_R), text: 'Mirror cap, 0.1 AU' },
		{ a: 53.6, b: 59.4, at: () => lift(100000, 18000, 0), text: 'Lifting ring, 200 km' },
		{ a: 63.6, b: 68.6, at: () => add(PLANT, [-90000, 9000, 0]), text: 'Mixed gas in' }, { a: 65, b: 72.4, at: () => add(PLANT, [128000, 34000, 0]), text: 'Hydrogen' }, { a: 65.6, b: 72.4, at: () => add(PLANT, [128000, -34000, 0]), text: 'Helium' },
		{ a: 77.4, b: 83.6, at: () => add(ENG, [0, -52000, 0]), text: 'Helium jet' }, { a: 80.4, b: 87, at: () => add(ENG, [0, 330000, 0]), text: 'Accelerators, 500 km' },
		{ a: 91.6, b: 98, at: () => mul(norm([0.5, 0.8, 0.3]), CAP_R), text: 'Mirrors' }, { a: 92, b: 98, at: () => [0, -0.13 * AU, 0], text: 'Helium jet' }, { a: 92.4, b: 98, at: () => [0, -0.03 * AU, 0], text: 'Hydrogen, back to the Sun' },
		{ a: 100.8, b: 105.4, at: () => [AU * 0.94, 0, AU * 0.34], text: 'Earth’s orbit' },
		{ a: 113, b: 131.6, at: () => O, text: 'Sun' }, { a: 114, b: 131.6, at: ghost, text: 'Without the engine' }, { a: 122.4, b: 131.6, at: star, text: 'Gliese 710' }
	],
	steps: [[24.4, 'Reflect'], [47.4, 'Lift'], [62, 'Sort'], [75.4, 'Fire'], [99.4, 'Drift']],
	stepsOn: [23.5, 131],
	rungs: [[1e5, 'a mirror'], [1e7, 'Earth'], [1.4e9, 'the Sun'], [AU, 'to the Sun'], [30 * AU, 'to Neptune'], [9.46e15, 'a light year']],
	cells: [
		{ value: (t) => `${n(speed(t))} km/h`, name: 'speed gained', a: 107, b: 133 },
		{ value: (t) => `${n(Math.round(drift(t) / AU / 100) * 100)} AU`, name: 'moved aside', a: 110, b: 133 }
	],
	big: (t) => (years(t) < 1000 ? ['PHASE 3B', 'Concept'] : ['PHASE 3B · CONCEPT', `in ${(years(t) / 1e6).toFixed(2)} million years`]),
	honesty: 'Early exploration. Assumes the full thrust in the specification, 3 × 10¹⁸ N, without a pause; helium alone would give a quarter of it. Jets, gas and distant mirrors enlarged.',
	end: { at: END, title: 'The stellar engine', sub: 'An idea the project has only begun to explore', open: ['Who decides where a star should go?', 'What does lifting gas for a million years do to the Sun?', 'Magnets that stay cold next to a star'], credits: 'Milky Way: ESO/S. Brunier (CC BY 4.0) · Gliese 710: Bailer-Jones 2022 · Sun: photosphere · Project Dyson, open plan' }
});

export async function createWorld(renderer: T.WebGLRenderer, scene: T.Scene) {
	const S = await createSpace(renderer, scene), { place } = S;
	const visitor = S.glow('#ffb27a'), wouldBe = S.glow('#8fb4ff');
	// ── Mirrors: one, its neighbours, the cap ──
	const mq = frame(mx, mul(MD, -1)), mirror = DESIGNS['bom-3b-1'].build(), near: T.Object3D[] = [];
	for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const ring = Math.max(Math.abs(i), Math.abs(j + (i & 1) * 0.5) + Math.abs(i) / 2); if (ring > 4) continue; const o = i || j ? mirror.clone() : mirror; const wob = new T.Quaternion().setFromEuler(new T.Euler((noise(i, j, 1) - 0.5) * 0.12, 0, (noise(i, j, 7) - 0.5) * 0.12)); o.quaternion.copy(mq).multiply(wob); near.push(place(o, mir(i * 98000, (noise(i, 3, j) - 0.5) * 16000, (j + (i & 1) * 0.5) * 113000), 20, 41, 1000)); }
	const capM = shellMesh('#cfe0ff', 34, 0, Math.cos((CAP_HALF * Math.PI) / 180)); place(capM.o, O, 30, DURATION, CAP_R);
	const dots = new Particles(9000, true, 1.7), dotAt = (() => { const r = rng(6), a: number[][] = []; while (a.length < 8500) { const y = mix(Math.cos((CAP_HALF * Math.PI) / 180), 1, r()), h = r() * 6.2832, q = Math.sqrt(1 - y * y); a.push([Math.cos(h) * q, y, Math.sin(h) * q, r()]); } return a; })(); place(dots.pts, O, 30, 112, CAP_R);
	// light: goes up to the cap, comes back down past the Sun
	const NR = 1500, rg = new T.BufferGeometry(); { const p = new Float32Array(NR * 6), a = new Float32Array(NR * 4), r = rng(9); for (let i = 0; i < NR; i++) { const y = i % 3 ? mix(0.5, 1, r()) : mix(-1, 0.45, r()), h = r() * 6.2832, q = Math.sqrt(1 - y * y), s = r(); for (let e = 0; e < 2; e++) { p.set([Math.cos(h) * q, y, Math.sin(h) * q], (i * 2 + e) * 3); a.set([s, e], (i * 2 + e) * 2); } } rg.setAttribute('position', new T.BufferAttribute(p, 3)); rg.setAttribute('a', new T.BufferAttribute(a, 2)); }
	const rays = new T.LineSegments(rg, new T.ShaderMaterial({ uniforms: { time: { value: 0 }, k: { value: 0 }, cover: { value: 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
		vertexShader: `#include <common>\n#include <logdepthbuf_pars_vertex>\nattribute vec2 a;uniform float time,k,cover;varying vec4 vC;void main(){float u=fract(a.x+time*.07)*3.+a.y*.055;vec3 p=position*(.08+u);float back=0.;if(position.y>.5&&fract(a.x*7.)<cover&&u>.92){back=1.;float s=u-.92;vec3 d=normalize(reflect(position,normalize(vec3(-position.x*.35,-1.,-position.z*.35))));d=normalize(vec3(position.x*.25,-1.,position.z*.25));p=position+d*s;}
float n=length(p);vC=vec4(mix(vec3(1.,.9,.7),vec3(.72,.85,1.),back),k*(.15+.85*a.y)*smoothstep(.08,.2,n)*smoothstep(2.3,1.1,n));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);\n#include <logdepthbuf_vertex>\n}`,
		fragmentShader: `#include <common>\n#include <logdepthbuf_pars_fragment>\nvarying vec4 vC;void main(){\n#include <logdepthbuf_fragment>\ngl_FragColor=vC;}` })); rays.frustumCulled = false; rays.renderOrder = 4; place(rays, O, 34, 101, CAP_R);

	// ── The Sun's face under the lifting rings ──
	const face = new T.Mesh((() => { const g = new T.PlaneGeometry(2, 2, 160, 160).rotateX(-Math.PI / 2), p = g.attributes.position, s = 2.4e8; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), X = Math.sign(x) * x * x * s, Z = Math.sign(z) * z * z * s; p.setXYZ(i, X, Math.sqrt(R_SUN * R_SUN - X * X - Z * Z) - R_SUN, Z); } return g; })(), new T.ShaderMaterial({ uniforms: { time: { value: 0 }, D: { value: 1 }, k: { value: 1 } },
		vertexShader: `#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec2 vQ;varying vec3 vP;void main(){vQ=position.xz/9e5;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;\n#include <logdepthbuf_vertex>\n}`,
		fragmentShader: `#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform float time,k;varying vec2 vQ;varying vec3 vP;${NOISE}
vec2 cell(vec2 p){vec2 c=floor(p);float a=9.,b=9.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec3 q=vec3(c+vec2(i,j),3.);vec2 o=vec2(h31(q),h31(q+9.7));o=.5+.42*sin(time*.5+6.28*o);float d=length(c+vec2(i,j)+o-p);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b-a);}
void main(){
#include <logdepthbuf_fragment>
vec2 w=vQ+.35*vec2(fbm(vec3(vQ*2.,time*.05)),fbm(vec3(vQ*2.+9.,time*.05)));vec2 c=cell(w);float lane=smoothstep(.0,.55,c.y)*(1.-.45*smoothstep(.1,.75,c.x));vec2 c2=cell(w*2.7+5.);lane*=.72+.28*smoothstep(0.,.5,c2.y);float f=fbm(vec3(vQ*14.,time*.2));float big=fbm(vec3(vQ*.12,4.));
float b=(.1+.95*lane)*(.55+.8*f)*(.5+.95*big);vec3 col=mix(vec3(.2,.03,.004),vec3(1.05,.36,.07),smoothstep(0.,.62,b));col=mix(col,vec3(1.7,.98,.44),smoothstep(.5,1.05,b));float edge=1.-smoothstep(1.2e8,2.2e8,length(vQ)*9e5);if(edge<=0.)discard;gl_FragColor=vec4(col*k,1.);}` }));
	face.frustumCulled = false; face.quaternion.copy(frame(lx, LD)); place(face, mul(LD, R_SUN * 1.0002), 42, 63);
	const lq = frame(lx, LD), ring = DESIGNS['bom-3b-4'].build(), rings: { o: T.Object3D; p: V3 }[] = []; { const r = rng(15); for (let i = 0; i < 46; i++) { const p: V3 = i ? [(r() - 0.5) * 2.4e7, (r() - 0.5) * 1.4e6, (r() - 0.5) * 2.4e7 - 4e6] : [0, 0, 0]; if (i && Math.hypot(p[0], p[2]) < 1.1e6) p[0] += 2.4e6; const o = i ? ring.clone() : ring; o.quaternion.copy(lq); rings.push({ o: place(o, lift(...p), 42, 63, 2000), p }); } }
	const gas = new Particles(26000, true, 1.2); gas.pts.quaternion.copy(lq); place(gas.pts, LIFT, 42, 63);

	// ── Sort ──
	const plant = place(DESIGNS['bom-3b-5'].build(), PLANT, 58, 90, 2200); const plant2: T.Object3D[] = [[0, 2.4e5, -3e5], [0, -2.6e5, -4e5], [2e5, 1.2e5, -9e5], [-3e5, 3e5, -1.2e6]].map((p) => place(plant.clone(), add(PLANT, p as V3), 58, 90, 2200)); void plant2;
	const streams = new Particles(9000, true, 1.5); place(streams.pts, PLANT, 58, 90);
	// ── Fire: 19 nozzles below, accelerators pointing at the Sun above ──
	const down = new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), new T.Vector3(0, -1, 0)), upQ = new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0)), noz = DESIGNS['bom-3b-2'].build(), acc = DESIGNS['bom-3b-6'].build(), nozAt: V3[] = [], cores = new Particles(400, true, 1);
	for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const z = j + (i & 1) * 0.5, rg2 = Math.max(Math.abs(i), Math.abs(z) + Math.abs(i) / 2); if (rg2 > 2) continue; const p: V3 = [i * 62000, 0, z * 71600]; nozAt.push(p); const o = nozAt.length > 1 ? noz.clone() : noz; o.quaternion.copy(down); place(o, add(ENG, p), 68, 100, 800); }
	for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3, o = i ? acc.clone() : acc; o.quaternion.copy(upQ); place(o, add(ENG, [Math.cos(a) * 95000, 330000, Math.sin(a) * 95000]), 68, 100, 5000); }
	place(cores.pts, ENG, 68, 100);
	const small = nozAt.map((p) => { const j = jetMesh('#7f9dff', 14000, 26000, 1.6, 7); j.o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(0, -1, 0)); return { ...j, p: place(j.o, O, 68, 100) && p }; });
	const he = jetMesh('#7f9dff', 0.0022, 0.02, 1.1, 9), hy = jetMesh('#ff8f6a', 0.0016, 0.0016, 1.3, 6); scene.add(he.o, hy.o); he.o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(0, -1, 0));
	const arcs = new Particles(6000, true, 1.5), arcAt = (() => { const r = rng(44); return Array.from({ length: 34 }, () => { const h = r() * 6.2832, y = mix(-0.8, -0.35, r()), q = Math.sqrt(1 - y * y); return { p: mul([Math.cos(h) * q, y, Math.sin(h) * q], R_SUN) as V3, s: r() }; }); })(); place(arcs.pts, O, 86, 104);
	const orbits = [0.387, 0.723, 1, 1.524, 5.2, 9.58, 19.2, 30.1].map((r) => ({ r, l: S.circle(r * AU, '#8fb4ff', 16, 118) })), planets = new Particles(20, true, 4); place(planets.pts, O, 16, 118, AU);
	const path = new T.Line(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(6), 3)), new T.LineDashedMaterial({ color: '#9fc0ff', transparent: true, opacity: 0, dashSize: 0.02, gapSize: 0.016, depthWrite: false })); path.frustumCulled = false; scene.add(path);
	const track = new T.Line(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(6), 3)), new T.LineDashedMaterial({ color: '#ffb27a', transparent: true, opacity: 0, dashSize: 0.02, gapSize: 0.016, depthWrite: false })); track.frustumCulled = false; scene.add(track);
	const setLine = (l: T.Line, a: T.Vector3, b: T.Vector3, o: number) => { l.visible = o > 0.01; if (!l.visible) return; (l.geometry.attributes.position as T.BufferAttribute).setXYZ(0, a.x, a.y, a.z).setXYZ(1, b.x, b.y, b.z); l.geometry.attributes.position.needsUpdate = true; l.computeLineDistances(); (l.material as T.LineDashedMaterial).opacity = o; };

	function update(t: number, view: View, camera: T.PerspectiveCamera, W: number, H: number) {
		const D = view.d, zoomed = D / AU, far = smooth(60, 3000, zoomed), onSun = t > 42 && t < 63 && D < 1.2e9;
		const f = S.begin(t, view, camera, W, H, { swarm: 1 - smooth(1.8, 5.5, zoomed), glare: mix(1, 0.45, smooth(1.5, 6, zoomed)) * mix(t > 42 && t < 63 ? smooth(4e8, 6e9, D) : 1, 0.085, far), milky: mix(0.8, 1, far), light: onSun ? dirL(0.35, 0.8, 0.5) : t > 24 && t < 36 ? dirM(0.3, 0.85, 0.42) : t > 62 && t < 90 && D < 5e7 ? norm([0.5, 0.6, 0.62]) : undefined });
		S.sun.object.visible = D < 60 * AU;
		const vs = f.rel(star(t)), vis = far * (t < 40 ? 1 - smooth(11, 13, t) : smooth(118, 122, t)); visitor.position.copy(vs); visitor.scale.setScalar(vs.length() * 0.07); (visitor.material as T.SpriteMaterial).opacity = vis; visitor.visible = vis > 0.01;
		const gp = f.rel(ghost(t)), gv = far * smooth(110, 114, t); wouldBe.position.copy(gp); wouldBe.scale.setScalar(gp.length() * 0.035); (wouldBe.material as T.SpriteMaterial).opacity = gv * 0.8; wouldBe.visible = gv > 0.01;
		setLine(path, f.rel(O), gp, 0.7 * gv); const s0 = add(star(t), mul(CV, -90000 * AU)), s1 = add(star(t), mul(CV, 60000 * AU)); setLine(track, f.rel(s0), f.rel(s1), 0.4 * vis);
		// mirrors
		capM.u.cover.value = cap(t); capM.u.k.value = 1.25 * smooth(0.02, 0.2, zoomed) * smooth(12, 2, zoomed); capM.o.visible &&= cap(t) > 0;
		if (dots.pts.visible) { dots.begin(); const c = cap(t); dotAt.forEach(([x, y, z, a], i) => { if (a > c) return; const g = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(i * 7.1 + t * 1.5), 10); dots.put(x, y, z, 0.001, 0.8 * g, 0.92 * g, 1.2 * g, 0.75 * smooth(0.01, 0.1, zoomed) * smooth(9, 2, zoomed)); }); dots.end(f.px); }
		const ru = (rays.material as T.ShaderMaterial).uniforms; ru.time.value = t; ru.cover.value = cap(t); ru.k.value = 0.6 * smooth(35, 38, t) * (1 - 0.65 * smooth(90, 92, t)) * smooth(0.05, 0.2, zoomed) * smooth(4, 1.2, zoomed);
		// lifting
		if (face.visible) { const u = (face.material as T.ShaderMaterial).uniforms; u.time.value = t; u.k.value = 0.62; face.visible = D < 1.5e8; }
		if (gas.pts.visible) { gas.begin(); const r = rng(3), g0 = lifted(t); rings.forEach(({ p }, i) => { const m = i ? 220 : 5200; for (let k = 0; k < m; k++) { const s = r(), h = r() * 6.2832, q = Math.sqrt(r()), u = (s + t * (i ? 0.16 : 0.11)) % 1, y = mix(-9e6 - p[1], 1.5e6, Math.pow(u, i ? 1 : 1)); const near1 = i ? y : mix(-1.1e6, 1.1e6, u), Y = i ? y : near1, wid = i ? 80000 + 340000 * Math.pow(clamp(-Y / 9e6), 0.7) : 62000 * (1 + 2.2 * Math.pow(Math.abs(Y) / 1.1e6, 1.4)), sw = h + Y / 260000; const heat = clamp(1 - u); gas.put(p[0] + Math.cos(sw) * q * wid, p[1] + Y, p[2] + Math.sin(sw) * q * wid, i ? 330000 : 22000, 1.6, 0.62 + 0.4 * heat, 0.22 + 0.3 * heat, g0 * (i ? 0.07 : 0.1) * smooth(0, 0.06, u) * smooth(1, 0.8, u)); } }); gas.end(f.px); }
		// sorting: mixed gas in from the left, hydrogen up, helium down
		if (streams.pts.visible) { streams.begin(); const r = rng(8); for (let k = 0; k < 7500; k++) { const s = r(), a = r() * 6.2832, q = Math.sqrt(r()), kind = r(), u = (s + t * 0.17) % 1, x = mix(-620000, 760000, u), split = smooth(20000, 170000, x), H1 = kind < 0.74, side = H1 ? 1 : -1, wid = x < -110000 ? 9000 + (-110000 - x) * 0.05 : 8500 + 9000 * split, y = split * side * (31000 + Math.max(0, x - 170000) * 0.16);
				const c = split > 0.02 ? (H1 ? [1.5, 0.62, 0.42] : [0.55, 0.75, 1.9]) : [1.4, 0.9, 0.6]; streams.put(x, y + Math.sin(a + x / 30000) * q * wid, Math.cos(a + x / 30000) * q * wid, 8000, c[0], c[1], c[2], 0.13 * smooth(6e7, 8e6, D) * smooth(0, 0.08, u) * smooth(1, 0.85, u)); } streams.end(f.px); }
		// firing
		const j = jets(t); small.forEach(({ o, u, p }, i) => { if (!o.visible) return; const L = 900000, e = add(ENG, add(p, [0, -L / 2 - 30000, 0])); o.position.copy(f.rel(e)); o.scale.set(1 / D, (L / D) * Math.max(0.02, j), 1 / D); o.position.copy(f.rel(add(ENG, add(p, [0, (-L / 2) * Math.max(0.02, j) - 30000, 0])))); u.time.value = t + i * 3; u.k.value = 0.2 * j * smooth(4e7, 4e6, D); });
		if (cores.pts.visible) { cores.begin(); nozAt.forEach((p, i) => cores.put(p[0], 22000, p[2], 30000 * (0.9 + 0.2 * noise(i, t * 9, 0)), 1.6, 1.7, 2.4, 0.55 * j * smooth(1e8, 1e7, D))); cores.end(f.px); }
		const wide = smooth(7e8, 9e9, D) * j; { const L = 1.6 * AU, a: V3 = [0, ENG[1] - L / 2, 0]; he.o.visible = wide > 0.01 && zoomed < 60; he.o.position.copy(f.rel(a)); he.o.scale.set((AU * 1) / D, L / D, AU / D); he.u.time.value = t; he.u.k.value = 1.1 * wide * smooth(50, 8, zoomed);
			const L2 = -ENG[1] - R_SUN; hy.o.visible = he.o.visible; hy.o.position.copy(f.rel([0, -R_SUN - L2 / 2, 0])); hy.o.scale.set(AU / D, L2 / D, AU / D); hy.u.time.value = t; hy.u.k.value = 0.95 * wide * smooth(50, 8, zoomed); }
		if (arcs.pts.visible) { arcs.begin(); const k0 = smooth(4e8, 4e9, D) * smooth(8 * AU, 2 * AU, D); for (const { p, s } of arcAt) for (let k = 0; k < 160; k++) { const u = (k / 160 + t * 0.09 + s) % 1, out = 1 + 0.9 * Math.sin(Math.PI * Math.min(1, u * 1.1)); arcs.put(p[0] * out * (1 - smooth(0.35, 1, u)), mix(p[1] * out, ENG[1], smooth(0.2, 1, u)), p[2] * out * (1 - smooth(0.35, 1, u)), 9e7, 1.5, 0.75, 0.35, 0.4 * k0 * smooth(0, 0.08, u) * smooth(1, 0.9, u)); } arcs.end(f.px); }
		orbits.forEach(({ r, l }) => ((l.material as T.LineBasicMaterial).opacity = 0.5 * (t < 40 ? smooth(17, 19, t) * (1 - smooth(22, 24, t)) : smooth(92, 97, t)) * smooth(r * 0.5, r * 1.5, zoomed) * smooth(r * 500, r * 60, zoomed)));
		if (planets.pts.visible) { planets.begin(); orbits.forEach(({ r }, i) => { const a = 0.35 + i * 2.4 + (t * 0.35) / Math.pow(r, 1.5); planets.put(Math.cos(a) * r, 0, Math.sin(a) * r, 0.004 * r, 0.9, 1.05, 1.3, (orbits[i].l.material as T.LineBasicMaterial).opacity * 2); }); planets.end(f.px); }
		void near; void v3;
		return { rel: f.rel };
	}
	return { update };
}

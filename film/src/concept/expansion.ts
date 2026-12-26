/** Phase 2: the same machines as before, many times over. Figures: film/concept-check.mjs, last block. */
import * as T from 'three';
import { add, clamp, cross, mix, mul, norm, smooth, type Key, type V3, type View } from '../camera';
import { instanced, rng } from '../build';
import { DESIGNS } from '$explore/scene/models/designs';
import { Bits, Kit } from '$explore/scene/models/kit';
import { HEX_R, collector, collectorLite, tug } from '$explore/scene/models/craft';
import { foundryModules } from '$explore/scene/models/stations';
import { airMaterial, earthMaterial } from '../planets';
import { AU, UP, createSpace, frame, v3 } from './space';
import { makeHud } from './hud';

export const FPS = 30, DURATION = 154;
const END = 140;
// ── The numbers. Change them here when the plan changes. ──
const ORBIT = 0.81, FACTORIES = 2560, UNITS = 740000, Y_COPY = 15, Y_FULL = 45, PEAK = 1.37e6, TAU = -(Y_FULL - Y_COPY) / Math.log(1 - UNITS / PEAK);
const COPY = [30, 48] as const, FILL = [118, 131] as const, LAY = [90.5, 105] as const;

// ── Places. x along the orbit, y towards the Sun, z north. ──
const P: V3 = mul(norm([0.62, 0, 0.78]), ORBIT * AU), S = norm(mul(P, -1)), X = norm(cross(UP, S)), Z = cross(X, S);
const off = (o: V3, x: number, y: number, z: number): V3 => add(o, add(mul(X, x), add(mul(S, y), mul(Z, z))));
const dir = (x: number, y: number, z: number): V3 => norm(add(mul(X, x), add(mul(S, y), mul(Z, z))));
const fly = (x: number, y: number, z: number) => off(P, x, y, z);
const FIRST = off(P, -2.2e5, 0, 6e4), first = (x: number, y: number, z: number) => off(FIRST, x, y, z);
const LANE = -4.6e4, lane = (x: number, y: number, z: number) => fly(LANE + x, 900 + y, z);
// Earth: the carpet of collectors lies 40 km above the Netherlands
const EARTH: V3 = mul(norm([-0.35, 0, 0.94]), AU), RE = 6.371e6, ES = norm(mul(EARTH, -1)), EN = norm(add(mul(ES, 0.86), add(mul(UP, 0.42), mul(cross(UP, ES), -0.28))));
const NORTH = norm(add(UP, mul(EN, -EN[1]))), EAST = cross(NORTH, EN), MAT: V3 = add(EARTH, mul(EN, RE + 4e4));
const over = (e: number, u: number, n: number): V3 => norm(add(mul(EAST, e), add(mul(EN, u), mul(NORTH, n))));
const O: V3 = [0, 0, 0], fixed = (p: V3) => () => p;

export const KEYS: Key[] = [
	{ t: 0, focus: fixed(first(0, 0, 0)), d: 430, dir: dir(-0.35, 0.62, -0.7), up: Z, sx: 0.16 },
	{ t: 5.5, focus: fixed(first(120, 0, 40)), d: 900, dir: dir(-0.2, 0.7, -0.68), up: Z, sx: 0.14 },
	{ t: 14, focus: fixed(first(0, 0, 0)), d: 27000, dir: dir(0.1, 0.72, -0.68), up: Z, sx: 0.12 },
	{ t: 21, focus: fixed(fly(0, 0, 0)), d: 420, dir: dir(0.42, 0.6, -0.68), up: Z, sx: 0.16 },
	{ t: 29.5, focus: fixed(fly(0, 0, 0)), d: 560, dir: dir(0.1, 0.66, -0.74), up: Z, sx: 0.14 },
	{ t: 34, focus: fixed(fly(0, 0, 0)), d: 4600, dir: dir(0, 0.66, -0.75), up: Z, sx: 0.12 },
	{ t: 41.5, focus: fixed(fly(0, 0, 0)), d: 20000, dir: dir(-0.15, 0.66, -0.72), up: Z, sx: 0.1 },
	{ t: 49.5, focus: fixed(fly(0, 0, 0)), d: 64000, dir: dir(-0.3, 0.66, -0.68), up: Z, sx: 0.08 },
	{ t: 56.5, focus: fixed(fly(9000, -60, 450)), d: 1250, dir: dir(0.86, 0.3, -0.38), up: S, sx: 0.08 },
	{ t: 68, focus: fixed(fly(-4000, -60, -1300)), d: 1250, dir: dir(0.9, 0.28, 0.3), up: S, sx: 0.08 },
	{ t: 74, focus: fixed(lane(0, 0, 0)), d: 95, dir: dir(-0.55, 0.45, -0.7), up: S, sx: 0.16 },
	{ t: 78, focus: fixed(lane(300, 0, 0)), d: 240, dir: dir(-0.72, 0.45, -0.55), up: S, sx: 0.14 },
	{ t: 84, focus: fixed(lane(5000, -200, 0)), d: 5200, dir: dir(-0.88, 0.34, -0.33), up: S, sx: 0.1 },
	{ t: 90.5, focus: fixed(MAT), d: 520, dir: over(-0.25, 0.72, -0.62), up: NORTH, sx: 0.16 },
	{ t: 96.5, focus: fixed(MAT), d: 14000, dir: over(-0.15, 0.78, -0.6), up: NORTH, sx: 0.14 },
	{ t: 107, focus: fixed(MAT), d: 5.6e5, dir: over(0, 0.82, -0.56), up: NORTH, sx: 0.12 },
	{ t: 113, focus: fixed(MAT), d: 7.5e6, dir: over(0.05, 0.86, -0.5), up: NORTH, sx: 0.14 },
	{ t: 121, focus: fixed(O), d: 2.5 * AU, dir: norm([0.1, 0.46, 0.88]), up: UP, sx: 0.12 },
	{ t: 133, focus: fixed(O), d: 2.2 * AU, dir: norm([-0.35, 0.3, 0.88]), up: UP, sx: 0.12 },
	{ t: DURATION, focus: fixed(O), d: 4.2 * AU, dir: norm([-0.6, 0.24, 0.76]), up: UP, sx: 0 }
];

const doublings = (t: number) => 9 * clamp((t - COPY[0]) / (COPY[1] - COPY[0]));
const factories = (t: number) => Math.min(FACTORIES, Math.floor(5 * Math.pow(2, doublings(t)) + 1e-6));
const year = (t: number) => (t < FILL[0] ? Y_COPY * clamp((t - COPY[0]) / (COPY[1] - COPY[0])) : mix(Y_COPY, Y_FULL, clamp((t - FILL[0]) / (FILL[1] - FILL[0]))));
const inOrbit = (t: number) => Math.min(UNITS, 1000 + PEAK * (1 - Math.exp(-Math.max(0, year(t) - Y_COPY) / TAU)));
/** Collectors laid edge to edge: one, then a thousand, a pause to look, then all */
const laid = (t: number) => (t < 98 ? Math.pow(1000, smooth(LAY[0], 95, t)) : 1000 * Math.pow(UNITS / 1000, smooth(98.5, LAY[1], t)));
const count = (n: number) => Math.round(n > 5000 ? Math.round(n / 1000) * 1000 : n).toLocaleString('en-US');
const PITCH = HEX_R * Math.sqrt(3) * 1.015, R1000 = PITCH * Math.sqrt((1000 * Math.sqrt(3)) / 2 / Math.PI), RALL = R1000 * Math.sqrt(UNITS / 1000);

export const drawHud = makeHud({
	duration: DURATION,
	captions: [
		{ a: 1.4, b: 8, title: 'Phase 1 ends like this', body: ['One workshop,', 'and the first collectors.'] },
		{ a: 9.2, b: 16.6, title: 'One thousand', body: ['Twenty to thirty years of work.', 'Now the real building starts.'] },
		{ a: 19.6, b: 28.4, title: 'One factory', body: ['The whole workshop again, with its own', 'smelter: rock goes in, collectors come out.'] },
		{ a: 30.2, b: 38.6, title: 'It builds the next one', body: ['Then both of them build,', 'and then all four.'] },
		{ a: 40.4, b: 50.4, title: 'Nine doublings', body: ['Five factories become 2,560', 'in about fifteen years.'] },
		{ a: 55, b: 68, title: 'A thousand every nine days', body: ['What took all of Phase 1, again and again:', 'a new collector every thirteen minutes.'] },
		{ a: 72.6, b: 83, title: 'Feed them', body: ['At least 3,500 tonnes must arrive', 'every day, year after year.'] },
		{ a: 89.6, b: 97.6, title: 'Side by side', body: ['Laid edge to edge above the ground,', 'this is the thousand of Phase 1.'] },
		{ a: 100, b: 113.4, title: 'And this is Phase 2', body: ['Some 740,000 collectors, together', 'about as large as the Netherlands.'] },
		{ a: 117.6, b: 126, title: 'Spread around the Sun', body: ['Kilometres apart, each one', 'is too small to see. These are dots.'] },
		{ a: 127.4, b: 137.4, title: 'And the Sun hardly notices', body: ['All of it together catches one part', 'in five trillion of the sunlight.'] }
	],
	labels: [
		{ a: 3.4, b: 8, at: () => first(430, 10, 90), text: 'The workshop' },
		{ a: 22, b: 27, at: () => fly(-54, 44, 0), text: 'Solar furnace' },
		{ a: 23, b: 28, at: () => fly(70, 4, 0), text: 'Solar film' },
		{ a: 74, b: 78.6, at: () => lane(8, 3, 0), text: 'Raw material' },
		{ a: 96, b: 105.6, at: () => add(MAT, mul(EAST, R1000 * 0.72)), text: 'Phase 1: 1,000' },
		{ a: 106.4, b: 113.8, at: () => add(MAT, mul(EAST, RALL * 0.75)), text: 'Phase 2: 740,000' },
		{ a: 122, b: 137, at: () => EARTH, text: 'Earth' }
	],
	steps: [[18, 'Build'], [29.5, 'Copy'], [70.5, 'Feed'], [86.5, 'Measure'], [115.5, 'Spread']],
	stepsOn: [17.5, 137],
	rungs: [[1, 'a person'], [1e2, 'a rocket'], [1e4, 'a town'], [1e7, 'Earth'], [4e8, 'to the Moon'], [AU, 'to the Sun']],
	cells: [
		{ value: (t) => (t < 10.5 ? '1,000' : '1,000'), name: 'collectors', a: 9, b: 17 },
		{ value: (t) => count(factories(t)), name: 'factories', a: 29.6, b: 69 },
		{ value: (t) => count(laid(t)), name: 'collectors, edge to edge', a: 90, b: 114 },
		{ value: (t) => count(inOrbit(t)), name: 'collectors in orbit', a: 116.5, b: 138 }
	],
	big: (t) => (t < 17 ? ['PHASE 1', 'Complete'] : t < 86 || t > 115.5 ? ['PHASE 2', `Year ${Math.floor(year(t))}`] : ['PHASE 2', 'To scale']),
	honesty: 'Machines at true size but closer together than planned; dots enlarged. Numbers are the middle of a wide range in the current plan, not a schedule.',
	end: { at: END, title: 'Swarm expansion', sub: 'Phase 2 of an open plan for a swarm around the Sun', open: ['Who will use the power?', 'How long does the film last?', 'Can a factory really copy itself?'], credits: 'Earth: Solar System Scope (CC BY 4.0) · Milky Way: ESO/S. Brunier (CC BY 4.0) · Sun: photosphere · Project Dyson, open plan' }
});

/** Hexagonal spiral: cell 0 in the middle, then ring by ring */
function spiral(n: number, pitch: number) {
	const out: [number, number][] = [[0, 0]], c = (s: number) => [Math.cos((s * Math.PI) / 3), Math.sin((s * Math.PI) / 3)];
	for (let ring = 1; out.length < n; ring++) for (let s = 0; s < 6 && out.length < n; s++) for (let k = 0; k < ring && out.length < n; k++) { const a = c(s), b = c(s + 1), f = k / ring; out.push([(a[0] + (b[0] - a[0]) * f) * ring * pitch, (a[1] + (b[1] - a[1]) * f) * ring * pitch]); }
	return out;
}
const tex = (f: string, srgb = true) => new T.TextureLoader().loadAsync(f).then((t) => { if (srgb) t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 8; return t; });

export async function createWorld(renderer: T.WebGLRenderer, scene: T.Scene) {
	const Sp = await createSpace(renderer, scene), { place } = Sp, r = rng(8), m4 = new T.Matrix4(), one = new T.Vector3(1, 1, 1), pv = new T.Vector3(), qi = new T.Quaternion(), sv = new T.Vector3();
	const qFlat = frame(X, S), basis = (x: V3, y: V3, z: V3) => new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(v3(x), v3(y), v3(z)));

	// ── Phase 1: a thousand collectors and their workshop ──
	const thousand = new T.Group(); thousand.quaternion.copy(qFlat); place(thousand, FIRST, -1, 20);
	const hero = collector(); hero.open(1, 1, 1, 0); thousand.add(hero.g);
	const flock = instanced(collectorLite(), 1000); thousand.add(flock.group);
	spiral(1000, 620).forEach(([x, z], i) => flock.set(Math.max(0, i - 1), m4.makeTranslation(x + (i ? (r() - 0.5) * 60 : 0), i ? (r() - 0.5) * 160 : 0, z + (i ? (r() - 0.5) * 60 : 0)))); flock.commit(999);
	const shop = DESIGNS['bom-1-4'].build(); shop.position.set(350, -10, 70); shop.rotation.set(0.2, 0.5, 0); thousand.add(shop);
	const farDots = (n: number) => { const b = new Bits(new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial(), n); return b; };
	const glints = farDots(1000); thousand.add(glints.o); const flat1000 = spiral(1000, 620);

	// ── Factories: detailed nearby, simple far away; collectors stream out behind them ──
	const works = new T.Group(); place(works, P, 15, 90); const qWork = basis(mul(S, -1), mul(Z, -1), X), qLocal = qFlat.clone().invert().multiply(qWork); works.quaternion.copy(qFlat);
	const cell = 900, spots = spiral(FACTORIES, cell).map(([x, z]) => new T.Vector3(x, (r() - 0.5) * 120, z));
	const whole = new T.Group(); foundryModules(1).forEach((m) => whole.add(m.g)); whole.quaternion.copy(qLocal); works.add(whole);
	const group = (seg: number) => { const g = new T.Group(); foundryModules(seg).forEach((m) => g.add(m.g)); return g; };
	const NEAR = 260, near = instanced(group(0.35), NEAR); works.add(near.group);
	const simple = (() => { const k = new Kit(0.3); k.box('steel', 5, 5, 220, [6, -4, 0]); k.box('white', 13, 14, 60, [0, 2, -70]); k.box('white', 18, 13, 34, [0, 4, -14]); k.cyl('white', 7.5, 26, [0, 0, -54], 'x'); k.add('silver', new T.CylinderGeometry(45, 45, 1.5, 20).rotateZ(Math.PI / 2), [48, 0, -54]); k.box('pvBig', 20, 0.6, 58, [0, 0, 37]); k.box('rad', 0.6, 40, 60, [8, -28, 10]); return new T.Group().add(k.build()); })();
	const far = instanced(simple, FACTORIES); works.add(far.group);
	const plates = instanced(collectorLite(), 2600); works.add(plates.group);
	const sparks = farDots(FACTORIES * 2); works.add(sparks.o);

	// ── Tugs ──
	const lanes = new T.Group(); lanes.quaternion.copy(basis(mul(Z, -1), S, X)); place(lanes, lane(0, 0, 0), 66, 92);
	const lead = tug(); lanes.add(lead); const NT = 700, fleet = instanced((() => { const g = tug(); return g; })(), 90), wing = (() => { const k = new Kit(0.3); k.box('pvBig', 72, 0.3, 9.4, [0, 0, -4]); k.box('white', 5, 5, 14, [0, 0, -7]); k.box('copper', 4.5, 4.5, 10, [0, 0, 8]); return new T.Group().add(k.build()); })(), many = instanced(wing, NT); lanes.add(fleet.group, many.group);
	const slots: V3[] = []; for (let i = 0; i < NT; i++) { const L = i % 14, k = Math.floor(i / 14); slots.push(i === 0 ? [0, 0, 0] : [((L % 7) - 3) * 250 + (r() - 0.5) * 60 + (L > 6 ? 125 : 0), (L > 6 ? -190 : 0) + (r() - 0.5) * 50, (k - 4) * 400 + (r() - 0.5) * 260 + L * 87]); }
	const tugDots = farDots(NT); lanes.add(tugDots.o);

	// ── Earth and the carpet ──
	const [day, night, clouds, nrm, sea] = await Promise.all([tex(new URL('../../textures/earth_day.webp', import.meta.url).href), tex(new URL('../../textures/earth_night.webp', import.meta.url).href), tex(new URL('../../textures/earth_clouds.webp', import.meta.url).href, false), tex(new URL('../../textures/earth_normal.webp', import.meta.url).href, false), tex(new URL('../../textures/earth_sea.webp', import.meta.url).href, false)]);
	const em = earthMaterial({ day, night, clouds, normal: nrm, sea }), hm = airMaterial(), globe = place(new T.Mesh(new T.SphereGeometry(1, 384, 256), em), EARTH, 84, 119, RE), air = place(new T.Mesh(new T.SphereGeometry(1, 384, 256), hm), EARTH, 84, 119, RE * 1.0132);
	{ // turn the globe so that 52.2 N, 5.4 E lies under the carpet, with north up in the picture
		const ph = ((5.4 + 180) / 360) * Math.PI * 2, la = (52.2 * Math.PI) / 180, up = new T.Vector3(-Math.cos(ph) * Math.cos(la), Math.sin(la), Math.sin(ph) * Math.cos(la)), n = new T.Vector3(0, 1, 0).addScaledVector(up, -up.y).normalize();
		const A = new T.Matrix4().makeBasis(new T.Vector3().crossVectors(n, up), up, n), B = new T.Matrix4().makeBasis(v3(cross(NORTH, EN)), v3(EN), v3(NORTH)); globe.quaternion.setFromRotationMatrix(B.multiply(A.transpose())); air.quaternion.copy(globe.quaternion); }
	const mat = new T.Group(); mat.quaternion.copy(basis(EAST, EN, mul(NORTH, -1))); place(mat, MAT, 85, 119);
	const heroM = collector(); heroM.open(1, 1, 1, 0); mat.add(heroM.g);
	const tiles = spiral(1300, PITCH).sort((p, q) => Math.hypot(...p) - Math.hypot(...q)).slice(0, 1000), laidOut = instanced(collectorLite(), 1000); mat.add(laidOut.group); tiles.forEach(([x, z], i) => i && laidOut.set(i - 1, m4.makeTranslation(x, 0, z)));
	const carpet = new T.Mesh(new T.CircleGeometry(RALL * 1.02, 128).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { R: { value: 0 }, R1: { value: R1000 }, pitch: { value: PITCH }, px: { value: 1 }, k: { value: 1 }, mark: { value: 0 } }, transparent: true, depthWrite: false, side: T.DoubleSide,
		vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec2 vQ;void main(){vQ=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);\n#include <logdepthbuf_vertex>\n}',
		fragmentShader: `#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform float R,R1,pitch,px,k,mark;varying vec2 vQ;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
#include <logdepthbuf_fragment>
float r=length(vQ);vec2 q=vQ/pitch,s=vec2(1.,1.7320508);vec4 c=floor(vec4(q,q-vec2(.5,.8660254))/s.xyxy)+.5;vec4 d=vec4(q-c.xy*s,q-(c.zw+.5)*s);vec4 b=dot(d.xy,d.xy)<dot(d.zw,d.zw)?vec4(d.xy,c.xy):vec4(d.zw,c.zw+.5);
vec2 a=abs(b.xy);float e=.5-max(a.x,dot(a,vec2(.5,.8660254)));float fine=smoothstep(.5,.12,px/pitch);
float rc=length(b.zw*s*pitch);float on=mix(smoothstep(R+px,R-px,r),step(rc,R),fine);
float seam=mix(.94,smoothstep(.004,.02,e),fine);vec3 col=vec3(.018,.055,.21)*(.86+.28*mix(.5,h(b.zw),fine))*mix(vec3(1.),vec3(.35),1.-seam);
float rim=smoothstep(px*2.6,px*1.2,abs(r-R1))*mark;col=mix(col,vec3(1.,.56,.2)*1.3,rim);float edge=smoothstep(px*2.4,px,abs(r-R))*step(R1*1.05,R);col+=vec3(.35,.5,.9)*edge*.6;
gl_FragColor=vec4(col*k,max(on,rim)*1.);}` })); carpet.renderOrder = 6; carpet.position.y = -0.4; mat.add(carpet); const cu = (carpet.material as T.ShaderMaterial).uniforms;

	// ── The ring: every collector a dot ──
	const ringG = new T.BufferGeometry(); { const a = new Float32Array(UNITS * 4), q = rng(21); for (let i = 0; i < UNITS; i++) a.set([q() * 6.283185, (q() + q() + q() - 1.5) * 0.008, (q() + q() + q() - 1.5) * 0.011, q()], i * 4); ringG.setAttribute('position', new T.BufferAttribute(new Float32Array(UNITS * 3), 3)); ringG.setAttribute('a', new T.BufferAttribute(a, 4)); }
	const ring = new T.Points(ringG, new T.ShaderMaterial({ uniforms: { cover: { value: 0 }, r0: { value: ORBIT }, time: { value: 0 }, dot: { value: 2 }, k: { value: 1 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
		vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nattribute vec4 a;uniform float cover,r0,time,dot;varying float vA;void main(){float h=a.x-time,r=r0+a.y;vA=a.w<cover?.12+.9*pow(.5+.5*sin(a.w*9000.+time*160.),24.):0.;vec3 p=vec3(cos(h)*r,a.z,-sin(h)*r);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=vA>0.?dot:0.;\n#include <logdepthbuf_vertex>\n}',
		fragmentShader: '#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform float k;varying float vA;void main(){\n#include <logdepthbuf_fragment>\nfloat r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.72,.4)*k,vA*smoothstep(1.,.1,r));}' })); ring.frustumCulled = false; ring.renderOrder = 3; place(ring, O, 84, DURATION, AU); const ru = (ring.material as T.ShaderMaterial).uniforms;
	const orbit = Sp.circle(AU, '#7fa8e8', 84), home = Sp.glow('#8fc0ff');

	const beat = (i: number) => (i < 5 ? -1 : Math.floor(Math.log2(i / 5))), parent = (i: number) => (i < 5 ? i : i - 5 * 2 ** beat(i));
	function update(t: number, view: View, camera: T.PerspectiveCamera, W: number, H: number) {
		const D = view.d, atEarth = t > 86.5 && t < 116, f = Sp.begin(t, view, camera, W, H, { swarm: 0, light: atEarth ? ES : t < 86.5 ? dir(0.25, 0.9, -0.3) : undefined, glare: 1 }), perPx = (2 * D * Math.tan((camera.fov * Math.PI) / 360)) / H;
		if (thousand.visible) { const s = Math.max(0, 1.5 * perPx); glints.begin(); if (D > 7000) flat1000.forEach(([x, z], i) => { const tw = 0.5 + 0.5 * Math.sin(i * 2.4 + t * 1.3); glints.put(x, 40, z, s, 0, 0, 0, 0.35 + tw * 0.5, 0.45 + tw * 0.5, 1.1); }); glints.end(); }
		if (works.visible) {
			const eye = v3(f.eye).sub(v3(P)).applyQuaternion(qFlat.clone().invert()), n = factories(t), b = doublings(t), rank: [number, number, T.Vector3, number][] = [];
			for (let i = 0; i < FACTORIES; i++) { const e = i < 5 ? 1 : smooth(0, 1, clamp((b - beat(i) - 0.2 * ((i * 0.618) % 1)) / 0.8)); if (e <= 0) continue; const p = i < 5 ? spots[i].clone() : spots[parent(i)].clone().lerp(spots[i], e); p.y += Math.sin(e * Math.PI) * 420; rank.push([p.distanceTo(eye), i, p, e]); }
			void n; rank.sort((a, c) => a[0] - c[0]); let a = 0, c = 0; sparks.begin(); const zoomed = smooth(3500, 12000, D);
			for (const [d, i, p, e] of rank) { if (i === 0 && D < 9000) { whole.position.copy(p); continue; } sv.setScalar(0.2 + 0.8 * e); m4.compose(p, qLocal, sv); if (a < NEAR && d < 14000) near.set(a++, m4); else far.set(c++, m4);
				const showDots = Math.max(zoomed, 0.8 * smooth(3000, 12000, d)); if (showDots > 0) { const g = 0.8 + 0.2 * Math.sin(t * 7 + i * 1.7), s = Math.max(5, 1.3 * perPx * (d / D)); sparks.put(p.x, p.y + 30, p.z, s, 0, 0, 0, 2.2 * g * showDots, 1.2 * g * showDots, 0.5 * showDots); } }
			sparks.end(); near.commit(a); far.commit(c); whole.visible = D < 9000;
			// finished collectors leave on a level behind the factories, away from the Sun
			let k = 0; if (t > 21 && D < 30000) for (const [d, i, p, e] of rank) { if (d > 16000) break; if (e < 1) continue; for (let j = 0; j < 2 && k < 2600; j++) { const u = (t * 0.045 + ((i * 0.618) % 1) + j * 0.5) % 1, s = smooth(0, 0.1, u) * (1 - smooth(0.94, 1, u)); if (s < 0.02) continue; m4.compose(pv.set(p.x + 150 + u * cell, -420 - 60 * ((i * 0.37) % 1), p.z + cell * 0.43), qi, sv.setScalar(s)); plates.set(k++, m4); } } plates.commit(k);
		}
		if (lanes.visible) { const run = (t - 74) * 26, eyeL = v3(f.eye).sub(v3(lane(0, 0, 0))).applyQuaternion(lanes.quaternion.clone().invert()); let a = 0, c = 0; tugDots.begin(); lead.position.set(0, 0, run);
			const order = slots.map((s, i) => ({ i, z: s[2] + run, d: Math.hypot(s[0] - eyeL.x, s[1] - eyeL.y, s[2] + run - eyeL.z) })).sort((p, q) => p.d - q.d); for (const o of order) { if (!o.i) continue; const s = slots[o.i]; m4.makeTranslation(s[0], s[1], o.z); if (a < 90) fleet.set(a++, m4); else many.set(c++, m4); if (o.d > 2500) tugDots.put(s[0], s[1] + 4, o.z, 1.05 * perPx, 0, 0, 0, 1.3, 1.5, 2.2); } fleet.commit(a); many.commit(c); tugDots.end(); }
		if (globe.visible) { const org = mul(add(f.eye, mul(EARTH, -1)), 1 / RE); for (const m of [em, hm]) { m.uniforms.sun.value.set(...ES); m.uniforms.org.value.set(...org); } em.uniforms.unit.value = D / RE; em.uniforms.rot.value.setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(globe.quaternion)); em.uniforms.lights.value = 0.3; }
		if (mat.visible) { const N = laid(t), show = Math.min(999, Math.max(0, Math.floor(N) - 1)); laidOut.commit(D < 40000 ? show : 0); heroM.g.visible = D < 40000; cu.R.value = R1000 * Math.sqrt(N / 1000); cu.px.value = perPx; cu.mark.value = smooth(94.6, 96, t); carpet.visible = N > 1000 || D > 8000; }
		if (ring.visible) { ru.cover.value = inOrbit(t) / UNITS; ru.time.value = t * 0.012; ru.dot.value = (H / 1080) * 2.1; ru.k.value = 0.15 * smooth(2e9, 3e10, D) * (1 - 0.3 * smooth(END, END + 2, t)); ring.visible = D > 2e9; }
		(orbit.material as T.LineBasicMaterial).opacity = 0.4 * smooth(2e10, 1.5e11, D); home.position.copy(f.rel(EARTH)); home.scale.setScalar(0.02 * home.position.length()); home.visible = t > 84 && D > 5e9;
		void one;
		return { rel: f.rel };
	}
	return { update };
}

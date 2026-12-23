/** Concept film: the Matrioshka brain (Phase 3a). Figures checked by film/concept-check.mjs. */
import * as T from 'three';
import { add, clamp, cross, mix, mul, norm, smooth, type Key, type V3, type View } from '../camera';
import { rng } from '../build';
import { DESIGNS } from '$explore/scene/models/designs';
import { Kit, M } from '$explore/scene/models/kit';
import { spider } from '$explore/scene/models/craft';
import { AU, Particles, UP, createSpace, frame, shellMesh, v3 } from './space';
import { makeHud } from './hud';

export const FPS = 30, DURATION = 148;
const END = 137;
/** Shell radii: one model's proposal (Opus). Temperatures: what sunlight allows there, not the specification's. */
const SHELLS = [{ r: 0.5, c: 321, fill: [69, 81.5], col: '#ff9a4c' }, { r: 1, c: 137, fill: [84, 89], col: '#f0553a' }, { r: 2.5, c: -18, fill: [87.5, 93], col: '#c23a5c' }, { r: 8, c: -131, fill: [92, 99], col: '#7d46b8' }, { r: 25, c: -194, fill: [97.5, 107], col: '#4558c8' }] as const;
const GAP = 0.05;

// ── Places ──
const COIL: V3 = mul(norm([-0.55, 0.03, 0.8]), 2.7 * AU), coilDir = norm([0.62, 0.12, -0.55]), coilUp = norm(cross(cross(coilDir, UP), coilDir));
const P1: V3 = mul(norm([0.42, 0.24, 0.8]), 0.5 * AU), sunward = norm(mul(P1, -1)), SX = norm(cross(UP, sunward)), SZ = cross(SX, sunward);
/** Local sheet coordinates: x along the sheet, y towards the Sun, z up the sheet */
const sheet = (x: number, y: number, z: number): V3 => add(P1, add(mul(SX, x), add(mul(sunward, y), mul(SZ, z))));
const fnd = (x: number, y: number, z: number) => sheet(90000 + x, 26000 + y, z);
const dirS = (x: number, y: number, z: number): V3 => norm(add(mul(SX, x), add(mul(sunward, y), mul(SZ, z))));
const muzzle = (x: number): V3 => add(COIL, mul(coilDir, x));
const O: V3 = [0, 0, 0], fixed = (p: V3) => () => p;

export const KEYS: Key[] = [
	{ t: 0, focus: fixed(O), d: 3.1 * AU, dir: norm([0.2, 0.34, 0.9]), up: UP, sx: 0.12 },
	{ t: 8, focus: fixed(O), d: 2.5 * AU, dir: norm([-0.1, 0.42, 0.9]), up: UP, sx: 0.12 },
	{ t: 15, focus: fixed(muzzle(-600)), d: 15500, dir: norm(add(mul(coilUp, 0.5), add(mul(coilDir, 0.45), mul(cross(coilDir, coilUp), 0.75)))), up: UP, sx: 0.1 },
	{ t: 21.5, focus: fixed(muzzle(5000)), d: 900, dir: norm(add(mul(coilUp, 0.34), add(mul(coilDir, 0.62), mul(cross(coilDir, coilUp), 0.72)))), up: UP, sx: 0.12 },
	{ t: 28.5, focus: fixed(fnd(0, 0, 0)), d: 2700, dir: dirS(0.55, 0.62, 0.42), up: SZ, sx: 0.14 },
	{ t: 36, focus: fixed(fnd(0, 0, 0)), d: 52000, dir: dirS(0.2, 0.72, 0.5), up: SZ, sx: 0.1 },
	{ t: 42.5, focus: fixed(sheet(0, 5.4, 0)), d: 18.5, dir: dirS(0.66, 0.3, 0.68), up: sunward, sx: 0.14 },
	{ t: 49, focus: fixed(sheet(0, 5, 0)), d: 17.5, dir: dirS(-0.1, 0.34, 0.93), up: sunward, sx: 0.14 },
	{ t: 56.5, focus: fixed(sheet(0, 0.4, 0)), d: 22, dir: dirS(-0.5, 0.52, 0.62), up: sunward, sx: 0.1 },
	{ t: 63.5, focus: fixed(sheet(0, 0, 0)), d: 620, dir: dirS(-0.42, 0.6, 0.6), up: norm(add(sunward, mul(SZ, 0.6))), sx: 0.1 },
	{ t: 71.5, focus: fixed(O), d: 1.95 * AU, dir: norm([0.45, 0.36, 0.82]), up: UP, sx: 0.12 },
	{ t: 82, focus: fixed(O), d: 1.8 * AU, dir: norm([0.1, 0.34, 0.94]), up: UP, sx: 0.12 },
	{ t: 91.5, focus: fixed(O), d: 8.5 * AU, dir: norm([-0.2, 0.36, 0.91]), up: UP, sx: 0.1 },
	{ t: 104, focus: fixed(O), d: 88 * AU, dir: norm([-0.5, 0.4, 0.78]), up: UP, sx: 0.12 },
	{ t: 121, focus: fixed(O), d: 80 * AU, dir: norm([-0.95, 0.32, 0.12]), up: UP, sx: 0.12 },
	{ t: 134, focus: fixed(O), d: 135 * AU, dir: norm([-0.96, 0.28, -0.04]), up: UP, sx: 0.08 },
	{ t: DURATION, focus: fixed(O), d: 210 * AU, dir: norm([-0.97, 0.26, -0.1]), up: UP, sx: 0 }
];

/** Share of shell 1 in place: the trillion tiles of the parts list, then 32 doublings */
const doublings = (t: number) => 32 * smooth(74, 81.5, t);
const covered = (t: number) => Math.min(1, Math.pow(2, doublings(t) - 32));
const pct = (x: number) => (x > 0.0995 ? `${Math.round(x * 100)}%` : `${(x * 100).toFixed(Math.min(8, Math.max(1, 1 - Math.floor(Math.log10(x * 100)))))}%`);
/** Pulse crossing the outermost shell; hours of light travel */
const PULSE = [109, 120] as const, CROSS_H = (50 * AU) / 2.99792458e8 / 3600, hours = (t: number) => CROSS_H * clamp((t - PULSE[0]) / (PULSE[1] - PULSE[0]));
const copies = (t: number) => Math.min(64, Math.pow(2, Math.floor(clamp((t - 30.2) / 0.85, 0, 6))));
const onShell = (r: number, a: number, y = 0.33): V3 => mul([Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y)], r * AU);

export const drawHud = makeHud({
	duration: DURATION,
	captions: [
		{ a: 1.4, b: 7, title: 'The Matrioshka brain', body: ['A concept, not a plan: what could', 'follow a finished swarm of collectors?'] },
		{ a: 13.5, b: 20.6, title: 'Feed', body: ['Coilguns ten kilometres long throw', 'raw material in from the asteroid belt.'] },
		{ a: 25.6, b: 35.4, title: 'Copy', body: ['A factory of 50,000 tonnes that builds', 'the next one, every 12 to 18 months.'] },
		{ a: 40.4, b: 49.6, title: 'Make', body: ['One tile: power on the sunny side,', 'computing in the middle, heat out behind.'] },
		{ a: 52, b: 62, title: 'Weave', body: ['Robots walk across the sheet', 'and lock new tiles to its edge.'] },
		{ a: 68.6, b: 74.4, title: 'A trillion tiles', body: ['The whole parts list covers one part', 'in four billion of the first shell.'] },
		{ a: 75.2, b: 82.6, title: 'Cover', body: ['So the factories must keep doubling,', 'about 32 times over.'] },
		{ a: 85, b: 103.6, title: 'Cascade', body: ['Each shell runs on the heat', 'of the one inside it.'] },
		{ a: 107.6, b: 119.8, title: 'Think, slowly', body: ['Light needs seven hours to cross it.', 'Its far sides can never be in step.'] },
		{ a: 121.6, b: 127.6, title: 'What the eye would see', body: ['The Sun goes out.'] },
		{ a: 128.2, b: 135.4, title: 'What a heat camera would see', body: ['A dull glow, wider than the orbit of Uranus.', 'Astronomers have searched for such glows.'] }
	],
	labels: [
		{ a: 3, b: 7.4, at: () => mul(norm([0.75, 0.3, 0.6]), 0.7 * AU), text: 'Swarm of Phase 2, 0.7 AU' },
		{ a: 14.4, b: 18.6, at: () => muzzle(-5300), text: 'Asteroid' },
		{ a: 19.4, b: 23, at: () => muzzle(5150), text: '10-tonne load' },
		{ a: 26.6, b: 30, at: () => fnd(0, 170, 300), text: 'Solar furnace' },
		{ a: 41, b: 47.6, at: () => sheet(1.9, 8.6, 0.6), text: 'Cells: light and heat in' },
		{ a: 41.5, b: 47.6, at: () => sheet(1.9, 6.5, 0.6), text: 'Graphite, spreads the heat' },
		{ a: 42, b: 47.6, at: () => sheet(1.9, 4.5, 0.6), text: 'Processors, 25 petaflops' },
		{ a: 42.5, b: 47.6, at: () => sheet(1.9, 2.5, 0.6), text: 'Fins: heat out' },
		{ a: 53.4, b: 58.6, at: () => sheet(-9.3, 1.4, 3.6), text: 'Weaver robot' },
		{ a: 60.5, b: 64.6, at: () => sheet(60, 62, 40), text: 'Light link' },
		...SHELLS.map((s, i) => ({ a: [77, 88, 92, 97.4, 103][i], b: [84, 91.6, 96.4, 101.4, 107.4][i], at: () => onShell(s.r, 0.75 - i * 0.1, 0.55), text: `Shell ${i + 1} · ${s.c < 0 ? '−' + -s.c : s.c} °C` })),
		{ a: 109, b: 120.4, at: (t) => { const u = clamp((t - PULSE[0]) / (PULSE[1] - PULSE[0])), p = onShell(25, 4.39), q = onShell(25, 4.39 + Math.PI, -0.33); return [mix(p[0], q[0], u), mix(p[1], q[1], u), mix(p[2], q[2], u)]; }, text: 'Signal' }
	],
	steps: [[13, 'Feed'], [25, 'Copy'], [39.8, 'Make'], [51.6, 'Weave'], [68, 'Cover'], [84.4, 'Cascade'], [107, 'Think']],
	stepsOn: [12.5, 121],
	rungs: [[1, 'a person'], [1e2, 'a rocket'], [1e4, 'a town'], [1e7, 'Earth'], [4e8, 'to the Moon'], [AU, 'to the Sun'], [30 * AU, 'to Neptune']],
	cells: [
		{ value: (t) => String(copies(t)), name: 'factories', a: 28.5, b: 37.5 },
		{ value: (t) => pct(covered(t)), name: 'of shell 1 covered', a: 69.2, b: 84 },
		{ value: (t) => doublings(t).toFixed(0), name: 'doublings', a: 74, b: 84 },
		{ value: (t) => `${hours(t).toFixed(1)} h`, name: 'since the signal left', a: 108.4, b: 121 }
	],
	big: () => ['PHASE 3A', 'Concept'],
	honesty: 'Early exploration. Shell distances are one of several proposals; sheets and signals enlarged; colours stand for heat, which the eye cannot see.',
	end: { at: END, title: 'The Matrioshka brain', sub: 'An idea the project has only begun to explore', open: ['What would it be for?', 'Shell 1 alone needs half the mass of Mercury', 'Five shells around the Sun, and daylight for Earth'], credits: 'Milky Way: ESO/S. Brunier (CC BY 4.0) · Sun: photosphere · Project Dyson, open plan' }
});

export async function createWorld(renderer: T.WebGLRenderer, scene: T.Scene) {
	const S = await createSpace(renderer, scene), { place } = S;
	// ── Feed ──
	const gun = place(DESIGNS['bom-3a-6'].build(), COIL, 8, 27); gun.quaternion.copy(frame(coilDir, coilUp));
	const slugs = new Particles(900); slugs.pts.quaternion.copy(gun.quaternion); place(slugs.pts, COIL, 8, 27);
	// ── Copy: 64 factories on a loose lattice ──
	const works: T.Object3D[] = [], q0 = frame(SX, sunward), one = DESIGNS['bom-3a-4'].build(), r1 = rng(4);
	{ const spots: V3[] = []; for (let x = -4; x < 4; x++) for (let z = -4; z < 4; z++) spots.push([(x + (z & 1) * 0.5) * 6200, (r1() - 0.5) * 3600, z * 6200]); spots.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
		spots.slice(0, 64).forEach((p, i) => { const o = i ? one.clone() : one; o.quaternion.copy(q0); works.push(place(o, i ? fnd(...p) : fnd(0, 0, 0), 22, 44)); }); }
	// ── Make: the tile in four layers ──
	const R = 2.5, hex = (k: Kit, m: 'dark' | 'steel' | 'graphite' | 'copper' | 'grey', h: number, y = 0, s = 1) => k.add(m, new T.CylinderGeometry(R * s, R * s, h, 6), [0, y, 0]);
	const tri = (x: number, z: number, lim: number) => { const a = Math.abs(z), b = Math.abs(x) * 0.866 + a * 0.5; return Math.max(a, b) < lim * 0.866; };
	const layers = [
		(() => { const k = new Kit(); hex(k, 'steel', 0.05); for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const x = j * 0.25, z = i * 0.25; if (tri(x, z, R * 0.93)) k.box('pv', 0.225, 0.03, 0.225, [x, 0.04, z], undefined, 0); } return k; })(),
		(() => { const k = new Kit(); hex(k, 'grey', 0.1); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; k.rod('copper', [0, 0.05, 0], [Math.cos(a) * 2.2, 0.06, Math.sin(a) * 2.2], 0.07); for (const f of [0.7, 1.3, 1.9]) { const c = [Math.cos(a) * f, Math.sin(a) * f], n = [-Math.sin(a), Math.cos(a)], w = f * 0.5; k.rod('copper', [c[0] - n[0] * w, 0.05, c[1] - n[1] * w], [c[0] + n[0] * w, 0.05, c[1] + n[1] * w], 0.045); } } return k; })(),
		(() => { const k = new Kit(); hex(k, 'steel', 0.08); for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const x = (j + (i & 1) * 0.5) * 0.5, z = i * 0.46; if (!tri(x, z, R * 0.86)) continue; k.box('steel', 0.36, 0.05, 0.36, [x, 0.06, z], undefined, 0.01); k.box('graphite', 0.24, 0.05, 0.24, [x, 0.1, z], undefined, 0.01); for (const s of [-1, 1]) k.box('copper', 0.04, 0.03, 0.3, [x + s * 0.15, 0.085, z], undefined, 0); if ((i + j) % 3 === 0) k.box('lampB', 0.07, 0.02, 0.07, [x, 0.135, z], undefined, 0); } return k; })(),
		(() => { const k = new Kit(); hex(k, 'steel', 0.05, 0.02, 0.98); for (let i = 0; i < 19; i++) { const z = -2.0 + i * 0.222, w = 2 * Math.min(R * 0.94 - Math.abs(z) * 0.577, R * 0.9); k.box('rad', w, 0.34, 0.03, [0, -0.17, z], undefined, 0); } for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + Math.PI / 6; k.box('white', 0.2, 0.22, 0.5, [Math.cos(a) * R * 0.84, 0, Math.sin(a) * R * 0.84], [0, -a, 0]); k.box('orange', 0.1, 0.1, 0.24, [Math.cos(a) * R * 0.85, 0.12, Math.sin(a) * R * 0.85], [0, -a, 0]); } return k; })()
	];
	const tileG = new T.Group(), parts = layers.map((k) => { const g = k.build(); tileG.add(g); return g; }), whole = new T.Group(); layers.forEach((k, i) => { const g = k.build(); g.position.y = [0.21, 0.14, 0.05, 0][i]; whole.add(g); });
	const home = new T.Group(); home.quaternion.copy(q0); place(home, P1, 36, 68); home.add(tileG);
	// ── Weave: a sheet with a hole for the new tile, robots at its edge ──
	const px = 1.5 * R * 1.02, pz = Math.sqrt(3) * R * 1.02, spots: { x: number; z: number; ring: number; at: number }[] = [], r2 = rng(12);
	for (let i = -70; i <= 70; i++) for (let j = -70; j <= 70; j++) { const x = i * px, z = (j + (i & 1) * 0.5) * pz, ring = Math.max(Math.abs(i), Math.abs(j + (i & 1) * 0.5) + Math.abs(i) / 2); if (ring > 60 || (!i && !j)) continue; spots.push({ x, z, ring, at: ring <= 1.01 ? 38 : ring < 7 ? (z + x * 0.5 > 4 && ring < 5 ? 51.2 + r2() * 5 + ring * 0.5 : 38) : 38 }); }
	whole.updateMatrixWorld(true); const bank: { m: T.InstancedMesh; l: T.Matrix4 }[] = [];
	whole.traverse((o) => { if (o instanceof T.Mesh) { const m = new T.InstancedMesh(o.geometry, o.material, spots.length); m.frustumCulled = false; m.receiveShadow = m.castShadow = true; bank.push({ m, l: o.matrixWorld.clone() }); home.add(m); } });
	const bots = [0, 1, 2, 3].map((i) => { const s = spider(); home.add(s.g); return { s, i }; });
	const links = DESIGNS['bom-3a-2'].build(); home.add(links); const linkAt = new T.Vector3(60, 62, 40); links.position.copy(linkAt); links.scale.setScalar(4);
	const beam = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: new T.Color('#7fc4ff').multiplyScalar(1.6), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); beam.frustumCulled = false; home.add(beam);
	{ const p: number[] = [], r = rng(31); for (let i = 0; i < 26; i++) { const a = r() * 7, d = 30 + r() * 200; p.push(...linkAt.toArray(), Math.cos(a) * d, 0.3, Math.sin(a) * d * 0.9); } beam.geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3)); }

	// ── Shells ──
	const shells = SHELLS.map((s, i) => { const m = shellMesh(s.col, [44, 40, 36, 32, 28][i], GAP); place(m.o, O, 66, DURATION, s.r * AU); return m; });
	const block = new T.Mesh(new T.SphereGeometry(1, 96, 64), new T.MeshBasicMaterial({ color: '#010204', transparent: true, opacity: 0, side: T.BackSide, depthWrite: false })); block.renderOrder = -5; block.frustumCulled = false; place(block, O, 96, DURATION, 25 * AU);
	const sparks = SHELLS.map((s, i) => { const n = 7000, g = new T.BufferGeometry(), p = new Float32Array(n * 3), a = new Float32Array(n), r = rng(60 + i); for (let k = 0; k < n; k++) { let y = 0; do y = r() * 2 - 1; while (Math.abs(y) < GAP * 1.2); const h = r() * 6.2832, q = Math.sqrt(1 - y * y); p.set([Math.cos(h) * q, y, Math.sin(h) * q], k * 3); a[k] = r(); }
		g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('a', new T.BufferAttribute(a, 1));
		const m = new T.ShaderMaterial({ uniforms: { cover: { value: 0 }, k: { value: 1 }, dot: { value: 2 }, time: { value: 0 }, col: { value: new T.Color(s.col).lerp(new T.Color('#fff'), 0.45) } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
			vertexShader: `#include <common>\n#include <logdepthbuf_pars_vertex>\nattribute float a;uniform float cover,dot,time;varying float vA;void main(){float t=time*(.4+a*.4);vec3 p=vec3(position.x*cos(t)-position.z*sin(t),position.y,position.x*sin(t)+position.z*cos(t));vA=a<cover?.35+.65*pow(.5+.5*sin(a*400.+time*30.),8.):0.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=vA>0.?dot:0.;\n#include <logdepthbuf_vertex>\n}`,
			fragmentShader: `#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform vec3 col;uniform float k;varying float vA;void main(){\n#include <logdepthbuf_fragment>\nfloat r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(col*k,vA*smoothstep(1.,.2,r));}` });
		const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 3; return { o: place(o, O, 66, DURATION, s.r * AU), u: m.uniforms }; });
	// light turning to heat: short strokes flying outward, taking each shell's colour as they pass it
	const NR = 5200, rg = new T.BufferGeometry(); { const p = new Float32Array(NR * 6), a = new Float32Array(NR * 4), r = rng(9); for (let i = 0; i < NR; i++) { const v = new T.Vector3(); do v.set(r() - 0.5, r() - 0.5, r() - 0.5); while (v.length() > 0.5); v.normalize(); const s = r(); for (let e = 0; e < 2; e++) { p.set(v.toArray(), (i * 2 + e) * 3); a.set([s, e], (i * 2 + e) * 2); } } rg.setAttribute('position', new T.BufferAttribute(p, 3)); rg.setAttribute('a', new T.BufferAttribute(a, 2)); }
	const rays = new T.LineSegments(rg, new T.ShaderMaterial({ uniforms: { time: { value: 0 }, k: { value: 0 }, view: { value: 1 }, done: { value: [0, 0, 0, 0, 0] }, cols: { value: SHELLS.map((s) => new T.Color(s.col)) } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
		vertexShader: `#include <common>\n#include <logdepthbuf_pars_vertex>\nattribute vec2 a;uniform float time,k,view,done[5];uniform vec3 cols[5];varying vec4 vC;void main(){float u=fract(a.x+time*.045);float r=.03*exp(u*7.6)*(1.+.07*a.y);vec3 c=vec3(1.,.93,.78);float R[5];R[0]=.5;R[1]=1.;R[2]=2.5;R[3]=8.;R[4]=25.;for(int i=0;i<5;i++)if(r>R[i])c=mix(c,cols[i]*1.3,done[i]);
float n=r/view;vC=vec4(c,k*(.15+.85*a.y)*smoothstep(.02,.07,n)*smoothstep(1.1,.35,n));gl_Position=projectionMatrix*modelViewMatrix*vec4(position*r,1.);\n#include <logdepthbuf_vertex>\n}`,
		fragmentShader: `#include <common>\n#include <logdepthbuf_pars_fragment>\nvarying vec4 vC;void main(){\n#include <logdepthbuf_fragment>\ngl_FragColor=vC;}` })); rays.frustumCulled = false; rays.renderOrder = 4; place(rays, O, 76, 124, AU);
	const ru = (rays.material as T.ShaderMaterial).uniforms;
	const orbits = [S.circle(AU), S.circle(5.2 * AU), S.circle(9.58 * AU), S.circle(19.2 * AU)];
	const pulses = new Particles(4000, true, 2.2); place(pulses.pts, O, 105, 124, AU);
	const chords = (() => { const r = rng(77), a: { a: V3; b: V3; s: number; main: boolean }[] = [{ a: onShell(25 / AU, 4.39), b: onShell(25 / AU, 4.39 + Math.PI, -0.33), s: 0, main: true }]; const pt = (R: number): V3 => { let y = 0; do y = r() * 2 - 1; while (Math.abs(y) < 0.1); const h = r() * 6.283, q = Math.sqrt(1 - y * y); return [Math.cos(h) * q * R, y * R, Math.sin(h) * q * R]; }; for (let i = 0; i < 130; i++) a.push({ a: pt([2.5, 8, 25][i % 3]), b: pt([8, 25, 25][i % 3]), s: r() * 10, main: false }); return a; })();
	const m4 = new T.Matrix4(), qI = new T.Quaternion(), one3 = new T.Vector3(1, 1, 1);

	function update(t: number, view: View, camera: T.PerspectiveCamera, W: number, H: number) {
		const eye1 = smooth(121.4, 123.4, t), ir = smooth(127.4, 129.2, t), last = 1 - 0.35 * smooth(END, END + 2, t);
		const outer = SHELLS.map((s, i) => (i ? smooth(s.fill[0], s.fill[1], t) : covered(t))), dark = outer[4] * eye1;
		const f = S.begin(t, view, camera, W, H, { swarm: 1 - smooth(68, 76, t), glare: mix(1, 0.34, smooth(66, 100, t)) * (1 - dark), sunK: 1 - dark, light: t > 9 && t < 25 ? norm(add(mul(coilUp, 0.8), add(mul(coilDir, 0.35), mul(cross(coilDir, coilUp), 0.5)))) : t > 38 && t < 66 ? dirS(mix(0.6, 0.35, smooth(49, 54, t)), mix(0.5, 0.86, smooth(49, 54, t)), 0.6) : undefined, milky: mix(0.8, 1.7, eye1) });
		const h1080 = H / 1080;
		if (slugs.pts.visible) { slugs.begin(); const P = 1.6, V = 5200; for (let n = Math.floor((t - 12) / P) - 4; n <= (t - 12) / P; n++) { const a = t - 12 - n * P; for (let k = 0; k < 40; k++) { const x = -5000 + V * (a - k * 0.012); if (x < -5000 || x > 26000) continue; slugs.put(x, 0, 0, 26 * (1 - k / 44), 0.7, 1.15, 2, 0.8 * (1 - k / 40) * smooth(4e5, 6e4, view.d)); } } slugs.end(f.px); }
		if (t > 22 && t < 44) { const n = copies(t); works.forEach((o, i) => { o.visible = i < n; if (i) { const born = 30.2 + 0.85 * Math.ceil(Math.log2(i + 1)); o.scale.multiplyScalar(0.12 + 0.88 * smooth(born - 0.1, born + 0.7, t)); } }); }
		if (home.visible) {
			const open = smooth(39, 41.5, t) * (1 - smooth(47.6, 50, t)), down = smooth(50, 52.2, t); parts.forEach((g, i) => (g.position.y = mix([0.21, 0.14, 0.05, 0][i], [8.5, 6.4, 4.4, 2.5][i] - 4.4, open))); tileG.position.y = 4.4 * (1 - down);
			const near = t < 60; let nn = 0; for (const s of spots) { const vis = t > 45 || s.ring < 0 ? (s.at > 40 ? smooth(s.at - 1, s.at, t) : 1) : 1; if (vis <= 0) continue; const y = s.at > 40 ? 5 * (1 - vis) : 0; m4.compose(new T.Vector3(s.x, y, s.z), qI, one3); for (const b of bank) b.m.setMatrixAt(nn, new T.Matrix4().multiplyMatrices(m4, b.l)); nn++; if (near && nn > 1e9) break; }
			for (const b of bank) { b.m.count = nn; b.m.instanceMatrix.needsUpdate = true; }
			bots.forEach(({ s, i }) => { const p = t * 0.55, x = [-9, 10.5, -3, 14][i] + Math.sin(p * 0.4 + i) * 1.2, z = [3.5, 6, -9, -4][i] + Math.cos(p * 0.35 + i * 2) * 1; s.g.position.set(x, 1.42, z); s.g.rotation.y = i * 1.9 + Math.sin(p * 0.3 + i) * 0.4; s.update(t * 0.7 + i, 1); });
			(beam.material as T.LineBasicMaterial).opacity = 0.5 * smooth(58.5, 60.5, t) * (0.7 + 0.3 * Math.sin(t * 9)); links.visible = beam.visible = t > 57; links.lookAt(f.rel(P1));
		}
		// shells
		const zoomed = view.d / AU;
		shells.forEach((m, i) => { const s = SHELLS[i], c = outer[i]; m.u.cover.value = c * 1.02; m.u.k.value = (i === 0 ? 2.1 : 1.7) * mix(1, 0.42, smooth(s.r * 3, s.r * 14, zoomed)) * last * (1 - eye1 * (1 - (i === 4 ? 1.35 * ir : 0.12 * ir))); if (i === 4) (m.u.col.value as T.Color).set(s.col).lerp(new T.Color('#ff6a3a'), ir); m.o.visible &&= c > 0;
			const k = sparks[i]; k.u.cover.value = i ? c : Math.max(0.0035, Math.pow(c, 0.16) * (t > 74 ? 1 : 0)); k.u.time.value = t * 0.03 / Math.sqrt(s.r); k.u.dot.value = 2.4 * h1080; k.u.k.value = (i ? 0.8 : mix(2.2, 0.9, smooth(75, 81, t))) * (1 - eye1) * smooth(s.r * 60, s.r * 8, zoomed); k.o.visible &&= c > 0 && view.d > 2e9; });
		(block.material as T.MeshBasicMaterial).opacity = outer[4] * mix(0.35, 0.94, eye1);
		if (rays.visible) { ru.time.value = t; ru.k.value = 0.75 * smooth(76, 82, t) * (1 - smooth(106, 109, t)); ru.view.value = zoomed * 0.62; ru.done.value = outer; }
		[1, 5.2, 9.58, 19.2].forEach((r, i) => ((orbits[i].material as T.LineBasicMaterial).opacity = 0.42 * smooth(82, 86, t) * (1 - eye1) * smooth(r * 0.8, r * 2, zoomed) * smooth(r * 90, r * 20, zoomed)));
		if (pulses.pts.visible) { pulses.begin(); const sp = 50 / (PULSE[1] - PULSE[0]), fade = smooth(106.5, 109, t) * (1 - eye1);
			for (const c of chords) { const d = Math.hypot(c.b[0] - c.a[0], c.b[1] - c.a[1], c.b[2] - c.a[2]), run = d / sp, a = c.main ? t - PULSE[0] : (t + c.s) % (run + 1.5); for (let k = 0; k < (c.main ? 90 : 16); k++) { const u = (a - k * (c.main ? 0.035 : 0.05)) / run; if (u < 0 || u > 1) continue; const q = 1 - k / (c.main ? 90 : 16); pulses.put(mix(c.a[0], c.b[0], u), mix(c.a[1], c.b[1], u), mix(c.a[2], c.b[2], u), c.main ? 0.8 * q + 0.15 : 0.3 * q, c.main ? 2.4 : 0.55, c.main ? 1.9 : 0.8, 1.3, fade * q * (c.main ? 0.28 : 0.5)); } } pulses.end(f.px); }
		return { rel: f.rel };
	}
	void v3; void M;
	return { update };
}

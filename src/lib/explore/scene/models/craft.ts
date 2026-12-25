/** Spacecraft and robots shared by the explorer and the film. All in metres. */
import * as T from 'three';
import { Kit, Limb, M, mix, smooth, type V3 } from './kit';

/** Sealed canister for feed or product, standing on its base: 1.1 m across, 1.5 m tall. */
export function canister(band: 'orange' | 'lampB' | 'copper' = 'orange', seg = 1) {
	const k = new Kit(seg);
	k.lathe('white', [[0, 0], [0.42, 0], [0.5, 0.08], [0.5, 1.3], [0.42, 1.4], [0, 1.4]], [0, 0, 0]);
	for (const y of [0.12, 0.7, 1.28]) k.ring('steel', 0.505, 0.03, [0, y, 0]);
	k.cyl(band, 0.512, 0.13, [0, 1, 0]);
	k.cyl('dark', 0.3, 0.08, [0, 1.43, 0]); k.ring('orange', 0.2, 0.025, [0, 1.5, 0]);
	for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; k.box('steel', 0.06, 1.3, 0.06, [Math.cos(a) * 0.53, 0.7, Math.sin(a) * 0.53]); }
	return k.build();
}

/** Drawn 4.5 m long; the specification says 3-3.5 m stowed, so scale the group by this. */
export const MINER_SCALE = 3.3 / 4.5;
/** Mining robot, 3 t: opposed cutting drums under a sealed hood, six gripping feet. Moves along +z. */
export function miner() {
	const g = new T.Group(), k = new Kit();
	k.box('white', 2.0, 0.62, 2.7, [0, 1.05, -0.3], [0, 0, 0], 0.14); k.box('dark', 2.08, 0.16, 2.8, [0, 0.78, -0.3]);
	k.box('orange', 2.04, 0.1, 0.5, [0, 1.3, 0.75]); k.box('foil', 1.5, 0.3, 1.9, [0, 0.6, -0.4]);
	// canister dock and feed duct
	k.ring('steel', 0.62, 0.05, [0, 1.42, -0.55]); k.cyl('dark', 0.6, 0.1, [0, 1.38, -0.55]);
	k.pipe('steel', [[0, 0.9, 1.6], [0, 1.6, 1.25], [0, 1.95, 0.6], [0, 1.9, 0.2]], 0.17); k.cyl('orange', 0.21, 0.12, [0, 1.75, 0.98], 'z');
	// tether reel
	k.cyl('rubber', 0.36, 0.6, [0, 1.62, -1.45], 'x'); for (const s of [-1, 1]) { k.cyl('steel', 0.46, 0.05, [s * 0.33, 1.62, -1.45], 'x'); k.box('steel', 0.06, 0.5, 0.2, [s * 0.4, 1.45, -1.45]); }
	// radiators
	for (const s of [-1, 1]) { k.box('rad', 0.05, 1.0, 1.7, [s * 1.28, 1.72, -0.5], [0, 0, -s * 0.32], 0.01); k.rod('steel', [s * 0.95, 1.3, -1], [s * 1.2, 1.5, -1], 0.03); k.rod('steel', [s * 0.95, 1.3, 0], [s * 1.2, 1.5, 0], 0.03); }
	// winches
	for (const x of [-1, 1]) for (const z of [-1.55, 0.95]) { k.cyl('graphite', 0.13, 0.26, [x * 0.98, 0.98, z], 'x'); k.cyl('copper', 0.09, 0.3, [x * 0.98, 0.98, z], 'x'); }
	// sensor mast
	k.cyl('steel', 0.045, 1.1, [0.72, 1.9, 0.65]); k.box('white', 0.44, 0.24, 0.26, [0.72, 2.5, 0.7]); for (const x of [0.6, 0.84]) { k.cyl('graphite', 0.075, 0.1, [x, 2.5, 0.86], 'z'); } k.box('lampA', 0.1, 0.05, 0.1, [0.72, 2.66, 0.66], undefined, 0);
	k.cyl('steel', 0.02, 0.9, [-0.75, 1.8, -1.2]); k.ball('lampG', 0.035, [-0.75, 2.26, -1.2]);
	// drum yoke and hood
	for (const s of [-1, 1]) { k.box('white', 0.12, 0.75, 1.75, [s * 1.12, 0.62, 1.95], undefined, 0.05); k.box('haz', 0.13, 0.12, 1.75, [s * 1.125, 0.98, 1.95], undefined, 0.02); k.rod('steel', [s * 0.8, 1.1, 0.9], [s * 1.08, 0.9, 1.5], 0.07); k.cyl('steel', 0.16, 0.1, [s * 1.2, 0.42, 1.53], 'x'); k.cyl('steel', 0.16, 0.1, [s * 1.2, 0.42, 2.4], 'x'); }
	k.box('steel', 2.36, 0.07, 0.07, [0, 1.02, 2.82]); k.box('steel', 2.36, 0.07, 0.07, [0, 1.02, 1.1]); for (const z of [1.1, 2.82]) k.box('rubber', 2.3, 0.3, 0.05, [0, 0.12, z], undefined, 0.01);
	k.box('glass', 2.2, 0.03, 1.7, [0, 1.02, 1.96], undefined, 0); k.box('glass', 2.2, 0.8, 0.03, [0, 0.6, 2.83], undefined, 0);
	for (const x of [-0.7, 0.7]) k.box('lampW', 0.24, 0.05, 0.1, [x, 1.0, 2.7], undefined, 0);
	g.add(k.build());
	const drum = (dir: number) => {
		const d = new Kit(); d.cyl('steel', 0.3, 2.04, [0, 0, 0], 'x'); for (const x of [-1, -0.34, 0.34, 1]) d.cyl('dark', 0.36, 0.05, [x, 0, 0], 'x');
		for (let i = 0; i < 44; i++) { const a = i * 0.62 * dir, x = -0.96 + (i / 43) * 1.92; d.box('steel', 0.1, 0.16, 0.07, [x, Math.cos(a) * 0.36, Math.sin(a) * 0.36], [a + 0.35 * dir, 0, 0], 0.015); d.box('copper', 0.1, 0.05, 0.05, [x, Math.cos(a) * 0.44, Math.sin(a) * 0.44], [a, 0, 0], 0.01); }
		return d.build();
	};
	const d1 = drum(1), d2 = drum(-1); d1.position.set(0, 0.36, 1.53); d2.position.set(0, 0.36, 2.4); g.add(d1, d2);
	const foot = () => { const f = new Kit(); f.cyl('graphite', 0.19, 0.07, [0, 0.03, 0], 'y', 0.13); f.cyl('orange', 0.1, 0.06, [0, 0.1, 0]); for (let i = 0; i < 8; i++) { const a = i * 0.785; f.rod('steel', [Math.cos(a) * 0.15, 0.04, Math.sin(a) * 0.15], [Math.cos(a) * 0.29, -0.09, Math.sin(a) * 0.29], 0.013, 5); } const o = f.build(); g.add(o); return o; };
	const legs = [-1.25, -0.25, 0.75].flatMap((z, i) => [-1, 1].map((s) => ({ s, z, ph: ((i + (s > 0 ? 1 : 0)) % 2) * 0.5, l: new Limb(g, 2.3, 0.1, 'white', 'steel', foot()) })));
	const h = new T.Vector3(), f = new T.Vector3(), b = new T.Vector3();
	return { g, dock: [0, 1.44, -0.55] as V3, /** z = distance walked in metres */ update(z: number, t: number, ground: (x: number, z: number) => number) {
		d1.rotation.x = t * 1.5; d2.rotation.x = -t * 1.5;
		for (const L of legs) { const st = 0.55, c = z / st + L.ph, c0 = Math.floor(c), u = c - c0, sw = smooth(0.55, 1, u), fz = (c0 - L.ph + sw + 0.1) * st - z + st * 0.2, x = L.s * 1.95; h.set(L.s * 1.02, 0.95, L.z); f.set(x, ground(x, L.z + fz) + 0.05 + Math.sin(sw * Math.PI) * 0.22, L.z + fz); b.set(L.s * 0.45, 1, 0).normalize(); L.l.set(h, f, b); }
	} };
}

/** Electric tug, 36 m long, wings 80 m tip to tip. Flies towards +z. */
export function tug(cargo = true) {
	const g = new T.Group(), k = new Kit();
	k.truss('steel', [0, 0, -11], [0, 0, 14], 2.2, 0.06);
	// propulsion
	k.box('white', 5, 5, 1.6, [0, 0, -12.2]); k.box('dark', 5.3, 5.3, 0.4, [0, 0, -13.1]);
	for (const x of [-1.45, 1.45]) for (const y of [-1.45, 1.45]) k.thruster(0.95, [x, y, -13.9]);
	for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + 0.785; k.ball('foil', 1.35, [Math.cos(a) * 2.5, Math.sin(a) * 2.5, -8.5], [1, 1, 1.35]); k.rod('steel', [Math.cos(a) * 1, Math.sin(a) * 1, -8.5], [Math.cos(a) * 2, Math.sin(a) * 2, -8.5], 0.07); }
	// bus
	k.box('white', 3.4, 3.4, 4, [0, 0, -4]); k.box('foil', 3.0, 3.0, 1.2, [0, 0, -1.2]); k.box('orange', 3.46, 0.5, 1, [0, 0.9, -3.4]);
	k.lathe('white', [[0.1, 0], [0.9, 0.18], [1.5, 0.6], [1.55, 0.62], [0.9, 0.12], [0.1, -0.06]], [0, 2.5, -3.2], [0.5, 0, 0]); k.rod('steel', [0, 1.6, -3.6], [0, 2.5, -3.3], 0.07);
	// radiators, edge on to the wings
	for (const s of [-1, 1]) { k.box('rad', 0.09, 5.2, 8, [0, s * 4.6, 2.2], undefined, 0.02); k.rod('steel', [0, s * 1, 2.2], [0, s * 2.2, 2.2], 0.12); }
	// nose: docking ring and lights
	k.cyl('white', 1.7, 1.4, [0, 0, 14.6], 'z', 1.4); k.ring('steel', 1.35, 0.14, [0, 0, 15.4], 'z'); k.cyl('graphite', 1.1, 0.2, [0, 0, 15.3], 'z');
	for (const s of [-1, 1]) { k.box('lampW', 0.3, 0.16, 0.1, [s * 1.3, 1.1, 14.4], undefined, 0); }
	k.ball('lampA', 0.1, [0, 1.35, 9]); k.ball('lampG', 0.1, [1.3, 0, 13.8]);
	// wings
	for (const s of [-1, 1]) { k.rod('steel', [s * 1.7, 0, -4], [s * 5, 0, -4], 0.16); k.wing('pv', [s * 22, 0, -4], [1, 0, 0], [0, 0, 1], 34, 9.4, 9); }
	g.add(k.build());
	if (cargo) { const c = canister('copper', 0.6); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const a = (j * Math.PI) / 2, o = c.clone(); const p = new T.Group(); p.rotation.z = a; o.position.set(0, 1.35, 5 + i * 1.7); p.add(o); g.add(p); } }
	return g;
}

/** Prospecting scout: a 3 m bus, two wings, radar mast. */
export function scout() {
	const k = new Kit(); k.box('foil', 2, 1.8, 2.6, [0, 0, 0]); k.box('white', 2.1, 0.5, 2.7, [0, 0.8, 0]);
	for (const s of [-1, 1]) { k.rod('steel', [s, 0, 0], [s * 2, 0, 0], 0.06); k.wing('pv', [s * 6, 0, 0], [1, 0, 0], [0, 0, 1], 8, 2.6, 5); }
	k.lathe('white', [[0.05, 0], [0.7, 0.2], [1.1, 0.5], [0.7, 0.15], [0.05, -0.05]], [0, 1.4, -0.6], [0.4, 0, 0]); k.cyl('graphite', 0.35, 0.7, [0.3, -1.2, 0.5]); k.cyl('steel', 0.42, 0.1, [0.3, -1.5, 0.5]); k.thruster(0.4, [0, 0, -1.6]);
	return k.build();
}

/** Assembly robot ("spider"): six limbs, two of them arms. About 5 m across at full reach. */
export function spider() {
	const g = new T.Group(), k = new Kit();
	k.add('white', new T.CylinderGeometry(0.72, 0.86, 0.5, 6)); k.add('dark', new T.CylinderGeometry(0.88, 0.88, 0.1, 6), [0, -0.22, 0]); k.add('orange', new T.CylinderGeometry(0.735, 0.76, 0.1, 6), [0, 0.13, 0]);
	k.cyl('steel', 0.34, 0.24, [0, 0.34, 0]); k.box('rad', 1.2, 0.04, 0.8, [0, 0.62, -0.55], [0.3, 0, 0], 0.01); k.box('white', 0.5, 0.26, 0.3, [0, 0.42, 0.45]); for (const x of [-0.14, 0.14]) k.cyl('graphite', 0.075, 0.08, [x, 0.42, 0.63], 'z');
	k.box('lampW', 0.34, 0.05, 0.05, [0, 0.27, 0.68], undefined, 0); k.ball('lampA', 0.05, [0, 0.66, -0.1]);
	g.add(k.build());
	const claw = () => { const c = new Kit(); c.cyl('orange', 0.11, 0.12, [0, 0, 0]); for (const s of [-1, 1]) c.box('steel', 0.05, 0.3, 0.1, [s * 0.09, -0.17, 0], [0, 0, s * 0.2]); const o = c.build(); g.add(o); return o; };
	const L = Array.from({ length: 6 }, (_, i) => ({ a: (i * Math.PI) / 3 + Math.PI / 6, l: new Limb(g, i === 1 || i === 2 ? 3.6 : 2.7, 0.085, 'white', 'steel', claw()) }));
	const h = new T.Vector3(), f = new T.Vector3(), b = new T.Vector3(0, 1, 0);
	/** Arms are limbs 1 and 2 (towards +z). `reach` gives their targets in local metres. */
	return { g, update(t: number, seed: number, reach?: [V3, V3]) { L.forEach(({ a, l }, i) => { h.set(Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72); if (reach && (i === 1 || i === 2)) f.set(...reach[i - 1]); else { const w = Math.sin(t * 1.3 + i * 2.1 + seed); f.set(Math.cos(a) * 1.75, -0.95 + 0.12 * Math.max(0, w), Math.sin(a) * 1.75); } l.set(h, f, b); }); } };
}

/** 50,000 m² hexagonal collector: 277 m corner to corner. */
export const HEX_R = Math.sqrt((2 * 5e4) / (3 * Math.sqrt(3)));
const T30 = Math.tan(Math.PI / 6), HUB = 6;
/** Hub plus six cassettes; booms run out first, then the film unrolls between them. */
export function collector() {
	const g = new T.Group(), k = new Kit(), AP = HEX_R * Math.cos(Math.PI / 6);
	k.add('white', new T.CylinderGeometry(4.2, 4.6, 2.4, 6), [0, -0.6, 0]); k.add('dark', new T.CylinderGeometry(4.75, 4.75, 0.4, 6), [0, -1.5, 0]); k.add('foil', new T.CylinderGeometry(3.4, 3.0, 1.4, 6), [0, -2.4, 0]);
	k.cyl('steel', 1.6, 0.5, [0, 0.8, 0]); k.ring('orange', 1.6, 0.12, [0, 1.05, 0]); k.cyl('graphite', 1.2, 0.2, [0, 1.05, 0]);
	for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; k.ball('lampA', 0.14, [Math.cos(a) * 3.9, 0.75, Math.sin(a) * 3.9]); }
	k.lathe('white', [[0.05, 0], [0.8, -0.2], [1.3, -0.6], [0.8, -0.12], [0.05, 0.05]], [1.4, -3.9, 0]);
	g.add(k.build());
	const cass: T.Group[] = [];
	for (let i = 0; i < 6; i++) { const c = new Kit(); c.box('white', 2.6, 1.5, 5.0, [5.7, -0.3, 0]); c.box('foil', 1.9, 1.2, 4.4, [6.4, -0.35, 0]); c.cyl('pv', 0.55, 4.9, [7.2, 0.15, 0], 'z'); for (const s of [-1, 1]) { c.cyl('steel', 0.62, 0.12, [7.2, 0.15, s * 2.5], 'z'); c.box('orange', 1.4, 0.25, 0.2, [5.6, 0.55, s * 2.1]); } c.ball('lampG', 0.1, [4.7, 0.6, 0]); const o = c.build(); const p = new T.Group(); p.rotation.y = (-i * Math.PI) / 3; p.add(o); g.add(p); cass.push(o); }
	const N = 40, P: number[] = [], I: number[] = [];
	for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) { P.push(HUB + ((AP - HUB) * y) / N, 0, (x / N) * 2 - 1); if (x < N && y < N) { const q = y * (N + 1) + x; I.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1); } }
	const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); sg.setIndex(I); sg.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
	const U = { front: { value: 0 }, wob: { value: 0 }, tm: { value: 0 }, live: { value: 0 } };
	const film = sheetMaterial(U);
	const films: T.Mesh[] = [];
	const sheets = cass.map((_, i) => { const p = new T.Group(); p.rotation.y = (-i * Math.PI) / 3; const m = new T.Mesh(sg, film); m.frustumCulled = false; m.receiveShadow = true; const roll = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 20).rotateX(Math.PI / 2), M.pv); films.push(m); p.add(m, roll); g.add(p); return roll; });
	const booms = cass.map((_, i) => { const p = new T.Group(); p.rotation.y = (-i * Math.PI) / 3 + Math.PI / 6; const b = new T.Mesh(new T.CylinderGeometry(0.34, 0.45, 1, 10).rotateZ(-Math.PI / 2).translate(0.5, 0, 0), M.white); b.position.y = 0.35; b.castShadow = true; const tip = new Kit(); tip.box('orange', 1.2, 0.7, 0.9, [0, 0, 0]); tip.ball('lampA', 0.3, [0.7, 0.3, 0]); const o = tip.build(); p.add(b, o); g.add(p); return { b, o }; });
	return { g, cass, /** boom and film are 0..1; live lights the power lines */ open(boom: number, sheet: number, live: number, t: number) {
		booms.forEach(({ b, o }) => { const l = 4 + (HEX_R - 4) * boom; b.scale.x = l; b.visible = o.visible = boom > 0.001; o.position.set(l, 0.35, 0); });
		const f = HUB + 1.2 + (AP - HUB - 1.2) * sheet; U.front.value = f; U.tm.value = t; U.wob.value = Math.sin(Math.min(1, sheet) * Math.PI) * 1.1 + 0.05; U.live.value = live;
		films.forEach((m) => (m.visible = sheet > 0.001)); sheets.forEach((r) => { r.visible = sheet > 0.001 && sheet < 0.999; const w = mix(1.15, 0.22, sheet); r.scale.set(w, w, f * T30 * 2); r.position.set(f, 0.2, 0); r.rotation.z = -sheet * 60; });
	} };
}
/** Solar film: zones of cells with gold bus lines; each zone sits at a slightly different tilt, so they glint apart. */
function sheetMaterial(U: Record<string, T.IUniform>) {
	const m = new T.MeshStandardMaterial({ color: '#2546a6', metalness: 0.35, roughness: 0.28, side: T.DoubleSide });
	m.onBeforeCompile = (s) => {
		Object.assign(s.uniforms, U);
		s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float front,wob,tm;varying vec3 vO;')
			.replace('#include <beginnormal_vertex>', `float rr=min(position.x,front),hw=rr*${T30.toFixed(6)};float ph=rr*.16-tm*2.6,am=wob*smoothstep(6.,30.,rr)*(1.-position.z*position.z*.8);float dy=cos(ph)*.16*am;vec3 objectNormal=normalize(vec3(-dy,1.,sin(position.z*5.+rr*.05)*.05*wob));`)
			.replace('#include <begin_vertex>', 'vec3 transformed=vec3(rr,sin(ph)*am,position.z*hw);vO=transformed;');
		s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float live,front,tm;varying vec3 vO;${NOISE2}`)
			.replace('#include <color_fragment>', SHEET_COLOR.replace('LIVE', 'live')).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor*=.7+.7*zh;')
			.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal+(vec3(h31(vec3(zi,1.)),h31(vec3(zi,4.)),h31(vec3(zi,8.)))-.5)*.07*(1.-smoothstep(.3,1.,zw)));')
			.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.62,.22)*pulse;');
	};
	return m;
}
const NOISE2 = 'float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}';
/** zone grid 14.4 × 11 m with cells inside; bus lines converge on the hub */
const SHEET_COLOR = `#include <color_fragment>
vec2 zq=vec2(vO.x/14.4,vO.z/11.);vec2 zi=floor(zq),zf=fract(zq);float zw=max(fwidth(zq.x),fwidth(zq.y)),zh=h31(vec3(zi,2.));vec2 ze=min(zf,1.-zf)*vec2(14.4,11.);
float bus=1.-smoothstep(.18,.24+zw*13.,min(ze.x,ze.y));float bk=1.-smoothstep(.05,.4,zw);
vec2 cq=vO.xz/1.2;float cw=max(fwidth(cq.x),fwidth(cq.y));vec2 cf=fract(cq);float cl=(1.-smoothstep(.02,.05+cw,min(min(cf.x,1.-cf.x),min(cf.y,1.-cf.y))))*(1.-smoothstep(.15,.5,cw));
diffuseColor.rgb*=.62+.85*zh;diffuseColor.rgb*=1.-.45*cl;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.6,.3),bus*bk*.75);
if(!gl_FrontFacing)diffuseColor.rgb=vec3(.62,.6,.55);
float ax=abs(vO.z);float pulse=(1.-smoothstep(.25,.6+fwidth(ax),ze.y))*bk*LIVE*(.1+.75*pow(.5+.5*sin(vO.x*.09+tm*5.),6.));`;

/** Same collector as one light mesh for instancing. */
export function collectorLite() {
	const g = new T.Group(), AP = HEX_R * Math.cos(Math.PI / 6), k = new Kit(0.5);
	k.add('white', new T.CylinderGeometry(6, 6, 3, 6), [0, -1, 0]); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + Math.PI / 6; k.rod('steel', [Math.cos(a) * 5, 0.6, Math.sin(a) * 5], [Math.cos(a) * HEX_R, 0.6, Math.sin(a) * HEX_R], 0.55, 5); }
	g.add(k.build());
	const U = { tm: { value: 0 }, live: { value: 0 } };
	const m = new T.MeshStandardMaterial({ color: '#2546a6', metalness: 0.35, roughness: 0.28, side: T.DoubleSide });
	m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=vec3(uv.x,0.,uv.y);');
		s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float live,tm;varying vec3 vO;${NOISE2}`).replace('#include <color_fragment>', SHEET_COLOR.replace('LIVE', '0.')).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor*=.7+.7*zh;'); };
	// uv = place within the sector (outward, sideways); worked out here because a corner lies on the border of two sectors
	const P: number[] = [], Q: number[] = [], pt = (r: number, a: number) => [Math.cos(a) * r, 0, Math.sin(a) * r];
	for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 - Math.PI / 6, b = a + Math.PI / 3; for (const [r0, r1] of [[0, 0.5], [0.5, 1]]) { const p = [pt(r0 * HEX_R, a), pt(r0 * HEX_R, b), pt(r1 * HEX_R, a), pt(r1 * HEX_R, b)]; P.push(...p[0], ...p[1], ...p[2], ...p[1], ...p[3], ...p[2]); const q = [[r0, -1], [r0, 1], [r1, -1], [r1, 1]].map(([r, s]) => [r * AP, (s * r * HEX_R) / 2]); Q.push(...q[0], ...q[1], ...q[2], ...q[1], ...q[3], ...q[2]); } }
	const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); sg.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); sg.setAttribute('uv', new T.Float32BufferAttribute(Q, 2)); g.add(new T.Mesh(sg, m));
	return g;
}

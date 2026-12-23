/**
 * One design per BOM item, in metres, built from the same parts as the film (kit.ts, craft.ts,
 * stations.ts). Sizes, quantities and variants live in core/models.ts; `size` here is what the
 * geometry was drawn at, and buildElement scales it to the size the models propose.
 *
 * Orientation: +y is up on a surface and towards the Sun for sheets; craft fly along +z.
 * Beyond ~10 km a thin member drawn to scale would vanish, so those designs are drawn on a
 * 100-unit frame with thicker coils and booms and say so in `note`.
 */
import * as T from 'three';
import { HEX_R, canister, collector, miner, scout, spider, tug } from './craft';
import { Kit, M, type Mat, type V3 } from './kit';
import { TY, breech, digger, foundryModules, hauler, melterRotor, oreDrum, packHall, pallet, plantHall, plantYard, trussBay } from './stations';

export type Callout = [label: string, at: V3];
export interface Detail {
	label: string;
	build: () => T.Object3D;
}
export interface Design {
	/** Characteristic size of the geometry as drawn (same meaning as ModelParams.size) */
	size: number;
	build: () => T.Object3D;
	callouts: Callout[];
	/** Close-up of a part that is too small to see on the whole */
	detail?: Detail;
	/** What is not to scale */
	note?: string;
}

const PI = Math.PI;
const grp = (...o: T.Object3D[]) => new T.Group().add(...o);
const at = <O extends T.Object3D>(o: O, p: V3, r: V3 = [0, 0, 0], s = 1): O => {
	o.position.set(...p);
	o.rotation.set(...r);
	o.scale.setScalar(s);
	return o;
};
const kit = (f: (k: Kit) => void, seg = 1) => {
	const k = new Kit(seg);
	f(k);
	return k.build();
};
const ringOf = (n: number, f: (a: number, i: number) => void) => {
	for (let i = 0; i < n; i++) f((i / n) * 2 * PI, i);
};
const polar = (r: number, a: number, y = 0): V3 => [Math.cos(a) * r, y, Math.sin(a) * r];
const THICK = 'Coils, booms and rims are drawn thicker than true; at this size they would be too thin to see.';

/** Sheet of separate panels filling an n-gon of corner radius R (n = 48 for a disc). */
function sheet(k: Kit, m: Mat, R: number, rows: number, n = 6, y = 0, gap = 0.04, r0 = 0) {
	const w = PI / n, ap = R * Math.cos(w), T0 = Math.tan(w);
	for (let s = 0; s < n; s++) {
		const P: number[] = [], a = (s / n) * 2 * PI + (n === 6 ? 0 : w);
		const put = (r: number, t: number) => P.push(Math.cos(a) * r - Math.sin(a) * t, y, Math.sin(a) * r + Math.cos(a) * t);
		for (let i = 0; i < rows; i++) {
			const u0 = r0 + ((ap - r0) * (i + gap)) / rows, u1 = r0 + ((ap - r0) * (i + 1 - gap)) / rows;
			const cols = n === 6 ? i + 1 + Math.round((r0 / (ap - r0)) * rows) : 1;
			for (let c = 0; c < cols; c++) {
				const f0 = ((c + gap) / cols) * 2 - 1, f1 = ((c + 1 - gap) / cols) * 2 - 1;
				const q: [number, number][] = [[u0, f0 * u0 * T0], [u0, f1 * u0 * T0], [u1, f1 * u1 * T0], [u1, f0 * u1 * T0]];
				for (const j of [0, 1, 2, 0, 2, 3]) put(...q[j]);
			}
		}
		const g = new T.BufferGeometry();
		g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
		g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
		k.add(m, g);
	}
}
/** Straight rim and spokes of a hexagon */
function hexFrame(k: Kit, m: Mat, R: number, r: number, y = 0, spokes = true) {
	ringOf(6, (a) => {
		const p = polar(R, a + PI / 6, y);
		k.rod(m, p, polar(R, a + PI / 2, y), r, 8);
		if (spokes) k.rod(m, [0, y, 0], p, r, 8);
	});
}
/** Irregular boulder */
function boulder(R: number, y = 0.8) {
	const g = new T.IcosahedronGeometry(R, 12), p = g.attributes.position, v = new T.Vector3();
	for (let i = 0; i < p.count; i++) {
		v.fromBufferAttribute(p, i).divideScalar(R);
		const h = 1 + 0.13 * Math.sin(v.x * 5 + 1) * Math.cos(v.y * 4) + 0.07 * Math.sin(v.z * 11 + v.x * 6) + 0.03 * Math.sin(v.y * 23 + v.z * 17);
		p.setXYZ(i, v.x * h * R, v.y * h * R * y, v.z * h * R * 0.9);
	}
	g.computeVertexNormals();
	return g;
}
const glow = (color: string, opacity: number, blend = T.AdditiveBlending) => new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: T.DoubleSide, blending: blend });
/** Magnetic field lines and plumes: drawn, but not counted as structure */
function aura<O extends T.Object3D>(o: O): O {
	o.traverse((c) => (c.userData.aura = true));
	return o;
}
function fieldLines(R: number, funnel: boolean) {
	const P: number[] = [];
	for (let k = 0; k < 16; k++) {
		const phi = (k / 16) * 2 * PI, sc = k % 2 ? 1.2 : 1.7;
		let q: V3 | null = null;
		for (let i = 0; i <= 48; i++) {
			const t = -1 + i / 24, th = (0.08 + (0.84 * i) / 48) * PI, s = Math.sin(th) ** 2;
			const r = funnel ? R * sc * (0.3 + 1.1 * t * t) : R * sc * s, y = funnel ? t * R * 1.5 : R * sc * s * Math.cos(th) * 1.4;
			const p: V3 = [Math.cos(phi) * r, y, Math.sin(phi) * r];
			if (q) P.push(...q, ...p);
			q = p;
		}
	}
	const g = new T.BufferGeometry();
	g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
	return aura(new T.LineSegments(g, new T.LineBasicMaterial({ color: '#6fb7ff', transparent: true, opacity: 0.35, blending: T.AdditiveBlending, depthWrite: false })));
}
/** Exhaust as a cone that fades out along its length */
const plume = (pts: [number, number][], color: string, r: V3 = [0, 0, 0], p: V3 = [0, 0, 0]) => {
	const g = new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), 48), y1 = pts[pts.length - 1][1], q = g.attributes.position;
	g.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: q.count * 3 }, (_, i) => (1 - q.getY(Math.floor(i / 3)) / y1) ** 1.5), 3));
	const m = glow(color, 0.32);
	m.vertexColors = true;
	return aura(at(new T.Mesh(g, m), p, r));
};
const smallTug = () => {
	const k = new Kit(0.7);
	k.box('white', 3, 2.4, 4, [0, 0, 0]); k.box('orange', 3.04, 0.4, 1, [0, 0.5, 0.8]);
	for (const x of [-1, 1]) { k.wing('pv', [x * 5.2, 0, -0.5], [1, 0, 0], [0, 0, 1], 6.5, 2.4, 3); k.box('graphite', 0.5, 0.5, 0.5, [x * 1.5, -0.6, 1.6]); }
	k.thruster(0.5, [0, 0, -2.3]); k.ball('lampA', 0.14, [0, 1.35, 0]);
	for (const x of [-1, 1]) k.rod('steel', [x, -0.6, 1.8], [x * 0.7, -1.2, 4], 0.1);
	return k.build();
};

// ── Phase 0 ────────────────────────────────────────────────────────────────
const scoutCraft = () => {
	const k = new Kit();
	k.rod('steel', [0.9, -0.7, 0.9], [1.9, -1.6, 2.2], 0.07); k.rod('white', [1.9, -1.6, 2.2], [1.1, -3, 3], 0.06); k.ball('graphite', 0.13, [1.9, -1.6, 2.2]);
	k.cyl('orange', 0.2, 0.7, [1.05, -3.2, 3.05]); k.cyl('steel', 0.12, 0.35, [1.05, -3.7, 3.05]);
	k.cyl('white', 0.34, 0.7, [-0.55, -1.2, -0.3]); k.ring('orange', 0.35, 0.03, [-0.55, -1.2, -0.3]);
	k.box('white', 0.7, 0.5, 0.5, [-0.3, 0.2, 1.5]); for (const x of [-0.45, -0.15]) k.cyl('graphite', 0.1, 0.2, [x, 0.2, 1.8], 'z');
	return grp(scout(), k.build());
};
const minerRobot = () => {
	const m = miner(), c = canister();
	m.update(0.3, 0, () => 0);
	c.position.set(...m.dock);
	m.g.add(c, kit((k) => k.pipe('rubber', [[0, 1.6, -1.8], [0.4, 0.4, -2.6], [0.9, 0.04, -3.4]], 0.04)));
	return m.g;
};
const processingPlant = () => {
	const g = new T.Group(), flat = () => 0.2, line = new T.Group();
	const k = new Kit(0.8);
	plantHall(k, 0, flat, [0, 13.4, 22]);
	line.add(k.build(), at(oreDrum(), [0, 9.2, 8.4]), at(melterRotor(), [0, 13.4, 22]));
	const cans = canister('copper', 0.6);
	for (let i = 0; i < 6; i++) line.add(at(cans.clone(), [-1.6 + (i % 3) * 1.25, 6.62, 48.6 + Math.floor(i / 3) * 1.3]));
	for (const x of [-20, 0, 20]) { const l = line.clone(); l.position.x = x; g.add(l); }
	g.add(kit((q) => {
		plantYard(q, 0);
	}));
	return g;
};
const freighter = () => {
	const k = new Kit();
	k.truss('steel', [0, 0, -14], [0, 0, 16], 2.6, 0.07);
	k.box('white', 9, 7.4, 1.4, [0, 0, -15.4]); k.box('dark', 9.4, 7.8, 0.4, [0, 0, -16.2]);
	for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) k.thruster(0.66, [-3.4 + i * 1.7, -2.6 + j * 1.73, -16.9]);
	k.box('white', 4.4, 4.4, 5, [0, 0, -9]); k.box('orange', 4.46, 0.6, 1.2, [0, 1.2, -8]);
	ringOf(8, (a) => { const p: V3 = [Math.cos(a) * 3.3, Math.sin(a) * 3.3, -1.5]; k.cyl('foil', 0.95, 5.4, p, 'z'); for (const z of [-3.6, 0.6]) k.ring('steel', 0.97, 0.06, [p[0], p[1], z], 'z', 24); k.rod('steel', [Math.cos(a) * 1.2, Math.sin(a) * 1.2, -1.5], [Math.cos(a) * 2.4, Math.sin(a) * 2.4, -1.5], 0.09); });
	for (const y of [-1, 1]) for (const z of [-9, 1]) { k.box('rad', 0.1, 14, 9, [0, y * 12.5, z], undefined, 0.02); k.rod('steel', [0, y * 2, z], [0, y * 5.6, z], 0.16); }
	for (const s of [-1, 1]) for (const z of [-20, 5]) { k.truss('steel', [s * 2, 0, z < 0 ? -9 : 4], [s * 6, 0, z], 0.8, 0.05); k.wing('pv', [s * 28.5, 0, z], [1, 0, 0], [0, 0, 1], 45, 23.4, 10); }
	// metal on the pallet at the nose
	k.box('dark', 7, 7, 0.5, [0, 0, 16.4]); k.box('haz', 7.05, 7.05, 0.2, [0, 0, 16.8], undefined, 0.02);
	for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let l = 0; l < 2; l++) k.box('steel', 1.4, 1.4, 1.5, [-2.4 + i * 1.6, -2.4 + j * 1.6, 17.8 + l * 1.65]);
	for (const x of [-3.3, 3.3]) k.box('orange', 0.16, 6.8, 3.4, [x, 0, 18.6]);
	k.lathe('white', [[0.1, 0], [0.9, 0.18], [1.5, 0.6], [0.9, 0.12], [0.1, -0.06]], [0, 3.4, -10], [0.5, 0, 0]);
	k.ball('lampA', 0.14, [0, 2.4, -6]); for (const s of [-1, 1]) k.box('lampW', 0.4, 0.2, 0.1, [s * 2, 3.7, 16.2], undefined, 0);
	return k.build();
};
const surfaceArray = () => kit((k) => {
	k.wing('pv', [0, 6, 0], [1, 0, 0], [0, Math.sin(0.9), Math.cos(0.9)], 28, 10, 14);
	const along = (x: number, w: number): V3 => [x, 6 + Math.sin(0.9) * w, Math.cos(0.9) * w];
	k.rod('white', along(-14.3, -5.2), along(-14.3, 5.2), 0.42, 16); k.rod('steel', along(14.1, -5.1), along(14.1, 5.1), 0.16, 12);
	k.cyl('steel', 0.22, 5.6, [0, 2.9, 0]); k.box('white', 1.4, 1.2, 1.4, [0, 5.6, -0.4]); k.cyl('orange', 0.5, 0.4, [0, 4.6, 0]);
	k.cyl('graphite', 1.3, 0.2, [0, 0.15, 0]); ringOf(3, (a) => { const p = polar(3.2, a, 0.1); k.rod('steel', [0, 3.2, 0], p, 0.08); k.cyl('orange', 0.28, 0.16, p); k.cyl('steel', 0.08, 1.4, [p[0], -0.4, p[2]]); });
	k.box('white', 2, 1.3, 1.4, [3.4, 0.8, -2]); k.box('orange', 2.04, 0.18, 0.5, [3.4, 1.3, -2]); k.pipe('rubber', [[0.4, 0.3, -0.5], [1.8, 0.1, -1.6], [2.5, 0.5, -2]], 0.05); k.pipe('rubber', [[4.4, 0.5, -2], [6.5, 0.05, -2.8], [9, 0.05, -2.4]], 0.05);
	k.ball('lampG', 0.08, [3.4, 1.55, -2]);
});
const volatilesSkid = () => kit((k) => {
	k.truss('steel', [-5, 0.8, -1.3], [5, 0.8, -1.3], 0.6, 0.04); k.truss('steel', [-5, 0.8, 1.3], [5, 0.8, 1.3], 0.6, 0.04); k.box('dark', 10, 0.12, 3.4, [0, 1.2, 0]);
	for (const x of [-3, -0.4]) { k.cyl('white', 0.95, 2.4, [x, 2.6, 0]); k.ball('white', 0.95, [x, 3.8, 0], [1, 0.4, 1]); k.ball('white', 0.95, [x, 1.4, 0], [1, 0.3, 1]); k.ring('orange', 0.98, 0.08, [x, 3.7, 0]); k.ring('steel', 1.0, 0.07, [x, 1.9, 0]); ringOf(8, (a) => k.box('steel', 0.12, 0.3, 0.12, [x + Math.cos(a) * 1.02, 3.7, Math.sin(a) * 1.02])); k.cyl('hot', 0.965, 0.06, [x, 2.6, 0]); k.pipe('copper', [[x, 4.2, 0], [x + 0.4, 4.7, 0.3], [1.6, 4.5, 0.6], [2.2, 3.4, 0.6]], 0.1); }
	for (let i = 0; i < 4; i++) { const x = 2.2 + (i % 2) * 1.2, z = i < 2 ? 0.75 : -0.75; k.cyl('silver', 0.46, 1.9, [x, 2.3, z]); k.ring('steel', 0.47, 0.04, [x, 3.0, z]); k.ball('silver', 0.46, [x, 3.25, z], [1, 0.4, 1]); k.pipe('steel', [[x, 3.4, z], [x + 0.3, 3.9, z * 0.6], [4.5, 3.4, 0]], 0.06); }
	k.box('white', 1, 1.8, 2, [4.6, 2.2, 0]); k.box('orange', 1.03, 0.2, 2.03, [4.6, 2.8, 0]); k.ball('lampG', 0.07, [4.6, 3.2, 0.7]);
	for (const s of [-1, 1]) { for (let i = 0; i < 2; i++) k.box('rad', 5.8, 0.08, 6.4, [s * 3.1, 5.9 + i * 0.01, s * 0], [0, 0, s * 0.42], 0.02); k.rod('steel', [s * 0.6, 1.2, -1.5], [s * 0.6, 4.7, -1.5], 0.08); k.rod('steel', [s * 5, 1.2, 1.5], [s * 5.4, 6.6, 1.5], 0.08); }
	for (const x of [-4.8, 4.8]) for (const z of [-1.8, 1.8]) { k.rod('white', [x, 1, z * 0.7], [x * 1.12, 0.1, z * 1.4], 0.1); k.cyl('graphite', 0.3, 0.1, [x * 1.12, 0.06, z * 1.4]); }
});
const pathfinder = () => {
	const k = new Kit();
	k.add('white', new T.CylinderGeometry(1.5, 1.5, 3.4, 6).rotateX(PI / 2)); k.add('foil', new T.CylinderGeometry(1.55, 1.55, 1, 6).rotateX(PI / 2), [0, 0, -0.9]); k.add('orange', new T.CylinderGeometry(1.53, 1.53, 0.2, 6).rotateX(PI / 2), [0, 0, 1.2]);
	for (const s of [-1, 1]) { k.rod('steel', [s * 1.4, 0, -0.6], [s * 2.3, 0, -0.6], 0.1); k.wing('pv', [s * 6.2, 0, -0.6], [1, 0, 0], [0, 0, 1], 7.6, 13, 6); k.thruster(0.32, [s * 0.7, 0.4, -2.0]); k.thruster(0.32, [s * 0.7, -0.5, -2.0]); }
	k.lathe('white', [[0.05, 0], [0.6, 0.15], [0.95, 0.45], [0.6, 0.1], [0.05, -0.05]], [0, 1.7, -0.8], [0.4, 0, 0]);
	// cutter head on its boom, and the containment box around it
	k.rod('white', [0.5, -1.2, 0.6], [0.6, -2.4, 2.2], 0.12); k.rod('white', [-0.5, -1.2, 0.6], [-0.6, -2.4, 2.2], 0.12); k.cyl('steel', 0.3, 1.4, [0, -2.7, 2.4], 'x'); for (let i = 0; i < 16; i++) k.box('copper', 0.08, 0.12, 0.08, [-0.6 + (i / 15) * 1.2, -2.7 + Math.cos(i * 0.8) * 0.33, 2.4 + Math.sin(i * 0.8) * 0.33]); k.box('glass', 1.8, 1, 1.3, [0, -2.55, 2.4], undefined, 0);
	k.ring('steel', 0.8, 0.09, [0, 0, 1.75], 'z'); k.cyl('graphite', 0.6, 0.1, [0, 0, 1.75], 'z');
	k.cyl('white', 0.4, 0.6, [1.35, 1.2, 0.5]); k.ball('lampA', 0.07, [0, 1.6, 0.6]);
	return grp(k.build(), at(melterRotor(), [0, 1.95, 0.7], [0, PI / 2, 0], 0.17), at(canister('orange', 0.7), [-1.7, -1.1, 0.4], [0, 0, 0], 0.7));
};
const receivingNode = () => {
	const k = new Kit(), g = new T.Group(), rack = canister('copper', 0.5);
	k.truss('white', [0, 0, -11], [0, 0, 11], 2.4, 0.09);
	for (let i = 0; i < 5; i++) { const z = -7 + i * 3.6; k.box('dark', 7, 0.2, 3, [0, -1.5, z]); k.box('dark', 7, 0.2, 3, [0, 1.5, z]); for (const s of [-1, 1]) for (const x of [-2.4, 2.4]) { k.box('steel', 1.9, 1.3, 2.4, [x, s * 2.3, z]); for (const q of [-1, 1]) k.box('orange', 0.14, 1.5, 0.2, [x + q * 1.0, s * 2.3, z]); } }
	k.cyl('white', 1.6, 2.4, [0, 0, 12.4], 'z'); k.ring('steel', 1.3, 0.13, [0, 0, 13.7], 'z'); k.cyl('white', 1.3, 1.6, [0, 0, -12], 'z'); k.ring('orange', 1.32, 0.08, [0, 0, -12.2], 'z');
	for (const s of [-1, 1]) { k.rod('steel', [s * 1.2, 0, -9.6], [s * 5, 0, -9.6], 0.12); k.wing('pv', [s * 9.5, 0, -7.6], [1, 0, 0], [0, 0, 1], 8.6, 12, 5); }
	k.box('white', 2, 1.6, 2.2, [0, 0, -9.6]); k.lathe('white', [[0.05, 0], [0.7, 0.18], [1.1, 0.5], [0.7, 0.12], [0.05, -0.05]], [0, 1.5, -10.6], [0.4, 0, 0]);
	g.add(k.build(), at(smallTug(), [0, -4.6, -8.5], [0, 0, 0], 0.75));
	for (let i = 0; i < 4; i++) g.add(at(rack.clone(), [-3.6 + (i % 2) * 7.2, -0.7, 5.4 + Math.floor(i / 2) * 1.5]));
	return g;
};
/** Sealed iodine cartridge: about 5 t of iodine fills one cubic metre */
const iodineCartridge = (k: Kit, x: number) => {
	k.cyl('white', 0.52, 1.3, [x, 1.0, 0]); k.ball('white', 0.52, [x, 1.65, 0], [1, 0.4, 1]); k.ball('white', 0.52, [x, 0.35, 0], [1, 0.3, 1]);
	for (const y of [0.45, 1.0, 1.55]) k.ring('steel', 0.53, 0.03, [x, y, 0]); k.cyl('orange', 0.528, 0.14, [x, 1.25, 0]); k.cyl('copper', 0.12, 0.2, [x, 1.93, 0]); k.ring('orange', 0.16, 0.025, [x, 2.0, 0]);
	for (const s of [-1, 1]) k.box('graphite', 0.1, 0.24, 0.1, [x + s * 0.56, 1.0, 0]);
};
const iodinePallet = () => kit((k) => {
	k.box('dark', 4, 0.16, 1.5, [0, 0.08, 0]); k.box('haz', 4.02, 0.08, 0.2, [0, 0.14, 0.68], undefined, 0.01);
	for (const x of [-1.25, 0, 1.25]) iodineCartridge(k, x);
	for (const x of [-1.9, -0.63, 0.63, 1.9]) for (const z of [-0.65, 0.65]) k.box('steel', 0.08, 2.1, 0.08, [x, 1.2, z]); for (const z of [-0.65, 0.65]) k.box('steel', 3.9, 0.08, 0.08, [0, 2.2, z]);
	k.box('foil', 3.6, 0.05, 1.1, [0, 0.2, 0]); k.box('white', 0.3, 0.4, 0.4, [1.7, 2.45, 0]); k.ball('lampG', 0.03, [1.7, 2.68, 0]);
});
const launchStack = () => {
	const k = new Kit(), q = new Kit();
	// fairing: rear half, opened
	k.add('big', new T.LatheGeometry([[4, 0], [4, 12], [3.6, 14.4], [2.4, 16.6], [0.8, 17.8], [0, 18], [0, 17.85], [0.7, 17.65], [2.3, 16.45], [3.45, 14.3], [3.85, 12], [3.85, 0]].map(([x, y]) => new T.Vector2(x, y)), 48, PI * 0.75, PI), [0, 0, 0]);
	k.ring('orange', 4.02, 0.07, [0, 0.2, 0]); k.cyl('dark', 3.9, 0.3, [0, 0, 0]); k.cyl('white', 1.7, 1.2, [0, 0.8, 0], 'y', 1.4); k.ring('steel', 1.45, 0.1, [0, 1.45, 0]);
	// Earth departure carrier
	q.add('white', new T.CylinderGeometry(1.6, 1.6, 3, 8), [0, 3.1, 0]); q.add('foil', new T.CylinderGeometry(1.64, 1.64, 1, 8), [0, 2.4, 0]); for (const s of [-1, 1]) { q.box('pv', 0.5, 5.4, 2.6, [s * 2.1, 4.6, 0], undefined, 0.02); q.thruster(0.3, [s * 0.6, 1.5, 0], [-PI / 2, 0, 0]); }
	q.truss('steel', [0, 4.6, 0], [0, 11.4, 0], 1.0, 0.05);
	q.lathe('white', [[0.05, 0], [0.8, 0.2], [1.2, 0.5], [0.8, 0.14], [0.05, -0.05]], [0, 12, 0]);
	for (const s of [-1, 1]) { const c = new Kit(); iodineCartridge(c, 0); for (const [m, gs] of c.by) for (const h of gs) q.raw(m, h, new T.Matrix4().makeRotationZ(-s * PI / 2).setPosition(s * 0.4, 6.4, 0).scale(new T.Vector3(1.1, 1.1, 1.1))); }
	q.box('grey', 2.4, 1.6, 2, [0, 9, 0]); q.box('orange', 2.44, 0.2, 2.04, [0, 9.5, 0]);
	return grp(k.build(), q.build());
};
const groundAntenna = () => kit((k) => {
	k.cyl('white', 3.4, 3, [0, 1.5, 0], 'y', 2.8); k.cyl('grey', 3, 0.5, [0, 3.2, 0]); k.box('white', 1.2, 2.2, 0.1, [0, 1.2, 3.3]); k.cyl('steel', 1.6, 2.6, [0, 4.4, 0]);
	for (const s of [-1, 1]) { k.box('white', 0.8, 5, 2.4, [s * 2.6, 6.6, 0]); k.cyl('orange', 0.7, 0.3, [s * 3.1, 8.4, 0], 'x'); }
	const e = 0.65, C: V3 = [0, 8.6, 0], up = new T.Vector3(0, Math.cos(e), Math.sin(e)), w = (r: number, a: number, h: number): V3 => { const v = new T.Vector3(Math.cos(a) * r, h, Math.sin(a) * r).applyAxisAngle(new T.Vector3(1, 0, 0), e); return [v.x + C[0], v.y + C[1], v.z + C[2]]; }; void up;
	const dish: [number, number][] = Array.from({ length: 14 }, (_, i) => [0.3 + (i / 13) * 8.7, 0.6 + ((i / 13) * 9) ** 2 / 26]);
	k.lathe('white', [...dish, ...dish.map(([x, y]): [number, number] => [x, y - 0.14]).reverse()], C, [e, 0, 0]);
	ringOf(16, (a) => { k.rod('steel', w(1.4, a, -0.8), w(8.6, a, 3.1), 0.07); k.rod('steel', w(5, a, -0.1), w(5, a + PI / 8, -0.1), 0.05); k.rod('steel', w(5, a, -0.1), w(5, a, 1.3), 0.05); });
	ringOf(4, (a) => k.rod('white', w(6.5, a + 0.4, 2), w(0.5, a + 0.4, 8.2), 0.09)); k.lathe('white', [[0, 0], [0.9, 0.25], [0.8, 0.4], [0, 0.4]], w(0, 0, 8), [e, 0, 0]); k.cyl('orange', 0.5, 0.1, w(0, 0, 1.2)); k.box('white', 5, 1.6, 2.4, w(0, 0, -1), [e, 0, 0]);
	k.box('grey', 14, 0.3, 14, [0, 0, 0]); k.box('white', 4, 2.6, 3, [-9, 1.4, 4]); k.box('rad', 1.6, 0.1, 1.6, [-9, 2.8, 4]); k.pipe('rubber', [[-7, 0.4, 4], [-5, 0.3, 3], [-3.2, 0.5, 1]], 0.12); k.ball('lampA', 0.14, w(0, 0, 8.7));
});
const sparesPallet = () => {
	const k = new Kit();
	k.box('dark', 5, 0.24, 3, [0, 0.12, 0]); k.box('haz', 5.04, 0.1, 0.24, [0, 0.2, 1.4], undefined, 0.01);
	k.box('white', 1.1, 0.8, 1.1, [-1.7, 0.7, 0.6]); k.thruster(0.42, [-1.7, 1.35, 0.6], [PI / 2, 0, 0]);
	for (let i = 0; i < 2; i++) { k.box(i ? 'grey' : 'white', 0.9, 1.1, 0.8, [-2 + i * 1.05, 0.85, -0.8]); k.box('rad', 0.8, 0.05, 0.7, [-2 + i * 1.05, 1.43, -0.8]); for (const s of [-1, 1]) k.box('orange', 0.06, 0.5, 0.1, [-2 + i * 1.05 + s * 0.3, 1.0, -0.36]); }
	k.cyl('steel', 0.3, 1.9, [0.8, 0.85, 0.7], 'x'); for (let i = 0; i < 30; i++) { const a = i * 0.7; k.box('copper', 0.08, 0.12, 0.06, [-0.1 + (i / 29) * 1.8, 0.85 + Math.cos(a) * 0.36, 0.7 + Math.sin(a) * 0.36]); } for (const x of [0, 1.6]) k.box('grey', 0.14, 0.6, 0.7, [x, 0.5, 0.7]);
	for (let i = 0; i < 3; i++) { k.cyl('pv', 0.24, 1.6, [0.2 + i * 0.62, 0.55, -0.7], 'z'); }
	for (let i = 0; i < 2; i++) { k.cyl('white', 0.34, 0.7, [2.1, 0.65, -0.75 + i * 1.5]); k.ball('white', 0.34, [2.1, 1.0, -0.75 + i * 1.5], [1, 0.5, 1]); k.ring('orange', 0.35, 0.03, [2.1, 0.75, -0.75 + i * 1.5]); }
	for (const x of [-2.4, 2.4]) for (const z of [-1.4, 1.4]) k.box('steel', 0.08, 2, 0.08, [x, 1.2, z]); for (const z of [-1.4, 1.4]) k.box('steel', 4.9, 0.08, 0.08, [0, 2.2, z]); for (const x of [-2.4, 2.4]) k.box('steel', 0.08, 0.08, 2.9, [x, 2.2, 0]);
	return k.build();
};
const containment = () => {
	const k = new Kit();
	for (let i = 0; i < 6; i++) k.add('white', new T.TorusGeometry(2.4, 0.07, 8, 32, PI), [0, 0.1, -3 + i * 1.2]);
	k.add('foil', new T.CylinderGeometry(2.36, 2.36, 6, 32, 1, true, PI / 2, PI * 0.62).rotateX(PI / 2), [0, 0.1, 0]); k.add('glass', new T.CylinderGeometry(2.36, 2.36, 6, 24, 1, true, PI / 2 + PI * 0.62, PI * 0.38).rotateX(PI / 2), [0, 0.1, 0]);
	for (const s of [-1, 1]) { k.box('dark', 0.5, 0.16, 6.4, [s * 2.4, 0.08, 0]); k.box('rubber', 0.1, 0.4, 6.3, [s * 2.62, 0.1, 0]); for (let i = 0; i < 4; i++) { k.cyl('orange', 0.12, 0.1, [s * 2.4, 0.22, -2.7 + i * 1.8]); } }
	for (const z of [-3.1, 3.1]) for (let i = 0; i < 9; i++) k.box('rubber', 0.44, 1.2 + 1.2 * Math.sqrt(Math.max(0, 1 - ((i - 4) / 4.4) ** 2)), 0.03, [-2 + i * 0.5, 0.65 + 0.6 * Math.sqrt(Math.max(0, 1 - ((i - 4) / 4.4) ** 2)), z]);
	for (const s of [-1, 1]) { const x = s * 4.2; k.cyl('steel', 0.06, 4.4, [x, 2.2, 1.6]); ringOf(3, (a) => k.rod('steel', [x, 0.9, 1.6], [x + Math.cos(a) * 0.8, 0, 1.6 + Math.sin(a) * 0.8], 0.035)); k.box('white', 0.6, 0.3, 0.34, [x, 4.5, 1.6]); for (const q of [-0.16, 0.16]) k.cyl('graphite', 0.1, 0.14, [x + q, 4.5, 1.84], 'z'); k.box('silver', 0.9, 0.9, 0.04, [x, 2.8, 1.6], [0.2, 0, 0]); k.ball('lampA', 0.05, [x, 4.7, 1.6]); }
	return grp(k.build(), at(scout(), [0, 8.4, -0.5], [0.3, 0.5, 0], 0.32));
};

// ── Phase 1 ────────────────────────────────────────────────────────────────
/** Collector with its film as real geometry: craft.ts shapes the film in a shader, which bounds, ghosts and drawings cannot see. */
const stillCollector = (boom: number, sheetOut: number) => {
	const c = collector();
	c.open(boom, sheetOut, 0, 0);
	const drop: T.Object3D[] = [];
	c.g.traverse((o) => { if (!o.visible || (o as T.Mesh).frustumCulled === false) drop.push(o); });
	drop.forEach((o) => o.removeFromParent());
	return c.g;
};
const openCollector = () => {
	const g = stillCollector(1, 1);
	g.add(kit((k) => sheet(k, 'pvBig', HEX_R, 10, 6, 0.05, 0.015, 7)));
	return g;
};
const hubDetail = () => {
	const g = stillCollector(0.16, 0.12), k = new Kit(), T0 = Math.tan(PI / 6);
	ringOf(6, (a) => { const P: number[] = [], put = (r: number, t: number) => P.push(Math.cos(a) * r - Math.sin(a) * t, 0.05, Math.sin(a) * r + Math.cos(a) * t); for (const [r, f] of [[7.4, -1], [7.4, 1], [20.7, 1], [7.4, -1], [20.7, 1], [20.7, -1]]) put(r, f * r * T0); const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); k.add('pv', q); });
	g.add(k.build());
	return g;
};
const blanket = () => kit((k) => { sheet(k, 'pvBig', 500, 14); hexFrame(k, 'white', 500, 1.4, -1.5); k.cyl('white', 9, 6, [0, -2, 0]); k.ring('orange', 9, 0.6, [0, 1.2, 0]); ringOf(6, (a) => k.box('grey', 9, 3, 5, polar(500, a + PI / 6, -1.5))); });
const blanketRoll = () => kit((k) => {
	k.wing('pv', [0, 0, 0], [1, 0, 0], [0, 0, 1], 16, 10, 8); k.cyl('pv', 0.85, 10, [8.6, 0.6, 0], 'z'); for (const z of [-5.2, 5.2]) { k.cyl('steel', 1.15, 0.12, [8.6, 0.6, z], 'z'); k.box('white', 1.6, 1.8, 0.6, [8.9, 0.4, z * 1.07]); k.rod('white', [-8, -0.15, z], [8.4, -0.15, z], 0.09); }
	k.box('white', 0.5, 0.4, 10.6, [-8.2, 0, 0]); for (let i = 0; i < 8; i++) { const x = -7 + i * 2; k.box('graphite', 0.4, 0.08, 0.5, [x, -0.08, 4.4]); k.ball('lampG', 0.04, [x, 0.02, 4.4]); } k.box('orange', 0.55, 0.12, 2, [-8.2, 0.22, 0]);
});
const spiderAtWork = () => {
	const s = spider();
	s.update(0.4, 0, [[-1.1, 1.3, 2.3], [1.1, 1.3, 2.3]]);
	s.g.add(kit((k) => { k.rod('white', [-1.9, 1.1, 2.3], [1.9, 1.1, 2.3], 0.13, 12); for (const x of [-1.9, 1.9]) k.box('orange', 0.3, 0.32, 0.32, [x, 1.1, 2.3]); }));
	return s.g;
};
const assemblyNode = () => {
	const g = new T.Group(), bay = trussBay();
	for (let i = 0; i < 12; i++) g.add(at(bay.clone(), [0, 0, -44 + i * 8]));
	const kinds = [0, 1, 2, 3].map(pallet);
	for (let i = 0; i < 14; i++) { const s = i % 2 ? -1 : 1; g.add(at(kinds[[0, 2, 1, 3][Math.floor(i / 2) % 4]].clone(), [0.4, s * 3.5, -40 + i * 6.1], [0, 0, s < 0 ? PI : 0])); }
	const k = new Kit();
	for (const s of [-1, 1]) { k.truss('steel', [0, 0, s * 48], [0, 0, s * 60], 1.8, 0.07); for (const y of [-1, 1]) { k.wing('pvBig', [0, y * 32, s * 57], [0, 1, 0], [0, 0, 1], 56, 17, 6); k.rod('steel', [0, 0, s * 57], [0, y * 4.5, s * 57], 0.2); } }
	// radiators: twelve two-sided panels, ~3,000 m² of surface
	for (const z of [-32, -20, 20, 32]) { k.box('radBig', 34, 0.14, 11, [21, 0, z], undefined, 0.02); k.rod('steel', [3, 0, z], [5, 0, z], 0.3, 10); }
	k.truss('steel', [-3, 0, 0], [-16, 0, 0], 3, 0.12); k.ring('white', 5.6, 0.5, [-17, 0, 0], 'x', 60); k.ring('orange', 5.6, 0.52, [-17, 0, 0], 'x', 6);
	ringOf(6, (a) => k.rod('steel', [-17, Math.cos(a) * 5.4, Math.sin(a) * 5.4], [-13, Math.cos(a) * 2, Math.sin(a) * 2], 0.16, 8));
	for (const s of [-1, 1]) for (const z of [-9, 9]) { k.cyl('white', 0.9, 1.8, [-6, s * 4, z], 'x'); k.rod('white', [-7, s * 4, z], [-14, s * 9, z * 1.1], 0.4, 10); k.rod('grey', [-14, s * 9, z * 1.1], [-19, s * 6, z * 0.7], 0.3, 10); k.ball('graphite', 0.6, [-14, s * 9, z * 1.1]); k.box('orange', 0.8, 0.8, 0.8, [-19, s * 6, z * 0.7]); }
	const c = collector(); c.open(0, 0, 0, 0);
	const sp = spider(); sp.update(0, 0);
	g.add(k.build(), at(c.g, [-20, 0, 0], [0, 0, PI / 2]), at(tug(), [-34, -26, 14], [0, 0.3, 0]));
	for (let i = 0; i < 5; i++) g.add(at(sp.g.clone(), [-1 + (i % 2) * 2, 4.2, -30 + i * 15 + 3]));
	return g;
};
const LEN = 1487;
const massDriver = () => {
	const k = new Kit(0.4), n = Math.floor(LEN / 4);
	const coil = new T.TorusGeometry(1.05, 0.2, 6, 16).rotateY(PI / 2);
	for (let i = 0; i < n; i++) { const x = 6 + i * 4; k.add('copper', coil, [x, TY, 0]); k.add('white', new T.BoxGeometry(0.5, TY - 0.9, 1.6), [x, (TY - 0.9) / 2, 0]); }
	for (const s of [-1, 1]) { k.box('steel', LEN, 0.12, 0.14, [LEN / 2, TY - 0.86, s * 0.36]); k.box('copper', LEN, 0.16, 0.22, [LEN / 2, 1.2, s]); }
	for (let i = 0; i < 14; i++) { const x = 90 + i * 102; k.box('white', 16, 5, 9, [x, 2.5, -26]); k.box('orange', 16.1, 0.5, 9.1, [x, 4, -26]); k.box('radBig', 30, 7, 0.3, [x + 26, 5, -26]); k.box('pvBig', 74, 0.4, 30, [x, 18, -66], [-1, 0, 0], 0); k.box('pvBig', 74, 0.4, 30, [x, 18, -112], [-1, 0, 0], 0); for (const z of [-66, -112]) k.cyl('steel', 0.7, 18, [x, 9, z]); k.pipe('rubber', [[x, 1, -21], [x, 0.4, -10], [x, 1, -1.6]], 0.4); }
	k.box('grey', LEN, 0.1, 9, [LEN / 2, 0, -8]);
	const h = new Kit(0.7); packHall(h, -31.5, -21.5); breech(h);
	return grp(k.build(), h.build());
};
const breechDetail = () => {
	const h = new Kit(); breech(h, 3); const coil = new T.TorusGeometry(1.05, 0.2, 10, 40).rotateY(PI / 2);
	for (let i = 0; i < 11; i++) { const x = 6 + i * 4; h.add(i > 2 && i < 6 ? 'lampB' : 'copper', coil, [x, TY, 0]); h.box('white', 0.5, TY - 0.9, 1.6, [x, (TY - 0.9) / 2, 0]); for (const s of [-1, 1]) h.box('grey', 0.36, 2, 0.3, [x, TY - 0.2, s * 1.3]); }
	for (const s of [-1, 1]) { h.box('steel', 50, 0.12, 0.14, [25, TY - 0.86, s * 0.36]); h.box('copper', 50, 0.16, 0.22, [25, 1.2, s]); }
	return h.build();
};
const lunarTug = () => {
	const k = new Kit();
	k.truss('steel', [0, 0, -4.5], [0, 0, 3.5], 1.1, 0.04); k.box('white', 2.4, 2.4, 2.6, [0, 0, -3]); k.box('foil', 2.2, 2.2, 0.8, [0, 0, -1.2]); k.box('orange', 2.44, 0.3, 0.6, [0, 0.7, -2.6]); k.box('dark', 2.6, 2.6, 0.3, [0, 0, -4.4]);
	for (const x of [-0.65, 0.65]) for (const y of [-0.65, 0.65]) k.thruster(0.42, [x, y, -4.9]);
	ringOf(4, (a) => k.ball('silver', 0.6, [Math.cos(a + 0.785) * 1.15, Math.sin(a + 0.785) * 1.15, 0.2]));
	for (const s of [-1, 1]) { k.rod('steel', [s * 1.1, 0, -3], [s * 1.9, 0, -3], 0.08); k.wing('pv', [s * 9.4, 0, -3], [1, 0, 0], [0, 0, 1], 14.6, 6.7, 7); k.box('rad', 0.06, 2.6, 3.4, [0, s * 2.6, -2.4], undefined, 0.01); }
	k.cyl('white', 0.95, 0.7, [0, 0, 3.8], 'z', 0.8); k.ring('steel', 0.8, 0.08, [0, 0, 4.2], 'z'); k.ball('lampA', 0.07, [0, 0.8, 1.4]);
	// a rack of lunar packages
	k.box('dark', 3, 3, 0.2, [0, 0, 4.6]); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let l = 0; l < 3; l++) { const p: V3 = [-1.08 + i * 0.72, -1.08 + j * 0.72, 5.05 + l * 0.68]; k.cyl('grey', 0.32, 0.62, p, 'z'); k.ring('copper', 0.325, 0.025, p, 'z', 20); }
	return k.build();
};
const controlUnit = () => kit((k) => { // drawn at ten times size so the surface details hold; buildElement scales it back
	k.box('white', 3, 1.5, 2.2, [0, 0, 0], undefined, 0.12); k.box('dark', 3.06, 0.2, 2.26, [0, -0.5, 0]); for (let i = 0; i < 12; i++) k.box('rad', 0.05, 0.34, 2, [-1.3 + i * 0.236, 0.9, 0], undefined, 0);
	k.cyl('graphite', 0.52, 0.7, [0.85, 0.1, 1.35], 'z'); k.ring('steel', 0.52, 0.05, [0.85, 0.1, 1.7], 'z'); k.cyl('lampB', 0.3, 0.04, [0.85, 0.1, 1.66], 'z'); k.cyl('graphite', 0.26, 0.4, [-0.1, 0.1, 1.25], 'z'); k.ring('orange', 0.27, 0.03, [-0.1, 0.1, 1.45], 'z');
	k.box('foil', 0.9, 0.9, 0.06, [-0.95, 0.05, 1.13]); for (let i = 0; i < 9; i++) k.box('copper', 0.2, 0.2, 0.03, [-1.23 + (i % 3) * 0.28, -0.23 + Math.floor(i / 3) * 0.28, 1.17], undefined, 0);
	for (let i = 0; i < 4; i++) { k.cyl('steel', 0.13, 0.3, [-1.1 + i * 0.5, -0.05, -1.2], 'z'); k.pipe('rubber', [[-1.1 + i * 0.5, -0.05, -1.3], [-1.1 + i * 0.5, -0.2, -1.7], [-1.3 + i * 0.6, -0.8, -1.8]], 0.07); }
	for (const x of [-1.6, 1.6]) for (const z of [-0.8, 0.8]) { k.box('steel', 0.4, 0.12, 0.4, [x, -0.7, z]); k.cyl('graphite', 0.08, 0.1, [x, -0.6, z]); } k.box('lampG', 0.12, 0.08, 0.03, [1.3, 0.55, 1.12], undefined, 0);
});
const feedstockPlant = () => {
	const k = new Kit(), g = new T.Group();
	packHall(k, -31.5, -21.5); k.box('grey', 70, 0.1, 44, [-36, 0, 6]);
	const d = digger(), h1 = hauler(), h2 = hauler();
	g.add(k.build(), at(d.g, [-68, 0.05, 24]), at(h1.g, [-58, 0.05, 25]), at(h2.g, [-49, 0.05, 9], [0, 0.5, 0]));
	g.add(kit((q) => { q.add('grey', boulder(1, 0.35).scale(4.5, 2.2, 3.5), [-62, 0.4, 12]); for (let i = 0; i < 4; i++) { const x = -56 + i * 13; q.cyl('steel', 0.2, 10, [x, 5, -14]); q.wing('pv', [x, 11, -14], [1, 0, 0], [0, 1, 0], 10, 8, 4); } }));
	return g;
};
const cargoCatcher = () => {
	const g = new T.Group(), k = new Kit();
	k.ring('white', 50, 1.6, [0, 0, 0], 'z', 90); k.ring('orange', 50, 1.7, [0, 0, 0], 'z', 8);
	ringOf(8, (a) => { k.box('white', 5, 5, 6, [Math.cos(a) * 52, Math.sin(a) * 52, 0], [0, 0, a]); k.cyl('steel', 1.2, 4, [Math.cos(a) * 52, Math.sin(a) * 52, 4], 'z'); k.box('lampA', 1, 1, 0.3, [Math.cos(a) * 52, Math.sin(a) * 52, 6.1], undefined, 0); });
	// braked net: rings and lines sagging away from the incoming cargo (+z)
	const sag = (r: number) => -26 * (1 - (r / 50) ** 2);
	for (let i = 1; i <= 9; i++) k.ring('steel', i * 5.4, 0.1, [0, 0, sag(i * 5.4)], 'z', 60);
	ringOf(32, (a) => { for (let i = 0; i < 9; i++) { const r = i * 5.4 + 0.4, q = Math.min(49.5, r + 5.4); k.rod('steel', [Math.cos(a) * r, Math.sin(a) * r, sag(r)], [Math.cos(a) * q, Math.sin(a) * q, sag(q)], 0.09, 4); } });
	k.truss('steel', [0, -50, -4], [0, -84, -4], 5, 0.2); k.box('white', 9, 8, 14, [0, -88, -4]); k.box('orange', 9.1, 0.8, 3, [0, -86, -4]); for (const s of [-1, 1]) { k.wing('pvBig', [s * 32, -88, -4], [1, 0, 0], [0, 1, 0], 44, 16, 5); k.thruster(1.6, [s * 2.6, -88, -12]); k.box('radBig', 0.3, 12, 12, [s * 6, -99, -4], undefined, 0.02); }
	for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) k.cyl('grey', 1.5, 10, [-9 + i * 3.6, -66 - j * 3.4, 2], 'z');
	g.add(k.build());
	const t = smallTug(); [[24, 18, 26], [-32, 6, 34], [8, -26, 40], [-14, 36, 22], [36, -20, 14], [-40, -30, 12]].forEach((p, i) => g.add(at(t.clone(), p as V3, [0.2 * i, 2.6 + i * 0.4, 0], 1.3)));
	return g;
};

// ── Phase 2 ────────────────────────────────────────────────────────────────
const powerCollector = () => {
	const g = openCollector(), k = new Kit(0.6);
	k.cyl('copper', 1.3, 1.4, [0, -5, 0]); k.truss('white', [0, -5, 0], [0, -84, 0], 2.4, 3, 5); k.cyl('orange', 2, 2.4, [0, -85, 0]);
	g.add(k.build());
	// a second sheet that turns to the relay while the film faces the Sun (rq-2-36): stiff laser tiles, 120 m across
	const e = new Kit(0.6), R = 60, s = 6; e.cyl('graphite', R, 0.12, [0, 0, 0]); e.ring('steel', R, 0.35, [0, 0, 0]); ringOf(6, (a) => e.rod('steel', [0, 1.2, 0], polar(R, a, 0.3), 0.25));
	for (let i = -11; i <= 11; i++) for (let j = -12; j <= 12; j++) { const x = (i + (j % 2 ? 0.5 : 0)) * s, z = j * s * 0.87, r = Math.hypot(x, z); if (r > R - 3 || r < 5) continue; e.box('dark', 4.6, 0.14, 4, [x, -0.15, z], undefined, 0); e.box('lampB', 0.7, 0.06, 0.7, [x, -0.25, z], undefined, 0); }
	e.cyl('white', 1, 3, [0, -1.6, 0]); // 2 m mirror for the pilot beam
	const m = e.build(); m.position.set(0, -87, 0); m.rotation.set(0.45, 0, 0.3); g.add(m);
	return g;
};
const servicer = () => {
	const g = new T.Group(), k = new Kit(); // drawn at five times size
	k.box('white', 6, 4, 5, [0, 0, 0], undefined, 0.2); k.box('orange', 6.06, 0.5, 5.06, [0, 1.1, 0]); k.box('foil', 5.4, 3.4, 0.6, [0, 0, -2.7]);
	for (const s of [-1, 1]) { k.rod('steel', [s * 3, 0.4, -0.6], [s * 5.4, 0.4, -0.6], 0.22); k.wing('pv', [s * 13.2, 0.4, -0.6], [1, 0, 0], [0, 0, 1], 15.6, 5, 5); k.box('grey', 1.4, 2.2, 1.8, [s * 1.9, -0.6, 3.1]); }
	k.lathe('white', [[0.05, 0], [0.55, 0.12], [0.85, 0.35], [0.55, 0.08], [0.05, -0.05]], [0, 2.7, -1.2], [0.4, 0, 0]); k.box('white', 1.4, 0.8, 0.9, [0, 1.6, 2.9]); for (const x of [-0.4, 0.4]) k.cyl('graphite', 0.24, 0.3, [x, 1.6, 3.4], 'z');
	for (const x of [-1, 1]) for (const y of [-1, 1]) k.thruster(0.42, [x * 1.7, y * 1.1, -3.3]);
	for (const s of [-1, 1]) { const e: V3 = [s * 4.4, -2.2, 5.6], h: V3 = [s * 1.6, -2.6, 8.4]; k.ball('graphite', 0.5, [s * 2.4, -1.6, 2.6]); k.rod('white', [s * 2.4, -1.6, 2.6], e, 0.3, 10); k.ball('graphite', 0.42, e); k.rod('steel', e, h, 0.24, 10); k.cyl('orange', 0.42, 0.5, h, 'z'); for (const q of [-1, 1]) k.box('steel', 0.16, 0.3, 1, [h[0] + q * 0.32, h[1], h[2] + 0.7]); }
	k.box('lampW', 1.2, 0.2, 0.1, [0, -1.4, 2.56], undefined, 0); g.add(k.build());
	return g;
};
const foundry = () => {
	const g = new T.Group(); foundryModules(0.8).forEach((m) => g.add(m.g));
	g.add(kit((k) => { k.cyl('pv', 2.6, 20.4, [0, -2.4, 67], 'x'); for (const x of [-10.6, 10.6]) k.cyl('steel', 3.3, 0.5, [x, -2.4, 67], 'x'); k.box('pv', 20.5, 0.1, 58, [0, 0, 37], undefined, 0); }));
	return g;
};
/** Upper half of the relay, metres: 6.5 km of laser cells facing +y. `fine` adds the parts a camera can see up close. */
export const relayReceiver = (fine = false) => {
	const k = new Kit(0.8), R = 3250;
	if (!fine) sheet(k, 'pvBig', R, 30, 6, 0);
	else { // hexagonal tiles, each trimmed a little differently towards the swarm
		const s = 66, P: number[][] = [[], [], []], q = new T.Quaternion(), e = new T.Euler(), hash = (i: number, j: number) => { const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return h - Math.floor(h); };
		for (let i = -60; i <= 60; i++) for (let j = -60; j <= 60; j++) { const x = s * 1.5 * i, z = s * Math.sqrt(3) * (j + (i & 1) / 2), a = Math.atan2(z, x), edge = (R * Math.cos(PI / 6)) / Math.cos((((a + PI / 6 + 4 * PI) % (PI / 3)) + PI / 3) % (PI / 3) - PI / 6), r = Math.hypot(x, z); if (r > edge - s || r < 190) continue;
			q.setFromEuler(e.set((hash(i, j) - 0.5) * 0.05, 0, (hash(j, i) - 0.5) * 0.05)); const v = Array.from({ length: 6 }, (_, n) => new T.Vector3(Math.cos((n * PI) / 3) * s * 0.95, 0, Math.sin((n * PI) / 3) * s * 0.95).applyQuaternion(q).add(new T.Vector3(x, 0, z))), out = P[Math.floor(hash(i + 3, j + 9) * 3)]; for (let n = 1; n < 5; n++) for (const u of [v[0], v[n + 1], v[n]]) out.push(u.x, u.y, u.z); }
		P.forEach((p, i) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); k.add(new T.MeshStandardMaterial({ color: ['#16224d', '#1a2a5e', '#131c40'][i], metalness: 0.6, roughness: 0.34, side: T.DoubleSide }), g); });
		for (const f of [0.34, 0.67]) ringOf(6, (a) => k.truss('steel', polar(R * f, a + PI / 6, -40), polar(R * f, a + PI / 2, -40), 44, 2.4, 88));
		ringOf(6, (a) => { const p = polar(R - 20, a + PI / 6, -20); k.box('white', 90, 60, 90, p, [0, -a, 0]); k.box('lampA', 16, 16, 16, [p[0], 24, p[2]], undefined, 0); k.rod('steel', [0, 620, 0], polar(R - 60, a + PI / 6, 0), 4, 5); k.box('orange', 60, 24, 60, polar(R * 0.67, a + PI / 6, -40), [0, -a, 0]); });
		k.cyl('white', 40, 640, [0, 320, 0]); k.ring('orange', 44, 8, [0, 600, 0]); k.ball('lampB', 26, [0, 652, 0]); // stay mast with the pilot beacon the collectors aim at
	}
	k.cyl('dark', 140, 80, [0, 40, 0]); hexFrame(k, 'steel', R, 14, -26);
	ringOf(6, (a) => { k.truss('steel', polar(3230, a + PI / 6, -26), polar(3230, a + PI / 2, -26), 60, 3, 100); if (fine) k.truss('steel', polar(120, a + PI / 6, -40), polar(3220, a + PI / 6, -40), 56, 3, 100); });
	k.add('radBig', new T.CylinderGeometry(1500, 1500, 6, 6), [0, -80, 0]);
	if (fine) ringOf(6, (a) => { for (let j = 1; j < 8; j++) { const c = polar(180 * j, a, -86), t = polar(1, a + PI / 2), w = 100 * j; k.rod('copper', [c[0] - t[0] * w, c[1], c[2] - t[2] * w], [c[0] + t[0] * w, c[1], c[2] + t[2] * w], 6, 5); } });
	k.truss('white', [0, -80, 0], [0, -420, 0], 110, 6, 120);
	return k.build();
};
/** Lower half: ten 1 km microwave discs facing -y, hung from the turning joint at the origin. */
export const relayTransmitter = (fine = false) => {
	const k = new Kit(0.8);
	k.ball('grey', 130, [0, 0, 0]); k.ring('orange', 150, 14, [0, 0, 0]); k.truss('white', [0, -90, 0], [0, -540, 0], 110, 6, 120); k.cyl('white', 170, 220, [0, -220, 0]); k.cyl('orange', 174, 26, [0, -160, 0]);
	if (fine) { ringOf(8, (a) => { k.box('radBig', 420, 5, 150, polar(400, a, -300), [0, -a, 0], 0.5); k.box('white', 70, 90, 70, polar(190, a, -380), [0, -a, 0]); k.box('lampW', 8, 14, 40, polar(232, a, -380), [0, -a, 0], 0); }); for (let i = 0; i < 3; i++) { k.cyl('white', 26, 110, polar(300, i * 2.1, -505), 'y'); k.box('orange', 40, 12, 40, polar(300, i * 2.1, -440)); k.rod('steel', polar(110, i * 2.1, -480), polar(280, i * 2.1, -480), 8); } }
	ringOf(10, (a) => {
		const c = polar(1720, a, -680); k.cyl('grey', 500, 16, c); k.cyl('copper', 486, 6, [c[0], c[1] - 12, c[2]]); k.ring('orange', 500, 9, c); k.truss('steel', [0, -480, 0], [c[0], c[1] + 10, c[2]], 34, 3, 60);
		if (!fine) return;
		k.truss('steel', polar(1720, a, -660), polar(1720, a + PI / 5, -660), 30, 2.4, 60); for (const f of [0.35, 0.68]) k.ring('steel', 500 * f, 7, [c[0], c[1] + 14, c[2]]); // back frame, gimbal, and the element rows on the face
		for (let j = 0; j < 8; j++) { const b = (j * PI) / 4; k.rod('steel', [c[0], c[1] + 70, c[2]], [c[0] + Math.cos(b) * 490, c[1] + 10, c[2] + Math.sin(b) * 490], 5, 5); } k.ball('white', 52, [c[0], c[1] + 60, c[2]]); k.ring('steel', 66, 9, [c[0], c[1] + 60, c[2]], 'x');
		for (let j = -9; j <= 9; j++) { const z = j * 50, w = Math.sqrt(Math.max(0, 470 * 470 - z * z)); k.box(j % 3 ? 'steel' : 'dark', 2 * w, 5, 26, [c[0], c[1] - 17, c[2] + z], undefined, 0); } k.box('lampA', 12, 12, 12, polar(2225, a, -668), undefined, 0);
	});
	return k.build();
};
const relayStation = () => grp(relayReceiver(), at(relayTransmitter(), [0, -420, 0]));
const relayDetail = () => kit((k) => {
	sheet(k, 'pv', 60, 9, 6, 0, 0.05); hexFrame(k, 'steel', 60, 0.5, -1.5);
	ringOf(6, (a) => { k.truss('steel', polar(60, a + PI / 6, -4), polar(60, a + PI / 2, -4), 3.4, 0.14); k.rod('steel', polar(60, a + PI / 6, -4), [0, -20, 0], 0.3); k.box('orange', 3, 2, 3, polar(61, a + PI / 6, -1)); });
	k.box('radBig', 60, 0.3, 40, [0, -9, 0], undefined, 0.02); k.cyl('white', 5, 10, [0, -17, 0]); k.ring('orange', 5.05, 0.4, [0, -14, 0]);
});
const rectenna = () => {
	const k = new Kit(0.6), R = 2000;
	k.add('grey', new T.CylinderGeometry(R * 1.12, R * 1.12, 4, 96).scale(1, 1, 1.1), [0, -4, 0]);
	for (let i = -39; i <= 39; i++) { const z = i * 50, w = Math.sqrt(R * R - z * z); if (w < 60) continue; k.box(i % 6 ? 'copper' : 'steel', 2 * w, 2, 34, [0, 12, z], [0.5, 0, 0], 0); }
	k.box('white', 260, 30, 160, [2350, 14, 0]); for (let i = 0; i < 4; i++) k.box('grey', 40, 26, 40, [2290 + i * 60, 14, 150]);
	for (let i = 0; i < 5; i++) { const x = 2500 + i * 180; k.truss('steel', [x, 0, 0], [x, 70, 0], 14, 1.2, 14); k.box('steel', 6, 4, 60, [x, 62, 0]); if (i < 4) for (const z of [-26, 26]) k.rod('steel', [x, 60, z], [x + 180, 60, z], 1); }
	return k.build();
};
const rectennaDetail = () => {
	const k = new Kit(); k.box('grey', 60, 0.3, 40, [0, 0, 0]);
	for (let r = 0; r < 4; r++) { const z = -15 + r * 10; for (let i = 0; i < 6; i++) { const x = -25 + i * 10; k.cyl('steel', 0.14, 5, [x, 2.5, z]); k.box('steel', 0.2, 0.2, 7, [x, 5.2, z], [0.5, 0, 0]); } for (let i = 0; i < 15; i++) for (const q of [-1, 1]) k.box('copper', 58, 0.05, 0.08, [0, 5.35 + q * i * 0.112, z + q * -i * 0.205], [0.5, 0, 0], 0); for (let i = 0; i < 28; i++) k.box('graphite', 0.05, 0.05, 6.2, [-27 + i * 2, 5.4, z], [0.5, 0, 0], 0); }
	const crop = new T.MeshStandardMaterial({ color: '#4c7a3a', roughness: 1 }); for (let r = 0; r < 14; r++) k.add(crop, new T.CylinderGeometry(0.35, 0.5, 58, 8).rotateZ(PI / 2), [0, 0.35, -18 + r * 2.7]);
	k.box('white', 3, 2.4, 2.4, [27, 1.3, 17]); k.pipe('rubber', [[27, 4.8, 15], [27, 3, 16], [27, 2.4, 17]], 0.12);
	return k.build();
};

// ── Phase 3a ───────────────────────────────────────────────────────────────
const computeTile = () => kit((k) => {
	const R = 2.6; k.add('dark', new T.CylinderGeometry(R, R, 0.16, 6)); k.add('steel', new T.CylinderGeometry(R * 1.02, R * 1.02, 0.05, 6), [0, 0.06, 0]); sheet(k, 'pv', R * 0.94, 3, 6, 0.12, 0.03);
	for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const x = (i + (j % 2 ? 0.5 : 0)) * 0.5, z = j * 0.44; if (Math.hypot(x, z) > 1.95) continue; k.box('copper', 0.3, 0.05, 0.3, [x, -0.11, z], undefined, 0.01); k.box('graphite', 0.18, 0.04, 0.18, [x, -0.15, z], undefined, 0); }
	for (let i = 0; i < 16; i++) { const z = -1.8 + i * 0.24; k.box('rad', 2 * Math.min(1.9, (R - Math.abs(z)) * 1.1), 0.34, 0.02, [0, -0.4, z], undefined, 0); }
	ringOf(6, (a) => { const p = polar(R * 0.88, a, 0); k.box('white', 0.24, 0.24, 0.5, p, [0, -a, 0]); k.box('lampB', 0.03, 0.12, 0.3, polar(R * 0.88 + 0.13, a), [0, -a, 0], 0); });
});
const opticalRelay = () => kit((k) => {
	k.box('white', 1.3, 1.2, 1.5, [0, 0, -0.6]); k.box('foil', 1.2, 1.1, 0.6, [0, 0, -1.6]); k.box('orange', 1.33, 0.12, 0.4, [0, 0.3, -0.4]);
	for (const s of [-1, 1]) { k.rod('steel', [s * 0.65, 0, -0.8], [s * 1.0, 0, -0.8], 0.05); k.wing('pv', [s * 2, 0, -0.8], [1, 0, 0], [0, 0, 1], 1.9, 1.6, 4); k.box('grey', 0.12, 0.9, 0.3, [s * 0.68, 0.0, 0.7]); k.cyl('steel', 0.13, 0.12, [s * 0.68, 0, 0.9], 'x'); }
	k.cyl('white', 0.56, 1.7, [0, 0, 1.2], 'z', 0.56, true); k.cyl('dark', 0.52, 1.6, [0, 0, 1.2], 'z', 0.52, true); k.lathe('mirror', [[0.12, 0], [0.3, 0.03], [0.5, 0.1]], [0, 0, 0.5], [PI / 2, 0, 0]); k.cyl('graphite', 0.12, 0.1, [0, 0, 1.9], 'z'); ringOf(3, (a) => k.rod('steel', [0, 0, 1.9], [Math.cos(a) * 0.54, Math.sin(a) * 0.54, 1.95], 0.012)); k.ring('orange', 0.57, 0.025, [0, 0, 2.05], 'z'); k.cyl('lampB', 0.08, 0.02, [0, 0, 1.83], 'z');
	k.cyl('white', 0.22, 0.8, [0, 0.85, -0.6], 'z'); k.cyl('graphite', 0.17, 0.04, [0, 0.85, -0.18], 'z'); k.box('rad', 1.1, 0.03, 1.2, [0, -0.75, -0.6]); for (const x of [-1, 1]) k.thruster(0.11, [x * 0.3, 0, -1.98]);
});
const hotRadiator = () => kit((k) => {
	const R = 8.77; sheet(k, 'rad', R, 5, 6, 0, 0.05); hexFrame(k, 'steel', R, 0.09, -0.06); k.cyl('white', 0.8, 0.7, [0, -0.2, 0]); k.ring('orange', 0.8, 0.06, [0, 0.15, 0]);
	ringOf(6, (a) => { k.pipe('hot', [[0, -0.2, 0], polar(R * 0.4, a, -0.22), polar(R * 0.8, a, -0.2)], 0.09); for (let j = 1; j < 5; j++) { const c = polar(R * 0.17 * j, a, -0.18), t = polar(1, a + PI / 2); const w = R * 0.095 * j; k.rod('copper', [c[0] - t[0] * w, c[1], c[2] - t[2] * w], [c[0] + t[0] * w, c[1], c[2] + t[2] * w], 0.045); } k.box('grey', 0.7, 0.4, 0.5, polar(R, a + PI / 6, -0.1)); });
});
const largeFoundry = () => {
	const k = new Kit(0.6), g = new T.Group();
	k.truss('steel', [0, 0, -520], [0, 0, 520], 40, 2.2, 40);
	for (let i = 0; i < 10; i++) { const z = -430 + i * 95, s = i % 2 ? -1 : 1; k.cyl('white', 34, 78, [0, s * 56, z], 'z'); k.ball('white', 34, [0, s * 56, z + 39], [1, 1, 0.3]); k.ball('white', 34, [0, s * 56, z - 39], [1, 1, 0.3]); k.cyl('orange', 34.5, 6, [0, s * 56, z + 20], 'z'); k.box('grey', 16, 26, 16, [0, s * 24, z]); }
	for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { k.box('radBig', 500, 1.6, 150, [s * 340, 0, -340 + i * 170], undefined, 0.2); k.rod('steel', [s * 20, 0, -340 + i * 170], [s * 90, 0, -340 + i * 170], 4, 8); }
	for (const z of [-300, 0, 300]) { k.lathe('mirror', Array.from({ length: 12 }, (_, i): [number, number] => [6 + i * 11, ((6 + i * 11) ** 2) / 460]), [0, 170, z]); ringOf(4, (a) => k.rod('steel', polar(120, a, 200).map((v, i) => (i === 2 ? v + z : v)) as V3, [0, 285, z], 1.4)); k.ball('white_hot', 6, [0, 285, z]); k.rod('steel', [0, 90, z], [0, 170, z], 5, 8); k.ring('steel', 127, 2, [0, 205, z]); }
	k.ring('white', 60, 6, [0, 0, 560], 'z', 60); k.ring('orange', 60, 6.4, [0, 0, 560], 'z', 8);
	g.add(k.build()); foundryModules(0.35).forEach((m) => { m.g.position.set(0, -190, -60); g.add(m.g); });
	g.add(kit((q) => q.truss('steel', [0, -100, -60], [0, -180, -60], 16, 1.2, 16), 0.6));
	return g;
};
const coilgun = () => {
	const L = 10000, k = new Kit(0.6), half = L / 2;
	k.add(M.graphite, boulder(900), [-half - 300, -250, 0]);
	k.truss('steel', [-half, 0, 0], [half, 0, 0], 60, 5, 100); for (let i = 0; i < 100; i++) k.ring('copper', 42, 9, [-half + 50 + i * 100, 0, 0], 'x', 24);
	for (let i = 0; i < 24; i++) { const x = -half + 210 + i * 415; for (const s of [-1, 1]) { k.box('radBig', 340, 4, 260, [x, 0, s * 190], undefined, 0.5); if (i % 2) k.box('pvBig', 340, 4, 300, [x, s * 240, 0], [PI / 2, 0, 0], 0.5); } k.box('white', 90, 50, 50, [x, -70, 0]); }
	k.cyl('steel', 26, 120, [half + 500, 0, 0], 'x'); k.ring('orange', 26, 5, [half + 470, 0, 0], 'x'); k.ball('lampA', 14, [half + 575, 0, 0]);
	return k.build();
};
const coilgunDetail = () => kit((k) => {
	k.truss('steel', [-40, 0, 0], [40, 0, 0], 16, 0.4, 16); for (let i = 0; i < 9; i++) { k.ring(i === 5 ? 'lampB' : 'copper', 4.4, 1, [-40 + i * 10, 0, 0], 'x', 40); k.ring('white', 5.6, 0.35, [-40 + i * 10, 0, 0], 'x', 40); }
	k.cyl('steel', 1.1, 3.4, [14, 0, 0], 'x'); k.ring('orange', 1.12, 0.12, [13, 0, 0], 'x'); k.box('white', 0.6, 0.5, 0.5, [16, 0, 0]); k.ball('lampA', 0.2, [16.4, 0, 0]);
	for (const s of [-1, 1]) { k.box('white', 26, 5, 5, [-18, s * -13, 0]); k.box('radBig', 60, 0.3, 26, [0, 0, s * 23], undefined, 0.03); }
});
const apertureHub = () => kit((k) => {
	const R = 27, s = 4.7; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const x = (i + (j % 2 ? 0.5 : 0)) * s * 1.18, z = j * s * 1.02, r = Math.hypot(x, z); if (r > R - 2) continue; const y = (r * r) / 130, n = new T.Vector3(-x / 65, 1, -z / 65).normalize(); k.raw('mirror', new T.CylinderGeometry(s * 0.64, s * 0.64, 0.3, 6), new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), n), new T.Vector3(1, 1, 1))); }
	ringOf(12, (a) => { k.rod('steel', polar(3, a, -4), polar(24, a, 3.6), 0.22); k.rod('steel', polar(24, a, 3.6), polar(24, a + PI / 6, 3.6), 0.18); k.rod('steel', polar(13, a, 0.2), polar(13, a + PI / 6, 0.2), 0.14); });
	ringOf(3, (a) => k.rod('white', polar(24, a, 4), [0, 26, 0], 0.25)); k.cyl('white', 2, 1.6, [0, 26, 0]); k.ring('orange', 2, 0.15, [0, 25.6, 0]); k.cyl('lampB', 1.4, 0.2, [0, 25, 0]);
	k.cyl('white', 5, 9, [0, -8.5, 0]); k.ring('orange', 5.05, 0.3, [0, -5.6, 0]); k.cyl('grey', 6, 1.4, [0, -13.4, 0]); for (const q of [-1, 1]) for (const z of [-7, 0, 7]) k.box('radBig', 18, 0.2, 6, [q * 15, -11, z], undefined, 0.02); for (const q of [-1, 1]) k.rod('steel', [q * 5, -11, 0], [q * 7, -11, 0], 0.4);
});
const crawler = () => {
	const s = spider(); s.update(0.9, 0);
	s.g.add(kit((k) => { ringOf(6, (a) => { const p = polar(1.75, a + PI / 6, -1.12); k.cyl('graphite', 0.3, 0.05, p); k.cyl('orange', 0.12, 0.1, [p[0], p[1] + 0.06, p[2]]); }); k.add('dark', new T.CylinderGeometry(0.9, 0.9, 0.06, 6), [0, 0.78, 0]); k.add('pv', new T.CylinderGeometry(0.86, 0.86, 0.03, 6), [0, 0.83, 0]); k.cyl('steel', 0.1, 0.4, [0, 0.55, 0]); }));
	return s.g;
};

// ── Phase 3b: drawn on a 100-unit frame ────────────────────────────────────
const statiteMirror = () => kit((k) => {
	sheet(k, 'mirror', 50, 9, 6, 0, 0.012); hexFrame(k, 'steel', 50, 0.16, -0.3); k.rod('white', [0, -0.3, 0], [0, -9, 0], 0.2, 8); k.box('white', 1.6, 1.2, 1.6, [0, -9.4, 0]); ringOf(6, (a) => { k.rod('steel', [0, -9, 0], polar(49, a + PI / 6, -0.3), 0.05, 4); const p = polar(50, a + PI / 6); k.add('mirror', new T.BoxGeometry(7, 0.06, 3), polar(53.4, a + PI / 6), [0.5, -a - PI / 6, 0]); k.box('orange', 0.9, 0.6, 0.9, p); });
});
const filmDetail = () => kit((k) => {
	for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) k.box('mirror', 11.6, 0.03, 11.6, [-18 + i * 12, 0, -12 + j * 12], undefined, 0);
	k.truss('steel', [-26, -2, 19], [26, -2, 19], 2, 0.07); for (let i = 0; i < 9; i++) { k.rod('steel', [-24 + i * 6, -1, 19], [-24 + i * 6, 0, 17.8], 0.05); k.box('orange', 0.5, 0.24, 0.3, [-24 + i * 6, 0, 17.8]); }
	k.cyl('white', 1.3, 2.6, [0, -2, 21.6]); k.ring('orange', 1.32, 0.09, [0, -1.4, 21.6]); k.box('graphite', 1.2, 0.5, 0.8, [6, 0.2, 0]); k.ball('lampG', 0.12, [6, 0.5, 0]);
});
const nozzle = () => {
	const k = new Kit(), prof = (t: number) => 3 + 16 * t ** 1.6; // from throat to exit
	for (let i = 0; i < 18; i++) { const t = i / 17, x = -30 + t * 80; k.ring('copper', prof(t), 0.5 + 0.4 * (1 - t), [x, 0, 0], 'x', 64); k.ring('white', prof(t) + 0.8, 0.22, [x, 0, 0], 'x', 64); }
	ringOf(8, (a) => { for (let i = 0; i < 17; i++) { const p = (j: number): V3 => { const t = j / 17, r = prof(t) + 1; return [-30 + t * 80, Math.cos(a) * r, Math.sin(a) * r]; }; k.rod('steel', p(i), p(i + 1), 0.2, 5); } });
	k.cyl('white', 6, 9, [-38, 0, 0], 'x'); k.cyl('orange', 6.06, 0.8, [-35.6, 0, 0], 'x'); k.lathe('dark', [[1, 0], [3, 3], [6, 9], [11, 15]], [-42, 0, 0], [0, 0, PI / 2]); for (const s of [-1, 1]) { k.box('radBig', 30, 0.2, 14, [-32, 0, s * 15]); k.rod('steel', [-34, 0, s * 6], [-34, 0, s * 8], 0.5); }
	k.ball('white_hot', 1.6, [-31, 0, 0]);
	return grp(k.build(), plume([[1.6, 0], [3, 12], [8, 45], [14, 80], [24, 130]], '#ff9d5c', [0, 0, -PI / 2], [-31, 0, 0]));
};
const windLoop = () => {
	const k = new Kit(); k.ring('copper', 50, 0.7, [0, 0, 0], 'y', 140); k.ring('silver', 50, 1.0, [0, -0.6, 0], 'y', 140); ringOf(12, (a) => { k.rod('steel', polar(3, a), polar(49.5, a), 0.12, 6); k.box('white', 2.4, 1.6, 3, polar(50, a), [0, -a, 0]); });
	k.cyl('white', 3, 5, [0, 0, 0]); k.ring('orange', 3.05, 0.2, [0, 1.4, 0]); k.ring('copper', 5, 0.7, [0, 0, 0]); ringOf(4, (a) => k.wing('pvBig', polar(20, a + PI / 4, -1.4), [Math.cos(a + PI / 4), 0, Math.sin(a + PI / 4)], [-Math.sin(a + PI / 4), 0, Math.cos(a + PI / 4)], 22, 5, 4));
	return grp(k.build(), fieldLines(34, true));
};
const massLifter = () => {
	const k = new Kit(); for (const [y, R] of [[-9, 44], [0, 50], [9, 44]]) { k.ring('copper', R, 1.2, [0, y, 0], 'y', 140); k.ring('white', R + 1.6, 0.4, [0, y, 0], 'y', 140); }
	ringOf(12, (a) => { k.rod('steel', polar(44, a, -9), polar(50, a), 0.3); k.rod('steel', polar(50, a), polar(44, a, 9), 0.3); if (a % 1 < 0.6) k.box('radBig', 16, 0.2, 7, polar(60, a), [0, -a, 0]); k.box('white', 3, 3, 4, polar(50, a), [0, -a, 0]); });
	ringOf(6, (a) => k.rod('steel', polar(6, a, 9), polar(43, a, 9), 0.25)); k.cyl('white', 6, 6, [0, 10, 0], 'y', 4); k.ring('orange', 6, 0.4, [0, 8, 0]);
	return grp(k.build(), fieldLines(40, false), plume([[4, 0], [6, -30], [14, -70], [30, -110]], '#ffb066', [0, 0, 0], [0, 6, 0]));
};
const heliumPlant = () => {
	const k = new Kit(); for (let i = 0; i < 24; i++) { const x = -48 + i * 4.17; k.ring('copper', 7, 0.8, [x, 0, 0], 'x', 56); if (i % 3 === 0) { k.ring('white', 9, 0.4, [x, 0, 0], 'x', 56); ringOf(4, (a) => k.rod('steel', [x, Math.cos(a) * 7.6, Math.sin(a) * 7.6], [x, Math.cos(a) * 9, Math.sin(a) * 9], 0.25)); } }
	ringOf(4, (a) => k.rod('steel', [-48, Math.cos(a) * 9, Math.sin(a) * 9], [48, Math.cos(a) * 9, Math.sin(a) * 9], 0.3)); k.lathe('dark', [[4, 0], [7, 4], [13, 9]], [-50, 0, 0], [0, 0, PI / 2]);
	for (const s of [-1, 1]) { k.cyl('white', 3.4, 26, [18, s * 14, 0], 'x'); k.cyl('orange', 3.45, 1.4, [26, s * 14, 0], 'x'); k.pipe('silver', [[36, s * 7, 0], [40, s * 13, 0], [31, s * 14, 0]], 1); k.box('radBig', 70, 0.3, 16, [0, 0, s * 18]); }
	return grp(k.build(), aura(new T.Mesh(new T.CylinderGeometry(4.6, 4.6, 104, 40, 1, true).rotateZ(PI / 2), glow('#b08cff', 0.22))));
};
const accelerator = () => {
	const k = new Kit(0.8); ringOf(6, (a) => { const y = Math.cos(a) * 7, z = Math.sin(a) * 7; for (let i = 0; i < 40; i++) k.ring('copper', 2.4, 0.32, [-49 + i * 2.5, y, z], 'x', 28); k.rod('steel', [-49, y * 1.4, z * 1.4], [49, y * 1.4, z * 1.4], 0.22); });
	for (let i = 0; i < 11; i++) k.ring('white', 11, 0.4, [-49 + i * 9.8, 0, 0], 'x', 56); ringOf(4, (a) => k.raw('radBig', new T.BoxGeometry(84, 0.24, 15), new T.Matrix4().makeRotationX(a + PI / 4).multiply(new T.Matrix4().makeTranslation(0, 0, 20)))); k.cyl('white', 10, 7, [-54, 0, 0], 'x'); k.cyl('orange', 10.05, 1, [-52, 0, 0], 'x');
	const beams = new T.Group(); ringOf(6, (a) => beams.add(plume([[0.7, 0], [0.9, 105], [2.4, 150]], '#8fd0ff', [0, 0, -PI / 2], [-49, Math.cos(a) * 7, Math.sin(a) * 7])));
	return grp(k.build(), beams);
};
const deepRelay = () => kit((k) => {
	sheet(k, 'copper', 50, 9, 48, 0, 0.03, 4); ringOf(24, (a) => { k.rod('steel', polar(4, a, -4), polar(49, a, -0.4), 0.14, 5); k.rod('steel', polar(50, a), polar(50, a + PI / 12), 0.26, 6); });
	k.cyl('white', 3.4, 7, [0, -6, 0]); k.ring('orange', 3.45, 0.24, [0, -4, 0]); for (const s of [-1, 1]) { k.box('radBig', 18, 0.2, 9, [s * 13, -8, 0]); } k.lathe('mirror', [[0.4, 0], [4, 0.6], [8, 2.4]], [0, -11, 0], [PI, 0, 0]); ringOf(3, (a) => k.rod('steel', polar(7, a, -13), [0, -18, 0], 0.1)); k.ball('lampB', 0.6, [0, -18, 0]);
});
const stabiliser = () => {
	const k = new Kit(); k.add('white', new T.CylinderGeometry(4.4, 4.4, 9, 8)); k.add('foil', new T.CylinderGeometry(4.5, 4.5, 2, 8), [0, -3, 0]); k.add('orange', new T.CylinderGeometry(4.46, 4.46, 0.5, 8), [0, 3, 0]);
	ringOf(4, (a) => { const p = polar(6.4, a + PI / 4, 1); k.ring('steel', 1.9, 0.16, p, 'y'); k.ring('orange', 1.6, 0.12, p, 'x'); k.cyl('copper', 1.2, 0.7, p, 'z'); k.rod('steel', polar(4.2, a + PI / 4, 1), polar(4.6, a + PI / 4, 1), 0.3); });
	for (const s of [-1, 1]) { k.truss('steel', [s * 4.4, -1, 0], [s * 14.4, -1, 0], 0.9, 0.05); k.box('white', 1, 1, 1.4, [s * 14.6, -1, 0]); k.cyl('graphite', 0.34, 0.6, [s * 14.6, -1, 1], 'z'); k.wing('pv', [0, -2, s * 10], [0, 0, 1], [1, 0, 0], 11, 6, 6); k.box('rad', 0.1, 6, 6, [s * 6.4, -7, 0], undefined, 0.02); k.rod('steel', [s * 4.2, -3.6, 0], [s * 6.4, -4.4, 0], 0.18); }
	k.lathe('white', [[0.1, 0], [1.2, 0.3], [2, 0.9], [1.2, 0.2], [0.1, -0.1]], [0, 5.6, 0], [0.4, 0, 0]); ringOf(3, (a) => k.thruster(0.6, polar(2.2, a, -5), [-PI / 2, 0, 0])); k.ball('lampA', 0.16, [0, 5, 1.8]);
	return k.build();
};

export const DESIGNS: Record<string, Design> = {
	'bom-0-1': { size: 20, build: scoutCraft, callouts: [['Solar arrays · 3.6–4 kW BOL', [7, 0, 0]], ['VNIR/SWIR + thermal-IR remote sensing', [-0.3, 0.2, 1.8]], ['Sampler arm (T18)', [1.05, -3.4, 3]], ['X/Ka high-gain antenna', [0, 1.9, -0.6]]] },
	'bom-0-2': { size: 4.5, build: minerRobot, callouts: [['Enclosed drum head · ~2 t/h', [0, 1.1, 2]], ['Gripping feet (T16)', [1.95, 0.1, 0.8]], ['2 kV DC power tether', [0, 1.7, -1.6]], ['Sealed canister', [0, 2.9, -0.55]]] },
	'bom-0-3': { size: 71, build: processingPlant, callouts: [['Process lines ×3', [-20, 18, 48]], ['Spun induction melter', [0, 19.5, 22]], ['Magnetic sorting drum', [20, 11, 6]], ['Radiators · ~1,700 m² of surface', [38, 36, 25]], ['Tailings, kept enclosed', [-10, 7.4, 60]], ['Product pallets for the tugs', [16, 7.4, 55]]] },
	'bom-0-4': { size: 102, build: freighter, callouts: [['Product pallet · 150–300 t', [0, 4, 18.5]], ['Sealed iodine cassettes · 100–150 t', [3.6, 3.6, -1.5]], ['Arrays ~4,200 m² · 1.2–2.0 MWe at 1.3 AU EOL', [32, 0, 5]], ['Hall cluster · 20 × ~100 kW', [0, 0, -18]]] },
	'bom-0-5': { size: 28, build: surfaceArray, callouts: [['Roll-out blanket · ~350 W/m²', [8, 7, 0]], ['Mast and azimuth drive', [0, 4, 0]], ['Ground anchors', [3.2, 0.2, 0]], ['Converter and tether outlet', [3.4, 1.6, -2]]] },
	'bom-0-6': { size: 13, build: volatilesSkid, callouts: [['Batch retorts ×2', [-3, 3.4, 1]], ['Frost-deposition capture train', [2.8, 3.4, 0.9]], ['Radiators · 2 × 37 m², two-sided', [5, 6.8, 2]]] },
	'bom-0-8': { size: 18, build: launchStack, callouts: [['Fairing up to 8 × 18 m', [0, 17, -2]], ['Earth departure carrier', [0, 3.2, 1.7]], ['Iodine cartridges ×2, ~5 t each', [1.6, 6.4, 0.6]]] },
	'bom-0-9': { size: 18, build: groundAntenna, callouts: [['18 m dish, X and Ka band (Claude)', [0, 12, 9]], ['Azimuth and elevation drives', [3.2, 8.4, 0]], ['Command security and timing hut', [-9, 3, 4]]] },
	'bom-0-12': { size: 20, build: pathfinder, callouts: [['Centrifugal induction melt cell', [0, 3, 0.7]], ['Cutter head in a sealed box', [0, -2.4, 3]], ['Arrays · 60–80 kWe', [7, 0, 2]], ['Docking port', [0, 0, 1.9]], ['Canister', [-1.7, -0.4, 0.4]]] },
	'bom-0-13': { size: 28, build: receivingNode, callouts: [['Product berths (preloaded latches)', [2.6, 3.2, 3]], ['Independent disposal unit', [0, -6, -8.5]], ['Arrays · 60–100 kW', [10, 0, -7.6]], ['Docking port', [0, 0, 14]]] },
	'bom-0-14': { size: 5, build: sparesPallet, callouts: [['Thruster unit', [-1.7, 1.7, 0.6]], ['Power processing units', [-1.5, 1.5, -0.8]], ['Cutting drum', [0.8, 1.3, 0.7]], ['Sealed pods', [2.1, 1.3, 0.75]]] },
	'bom-0-15': { size: 10, build: containment, callouts: [['Enclosed work cell (shrouds: bom-0-2, or here per GPT)', [0, 2.6, 0]], ['Edge seal and curtains', [2.6, 0.3, 2.8]], ['Stereo ejecta cameras and witness plates', [4.2, 4.6, 1.6]], ['Sentinel on a scout bus, 2–10 km out (shown close)', [0, 9, 0]]], note: 'The sentinel really flies 2–10 km away; it is drawn close and at a third of its size.' },
	'bom-0-16': { size: 4, build: iodinePallet, callouts: [['Sealed cartridge · ~5 t of iodine', [0, 1.4, 0.55]], ['Heated outlet valve', [1.25, 2.1, 0]], ['Pallet with latches', [-1.6, 0.2, 0.7]]] },
	'bom-1-1': { size: 277, build: openCollector, callouts: [['Solar film', [70, 1, 40]], ['Booms', [120, 1, 68]], ['Hub: avionics, thrusters', [0, 3, 0]]], detail: { label: 'Hub while the film unrolls', build: hubDetail } },
	'bom-1-2': { size: 1000, build: blanket, callouts: [['Independent segments 10–50 m² with MPPT', [180, 2, 90]], ['Edge boom', [480, 0, 10]]], detail: { label: 'Strip coming off its roll', build: blanketRoll } },
	'bom-1-3': { size: 5, build: spiderAtWork, callouts: [['Two arms, four legs', [1.6, 0.8, 1.4]], ['Grippers · <1 mm precision', [1.1, 1.4, 2.4]], ['Body: vision, power', [0, 0.7, 0]]] },
	'bom-1-4': { size: 131, build: assemblyNode, callouts: [['Cradle: collector kit under test', [-20, 7, 0]], ['Radiators · ~3,000 m² of surface', [32, 1, 26]], ['Manipulators · 4', [-14, 9.5, 10]], ['Truss of 8 m bays with plug-in pallets', [0, 8, -20]], ['Supply tug', [-34, -20, 14]]] },
	'bom-1-5': { size: LEN, build: massDriver, callouts: [['Coils every 4 m', [420, 6, 0]], ['Power banks and radiators', [700, 10, -26]], ['Muzzle · 2.4 km/s', [LEN, 8, 0]], ['Breech and packing hall', [-20, 14, 0]], ['Solar field', [1000, 34, -100]]], detail: { label: 'Breech, power banks and first coils', build: breechDetail } },
	'bom-1-6': { size: 33.4, build: lunarTug, callouts: [['Solar arrays · ~196 m²', [10, 0, -3]], ['Hall thrusters', [0, 0, -5.4]], ['Rack of lunar packages', [0, 1.6, 5.6]]] },
	'bom-1-7': { size: 3.5, build: controlUnit, callouts: [['Optical ranging head (±1 m)', [0.85, 0.7, 1.6]], ['Patch antenna', [-0.95, 0.6, 1.2]], ['Rad-hard computer inside', [0, 1.1, 0]]] },
	'bom-1-8': { size: 64, build: feedstockPlant, callouts: [['Bucket-wheel digger', [-66, 4.6, 24]], ['Haulers', [-58, 3.4, 25]], ['Press', [-47.6, 7.6, 1]], ['Sintering furnace', [-41.6, 5, 1.4]], ['Banding ring', [-31.5, 4.2, 1]], ['Loading crane to the launcher', [-22, 7, 3]]] },
	'bom-1-9': { size: 136, build: cargoCatcher, callouts: [['Braked net · 100 m', [20, 16, -18]], ['Retrieval craft ×6', [24, 22, 26]], ['One week of cargo', [0, -64, 6]], ['Drive and power section', [0, -88, 4]]] },
	'bom-2-1': { size: 277, build: powerCollector, callouts: [['Solar film', [70, 1, 40]], ['Laser emitter sheet, turns to the relay · 120 m on a 50,000 m² unit (rq-2-36)', [-33, -105, 14]], ['Turning joint', [0, -85, 0]], ['Booms', [120, 1, 68]]], detail: { label: 'Hub while the film unrolls', build: hubDetail } },
	'bom-2-2': { size: 42, build: servicer, callouts: [['Arrays · 8.5 m span', [14, 0.6, 0]], ['Swap-out arms', [4.4, -2, 5.8]], ['Ka-band antenna 0.3 m', [0, 3.4, -1.2]], ['Spare units', [1.9, -1.8, 3.6]]] },
	'bom-2-3': { size: 213, build: foundry, callouts: [['Solar furnace', [20, 20, -54]], ['Ore intake', [0, 21, -126]], ['Rolling mill', [0, 7, -14]], ['Solar film line', [-13, 8, 36]], ['Collector assembly ring', [0, 16, 80]], ['Radiators', [70, 10, 30]]] },
	'bom-2-4': { size: 6500, build: relayStation, callouts: [['Light receiver · 6.5 km', [1500, 25, 900]], ['Radiators · ~12 km² with the receiver back', [0, -90, 1290]], ['Microwave transmitters · 10 × 1 km', [1720, -1120, 0]], ['Turning joint: cells to the swarm, discs to Earth', [150, -420, 0]], ['Power conversion', [180, -640, 0]]], detail: { label: 'One receiver tile', build: relayDetail } },
	'bom-2-5': { size: 4000, build: rectenna, callouts: [['Rectenna rows · 4 km across', [0, 40, 0]], ['Substation', [2350, 60, 0]], ['Grid connection', [3000, 90, 0]], ['Safety margin', [-1500, 20, 1750]]], detail: { label: 'Rows on posts, crops below', build: rectennaDetail } },
	'bom-3a-1': { size: 5.2, build: computeTile, callouts: [['Solar cells on the sunward face', [0.6, 0.2, 0.6]], ['Compute modules below', [1.6, -0.2, 0.6]], ['Radiator fins', [0, -0.6, 1.2]], ['Optical edge links', [2.5, 0, 0]]] },
	'bom-3a-2': { size: 6, build: opticalRelay, callouts: [['1 m telescope', [0, 0.6, 1.8]], ['Fine-pointing gimbal', [0.8, 0, 0.9]], ['Power wings', [2.2, 0, -0.8]]] },
	'bom-3a-3': { size: 17.55, build: hotRadiator, callouts: [['Rip-stop cells (1–10 m)', [4.6, 0.1, 2.6]], ['Heat-pipe manifold', [0, 0.5, 0]]] },
	'bom-3a-4': { size: 1265, build: largeFoundry, callouts: [['Replication bays ×10', [0, 100, -240]], ['Radiators · 375,000 m²', [380, 4, 170]], ['Solar concentrators', [0, 290, 0]], ['Phase 2 factory, to scale', [0, -240, -60]]] },
	'bom-3a-6': { size: 10000, build: coilgun, callouts: [['Asteroid anchor', [-5300, 500, 0]], ['Coil stages', [0, 90, 0]], ['Radiators and power', [1500, 0, 330]], ['10 t slug', [5500, 80, 0]]], detail: { label: 'Muzzle stages with a 10 t slug', build: coilgunDetail }, note: 'Coils and the slug are drawn about ten times too large; the close-up is to scale.' },
	'bom-3a-7': { size: 54, build: apertureHub, callouts: [['Transmit mirror segments', [16, 3, 10]], ['Hub: power conditioning', [0, -8, 5]], ['Secondary', [0, 27, 0]]] },
	'bom-3a-8': { size: 4, build: crawler, callouts: [['Gripping pads', [1.5, -1, 0.9]], ['Tile being carried', [0, 0.9, 0]]] },
	'bom-3b-1': { size: 100, build: statiteMirror, callouts: [['Reflective film (light pressure = gravity)', [20, 0.4, 10]], ['Attitude vanes', [46, 0, 27]], ['Control mast', [0, -9.4, 0]]], detail: { label: 'Film edge and tension truss', build: filmDetail }, note: THICK },
	'bom-3b-2': { size: 100, build: nozzle, callouts: [['Magnetic throat', [-30, 4, 0]], ['Superconducting nozzle coils', [20, 14, 0]], ['Plasma exhaust', [60, 0, 0]], ['Fuel intake', [-52, 6, 0]]], note: THICK },
	'bom-3b-3': { size: 100, build: windLoop, callouts: [['Superconducting loop', [50, 0, 0]], ['Field lines funnel the solar wind', [0, 40, 0]]], note: THICK },
	'bom-3b-4': { size: 100, build: massLifter, callouts: [['Coil stack (10–60 T, 20–60 K)', [50, 2, 0]], ['Lifted plasma column', [0, -60, 0]]], note: THICK },
	'bom-3b-5': { size: 100, build: heliumPlant, callouts: [['Rotating plasma column (E×B)', [0, 0, 0]], ['Confinement coils 3–50 T', [24, 8, 0]], ['Helium stores', [18, 18, 0]]], note: THICK },
	'bom-3b-6': { size: 100, build: accelerator, callouts: [['Accelerating coils · 50–100 T', [0, 10, 0]], ['Exhaust ~0.01 c', [70, 0, 0]]], note: THICK },
	'bom-3b-7': { size: 100, build: deepRelay, callouts: [['Rectenna array · 50 km', [30, 0.5, 12]], ['Relay hub', [0, -8, 0]], ['Onward transmitter', [6, -13, 0]]], note: THICK },
	'bom-3b-8': { size: 29, build: stabiliser, callouts: [['Control-moment gyros', [4.6, 1.6, 4.6]], ['Alignment sensor booms', [14.6, -0.4, 0]], ['Thrusters', [0, -5.6, 0]]] }
};

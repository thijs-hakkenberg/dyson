/** Stations and ground plant shared by the explorer and the film. All in metres. */
import * as T from 'three';
import { Kit, skin, type V3 } from './kit';

type Ground = (x: number, z: number) => number;

/** Asteroid plant, one line: intake and drum, spun melter ring, casting line, radiators. Open on the −x side. RC is the melter centre. */
export function plantHall(k: Kit, PX: number, gh: Ground, RC: V3) {
	const Y0 = 6;
	k.truss('steel', [PX - 2.6, Y0, -2], [PX - 2.6, Y0, 52], 1, 0.05, 1.6); k.truss('steel', [PX + 2.6, Y0, -2], [PX + 2.6, Y0, 52], 1, 0.05, 1.6);
	for (let z = -1; z <= 51; z += 13) for (const s of [-1, 1]) { const x = PX + s * 4.5, y = gh(x, z); k.rod('white', [PX + s * 2.6, Y0, z], [x, y + 0.3, z], 0.2, 12); k.cyl('graphite', 0.9, 0.2, [x, y + 0.15, z]); k.cyl('orange', 0.45, 0.25, [x, y + 0.3, z]); k.rod('steel', [PX + s * 2.6, Y0 - 0.5, z + 2.6], [x, y + 0.9, z], 0.06); }
	const bay = (z0: number, z1: number, h: number) => { // open-fronted module
		const L = z1 - z0, c = (z0 + z1) / 2; k.box('white', 0.2, h, L, [PX + 3, Y0 + 0.6 + h / 2, c]); k.box('dark', 5.6, 0.16, L, [PX + 0.2, Y0 + 0.62, c]); k.box('white', 5.6, 0.2, L, [PX + 0.2, Y0 + 0.6 + h, c]);
		for (const z of [z0, z1]) { k.box('white', 5.6, h, 0.16, [PX + 0.2, Y0 + 0.6 + h / 2, z]); k.box('haz', 0.1, h, 0.2, [PX - 2.66, Y0 + 0.6 + h / 2, z], undefined, 0.01); } k.box('orange', 0.12, 0.22, L, [PX - 2.66, Y0 + 0.6 + h, c]); k.box('haz', 0.12, 0.16, L, [PX - 2.66, Y0 + 0.62, c], undefined, 0.01);
		for (let z = z0 + 1.2; z < z1; z += 2.2) { k.box('lampW', 1.6, 0.05, 0.14, [PX + 0.8, Y0 + 0.44 + h, z], undefined, 0); k.box('grey', 0.14, h - 0.2, 0.14, [PX + 2.84, Y0 + 0.6 + h / 2, z + 0.9]); }
		k.pipe('copper', [[PX + 2.6, Y0 + h - 0.3, z0 + 0.3], [PX + 2.6, Y0 + h - 0.35, c], [PX + 2.6, Y0 + h - 0.3, z1 - 0.3]], 0.08); k.pipe('steel', [[PX + 2.65, Y0 + 1.1, z0 + 0.3], [PX + 2.65, Y0 + 1.2, c], [PX + 2.65, Y0 + 1.1, z1 - 0.3]], 0.1);
	};
	// intake and drum
	bay(0, 14, 7); k.cyl('steel', 0.75, 1.1, [PX, 13.7, 2.4]); k.ring('orange', 0.78, 0.07, [PX, 14.2, 2.4]); k.box('grey', 2.6, 2.2, 2.4, [PX, 12.2, 2.4]); k.box('steel', 2.4, 0.12, 5.2, [PX, 11.9, 5.6], [0.16, 0, 0]); for (const s of [-1, 1]) k.box('grey', 0.08, 0.4, 5.2, [PX + s * 1.2, 12.05, 5.6], [0.16, 0, 0]);
	k.box('dark', 2.6, 1.9, 0.12, [PX, 7.9, 12.0], [0.25, 0, 0]); k.box('dark', 2.6, 0.12, 1.6, [PX, 7.0, 12.8]); k.box('grey', 2.6, 1.9, 0.12, [PX, 7.9, 13.6]);
	k.box('steel', 2.4, 0.1, 6.6, [PX, 7.15, 9]); // metal belt, runs under the bin
	for (const s of [-1, 1]) k.box('grey', 0.24, 2.6, 0.5, [PX + s * 1.62, 9.2, 8.4]);
	// melter ring
	const RR = 5.6;
	k.ring('white', RR + 0.35, 0.42, [PX, RC[1], RC[2]], 'x', 90); k.ring('orange', RR + 0.35, 0.44, [PX, RC[1], RC[2]], 'x', 8); k.ring('steel', RR + 0.8, 0.12, [PX - 0.5, RC[1], RC[2]], 'x', 90); k.cyl('dark', RR + 0.3, 0.2, [PX + 1.8, RC[1], RC[2]], 'x');
	for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283; k.box('steel', 0.8, 0.26, 0.5, [PX, RC[1] + Math.cos(a) * (RR + 0.72), RC[2] + Math.sin(a) * (RR + 0.72)], [a, 0, 0]); if (i % 5 === 0) k.box('white', 1.5, 1, 1.2, [PX + 0.3, RC[1] + Math.cos(a + 0.785) * (RR + 1), RC[2] + Math.sin(a + 0.785) * (RR + 1)], [a + 0.785, 0, 0]); }
	for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283; k.box('lampA', 0.05, 0.12, 0.3, [PX - 0.44, RC[1] + Math.cos(a) * (RR + 0.35), RC[2] + Math.sin(a) * (RR + 0.35)], [a, 0, 0], 0); }
	for (const s of [-1, 1]) { k.box('white', 3, 5, 0.7, [PX + 0.3, 8.2, RC[2] + s * 5.4], [s * 0.22, 0, 0]); }
	k.cyl('steel', 0.9, 2, [PX + 1.4, RC[1], RC[2]], 'x'); k.pipe('steel', [[PX, 7.3, 12.3], [PX + 2.4, 8, 14.5], [PX + 2.5, 10, 18], [PX + 2.2, RC[1], RC[2]]], 0.32);
	// casting line
	bay(31, 47, 5.6); k.box('steel', 1.5, 0.14, 14, [PX, 8.55, 38.4]); for (let z = 31.6; z < 45.4; z += 0.55) k.cyl('graphite', 0.1, 1.44, [PX, 8.66, z], 'x'); for (const s of [-1, 1]) k.box('grey', 0.1, 0.3, 14, [PX + s * 0.78, 8.7, 38.4]);
	k.box('grey', 2.2, 2.2, 1.8, [PX, 10.6, 32.2]); k.cyl('copper', 0.5, 0.6, [PX, 9.35, 32.2], 'y', 0.75); k.pipe('hot', [[PX, RC[1] - 4.6, RC[2] + 4.4], [PX, 10.4, 28.6], [PX, 11, 31.4]], 0.16); k.pipe('steel', [[PX + 0.35, RC[1] - 4.6, RC[2] + 4.4], [PX + 0.35, 10.4, 28.6], [PX + 0.35, 11, 31.4]], 0.24);
	for (let z = 35; z < 43; z += 1.6) { k.box('rad', 2, 0.06, 1.2, [PX, 11.2, z], undefined, 0.01); k.rod('steel', [PX, 11.2, z], [PX, 12.1, z], 0.05); }
	// radiators above, edge on to the Sun; storage rack
	for (const z of [4, 9.5, 34, 39.5, 45]) { k.box('radBig', 13, 0.12, 4.8, [PX + 11, 14.4, z], [0, 0, 0.62], 0.02); k.rod('steel', [PX + 3, 12.6, z], [PX + 5.5, 10.6, z], 0.12); k.rod('steel', [PX + 3, 9, z], [PX + 7, 11.6, z], 0.1); }
	k.box('white', 4, 4, 4, [PX + 1, 8.6, 27.6].map((v, i) => (i === 0 ? v + 4 : v)) as V3); k.lathe('white', [[0.1, 0], [1.2, 0.3], [2, 0.9], [1.2, 0.2], [0.1, -0.1]], [PX + 2, 13.4, 49], [0, 0, 0.4]);
	k.truss('steel', [PX, Y0 + 0.6, 50], [PX, 17, 50], 1.1, 0.05); k.ball('lampA', 0.14, [PX, 17.3, 50]);
}
/** What three plant lines share, centred on x = cx: a row of radiators behind them, product pallets, tailings tanks. */
export function plantYard(q: Kit, cx: number) {
	const X = cx + 38; for (let i = 0; i < 10; i++) q.box('radBig', 0.14, 23, 7.2, [X, 24, -9.2 + i * 7.6], [0, 0, 0], 0.02);
	q.truss('steel', [X, 12, -13], [X, 12, 63], 1, 0.06, 2); for (const z of [-6, 25, 56]) { q.rod('white', [X, 12, z], [X + 3, 0, z], 0.3); q.rod('white', [X, 12, z], [X - 3, 0, z], 0.3); } q.rod('steel', [cx + 24, 12, 25], [X, 12, 25], 0.25);
	q.box('dark', 46, 0.3, 5, [cx, 5.4, 54]); for (let i = 0; i < 9; i++) q.box('steel', 3.6, 0.8 + (i % 3) * 0.5, 3.4, [cx - 20 + i * 5, 6, 54.2]);
	q.cyl('white', 2.6, 9, [cx - 10, 4.2, 58], 'x'); q.cyl('orange', 2.64, 0.6, [cx - 7, 4.2, 58], 'x'); q.cyl('white', 2.6, 9, [cx + 8, 4.2, 58], 'x');
}
/** Drum that sorts crushed ore by magnet, axis x. */
export function oreDrum() {
	const drum = new Kit(); drum.cyl('steel', 1.7, 2.5, [0, 0, 0], 'x'); for (const s of [-1, 1]) { drum.ring('copper', 1.62, 0.1, [s * 1.27, 0, 0], 'x'); for (let i = 0; i < 10; i++) { const a = i * 0.628; drum.box('copper', 0.08, 0.28, 0.5, [s * 1.27, Math.cos(a) * 1.15, Math.sin(a) * 1.15], [a, 0, 0]); drum.box(i % 2 ? 'dark' : 'orange', 0.07, 0.5, 0.18, [s * 1.26, Math.cos(a) * 0.65, Math.sin(a) * 0.65], [a, 0, 0]); } } drum.cyl('graphite', 0.3, 3.4, [0, 0, 0], 'x');
	return drum.build();
}
/** The spinning part of the melter: four pots on arms, axis x. */
export function melterRotor() {
	const s = new Kit(); s.cyl('white', 1.0, 1.2, [0, 0, 0], 'x'); s.cyl('orange', 0.7, 1.4, [0, 0, 0], 'x'); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2, e = new T.Matrix4().makeRotationX(a), t2 = new Kit();
			t2.truss('steel', [0, 0.9, 0], [0, 3.2, 0], 0.55, 0.035, 0.5); const cutL = (m: 'white' | 'dark', q: [number, number][]) => t2.add(m, new T.LatheGeometry(q.map(([x, y]) => new T.Vector2(x, y)), 36, -0.35, 3.85), [0, 3.3, 0]); cutL('white', [[1.05, 0], [1.22, 0.02], [1.22, 1.5], [1.0, 1.75], [0, 1.75]]); cutL('dark', [[1.05, 0], [1.0, 0.05], [1.0, 1.3], [0.7, 1.5], [0, 1.52]]); for (const y of [0.35, 0.65, 0.95, 1.25]) t2.add('copper', new T.TorusGeometry(1.29, 0.07, 10, 40, 3.85).rotateX(Math.PI / 2).rotateY(-1.92 + Math.PI), [0, 3.3 + y, 0]);
			t2.lathe('hot', [[0, 0.62], [0.96, 0.62], [0.98, 1.25], [0.68, 1.46], [0, 1.48]], [0, 3.3, 0]); t2.cyl('rad', 0.95, 0.1, [0, 3.88, 0]);
			for (const [m, gs] of t2.by) for (const q of gs) s.raw(m, q, e); }
	return s.build();
}
export const TY = 2.7; // height of the bore above the ground
/** Reusable carrier: an open magnetic sled around a 100 kg package. Bore axis is x. */
export function carrier() {
	const k = new Kit();
	for (const x of [-0.75, 0, 0.75]) { k.ring('copper', 0.56, 0.075, [x, 0, 0], 'x', 40); k.ring('white', 0.65, 0.045, [x, 0, 0], 'x', 40); }
	for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + 0.52; if (Math.abs(a - Math.PI / 2 - 0) < 0.2) continue; k.box('steel', 1.9, 0.07, 0.07, [0, Math.cos(a) * 0.6, Math.sin(a) * 0.6]); }
	k.lathe('white', [[0, 0], [0.4, 0], [0.62, 0.1], [0.62, 0.2], [0, 0.2]], [-1.1, 0, 0], [0, 0, -Math.PI / 2]); k.ring('orange', 0.62, 0.05, [-0.95, 0, 0], 'x', 40);
	for (const s of [-1, 1]) { k.box('dark', 1.5, 0.14, 0.2, [0, -0.62, s * 0.36]); k.ball('lampG', 0.035, [0.85, 0.3, s * 0.58]); }
	return k.build();
}
export function wheelRover(bodyL: number) {
	const g = new T.Group(), k = new Kit(); k.box('grey', bodyL, 0.5, 2.1, [0, 1.15, 0]); k.box('steel', bodyL * 0.9, 0.18, 2.6, [0, 0.85, 0]);
	g.add(k.build()); const wk = new Kit(); wk.cyl('graphite', 0.62, 0.5, [0, 0, 0], 'z'); for (let i = 0; i < 16; i++) { const a = i * 0.3927; wk.box('steel', 0.06, 0.1, 0.52, [Math.cos(a) * 0.63, Math.sin(a) * 0.63, 0], [0, 0, a], 0); } wk.cyl('orange', 0.2, 0.54, [0, 0, 0], 'z'); const w0 = wk.build();
	const ws: T.Object3D[] = []; for (const x of [-0.38, 0, 0.38]) for (const s of [-1, 1]) { const w = w0.clone(); w.position.set(x * bodyL, 0.62, s * 1.45); g.add(w); ws.push(w); }
	return { g, roll: (d: number) => ws.forEach((w) => (w.rotation.z = -d / 0.62)) };
}

/** Bucket-wheel digger, working towards +x. */
export function digger() {
	const dig = wheelRover(5); { const k = new Kit(); k.box('white', 2.6, 1.3, 1.9, [-1, 2, 0]); k.box('orange', 2.62, 0.16, 1.92, [-1, 2.45, 0]); for (let i = 0; i < 5; i++) k.box('grey', 0.05, 0.05, 1.2, [0.32, 1.75 + i * 0.14, 0], undefined, 0); for (const z of [-0.2, 0.2]) k.cyl('graphite', 0.07, 0.08, [-1.78, 4.05, 0.6 + z * 0.5], 'x'); k.cyl('steel', 0.05, 1.6, [-2, 3.2, 0.6]); k.box('white', 0.4, 0.22, 0.3, [-2, 4.05, 0.6]); k.box('pv', 2.4, 0.05, 1.9, [-1, 2.75, 0], [0, 0, 0.12], 0); for (const s of [-1, 1]) { k.box('white', 4.2, 0.3, 0.16, [2.9, 1.75, s * 0.95], [0, 0, 0.12]); k.box('lampW', 0.1, 0.18, 0.3, [0.35, 2.7, s * 0.7], undefined, 0); } k.box('steel', 5.2, 0.12, 0.9, [-3.6, 2.6, -0.2], [0, 0, -0.42]); for (const s of [-1, 1]) k.box('grey', 5.2, 0.3, 0.06, [-3.6, 2.72, -0.2 + s * 0.45], [0, 0, -0.42]); dig.g.add(k.build()); }
	const wheel = new T.Group(); { const k = new Kit(); k.cyl('steel', 0.95, 1.5, [0, 0, 0], 'z'); for (const s of [-1, 1]) { k.ring('orange', 1.05, 0.06, [0, 0, s * 0.8], 'z', 40); } for (let i = 0; i < 10; i++) { const a = i * 0.6283; k.box('grey', 0.5, 0.1, 1.5, [Math.cos(a) * 1.15, Math.sin(a) * 1.15, 0], [0, 0, a + 0.5], 0.02); k.box('steel', 0.1, 0.42, 1.5, [Math.cos(a) * 1.3, Math.sin(a) * 1.3, 0], [0, 0, a + 0.1], 0.02); } wheel.add(k.build()); } wheel.position.set(4.9, 1.35, 0); dig.g.add(wheel);
	return { ...dig, wheel };
}
/** Robot cart with a tipping tub of soil: no cab, the same at both ends, steered by cameras and lidar. */
export function hauler() {
	const h = wheelRover(4.6), k = new Kit(), b = new Kit(); // b: the bed, which tips about its −z edge
	k.box('grey', 4.3, 0.22, 1.7, [0, 1.42, 0]); for (const s of [-1, 1]) k.cyl('steel', 0.09, 1.5, [0.9, 1.62, s * 0.7], 'x'); // tipping rams
	b.box('orange', 3.6, 0.1, 2.2, [0, 1.6, 0]); for (const s of [-1, 1]) { b.box('orange', 3.7, 0.95, 0.1, [0, 2.02, s * 1.2], [s * 0.24, 0, 0]); b.box('steel', 3.8, 0.1, 0.16, [0, 2.48, s * 1.31]); b.box('orange', 0.1, 0.95, 2.3, [s * 1.85, 2.02, 0], [0, 0, -s * 0.2]); b.box('steel', 0.16, 0.1, 2.66, [s * 1.95, 2.48, 0]); for (const x of [-1.2, -0.4, 0.4, 1.2]) b.box('steel', 0.08, 0.9, 0.08, [x, 2.0, s * 1.28], [s * 0.24, 0, 0]); }
	for (const s of [-1, 1]) { // a flat sensor bar at each end
		k.box('white', 0.34, 0.3, 1.9, [s * 2.3, 1.32, 0]); k.box('haz', 0.08, 0.16, 1.7, [s * 2.5, 1.12, 0], undefined, 0.01);
		for (const z of [-0.72, 0.72]) { k.cyl('graphite', 0.085, 0.08, [s * 2.5, 1.36, z], 'x'); k.cyl('steel', 0.1, 0.05, [s * 2.47, 1.36, z], 'x'); k.box('lampW', 0.03, 0.07, 0.24, [s * 2.48, 1.36, z * 0.62], undefined, 0); }
		k.cyl('graphite', 0.13, 0.15, [s * 2.3, 1.56, 0]); k.cyl('steel', 0.14, 0.04, [s * 2.3, 1.66, 0]); // lidar
	}
	k.cyl('steel', 0.035, 1.5, [-2.3, 2.2, 0.82]); k.box('white', 0.2, 0.12, 0.34, [-2.3, 2.98, 0.82]); for (const z of [-0.1, 0.1]) k.cyl('graphite', 0.045, 0.05, [-2.18, 2.98, 0.82 + z], 'x'); k.cyl('steel', 0.012, 0.6, [-2.3, 3.3, 0.72]); k.ball('lampA', 0.05, [-2.3, 3.1, 0.95]); // camera mast
	k.box('white', 0.9, 0.42, 0.24, [0, 1.12, 1.02]); k.box('rad', 0.9, 0.36, 0.03, [0, 1.12, -1.02], undefined, 0); // battery and radiator
	h.g.add(k.build());
	const heap = new T.Mesh(new T.SphereGeometry(1, 24, 12).scale(1.85, 0.5, 1.2), skin(new T.MeshStandardMaterial({ color: '#4b4844', roughness: 1 }), 'rock', 0.3)); heap.castShadow = true;
	const bed = new T.Group(), body = b.build(); bed.position.set(0, 1.55, -1.1); body.position.set(0, -1.55, 1.1); heap.position.set(0, 0.7, 1.1); bed.add(body, heap); h.g.add(bed);
	return { ...h, bed, heap };
}
/** Packing hall: hopper, press, furnace, banding ring, loading gantry. Open on the +z side. */
export function packHall(k: Kit, BAND_X: number, LOAD_X: number) {
	const x0 = -57, x1 = -15, L = x1 - x0, cx = (x0 + x1) / 2;
	k.box('grey', L, 0.5, 13, [cx, 0.55, -0.5]); k.box('haz', L, 0.12, 0.3, [cx, 0.82, 5.8], undefined, 0.01); k.box('white', L, 8, 0.3, [cx, 4.8, -6.6]);
	for (let x = x0; x <= x1 + 0.1; x += 7) { k.box('white', 0.45, 8.2, 0.7, [x, 4.8, -6.1]); k.box('white', 0.4, 0.7, 12.6, [x, 8.9, -0.5]); if (x < x0 + 1 || x > x1 - 1 || Math.abs(x + 36) < 1) { k.box('white', 0.32, 8.2, 0.32, [x, 4.8, 5.6]); k.box('orange', 0.36, 0.5, 0.36, [x, 1.6, 5.6]); } }
	for (let z = -5.6; z <= 5.8; z += 1.9) k.box('steel', L, 0.16, 0.2, [cx, 9.15, z]);
	k.box('white', L, 0.18, 6, [cx, 9.4, -3.5]); // regolith-covered roof over the back half
	for (let x = x0 + 3.5; x < x1; x += 7) for (const z of [-4, 1.5]) k.box('lampW', 2.6, 0.08, 0.22, [x, 8.45, z], undefined, 0);
	for (let x = x0 + 2; x < x1; x += 3.4) { k.box(x % 2 > 1 ? 'grey' : 'dark', 2.2, 2.4 + (x % 3), 1.2, [x, 2.2, -5.4]); k.box('lampG', 0.3, 0.06, 0.03, [x, 2.6, -4.78], undefined, 0); } k.pipe('copper', [[x0 + 1, 7.4, -5.9], [cx, 7.3, -5.9], [x1 - 1, 7.4, -5.9]], 0.14); k.pipe('steel', [[x0 + 1, 6.9, -5.9], [cx, 7, -5.9], [x1 - 1, 6.9, -5.9]], 0.2);
	// hopper, press, furnace
	k.add('white', new T.CylinderGeometry(2.4, 0.9, 3.2, 4, 1, true).rotateY(Math.PI / 4), [-53, 6.2, 1]); k.box('grey', 2.4, 1.8, 2.4, [-53, 3.8, 1]); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box('steel', 0.2, 4.6, 0.2, [-53 + a * 1.5, 2.9, 1 + b * 1.5]); k.cyl('steel', 0.34, 4, [-50.4, 3.4, 1], 'x');
	for (const s of [-1, 1]) k.cyl('steel', 0.24, 5.4, [-47.6 + s * 1.2, 3.4, 1]); k.box('white', 3.6, 1.1, 2.2, [-47.6, 6.5, 1]); k.box('dark', 3.4, 0.9, 2.2, [-47.6, 1.3, 1]); k.box('orange', 3.62, 0.18, 2.22, [-47.6, 6.2, 1]);
	k.box('white', 5, 0.5, 2.6, [-41.6, 4.3, 0.9]); k.box('dark', 5, 2.8, 0.4, [-41.6, 2.8, -0.4]); k.box('dark', 5, 0.4, 2.4, [-41.6, 1.6, 0.9]); k.box('hot', 4.7, 0.05, 1.1, [-41.6, 4.0, 1], undefined, 0); for (let i = 0; i < 9; i++) k.box('hot', 0.08, 1.7, 0.05, [-43.7 + i * 0.52, 3, -0.16], undefined, 0); for (const s of [-1, 1]) k.box('white', 0.24, 2.8, 2.6, [-41.6 + s * 2.55, 2.9, 0.9].map((v, i) => (i === 1 ? 4.05 : v)) as V3, undefined, 0.04);
	k.box('steel', 21, 0.12, 1.1, [-36.5, 2.2, 1]); for (const s of [-1, 1]) k.box('grey', 21, 0.26, 0.08, [-36.5, 2.3, 1 + s * 0.6]); for (let x = -46.6; x < -26; x += 0.42) k.cyl('graphite', 0.08, 1.06, [x, 2.25, 1], 'z'); for (let x = -46; x < -26; x += 3.8) k.box('grey', 0.2, 1.4, 1, [x, 1.4, 1]);
	// banding station
	k.ring('white', 1.0, 0.16, [BAND_X, 2.75, 1], 'x', 48); k.ring('orange', 1.0, 0.17, [BAND_X, 2.75, 1], 'x', 6); k.box('grey', 0.8, 1.2, 1.4, [BAND_X, 1.3, 1]);
	// loading: gantry over the rail, spare carriers
	for (const x of [-28.9, -18.6]) for (const z of [-1.6, 3]) k.box('white', 0.24, 5.2, 0.24, [x, 3.4, z]); for (const z of [-1.6, 3]) { k.box('orange', 10.6, 0.3, 0.26, [-23.75, 6.1, z]); }
	k.box('steel', 26, 0.14, 0.2, [-11, TY - 0.86, 0.36]); k.box('steel', 26, 0.14, 0.2, [-11, TY - 0.86, -0.36]); for (let x = -23.6; x < 1; x += 1.6) { k.box('grey', 0.24, 0.16, 1.5, [x, TY - 1, 0]); k.box('grey', 0.3, TY - 1.1, 0.4, [x, (TY - 1.1) / 2 + 0.05, 0]); }
	k.box('grey', 1.6, 0.16, 6, [LOAD_X, TY - 0.9, -2.8]); k.box('lampA', 0.3, 0.3, 0.3, [-14.6, 9.9, 5.6]); 
}
/** Breech house and the first power banks of the mass driver. */
export function breech(k: Kit, banks = 6) {
	// breech house and power banks beside the track
	k.box('white', 3.4, 1.1, 4.4, [3, 4.9, 0]); k.box('white', 3.4, 4.4, 0.9, [3, 2.5, -1.9]); k.box('grey', 3.4, 2.4, 0.9, [3, 1.3, 1.9]); k.box('orange', 3.44, 0.24, 4.44, [3, 5.2, 0]); k.box('haz', 0.14, 1.1, 4.4, [1.25, 4.9, 0], undefined, 0.01);
	for (let i = 0; i < banks; i++) { const x = 14 + i * 14; k.box('white', 8, 2.6, 3, [x, 1.5, -7]); k.box('orange', 8.04, 0.2, 3.04, [x, 2.4, -7]); for (let j = 0; j < 5; j++) k.cyl('steel', 0.42, 1.2, [x - 3 + j * 1.5, 3.3, -7]); k.pipe('rubber', [[x, 1, -5.5], [x, 0.4, -3], [x, 1.2, -1.2]], 0.14); k.box('radBig', 6, 3.6, 0.1, [x, 4.9, -9.5], undefined, 0.01); }
}
/** Solar masts behind the hall. */
export function hallMasts(k: Kit, H: Ground) {
	for (let i = 0; i < 7; i++) { const x = -60 + i * 13, z = -24 - (i % 2) * 8, y = H(x, z); k.cyl('steel', 0.2, 12, [x, y + 6, z]); k.wing('pv', [x, y + 12, z], [0.6222, 0, 0.7828], [0, 1, 0], 10, 8, 4); }
}
/** One 8 m bay of the node's truss, 6 m square. */
export function trussBay() {
	const BAY = 8, W = 6;
	const bk = new Kit(); { const r = 0.13, h = W / 2, q = BAY / 2; for (const x of [-h, h]) for (const y of [-h, h]) { bk.rod('white', [x, y, -q], [x, y, q], r, 10); for (const z of [-q, q]) bk.ball('grey', 0.26, [x, y, z]); bk.box('orange', 0.34, 0.34, 0.5, [x, y, q]); }
		for (const z of [-q, 0]) { for (const x of [-h, h]) bk.rod('steel', [x, -h, z], [x, h, z], 0.09, 8); for (const y of [-h, h]) bk.rod('steel', [-h, y, z], [h, y, z], 0.09, 8); } for (const [z0, z1] of [[-q, 0], [0, q]]) { for (const x of [-h, h]) bk.rod('steel', [x, -h, z0], [x, h, z1], 0.06, 6); for (const y of [-h, h]) bk.rod('steel', [-h, y, z0], [h, y, z1], 0.06, 6); } bk.pipe('copper', [[1.5, -h + 0.3, -q], [1.5, -h + 0.35, 0], [1.5, -h + 0.3, q]], 0.1); }
	return bk.build();
}
/** Equipment pallet that plugs into the truss: 0 habitat-like module, 1 tanks, 2 film rolls, 3 electronics. */
export function pallet(kind: number) {
	const k = new Kit(); k.box('dark', 7, 0.5, 6.4, [0, 0, 0]); k.box('haz', 7.04, 0.14, 0.4, [0, 0.2, 3.1], undefined, 0.01);
		if (kind === 0) { k.cyl('white', 2.4, 6, [0, 2.7, 0], 'z'); for (const z of [-3, 3]) k.ball('white', 2.4, [0, 2.7, z], [1, 1, 0.35]); k.cyl('orange', 2.44, 0.4, [0, 2.7, 1.4], 'z'); k.cyl('grey', 1.1, 0.5, [0, 2.7, 3.9], 'z'); for (const x of [-1, 1]) k.box('lampW', 0.5, 0.3, 0.06, [x * 1.2, 3.6, 3.3], undefined, 0); }
		if (kind === 1) { for (const x of [-1.9, 1.9]) for (const z of [-1.7, 1.7]) k.ball('foil', 1.55, [x, 1.9, z]); k.pipe('steel', [[-1.9, 0.6, 0], [0, 0.9, 0.4], [1.9, 0.6, 0]], 0.12); }
		if (kind === 2) { for (let i = 0; i < 3; i++) { k.cyl('pv', 1.05, 5.2, [-2.2 + i * 2.2, 1.6, 0], 'z'); for (const z of [-2.7, 2.7]) k.cyl('steel', 1.2, 0.14, [-2.2 + i * 2.2, 1.6, z], 'z'); } }
		if (kind === 3) { for (let i = 0; i < 4; i++) k.box(i % 2 ? 'white' : 'grey', 1.5, 2.2, 5.4, [-2.5 + i * 1.7, 1.4, 0]); k.lathe('white', [[0.1, 0], [1.2, 0.3], [2.1, 1], [1.2, 0.2], [0.1, -0.1]], [0, 3.4, 0], [0.4, 0, 0.5]); }
	return k.build();
}
/** Factory as separate modules, so that a copy can be put together piece by piece. */
export function foundryModules(seg: number): { g: T.Group; name: string }[] {
	const out: { g: T.Group; name: string }[] = [], hi = seg >= 1, mod = (name: string, f: (k: Kit) => void) => { const k = new Kit(seg); f(k); out.push({ g: k.build(), name }); };
	for (let i = 0; i < 5; i++) mod('spine', (k) => { const z = -100 + i * 40; if (hi) k.truss('steel', [6, -4, z], [6, -4, z + 40], 6, 0.24, 6); else k.box('steel', 4, 4, 40, [6, -4, z + 20]); k.box('white', 5, 2.4, 9, [11, -4, z + 12]); k.box('orange', 5.1, 0.5, 3, [11, -3, z + 12]); });
	mod('intake', (k) => { k.ring('white', 19, 1.3, [0, 0, -128], 'z', 60); k.ring('orange', 19, 1.36, [0, 0, -128], 'z', 12); k.lathe('dark', [[4.6, 0], [6, 6], [11, 14], [18.4, 22]], [0, 0, -106], [-Math.PI / 2, 0, 0]); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; k.rod('steel', [Math.cos(a) * 19, Math.sin(a) * 19, -128], [Math.cos(a) * 4.8, Math.sin(a) * 4.8, -104], 0.3, 6); k.box('lampA', 0.8, 0.8, 0.5, [Math.cos(a) * 20.4, Math.sin(a) * 20.4, -128.6], undefined, 0); } k.cyl('grey', 5.2, 12, [0, 0, -98], 'z'); });
	mod('bins', (k) => { for (const [x, y] of [[-1, 7], [7, 7]]) { k.cyl('white', 4.4, 20, [x, y, -84], 'z'); k.cyl('orange', 4.46, 1.4, [x, y, -78], 'z'); } k.cyl('white', 4.6, 22, [0, -2, -80], 'z'); for (const z of [-90, -72]) k.ring('steel', 4.7, 0.25, [0, -2, z], 'z', 36); });
	mod('furnace', (k) => { const c: V3 = [0, 0, -54]; k.ball('white', 7.2, c); k.ring('orange', 7.2, 0.4, c, 'z', 48); k.ring('steel', 7.3, 0.3, c, 'y', 48); k.cyl('graphite', 3.6, 3, [6, 0, -54], 'x', 4.6); k.cyl('white_hot', 3.1, 0.3, [7.6, 0, -54], 'x'); for (const y of [-1, 1]) k.pipe('steel', [[-3, y * 6, -54], [-4, y * 9, -48], [-2, y * 8, -40], [0, y * 3, -36]], 0.8); });
	mod('mirror', (k) => { const n = 9, F = 40; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const y = i * 5.2, z = j * 5.2, r2 = y * y + z * z; if (r2 > 47 * 47 || r2 < 60) continue; const x = 47 - r2 / (4 * F), nr = new T.Vector3(-1, -y / (2 * F), -z / (2 * F)).normalize(); k.raw('mirror', new T.BoxGeometry(5, 0.14, 5), new T.Matrix4().compose(new T.Vector3(x, y, -54 + z), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), nr), new T.Vector3(1, 1, 1))); } for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; const e: V3 = [47 - 45 * 45 / 160 + 1, Math.cos(a) * 45, -54 + Math.sin(a) * 45]; k.rod('steel', [48, Math.cos(a) * 6, -54 + Math.sin(a) * 6], e, 0.4, 6); } k.ring('steel', 45, 0.5, [47 - 45 * 45 / 160 + 1, 0, -54], 'x', 70); k.rod('steel', [48, -5, -54], [9, -5, -46], 0.7, 8); k.rod('steel', [48, 5, -54], [9, 5, -46], 0.7, 8); });
	mod('mill', (k) => { for (let i = 0; i < 7; i++) { const z = -34 + i * 6; for (const y of [-1, 1]) { k.cyl('steel', 1.5, 13, [0, y * (1.75 + 0.5 * (1 - i / 7)), z], 'x'); } for (const x of [-7.4, 7.4]) { k.box('white', 1.6, 9, 2.6, [x, 0, z]); k.box('orange', 1.66, 0.7, 2.64, [x, 3.6, z]); } k.box('white', 16, 1.2, 1.6, [0, 5, z]); } k.box('dark', 12, 0.6, 42, [0, -4.4, -16]); });
	mod('film', (k) => { for (let i = 0; i < 6; i++) { const z = 14 + i * 9; k.box('white', 1.2, 10, 3, [-12, 0, z]); k.box('white', 1.2, 10, 3, [12, 0, z]); k.box(i % 2 ? 'grey' : 'white', 25, 2, 4.4, [0, 5.4, z]); k.box('orange', 25.1, 0.4, 0.8, [0, 4.6, z + 1.6]); k.box(i < 3 ? 'lampA' : 'lampB', 21, 0.12, 0.5, [0, 4.3, z], undefined, 0); k.cyl('steel', 0.7, 22, [0, -1.0, z + 4.5], 'x'); } k.box('dark', 24, 0.5, 54, [0, -5, 37]); });
	mod('joiner', (k) => { k.ring('white', 14, 1.1, [0, 0, 80], 'z', 60); k.ring('orange', 14, 1.15, [0, 0, 80], 'z', 6); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; k.rod('steel', [Math.cos(a) * 14, Math.sin(a) * 14, 80], [Math.cos(a + 0.2) * 7, Math.sin(a + 0.2) * 7, 78], 0.4, 8); k.box('white', 3, 3, 4, [Math.cos(a) * 15.5, Math.sin(a) * 15.5, 80]); k.box('lampW', 0.4, 1.4, 1.4, [Math.cos(a) * 12.6, Math.sin(a) * 12.6, 80], undefined, 0); } k.box('white', 9, 9, 6, [6, -6, 70]); });
	for (const y of [-1, 1]) mod('wing', (k) => { k.wing('pvBig', [13, y * 62, 28], [0, 1, 0], [0, 0, 1], 84, 62, hi ? 8 : 4); k.rod('steel', [8, y * 0, 28], [13, y * 22, 28], 0.7, 8); });
	for (const y of [-1, 1]) mod('rad', (k) => { for (let i = 0; i < 3; i++) k.box('radBig', 58, 0.4, 24, [48, y * 9, 4 + i * 26], undefined, 0.03); k.rod('steel', [8, y * 3, 18], [20, y * 9, 18], 0.8, 8); });
	return out;
}


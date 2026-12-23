/** The Moon chapter: dig, press, pack, load, launch. Local metres; the breech is the origin and the track runs along +x. */
import * as T from 'three';
import { fbm, noise, patch, rng } from './build';
import { Bits, Kit, Limb, M, glowMat, heat, skin } from './kit';
import { mix, smooth, type V3 } from './camera';
import * as S from './story';
import type { Stage } from './stage';

const TY = 2.7; // height of the bore above the ground
/** Reusable carrier: an open magnetic sled around a 100 kg package. Bore axis is x. */
function carrier() {
	const k = new Kit();
	for (const x of [-0.75, 0, 0.75]) { k.ring('copper', 0.56, 0.075, [x, 0, 0], 'x', 40); k.ring('white', 0.65, 0.045, [x, 0, 0], 'x', 40); }
	for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + 0.52; if (Math.abs(a - Math.PI / 2 - 0) < 0.2) continue; k.box('steel', 1.9, 0.07, 0.07, [0, Math.cos(a) * 0.6, Math.sin(a) * 0.6]); }
	k.lathe('white', [[0, 0], [0.4, 0], [0.62, 0.1], [0.62, 0.2], [0, 0.2]], [-1.1, 0, 0], [0, 0, -Math.PI / 2]); k.ring('orange', 0.62, 0.05, [-0.95, 0, 0], 'x', 40);
	for (const s of [-1, 1]) { k.box('dark', 1.5, 0.14, 0.2, [0, -0.62, s * 0.36]); k.ball('lampG', 0.035, [0.85, 0.3, s * 0.58]); }
	return k.build();
}
function wheelRover(bodyL: number) {
	const g = new T.Group(), k = new Kit(); k.box('grey', bodyL, 0.5, 2.1, [0, 1.15, 0]); k.box('steel', bodyL * 0.9, 0.18, 2.6, [0, 0.85, 0]);
	g.add(k.build()); const wk = new Kit(); wk.cyl('graphite', 0.62, 0.5, [0, 0, 0], 'z'); for (let i = 0; i < 16; i++) { const a = i * 0.3927; wk.box('steel', 0.06, 0.1, 0.52, [Math.cos(a) * 0.63, Math.sin(a) * 0.63, 0], [0, 0, a], 0); } wk.cyl('orange', 0.2, 0.54, [0, 0, 0], 'z'); const w0 = wk.build();
	const ws: T.Object3D[] = []; for (const x of [-0.38, 0, 0.38]) for (const s of [-1, 1]) { const w = w0.clone(); w.position.set(x * bodyL, 0.62, s * 1.45); g.add(w); ws.push(w); }
	return { g, roll: (d: number) => ws.forEach((w) => (w.rotation.z = -d / 0.62)) };
}

export function moonScene(st: Stage) {
	const root = st.group(S.mn(0, 0, 0), S.MOONQ, S.T.moon[0], S.T.moon[1]);
	const soil = (S_: number) => skin(new T.MeshStandardMaterial({ color: '#b9b4ad', roughness: 1, vertexColors: true }), 'rock', S_);
	const gh = (x: number, z: number) => { const r = Math.hypot(x, z); return 0.12 - 7 * smooth(102, 140, r) + (0.22 * (fbm(x / 5, 2, z / 5, 4) - 0.47) + 1.6 * (fbm(x / 26, 6, z / 26, 3) - 0.47) * smooth(14, 40, Math.abs(z))) * smooth(2.5, 9, Math.abs(z - 1)); };
	const pit = (x: number, z: number) => -1.5 * Math.exp(-(((x + 74) / 17) ** 2) - ((z - 27) / 7) ** 2); // where the soil has been taken from
	const GX = -38, H = (x: number, z: number) => gh(x - GX, z) + pit(x, z);
	const ground = patch(140, 1e12, (x, z) => gh(x, z) + pit(x + GX, z), (x, z) => { const track = Math.exp(-(((z - 27 + 8 * Math.sin((x + GX + 74) / 22)) % 3.1) ** 2) * 3) * 0.03; const k = 0.3 + 0.16 * fbm(x / 5, 3, z / 5, 4) - track; return [k * 1.03, k, k * 0.95]; }, 0.4, 260, 420); ground.material = soil(0.7); ground.position.x = GX; root.add(ground);
	{ const r = rng(14), g = new T.IcosahedronGeometry(1, 1), b = new Bits(g, skin(new T.MeshStandardMaterial({ color: '#77736d', roughness: 1 }), 'rock', 0.4), 700); b.begin(); for (let i = 0; i < 700; i++) { const x = GX + (r() - 0.5) * 190, z = (r() - 0.5) * 160, s = 0.06 * Math.pow(r() + 0.006, -0.6); if (Math.abs(z) < 11 || (Math.abs(z - 27) < 12 && s > 0.2)) continue; b.put(x, H(x, z) + s * 0.2, z, [s, s * 0.7, s], r() * 6, r() * 6, 0); } b.end(); root.add(b.o); }

	// ── Digger and hauler ──
	const dig = wheelRover(5); { const k = new Kit(); k.box('white', 2.6, 1.3, 1.9, [-1, 2, 0]); k.box('orange', 2.62, 0.16, 1.92, [-1, 2.45, 0]); k.box('graphite', 0.1, 0.5, 1.3, [0.31, 2.2, 0]); k.cyl('steel', 0.05, 1.6, [-2, 3.2, 0.6]); k.box('white', 0.4, 0.22, 0.3, [-2, 4.05, 0.6]); k.box('pv', 2.4, 0.05, 1.9, [-1, 2.75, 0], [0, 0, 0.12], 0); for (const s of [-1, 1]) { k.box('white', 4.2, 0.3, 0.16, [2.9, 1.75, s * 0.95], [0, 0, 0.12]); k.box('lampW', 0.1, 0.18, 0.3, [0.35, 2.7, s * 0.7], undefined, 0); } k.box('steel', 5.2, 0.12, 0.9, [-3.6, 2.6, -0.2], [0, 0, -0.42]); for (const s of [-1, 1]) k.box('grey', 5.2, 0.3, 0.06, [-3.6, 2.72, -0.2 + s * 0.45], [0, 0, -0.42]); dig.g.add(k.build()); }
	const wheel = new T.Group(); { const k = new Kit(); k.cyl('steel', 0.95, 1.5, [0, 0, 0], 'z'); for (const s of [-1, 1]) { k.ring('orange', 1.05, 0.06, [0, 0, s * 0.8], 'z', 40); } for (let i = 0; i < 10; i++) { const a = i * 0.6283; k.box('grey', 0.5, 0.1, 1.5, [Math.cos(a) * 1.15, Math.sin(a) * 1.15, 0], [0, 0, a + 0.5], 0.02); k.box('steel', 0.1, 0.42, 1.5, [Math.cos(a) * 1.3, Math.sin(a) * 1.3, 0], [0, 0, a + 0.1], 0.02); } wheel.add(k.build()); } wheel.position.set(4.9, 1.35, 0); dig.g.add(wheel); root.add(dig.g);
	const haul = [0, 1].map(() => { const h = wheelRover(4.6), k = new Kit(); k.box('white', 1, 1, 2, [2.3, 1.9, 0]); k.box('lampW', 0.06, 0.12, 1.4, [2.82, 1.8, 0], undefined, 0); for (const s of [-1, 1]) k.box('orange', 3.6, 1, 0.12, [-0.4, 1.95, s * 1.2], [s * 0.2, 0, 0]); k.box('orange', 0.12, 1, 2.3, [1.35, 1.95, 0]); k.box('orange', 0.12, 1, 2.3, [-2.2, 1.95, 0]); h.g.add(k.build()); const heap = new T.Mesh(new T.SphereGeometry(1, 24, 12).scale(1.75, 0.55, 1.15), skin(new T.MeshStandardMaterial({ color: '#4b4844', roughness: 1 }), 'rock', 0.3)); heap.position.set(-0.4, 2.1, 0); heap.castShadow = true; h.g.add(heap); root.add(h.g); return h; });

	// ── The packing hall: open side towards the camera ──
	const k = new Kit(), x0 = -57, x1 = -15, L = x1 - x0, cx = (x0 + x1) / 2;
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
	k.ring('white', 1.0, 0.16, [S.BAND_X, 2.75, 1], 'x', 48); k.ring('orange', 1.0, 0.17, [S.BAND_X, 2.75, 1], 'x', 6); k.box('grey', 0.8, 1.2, 1.4, [S.BAND_X, 1.3, 1]);
	// loading: gantry over the rail, spare carriers
	for (const x of [-28.9, -18.6]) for (const z of [-1.6, 3]) k.box('white', 0.24, 5.2, 0.24, [x, 3.4, z]); for (const z of [-1.6, 3]) { k.box('orange', 10.6, 0.3, 0.26, [-23.75, 6.1, z]); }
	k.box('steel', 26, 0.14, 0.2, [-11, TY - 0.86, 0.36]); k.box('steel', 26, 0.14, 0.2, [-11, TY - 0.86, -0.36]); for (let x = -23.6; x < 1; x += 1.6) { k.box('grey', 0.24, 0.16, 1.5, [x, TY - 1, 0]); k.box('grey', 0.3, TY - 1.1, 0.4, [x, (TY - 1.1) / 2 + 0.05, 0]); }
	k.box('grey', 1.6, 0.16, 6, [S.LOAD_X, TY - 0.9, -2.8]); k.box('lampA', 0.3, 0.3, 0.3, [-14.6, 9.9, 5.6]); 
	// breech house and power banks beside the track
	k.box('white', 3.4, 1.1, 4.4, [3, 4.9, 0]); k.box('white', 3.4, 4.4, 0.9, [3, 2.5, -1.9]); k.box('grey', 3.4, 2.4, 0.9, [3, 1.3, 1.9]); k.box('orange', 3.44, 0.24, 4.44, [3, 5.2, 0]); k.box('haz', 0.14, 1.1, 4.4, [1.25, 4.9, 0], undefined, 0.01);
	for (let i = 0; i < 6; i++) { const x = 14 + i * 14; k.box('white', 8, 2.6, 3, [x, 1.5, -7]); k.box('orange', 8.04, 0.2, 3.04, [x, 2.4, -7]); for (let j = 0; j < 5; j++) k.cyl('steel', 0.42, 1.2, [x - 3 + j * 1.5, 3.3, -7]); k.pipe('rubber', [[x, 1, -5.5], [x, 0.4, -3], [x, 1.2, -1.2]], 0.14); k.box('radBig', 6, 3.6, 0.1, [x, 4.9, -9.5], undefined, 0.01); }
	for (let i = 0; i < 7; i++) { const x = -60 + i * 13, z = -24 - (i % 2) * 8, y = H(x, z); k.cyl('steel', 0.2, 12, [x, y + 6, z]); k.wing('pv', [x, y + 12, z], norm3(0.62, 0, 0.78), [0, 1, 0], 10, 8, 4); }
	root.add(k.build());
	const ram = new Kit(); ram.cyl('steel', 0.42, 2.6, [0, 1.3, 0]); ram.cyl('copper', 0.5, 0.2, [0, 0.1, 0]); const rg = ram.build(); rg.position.set(-47.6, 3.4, 1); root.add(rg);
	const crane = new T.Group(); { const c = new Kit(); c.box('orange', 0.7, 0.36, 5.2, [0, 6.35, 0.7]); c.box('white', 0.9, 0.6, 0.9, [0, 6.1, 0]); crane.add(c.build()); } root.add(crane); const hook = new T.Group(); { const c = new Kit(); c.cyl('steel', 0.09, 4, [0, 2.4, 0]); c.box('white', 0.8, 0.22, 0.5, [0, 0.52, 0]); for (const s of [-1, 1]) for (const z of [-1, 1]) c.box('orange', 0.08, 0.6, 0.06, [s * 0.32, 0.22, z * 0.34], [z * -0.15, 0, 0]); hook.add(c.build()); } root.add(hook);

	// ── The track: 3.4 km of coils ──
	const NC = 850, ringG = new T.TorusGeometry(1.05, 0.2, 10, 40).rotateY(Math.PI / 2), coils = new Bits(ringG, glowMat(0.5, 0.4), NC); root.add(coils.o);
	{ const post = new Kit(0.5); post.box('white', 0.5, TY - 0.9, 1.6, [0, (TY - 0.9) / 2, 0]); post.box('white', 0.44, 0.5, 2.9, [0, TY - 1.1, 0]); for (const s of [-1, 1]) post.box('grey', 0.36, 2, 0.3, [0, TY - 0.2, s * 1.3]); const pg = post.build(); pg.children.forEach((c) => { const m = c as T.Mesh, im = new T.InstancedMesh(m.geometry, m.material, NC), mt = new T.Matrix4(); for (let i = 0; i < NC; i++) im.setMatrixAt(i, mt.makeTranslation(6 + i * 4, 0, 0)); im.frustumCulled = false; im.castShadow = im.receiveShadow = true; root.add(im); });
		const rail = new Kit(0.5); for (const s of [-1, 1]) { rail.box('steel', S.DL, 0.12, 0.14, [S.DL / 2 + 4, TY - 0.86, s * 0.36]); rail.box('copper', S.DL, 0.16, 0.22, [S.DL / 2 + 4, 1.2, s * 1]); } root.add(rail.build());
		const far = new Kit(0.5); far.box('white', 16, 5, 9, [0, 2.5, -26]); far.box('orange', 16.1, 0.5, 9.1, [0, 4, -26]); far.box('pvBig', 70, 0.4, 26, [0, 16, -62], [-1.0, 0, 0], 0); far.cyl('steel', 0.7, 16, [0, 8, -62]); const fg = far.build(); fg.children.forEach((c) => { const m = c as T.Mesh, im = new T.InstancedMesh(m.geometry, m.material, 30), mt = new T.Matrix4(); for (let i = 0; i < 30; i++) im.setMatrixAt(i, mt.makeTranslation(150 + i * 108, 0, 0)); im.frustumCulled = false; im.castShadow = im.receiveShadow = true; root.add(im); }); }
	const cars = Array.from({ length: 4 }, () => { const c = carrier(); root.add(c); return c; });
	const pack = new Bits(new T.CylinderGeometry(0.33, 0.33, 0.62, 26).rotateZ(Math.PI / 2), glowMat(0.1, 0.8), 60), bands = new Bits(new T.TorusGeometry(0.34, 0.035, 8, 30).rotateY(Math.PI / 2), M.copper, 90); root.add(pack.o, bands.o);
	const dust = new Bits(new T.IcosahedronGeometry(1, 0), glowMat(0, 1), 900); root.add(dust.o);
	const spray = new Limb(root, 3.6, 0.12, 'orange', 'white'), spray2 = new Limb(root, 3.6, 0.12, 'orange', 'white');
	const L1 = st.light('#ff7a30'), L2 = st.light('#fff0dc'), L3 = st.light('#8fd0ff');
	const hs = (i: number, s: number) => { const q = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return q - Math.floor(q); };
	const v = new T.Vector3();

	return { update(t: number) {
		// digging
		const dx = -84 + (t - S.T.moon[0]) * 0.42, dz = 27; dig.g.position.set(dx, H(dx, dz) + 0.05, dz); dig.roll(dx); wheel.rotation.z = -t * 1.9;
		haul.forEach((h, i) => { const u = (t * 0.055 + i * 0.5 + 0.1) % 1, w = u < 0.5 ? smooth(0.08, 0.5, u) : 1 - smooth(0.58, 1, u), x = mix(dx - 7.5, -53, w), z = mix(28.2, 8.6, w); const back = u >= 0.54; h.g.position.set(x, H(x, z) + 0.05, z); h.g.rotation.y = back ? Math.PI + 0.55 : 0.55 * Math.sin(w * Math.PI) + 0.1; h.roll(x); h.g.children[h.g.children.length - 1].visible = !back; });
		dust.begin(); for (let i = 0; i < 260; i++) { const T1 = 1.5, u = (t + hs(i, 1) * T1) % T1, a = 1.5 + 0.9 * hs(i, 2), V = 1.3 + 1.1 * hs(i, 3), x = dx + 5.6 - Math.cos(a) * -0.6 + Math.cos(a) * V * u, y0 = 1.6 + hs(i, 4) * 0.6, y = dig.g.position.y + y0 + Math.sin(a) * V * u - 0.81 * u * u, c = 0.3 + 0.14 * hs(i, 6); if (y < H(x, dz) + 0.05) continue; dust.put(x, y, dz + (hs(i, 5) - 0.5) * 1.5, 0.015 + 0.05 * hs(i, 7) ** 2, i, t * 4, 0, c * 0.6, c * 0.58, c * 0.55); }
		for (let i = 0; i < 240; i++) { const u = (t * 0.55 + hs(i, 1)) % 1; if (u < 0.75) { const f = u / 0.75, x = dx - 1.3 - f * 4.7, y = dig.g.position.y + 1.72 + f * 2.05; dust.put(x, y, dz - 0.2 + (hs(i, 5) - 0.5) * 0.7, 0.05 + 0.07 * hs(i, 7), i, i, 0, 0.36, 0.35, 0.33); } else { const f = (u - 0.75) / 0.25, x = dx - 6 - f * 0.9; dust.put(x, dig.g.position.y + 3.77 - f * f * 1.4, dz - 0.2 + (hs(i, 5) - 0.5) * 0.7, 0.05 + 0.07 * hs(i, 7), i, i + t, 0, 0.36, 0.35, 0.33); } } dust.end();
		// press: one package per cycle
		const P = S.SHOT, c = (((t - S.T.fire) / P) % 1 + 1) % 1; rg.position.y = 2.55 + 1.5 * (c < 0.25 ? 1 - smooth(0, 0.22, c) : smooth(0.4, 0.6, c));
		pack.begin(); bands.begin(); const step = 2.9, band = (x: number, y: number, z: number) => { for (const s of [-1, 1]) bands.put(x + s * 0.19, y, z, 1); };
		const mv = smooth(0.45, 0.95, c); // belt advances once per cycle
		for (let i = 0; i < 8; i++) { const x = -47.6 + (i + mv) * step; if (i === 0 && c < 0.12) continue; if (x > S.PICK_X + 0.1 || (i === 7 && c > 0.3 / P)) continue; const ht = x < -44 ? 0.02 : x < -39.2 ? smooth(-44, -40, x) * 0.62 : 0.62 * Math.exp(-(x + 39.2) / 4.2), k2 = Math.max(0, ht), cc = heat(k2); pack.put(x, 2.66, 1, 1, 0, 0, 0, cc[0], cc[1] * 0.9, cc[2] * 0.85); if (x > S.BAND_X - 0.1) band(x, 2.66, 1); }
		// banding arms
		const bx = S.BAND_X, wa = t * 5; spray.set(v.clone().set(bx - 0.2, 1.4, -1.6), v.clone().set(bx, 2.75 + Math.cos(wa) * 0.5 * (1 - mv), 1 + Math.sin(wa) * 0.5 * (1 - mv) - 0.3), new T.Vector3(-0.2, 1, -0.2).normalize()); spray2.set(v.clone().set(bx + 2.6, 1.4, -1.6), v.clone().set(bx + 2.4, 3.2, 0.7), new T.Vector3(0.2, 1, -0.2).normalize());
		// loading: tau runs from the crane lift to the shot; several carriers are in flight at once
		let hookAt: V3 = [S.PICK_X, 3.4, 1], glowX = -1e9, gv = 0;
		for (let n = 0; n < 4; n++) { const idx = Math.floor((t - S.T.fire) / P) + 2 - n, tau = t - S.T.fire - idx * P, car = cars[((idx % 4) + 4) % 4], x = S.carrierX(tau);
			car.visible = tau > -2 * P - 1.2 && x < S.DL + 40; if (!car.visible) continue; car.position.set(x, TY, -5 * (1 - smooth(-2 * P - 1, -2 * P + 0.6, tau)));
			const load = -2 * P + 0.2, f1 = smooth(load + 0.1, load + 0.75, tau), f2 = smooth(load + 0.85, load + 2.0, tau), f3 = smooth(load + 2.0, load + 2.7, tau); // lift, cross, lower
			if (tau < load + 0.1) { /* waits on the belt */ } else { const px = tau < load + 2.7 ? mix(S.PICK_X, S.LOAD_X, f2) : x, py = tau < load + 2.7 ? mix(mix(2.66, 5.0, f1), TY, f3) : TY, pz = tau < load + 2.7 ? mix(1, 0, f2) : 0; pack.put(px, py, pz, 1, 0, 0, 0, 0.3, 0.28, 0.27); band(px, py, pz); if (tau < load + 2.9) hookAt = [px, py, pz]; }
			if (tau > -0.4 && x < S.DL + 5) { glowX = x; gv = tau; } }
		pack.end(); bands.end(); crane.position.set(hookAt[0], 0, 0); hook.position.set(hookAt[0], hookAt[1], hookAt[2]);
		coils.begin(); for (let i = 0; i < NC; i++) { const x = 6 + i * 4, d = x - glowX, e = glowX < -1e8 ? 0 : gv < 0 ? smooth(-0.4, 0, gv) * Math.exp(-i / 5) : d > 0 ? Math.exp(-d / (8 + gv * 26)) : Math.exp(d / (14 + gv * 190)); const b = 0.42; coils.put(x, TY, 0, 1, 0, 0, 0, b + e * 1.4, b + e * 3.2, b + e * 6); } coils.end();
		const w = 0.92 + 0.08 * noise(t * 6, 2, 2);
		L1.set(S.mn(-41.6, 2.9, 2), 20 * w); L2.set(S.mn(t < 100 ? -28 : -21, 7, 3), 60); L3.set(S.mn(Math.min(Math.max(glowX, 2), 60), TY + 1.5, 2.5), glowX < -1e8 ? 0 : 120 * smooth(-0.4, 0.05, gv) * Math.exp(-Math.max(0, glowX) / 120));
	} };
}
const norm3 = (x: number, y: number, z: number): V3 => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };

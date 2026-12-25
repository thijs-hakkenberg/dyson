/** The Moon chapter: dig, press, pack, load, launch. Local metres; the breech is the origin and the track runs along +x. */
import * as T from 'three';
import { fbm, noise, patch, rng } from './build';
import { Bits, Kit, Limb, M, glowMat, heat, skin } from '$explore/scene/models/kit';
import { TY, breech, carrier, digger, hallMasts, hauler, packHall } from '$explore/scene/models/stations';
import { mix, smooth, type V3 } from './camera';
import * as S from './story';
import { soil } from './planets';
import type { Stage } from './stage';

export function moonScene(st: Stage) {
	const root = st.group(S.mn(0, 0, 0), S.MOONQ, S.T.moon[0], S.T.moon[1]);
	const powder = skin(new T.MeshStandardMaterial({ color: '#e9e9ea', roughness: 1, vertexColors: true }), 'none', 0.7, soil(1.6));
	const gh = (x: number, z: number) => { const r = Math.hypot(x, z); return 0.12 - 7 * smooth(102, 140, r) + (0.22 * (fbm(x / 5, 2, z / 5, 4) - 0.47) + 1.6 * (fbm(x / 26, 6, z / 26, 3) - 0.47) * smooth(14, 40, Math.abs(z))) * smooth(2.5, 9, Math.abs(z - 1)); };
	const pit = (x: number, z: number) => -1.5 * Math.exp(-(((x + 74) / 17) ** 2) - ((z - 27) / 7) ** 2); // where the soil has been taken from
	const GX = -38, H = (x: number, z: number) => gh(x - GX, z) + pit(x, z);
	const ground = patch(140, 1e12, (x, z) => gh(x, z) + pit(x + GX, z), (x, z) => { const track = Math.exp(-(((z - 27 + 8 * Math.sin((x + GX + 74) / 22)) % 3.1) ** 2) * 3) * 0.03; const k = 0.3 + 0.16 * fbm(x / 5, 3, z / 5, 4) - track; return [k * 1.01, k, k * 0.965]; }, 0.4, 260, 420); ground.material = powder; ground.position.x = GX; root.add(ground);
	{ const r = rng(14), g = new T.IcosahedronGeometry(1, 1), b = new Bits(g, skin(new T.MeshStandardMaterial({ color: '#77736d', roughness: 1 }), 'rock', 0.4), 700); b.begin(); for (let i = 0; i < 700; i++) { const x = GX + (r() - 0.5) * 190, z = (r() - 0.5) * 160, s = 0.06 * Math.pow(r() + 0.006, -0.6); if (Math.abs(z) < 11 || (Math.abs(z - 27) < 12 && s > 0.2)) continue; b.put(x, H(x, z) + s * 0.2, z, [s, s * 0.7, s], r() * 6, r() * 6, 0); } b.end(); root.add(b.o); }

	// ── Digger and hauler ──
	const dig = digger(), wheel = dig.wheel; root.add(dig.g);
	const haul = [0, 1].map(() => { const h = hauler(); root.add(h.g); return h; });

	// ── The packing hall: open side towards the camera ──
	const k = new Kit(); packHall(k, S.BAND_X, S.LOAD_X); breech(k); hallMasts(k, H);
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
	// a bucket lift from the floor to the hopper of the press: foot at z 6.2, head over the hopper
	const FOOT: V3 = [-53, 1.1, 6.1], HEAD: V3 = [-53, 8.5, 3.3];
	{ const c = new Kit(); for (const s of [-1, 1]) c.rod('white', [FOOT[0] + s * 0.62, FOOT[1] - 0.4, FOOT[2]], [HEAD[0] + s * 0.62, HEAD[1], HEAD[2]], 0.1, 8); for (const p of [FOOT, HEAD]) c.cyl('orange', 0.3, 1.5, p, 'x'); c.box('white', 4.4, 0.7, 0.14, [-53, 0.75, 6.85]); c.box('haz', 4.4, 0.14, 0.18, [-53, 1.12, 6.85], undefined, 0.01); for (const s of [-1, 1]) c.box('white', 0.14, 0.7, 1.4, [-53 + s * 2.2, 0.75, 6.2]); c.box('steel', 1.2, 0.08, 1.7, [-53, 8.1, 2.5], [0.55, 0, 0]); root.add(c.build()); }
	const buckets = new Bits(new T.BoxGeometry(1.05, 0.34, 0.42), glowMat(0.6, 0.5), 30), scoops = new Bits(new T.SphereGeometry(1, 10, 6).scale(0.46, 0.2, 0.2), glowMat(0, 1), 30), pour = new Bits(new T.IcosahedronGeometry(1, 0), glowMat(0, 1), 700); root.add(buckets.o, scoops.o, pour.o);

	return { update(t: number) {
		// digging
		const dx = S.diggerX(t), dz = 27; dig.g.position.set(dx, H(dx, dz) + 0.05, dz); dig.roll(dx); wheel.rotation.z = -t * 1.9;
		pour.begin();
		haul.forEach((h, i) => { const c = S.cartAt(t, i); h.g.position.set(c.x, H(c.x, c.z) + 0.05, c.z); h.g.rotation.y = c.dir; h.roll(c.x - c.z); h.bed.rotation.x = -0.95 * c.tip; h.heap.visible = c.load > 0.02; h.heap.scale.set(0.6 + 0.4 * c.load, c.load, 0.7 + 0.3 * c.load);
			// soil slides over the low edge into the trough, for as long as the bed empties
			for (let n = 0; n < 560; n++) { const T1 = 0.9, u = (t + hs(n, 11) * T1) % T1, then = S.cartAt(t - u, i); if (then.tip < 0.75 || then.load < 0.03) continue; const x = c.x + (hs(n, 12) - 0.5) * 3.2, z = c.z - 1.45 - (0.5 + 0.5 * hs(n, 17)) * u, y = h.g.position.y + 1.75 - 0.3 * u - 0.81 * u * u; if (y < 0.7) continue; pour.put(x, y, z, 0.07 + 0.14 * hs(n, 13), n, t * 3, 0, 0.15, 0.145, 0.138); } });
		buckets.begin(); scoops.begin(); for (let n = 0; n < 12; n++) { const u = (t * 0.16 + n / 12) % 1, x = -53, y = mix(FOOT[1], HEAD[1], u), z = mix(FOOT[2], HEAD[2], u) + 0.25; buckets.put(x, y, z, 1, -0.2, 0, 0, 0.5, 0.5, 0.52); scoops.put(x, y + 0.2, z, 1, 0, 0, 0, 0.15, 0.145, 0.138); } buckets.end(); scoops.end();
		for (let n = 0; n < 60; n++) { const u = (t * 0.9 + hs(n, 14)) % 1; pour.put(-53 + (hs(n, 15) - 0.5) * 0.9, HEAD[1] - 0.2 - 0.9 * u, HEAD[2] - 0.3 - 1.5 * u, 0.05 + 0.08 * hs(n, 16), n, t * 2, 0, 0.15, 0.145, 0.138); } pour.end();
		dust.begin(); for (let i = 0; i < 260; i++) { const T1 = 1.5, u = (t + hs(i, 1) * T1) % T1, a = 1.5 + 0.9 * hs(i, 2), V = 1.3 + 1.1 * hs(i, 3), x = dx + 5.6 - Math.cos(a) * -0.6 + Math.cos(a) * V * u, y0 = 1.6 + hs(i, 4) * 0.6, y = dig.g.position.y + y0 + Math.sin(a) * V * u - 0.81 * u * u, c = 0.3 + 0.14 * hs(i, 6); if (y < H(x, dz) + 0.05) continue; dust.put(x, y, dz + (hs(i, 5) - 0.5) * 1.5, 0.015 + 0.05 * hs(i, 7) ** 2, i, t * 4, 0, c * 0.6, c * 0.58, c * 0.55); }
		for (let i = 0; i < 240; i++) { const u = (t * 0.55 + hs(i, 1)) % 1; if (u < 0.75) { const f = u / 0.75, x = dx - 1.3 - f * 4.7, y = dig.g.position.y + 1.72 + f * 2.05; dust.put(x, y, dz - 0.2 + (hs(i, 5) - 0.5) * 0.7, 0.05 + 0.07 * hs(i, 7), i, i, 0, 0.15, 0.145, 0.138); } else { const f = (u - 0.75) / 0.25, x = dx - 6 - f * 0.9; dust.put(x, dig.g.position.y + 3.77 - f * f * 1.4, dz - 0.2 + (hs(i, 5) - 0.5) * 0.7, 0.05 + 0.07 * hs(i, 7), i, i + t, 0, 0.15, 0.145, 0.138); } } dust.end();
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
		L1.set(S.mn(-41.6, 2.9, 2), 20 * w); L2.set(S.mn(t < S.L(100) ? -28 : -21, 7, 3), 60); L3.set(S.mn(Math.min(Math.max(glowX, 2), 60), TY + 1.5, 2.5), glowX < -1e8 ? 0 : 120 * smooth(-0.4, 0.05, gv) * Math.exp(-Math.max(0, glowX) / 120));
	} };
}
const norm3 = (x: number, y: number, z: number): V3 => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };

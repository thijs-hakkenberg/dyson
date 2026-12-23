/** The workshop at Sun–Earth L1: a truss grows bay by bay, a kit becomes a collector, a thousand fly in formation. Sun comes from −x. */
import * as T from 'three';
import { instanced, rng } from './build';
import { collector, collectorLite, spider, tug, canister } from './craft';
import { Bits, Kit, Limb, M, glowMat } from './kit';
import { clamp, mix, smooth, type V3 } from './camera';
import * as S from './story';
import type { Stage } from './stage';

export function nodeScene(st: Stage) {
	const [a, b] = S.T.node, root = st.group(S.SEL1, null, a, b);
	const BAY = 8, W = 6, NB = 12, zOf = (i: number) => (i % 2 ? 1 : -1) * (Math.floor(i / 2) + 0.5) * BAY; // from the middle outwards
	const settle = (t: number, t0: number, d = 1.5) => smooth(0, 1, clamp((t - t0) / d));
	// truss bays
	const bk = new Kit(); { const r = 0.13, h = W / 2, q = BAY / 2; for (const x of [-h, h]) for (const y of [-h, h]) { bk.rod('white', [x, y, -q], [x, y, q], r, 10); for (const z of [-q, q]) bk.ball('grey', 0.26, [x, y, z]); bk.box('orange', 0.34, 0.34, 0.5, [x, y, q]); }
		for (const z of [-q, 0]) { for (const x of [-h, h]) bk.rod('steel', [x, -h, z], [x, h, z], 0.09, 8); for (const y of [-h, h]) bk.rod('steel', [-h, y, z], [h, y, z], 0.09, 8); } for (const [z0, z1] of [[-q, 0], [0, q]]) { for (const x of [-h, h]) bk.rod('steel', [x, -h, z0], [x, h, z1], 0.06, 6); for (const y of [-h, h]) bk.rod('steel', [-h, y, z0], [h, y, z1], 0.06, 6); } bk.pipe('copper', [[1.5, -h + 0.3, -q], [1.5, -h + 0.35, 0], [1.5, -h + 0.3, q]], 0.1); }
	const bayG = bk.build(), bays = Array.from({ length: NB }, () => { const g = bayG.clone(); root.add(g); return g; });
	const latch = new Bits(new T.SphereGeometry(0.12, 12, 8), new T.MeshBasicMaterial(), NB * 8); root.add(latch.o);
	const bayT = (i: number) => a + 1 + i * 0.95;
	// pallets that plug into the truss
	const pal: { g: T.Group; z: number; y: number; x: number; t: number }[] = [];
	const pallet = (kind: number) => { const k = new Kit(); k.box('dark', 7, 0.5, 6.4, [0, 0, 0]); k.box('haz', 7.04, 0.14, 0.4, [0, 0.2, 3.1], undefined, 0.01);
		if (kind === 0) { k.cyl('white', 2.4, 6, [0, 2.7, 0], 'z'); for (const z of [-3, 3]) k.ball('white', 2.4, [0, 2.7, z], [1, 1, 0.35]); k.cyl('orange', 2.44, 0.4, [0, 2.7, 1.4], 'z'); k.cyl('grey', 1.1, 0.5, [0, 2.7, 3.9], 'z'); for (const x of [-1, 1]) k.box('lampW', 0.5, 0.3, 0.06, [x * 1.2, 3.6, 3.3], undefined, 0); }
		if (kind === 1) { for (const x of [-1.9, 1.9]) for (const z of [-1.7, 1.7]) k.ball('foil', 1.55, [x, 1.9, z]); k.pipe('steel', [[-1.9, 0.6, 0], [0, 0.9, 0.4], [1.9, 0.6, 0]], 0.12); }
		if (kind === 2) { for (let i = 0; i < 3; i++) { k.cyl('pv', 1.05, 5.2, [-2.2 + i * 2.2, 1.6, 0], 'z'); for (const z of [-2.7, 2.7]) k.cyl('steel', 1.2, 0.14, [-2.2 + i * 2.2, 1.6, z], 'z'); } }
		if (kind === 3) { for (let i = 0; i < 4; i++) k.box(i % 2 ? 'white' : 'grey', 1.5, 2.2, 5.4, [-2.5 + i * 1.7, 1.4, 0]); k.lathe('white', [[0.1, 0], [1.2, 0.3], [2.1, 1], [1.2, 0.2], [0.1, -0.1]], [0, 3.4, 0], [0.4, 0, 0.5]); }
		return k.build(); };
	for (let i = 0; i < 12; i++) { const g = pallet([0, 2, 1, 3][i % 4]); const s = i % 2 ? -1 : 1; if (s < 0) g.rotation.z = Math.PI; root.add(g); pal.push({ g, x: 0.4, y: s * (W / 2 + 0.5), z: zOf(Math.floor(i / 2) + (i > 5 ? 2 : 0) + 2) * 1, t: a + 7 + i * 0.7 }); }
	// wings unfold from the ends; radiators stand edge on to the Sun
	const wings = [-1, 1].flatMap((s) => [-1, 1].map((y) => { const g = new T.Group(); for (let i = 0; i < 6; i++) { const k = new Kit(); k.wing('pvBig', [0, 0, 0], [0, 1, 0], [0, 0, 1], 9.4, 17, 2); const p = k.build(); g.add(p); } const m = new Kit(); m.cyl('white', 0.8, 2, [0, 0, 0]); m.rod('steel', [0, 0, 0], [0, 1, 0], 0.16, 10); g.add(m.build()); g.position.set(0, y * 3.4, s * 57); root.add(g); return { g, y }; }));
	const boom = new Kit(); for (const s of [-1, 1]) boom.truss('steel', [0, 0, s * 48], [0, 0, s * 60], 1.8, 0.07); const bg = boom.build(); root.add(bg);
	const rk = new Kit(); for (const z of [-28, -20, 20, 28]) { rk.box('radBig', 26, 0.14, 6.6, [17.5, 0, z], undefined, 0.02); rk.rod('steel', [3, 0, z], [5, 0, z], 0.3, 10); } const rads = rk.build(); root.add(rads);
	// cradle on the sunward side
	const CR: V3 = S.CRADLE, ck = new Kit(); ck.truss('steel', [-3, 0, 0], [CR[0] + 3.5, 0, 0], 3, 0.12); ck.ring('white', 5.6, 0.5, [CR[0] + 3, 0, 0], 'x', 60); ck.ring('orange', 5.6, 0.52, [CR[0] + 3, 0, 0], 'x', 6); for (let i = 0; i < 6; i++) { const q = (i * Math.PI) / 3; ck.rod('steel', [CR[0] + 3, Math.cos(q) * 5.4, Math.sin(q) * 5.4], [CR[0] + 7, Math.cos(q) * 2, Math.sin(q) * 2], 0.16, 8); ck.box('lampW', 0.2, 0.7, 0.3, [CR[0] + 2.4, Math.cos(q + 0.5) * 5.6, Math.sin(q + 0.5) * 5.6], undefined, 0); }
	const cradle = ck.build(); root.add(cradle);
	const rackK = new Kit(); rackK.truss('steel', [CR[0] + 6, -9, -14], [CR[0] + 6, -9, 14], 1.6, 0.08); rackK.box('dark', 5, 0.4, 28, [CR[0] + 3, -8, 0]); const rack = rackK.build(); root.add(rack);
	const arms = [-1, 1].map((s) => { const k = new Kit(); k.cyl('white', 0.9, 1.8, [0, 0, 0], 'x'); k.cyl('orange', 0.7, 0.6, [-1, 0, 0], 'x'); const g = k.build(); g.position.set(CR[0] + 6, -4.5, s * 9); root.add(g); return { l: new Limb(root, 21, 0.42, 'white', 'grey'), h: new T.Vector3(CR[0] + 5, -4.5, s * 9), s }; });
	// robots
	const sp = Array.from({ length: 9 }, (_, i) => { const s = spider(); root.add(s.g); return { s, i }; });
	const strutM = new Kit(); strutM.rod('white', [-1.9, 0, 0], [1.9, 0, 0], 0.13, 12); for (const x of [-1.9, 1.9]) strutM.box('orange', 0.3, 0.32, 0.32, [x, 0, 0]); const held = strutM.build(); sp[0].s.g.add(held);
	// supply tug alongside, with film rolls and canisters
	const ship = tug(); root.add(ship); { const k = new Kit(); for (let i = 0; i < 3; i++) { k.cyl('pv', 1.1, 5.2, [0, -3.4, 2 + i * 0 + (i - 1) * 2.6], 'x'); for (const x of [-2.7, 2.7]) k.cyl('steel', 1.25, 0.14, [x, -3.4, 2 + (i - 1) * 2.6], 'x'); } ship.add(k.build()); }
	// pods carrying parts from the tug to the truss
	const pods = Array.from({ length: 6 }, () => { const g = new T.Group(), c = canister('copper'); c.scale.setScalar(1.3); const k = new Kit(); k.box('white', 1, 0.5, 1, [0, 2.3, 0]); for (const x of [-1, 1]) k.cyl('graphite', 0.13, 0.2, [x * 0.5, 2.3, 0.5]); k.ball('lampA', 0.09, [0, 2.6, 0]); g.add(c, k.build()); root.add(g); return g; });

	// ── Collector number one ──
	const one = collector(), og = st.group(S.SEL1, null, a, b + 14); og.add(one.g); const faceSun = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(-1, 0, 0));
	const kitQ = new T.Quaternion(), ax = new T.Vector3(0, 1, 0), KT = S.T.kit, cassT = (i: number) => KT[0] + 0.6 + i * 1.05;

	// ── A thousand, in formation ──
	const lite = instanced(collectorLite(), 1000), field = st.group(S.FIELD, null, S.T.field[0] - 1.5, S.T.swarm[0] + 8); field.add(lite.group);
	const dots = new Bits(new T.SphereGeometry(1, 6, 4), new T.MeshBasicMaterial(), 1000); field.add(dots.o);
	const PIT = 640, slots = (() => { const s: V3[] = []; for (let q = -24; q <= 24; q++) for (let r = -24; r <= 24; r++) { const y = PIT * (q + r / 2), z = PIT * r * 0.8660254, d = Math.hypot(y, z); s.push([-0.000028 * d * d, y, z]); } s.sort((p, q) => Math.hypot(p[1], p[2]) - Math.hypot(q[1], q[2])); return s.slice(0, 1000); })();
	const gate = new T.Vector3(...S.SEL1).sub(new T.Vector3(...S.FIELD)), m4 = new T.Matrix4(), p = new T.Vector3(), one3 = new T.Vector3(), spinQ = new T.Quaternion(), q2 = new T.Quaternion(), xAx = new T.Vector3(1, 0, 0), rr = rng(5), jit = slots.map(() => rr());
	const L1 = st.light('#fff0dc'), L2 = st.light('#ffd9a0'), v = new T.Vector3(), up = new T.Vector3(0.3, 1, 0.2).normalize();

	return { update(t: number, D: number, eye: V3) {
		latch.begin();
		bays.forEach((g, i) => { const e = settle(t, bayT(i), 1.7), z = zOf(i), s = Math.sign(z); g.visible = t > bayT(i) - 0.02; g.position.set(mix(-14, 0, e), mix(24 + (i % 3) * 5, 0, e), z + s * (1 - e) * 14); g.rotation.set((1 - e) * 0.9, (1 - e) * 0.7 * s, (1 - e) * 0.5); if (e >= 1) for (let j = 0; j < 4; j++) { const on = clamp((t - bayT(i) - 1.7 - j * 0.12) * 5); latch.put((j % 2 ? 1 : -1) * 3.28, (j < 2 ? 1 : -1) * 3.28, z + BAY / 2, 1, 0, 0, 0, mix(2.4, 0.2, on), mix(0.9, 1.1, on), mix(0.2, 0.55, on)); } });
		latch.end();
		pal.forEach((q) => { const e = settle(t, q.t, 1.9); q.g.visible = t > q.t; const s = Math.sign(q.y); q.g.position.set(q.x - (1 - e) * 16, q.y + s * (1 - e) * (1 - e) * 22, q.z + (1 - e) * 8); });
		const wo = smooth(a + 10, a + 14.5, t); wings.forEach(({ g, y }) => { g.children.forEach((c, i) => { if (i < 6) { c.visible = wo > 0.01; c.position.set(Math.sin((i + 0.5) * Math.PI) * 0.0, y * (2 + (i + 0.5) * 9.4 * wo), 0); c.rotation.z = (i % 2 ? 1 : -1) * 1.5 * (1 - wo); } }); }); 
		bg.visible = t > a + 9.5; wings.forEach((w) => (w.g.visible = t > a + 9.5)); rads.visible = t > a + 9; rads.position.x = 14 * (1 - settle(t, a + 9, 2)); const dock = 1 - settle(t, a + 6, 3.4); cradle.visible = rack.visible = t > a + 6; cradle.position.set(0, -60 * dock, -26 * dock); arms.forEach((q) => { const vis = t > a + 9.2; q.l.a.o.visible = q.l.b.o.visible = q.l.j.visible = q.l.e.visible = vis; });
		// robots walk the truss; number 0 is the one in close-up
		sp.forEach(({ s, i }) => {
			if (i === 0) { const w = Math.sin(t * 1.4) * 0.5 + 0.5, lift = smooth(0.2, 0.8, w); s.g.position.set(-3.1 - 0.9, S.ROBOT[1], S.ROBOT[2]); s.g.rotation.set(0, 0, Math.PI / 2); const y = 0.7 + 0.9 * lift; s.update(t, 0, [[1.25, y, 2.05], [-1.25, y, 2.05]]); held.position.set(0, y - 0.32, 2.05); held.rotation.set(0, 0, 0); return; }
			const u = t * 0.45 + i * 2.7, zz = ((u * 3) % 60) - 30, side = i % 4, off = 4.0; s.g.position.set(side === 0 ? -off : side === 1 ? off : 1, side === 2 ? off : side === 3 ? -off : 1, Math.max(-44, Math.min(44, zz * smooth(a, a + 12, t)))); s.g.rotation.set(0, 0, side === 0 ? Math.PI / 2 : side === 1 ? -Math.PI / 2 : side === 2 ? 0 : Math.PI); s.update(t * 2, i);
		});
		ship.position.set(-26 - 1.6 * Math.max(0, t - a - 15), 30 + 2 * Math.max(0, t - a - 15), -34 + (t - a) * 0.35); ship.rotation.set(0.05, 0.12, 0.1);
		pods.forEach((g, i) => { const u = ((t - a) * 0.16 + i / 6) % 1, e = smooth(0, 1, u); g.position.set(mix(-26, -4.5, e), mix(27, 3, e) + Math.sin(e * 3.14) * 4, mix(-28, -24 + i * 9, e)); g.rotation.set(e * 1.2, i, e * 0.6); g.visible = u > 0.02 && u < 0.98 && t < a + 17; });
		// kit: six cassettes, one per turn of the cradle
		const rel = S.onePos(t), turn = Array.from({ length: 6 }, (_, i) => smooth(cassT(i) + 0.55, cassT(i) + 1.05, t)).reduce((x, y) => x + y, 0);
		og.visible = og.visible && t > a + 6; kitQ.setFromAxisAngle(ax, (turn * Math.PI) / 3 + Math.max(0, t - S.T.free) * 0.012); one.g.position.set(rel[0], rel[1] - 60 * dock, rel[2] - 26 * dock); one.g.quaternion.copy(faceSun).multiply(kitQ);
		let busy = -1, be = 0; one.cass.forEach((c, i) => { const e = smooth(cassT(i) - 0.45, cassT(i) + 0.5, t); c.visible = t > cassT(i) - 0.45; c.position.set((1 - e) * 11, -(1 - e) * 3, 0); if (t > cassT(i) - 0.45 && t < cassT(i) + 0.55) { busy = i; be = e; } });
		arms.forEach((q) => { const idle = v.set(CR[0] - 1 + Math.sin(t * 0.9 + q.s) * 0.5, -7 + Math.sin(t * 1.1) * 0.4, q.s * 9); if (busy >= 0 && t < S.T.free) { const w = one.cass[busy].getWorldPosition(new T.Vector3()); void w; const th = (-busy * Math.PI) / 3 - kitQ.y * 0; const ang = th + (-(turn * Math.PI) / 3) * -1; const loc = new T.Vector3(6.2 + (1 - be) * 11, 0.6 - (1 - be) * 3, q.s * 2.1).applyAxisAngle(ax, (-busy * Math.PI) / 3).applyQuaternion(one.g.quaternion).add(one.g.position); void ang; if (loc.distanceTo(q.h) < 20) idle.copy(loc); } q.l.set(q.h, idle, v.clone().set(0.5, -0.5, q.s * 0.7).normalize()); });
		const U = S.T.open; one.open(smooth(U[0], U[0] + 3.4, t), smooth(U[0] + 2.4, U[1] - 1, t), smooth(U[1] - 1.3, U[1] - 0.2, t) * (1 - 0.8 * smooth(U[1] + 0.6, U[1] + 2.5, t)), t);
		// formation: single file from the workshop, opening on the way, each to its own cell
		if (field.visible) {
			const [f0, f1] = S.T.field; let n = 0; dots.begin();
			for (let i = 0; i < 1000; i++) { const born = f0 + (f1 - 2.4 - f0) * Math.pow(i / 1000, 0.62), e = clamp((t - born) / 2.4); if (e <= 0) continue; const [sx, sy, sz] = slots[i], k = smooth(0, 1, e), lane = smooth(0.0, 0.75, e), fan = smooth(0.3, 1, e); p.set(mix(gate.x - 700, sx, lane), mix(gate.y, sy, fan), mix(gate.z, sz, fan)); if (Math.hypot(S.FIELD[0] + p.x - eye[0], S.FIELD[1] + p.y - eye[1], S.FIELD[2] + p.z - eye[2]) < 0.4 * D) continue;
				const sc = 0.08 + 0.92 * smooth(0.25, 0.8, e); q2.copy(faceSun).multiply(spinQ.setFromAxisAngle(ax, (1 - k) * 3 + Math.PI / 6)); q2.premultiply(spinQ.setFromAxisAngle(xAx, 0)); lite.set(n++, m4.compose(p, q2, one3.setScalar(sc))); const ds = 0.0011 * D * smooth(6e4, 2e5, D); if (ds > 1) dots.put(p.x, p.y, p.z, ds, 0, 0, 0, 1.4, 1.1 + jit[i] * 0.2, 0.7); }
			lite.commit(n); dots.end();
		}
		L1.set(S.wl(-9, S.ROBOT[1] + 3, S.ROBOT[2] + 5), 110 * (1 - smooth(KT[0] - 4.6, KT[0] - 2, t))); L2.set(S.wl(CR[0] - 6, 5, 7), 260 * smooth(KT[0] - 4.2, KT[0] - 1.8, t) * (1 - smooth(S.T.free, S.T.free + 1.5, t)));
	} };
}
void M; void glowMat;

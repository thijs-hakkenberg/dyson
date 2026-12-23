/** The asteroid chapter: dig, sort, melt, cast. Local metres; +y is out of the ground, the Sun comes from −x. */
import * as T from 'three';
import { patch, rng, noise, fbm, asteroid } from './build';
import { canister, miner, scout, tug } from './craft';
import { Bits, Kit, Limb, M, Strut, glowMat, heat, skin } from './kit';
import { clamp, mix, smooth, type V3 } from './camera';
import * as S from './story';
import type { Stage } from './stage';

const TR: [number, number, number][] = [[0, 0, -24], [-15, 0, -20], [-27, 0, -12]]; // trench x, head z (set per frame), start z
export function asteroidScene(st: Stage) {
	const root = st.group(S.ROCK, S.ROCKQ, S.T.rock[0], S.T.moon[0] + 1.5), site = new T.Group(); site.position.y = S.ROCK_TOP; root.add(site);
	const body = asteroid(S.R_ROCK); body.quaternion.copy(S.ROCKQ).invert(); root.add(body);
	const rockM = (c: string, s: number) => skin(new T.MeshStandardMaterial({ color: c, roughness: 1, vertexColors: true }), 'rock', s);
	(body.children[0] as T.Mesh).material = rockM('#c9c2b6', 5); (body.children[1] as T.Mesh).material = skin(new T.MeshStandardMaterial({ color: '#7b756b', roughness: 1 }), 'rock', 1.5);

	// fine ground around the work site, with the trenches cut in the vertex stage
	const uT = { tr: { value: TR.map((a) => new T.Vector3(...a)) } };
	const gh = (x: number, z: number) => { const r = Math.hypot(x, z); return 0.35 + 0.5 * (fbm(x / 7, 2, z / 7, 4) - 0.47) - 3 * smooth(52, 70, r); };
	const ground = patch(71, 1e12, (x, z) => gh(x, z), (x, z) => { const k = 0.2 + 0.2 * fbm(x / 3, 1, z / 3, 4); return [k * 1.05, k, k * 0.93]; }, 0.3, 230, 420);
	ground.material = skin(new T.MeshStandardMaterial({ color: '#c9c2b6', roughness: 1, vertexColors: true }), 'rock', 0.8, (s) => {
		Object.assign(s.uniforms, uT);
		s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform vec3 tr[3];varying float vCut;
float cut(vec2 p){float h=0.;for(int i=0;i<3;i++){float x=abs(p.x-tr[i].x),l=smoothstep(tr[i].z-.6,tr[i].z+.6,p.y)*(1.-smoothstep(tr[i].y-.25,tr[i].y+.3,p.y));h+=l*(-.62*(1.-smoothstep(.98,1.22,x))+.13*exp(-pow((x-1.45)/.22,2.)));}return h;}`)
			.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n{float c0=cut(position.xz);objectNormal=normalize(objectNormal-vec3(cut(position.xz+vec2(.12,0.))-c0,0.,cut(position.xz+vec2(0.,.12))-c0)/.12);vCut=c0;}')
			.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y+=cut(position.xz);');
		s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCut;').replace('#include <roughnessmap_fragment>', 'diffuseColor.rgb*=1.-.45*smoothstep(0.,.5,-vCut);float ck=abs(fract(vO.z*2.2)-.5);diffuseColor.rgb*=1.-.3*smoothstep(.4,.6,-vCut)*smoothstep(.1,.4,ck);\n#include <roughnessmap_fragment>');
	});
	site.add(ground);
	{ // loose stones, kept clear of the machines
		const r = rng(4), g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); v.multiplyScalar(0.7 + 0.6 * noise(v.x * 1.7 + 4, v.y * 1.7, v.z * 1.7)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals();
		const b = new Bits(g, skin(new T.MeshStandardMaterial({ color: '#8c857a', roughness: 1 }), 'rock', 0.5), 1500); b.begin();
		for (let i = 0; i < 1500; i++) { const a = r() * 6.283, d = 3 + 58 * Math.sqrt(r()), x = Math.cos(a) * d, z = Math.sin(a) * d, s = Math.min(2.6, 0.07 * Math.pow(r() + 0.004, -0.62)); if (TR.some((q) => Math.abs(x - q[0]) < 2.6 + s && z < 16) || (x > 9 && x < 24 && z > -6 && z < 56 && s > 0.3) || (x > -12 && x < 14 && s > 0.8 && z > -10)) continue; const c = 0.7 + 0.5 * r(); b.put(x, gh(x, z) + s * 0.25, z, [s, s * (0.6 + 0.4 * r()), s], r() * 6, r() * 6, 0, c, c, c); }
		b.end(); site.add(b.o);
	}

	// ── Miners, anchors, cables ──
	const bots = [0, 1, 2].map((i) => { const m = miner(), o = m.g; site.add(o); const can = canister(); can.position.set(...m.dock); o.add(can);
		const an = [[-5.2, -9], [5.2, -9], [-5.2, 13], [5.2, 13]].map(([x, z]) => { const k = new Kit(); k.cyl('steel', 0.09, 1.3, [0, 0.35, 0]); k.cyl('orange', 0.26, 0.1, [0, 0.12, 0]); k.cyl('graphite', 0.34, 0.06, [0, 0.05, 0]); k.ring('steel', 0.12, 0.03, [0, 0.95, 0], 'z'); for (let j = 0; j < 3; j++) { const a = j * 2.09; k.rod('steel', [0, 0.5, 0], [Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5], 0.025); } const g = k.build(), wx = TR[i][0] + x, wz = z + (i ? -4 : 0); g.position.set(wx, gh(wx, wz), wz); site.add(g); const s = new Strut('steel', 0.018); site.add(s.o); return { p: g.position.clone().add(new T.Vector3(0, 0.95, 0)), s, x: Math.sign(x), z: z < 0 ? -1.55 : 0.95 }; });
		return { m, o, can, an }; });
	// ── Power field and tethers ──
	{ const k = new Kit(); for (let i = 0; i < 6; i++) { const x = -34 + i * 11, z = 27 + (i % 2) * 9, y = gh(x, z); if (x > 2) continue; k.cyl('steel', 0.12, 5, [x, y + 2.5, z]); k.wing('pv', [x, y + 5.4, z], [0, 0, 1], norm3(0.6, 0.78, 0), 7.5, 4.6, 4); k.cyl('orange', 0.5, 0.12, [x, y + 0.1, z]); } k.box('white', 2.4, 1.5, 3.2, [-13, gh(-13, 21) + 0.9, 21]); k.box('orange', 2.5, 0.2, 1, [-13, gh(-13, 21) + 1.5, 21]); k.ball('lampG', 0.09, [-13, gh(-13, 21) + 1.8, 20]);
		for (const [i, q] of TR.entries()) k.pipe('rubber', Array.from({ length: 9 }, (_, j): V3 => { const f = j / 8, x = mix(-13, q[0] + 3.4, f) + Math.sin(f * 9 + i) * 0.7 * f * (1 - f) * 4, z = mix(21, -16, f); return [x, gh(x, z) + 0.05, z]; }), 0.035); site.add(k.build()); }

	// ── The plant, cut open towards the Sun ──
	const PX = S.PLANT_X, k = new Kit();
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
	const RC = S.MELT, RR = 5.6;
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
	site.add(k.build());

	// moving parts
	const drum = new Kit(); drum.cyl('steel', 1.7, 2.5, [0, 0, 0], 'x'); for (const s of [-1, 1]) { drum.ring('copper', 1.62, 0.1, [s * 1.27, 0, 0], 'x'); for (let i = 0; i < 10; i++) { const a = i * 0.628; drum.box('copper', 0.08, 0.28, 0.5, [s * 1.27, Math.cos(a) * 1.15, Math.sin(a) * 1.15], [a, 0, 0]); drum.box(i % 2 ? 'dark' : 'orange', 0.07, 0.5, 0.18, [s * 1.26, Math.cos(a) * 0.65, Math.sin(a) * 0.65], [a, 0, 0]); } } drum.cyl('graphite', 0.3, 3.4, [0, 0, 0], 'x');
	const dg = drum.build(); dg.position.set(...S.DRUM); site.add(dg);
	const spin = new T.Group(); spin.position.set(...RC); spin.position.x = PX; site.add(spin);
	{ const s = new Kit(); s.cyl('white', 1.0, 1.2, [0, 0, 0], 'x'); s.cyl('orange', 0.7, 1.4, [0, 0, 0], 'x'); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2, e = new T.Matrix4().makeRotationX(a), t2 = new Kit();
			t2.truss('steel', [0, 0.9, 0], [0, 3.2, 0], 0.55, 0.035, 0.5); const cutL = (m: 'white' | 'dark', q: [number, number][]) => t2.add(m, new T.LatheGeometry(q.map(([x, y]) => new T.Vector2(x, y)), 36, -0.35, 3.85), [0, 3.3, 0]); cutL('white', [[1.05, 0], [1.22, 0.02], [1.22, 1.5], [1.0, 1.75], [0, 1.75]]); cutL('dark', [[1.05, 0], [1.0, 0.05], [1.0, 1.3], [0.7, 1.5], [0, 1.52]]); for (const y of [0.35, 0.65, 0.95, 1.25]) t2.add('copper', new T.TorusGeometry(1.29, 0.07, 10, 40, 3.85).rotateX(Math.PI / 2).rotateY(-1.92 + Math.PI), [0, 3.3 + y, 0]);
			t2.lathe('hot', [[0, 0.62], [0.96, 0.62], [0.98, 1.25], [0.68, 1.46], [0, 1.48]], [0, 3.3, 0]); t2.cyl('rad', 0.95, 0.1, [0, 3.88, 0]);
			for (const [m, gs] of t2.by) for (const q of gs) s.raw(m, q, e); }
		spin.add(s.build()); }
	const grain = new T.IcosahedronGeometry(1, 0), grains = new Bits(grain, glowMat(0.35, 0.6), 1400); site.add(grains.o);
	const ingots = new Bits(new T.BoxGeometry(1, 1, 1), glowMat(0.8, 0.45), 40); site.add(ingots.o);
	const arm = new Limb(site, 5.2, 0.16, 'orange', 'white'); { const b = new Kit(); b.cyl('white', 0.5, 0.7, [PX + 1.7, 7.0, 45.2]); b.cyl('orange', 0.34, 0.5, [PX + 1.7, 7.5, 45.2]); site.add(b.build()); }
	const rack = new T.Group(); { const c = canister('copper'); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const o = c.clone(); o.position.set(PX - 1.6 + i * 1.25, Y0 + 0.62, 48.6 + j * 1.3); rack.add(o); } } site.add(rack);
	// canister on its way from the robot to the plant, on a guide line
	const flyer = canister(); { const j = new Kit(); j.box('white', 0.9, 0.3, 0.9, [0, 1.75, 0]); for (const x of [-1, 1]) for (const z of [-1, 1]) { j.box('grey', 0.18, 0.18, 0.18, [x * 0.5, 1.75, z * 0.5]); } j.ball('lampA', 0.07, [0, 1.95, 0]); for (const s of [-1, 1]) j.ring('steel', 0.13, 0.03, [s * 0.25, 2.05, 0], 'x'); flyer.add(j.build()); } site.add(flyer);
	const line = new Strut('steel', 0.022); site.add(line.o);
	const ship = tug(); site.add(ship); const sc = scout(); site.add(sc);
	const lights = [st.light('#ff9a58'), st.light('#fff0dc')];

	return { update(t: number) {
		const [t0] = S.T.rock, dig = S.minerZ(t);
		TR[0][1] = dig + 1.75;
		bots.forEach((b, i) => { const z = i === 0 ? dig : dig * 0.8 - 3 - i * 2, x = TR[i][0]; uT.tr.value[i].set(x, z + 1.75, TR[i][2]); b.o.position.set(x, 0.33, z); b.m.update(z + 30 + i, t + i, (lx, lz) => gh(x + lx, z + lz) - 0.33); b.can.visible = i > 0 || t < S.T.ride[0]; b.an.forEach((a) => a.s.set(new T.Vector3(x + a.x * 1.1, 1.31, z + a.z), a.p)); });
		// canister
		const cp = S.canisterPos(t); flyer.visible = t >= S.T.ride[0] && t < S.T.ride[1] + 0.05; flyer.position.set(...cp); line.o.visible = t > S.T.ride[0] - 1.5 && t < S.T.ride[1] + 1.5; line.set(new T.Vector3(0.0, 3.8, S.minerZ(S.T.ride[0]) - 0.55), new T.Vector3(PX, 16.25, 2.4));
		// drums, melter
		dg.rotation.x = t * 1.1; spin.rotation.x = t * 0.75;
		grains.begin(); const hs = (i: number, s: number) => { const q = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return q - Math.floor(q); };
		// grit whirling inside the mining hood
		for (let i = 0; i < 130; i++) { const u = (t * (0.5 + 0.5 * hs(i, 1)) + hs(i, 2)) % 1, side = i % 2 ? 1 : -1, a = u * 2.6, r = 0.45 + 0.25 * hs(i, 3); grains.put((hs(i, 4) - 0.5) * 2, 0.33 + 0.36 + Math.sin(a) * r * 0.9 - 0.25 + u * 0.1, dig + 1.97 + side * (Math.cos(a) * r * 0.75), 0.018 + 0.045 * hs(i, 5), i, t * 3 + i, 0, 0.2, 0.18, 0.15); }
		// magnetic drum: metal sticks and is carried round, rock flies on into the bin
		const [dx, dy, dz] = S.DRUM, R = 1.78, w = 1.1;
		for (let i = 0; i < 1050; i++) { const metal = i % 5 === 0, T1 = 7.5, u = ((t + hs(i, 1) * T1) % T1) , x = dx + (hs(i, 2) - 0.5) * 2.1, s = (metal ? 0.05 : 0.06) + 0.05 * hs(i, 3); let y, z; const tr = 2.6;
			if (u < tr) { const f = u / tr; z = mix(3.6, dz - 0.35, f); y = mix(12.38, 11.66, Math.min(1, f / 0.88)) - 0.6 * smooth(0.88, 1, f) + 0.1 * hs(i, 4); }
			else { const a = -0.2 + (u - tr) * w * (metal ? 1 : 1.25), off = 0.62 + 0.35 * hs(i, 5); if (!metal && a > off) { const q = (a - off) / 1.25 / w, V = 2.3, sy = Math.cos(off), sz = Math.sin(off); y = dy + sy * R - sz * V * q - 0.55 * q * q * 2; z = dz + sz * R + sy * V * q; if (y < 7.3 + hs(i, 6) * 1.2 || z > 13.4) { y = 7.2 + hs(i, 6) * 1.1; z = Math.min(z, 13.3 - hs(i, 7) * 1.2); if (q > 2.4) continue; } }
				else if (a < 3.0) { y = dy + Math.cos(a) * (R + s * 0.6); z = dz + Math.sin(a) * (R + s * 0.6); } else { const q = (a - 3) / w; y = Math.max(7.28, dy - R - q * 1.6); z = dz + 0.2 + Math.max(0, q - 0.3) * 1.7; if (z > 12) continue; } }
			const c = metal ? 0.95 : 0.1 + 0.09 * hs(i, 8); grains.put(x, y!, z!, s, i + u * (metal ? 0 : 3), i, u, c * (metal ? 1 : 1.05), c * (metal ? 0.93 : 0.98), c * (metal ? 0.82 : 0.88)); }
		grains.end();
		// ingots cool as they travel
		ingots.begin(); const sp = 1.15, v = 0.85; for (let i = 0; i < 12; i++) { const z = 32.2 + (((t * v) / sp + i) % 12) * sp; if (z > 45) continue; const h = Math.exp(-(z - 32.2) / 4.6), c = heat(h), g = 0.05 + 0.95 * smooth(32.2, 33.2, z); ingots.put(PX, 8.95, z, [1.0 * g, 0.34 * g, 0.62 * g], 0, 0, 0, ...c); } 
		const cy = ((t * v) / sp) % 1, pick = new T.Vector3(PX, 9.35, 45 - 0.3), drop = new T.Vector3(PX - 0.6, 9.4, 48.6), f = cy < 0.5 ? smooth(0, 0.42, cy) : 1 - smooth(0.55, 0.98, cy), h = pick.clone().lerp(drop, f); h.y += Math.sin(f * Math.PI) * 1.4; arm.set(new T.Vector3(PX + 1.7, 7.7, 45.2), h, new T.Vector3(0.3, 1, 0).normalize()); if (cy < 0.5) ingots.put(h.x, h.y - 0.3, h.z, [1.0, 0.34, 0.62], 0, 0, 0, ...heat(0.05)); ingots.end();
		const go = Math.max(0, t - S.T.cast[1] + 2.5); ship.position.set(PX - 3, 27 + go * go * 0.5, 40 + go * go * 1.6); ship.rotation.set(-0.12 - 0.05 * smooth(0, 4, go), 0.16, 0.1); sc.position.set(-60 + (t - t0) * 2.6, 46, 70 - (t - t0) * 2); sc.rotation.set(0.3, 0.5 + t * 0.03, 0.1);
		const glow = 0.9 + 0.1 * noise(t * 5, 1, 1); lights[0].set(S.rk(PX - (t < S.T.melt[1] ? 5 : 3.4), t < S.T.melt[1] ? RC[1] : 10, t < S.T.melt[1] ? RC[2] : 34), 42 * glow * smooth(S.T.drum[1] - 3, S.T.melt[0] + 1, t)); lights[1].set(S.rk(PX - 4.5, 11.4, 6), 20);
		void clamp; void M; void t0;
	} };
}
const norm3 = (x: number, y: number, z: number): V3 => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };

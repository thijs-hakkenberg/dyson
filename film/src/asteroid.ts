/** The asteroid chapter: dig, sort, melt, cast. Local metres; +y is out of the ground, the Sun comes from −x. */
import * as T from 'three';
import { patch, rng, noise, fbm, asteroid } from './build';
import { MINER_SCALE as MS, canister, miner, scout } from '$explore/scene/models/craft';
import { Bits, Kit, Limb, M, Strut, glowMat, heat, skin } from '$explore/scene/models/kit';
import { melterRotor, oreDrum, plantHall, plantYard } from '$explore/scene/models/stations';
import { DESIGNS } from '$explore/scene/models/designs';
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
float cut(vec2 p){float h=0.;for(int i=0;i<3;i++){float x=abs(p.x-tr[i].x)/.733,l=smoothstep(tr[i].z-.6,tr[i].z+.6,p.y)*(1.-smoothstep(tr[i].y-.25,tr[i].y+.3,p.y));h+=l*(-.62*(1.-smoothstep(.98,1.22,x))+.13*exp(-pow((x-1.45)/.22,2.)));}return h;}`)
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
	const bots = [0, 1, 2].map((i) => { const m = miner(), o = m.g; o.scale.setScalar(MS); site.add(o); const can = canister(); can.position.set(...m.dock); o.add(can);
		const an = [[-5.2, -9], [5.2, -9], [-5.2, 13], [5.2, 13]].map(([x, z]) => { const k = new Kit(); k.cyl('steel', 0.09, 1.3, [0, 0.35, 0]); k.cyl('orange', 0.26, 0.1, [0, 0.12, 0]); k.cyl('graphite', 0.34, 0.06, [0, 0.05, 0]); k.ring('steel', 0.12, 0.03, [0, 0.95, 0], 'z'); for (let j = 0; j < 3; j++) { const a = j * 2.09; k.rod('steel', [0, 0.5, 0], [Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5], 0.025); } const g = k.build(), wx = TR[i][0] + x, wz = z + (i ? -4 : 0); g.position.set(wx, gh(wx, wz), wz); site.add(g); const s = new Strut('steel', 0.018); site.add(s.o); return { p: g.position.clone().add(new T.Vector3(0, 0.95, 0)), s, x: Math.sign(x), z: z < 0 ? -1.55 : 0.95 }; });
		return { m, o, can, an }; });
	// ── Power field and tethers ──
	{ const k = new Kit(); for (let i = 0; i < 6; i++) { const x = -34 + i * 11, z = 27 + (i % 2) * 9, y = gh(x, z); if (x > 2) continue; k.cyl('steel', 0.12, 5, [x, y + 2.5, z]); k.wing('pv', [x, y + 5.4, z], [0, 0, 1], norm3(0.6, 0.78, 0), 7.5, 4.6, 4); k.cyl('orange', 0.5, 0.12, [x, y + 0.1, z]); } k.box('white', 2.4, 1.5, 3.2, [-13, gh(-13, 21) + 0.9, 21]); k.box('orange', 2.5, 0.2, 1, [-13, gh(-13, 21) + 1.5, 21]); k.ball('lampG', 0.09, [-13, gh(-13, 21) + 1.8, 20]);
		for (const [i, q] of TR.entries()) k.pipe('rubber', Array.from({ length: 9 }, (_, j): V3 => { const f = j / 8, x = mix(-13, q[0] + 3.4, f) + Math.sin(f * 9 + i) * 0.7 * f * (1 - f) * 4, z = mix(21, -16, f); return [x, gh(x, z) + 0.05, z]; }), 0.035); site.add(k.build()); }

	// ── The plant, cut open towards the Sun ──
	const PX = S.PLANT_X, k = new Kit();
	const Y0 = 6, RC = S.MELT;
	plantHall(k, PX, gh, RC); plantYard(k, PX + 20);
	site.add(k.build());

	// moving parts
	const dg = oreDrum(); dg.position.set(...S.DRUM); site.add(dg);
	const spin = new T.Group(); spin.position.set(...RC); spin.position.x = PX; site.add(spin);
	spin.add(melterRotor());
	// two more lines behind the one we look into
	const more = [20, 40].map((dx) => { const q = new Kit(0.6); plantHall(q, PX + dx, gh, [PX + dx, RC[1], RC[2]]); const d = dg.clone(), r = spin.clone(); d.position.x = r.position.x = PX + dx; site.add(q.build(), d, r); return [d, r]; });
	const grain = new T.IcosahedronGeometry(1, 0), grains = new Bits(grain, glowMat(0.35, 0.6), 1400); site.add(grains.o);
	const ingots = new Bits(new T.BoxGeometry(1, 1, 1), glowMat(0.8, 0.45), 40); site.add(ingots.o);
	const arm = new Limb(site, 5.2, 0.16, 'orange', 'white'); { const b = new Kit(); b.cyl('white', 0.5, 0.7, [PX + 1.7, 7.0, 45.2]); b.cyl('orange', 0.34, 0.5, [PX + 1.7, 7.5, 45.2]); site.add(b.build()); }
	const rack = new T.Group(); { const c = canister('copper'); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const o = c.clone(); o.position.set(PX - 1.6 + i * 1.25, Y0 + 0.62, 48.6 + j * 1.3); rack.add(o); } } site.add(rack);
	// a two-joint arm on the plant's corner takes canisters out of the robots and sets them in the intake
	const flyer = canister(); site.add(flyer);
	const SH = new T.Vector3(PX - 4.6, 13.1, -1.4), reach = new Limb(site, 23, 0.3, 'white', 'white', new T.Group());
	{ const k = new Kit(), [x, y, z] = [SH.x, SH.y, SH.z]; k.truss('steel', [x, gh(x, z), z], [x, y - 1.5, z], 1.3, 0.07, 1.4); k.cyl('graphite', 1.1, 0.2, [x, gh(x, z) + 0.1, z]); for (const h of [8, 11]) k.truss('steel', [x, h, z], [PX - 2.6, h - 1.2, z + 0.6], 0.6, 0.04, 0.8); k.cyl('white', 0.72, 1.3, [x, y - 0.95, z]); k.cyl('orange', 0.75, 0.2, [x, y - 0.5, z]); k.box('white', 0.7, 0.8, 0.9, [x + 0.9, y - 1, z]); k.box('lampG', 0.03, 0.08, 0.2, [x + 1.27, y - 0.8, z], undefined, 0); site.add(k.build()); }
	const joint = (r: number) => { const k = new Kit(); k.cyl('orange', r, r * 2.5, [0, 0, 0], 'x'); for (const q of [-1, 1]) { k.cyl('graphite', r * 0.78, 0.08, [q * r * 1.27, 0, 0], 'x'); k.cyl('steel', r * 0.3, 0.12, [q * r * 1.3, 0, 0], 'x'); } const g = k.build(); site.add(g); return g; }, shoulder = joint(0.55), elbow = joint(0.46);
	shoulder.position.copy(SH);
	const collars = [0.16, 0.5, 0.84].map(() => { const k = new Kit(); k.cyl('graphite', 0.345, 0.16, [0, 0, 0]); k.box('copper', 0.08, 0.16, 0.08, [0.36, 0, 0]); return [k.build(), k.build()].map((o) => (site.add(o), o)); });
	const cable = [new Strut('rubber', 0.045), new Strut('rubber', 0.045)]; cable.forEach((c) => site.add(c.o));
	// wrist and gripper: three jaws close on the canister's rim, two cameras and a lamp watch them
	const hand = new T.Group(), jaws: T.Group[] = []; { const k = new Kit(); k.cyl('white', 0.3, 0.7, [0, 1.35, 0]); k.cyl('orange', 0.32, 0.14, [0, 1.15, 0]); k.cyl('graphite', 0.24, 0.2, [0, 1.75, 0], 'x'); k.cyl('steel', 0.52, 0.16, [0, 0.92, 0]); k.ring('orange', 0.53, 0.04, [0, 0.92, 0]); for (const q of [-1, 1]) { k.box('white', 0.16, 0.16, 0.26, [q * 0.36, 1.2, 0.2]); k.cyl('graphite', 0.055, 0.06, [q * 0.36, 1.1, 0.26]); } k.box('lampW', 0.12, 0.03, 0.12, [0, 0.83, 0.4], undefined, 0); hand.add(k.build());
		for (let i = 0; i < 3; i++) { const j = new T.Group(), q = new Kit(); q.box('steel', 0.1, 0.72, 0.2, [0, -0.32, 0]); q.box('orange', 0.18, 0.12, 0.24, [-0.04, -0.66, 0]); q.cyl('graphite', 0.07, 0.26, [0, 0, 0], 'z'); j.add(q.build()); const a = (i * 2 * Math.PI) / 3 + 0.5, p = new T.Group(); p.rotation.y = -a; j.position.set(0.47, 0.86, 0); p.add(j); hand.add(p); jaws.push(j); } } site.add(hand);
	const REST = new T.Vector3(PX - 7, 18.5, -4), tip = new T.Vector3(), wristAt = new T.Vector3(), along = new T.Vector3(), bend = new T.Vector3(-0.35, 1, -0.25).normalize(), up3 = new T.Vector3(0, 1, 0);
	const ship = DESIGNS['bom-0-4'].build(); site.add(ship);
	// four ion plumes, faint blue, and three canisters that fly themselves up from the rack
	const plume = new T.MeshBasicMaterial({ color: '#7fb2ff', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }), pg = new T.ConeGeometry(0.95, 22, 24, 8, true); { const p = pg.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.fill(((p.getY(i) + 11) / 22) < 0.999 ? Math.pow(1 - (p.getY(i) + 11) / 22, 1.7) : 0, i * 3, i * 3 + 3); pg.setAttribute('color', new T.BufferAttribute(c, 3)); plume.vertexColors = true; }
	for (const x of [-1.6, 1.6]) for (const y of [-1.6, 1.6]) { const c = new T.Mesh(pg, plume); c.position.set(x, y, -29.6); c.rotation.x = -Math.PI / 2; ship.add(c); }
	const lift = [0, 1, 2].map(() => { const o = canister('copper'), k = new Kit(); k.cyl('orange', 0.62, 0.16, [0, 0.1, 0]); for (const q of [0, 1, 2, 3]) k.box('white', 0.2, 0.3, 0.2, [Math.cos(q * 1.571) * 0.72, 0.1, Math.sin(q * 1.571) * 0.72]); k.ball('lampA', 0.07, [0, 1.75, 0]); o.add(k.build()); site.add(o); return o; });
	const sc = scout(); site.add(sc);
	const lights = [st.light('#ff9a58'), st.light('#fff0dc')];

	return { update(t: number) {
		const [t0] = S.T.rock, dig = S.minerZ(t);
		TR[0][1] = dig + 1.75 * MS;
		bots.forEach((b, i) => { const z = i === 0 ? dig : dig * 0.8 - 3 - i * 2, x = TR[i][0]; uT.tr.value[i].set(x, z + 1.75 * MS, TR[i][2]); b.o.position.set(x, 0.33, z); b.m.update((z + 30 + i) / MS, t + i, (lx, lz) => (gh(x + lx * MS, z + lz * MS) - 0.33) / MS); b.can.visible = i > 0 || t < S.T.ride[0]; b.an.forEach((a) => a.s.set(new T.Vector3(x + a.x * 1.1 * MS, 0.33 + 0.98 * MS, z + a.z * MS), a.p)); });
		// canister
		const [r0, r1] = S.T.ride, cp = S.canisterPos(t), top = 1.5 * MS; flyer.visible = t >= r0 && t < r1 + 0.4; flyer.position.set(...cp); flyer.scale.setScalar(MS);
		const from = S.canisterPos(Math.max(r0, Math.min(r1, t))), hx = t < r0 ? S.minerZ(t) - 0.4 : from[2]; tip.set(from[0], from[1] + top, hx);
		tip.lerp(REST, t < r0 ? 1 - smooth(r0 - 4.5, r0 - 0.5, t) : smooth(r1 + 0.5, r1 + 3.5, t)); if (t < r0) tip.y += 1.2 * (1 - smooth(r0 - 1.4, r0 - 0.4, t)) * smooth(r0 - 4.5, r0 - 3, t);
		hand.position.copy(tip).y -= 0.68; const grip = smooth(r0 - 0.5, r0 - 0.05, t) * (1 - smooth(r1, r1 + 0.4, t)); jaws.forEach((j) => (j.rotation.z = 0.5 * (1 - grip)));
		wristAt.copy(tip).y += 1.07; reach.set(SH, wristAt, bend); elbow.position.copy(reach.k); const yaw = Math.atan2(wristAt.x - SH.x, wristAt.z - SH.z); for (const g of [shoulder, elbow, hand]) g.rotation.y = yaw;
		([[SH, reach.k], [reach.k, wristAt]] as const).forEach(([a, b], i) => { along.subVectors(b, a).normalize(); collars.forEach((c, n) => { c[i].position.lerpVectors(a, b, [0.16, 0.5, 0.84][n]); c[i].quaternion.setFromUnitVectors(up3, along); c[i].scale.setScalar(i ? 0.78 : 1); }); cable[i].set(a.clone().addScaledVector(bend, -0.42), b.clone().addScaledVector(bend, i ? -0.3 : -0.42)); });
		// drums, melter
		dg.rotation.x = t * 1.1; spin.rotation.x = t * 0.75; more.forEach(([d, r], i) => { d.rotation.x = t * 1.1 + i; r.rotation.x = t * 0.75 + 0.6 * (i + 1); });
		grains.begin(); const hs = (i: number, s: number) => { const q = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return q - Math.floor(q); };
		// grit whirling inside the mining hood
		for (let i = 0; i < 130; i++) { const u = (t * (0.5 + 0.5 * hs(i, 1)) + hs(i, 2)) % 1, side = i % 2 ? 1 : -1, a = u * 2.6, r = 0.45 + 0.25 * hs(i, 3); grains.put((hs(i, 4) - 0.5) * 2 * MS, 0.33 + (0.11 + Math.sin(a) * r * 0.9 + u * 0.1) * MS, dig + (1.97 + side * (Math.cos(a) * r * 0.75)) * MS, 0.014 + 0.045 * hs(i, 5), i, t * 3 + i, 0, 0.2, 0.18, 0.15); }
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
		ship.position.set(...S.tugPos(t)); ship.rotation.set(-0.12 - 0.05 * smooth(S.TUG_GO, S.TUG_GO + 4, t), 0.1, 0.1); plume.opacity = 0.75 * smooth(S.TUG_GO - 0.6, S.TUG_GO + 0.8, t);
		lift.forEach((o, i) => { const u = smooth(75 + i * 0.8, 78.6 + i * 0.7, t), [x, y, z] = S.tugPos(t); o.visible = u > 0.01 && u < 0.999; o.position.set(mix(PX - 1.5 + i * 1.3, x - 1.5 + i * 1.5, u), mix(8.2, y - 4.5, u), mix(49.2, z + 18.5, u)); o.rotation.set(0.5 * u, u * 2.5 + i, 0); }); sc.position.set(-60 + (t - t0) * 2.6, 46, 70 - (t - t0) * 2); sc.rotation.set(0.3, 0.5 + t * 0.03, 0.1);
		const glow = 0.9 + 0.1 * noise(t * 5, 1, 1); lights[0].set(S.rk(PX - (t < S.T.melt[1] ? 5 : 3.4), t < S.T.melt[1] ? RC[1] : 10, t < S.T.melt[1] ? RC[2] : 34), 42 * glow * smooth(S.T.drum[1] - 3, S.T.melt[0] + 1, t)); lights[1].set(S.rk(PX - 4.5, 11.4, 6), 20);
		void clamp; void M; void t0;
	} };
}
const norm3 = (x: number, y: number, z: number): V3 => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };

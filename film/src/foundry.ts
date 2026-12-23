/** Phase 2: one factory from ore to collector, its copy, then hundreds. Local metres; material moves towards +z, the Sun is at −x. */
import * as T from 'three';
import { instanced, noise, rng } from './build';
import { canister, collectorLite } from './craft';
import { Bits, Kit, M, glowMat, heat } from './kit';
import { clamp, mix, smooth, type V3 } from './camera';
import * as S from './story';
import type { Stage } from './stage';

/** Factory as separate modules, so that a copy can be put together piece by piece. */
function modules(seg: number): { g: T.Group; name: string }[] {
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

export function foundryScene(st: Stage) {
	const [a, b] = S.T.foundry, C = S.COPY, hero = st.group(S.FOUNDRY, null, a, b), mods = modules(1); mods.forEach((m) => hero.add(m.g));
	const copy = mods.map((m) => { const g = m.g.clone(); hero.add(g); return g; }), ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 8, 12, 13, 14, 15];
	const cone = new T.Mesh(new T.CylinderGeometry(44, 3, 34, 48, 1, true).rotateZ(-Math.PI / 2).translate(25, 0, -54), new T.MeshBasicMaterial({ color: new T.Color('#ffcf8a').multiplyScalar(0.025), transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); hero.add(cone);
	const strip = new Bits(new T.BoxGeometry(1, 1, 1), glowMat(0.8, 0.35), 120), stone = new Bits(new T.CylinderGeometry(0.9, 0.9, 1.7, 16), glowMat(0.3, 0.6), 60), kits = new T.Group(); hero.add(strip.o, stone.o, kits);
	// film: a moving sheet that turns from bright metal to deep blue
	const fm = new T.MeshStandardMaterial({ color: '#ffffff', metalness: 0.75, roughness: 0.2, side: T.DoubleSide }), fu = { tm: { value: 0 } };
	fm.onBeforeCompile = (s) => { Object.assign(s.uniforms, fu); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float tm;varying vec3 vO;').replace('#include <color_fragment>', `float zz=vO.z;vec3 c=mix(vec3(.62,.63,.66),vec3(.50,.30,.42),smoothstep(-16.,-9.,zz));c=mix(c,vec3(.10,.17,.46),smoothstep(-4.,6.,zz));float gz=fract((zz-tm*7.)/3.),gx=fract(vO.x/2.4);float g=max(1.-smoothstep(.02,.06+fwidth(zz)*.5,min(gz,1.-gz)),1.-smoothstep(.02,.06+fwidth(vO.x)*.5,min(gx,1.-gx)));c=mix(c,vec3(.85,.66,.32),g*smoothstep(12.,16.,zz)*.8);diffuseColor.rgb=c;`); };
	const sheet = new T.Mesh(new T.PlaneGeometry(20.5, 58, 1, 1).rotateX(-Math.PI / 2), fm); sheet.position.set(0, 0, 37); sheet.receiveShadow = true; hero.add(sheet);
	const roll = new T.Group(); { const k = new Kit(); k.cyl('pv', 2.6, 20.4, [0, 0, 0], 'x'); for (const x of [-10.6, 10.6]) k.cyl('steel', 3.3, 0.5, [x, 0, 0], 'x'); for (let i = 0; i < 6; i++) k.box('orange', 0.55, 2.4, 0.5, [10.65, Math.cos(i * 1.047) * 1.8, Math.sin(i * 1.047) * 1.8], [i * 1.047, 0, 0]); roll.add(k.build()); } roll.position.set(0, -2.4, 67); hero.add(roll);
	const lite = collectorLite(), outG = Array.from({ length: 7 }, () => { const g = lite.clone(); kits.add(g); return g; });
	const tugs = Array.from({ length: 5 }, () => { const g = new T.Group(), k = new Kit(0.6); k.box('white', 4, 3, 5, [0, 6.5, 0]); k.box('orange', 4.05, 0.6, 1.4, [0, 7, 1]); for (const x of [-1, 1]) for (const z of [-1, 1]) { k.rod('steel', [x * 1.6, 5.2, z * 2], [x * 3.4, 1.6, z * 3], 0.25, 6); k.box('graphite', 0.7, 0.7, 0.7, [x * 2.4, 6.5, z * 2.6]); } k.box('lampB', 0.8, 0.8, 0.12, [0, 6.5, -2.6], undefined, 0); k.ball('lampA', 0.3, [0, 8.3, 0]); g.add(k.build()); hero.add(g); return g; });
	const can = canister('copper', 0.5); void can;
	// the many
	const many = modules(0.35), lump = new T.Group(); many.forEach((m) => lump.add(m.g)); const inst = instanced(lump, S.FMAX), mg = st.group(S.FOUNDRY, null, a, S.T.swarm[0] + 9); mg.add(inst.group);
	const r = rng(12), pos = Array.from({ length: S.FMAX }, (_, i) => { if (i === 0) return new T.Vector3(); if (i === 5) return new T.Vector3(...C); const q = (i > 5 ? i - 1 : i), ring = Math.ceil((-3 + Math.sqrt(9 + 12 * q)) / 6), k = q - 3 * ring * (ring - 1) - 1, side = Math.floor(k / ring), f = (k % ring) / ring, cr = (s: number) => [Math.cos((s * Math.PI) / 3 + 0.4), Math.sin((s * Math.PI) / 3 + 0.4)], A = cr(side), B = cr(side + 1), R = ring * 900; return new T.Vector3((A[0] + (B[0] - A[0]) * f) * R, (r() - 0.5) * 160 - R * 0.05, (A[1] + (B[1] - A[1]) * f) * R); });
	const parent = (i: number) => { let n = 5; while (i >= n * 2) n *= 2; return i < 5 ? i : i - n; };
	const spark = new Bits(new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial(), S.FMAX * 4); mg.add(spark.o);
	const L1 = st.light('#ff8a3a'), L2 = st.light('#ffe2b8'), m4 = new T.Matrix4(), q0 = new T.Quaternion(), s3 = new T.Vector3(), p = new T.Vector3();

	return { update(t: number, D: number) {
		const near = D < 1600; hero.visible = hero.visible && near; fu.tm.value = t;
		if (hero.visible) {
			// ore in: packages from the Moon and the asteroid fall into the funnel
			stone.begin(); for (let i = 0; i < 26; i++) { const u = (t * 0.2 + i / 26) % 1, an = i * 2.4, R = 15 * Math.pow(1 - u, 1.3) + 1.2; stone.put(Math.cos(an) * R * 1.4, Math.sin(an) * R * 1.4, mix(-300, -106, u), 1.25, t + i, i, 0, 0.75, 0.6, 0.45); } stone.end();
			// plate gets longer, thinner and cooler through the mill
			strip.begin(); for (let i = 0; i < 46; i++) { const u = i / 46, z = -39 + u * 47, h = Math.pow(1 - u, 1.1) * 0.62, c = heat(h), th = mix(2.6, 0.12, Math.pow(u, 0.6)); strip.put(0, 0, z, [mix(6, 11.5, u), th, 1.03], 0, 0, 0, ...c); } strip.end();
			roll.rotation.x = -t * 2.6;
			outG.forEach((g, i) => { const u = (t * 0.085 + i / 7) % 1, z = 80 + Math.pow(u, 1.4) * 620, k = 0.052 + 0.95 * smooth(0.18, 0.62, u); g.position.set(Math.pow(u, 1.8) * 420, Math.pow(u, 1.8) * 420, z); g.scale.setScalar(k); q0.setFromUnitVectors(new T.Vector3(0, 1, 0), p.set(-smooth(0.05, 0.5, u), 0, 1 - smooth(0.05, 0.5, u) + 0.001).normalize()); g.quaternion.copy(q0); g.rotateY(t * 0.4 * (1 - smooth(0.2, 0.6, u))); });
			// the copy: each module is carried across and set down
			const [c0, c1] = S.T.copy; ORDER.forEach((mi, k) => { if (mi >= copy.length) return; const t0 = c0 + (k / 16) * (c1 - c0 - 2.2), e = smooth(t0, t0 + 2.2, t), g = copy[mi]; g.visible = t > t0; const f = e, arc = Math.sin(f * Math.PI); g.position.set(C[0] * f + arc * -40, C[1] * f + arc * 60 + (mi > 11 ? 0 : 0), C[2] * f); });
			tugs.forEach((g, i) => { const t0 = c0 + ((i * 3) / 16) * (c1 - c0 - 2.2), u = ((t - t0) / 3.1 + 10) % 1, f = u < 0.7 ? smooth(0, 0.7, u) : 1 - smooth(0.7, 1, u), arc = Math.sin(f * Math.PI); g.visible = t > c0; g.position.set(C[0] * f - arc * 40, C[1] * f + arc * 60 + 14, C[2] * f - 60 + i * 34); g.rotation.y = u < 0.7 ? 2.6 : -0.5; });
			L1.set(S.fl(-7, 6, -40), 1500 * (0.93 + 0.07 * noise(t * 4, 1, 1))); L2.set(S.fl(-8, 14, 40), 1400);
		}
		// the many: each new factory leaves its parent and settles into the next free cell
		const cnt = S.foundries(t); let n = 0; const dim = mix(1, 0.1, smooth(2.5e4, 2e5, D)); spark.begin(); const beat = Math.log2(Math.max(1, cnt / 5));
		for (let i = 0; i < S.FMAX; i++) { if (near && (i === 0 || i === 5)) continue; const gen = i < 5 ? -1 : Math.floor(Math.log2(i / 5)), e = i < 5 ? 1 : i === 5 ? smooth(S.T.copy[0], S.T.copy[1], t) : smooth(0, 1, clamp((beat - gen - 0.25 * ((i * 0.618) % 1)) / 0.75)); if (e <= 0) continue; p.copy(pos[parent(i)]).lerp(pos[i], e); p.y += Math.sin(e * Math.PI) * 260; inst.set(n++, m4.compose(p, q0.identity(), s3.setScalar(0.25 + 0.75 * e))); const fs = Math.max(9, 0.0016 * D), fl = (0.75 + 0.25 * noise(i, t * 3, 0)) * mix(1, 0.1, smooth(2.5e4, 2e5, D)); if (D > 900) spark.put(p.x - 4, p.y, p.z - 54, fs * e, 0, 0, 0, 2.4 * fl, 1.25 * fl, 0.5 * fl);
			if (D > 900 && e >= 1) for (let j = 0; j < 2; j++) { const u = (t * 0.35 + i * 0.37 + j * 0.5) % 1; spark.put(p.x - u * u * 200, p.y, p.z + 90 + u * 620, fs * 0.42 * (1 - u * 0.4), 0, 0, 0, 0.7 * dim, 0.85 * dim, 1.3 * dim); } }
		inst.commit(n); spark.end();
	} };
}
void M;

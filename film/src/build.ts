/** Geometry for the film. Spacecraft come from the explorer's element models (true size, metres). */
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ELEMENT_MODELS } from '$explore/core/models';
import { buildElement } from '$explore/scene/models/build';
import { clamp, smooth } from './camera';

export function rng(seed: number) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
const hash = (x: number, y: number, z: number) => {
	const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
	return s - Math.floor(s);
};
export function noise(x: number, y: number, z: number) {
	const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
	const f = (v: number) => v * v * (3 - 2 * v);
	const u = f(x - i), v = f(y - j), w = f(z - k);
	const L = (a: number, b: number, t: number) => a + (b - a) * t;
	return L(
		L(L(hash(i, j, k), hash(i + 1, j, k), u), L(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v),
		L(L(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), L(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w);
}
export function fbm(x: number, y: number, z: number, oct = 5) {
	let a = 0.5, s = 0;
	for (let o = 0; o < oct; o++) { s += a * noise(x, y, z); x = x * 2.03 + 5.1; y = y * 2.03 + 1.7; z = z * 2.03 + 9.2; a *= 0.5; }
	return s;
}

export function element(bomId: string): T.Group {
	const m = ELEMENT_MODELS.find((e) => e.bomId === bomId);
	if (!m) throw new Error('no element model ' + bomId);
	const g = buildElement(m);
	g.traverse((o) => { o.castShadow = o.receiveShadow = (o as T.Mesh).isMesh && !((o as T.Mesh).material as T.Material).transparent; });
	return g;
}
export const sizeOf = (bomId: string) => ELEMENT_MODELS.find((e) => e.bomId === bomId)!.params.size;

/** Children fly in one after another and lock into place. */
export function assembler(g: T.Group, spread: number, seed = 1) {
	const r = rng(seed);
	const parts = g.children.map((c) => ({ c, p: c.position.clone(), q: c.quaternion.clone(), s: c.scale.clone(), dir: new T.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), ax: new T.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), k: r() }));
	const n = parts.length;
	return (f: number) => {
		parts.forEach((p, i) => {
			const a = clamp(f * 1.35 - (i / n) * 1.0, 0, 0.35) / 0.35;
			const e = smooth(0, 1, a);
			p.c.visible = a > 0.001;
			p.c.position.copy(p.p).addScaledVector(p.dir, (1 - e) * spread * (0.6 + p.k));
			p.c.quaternion.copy(p.q).multiply(new T.Quaternion().setFromAxisAngle(p.ax, (1 - e) * 1.6));
		});
	};
}

/** Instanced copy of a model, one InstancedMesh per material. */
export function instanced(g: T.Group, count: number): { group: T.Group; set: (i: number, m: T.Matrix4) => void; commit: (n: number) => void } {
	g.updateMatrixWorld(true);
	const by = new Map<T.Material, T.BufferGeometry[]>();
	g.traverse((o) => {
		const m = o as T.Mesh;
		if (!m.isMesh) return;
		let geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
		for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k);
		geo = geo.applyMatrix4(m.matrixWorld);
		const mat = m.material as T.Material;
		by.set(mat, [...(by.get(mat) ?? []), geo]);
	});
	const group = new T.Group();
	const ms = [...by].map(([mat, gs]) => {
		const im = new T.InstancedMesh(mergeGeometries(gs), mat, count);
		im.frustumCulled = false;
		group.add(im);
		return im;
	});
	return { group, set: (i, m) => ms.forEach((x) => x.setMatrixAt(i, m)), commit: (n) => ms.forEach((x) => { x.count = n; x.instanceMatrix.needsUpdate = true; }) };
}

/** Polar ground patch: fine near the centre, coarse at the rim, dropping with the globe's curvature. */
export function patch(rMax: number, R: number, height: (x: number, z: number, r: number) => number, color: (x: number, z: number, h: number, r: number) => [number, number, number], rMin = 0.6, rings = 300, segs = 360) {
	const pos: number[] = [0, height(0, 0, 0), 0], col: number[] = [...color(0, 0, height(0, 0, 0), 0)], idx: number[] = [];
	for (let i = 0; i < rings; i++) {
		const r = rMin * Math.pow(rMax / rMin, i / (rings - 1));
		for (let j = 0; j < segs; j++) {
			const a = (j / segs) * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r, h = height(x, z, r);
			pos.push(x, h - (r * r) / (2 * R), z);
			col.push(...color(x, z, h, r));
			const b = 1 + i * segs + j, c = 1 + i * segs + ((j + 1) % segs);
			if (i === 0) idx.push(0, c, b);
			else idx.push(b - segs, c - segs, c, b - segs, c, b);
		}
	}
	const g = new T.BufferGeometry();
	g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
	g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
	g.setIndex(idx);
	g.computeVertexNormals();
	const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0 }));
	m.receiveShadow = true;
	m.castShadow = true;
	return m;
}

/** Lumpy, boulder-strewn near-Earth asteroid, with a level shoulder where the plant stands. */
export const WORK_DIR = new T.Vector3(-0.62, 0.74, 0.26).normalize();
function rawRadius(d: T.Vector3) {
	const k = 1 + 0.55 * (fbm(d.x * 1.3 + 3, d.y * 1.3, d.z * 1.3, 3) - 0.45) + 0.16 * (fbm(d.x * 6, d.y * 6 + 4, d.z * 6, 5) - 0.5) + 0.035 * (fbm(d.x * 34, d.y * 34, d.z * 34, 4) - 0.5);
	return k * (1 - 0.16 * Math.abs(d.y));
}
const R0 = rawRadius(WORK_DIR);
export function rockRadius(d: T.Vector3) {
	const c = d.dot(WORK_DIR), raw = rawRadius(d);
	if (c < 0.85) return raw;
	return raw + (R0 / c - raw) * smooth(0.87, 0.957, c);
}
export function asteroid(R: number) {
	const g = new T.IcosahedronGeometry(1, 90);
	const p = g.attributes.position, v = new T.Vector3(), col: number[] = [];
	for (let i = 0; i < p.count; i++) {
		v.fromBufferAttribute(p, i).normalize();
		const c = 0.2 + 0.2 * fbm(v.x * 18, v.y * 18, v.z * 18, 4);
		col.push(c * 1.06, c, c * 0.92);
		v.multiplyScalar(rockRadius(v) * R);
		p.setXYZ(i, v.x, v.y, v.z);
	}
	g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
	// weld normals: the icosahedron is non-indexed, so average by position key
	g.computeVertexNormals();
	const acc = new Map<string, T.Vector3>(), nrm = g.attributes.normal;
	const key = (i: number) => `${Math.round(p.getX(i) * 50)},${Math.round(p.getY(i) * 50)},${Math.round(p.getZ(i) * 50)}`;
	for (let i = 0; i < p.count; i++) { const k = key(i); const a = acc.get(k) ?? new T.Vector3(); a.add(v.fromBufferAttribute(nrm, i)); acc.set(k, a); }
	for (let i = 0; i < p.count; i++) { v.copy(acc.get(key(i))!).normalize(); nrm.setXYZ(i, v.x, v.y, v.z); }
	const grp = new T.Group();
	const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
	const body = new T.Mesh(g, mat);
	body.castShadow = body.receiveShadow = true;
	grp.add(body);
	const r = rng(11), n = 2600;
	const bg = new T.IcosahedronGeometry(1, 1), bp = bg.attributes.position;
	for (let i = 0; i < bp.count; i++) { v.fromBufferAttribute(bp, i); v.multiplyScalar(0.75 + 0.5 * noise(v.x * 2 + 9, v.y * 2, v.z * 2)); bp.setXYZ(i, v.x, v.y, v.z); }
	bg.computeVertexNormals();
	const im = new T.InstancedMesh(bg, new T.MeshStandardMaterial({ color: '#6a655d', roughness: 1, flatShading: true }), n);
	const m = new T.Matrix4(), q = new T.Quaternion();
	for (let i = 0; i < n; i++) {
		// a third of the boulders sit near the work site at the pole
		const top = i < n / 3, wq = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(-0.62, 0.74, 0.26).normalize());
		v.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
		if (top) v.set((r() - 0.5) * 0.7, 1, (r() - 0.5) * 0.7).normalize();
		const clear = top && Math.hypot(v.x, v.z) < 0.3;
		const s = clear ? 0.12 + r() * 0.25 : (top ? 0.35 : 0.8) * Math.pow(r() + 0.03, -0.62);
		if (top) v.applyQuaternion(wq);
		const rad = rockRadius(v) * R;
		q.setFromEuler(new T.Euler(r() * 6, r() * 6, r() * 6));
		m.compose(v.clone().multiplyScalar(rad), q, new T.Vector3(s, s * (0.6 + 0.4 * r()), s));
		im.setMatrixAt(i, m);
	}
	im.castShadow = im.receiveShadow = true;
	im.frustumCulled = false;
	grp.add(im);
	return grp;
}

/** Hex collector whose six petals fold out from a closed bud. 50,000 m², 277 m corner to corner. */
export const HEX_R = Math.sqrt((2 * 5e4) / (3 * Math.sqrt(3)));
export function collectorBud() {
	const g = new T.Group();
	const L = HEX_R;
	const src = element('bom-2-1');
	let pv: T.Material | null = null, foil: T.Material | null = null, hull: T.Material | null = null;
	src.traverse((o) => { const m = o as T.Mesh; if (!m.isMesh) return; const s = m.material as T.MeshStandardMaterial; if (s.map) pv = s; else if (s.metalness > 0.8) foil ??= s; else hull ??= s; });
	const petals: T.Group[] = [];
	for (let i = 0; i < 6; i++) {
		const a = (i / 6) * Math.PI * 2, w = Math.PI / 6;
		const hinge = new T.Group();
		hinge.rotation.y = -a;
		const arm = new T.Group();
		arm.position.x = 6;
		const geo = new T.BufferGeometry();
		const N = 14, P: number[] = [], U: number[] = [], I: number[] = [];
		const ap = L * Math.cos(w) - 6;
		for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) {
			const rr = (y / N) * ap, half = (rr + 6) * Math.tan(w);
			const zz = (x / N - 0.5) * 2 * half;
			P.push(rr, 0, zz); U.push(rr / 9, zz / 9);
			if (x < N && y < N) { const k = y * (N + 1) + x; I.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1); }
		}
		geo.setAttribute('position', new T.Float32BufferAttribute(P, 3));
		geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
		geo.setIndex(I);
		geo.computeVertexNormals();
		const sheet = new T.Mesh(geo, pv!);
		sheet.castShadow = sheet.receiveShadow = true;
		arm.add(sheet);
		for (const s of [-1, 0, 1]) {
			const l = s ? ap / Math.cos(w) : ap;
			const b = new T.Mesh(new T.CylinderGeometry(0.35, 0.5, l, 6), hull!);
			b.rotation.z = -Math.PI / 2;
			b.position.set(l / 2, 0.4, 0);
			const p = new T.Group();
			p.rotation.y = -s * w;
			p.position.z = s * 6 * Math.tan(w);
			p.add(b);
			arm.add(p);
		}
		hinge.add(arm);
		g.add(hinge);
		petals.push(arm);
	}
	const hub = new T.Mesh(new T.CylinderGeometry(7.5, 7.5, 6, 6), foil!);
	hub.position.y = -2;
	hub.castShadow = true;
	g.add(hub);
	return {
		group: g,
		open: (f: number) => petals.forEach((p, i) => {
			const e = smooth(0, 1, clamp(f * 1.4 - (i % 2) * 0.22 - i * 0.03, 0, 1));
			p.rotation.z = (1 - e) * -1.5 + Math.sin(e * Math.PI) * 0.05;
			p.scale.set(0.35 + 0.65 * e, 1, 0.16 + 0.84 * e);
		})
	};
}

/** Two-stage rocket, 121 m tall, with a service tower. Size class of today's largest launchers. */
export function rocket() {
	const g = new T.Group();
	const steel = new T.MeshStandardMaterial({ color: '#dfe6ee', metalness: 0.55, roughness: 0.32 });
	const dark = new T.MeshStandardMaterial({ color: '#1c2026', metalness: 0.4, roughness: 0.6 });
	const prof = [[0, 0], [4.4, 0], [4.5, 1], [4.5, 70], [4.6, 71], [4.6, 73], [4.5, 74], [4.5, 104], [4.2, 109], [3.2, 114.5], [1.7, 119], [0, 121]].map(([x, y]) => new T.Vector2(x, y));
	g.add(new T.Mesh(new T.LatheGeometry(prof, 48), steel));
	for (const [y, h] of [[70, 3.2], [2, 3]]) { const m = new T.Mesh(new T.CylinderGeometry(4.66, 4.66, h, 48, 1, true), dark); m.position.y = y; g.add(m); }
	for (let i = 0; i < 4; i++) { const f = new T.Mesh(new T.BoxGeometry(5, 7, 0.5), dark); const a = (i / 4) * Math.PI * 2 + 0.4; f.position.set(Math.cos(a) * 6, 66, Math.sin(a) * 6); f.rotation.y = -a; g.add(f); }
	g.traverse((o) => { o.castShadow = o.receiveShadow = true; });
	return g;
}
export function tower() {
	const g = new T.Group();
	const m = new T.MeshStandardMaterial({ color: '#3b4250', metalness: 0.5, roughness: 0.6 });
	for (const [x, z] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) { const p = new T.Mesh(new T.BoxGeometry(1.1, 140, 1.1), m); p.position.set(x, 70, z); g.add(p); }
	for (let y = 0; y < 140; y += 10) for (const [x, z, r, s] of [[0, -5, 0, 1], [0, 5, 0, -1], [-5, 0, 1, 1], [5, 0, 1, -1]]) { const p = new T.Mesh(new T.BoxGeometry(14, 0.6, 0.6), m); p.position.set(x, y + 5, z); p.rotation.set(0, r ? Math.PI / 2 : 0, 0.78 * s); g.add(p); }
	const arm = new T.Mesh(new T.BoxGeometry(12, 2, 2), m); arm.position.set(10, 98, 0); g.add(arm);
	const base = new T.Mesh(new T.BoxGeometry(46, 9, 34), m); base.position.set(18, 0, 0); g.add(base);
	return g;
}

/** A standing figure, back to camera: silhouette detail only. */
export function person(h: number, coat: string, hair: string) {
	const g = new T.Group(), k = h / 1.75;
	const c = new T.MeshStandardMaterial({ color: coat, roughness: 0.9 }), d = new T.MeshStandardMaterial({ color: '#14161c', roughness: 0.95 }), hr = new T.MeshStandardMaterial({ color: hair, roughness: 0.9 });
	const cap = (r: number, l: number, x: number, y: number, z: number, m: T.Material, rz = 0, rx = 0) => { const o = new T.Mesh(new T.CapsuleGeometry(r, l, 8, 20), m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = true; g.add(o); return o; };
	cap(0.075, 0.68, 0, 0.42, 0.095, d); cap(0.075, 0.68, 0, 0.42, -0.095, d, 0, 0.05);
	const coatPts = [[0.0, 0.6], [0.205, 0.61], [0.2, 0.75], [0.165, 1.0], [0.18, 1.25], [0.178, 1.33], [0.15, 1.4], [0.08, 1.455], [0.05, 1.5]].map(([x, y]) => new T.Vector2(x, y));
	const t = new T.Mesh(new T.LatheGeometry(coatPts, 28), c); t.scale.x = 0.68; t.castShadow = true; g.add(t);
	for (const s of [-1, 1]) { cap(0.05, 0.24, 0, 1.2, s * 0.185, c, 0, -s * 0.1); cap(0.042, 0.24, 0.02, 0.94, s * 0.208, c, -0.1, -s * 0.03); cap(0.034, 0.05, 0.035, 0.76, s * 0.213, hr); }
	const hd = new T.Mesh(new T.SphereGeometry(0.098, 24, 18), hr); hd.position.y = 1.635; hd.scale.set(1.08, 1.2, 0.92); hd.castShadow = true; g.add(hd);
	cap(0.05, 0.08, 0, 1.51, 0, hr);
	g.scale.setScalar(k);
	return g;
}

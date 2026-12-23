/** Blueprint sheets: hidden-line drawings of the explorer's models. Run through scripts/build-blueprints.js. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as T from 'three';
import { ELEMENT_MODELS, formatLength, niceLength, type ElementModel } from '../../src/lib/explore/core/models';
import { buildElement, designOf, structureBox } from '../../src/lib/explore/scene/models/build';
import type { Callout } from '../../src/lib/explore/scene/models/designs';
import { PHASES } from '../../src/lib/services/content';

export const ids = ELEMENT_MODELS.map((m) => m.bomId);
const ITEMS = new Map(PHASES.flatMap((p) => [...p.bom, ...(p.proposedBom ?? [])].map((b) => [b.id, { ...b, phase: p }] as const)));
const W = 1600, H = 1120, MAX_KB = 150;

// ── Geometry: welded edges with the normals on either side ──
interface Shape { tri: Float64Array; edges: { a: number[]; b: number[]; n: number[][] }[] }
function shapeOf(o: T.Object3D): Shape {
	o.updateMatrixWorld(true);
	const size = structureBox(o).getSize(new T.Vector3()).length(), q = 2e5 / size;
	const tri: number[] = [], edges = new Map<string, Shape['edges'][number]>();
	o.traverse((c) => {
		const m = c as T.Mesh;
		if (!m.isMesh || c.userData.aura || (m.material as T.Material).transparent) return;
		const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, p = g.attributes.position, V = [0, 1, 2].map(() => new T.Vector3());
		for (let i = 0; i + 2 < p.count; i += 3) {
			V.forEach((v, k) => v.fromBufferAttribute(p, i + k).applyMatrix4(m.matrixWorld));
			const n = new T.Vector3().crossVectors(V[1].clone().sub(V[0]), V[2].clone().sub(V[0]));
			if (n.lengthSq() === 0) continue;
			n.normalize();
			for (const v of V) tri.push(v.x, v.y, v.z);
			const key = V.map((v) => `${Math.round(v.x * q)},${Math.round(v.y * q)},${Math.round(v.z * q)}`);
			for (let k = 0; k < 3; k++) {
				const j = (k + 1) % 3;
				if (key[k] === key[j]) continue;
				const id = key[k] < key[j] ? key[k] + '|' + key[j] : key[j] + '|' + key[k];
				const e = edges.get(id);
				if (e) e.n.push(n.toArray());
				else edges.set(id, { a: V[k].toArray(), b: V[j].toArray(), n: [n.toArray()] });
			}
		}
	});
	return { tri: Float64Array.from(tri), edges: [...edges.values()] };
}

// ── One orthographic view ──
type View = 'iso' | 'front' | 'side' | 'top';
const DIR: Record<View, [number, number, number]> = { iso: [0.62, 0.5, 0.78], front: [0, 0, 1], side: [1, 0, 0], top: [0, 1, 0] };
interface Drawn { segs: number[][]; w: number; h: number; k: number; at: (p: number[]) => [number, number]; span: [number, number] }
function draw(s: Shape, view: View, bw: number, bh: number): Drawn {
	const d = new T.Vector3(...DIR[view]).normalize(), up = view === 'top' ? new T.Vector3(0, 0, -1) : new T.Vector3(0, 1, 0);
	const X = new T.Vector3().crossVectors(up, d).normalize(), Y = new T.Vector3().crossVectors(d, X);
	const pr = (x: number, y: number, z: number) => [x * X.x + y * X.y + z * X.z, x * Y.x + y * Y.y + z * Y.z, x * d.x + y * d.y + z * d.z];
	const n = s.tri.length / 3, P = new Float64Array(s.tri.length);
	let x0 = 1e99, x1 = -1e99, y0 = 1e99, y1 = -1e99, z0 = 1e99, z1 = -1e99;
	for (let i = 0; i < n; i++) {
		const [x, y, z] = pr(s.tri[i * 3], s.tri[i * 3 + 1], s.tri[i * 3 + 2]);
		P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
		x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
	}
	const k = Math.min(bw / (x1 - x0), bh / (y1 - y0)), w = (x1 - x0) * k, h = (y1 - y0) * k;
	const SS = 2, bwp = Math.ceil(w * SS) + 3, bhp = Math.ceil(h * SS) + 3, zb = new Float64Array(bwp * bhp).fill(-1e99);
	const sx = (x: number) => (x - x0) * k * SS + 1, sy = (y: number) => (y1 - y) * k * SS + 1;
	for (let i = 0; i < n; i += 3) {
		const ax = sx(P[i * 3]), ay = sy(P[i * 3 + 1]), az = P[i * 3 + 2], bx = sx(P[i * 3 + 3]), by = sy(P[i * 3 + 4]), bz = P[i * 3 + 5], cx = sx(P[i * 3 + 6]), cy = sy(P[i * 3 + 7]), cz = P[i * 3 + 8];
		const D = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
		if (Math.abs(D) < 1e-9) continue;
		for (let py = Math.max(0, Math.ceil(Math.min(ay, by, cy))); py <= Math.min(bhp - 1, Math.max(ay, by, cy)); py++)
			for (let px = Math.max(0, Math.ceil(Math.min(ax, bx, cx))); px <= Math.min(bwp - 1, Math.max(ax, bx, cx)); px++) {
				const u = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / D, v = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / D;
				if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
				const z = u * az + v * bz + (1 - u - v) * cz, j = py * bwp + px;
				if (z > zb[j]) zb[j] = z;
			}
	}
	const eps = Math.max(1.6 / (k * SS), (z1 - z0) * 1e-5), segs: number[][] = [], seen = new Set<string>(), dn = (v: number[]) => v[0] * d.x + v[1] * d.y + v[2] * d.z;
	for (const e of s.edges) {
		if (e.n.length === 2) {
			const [p, q] = e.n, a = dn(p), b = dn(q);
			if (p[0] * q[0] + p[1] * q[1] + p[2] * q[2] > 0.86 && !(a > 1e-6 && b <= 1e-6) && !(b > 1e-6 && a <= 1e-6)) continue;
		}
		const A = pr(e.a[0], e.a[1], e.a[2]), B = pr(e.b[0], e.b[1], e.b[2]);
		const ax = sx(A[0]), ay = sy(A[1]), bx = sx(B[0]), by = sy(B[1]), L = Math.hypot(bx - ax, by - ay);
		if (L < 0.8) continue;
		const N = Math.max(1, Math.ceil(L / 2));
		let start = -1;
		for (let i = 0; i <= N + 1; i++) {
			let vis = false;
			if (i <= N) {
				const t = i / N, x = ax + (bx - ax) * t, y = ay + (by - ay) * t, z = A[2] + (B[2] - A[2]) * t;
				// seen if any neighbouring pixel lets it through: edges lie on the rim of their own faces
				for (const [ox, oy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const px = Math.round(x) + ox, py = Math.round(y) + oy; if (px >= 0 && py >= 0 && px < bwp && py < bhp && z >= zb[py * bwp + px] - eps) { vis = true; break; } }
			}
			if (vis && start < 0) start = i;
			if (!vis && start >= 0) {
				const f = (t: number, a: number, b: number) => Math.round(((a + (b - a) * t - 1) / SS) * 2) / 2;
				const q = [f(start / N, ax, bx), f(start / N, ay, by), f((i - 1) / N, ax, bx), f((i - 1) / N, ay, by)], id = q[0] < q[2] || (q[0] === q[2] && q[1] < q[3]) ? q.join() : [q[2], q[3], q[0], q[1]].join();
				if ((q[0] !== q[2] || q[1] !== q[3]) && !seen.has(id)) { seen.add(id); segs.push(q); }
				start = -1;
			}
		}
	}
	return { segs, w, h, k, at: (p) => { const [x, y] = pr(p[0], p[1], p[2]); return [(x - x0) * k, (y1 - y) * k]; }, span: [x1 - x0, y1 - y0] };
}
/** Join segments that continue each other, longest pieces first; leave out what is shorter than `min`. */
function path(segs: number[][], min: number): string {
	const ends = new Map<string, number[]>(), used = new Uint8Array(segs.length), key = (x: number, y: number) => x + ',' + y;
	const live = segs.map((s) => Math.hypot(s[2] - s[0], s[3] - s[1]) >= min);
	segs.forEach((s, i) => { if (live[i]) for (const q of [key(s[0], s[1]), key(s[2], s[3])]) { if (!ends.has(q)) ends.set(q, []); ends.get(q)!.push(i); } });
	const f = (v: number) => String(v).replace(/^(-?)0\./, '$1.'), rel = (a: number, b: number) => { const s = f(b); return f(a) + (s[0] === '-' ? '' : ' ') + s; };
	let out = '';
	segs.forEach((s, i) => {
		if (used[i] || !live[i]) return;
		used[i] = 1;
		out += 'M' + rel(s[0], s[1]) + 'l' + rel(s[2] - s[0], s[3] - s[1]);
		let x = s[2], y = s[3];
		for (;;) {
			const j = ends.get(key(x, y))?.find((c) => !used[c]);
			if (j === undefined) break;
			used[j] = 1;
			const t = segs[j], fwd = t[0] === x && t[1] === y, nx = fwd ? t[2] : t[0], ny = fwd ? t[3] : t[1], dx = rel(nx - x, ny - y);
			out += (dx[0] === '-' ? '' : ' ') + dx;
			x = nx; y = ny;
		}
	});
	return out;
}

// ── Sheet ──
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const wrap = (s: string, n: number) => { const o: string[] = ['']; for (const w of s.split(' ')) { if ((o[o.length - 1] + ' ' + w).trim().length > n) o.push(w); else o[o.length - 1] = (o[o.length - 1] + ' ' + w).trim(); } return o; };
const text = (x: number, y: number, s: string, c = 't', a = 'start') => `<text x="${x}" y="${y}" class="${c}"${a === 'start' ? '' : ` text-anchor="${a}"`}>${esc(s)}</text>`;
const BASIS: Record<ElementModel['sizeBasis'], string> = { consensus: 'Consensus dimensions', geomean: 'No consensus size: geometric mean of the proposals', model: "One model's dimensions, no consensus size", assumed: 'Arrangement and size assumed', proposal: 'Proposed item, first sizing' };

function sheet(m: ElementModel, min: number): string {
	const it = ITEMS.get(m.bomId)!, d = designOf(m.bomId), obj = buildElement(m), S = shapeOf(obj), o: string[] = [];
	const put = (v: Drawn, x: number, y: number, c = 'o') => { o.push(`<path class="${c}" transform="translate(${+x.toFixed(1)} ${+y.toFixed(1)})" d="${path(v.segs, min)}"/>`); };
	const bar = (v: Drawn, x: number, y: number, max: number) => { const L = niceLength((max / v.k) * 0.9), w = L * v.k; o.push(`<path class="d" d="M${x} ${y - 5}v5h${w.toFixed(1)}v-5"/>`, text(x + w + 8, y, formatLength(L), 's')); };
	const X0 = 30, Y0 = 96, MW = 1060, MH = 610;
	// main view
	const iso = draw(S, 'iso', MW - 150, MH - 90), ix = X0 + (MW - iso.w) / 2, iy = Y0 + 20 + (MH - 40 - iso.h) / 2;
	put(iso, ix, iy);
	bar(iso, X0 + 16, Y0 + MH - 14, 170);
	(obj.userData.callouts as Callout[]).forEach(([, p], i) => {
		const [cx, cy] = iso.at(p), px = ix + Math.min(iso.w, Math.max(0, cx)), py = iy + Math.min(iso.h, Math.max(0, cy));
		let dx = px - (X0 + MW / 2), dy = py - (Y0 + MH / 2); const l = Math.hypot(dx, dy) || 1; dx /= l; dy = l < 20 ? -1 : dy / l;
		const bx = Math.min(X0 + MW - 18, Math.max(X0 + 18, px + dx * 46)), by = Math.min(Y0 + MH - 40, Math.max(Y0 + 18, py + dy * 46));
		o.push(`<path class="c" d="M${px.toFixed(1)} ${py.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}"/><circle class="c b" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="13"/>`, text(+bx.toFixed(1), +(by + 5).toFixed(1), String(i + 1), 'n', 'middle'));
	});
	// three plain views with overall dimensions
	const VY = Y0 + MH + 14, VH = H - VY - 30, VW = MW / 3;
	(['front', 'side', 'top'] as const).forEach((name, i) => {
		const bx = X0 + i * VW, v = draw(S, name, VW - 110, VH - 110), x = bx + 24 + (VW - 80 - v.w) / 2, y = VY + 34 + (VH - 90 - v.h) / 2, yb = y + v.h + 22, xr = x + v.w + 16;
		o.push(`<rect class="f" x="${bx}" y="${VY}" width="${VW - (i < 2 ? 10 : 0)}" height="${VH}"/>`, text(bx + 12, VY + 20, name.toUpperCase() + ' VIEW', 'h'));
		put(v, x, y);
		o.push(`<path class="d" d="M${x.toFixed(1)} ${(yb - 6).toFixed(1)}v12m0-6h${v.w.toFixed(1)}m0-6v12"/>`, text(+(x + v.w / 2).toFixed(1), +(yb + 18).toFixed(1), formatLength(v.span[0]), 's', 'middle'));
		o.push(`<path class="d" d="M${(xr - 6).toFixed(1)} ${y.toFixed(1)}h12m-6 0v${v.h.toFixed(1)}m-6 0h12"/>`, `<text class="s" transform="translate(${(xr + 18).toFixed(1)} ${(y + v.h / 2).toFixed(1)}) rotate(-90)" text-anchor="middle">${formatLength(v.span[1])}</text>`);
	});
	// right column
	const RX = X0 + MW + 20, RW = W - RX - 30; let y = Y0 + 4;
	const head = (s: string) => { y += 24; o.push(text(RX, y, s, 'h'), `<path class="d" d="M${RX} ${y + 6}h${RW}"/>`); y += 24; };
	const lines = (s: string, c = 't') => { for (const l of wrap(s, 54)) { o.push(text(RX, y, l, c)); y += 17; } };
	y -= 16; head('PARTS'); d.callouts.forEach(([l], i) => { wrap(`${i + 1}  ${l}`, 54).forEach((q, j) => { o.push(text(RX + (j ? 20 : 0), y, q)); y += 17; }); });
	head('DIMENSIONS'); lines(m.dims); y += 4; lines(m.mass, 's'); y += 4; lines(`${BASIS[m.sizeBasis]}${m.after ? ` (${m.after})` : ''}. Drawn at ${formatLength(m.params.size)}.`, 's'); if (d.note) lines(d.note, 'w');
	if (m.variants.length) { head(it.proposed ? 'VARIANTS' : 'WHERE THE MODELS DIFFER'); for (const v of m.variants) lines(`${v.model ? v.model + ': ' : ''}${v.label} (${formatLength(v.size)})`); }
	if (d.detail && y < H - 330) {
		const DY = Math.max(y + 14, H - 420), DH = H - 110 - DY, v = draw(shapeOf(d.detail.build()), 'iso', RW - 40, DH - 74);
		o.push(`<rect class="f" x="${RX}" y="${DY}" width="${RW}" height="${DH}"/>`, text(RX + 12, DY + 20, 'CLOSE-UP', 'h'), text(RX + 90, DY + 20, d.detail.label, 's'));
		put(v, RX + (RW - v.w) / 2, DY + 34 + (DH - 74 - v.h) / 2); bar(v, RX + 14, DY + DH - 12, 110);
	}
	const status = it.proposed ? 'PROPOSED: no model consensus' : m.sizeBasis === 'assumed' ? 'Consensus item; layout and size assumed' : 'From the consensus specification', TY = H - 96;
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Blueprint of ${esc(it.name)}">
<style>.g{fill:#0a1628}.f{fill:none;stroke:#1e3654}.o{fill:none;stroke:#8cc4ff;stroke-width:.75;stroke-linecap:round;stroke-linejoin:round}.d{fill:none;stroke:#4a9eff;stroke-width:1}.c{fill:none;stroke:#ffb25c;stroke-width:1}.b{fill:#0a1628}text{font-family:ui-monospace,Menlo,Consolas,monospace;fill:#cfe4ff;font-size:12.5px}.h{fill:#4a9eff;font-weight:700;font-size:13px}.s{fill:#8aa6c8;font-size:12px}.w{fill:#ffb25c;font-size:12px}.n{fill:#ffb25c;font-size:13px;font-weight:700}.T{font-size:26px;font-weight:700;fill:#fff}</style>
<rect class="g" width="${W}" height="${H}"/><rect class="f" x="12" y="12" width="${W - 24}" height="${H - 24}"/><rect class="f" x="${X0}" y="${Y0}" width="${MW}" height="${MH}"/>
${text(X0, 54, it.name, 'T')}${text(X0, 78, `${m.bomId.toUpperCase()}  ·  ${it.phase.title}  ·  ${it.quantity.toLocaleString('en-US')} ${it.unit}`, 's')}
${o.join('\n')}
<rect class="f" x="${RX}" y="${TY}" width="${RW}" height="66"/>${text(RX + 12, TY + 20, status, it.proposed ? 'w' : 't')}${text(RX + 12, TY + 38, 'Project Dyson · orthographic views and one 3D view', 's')}${text(RX + 12, TY + 55, 'Drawn from the explorer model by build-blueprints.js', 's')}
</svg>
`;
}

export async function run(list: string[], root: string, check: boolean) {
	return list.map((id) => {
		const m = ELEMENT_MODELS.find((e) => e.bomId === id)!, it = ITEMS.get(id)!, dir = join(root, 'static/content/bom-specs', it.phase.id, it.slug!), file = join(dir, 'blueprint.svg');
		let svg = '';
		for (const min of [0, 1, 1.5, 2.5, 4, 7, 12]) { svg = sheet(m, min); if (svg.length < MAX_KB * 1024) break; }
		const old = existsSync(file) ? readFileSync(file, 'utf8') : '', state = old === svg ? 'current' : check ? 'OUT OF DATE' : 'written';
		if (!check && old !== svg) { mkdirSync(dir, { recursive: true }); writeFileSync(file, svg); }
		return { id, kb: Math.round(svg.length / 1024), state };
	});
}

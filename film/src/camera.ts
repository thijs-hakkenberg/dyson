/**
 * One continuous camera move. Each key names a focus (a world point in metres, heliocentric,
 * double precision), a distance, a viewing direction and an up vector. Between keys the focus and
 * distance follow the van Wijk & Nuij (2003) optimal zoom-pan path, so a move between two far-apart
 * places pulls back until both fit, then falls in: no cuts.
 */
export type V3 = [number, number, number];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3): V3 => mul(a, 1 / (len(a) || 1));
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a: number, b: number, x: number) => {
	const t = clamp((x - a) / (b - a));
	return t * t * t * (t * (6 * t - 15) + 10);
};

export function slerp(a: V3, b: V3, t: number): V3 {
	const c = clamp(dot(a, b), -1, 1);
	const w = Math.acos(c);
	if (w < 1e-4) return norm([mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]);
	const s = Math.sin(w);
	return norm(add(mul(a, Math.sin((1 - t) * w) / s), mul(b, Math.sin(t * w) / s)));
}

export interface Key {
	t: number;
	focus: (t: number) => V3;
	d: number;
	/** direction from the focus to the camera (unit, world) */
	dir: V3;
	up: V3;
	/** moves the subject down the frame (fraction of half height) */
	shift?: number;
	/** moves the subject right (fraction of half width), clear of the captions */
	sx?: number;
}
export interface View {
	shift: number;
	sx: number;
	focus: V3;
	d: number;
	dir: V3;
	up: V3;
}

/** Position fraction (0..1) and width along the optimal path; evaluated from the nearer end for precision. */
function zoomPan(dist: number, w0: number, w1: number, s: number): [number, number] {
	const rho = 1.25;
	const r2 = rho * rho;
	if (dist < 1e-9 * Math.max(w0, w1)) return [s, w0 * Math.pow(w1 / w0, s)];
	const b0 = (w1 * w1 - w0 * w0 + r2 * r2 * dist * dist) / (2 * w0 * r2 * dist);
	const b1 = (w1 * w1 - w0 * w0 - r2 * r2 * dist * dist) / (2 * w1 * r2 * dist);
	const r0 = -Math.asinh(b0);
	const r1 = -Math.asinh(b1);
	const S = (r1 - r0) / rho;
	const x = rho * s * S + r0;
	const w = (w0 * Math.cosh(r0)) / Math.cosh(x);
	// tanh(x) - tanh(r) = sinh(x - r) / (cosh x cosh r), exact for small steps
	const from0 = ((w0 / r2) * Math.sinh(x - r0)) / Math.cosh(x);
	const from1 = ((w1 / r2) * Math.sinh(r1 - x)) / Math.cosh(x);
	return [s < 0.5 ? from0 / dist : 1 - from1 / dist, w];
}

export function viewAt(keys: Key[], t: number): View {
	let i = keys.findIndex((k) => k.t > t) - 1;
	if (i === -2) i = keys.length - 2;
	i = Math.max(0, i);
	const a = keys[i],
		b = keys[i + 1];
	const raw = clamp((t - a.t) / (b.t - a.t));
	// quintic ease blended with linear so the move never quite stops
	const s = mix(raw, smooth(0, 1, raw), 0.86);
	const fa = a.focus(t),
		fb = b.focus(t);
	const delta = sub(fb, fa);
	const [u, w] = zoomPan(len(delta), a.d, b.d, s);
	const focus = u < 0.5 ? add(fa, mul(delta, u)) : sub(fb, mul(delta, 1 - u));
	return { focus, d: w, dir: slerp(a.dir, b.dir, s), up: slerp(a.up, b.up, s), shift: mix(a.shift ?? 0, b.shift ?? 0, s), sx: mix(a.sx ?? 0, b.sx ?? 0, s) };
}

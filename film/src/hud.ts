/** Overlay drawn on a 2D canvas: scale bar, zoom ladder, year, counters, captions, labels, honesty line. */
import { CAPTIONS, DURATION, L as at, LABELS, LATE, STEPS, T, deliveredW, foundries, phaseAt, units, yearAt } from './story';
import { clamp, smooth, type V3 } from './camera';
import { SITE } from './site';

const AU = 1.495978707e11;
const FONT = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';
const INK = '#eef2f7', DIM = 'rgba(214,224,238,0.72)', AMBER = '#ffc27a';

export function metres(m: number): string {
	const f = (x: number) => (x >= 100 ? Math.round(x).toLocaleString('en-US') : +x.toPrecision(2) + '');
	if (m < 0.995) return `${f(m * 100)} cm`;
	if (m < 995) return `${f(m)} m`;
	if (m < 9.95e8) return `${f(m / 1e3)} km`;
	if (m < 0.0995 * AU) return `${f(m / 1e9)} million km`;
	return `${f(m / AU)} AU`;
}
/** Largest 1-2-5 length that fits in `maxPx`. */
export function niceBar(mPerPx: number, maxPx: number): number {
	const au = mPerPx * maxPx > 0.1 * AU ? AU : 1;
	const max = (mPerPx * maxPx) / au, p = Math.pow(10, Math.floor(Math.log10(max)));
	for (const k of [5, 2, 1]) if (k * p <= max) return k * p * au;
	return p * au;
}
const RUNGS: [number, string][] = [[1, 'a person'], [1e2, 'a rocket'], [1e4, 'a town'], [1e7, 'Earth'], [4e8, 'to the Moon'], [AU, 'to the Sun']];
const watts = (w: number) => (w >= 1e12 * 0.995 ? `${(w / 1e12).toFixed(1)} TW` : w >= 1e9 ? `${Math.round(w / 1e9)} GW` : `${Math.round(w / 1e6)} MW`);

export function drawHud(g: CanvasRenderingContext2D, W: number, H: number, t: number, mPerPx: number, project: (p: V3) => [number, number] | null) {
	const u = H / 1080;
	g.save();
	g.scale(u, u);
	const w = W / u, h = 1080, M = 64;
	g.textBaseline = 'alphabetic';
	const hud = smooth(1.2, 3, t) * (1 - smooth(131, 133, t - LATE));
	const text = (s: string, x: number, y: number, size: number, color: string, weight = 500, align: CanvasTextAlign = 'left', a = 1) => {
		g.font = `${weight} ${size}px ${FONT}`; g.textAlign = align; g.fillStyle = color; g.globalAlpha = a;
		g.shadowColor = 'rgba(0,0,0,0.75)'; g.shadowBlur = 10; g.fillText(s, x, y); g.shadowBlur = 0; g.globalAlpha = 1;
	};

	// Labels
	for (const l of LABELS) {
		const a = smooth(l.a, l.a + 0.8, t) * (1 - smooth(l.b - 0.8, l.b, t));
		if (a <= 0) continue;
		const p = project(l.at(t));
		if (!p) continue;
		const x = p[0] / u, y = p[1] / u;
		if (x < 40 || x > w - 380 || y < 60 || y > h - 190) continue;
		g.globalAlpha = a; g.strokeStyle = 'rgba(238,242,247,0.7)'; g.lineWidth = 1.5;
		g.beginPath(); g.moveTo(x + 9, y - 9); g.lineTo(x + 34, y - 34); g.lineTo(x + 46, y - 34); g.stroke();
		if (l.ring) { g.strokeStyle = AMBER; g.beginPath(); g.arc(x, y, 11, 0, 7); g.stroke(); }
		text(l.text, x + 54, y - 27, 23, INK, 500, 'left', a);
	}

	// Soft scrims under all text
	const sa = hud * smooth(37, 38.5, t) * (1 - smooth(at(207), at(209), t));
	if (sa > 0) {
		const s = g.createLinearGradient(0, 0, 0, 210); s.addColorStop(0, 'rgba(4,7,14,0.72)'); s.addColorStop(0.6, 'rgba(4,7,14,0.55)'); s.addColorStop(1, 'rgba(4,7,14,0)');
		g.globalAlpha = sa; g.fillStyle = s; g.fillRect(0, 0, w, 210); g.globalAlpha = 1;
	}
	if (hud > 0) {
		// Quiet edges, so the ladder and the numbers stay readable over bright scenes
		if (t > 28 && t < 119 + LATE) {
			const r = g.createLinearGradient(w - 330, 0, w, 0); r.addColorStop(0, 'rgba(4,7,14,0)'); r.addColorStop(1, 'rgba(4,7,14,0.6)');
			const b = g.createLinearGradient(0, h - 260, 0, h); b.addColorStop(0, 'rgba(4,7,14,0)'); b.addColorStop(1, 'rgba(4,7,14,0.72)');
			g.globalAlpha = hud * smooth(28, 32, t) * (1 - smooth(114, 119, t - LATE)); g.fillStyle = r; g.fillRect(w - 330, 0, 330, h); g.fillStyle = b; g.fillRect(0, h - 260, w, 260); g.globalAlpha = 1;
		}
	}
	// Captions, top left, on a soft scrim
	const cap = Math.max(...CAPTIONS.map((c) => smooth(c.a, c.a + 0.9, t) * (1 - smooth(c.b - 0.8, c.b, t))));
	if (cap > 0) { const s = g.createRadialGradient(330, 130, 60, 330, 130, 760); s.addColorStop(0, 'rgba(4,7,14,0.62)'); s.addColorStop(0.5, 'rgba(4,7,14,0.36)'); s.addColorStop(1, 'rgba(4,7,14,0)'); g.globalAlpha = cap * (t < 19 || t > 119 + LATE ? 0.45 : 1); g.fillStyle = s; g.fillRect(0, 0, 1100, 900); g.globalAlpha = 1; }
	for (const c of CAPTIONS) {
		const a = smooth(c.a, c.a + 0.9, t) * (1 - smooth(c.b - 0.8, c.b, t));
		if (a <= 0) continue;
		text(c.title, M, 118, 54, INK, 600, 'left', a);
		c.body.forEach((s, i) => text(s, M, 172 + i * 40, 30, DIM, 500, 'left', a * smooth(c.a + 0.5 + i * 0.35, c.a + 1.5 + i * 0.35, t)));
	}

	if (hud > 0) {
		// Scale bar, bottom left
		const L = niceBar(mPerPx * u, 360), px = L / (mPerPx * u), y = h - 92;
		g.globalAlpha = hud; g.strokeStyle = INK; g.lineWidth = 3; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 8;
		g.beginPath(); g.moveTo(M, y - 9); g.lineTo(M, y + 9); g.moveTo(M, y); g.lineTo(M + px, y); g.moveTo(M + px, y - 9); g.lineTo(M + px, y + 9); g.stroke(); g.shadowBlur = 0;
		text(metres(L), M, y - 24, 36, INK, 600, 'left', hud);

		// Zoom ladder, right edge
		const x = w - M, y0 = h - 300, y1 = 230, span = Math.log10(AU * 4), view = Math.log10(Math.max(1, mPerPx * 1080 * u));
		const ly = (v: number) => y0 + (y1 - y0) * clamp(v / span);
		g.globalAlpha = hud * 0.55; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke();
		for (const [m, name] of RUNGS) {
			const v = Math.log10(m), near = 1 - clamp(Math.abs(v - view) / 1.6), yy = ly(v);
			g.globalAlpha = hud * (0.45 + 0.55 * near); g.beginPath(); g.moveTo(x - 8, yy); g.lineTo(x, yy); g.stroke();
			text(name, x - 22, yy + 7, 20, INK, 500, 'right', hud * (0.5 + 0.5 * near));
		}
		g.globalAlpha = hud; g.fillStyle = AMBER; const yy = ly(view);
		g.beginPath(); g.moveTo(x + 4, yy); g.lineTo(x + 18, yy - 9); g.lineTo(x + 18, yy + 9); g.fill();

		// Year and counters, bottom right
		text(String(Math.floor(yearAt(t))), w - M, h - 92, 78, INK, 600, 'right', hud);
		text(phaseAt(t), w - M, h - 182, 21, AMBER, 600, 'right', hud);
		const cells: [string, string, number][] = [];
		const n = units(t);
		const L8 = t - LATE;
		if (n > 0 && L8 < 125.5) cells.push([n.toLocaleString('en-US'), n === 1 ? 'collector' : 'collectors', smooth(T.free + 1, T.free + 2.5, t) * (1 - smooth(123.5, 125, L8))]);
		if (t > at(160) && t < at(193)) cells.push([String(Math.floor(foundries(t))), 'factories', smooth(at(160.5), at(162), t) * (1 - smooth(at(191), at(193), t))]);
		if (deliveredW(t) > 1e8 && L8 < 125.5) cells.push([watts(deliveredW(t)), 'reaching Earth', smooth(T.beam[0] + 1, T.beam[0] + 2.5, t) * (1 - smooth(123.5, 125, L8))]);
		cells.forEach(([v, l, a], i) => {
			const cx = M + 470 + i * 270;
			text(v, cx, h - 102, 40, INK, 600, 'left', a * hud);
			text(l, cx, h - 70, 22, DIM, 500, 'left', a * hud);
		});
		// The material's journey: the current step is lit
		if (sa > 0) {
			let sx = w - M, cur = -1; STEPS.forEach(([a], i) => { if (t >= a) cur = i; });
			for (let i = STEPS.length - 1; i >= 0; i--) { const on = i === cur, name = STEPS[i][1]; text(name, sx, 116, 24, on ? AMBER : INK, on ? 700 : 500, 'right', sa * (on ? 1 : i < cur ? 0.8 : 0.5)); g.font = `${on ? 700 : 500} 24px ${FONT}`; sx -= g.measureText(name).width + 14; if (i) { text('›', sx, 116, 24, INK, 500, 'right', sa * 0.4); sx -= 22; } }
		}
		text('Hardware at true size, some of it cut open; distant objects drawn as enlarged points; swarm glow and beams made visible. Dates are the plan’s nominal case, not a schedule.', M, h - 34, 18, 'rgba(214,224,238,0.6)', 500, 'left', hud);
	}

	// Titles
	const end = smooth(132, 134, t - LATE);
	if (end > 0) {
		text('Project Dyson', w / 2, 250, 84, INK, 600, 'center', end);
		text('An open plan for a swarm around the Sun', w / 2, 310, 34, DIM, 500, 'center', smooth(132.8, 134.8, t - LATE));
		text(SITE, w / 2, 400, 46, AMBER, 600, 'center', smooth(133, 134.4, t - LATE));
		text('Earth: Solar System Scope (CC BY 4.0) · Moon: NASA SVS · Milky Way: ESO/S. Brunier (CC BY 4.0) · Sun: photosphere', w / 2, h - 40, 18, 'rgba(214,224,238,0.7)', 500, 'center', smooth(133, 135, t - LATE));
	}
	const black = 1 - smooth(0, 1.4, t) + smooth(DURATION - 1.6, DURATION - 0.1, t);
	if (black > 0) { g.globalAlpha = clamp(black); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); }
	g.restore();
}

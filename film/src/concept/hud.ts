/** Overlay for the concept films: captions, labels, steps, scale bar, ladder, counters and an end card. */
import { clamp, smooth, type V3 } from '../camera';
import { metres, niceBar } from '../hud';
import { SITE } from '../site';

const FONT = '"Avenir Next", "Helvetica Neue", Arial, sans-serif', INK = '#eef2f7', DIM = 'rgba(214,224,238,0.78)', AMBER = '#ffc27a';
export interface HudSpec {
	duration: number;
	captions: { a: number; b: number; title: string; body: string[] }[];
	labels: { a: number; b: number; at: (t: number) => V3; text: string }[];
	steps: [number, string][];
	/** steps are shown between these times */
	stepsOn: [number, number];
	rungs: [number, string][];
	/** counters along the bottom: value, caption, from, to */
	cells: { value: (t: number) => string; name: string; a: number; b: number }[];
	/** large text bottom right, with a small line above it */
	big: (t: number) => [string, string] | null;
	honesty: string;
	end: { at: number; title: string; sub: string; open: string[]; credits: string };
}
export function makeHud(S: HudSpec) {
	return (g: CanvasRenderingContext2D, W: number, H: number, t: number, mPerPx: number, project: (p: V3) => [number, number] | null) => {
		const u = H / 1080, w = W / u, h = 1080, M = 64, E = S.end.at;
		g.save(); g.scale(u, u); g.textBaseline = 'alphabetic';
		const win = (a: number, b: number, i = 0.9, o = 0.8) => smooth(a, a + i, t) * (1 - smooth(b - o, b, t)), hud = smooth(1.2, 3, t) * (1 - smooth(E - 2, E, t));
		const text = (s: string, x: number, y: number, size: number, color: string, weight = 500, align: CanvasTextAlign = 'left', a = 1) => { if (a <= 0.003) return; g.font = `${weight} ${size}px ${FONT}`; g.textAlign = align; g.fillStyle = color; g.globalAlpha = a; g.shadowColor = 'rgba(0,0,0,0.8)'; g.shadowBlur = 10; g.fillText(s, x, y); g.shadowBlur = 0; g.globalAlpha = 1; };
		const scrim = (a: number, x: number, y: number, ww: number, hh: number, ...v: [number, number, number, number]) => { if (a <= 0) return; const s = g.createLinearGradient(...v); s.addColorStop(0, 'rgba(4,7,14,0.7)'); s.addColorStop(1, 'rgba(4,7,14,0)'); g.globalAlpha = a; g.fillStyle = s; g.fillRect(x, y, ww, hh); g.globalAlpha = 1; };
		for (const l of S.labels) {
			const a = win(l.a, l.b, 0.8); if (a <= 0) continue;
			const p = project(l.at(t)); if (!p) continue; const x = p[0] / u, y = p[1] / u; if (x < 40 || x > w - 380 || y < 150 || y > h - 190) continue;
			g.globalAlpha = a; g.strokeStyle = 'rgba(238,242,247,0.75)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 9, y - 9); g.lineTo(x + 34, y - 34); g.lineTo(x + 46, y - 34); g.stroke(); text(l.text, x + 54, y - 27, 24, INK, 500, 'left', a);
		}
		scrim(hud * 0.9, 0, 0, w, 230, 0, 0, 0, 230); scrim(hud, 0, h - 260, w, 260, 0, h, 0, h - 260); scrim(hud * 0.75, w - 330, 0, 330, h, w, 0, w - 330, 0);
		const cap = Math.max(0, ...S.captions.map((c) => win(c.a, c.b)));
		if (cap > 0) { const s = g.createRadialGradient(330, 130, 60, 330, 130, 760); s.addColorStop(0, 'rgba(4,7,14,0.6)'); s.addColorStop(1, 'rgba(4,7,14,0)'); g.globalAlpha = cap; g.fillStyle = s; g.fillRect(0, 0, 1100, 900); g.globalAlpha = 1; }
		for (const c of S.captions) { const a = win(c.a, c.b); if (a <= 0) continue; text(c.title, M, 118, 54, INK, 600, 'left', a); c.body.forEach((s, i) => text(s, M, 172 + i * 40, 30, DIM, 500, 'left', a * smooth(c.a + 0.5 + i * 0.35, c.a + 1.5 + i * 0.35, t))); }
		if (hud > 0) {
			const L = niceBar(mPerPx * u, 360), px = L / (mPerPx * u), y = h - 92;
			g.globalAlpha = hud; g.strokeStyle = INK; g.lineWidth = 3; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 8; g.beginPath(); g.moveTo(M, y - 9); g.lineTo(M, y + 9); g.moveTo(M, y); g.lineTo(M + px, y); g.moveTo(M + px, y - 9); g.lineTo(M + px, y + 9); g.stroke(); g.shadowBlur = 0;
			text(metres(L), M, y - 24, 36, INK, 600, 'left', hud);
			const x = w - M, y0 = h - 300, y1 = 230, lo = Math.log10(S.rungs[0][0]), hi = Math.log10(S.rungs[S.rungs.length - 1][0]) + 0.5, view = Math.log10(mPerPx * 1080 * u), ly = (v: number) => y0 + (y1 - y0) * clamp((v - lo) / (hi - lo));
			g.globalAlpha = hud * 0.55; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke();
			for (const [m, name] of S.rungs) { const v = Math.log10(m), near = 1 - clamp(Math.abs(v - view) / 1.6), yy = ly(v); g.globalAlpha = hud * (0.45 + 0.55 * near); g.beginPath(); g.moveTo(x - 8, yy); g.lineTo(x, yy); g.stroke(); text(name, x - 22, yy + 7, 20, INK, 500, 'right', hud * (0.5 + 0.5 * near)); }
			g.globalAlpha = hud; g.fillStyle = AMBER; const yy = ly(view); g.beginPath(); g.moveTo(x + 4, yy); g.lineTo(x + 18, yy - 9); g.lineTo(x + 18, yy + 9); g.fill();
			const b = S.big(t); if (b) { text(b[1], w - M, h - 92, 60, INK, 600, 'right', hud); text(b[0], w - M, h - 166, 21, AMBER, 600, 'right', hud); }
			let i = 0; for (const c of S.cells) { const a = win(c.a, c.b); if (a <= 0) continue; const cx = M + 470 + i++ * 330; text(c.value(t), cx, h - 102, 40, INK, 600, 'left', a * hud); text(c.name, cx, h - 70, 22, DIM, 500, 'left', a * hud); }
			const sa = hud * win(...S.stepsOn, 1.5, 1.5);
			if (sa > 0) { let sx = w - M, cur = -1; S.steps.forEach(([a], k) => { if (t >= a) cur = k; }); for (let k = S.steps.length - 1; k >= 0; k--) { const on = k === cur, name = S.steps[k][1]; text(name, sx, 116, 24, on ? AMBER : INK, on ? 700 : 500, 'right', sa * (on ? 1 : k < cur ? 0.8 : 0.5)); g.font = `${on ? 700 : 500} 24px ${FONT}`; sx -= g.measureText(name).width + 14; if (k) { text('›', sx, 116, 24, INK, 500, 'right', sa * 0.4); sx -= 22; } } }
			text(S.honesty, M, h - 34, 18, 'rgba(214,224,238,0.66)', 500, 'left', hud);
		}
		const e = smooth(E, E + 1.6, t);
		if (e > 0) {
			g.globalAlpha = e * 0.66; g.fillStyle = '#04070e'; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
			text(S.end.title, w / 2, 260, 84, INK, 600, 'center', e); text(S.end.sub, w / 2, 322, 34, DIM, 500, 'center', e);
			text(SITE, w / 2, 420, 46, AMBER, 600, 'center', smooth(E + 0.8, E + 2, t));
			text('Still open', w / 2, 560, 30, AMBER, 600, 'center', smooth(E + 1.6, E + 2.8, t)); S.end.open.forEach((s, i) => text(s, w / 2, 616 + i * 50, 32, INK, 500, 'center', smooth(E + 2.1 + i * 0.7, E + 3.2 + i * 0.7, t)));
			text(S.end.credits, w / 2, h - 40, 18, 'rgba(214,224,238,0.7)', 500, 'center', smooth(E + 2, E + 3.5, t));
		}
		const black = 1 - smooth(0, 1.4, t) + smooth(S.duration - 1.8, S.duration - 0.1, t); if (black > 0) { g.globalAlpha = clamp(black); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); }
		g.restore();
	};
}

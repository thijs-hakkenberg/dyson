/** Preview: open the page (space = play/pause, arrows = step). Render: node render.mjs drives window.film. */
import * as T from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { add, mul, viewAt, type V3 } from './camera';

/** One module per film; ?film= picks it */
const films = {
	swarm: async () => ({ ...(await import('./story')), ...(await import('./world')), ...(await import('./hud')) }),
	matrioshka: () => import('./concept/matrioshka'),
	engine: () => import('./concept/engine'),
	expansion: () => import('./concept/expansion')
};

const q = new URLSearchParams(location.search);
const { DURATION, FPS, KEYS, createWorld, drawHud } = await films[(q.get('film') ?? 'swarm') as keyof typeof films]();
const W = Number(q.get('w') ?? 1920), H = Math.round((W * 9) / 16);
const renderer = new T.WebGLRenderer({ antialias: false, logarithmicDepthBuffer: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(40, W / H, 1e-3, 1e14);
const target = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, target);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new T.Vector2(W / 2, H / 2), 0.42, 0.55, 0.9));
composer.addPass(new OutputPass());

const out = document.createElement('canvas');
out.width = W; out.height = H;
document.body.append(out);
const g = out.getContext('2d')!;
const world = await createWorld(renderer, scene);
await document.fonts.ready;

function draw(t: number) {
	const v = viewAt(KEYS, t);
	camera.position.set(0, 0, 0);
	camera.up.set(...v.up);
	camera.lookAt(...mul(v.dir, -1));
	camera.updateProjectionMatrix();
	camera.projectionMatrix.elements[8] -= v.sx;
	camera.projectionMatrix.elements[9] += v.shift; // slide the subject down the frame
	camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
	camera.updateMatrixWorld(true);
	const { rel } = world.update(t, v, camera, W, H);
	composer.render();
	g.drawImage(renderer.domElement, 0, 0);
	const project = (p: V3): [number, number] | null => {
		const c = rel(p).applyMatrix4(camera.matrixWorldInverse);
		if (c.z > 0) return null;
		c.applyMatrix4(camera.projectionMatrix);
		return [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
	};
	drawHud(g, W, H, t, (2 * v.d * Math.tan((camera.fov * Math.PI) / 360)) / H, project);
	return add(v.focus, mul(v.dir, v.d));
}

const blob = (type: string, ql: number) => new Promise<Blob>((r) => out.toBlob((b) => r(b!.slice(0, b!.size, 'text/plain')), type, ql) /* text/plain: no CORS preflight */);
/** Renders frames [a, b) and posts each to `url` in order. */
async function run(a: number, b: number, url: string) {
	for (let i = a; i < b; i++) {
		draw(i / FPS);
		// an upload can fail in passing; the sink ignores a frame it already has, so repeating is safe
		for (let k = 0; ; k++) try { await fetch(`${url}?i=${i}`, { method: 'POST', body: await blob('image/jpeg', 0.97) }); break; } catch (e) { if (k === 5) throw e; await new Promise((r) => setTimeout(r, 300)); }
	}
	return b - a;
}
async function still(t: number, url: string) { draw(t); await fetch(`${url}?still=${t}`, { method: 'POST', body: await blob('image/jpeg', 0.92) }); return t; }
Object.assign(window, { film: { draw, run, still, DURATION, FPS } });

if (!q.has('render')) {
	let t = Number(q.get('t') ?? 0), play = false, last = 0;
	const loop = (now: number) => { if (play) { t = (t + (now - last) / 1000) % DURATION; draw(t); } last = now; requestAnimationFrame(loop); };
	addEventListener('keydown', (e) => { if (e.key === ' ') play = !play; if (e.key === 'ArrowRight') draw((t += e.shiftKey ? 5 : 0.5)); if (e.key === 'ArrowLeft') draw((t = Math.max(0, t - (e.shiftKey ? 5 : 0.5)))); });
	draw(t);
	requestAnimationFrame(loop);
}
document.title = 'ready';

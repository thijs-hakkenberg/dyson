/**
 * Render the film, frame by frame, with the locally installed Chrome (no extra dependencies).
 *   node film/render.mjs --stills=2,14,60           JPEG stills in film/out/stills
 *   --film=swarm|expansion|matrioshka|engine                which film (default swarm)
 *   node film/render.mjs [--from=0 --to=138] [--w=1920] [--audio=film/out/score.wav]
 */
import { spawn } from 'node:child_process';
import { createServer as http } from 'node:http';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import config from './vite.config.mjs';

const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const dir = fileURLToPath(new URL('.', import.meta.url)), out = join(dir, 'out');
mkdirSync(join(out, 'stills'), { recursive: true });
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const W = Number(arg.w ?? 1920);

let chrome, profile;
/** Any failure ends the run at once and takes our Chrome with it. */
const quit = (code, why) => { if (why) console.error(why); chrome?.kill(); try { rmSync(profile, { recursive: true, force: true, maxRetries: 3 }); } catch {} process.exit(code); };
process.on('uncaughtException', (e) => quit(1, e)).on('unhandledRejection', (e) => quit(1, e)).on('SIGTERM', () => quit(1)).on('SIGINT', () => quit(1));

const vite = await createServer({ ...config, cacheDir: join(out, '.vite', String(arg.port ?? 5199)), server: { ...config.server, port: Number(arg.port ?? 5199) } });
await vite.listen();
let ff = null, next = 0;
const sink = http((req, res) => {
	res.setHeader('Access-Control-Allow-Origin', '*');
	const parts = [];
	req.on('data', (d) => parts.push(d)).on('end', () => {
		const u = new URL(req.url, 'http://x'), b = Buffer.concat(parts);
		if (u.searchParams.has('still')) writeFileSync(join(out, 'stills', `${u.searchParams.get('still').padStart(5, '0')}.jpg`), b);
		else if (ff && b.length) { const i = +u.searchParams.get('i'); if (i < next) return res.end(); /* a repeat */ if (i > next) quit(1, `frame ${next} is missing`); next++; if (i % 150 === 0) console.log(`frame ${i}  ${((Date.now() - t0) / 1000).toFixed(0)} s`); if (!ff.stdin.write(b)) return ff.stdin.once('drain', () => res.end()); }
		res.end();
	});
}).listen(0, '127.0.0.1');
await new Promise((r) => sink.once('listening', r));
const url = `http://127.0.0.1:${sink.address().port}/`;

profile = mkdtempSync(join(tmpdir(), 'film-'));
chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--mute-audio', 'about:blank']);
const ws = await new Promise((r) => chrome.stderr.on('data', (d) => { const m = /ws:\/\/\S+/.exec(d); if (m) r(m[0]); }));
const sock = new WebSocket(ws);
await new Promise((r) => (sock.onopen = r));
let id = 0; const wait = new Map();
sock.onmessage = (e) => {
	const m = JSON.parse(e.data);
	if (m.id) { wait.get(m.id)?.(m); wait.delete(m.id); }
	else if (m.method === 'Runtime.exceptionThrown') quit(1, 'PAGE ' + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text));
	else if (m.method === 'Network.responseReceived' && m.params.response.status >= 400 && !m.params.response.url.includes('favicon')) quit(1, `PAGE ${m.params.response.status} ${m.params.response.url}`);
	else if (m.method === 'Network.loadingFailed') console.error('PAGE upload failed:', m.params.errorText);
	else if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) console.error('PAGE', m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 1500));
};
const send = (method, params = {}, sessionId) => new Promise((r) => { wait.set(++id, r); sock.send(JSON.stringify({ id, method, params, sessionId })); });
const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
await send('Runtime.enable', {}, sessionId);
await send('Network.enable', {}, sessionId);
const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? 'eval failed'); return r.result?.result?.value; };
await send('Page.navigate', { url: `http://localhost:${Number(arg.port ?? 5199)}/?render&w=${W}&film=${arg.film ?? 'swarm'}` }, sessionId);
const t1 = Date.now();
while (!(await ev('!!window.film').catch(() => false))) { if (Date.now() - t1 > 45000) throw new Error('film did not load'); await new Promise((r) => setTimeout(r, 300)); }
console.log(`loaded in ${((Date.now() - t1) / 1000).toFixed(1)} s`);

const t0 = Date.now();
if (arg.stills) for (const t of arg.stills.split(',')) { const s = Date.now(); await ev(`film.still(${+t}, ${JSON.stringify(url)})`); console.log(`still ${t}  ${Date.now() - s} ms`); }
else {
	const fps = await ev('film.FPS'), a = Math.round((arg.from ?? 0) * fps), b = Math.round((arg.to ?? (await ev('film.DURATION'))) * fps);
	next = a;
	const audio = arg.audio ? ['-ss', String(a / fps), '-i', arg.audio, '-c:a', 'aac', '-b:a', '192k', '-shortest'] : [];
	const file = arg.out ?? join(out, 'film.mp4');
	ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-', ...audio, '-map', '0:v', ...(audio.length ? ['-map', '1:a'] : []), '-c:v', 'libx264', '-preset', 'slow', '-crf', String(arg.crf ?? 17), '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-movflags', '+faststart', file], { stdio: ['pipe', 'inherit', 'inherit'] });
	for (let i = a; i < b; i += 60) await ev(`film.run(${i}, ${Math.min(b, i + 60)}, ${JSON.stringify(url)})`);
	if (next !== b) throw new Error(`got ${next - a} of ${b - a} frames`);
	ff.stdin.end();
	await new Promise((r) => ff.on('close', r));
	console.log(`${b - a} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s -> ${file}`);
}
sock.close(); sink.close(); await vite.close();
quit(0);

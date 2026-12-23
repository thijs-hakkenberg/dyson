#!/usr/bin/env node
/**
 * Draw every BOM item's blueprint from its 3D model (src/lib/explore/scene/models/designs.ts), so the
 * drawing, the explorer and the film show one design.
 *   node scripts/build-blueprints.js [--only=bom-0-4,bom-2-1] [--check]
 * Writes static/content/bom-specs/<phase>/<slug>/blueprint.svg. --check fails if any file is out of date.
 */
import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';

const root = fileURLToPath(new URL('..', import.meta.url));
if (!isMainThread) {
	const { run } = await import(pathToFileURL(workerData.file).href);
	parentPort.postMessage(await run(workerData.ids, root, workerData.check));
} else {
	const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
	const dir = mkdtempSync(join(root, 'node_modules/.blueprints-'));
	const file = join(dir, 'draw.mjs');
	try {
		await build({ entryPoints: [join(root, 'scripts/blueprints/draw.ts')], bundle: true, platform: 'node', format: 'esm', outfile: file, logLevel: 'error', alias: { $lib: join(root, 'src/lib') }, loader: { '.json': 'json' } });
		const { ids: all } = await import(pathToFileURL(file).href);
		const ids = arg.only ? arg.only.split(',') : all;
		const n = Math.min(ids.length, 6, Math.max(1, availableParallelism() - 2));
		const res = (await Promise.all(Array.from({ length: n }, (_, k) => new Promise((ok, no) => {
			const w = new Worker(fileURLToPath(import.meta.url), { workerData: { file, ids: ids.filter((_, i) => i % n === k), check: 'check' in arg } });
			w.on('message', ok).on('error', no);
		})))).flat();
		for (const r of res.sort((a, b) => (a.id < b.id ? -1 : 1))) console.log(`${r.id.padEnd(9)} ${String(r.kb).padStart(4)} KB  ${r.state}`);
		if ('check' in arg && res.some((r) => r.state !== 'current')) process.exitCode = 1;
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

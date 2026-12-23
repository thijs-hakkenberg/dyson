import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { realpathSync } from 'node:fs';
const root = fileURLToPath(new URL('.', import.meta.url));
const repo = fileURLToPath(new URL('..', import.meta.url));
export default defineConfig({
	root,
	configFile: false,
	cacheDir: root + 'out/.vite',
	publicDir: repo + 'static/explore',
	resolve: { alias: { $explore: repo + 'src/lib/explore' }, dedupe: ['three'] },
	server: { port: 5199, strictPort: true, fs: { allow: [repo, realpathSync(repo + 'node_modules')] } }
});

/** Everything in the film, placed in heliocentric metres and drawn relative to the camera. */
import * as T from 'three';
import { createProceduralSun } from 'photosphere';
import { add, clamp, dot, len, mix, mul, norm, smooth, sub, type V3, type View } from './camera';
import * as S from './story';
import { fbm, noise, patch, person, rng, rocket, tower } from './build';
import { asteroidScene } from './asteroid';
import { foundryScene } from './foundry';
import { Kit, M, skin } from '$explore/scene/models/kit';
import { moonScene } from './moon';
import { relayReceiver, relayTransmitter } from '$explore/scene/models/designs';
import { nodeScene } from './node';
import type { Glow, Stage } from './stage';
import { airMaterial, earthMaterial, moonMaterial, soil } from './planets';
import { NOISE, orbitJS, pointMaterial, skyMaterial, swarmMaterial } from './shaders';

const v3 = (a: V3) => new T.Vector3(...a);
/** Rotation taking local x, y to the given world directions. */
const frame = (x: V3, up: V3) => {
	const y = v3(up).normalize(), xx = v3(x).addScaledVector(y, -v3(x).dot(y)).normalize();
	return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(xx, y, xx.clone().cross(y)));
};
const load = (l: T.TextureLoader, f: string, srgb = true) => l.loadAsync('/textures/' + f).then((t) => { if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; });

const map = (l: T.TextureLoader, url: string, srgb = true) => l.loadAsync(url).then((t) => { if (srgb) t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 16; return t; });
/** 8K maps, for the film only: see film/textures/CREDITS.md */
const TEX = {
	day: new URL('../textures/earth_day.webp', import.meta.url).href, night: new URL('../textures/earth_night.webp', import.meta.url).href, clouds: new URL('../textures/earth_clouds.webp', import.meta.url).href,
	normal: new URL('../textures/earth_normal.webp', import.meta.url).href, sea: new URL('../textures/earth_sea.webp', import.meta.url).href,
	moon: new URL('../textures/moon_color.webp', import.meta.url).href, moonNormal: new URL('../textures/moon_normal.webp', import.meta.url).href
};

/** Dithered fade of a ground patch into the globe between radii a and b (metres). */
const feather = (m: T.Mesh, a: number, b: number) => {
	(m.material as T.MeshStandardMaterial).onBeforeCompile = (s) => {
		s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFe;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFe=position;');
		s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFe;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\nfloat fe=smoothstep(${b.toFixed(1)},${a.toFixed(1)},length(vFe.xz));if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>fe)discard;`);
	};
};

class Particles {
	pts: T.Points; pos: Float32Array; tint: Float32Array; size: Float32Array; n = 0;
	constructor(max: number, additive: boolean) {
		const g = new T.BufferGeometry();
		this.pos = new Float32Array(max * 3); this.tint = new Float32Array(max * 4); this.size = new Float32Array(max);
		g.setAttribute('position', new T.BufferAttribute(this.pos, 3)); g.setAttribute('tint', new T.BufferAttribute(this.tint, 4)); g.setAttribute('size', new T.BufferAttribute(this.size, 1));
		this.pts = new T.Points(g, pointMaterial(additive)); this.pts.frustumCulled = false;
	}
	begin() { this.n = 0; }
	put(x: number, y: number, z: number, s: number, r: number, g: number, b: number, a: number) {
		const i = this.n++; if ((i + 1) * 3 > this.pos.length) return;
		this.pos.set([x, y, z], i * 3); this.tint.set([r, g, b, a], i * 4); this.size[i] = s;
	}
	end() { const g = this.pts.geometry; g.setDrawRange(0, this.n); for (const k of ['position', 'tint', 'size']) g.attributes[k].needsUpdate = true; }
}

export async function createWorld(renderer: T.WebGLRenderer, scene: T.Scene) {
	const L = new T.TextureLoader();
	const [day, night, clouds, earthN, seaT, moonT, moonN, milky] = await Promise.all([map(L, TEX.day), map(L, TEX.night), map(L, TEX.clouds, false), map(L, TEX.normal, false), map(L, TEX.sea, false), map(L, TEX.moon), map(L, TEX.moonNormal, false), load(L, 'milkyway_eso0932a.webp')]);
	type Item = { o: T.Object3D; at: V3 | ((t: number) => V3); k: number; from: number; to: number };
	const items: Item[] = [];
	/** Register an object: world position, metres per local unit, visible film window. */
	const place = <O extends T.Object3D>(o: O, at: Item['at'], from = -1, to = 999, k = 1): O => { items.push({ o, at, k, from, to }); scene.add(o); return o; };

	// ── Light and environment ──
	const env = new T.Scene();
	env.background = new T.Color('#070b14');
	const blob = (c: string, k: number, r: number, p: V3) => { const m = new T.Mesh(new T.SphereGeometry(r, 24, 16), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) })); m.position.set(...p); env.add(m); };
	blob('#fff1dc', 2.6, 2.6, [-9, 3, 2]); blob('#5f86c8', 0.8, 5, [10, -3, -4]); blob('#8ea2c4', 0.5, 4, [0, 11, 6]);
	scene.environment = new T.PMREMGenerator(renderer).fromScene(env, 0.05).texture;
	const sunL = new T.DirectionalLight('#fff3e2', 3.6);
	sunL.castShadow = true; sunL.shadow.mapSize.set(4096, 4096); sunL.shadow.bias = -0.0006; sunL.shadow.normalBias = 0.002;
	Object.assign(sunL.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.1, far: 12 });
	const glowL = new T.DirectionalLight('#ff9a5c', 0), hemi = new T.HemisphereLight('#7f97c8', '#2a2622', 0.1), flame = new T.PointLight('#ffb066', 0, 0, 2);
	scene.add(sunL, sunL.target, glowL, glowL.target, hemi, flame);

	// ── Backdrop ──
	const mw = new T.Mesh(new T.SphereGeometry(1, 64, 32), new T.ShaderMaterial({
		uniforms: { map: { value: milky }, k: { value: 1 } }, side: T.BackSide, depthTest: false, depthWrite: false,
		vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*viewMatrix*vec4(mat3(modelMatrix)*position,1.);}',
		fragmentShader: 'uniform sampler2D map;uniform float k;varying vec2 vUv;void main(){vec3 c=texture2D(map,vUv).rgb;c=min(max(c-.018,0.)*smoothstep(.2,.42,min(vUv.y,1.-vUv.y)),vec3(.6));gl_FragColor=vec4(pow(c,vec3(1.25))*k,1.);}'
	}));
	mw.rotation.set(1.05, 0.5, 0.35); mw.renderOrder = -20; mw.frustumCulled = false; scene.add(mw);
	const stars = new T.Points(new T.BufferGeometry(), new T.ShaderMaterial({
		uniforms: { k: { value: 1 }, px: { value: 1 } }, transparent: false, depthTest: false, depthWrite: false, blending: T.AdditiveBlending,
		vertexShader: 'attribute float mag;varying float vM;uniform float px;void main(){vM=mag;gl_PointSize=(1.3+mag*2.2)*px;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
		fragmentShader: 'varying float vM;uniform float k;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.86,.92,1.)*k*(.25+vM*1.4),smoothstep(1.,.1,r));}'
	}));
	{ const r = rng(5), p: number[] = [], m: number[] = []; for (let i = 0; i < 5200; i++) { const v = new T.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); p.push(v.x, v.y, v.z); m.push(Math.pow(r(), 9)); } stars.geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3)); stars.geometry.setAttribute('mag', new T.Float32BufferAttribute(m, 1)); }
	stars.renderOrder = -19; stars.frustumCulled = false; scene.add(stars);
	const sky = new T.Mesh(new T.SphereGeometry(1, 96, 64), skyMaterial()); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);

	// ── Sun ──
	const sun = createProceduralSun({ radius: 1, style: 'white' }); scene.add(sun.object);
	const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d')!; const r = g.createRadialGradient(256, 256, 0, 256, 256, 256); for (const [s, a] of [[0, 1], [0.03, 0.85], [0.08, 0.36], [0.2, 0.12], [0.45, 0.035], [1, 0]]) r.addColorStop(s, `rgba(255,${Math.round(238 - s * 60)},${Math.round(214 - s * 110)},${a})`); g.fillStyle = r; g.fillRect(0, 0, 512, 512); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
	const glare = new T.Sprite(new T.SpriteMaterial({ map: glowTex, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); scene.add(glare);
	const orbitLine = (r: number, o: number) => { const p: number[] = []; for (let i = 0; i <= 512; i++) p.push(Math.cos((i / 256) * Math.PI) * r, 0, Math.sin((i / 256) * Math.PI) * r); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const m = new T.LineBasicMaterial({ color: '#7fa8e8', transparent: true, opacity: o, depthWrite: false }); const l = new T.Line(g, m); l.frustumCulled = false; return place(l, [0, 0, 0], 88 + S.LATE, 116 + S.LATE, S.AU); };
	const rings = [orbitLine(0.387, 0.25), orbitLine(1, 0.6)];

	// ── Earth ──
	const earth = place(new T.Mesh(new T.SphereGeometry(1, 384, 256), earthMaterial({ day, night, clouds, normal: earthN, sea: seaT })), S.EARTH, -1, 999, S.R_EARTH - 2500);
	{ // turn the globe so the texture's 34.7° N, 120.6° W is under the site
		const ph = ((-120.6 + 180) / 360) * Math.PI * 2, base = Math.atan2(Math.sin(ph), -Math.cos(ph)); earth.rotation.y = base - Math.atan2(S.N[2], S.N[0]); }
	const halo = place(new T.Mesh(new T.SphereGeometry(1, 384, 256), airMaterial()), S.EARTH, -1, 999, S.R_EARTH * 1.0132);
	const em = earth.material as T.ShaderMaterial, hm = halo.material as T.ShaderMaterial;

	// ── The hillside and the coast ──
	const siteQ = frame(S.WEST, S.N);
	const coast = (z: number) => 8200 + 1500 * (noise(z / 2600 + 3, 1, 1) - 0.5) + 500 * (noise(z / 500, 4, 1) - 0.5);
	const land = (x: number, z: number, r: number) => {
		const hill = -S.PLAIN * Math.exp(-((r / 210) ** 2));
		const far = smooth(2500, 16000, x < 0 ? r : 0) * 900 * fbm(x / 5200, 2, z / 5200, 5) + smooth(3500, 12000, Math.abs(z)) * 420 * fbm(x / 3800 + 7, 2, z / 3800, 5);
		const rough = 0.7 * (fbm(x / 9, 1, z / 9, 4) - 0.47) * smooth(1.2, 14, r) + 5 * (fbm(x / 240, 3, z / 240, 4) - 0.47) * smooth(120, 900, r);
		const c = coast(z);
		return S.PLAIN + hill + far * smooth(0, 2500, c - x) + rough - 40 * smooth(-200, 300, x - c);
	};
	const ground = place(patch(70000, S.R_EARTH, land, (x, z) => { const k = 0.05 + 0.07 * fbm(x / 60, 5, z / 60, 4); return [k * 0.86, k * 0.95, k * 0.72]; }), S.SITE, -1, 999); ground.quaternion.copy(siteQ); feather(ground, 40000, 69000);
	const skyF = (skyMaterial().fragmentShader.match(/float az[\s\S]*?exp\(-a\*10\.\);/) ?? [''])[0];
	const seaM = new T.ShaderMaterial({
		uniforms: { up: { value: v3(S.N) }, sun: { value: v3(S.toSun) }, time: { value: 0 }, show: { value: 1 }, eyeL: { value: new T.Vector3() } },
		vertexShader: `#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec3 vW,vL;void main(){vL=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;\n#include <logdepthbuf_vertex>\n}`,
		fragmentShader: `#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform vec3 up,sun;uniform float time,show;varying vec3 vW,vL;${NOISE}
void main(){
#include <logdepthbuf_fragment>
vec3 v=normalize(vW);vec2 q=vL.xz;float f=1./(1.+length(vL)/30000.);
vec3 rn=vec3(fbm(vec3(q/70.,time*.25))-.48,0.,fbm(vec3(q/70.+31.,time*.25))-.48)*.35*f;
vec3 n=normalize(up+rn);vec3 d=reflect(v,n);float e=max(dot(d,up),.0);vec3 h=normalize(d-up*e),s=normalize(sun-up*dot(sun,up));
${skyF.replace('float a=max(e,0.);', 'float a=max(e,0.);')}
float fr=.06+.94*pow(1.-max(dot(-v,n),0.),4.);if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>smoothstep(69000.,40000.,length(vL.xz))*show)discard;gl_FragColor=vec4(c*fr*.9+vec3(.004,.008,.018),1.);}`
	});
	const sea = place(patch(70000, S.R_EARTH, () => S.PLAIN - 22, () => [0, 0, 0], 4000, 60, 240), S.SITE); sea.material = seaM as never; sea.quaternion.copy(siteQ); sea.receiveShadow = sea.castShadow = false;
	const wrap = (o: T.Object3D) => { const g = new T.Group(); g.add(o); return g; };
	const local = (o: T.Object3D, x: number, y: number, z: number, from = -1, to = 999) => { o.quaternion.copy(siteQ); return place(o, S.site(x, y, z), from, to); };
	{ // grass
		const n = 16000, r = rng(3), g = new T.ConeGeometry(0.006, 1, 3, 3); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 0.5; p.setXYZ(i, p.getX(i) + y * y * 0.32, y, p.getZ(i)); }
		const im = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: '#2b3122', roughness: 1 }), n), m = new T.Matrix4(), e = new T.Euler();
		for (let i = 0; i < n; i++) { const a = r() * 7, d = 0.35 + 26 * Math.pow(r(), 0.75), x = Math.cos(a) * d, z = Math.sin(a) * d, s = (0.14 + 0.36 * r()) * (0.5 + noise(x * 0.8, 1, z * 0.8)) * smooth(0.2, 1.3, d); e.set(0, 0.9 + r() * 1.8, (r() - 0.5) * 0.5); m.compose(new T.Vector3(x, land(x, z, d) - 0.02, z), new T.Quaternion().setFromEuler(e), new T.Vector3(1.4, s, 1.4)); im.setMatrixAt(i, m); }
		im.frustumCulled = false; local(im, 0, 0, 0);
	}
	local(wrap(person(1.32, '#8a3b30', '#2a1c14')), 0, 0.01, 0, -1, 40);
	local(wrap(person(1.7, '#4b5568', '#6b6660')), 0, 0.01, 0.27, 100 + S.LATE);
	local(wrap(person(1.2, '#9a6428', '#1c1512')), 0.03, 0.01, -0.27, 100 + S.LATE);

	// ── 2030: the pad ──
	const ship = rocket(); place(ship, S.rocketPos, -1, 30); const zAxis = new T.Vector3(0, 0, 1), tiltQ = new T.Quaternion();
	const base = local(tower(), S.PAD_W - 17, S.PLAIN, S.PAD_S, -1, 40); void base;
	const smoke = new Particles(900, false), fire = new Particles(400, true);
	smoke.pts.quaternion.copy(siteQ); fire.pts.quaternion.copy(siteQ);
	place(smoke.pts, S.SITE, 8, 30); place(fire.pts, S.SITE, -1, 30);
	smoke.pts.renderOrder = 4; fire.pts.renderOrder = 5;

	// ── 2142: town and receiver field, on the same plain ──
	const TOWN = 2600;
	const town = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new T.ShaderMaterial({
		uniforms: { on: { value: 0 }, fogK: { value: 0 }, unit: { value: 1 } },
		vertexShader: `#include <common>\n#include <logdepthbuf_pars_vertex>\nattribute vec3 dim;attribute float seed;varying vec3 vP,vN,vD;varying float vS,vZ;
void main(){vP=position*dim;vN=normal;vD=dim;vS=seed;vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.);vZ=-m.z;gl_Position=projectionMatrix*m;\n#include <logdepthbuf_vertex>\n}`,
		fragmentShader: `#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform float on,fogK,unit;varying vec3 vP,vN,vD;varying float vS,vZ;${NOISE}
void main(){
#include <logdepthbuf_fragment>
vec3 c=vec3(.028,.032,.05)+vec3(.10,.045,.02)*max(vN.x,0.);
if(abs(vN.y)<.5){vec2 q=vec2(abs(vN.x)>.5?vP.z:vP.x,vP.y)/vec2(3.4,3.2);vec2 f=fract(q);float w=step(.22,f.x)*step(f.x,.78)*step(.3,f.y)*step(f.y,.82);
float h=h31(vec3(floor(q),vS*91.));float lit=step(1.-on*.62,h);vec3 tone=mix(vec3(1.,.62,.28),vec3(1.,.86,.66),fract(h*7.));
float d=vZ*unit;float near=1.-smoothstep(1500.,6000.,d);c+=tone*lit*mix(.17,w,near)*(1.1+1.5*fract(h*13.));}
c=mix(c,vec3(.30,.16,.13),clamp(1.-exp(-vZ*fogK),0.,.55));gl_FragColor=vec4(c,1.);}`
	}), TOWN);
	{ const r = rng(21), m = new T.Matrix4(), dim = new Float32Array(TOWN * 3), seed = new Float32Array(TOWN); let i = 0;
		while (i < TOWN) { const x = 1100 + r() * 2900, z = (r() - 0.5) * 5200, d = Math.hypot((x - 2700) / 1500, z / 2300); if (r() > 1.05 - d) continue;
			const gx = Math.round(x / 46) * 46 + (r() - 0.5) * 10, gz = Math.round(z / 46) * 46 + (r() - 0.5) * 10, tall = Math.exp(-d * d * 7), h = 5 + r() * 9 + tall * r() * r() * 95, w = 11 + r() * 15, l = 11 + r() * 15;
			m.makeRotationY(0.12); m.scale(new T.Vector3(w, h, l)); m.setPosition(gx, land(gx, gz, Math.hypot(gx, gz)) - 2, gz); town.setMatrixAt(i, m); dim.set([w, h, l], i * 3); seed[i] = r(); i++; }
		town.geometry.setAttribute('dim', new T.InstancedBufferAttribute(dim, 3)); town.geometry.setAttribute('seed', new T.InstancedBufferAttribute(seed, 1)); town.frustumCulled = false; local(town, 0, 0, 0, 100 + S.LATE); }
	const lamps = new Particles(1600, true); lamps.pts.quaternion.copy(siteQ); place(lamps.pts, S.SITE, 100 + S.LATE);
	const lampAt = (() => { const r = rng(8), a: number[][] = []; while (a.length < 1500) { const x = 900 + r() * 3300, z = (r() - 0.5) * 5600, along = r() > 0.5, gx = along ? x : Math.round(x / 276) * 276 + 23, gz = along ? Math.round(z / 276) * 276 + 23 : z; if (Math.hypot((gx - 2700) / 1700, gz / 2600) < 1) a.push([gx, land(gx, gz, Math.hypot(gx, gz)) + 9, gz]); } return a; })();
	{ const n = 5200, im = new T.InstancedMesh(new T.BoxGeometry(17, 0.5, 9), new T.MeshStandardMaterial({ color: '#8ea0bd', metalness: 0.7, roughness: 0.35, emissive: '#0d1626' }), n), m = new T.Matrix4(); let i = 0;
		for (let x = -1400; x <= 1400 && i < n; x += 33) for (let z = -1400; z <= 1400 && i < n; z += 33) if (Math.hypot(x, z) < 1130) { m.makeRotationZ(0.62); m.setPosition(x, 8 + (land(5200 + x, 500 + z, 5300) - S.PLAIN), z); im.setMatrixAt(i++, m); }
		im.count = i; im.frustumCulled = false; im.quaternion.copy(siteQ); place(im, S.RECT, 100 + S.LATE); }

	// ── Moon ──
	const moon = place(new T.Mesh(new T.SphereGeometry(1, 256, 160), moonMaterial(moonT, moonN)), S.MOON, -1, 999, S.R_MOON - 1200); moon.rotation.set(0.4, 2.2, 0); const mm = moon.material as T.ShaderMaterial;
	const craters = (() => { const r = rng(77); return Array.from({ length: 420 }, () => { const d = 500 + 30000 * Math.pow(r(), 1.3), a = r() * 7, R = 30 + 1400 * Math.pow(r(), 5) * (d > 4000 ? 2 : 0.35); return [Math.cos(a) * d, Math.sin(a) * d, R]; }); })();
	const pits = craters.filter(([x, z, R]) => Math.hypot(Math.max(0, Math.abs(x) - S.DL / 2 - 160), z) > R * 1.85 + 130);
	const regolith = (x: number, z: number, r: number) => { const off = Math.hypot(Math.max(0, Math.abs(x) - S.DL / 2 - 180), z); let h = 260 * (fbm(x / 5200 + 2, 6, z / 5200, 5) - 0.47) * smooth(500, 7000, off) - 5 * smooth(125, 50, Math.hypot(x + S.DL / 2 + 38, z)) + 5 * (fbm(x / 160, 2, z / 160, 5) - 0.47) * smooth(150, 700, Math.max(Math.abs(z), Math.abs(x) - S.DL / 2 - 180)); for (const [cx, cz, R] of pits) { const d = Math.hypot(x - cx, z - cz) / R; if (d < 1.8) h += R * (d < 1 ? 0.2 * (d * d - 1) + 0.045 : 0.045 * Math.pow((1.8 - d) / 0.8, 2)); } return h; };
	const mq = S.MOONQ;
	const mare = place(patch(60000, S.R_MOON, regolith, (x, z) => { const k = 0.25 + 0.15 * fbm(x / 420, 3, z / 420, 5); return [k * 1.01, k, k * 0.965]; }, 8, 300, 420), S.MSITE, 78, 122); mare.quaternion.copy(mq); const near = { value: 1 }; // seen from high up the globe takes over
	mare.material = skin(new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), 'none', 14, (s) => { soil(60)(s); s.uniforms.uNear = near; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNear;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat fe=smoothstep(58000.,22000.,length(vO.xz))*uNear;if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>fe)discard;'); });
	const DL = S.DL, slugs = new Particles(700, true); slugs.pts.quaternion.copy(mq); place(slugs.pts, S.MSITE, 100, 122);

	// ── The working chapters ──
	const glows: { o: T.Color; at: V3; p: number }[] = [];
	const stage: Stage = {
		group: (at, q, from, to) => { const g = new T.Group(); if (q) g.quaternion.copy(q); return place(g, at, from, to); },
		light: (c) => { const e = { o: new T.Color(c), at: [0, 0, 0] as V3, p: 0 }; glows.push(e); return { set: (at, p) => { e.at = at; e.p = p; } } satisfies Glow; }
	};
	const pool = [0, 1, 2].map(() => { const l = new T.PointLight('#fff', 0, 0, 2); scene.add(l); return l; });
	const dig = asteroidScene(stage), moonWork = moonScene(stage), node = nodeScene(stage), works = foundryScene(stage);

	// ── The swarm ──
	// 44 orbits of 2,273. Each orbit is one long train: it leaves the factories, drops to 0.7 AU on a half ellipse, and closes its ring.
	const N = 100000, RINGS = S.RINGS, PER = Math.ceil(N / RINGS), orb = new Float32Array(N * 4), birth = new Float32Array(N), sr = rng(42);
	for (let i = 0; i < N; i++) { const k = Math.floor(i / PER), j = i % PER, inc = ((k + 0.5) / RINGS) * 1.12 * (k % 2 ? 1 : -1), nd = (sr() + sr() - 1) * 0.018; orb.set([S.RING_START[k] + (j / PER) + sr() * 0.0004, inc + nd, k * 2.39996, 0.7 + (sr() + sr() - 1) * 0.009], i * 4); birth[i] = sr(); }
	const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)); sg.setAttribute('orb', new T.BufferAttribute(orb, 4)); sg.setAttribute('birth', new T.BufferAttribute(birth, 1));
	const swarm = new T.Points(sg, swarmMaterial()); swarm.frustumCulled = false; swarm.renderOrder = 2; scene.add(swarm);
	const sm = swarm.material as T.ShaderMaterial;

	// ── Power home ──
	const NB = 150, SEG = 48, beamG = new T.BufferGeometry(), bp = new Float32Array(NB * SEG * 6), bu = new Float32Array(NB * SEG * 4);
	for (let b = 0; b < NB; b++) for (let s = 0; s < SEG; s++) for (let e = 0; e < 2; e++) { const i = (b * SEG + s) * 2 + e; bu[i * 2] = (s + e) / SEG; bu[i * 2 + 1] = b / NB; }
	beamG.setAttribute('position', new T.BufferAttribute(bp, 3)); beamG.setAttribute('uB', new T.BufferAttribute(bu, 2));
	const beams = new T.LineSegments(beamG, new T.ShaderMaterial({ uniforms: { f: { value: 0 }, time: { value: 0 }, k: { value: 1 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
		vertexShader: `#include <common>\n#include <logdepthbuf_pars_vertex>\nattribute vec2 uB;varying vec2 vB;void main(){vB=uB;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);\n#include <logdepthbuf_vertex>\n}`,
		fragmentShader: `#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform float f,time,k;varying vec2 vB;void main(){
#include <logdepthbuf_fragment>
float head=clamp(f*1.6-vB.y*.6,0.,1.);float on=step(vB.x,head)*step(.001,head);float p=pow(.5+.5*sin(6.2832*(vB.x*3.-time*.55+vB.y*7.)),10.);gl_FragColor=vec4(vec3(1.,.78,.42)*(.35+p*1.6)*k,on*(.16+.5*p));}` }));
	beams.frustumCulled = false; beams.renderOrder = 3; scene.add(beams);
	const down = v3(norm(sub(S.RECT, S.RELAY)));
	// the relay: a 6.5 km sheet of laser cells faces the swarm, ten 1 km discs on a turning joint face Earth
	const Y1 = new T.Vector3(0, 1, 0), JOINT = 420, sunDir = v3(S.toSun), rx = relayReceiver(true), tx = relayTransmitter(true);
	rx.quaternion.setFromUnitVectors(Y1, sunDir); tx.quaternion.setFromUnitVectors(Y1, down.clone().negate());
	place(rx, S.RELAY, 100 + S.LATE); place(tx, add(S.RELAY, mul([sunDir.x, sunDir.y, sunDir.z], -JOINT)), 100 + S.LATE);
	const cone = new T.Mesh(new T.CylinderGeometry(2200, 1130, 1, 96, 1, true), new T.ShaderMaterial({ uniforms: { k: { value: 0 }, eye: { value: new T.Vector3() }, time: { value: 0 } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
		vertexShader: `#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec3 vN,vP;varying float vY;void main(){vY=position.y;vN=normalize(mat3(modelMatrix)*vec3(normal.x,0.,normal.z));vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;\n#include <logdepthbuf_vertex>\n}`,
		fragmentShader: `#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform float k;varying vec3 vN,vP;varying float vY;void main(){
#include <logdepthbuf_fragment>
float a=abs(dot(normalize(vN),normalize(vP)));gl_FragColor=vec4(vec3(.42,.72,1.)*k*pow(a,1.4),1.);}` }));
	cone.frustumCulled = false; cone.renderOrder = 3; scene.add(cone);
	const coneLen = len(sub(S.RECT, S.RELAY)), coneMid = mul(add(S.RECT, S.RELAY), 0.5); cone.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), down);

	void M; const TMP = new T.Matrix4();


	
	/** Update the scene for film time t, seen from `view`. Scene units: 1 = focus distance. */
	function update(t: number, view: View, camera: T.PerspectiveCamera, W: number, H: number) {
		const D = view.d, eye = add(view.focus, mul(view.dir, D));
		const rel = (p: V3) => { const q = sub(p, eye); return new T.Vector3(q[0] / D, q[1] / D, q[2] / D); };
		const alt = len(sub(eye, S.EARTH)) - S.R_EARTH, air = Math.exp(-Math.max(0, alt) / 26000), nearGround = Math.exp(-Math.max(0, alt) / 60000);
		const pxPerRad = H / (2 * Math.tan((camera.fov * Math.PI) / 360));
		for (const it of items) { it.o.visible = t >= it.from && t <= it.to; if (!it.o.visible) continue; it.o.position.copy(rel(typeof it.at === 'function' ? it.at(t) : it.at)); it.o.scale.setScalar(it.k / D); }
		// lights
		const f = rel(view.focus), sd = v3(norm(mul(view.focus, -1)));
		if (len(view.focus) < 1e9) sd.set(...view.dir);
		for (const g of glows) g.p = 0;
		sunL.position.copy(f).addScaledVector(sd, 5); sunL.target.position.copy(f); sunL.intensity = 3.6 * (1 - nearGround);
		glowL.position.copy(f).add(v3(add(S.WEST, mul(S.N, 0.16)))); glowL.target.position.copy(f); glowL.intensity = 1.5 * air;
		hemi.position.copy(v3(air > 0.02 ? S.N : [0, 1, 0])); hemi.intensity = 0.07 + 0.85 * air; scene.environmentIntensity = mix(0.55, 0.12, air);
		scene.fog = air > 0.01 ? new T.FogExp2(new T.Color(0.2, 0.115, 0.115), (1 / 26000) * D * air) : new T.FogExp2(0, 0);
		// backdrop
		(mw.material as T.ShaderMaterial).uniforms.k.value = 0.9 * (1 - air) * mix(0.22, 1, smooth(6, 9, Math.log10(D))); (stars.material as T.ShaderMaterial).uniforms.k.value = mix(0.85, 1, 1 - air); (stars.material as T.ShaderMaterial).uniforms.px.value = H / 1080;
		sky.visible = air > 0.003; const su = (sky.material as T.ShaderMaterial).uniforms; su.up.value.set(...S.N); su.sun.value.set(...S.toSun); su.k.value = Math.min(1, air * 1.05);
		// Sun
		const sp = rel([0, 0, 0]), sdist = sp.length(); sun.object.position.copy(sp); sun.object.scale.setScalar(S.R_SUN / D); sun.object.visible = air < 0.3;
		sun.update({ year: S.yearAt(t), elapsed: t, camera, far: 1 });
		glare.position.copy(sp); glare.scale.setScalar(sdist * mix(0.42, 0.62, smooth(S.L(182), S.L(189), t)) * (1 - smooth(0.02, 0.4, air))); glare.visible = air < 0.4;
		rings.forEach((r, i) => ((r.material as T.LineBasicMaterial).opacity = [0.22, 0.5][i] * smooth(S.L(184), S.L(188), t) * (1 - smooth(S.L(204), S.L(207), t)) * smooth(2e9, 5e10, D)));
		// Earth
		const org = mul(sub(eye, S.EARTH), 1 / S.R_EARTH);
		for (const m of [em, hm]) { m.uniforms.sun.value.set(...S.toSun); m.uniforms.org.value.set(...org); }
		em.uniforms.unit.value = D / S.R_EARTH; em.uniforms.rot.value.setFromMatrix4(TMP.makeRotationFromEuler(earth.rotation));
		mm.uniforms.rot.value.setFromMatrix4(TMP.makeRotationFromEuler(moon.rotation)); mm.uniforms.sun.value.copy(sd); mm.uniforms.gain.value = 1.15 * (sunL.intensity / 3.6);
		em.uniforms.near.value = nearGround; em.uniforms.lights.value = (t < 60 ? 0.8 : mix(1.1, 1.7, smooth(S.L(204), S.L(214), t))) * mix(0.16, 1, smooth(5.5, 7.5, Math.log10(D))); hm.uniforms.k.value = 1 - air;
		const showGround = alt < 3.5e5; ground.visible = showGround; sea.visible = alt < 5.5e4; seaM.uniforms.time.value = t; seaM.uniforms.show.value = 1 - smooth(1.2e4, 5.5e4, alt); // higher up the globe takes over
		town.visible &&= showGround; lamps.pts.visible &&= showGround;
		const mAlt = len(sub(eye, S.MOON)) - S.R_MOON; near.value = 1 - smooth(3.5e3, 1.4e4, mAlt); mare.visible &&= near.value > 0;

		// launch
		const px = pxPerRad;
		for (const p of [smoke, fire, lamps, slugs]) (p.pts.material as T.ShaderMaterial).uniforms.px.value = px;
		if (t < 30) {
			ship.quaternion.copy(siteQ).multiply(tiltQ.setFromAxisAngle(zAxis, -S.rocketTilt(t)));
			const r = rng(99), ign = 8.6; smoke.begin(); fire.begin();
			for (let i = 0; i < 760; i++) {
				const tb = ign + i * 0.014, age = t - tb, a = r() * 6.283, k = r(), q = r(); if (age <= 0) continue;
				const h0 = S.rocketAlt(tb), low = h0 < 160, p = sub(S.rocketPos(tb), S.SITE), lx = dot(p, S.WEST), ly = dot(p, S.N), lz = dot(p, S.SOUTH);
				const sp2 = low ? (55 + 200 * k) * (1 - Math.exp(-age * 0.45)) * 1.6 : 9 * age * k + h0 * 0.0012, s = low ? 34 + 60 * (1 - Math.exp(-age * 0.4)) * (0.6 + q) : Math.max(16 + age * 15 + h0 * 0.0025, (S.rocketAlt(tb + 0.014) - h0) * 5);
				const back = low ? 0 : 20 + q * 30, ax = S.rocketAxis(tb), y = low ? S.PLAIN + 8 + q * 46 * (1 - Math.exp(-age * 0.4)) : ly - back * ax[1];
				const hot = Math.exp(-age * 1.5), al = (low ? 0.34 : 0.28) * smooth(0, 0.3, age) * Math.exp(-age / 9);
				smoke.put(lx - back * ax[0] + Math.cos(a) * sp2, y, lz + Math.sin(a) * sp2, s, 0.23 + hot * 1.8, 0.16 + hot * 0.85, 0.17 + hot * 0.3, al);
			}
			const p = sub(S.rocketPos(t), S.SITE), lx = dot(p, S.WEST), ly = dot(p, S.N), lz = dot(p, S.SOUTH), burn = smooth(ign, ign + 0.5, t), ax = S.rocketAxis(t);
			if (burn > 0) for (let i = 0; i < 70; i++) { const f2 = i / 70, fl = 0.8 + 0.4 * noise(i, t * 20, 1), e = 3 + f2 * 150 * fl; fire.put(lx - e * ax[0] + (r() - 0.5) * 3 * (1 + f2 * 2), ly - e * ax[1], lz + (r() - 0.5) * 3 * (1 + f2 * 2), (13 + 26 * f2) * fl, 2.8, 1.55 - f2 * 0.75, 0.7 - f2 * 0.5, 0.42 * burn * (1 - f2)); }
			if (burn > 0) fire.put(lx - 25 * ax[0], ly - 25 * ax[1], lz, 420, 1.2, 0.5, 0.16, 0.3 * burn);
			for (let i = 0; i < 14; i++) fire.put(S.PAD_W - 60 + (i % 7) * 26, S.PLAIN + 14 + (i > 6 ? 118 : 0), S.PAD_S + (i % 2 ? 34 : -34), i > 6 ? 7 : 15, 1.2, 1, 0.72, i > 6 && i % 3 ? 0 : 0.7 * (1 - smooth(16, 20, t)));
			smoke.end(); fire.end(); flame.position.copy(rel(add(S.rocketPos(t), mul(S.N, -40)))); flame.intensity = (burn * 2.4e5) / (D * D);
		} else flame.intensity = 0;

		// the working chapters
		if (t >= S.T.rock[0] && t <= S.T.rock[1] + 1) dig.update(t);
		if (t >= S.T.moon[0] && t <= S.T.moon[1]) moonWork.update(t);
		if (t >= S.T.node[0] && t <= S.T.swarm[0] + 9) node.update(t, D, eye);
		if (t >= S.T.foundry[0] && t <= S.T.swarm[0] + 9) works.update(t, D);
		{ const on = glows.filter((g) => g.p > 0); pool.forEach((l, i) => { const g = on[i]; l.intensity = 0; if (!g) return; l.color.copy(g.o); l.position.copy(rel(g.at)); l.intensity = g.p / (D * D); }); }
		if (slugs.pts.visible) { // packages after the muzzle: 2.4 km/s, drawn as streaks
			slugs.begin(); const n0 = Math.floor((t - S.T.fire) / S.SHOT);
			for (let n = Math.max(0, n0 - 9); n <= n0; n++) { const a = t - S.T.fire - n * S.SHOT, end = (2 * DL) / 2400; const pos = (q: number) => (q < end ? S.carrierX(q) : DL + (q - end) * 2400);
				for (let k = 0; k < 26; k++) { const q = a - k * 0.011; if (q < 0.4) break; const x = pos(q); if (x > 60000) break; slugs.put(x - DL / 2, 2 + Math.max(0, x - DL) * 0.075, 0, 15 * (1 - k / 30), 0.8, 1.3, 2.2, 0.75 * (1 - k / 26)); } }
			slugs.end(); (slugs.pts.material as T.ShaderMaterial).uniforms.minPx.value = 2.4;
		}
		// swarm
		const u = sm.uniforms; u.src.value.set(S.FOUNDRY[0] / S.AU, S.FOUNDRY[1] / S.AU, S.FOUNDRY[2] / S.AU); u.cam.value.set(eye[0] / S.AU, eye[1] / S.AU, eye[2] / S.AU); u.scale.value = S.AU / D; u.time.value = S.swarmClock(t);
		u.dot.value = (H / 1080) * mix(1.9, 1.7, air); u.gain.value = mix(0.34, 0.55, air); swarm.visible = t > S.T.swarm[0] && (D > 2e6 || t > S.L(192));
		// beams
		const bf = smooth(S.T.beam[0], S.T.beam[1], t); beams.visible = bf > 0 && air < 0.5; cone.visible = t > 106 + S.LATE;
		if (beams.visible) {
			const e = rel(S.RELAY);
			for (let b = 0; b < NB; b++) { const i = b * 611, q = orbitJS([orb[i * 4], orb[i * 4 + 1], orb[i * 4 + 2], orb[i * 4 + 3]], S.swarmClock(t)), p = rel([q[0] * S.AU, q[1] * S.AU, q[2] * S.AU]), hr = 2500 * Math.sqrt((b * 0.618) % 1) / D, ha = b * 2.4, ey = e.y + hr * Math.cos(ha), ez = e.z + hr * Math.sin(ha); for (let s = 0; s < SEG; s++) for (let k = 0; k < 2; k++) { const h = 1 - Math.pow(1 - (s + k) / SEG, 2.2), o = ((b * SEG + s) * 2 + k) * 3; bp[o] = mix(p.x, e.x, h); bp[o + 1] = mix(p.y, ey, h); bp[o + 2] = mix(p.z, ez, h); } }
			beamG.attributes.position.needsUpdate = true; const bu2 = (beams.material as T.ShaderMaterial).uniforms; bu2.f.value = bf; bu2.time.value = t; bu2.k.value = mix(0.22, 0.4, smooth(S.L(204), S.L(209), t)) * (1 - air);
		}
		if (cone.visible) { cone.position.copy(rel(coneMid)); cone.scale.set(1 / D, coneLen / D, 1 / D); (cone.material as T.ShaderMaterial).uniforms.k.value = 0.13 * smooth(S.L(204), S.L(208), t) * mix(1, 0.3, air); }
		// town
		if (t > 100 + S.LATE) { const on = smooth(114 + S.LATE, 123 + S.LATE, t), tu = (town.material as T.ShaderMaterial).uniforms; tu.on.value = 0.25 + 0.75 * on; tu.fogK.value = D / 26000; tu.unit.value = D;
			lamps.begin(); lampAt.forEach(([x, y, z], i) => { const w = smooth(0, 0.25, on * 1.25 - (x < 5200 ? (5200 - x) / 4300 : 0)); lamps.put(x, y, z, 12, 1.5, 0.92, 0.42, 0.65 * (0.15 + 0.85 * w) * (0.7 + 0.3 * noise(i, 0, 0))); }); lamps.end(); (lamps.pts.material as T.ShaderMaterial).uniforms.minPx.value = 1.8; }
		return { rel };
	}
	return { update };
}

/** Places, plan figures, camera keys and captions. Times in seconds of film. */
import { Matrix4, Quaternion, Vector3 } from 'three';
import { WORK_DIR, rockRadius } from './build';
import { add, cross, clamp, dot, mix, mul, norm, smooth, sub, type Key, type V3 } from './camera';

export const FPS = 30;
/** Two scenes were given more time after the first cuts: the carts on the Moon (+9 s) and the first collector out of the factory (+11 s). Times written inside L() are those of the earlier cut. */
export const L = (t: number) => t + (t >= 90 ? 9 : 0) + (t >= 168.2 ? 11 : 0);
export const DURATION = L(238);
/** The way home (relay to hillside) keeps the timing it had in the first cut, moved by this much. */
export const LATE = 116;
/** Scene windows and beats, seconds */
export const T = {
	rock: [28, 84.5], ride: [49.5, 55.5], drum: [57, 62], melt: [64, 69], cast: [71, 76.5],
	moon: [83, L(119)], fire: L(103), node: [L(118), L(158)], kit: [L(129), L(136.5)], free: L(137.3), open: [L(138.5), L(148)], field: [L(147.5), L(157.5)],
	foundry: [L(156), L(194)], /** a finished collector leaves the first factory */ out: 180.5, copy: [L(168.5), L(176)], swarm: [L(182.5), L(200)], beam: [L(198), L(203)]
} as const;

export const AU = 1.495978707e11;
export const R_EARTH = 6.371e6;
export const R_MOON = 1.7374e6;
export const R_SUN = 6.957e8;
export const ORBIT = 0.7 * AU;

// ── Places (heliocentric metres, +y = north) ────────────────────────────────
export const EARTH: V3 = [AU, 0, 0];
export const toSun: V3 = [-1, 0, 0];
/** Site normal: 34.7° N, Sun ~6° below the western horizon. A west-facing coast. */
export const N: V3 = norm([0.1, 0.569, 0.816]);
export const WEST: V3 = norm(sub(toSun, mul(N, dot(toSun, N))));
export const SOUTH: V3 = cross(WEST, N);
export const SITE: V3 = add(EARTH, mul(N, R_EARTH));
/** Local site coordinates: metres west, up, south */
export const site = (w: number, u: number, s: number): V3 => add(SITE, add(mul(WEST, w), add(mul(N, u), mul(SOUTH, s))));
/** Height of the coastal plain below the hilltop */
export const PLAIN = -40;
export const PAD_W = 2600;
export const PAD_S = -120;

const frame = (x: V3, up: V3) => { const y = new Vector3(...up).normalize(), xx = new Vector3(...x).addScaledVector(y, -new Vector3(...x).dot(y)).normalize(); return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(xx, y, xx.clone().cross(y))); };
const turn = (q: Quaternion, v: V3): V3 => new Vector3(...v).applyQuaternion(q).toArray() as V3;
const moonDir = norm([-0.35, -0.25, 0.9]);
export const MOON: V3 = add(EARTH, mul(moonDir, 3.844e8));
export const MN: V3 = norm([-0.2, 0.97, 0]);
export const MSITE: V3 = add(MOON, mul(MN, R_MOON));
export const SEL1: V3 = add(EARTH, [-1.5e9, 0, 0]);
export const ROCK: V3 = add(EARTH, [0.02 * AU, 0.012 * AU, 0.1 * AU]);
export const R_ROCK = 260;
// Asteroid site: +y out of the ground, the Sun low on −x
const WD = WORK_DIR.toArray() as V3;
export const ROCKQ = frame([1, 0, 0], WD);
export const ROCK_TOP = rockRadius(WORK_DIR) * R_ROCK;
export const rk = (x: number, y: number, z: number): V3 => add(ROCK, turn(ROCKQ, [x, y + ROCK_TOP, z]));
export const PLANT_X = 16;
/** The cargo tug takes on canisters above the plant, then leaves. */
export const TUG_GO = 80;
export const tugPos = (t: number): V3 => { const g = Math.max(0, t - TUG_GO); return [PLANT_X + 10, 50 + g * g * 0.9, 34 + g * g * 2.6]; };
export const DRUM: V3 = [PLANT_X, 9.2, 8.4];
export const MELT: V3 = [PLANT_X, 13.4, 22];
export const minerZ = (t: number) => -12 + (t - 38) * 0.4;
export const canisterPos = (t: number): V3 => {
	const [a, b] = T.ride, z0 = minerZ(a) - 0.4, y0 = 0.33 + 1.44 * 0.733;
	const lift = smooth(a, a + 1.3, t), swing = smooth(a + 0.9, b - 1.2, t), lower = smooth(b - 1.5, b, t);
	return [mix(0, PLANT_X, swing), mix(mix(y0, y0 + 2.2, lift), 17.2, swing) - 3 * lower, mix(z0, 2.4, swing)];
};
// Moon site: the breech is the origin, the track runs along +x, the Sun is low on −x +z
export const DL = 3400;
export const MOONQ = frame(norm([0.75, 0, 0.62]), MN);
export const mn = (x: number, y: number, z: number): V3 => add(MSITE, turn(MOONQ, [x - DL / 2, y - 0.85, z]));
export const diggerX = (t: number) => -84 + (t - T.moon[0]) * 0.42;
/** One round of a cart, seconds, as shares: under the digger's belt, to the hall, tipping, back */
export const ROUND = 18, FILLED = 0.12, THERE = 0.44, TIPPED = 0.62;
export const HALL: [number, number] = [-53, 8.2];
export interface Cart { x: number; z: number; /** heading, radians from +x towards −z */ dir: number; /** 0..1 */ load: number; tip: number }
export const cartAt = (t: number, i: number): Cart => {
	const u = (((t - 86.6) / ROUND + i * 0.5) % 1 + 1) % 1, back = u > TIPPED;
	const w = back ? 1 - smooth(TIPPED, 1, u) : smooth(FILLED, THERE, u), side = back ? 2.4 : -2.4; // full and empty carts keep to their own lane
	// starts across the digger's track, under its belt, and curves round to the hall
	const at = (v: number): [number, number] => { const x0 = diggerX(t) - 6.6, z0 = 26.8, q = 1 - v, dx = 2 * v * (HALL[0] - x0), dz = -2 * q * (z0 - HALL[1]), l = Math.hypot(dx, dz) || 1, o = side * Math.sin(Math.PI * v) ** 2; return [x0 + (HALL[0] - x0) * v * v - (dz / l) * o, HALL[1] + (z0 - HALL[1]) * q * q + (dx / l) * o]; };
	const [x, z] = at(w), a = at(Math.max(0, w - 0.01)), b = at(Math.min(1, w + 0.01));
	return { x, z, dir: Math.atan2(a[1] - b[1], b[0] - a[0]), load: back ? 0 : smooth(0, FILLED, u) * (1 - smooth(THERE + 0.05, THERE + 0.12, u)), tip: smooth(THERE + 0.01, THERE + 0.06, u) * (1 - smooth(TIPPED - 0.05, TIPPED, u)) };
};
/** The first collector out of the factory: metres from the factory, `s` seconds after it shows at the joiner */
export const outPos = (s: number): V3 => { const k = Math.max(0, s - 3); return [-3 * k * k, 2.2 * k * k, 72 + 5 * s + 6 * s * s]; };
export const BAND_X = -30.2, PICK_X = -27.3, LOAD_X = -22;
/** seconds between shots on screen; the plan's rate is 10–30 an hour */
export const SHOT = 3.2;
/** 100 g for 2.8 s: carrier position along the bore, tau seconds after firing */
export const carrierX = (tau: number) => (tau < 0 ? mix(LOAD_X, 2.5, smooth(-3.3, -0.6, tau)) : 2.5 + 0.5 * ((2400 * 2400) / (2 * DL)) * tau * tau);
// Workshop at Sun–Earth L1, world axes
export const wl = (x: number, y: number, z: number): V3 => add(SEL1, [x, y, z]);
export const CRADLE: V3 = [-16, 0, 0];
export const ROBOT: V3 = [-4, 0.6, 1.2];
export const onePos = (t: number): V3 => { const e = smooth(T.free, T.open[1] - 1, t), k = 1 - Math.pow(1 - e, 1.5); return add(CRADLE, [-430 * k, 70 * k, 170 * k]); };
export const FIELD: V3 = add(SEL1, [-4200, -600, 7000]);
export const FOUNDRY: V3 = add(SEL1, [14e3, 9e3, -32e3]);
export const fl = (x: number, y: number, z: number): V3 => add(FOUNDRY, [x, y, z]);
export const COPY: V3 = [190, -70, -330];
export const FMAX = 320;
export const RELAY: V3 = add(EARTH, mul(norm([-0.25, 0, 0.97]), 4.2164e7));
export const RECT: V3 = site(5200, PLAIN, 500);

export const rocketAlt = (t: number) => {
	const x = Math.max(0, t - 9.2);
	return 0.5 * 5.5 * x * x + 2.2 * Math.pow(x, 4);
};
export const rocketPos = (t: number): V3 => {
	const h = rocketAlt(t);
	return site(PAD_W + Math.pow(h / 2.2e5, 1.6) * 2.4e5, PLAIN + 9 + h, PAD_S);
};

/** Tilt from vertical towards the west, along the direction of flight: a rocket points where it goes. */
export const rocketTilt = (t: number) => { const h = rocketAlt(t); return h < 1 ? 0 : Math.atan(1.6 * (2.4e5 / 2.2e5) * Math.pow(h / 2.2e5, 0.6)); };
/** Direction of flight in site axes (west, up, south) */
export const rocketAxis = (t: number): V3 => [Math.sin(rocketTilt(t)), Math.cos(rocketTilt(t)), 0];

// ── Plan figures ────────────────────────────────────────────────────────────
/** Nominal windows of the explorer timeline: P0 2030–2042.5, P1 –2067.5, P2 –2142.5 */
const YEARS: [number, number][] = ([[0, 2030], [20, 2030], [30, 2036], [38, 2038], [80, 2042], [84, 2043], [113, 2047], [120, 2052], [140, 2058], [157.5, 2067.5], [162, 2069], [182.5, 2085], [200, 2142], [234, 2142.5]] as [number, number][]).map(([t, y]) => [L(t), y]);
const PHASES: [number, string][] = [[2042.5, 'PHASE 0 · SPACE RESOURCES'], [2067.6, 'PHASE 1 · FIRST SWARM'], [9999, 'PHASE 2 · EXPANSION']];
const interp = (tab: [number, number][], t: number) => {
	const i = Math.max(1, tab.findIndex((k) => k[0] >= t));
	const [a, b] = [tab[i - 1], tab[i]];
	return mix(a[1], b[1], clamp((t - a[0]) / (b[0] - a[0])));
};
export const yearAt = (t: number) => interp(YEARS, t);
export const phaseAt = (t: number) => PHASES.find((p) => yearAt(t) <= p[0])![1];

/** 50,000 m² at 0.7 AU and 35% = 48.6 MW; 6.5% of that reaches the grid once heat and every stage of the link count (earth_power_options.py, rq-2-37): 0.32 TW at 100,000 units, P10-P90 0.24-0.41 */
export const UNIT_W = 5e4 * (1361 / 0.49) * 0.35;
export const END_TO_END = 0.065;
const doubling: [number, number] = [T.copy[1], T.swarm[0]];
export const foundries = (t: number) => (t < T.foundry[0] ? 0 : t < doubling[0] ? 5 : Math.min(FMAX, 5 * Math.pow(2, clamp((t - doubling[0]) / (doubling[1] - doubling[0])) * 6)));
export const RINGS = 44;
/** when each orbit's train starts to leave, in turns: one orbit, then two, then four… */
export const RING_START = Array.from({ length: RINGS }, (_, k) => (Math.log2(1 + k) / Math.log2(RINGS)) * 1.75);
/** share of the swarm that has left the factories */
export const swarmFrac = (t: number) => { const c = swarmClock(t); return RING_START.reduce((s, a) => s + clamp(c - a), 0) / RINGS; };
/** Orbits' own clock, in turns: runs fast while the rings are drawn, then settles to a slow drift */
export const swarmClock = (t: number) => { return 3.45 * smooth(T.swarm[0], T.swarm[1], t) + 0.012 * Math.max(0, t - T.swarm[1]); };
export function units(t: number): number {
	if (t < T.free) return 0;
	if (t < T.field[0]) return 1;
	if (t < T.swarm[0]) return Math.round(1 + 999 * Math.pow(clamp((t - T.field[0]) / (T.field[1] - T.field[0])), 1.6));
	return Math.round(1000 + 99000 * swarmFrac(t));
}
export const deliveredW = (t: number) => units(t) * UNIT_W * END_TO_END * smooth(T.beam[0], T.beam[1], t);

// ── Camera ──────────────────────────────────────────────────────────────────
const at = (p: V3) => () => p;
const Y: V3 = [0, 1, 0];
/** Direction from local site components (west, up, south) */
const sd = (w: number, u: number, s: number): V3 => norm(add(mul(WEST, w), add(mul(N, u), mul(SOUTH, s))));
const people = at(site(0, 1.35, 0));
const rd = (x: number, y: number, z: number): V3 => turn(ROCKQ, norm([x, y, z]));
const md = (x: number, y: number, z: number): V3 => turn(MOONQ, norm([x, y, z]));
const one = (t: number): V3 => add(SEL1, onePos(t));

const old = (k: Key): Key => ({ ...k, t: L(k.t) });
export const KEYS: Key[] = [
	{ t: 0, focus: people, d: 4.2, shift: 0.42, dir: sd(-1, 0.1, 0.42), up: N },
	{ t: 8, focus: people, d: 9, shift: 0.5, dir: sd(-1, 0.16, 0.1), up: N },
	{ t: 13, focus: rocketPos, d: 420, dir: sd(-1, -0.02, 0.5), up: N },
	{ t: 18, focus: rocketPos, d: 5200, dir: sd(-0.8, 0.35, 0.8), up: N },
	{ t: 26, focus: at(EARTH), d: 2.9e7, sx: 0.12, dir: norm([-0.42, 0.24, 0.87]), up: Y },
	{ t: 34, focus: at(ROCK), d: 950, dir: rd(-0.62, 0.42, 0.62), up: Y },
	// dig, carry, sort, melt, cast
	{ t: 39.5, focus: (t) => rk(0, 0.8, minerZ(t) + 0.65), d: 5.7, sx: 0.14, dir: rd(-0.62, 0.42, 0.68), up: WD },
	{ t: 47.5, focus: (t) => rk(0, 0.9, minerZ(t) + 0.4), d: 7.6, sx: 0.12, dir: rd(-0.86, 0.36, 0.3), up: WD },
	{ t: 52.5, focus: (t) => { const c = canisterPos(t); return rk(c[0], c[1] + 0.8, c[2]); }, d: 11.5, sx: 0.08, dir: rd(-0.86, 0.3, -0.35), up: WD },
	{ t: 57, focus: at(rk(PLANT_X, 11, 5)), d: 12.5, sx: 0.12, dir: rd(-1, 0.1, -0.16), up: WD },
	{ t: 61, focus: at(rk(PLANT_X, 9.6, 8.8)), d: 8.6, sx: 0.12, dir: rd(-1, 0.06, 0.08), up: WD },
	{ t: 66.5, focus: at(rk(...MELT)), d: 18, sx: 0.14, dir: rd(-1, 0.06, -0.12), up: WD },
	{ t: 73.5, focus: at(rk(PLANT_X, 9.2, 38)), d: 10.5, sx: 0.12, dir: rd(-0.9, 0.24, -0.4), up: WD },
	{ t: 78.4, focus: at(rk(PLANT_X + 6, 39, 32)), d: 92, sx: 0.1, dir: rd(-0.86, 0.2, -0.46), up: WD },
	{ t: 82, focus: (t) => rk(...tugPos(t)), d: 215, sx: 0.08, dir: rd(-0.84, 0.34, -0.42), up: WD },
	// dig, press, pack, load, launch
	{ t: 87.3, focus: (t) => mn(diggerX(t) - 4.5, 1.9, 26), d: 15.5, sx: 0.1, dir: md(-0.5, 0.4, 0.76), up: MN },
	{ t: 91.2, focus: (t) => { const c = cartAt(t, 0); return mn(c.x, 1.8, c.z); }, d: 15, sx: 0.08, dir: md(-0.62, 0.34, 0.7), up: MN },
	{ t: 95, focus: at(mn(-53, 3, 6.4)), d: 14.5, sx: 0.1, dir: md(-0.92, 0.3, 0.26), up: MN },
	{ t: 98.2, focus: at(mn(-52.8, 3.2, 6)), d: 12.5, sx: 0.1, dir: md(-0.9, 0.24, 0.36), up: MN },
	old({ t: 92, focus: at(mn(-43.5, 3.1, 1)), d: 10.5, sx: 0.1, dir: md(0.14, 0.12, 1), up: MN }),
	old({ t: 97.5, focus: at(mn(-24.5, 3.4, 0.5)), d: 10.5, sx: 0.08, dir: md(-0.12, 0.16, 1), up: MN }),
	old({ t: 102, focus: at(mn(6, 3.2, 0)), d: 17, sx: 0.08, dir: md(-0.78, 0.26, 0.6), up: MN }),
	old({ t: 107, focus: at(mn(45, 5, 0)), d: 75, dir: md(-0.86, 0.22, 0.46), up: MN }),
	old({ t: 114, focus: at(mn(1500, 190, 0)), d: 1500, dir: norm([-0.42, 0.04, 0.9]), up: MN }),
	// workshop, kit, collector, formation
	old({ t: 120, focus: at(SEL1), d: 170, sx: 0.12, dir: norm([-0.62, 0.38, 0.7]), up: Y }),
	old({ t: 125.5, focus: at(wl(-4, 0.8, 2.2)), d: 12.5, sx: 0.12, dir: norm([-0.8, 0.34, 0.5]), up: Y }),
	old({ t: 131.5, focus: at(wl(-15, 0, 0)), d: 36, sx: 0.12, dir: norm([-0.86, 0.26, 0.44]), up: Y }),
	old({ t: 136.8, focus: one, d: 42, sx: 0.12, dir: norm([-0.8, 0.3, 0.54]), up: Y }),
	old({ t: 142, focus: one, d: 330, sx: 0.14, dir: norm([-0.8, 0.4, 0.46]), up: Y }),
	old({ t: 148.5, focus: one, d: 420, sx: 0.16, dir: norm([-0.8, 0.44, 0.42]), up: Y }),
	old({ t: 157.5, focus: at(FIELD), d: 2.6e4, sx: 0.22, dir: norm([-0.74, 0.36, 0.56]), up: Y }),
	// one factory, its copy, hundreds
	old({ t: 163.5, focus: at(fl(0, 0, -62)), d: 235, sx: 0.1, dir: norm([-0.86, 0.34, -0.36]), up: Y }),
	old({ t: 167, focus: at(fl(0, 0, -6)), d: 74, sx: 0.1, dir: norm([-0.7, 0.68, -0.2]), up: Y }),
	{ t: 179.4, focus: at(fl(0, 0, 38)), d: 92, sx: 0.1, dir: norm([-0.74, 0.54, 0.1]), up: Y },
	{ t: 182.6, focus: at(fl(0, 2, 92)), d: 104, sx: 0.1, dir: norm([-0.8, 0.36, 0.42]), up: Y },
	{ t: 184.6, focus: (t) => { const p = outPos(t - T.out); return fl(p[0], p[1] + 2, p[2] - 45); }, d: 230, sx: 0.1, dir: norm([-0.82, 0.36, 0.42]), up: Y },
	{ t: 187.4, focus: (t) => fl(...outPos(t - T.out)), d: 560, sx: 0.14, dir: norm([-0.84, 0.36, 0.4]), up: Y },
	{ t: 189.6, focus: at(fl(-20, 40, 430)), d: 980, sx: 0.12, dir: norm([-0.76, 0.42, 0.5]), up: Y },
	old({ t: 176, focus: at(fl(70, -10, -120)), d: 760, sx: 0.12, dir: norm([-0.62, 0.5, 0.6]), up: Y }),
	old({ t: 182, focus: at(FOUNDRY), d: 2.9e4, sx: 0.15, dir: norm([-0.25, 0.6, 0.8]), up: Y }),
	old({ t: 187.8, focus: at([0, 0, 0]), d: 4.6e11, sx: 0.2, dir: norm([0.25, 0.5, 0.84]), up: Y }),
	old({ t: 203, focus: at([0.3 * AU, 0, 0]), d: 3.9e11, sx: 0.2, dir: norm([0.55, 0.34, 0.74]), up: Y }),
	old({ t: 208, focus: at(RELAY), d: 15500, sx: 0.12, dir: norm([-0.66, 0.4, 0.64]), up: Y }),
	old({ t: 213.2, focus: at(RELAY), d: 9000, sx: 0.12, dir: norm([-0.2, 0.36, 0.9]), up: Y }),
	old({ t: 218.5, focus: at(site(3300, PLAIN + 60, 250)), d: 4300, dir: sd(-0.9, 0.3, 0.42), up: N }),
	old({ t: 225, focus: people, d: 8.5, shift: 0.55, dir: sd(-1, 0.12, -0.12), up: N }),
	old({ t: 234, focus: people, d: 5.6, shift: 0.66, dir: sd(-1, 0.03, -0.3), up: N })
];

// ── Captions ────────────────────────────────────────────────────────────────
export interface Caption { a: number; b: number; title: string; body: string[] }
export const CAPTIONS: Caption[] = [
	{ a: 1, b: 7.5, title: 'It starts on one hillside', body: ['Someone watches a launch.', 'What it carries will take a century to finish.'] },
	{ a: 9.5, b: 17.5, title: 'Lift-off', body: ['The first hardware all comes from Earth:', 'scouts, robots, a pathfinder.'] },
	{ a: 20, b: 27.5, title: 'Until now', body: ['nearly everything in space was built down there,', 'and sized to fit inside a rocket.'] },
	{ a: 32, b: 37.2, title: 'Start with a small asteroid', body: ['Gravity here is so weak that', 'a kicked stone may never land.'] },
	{ a: 38.6, b: 48, title: 'Dig', body: ['So the robots grip the ground, and cut under a sealed hood.', 'Two drums turn against each other to cancel the push.'] },
	{ a: 50, b: 56, title: 'Seal and carry', body: ['Nothing loose is left outside.', 'An arm hands closed canisters to the plant.'] },
	{ a: 57.6, b: 62.6, title: 'Sort', body: ['A magnetic drum holds on to the metal.', 'Bare rock flies past, to be packed and put back.'] },
	{ a: 64.2, b: 69.6, title: 'Melt', body: ['No gravity to settle a melt, so the furnace spins.', 'Iron and nickel sink outwards, slag floats in.'] },
	{ a: 71.2, b: 75.4, title: 'Cast', body: ['Ingots cool on the belt and are packed.', 'Full production is an option, decided on the evidence.'] },
	{ a: 76.6, b: 82.4, title: 'Haul', body: ['A tug takes the metal away on sunlight and a trickle of gas.', 'It pushes gently, for months on end.'] },
	{ a: 84.8, b: 89.6, title: 'The Moon: dig', body: ['Lunar soil needs no hunting:', 'it lies there, already ground to powder.'] },
	{ a: 91, b: 98.4, title: 'Carry and tip', body: ['Carts bring it in, load after load, with nobody on board.', 'A lift takes it up to the press.'] },
	{ a: L(90.4), b: L(95.4), title: 'Press and pack', body: ['Pressed, baked and banded', 'into packages of 100 kg.'] },
	{ a: L(96.2), b: L(100.6), title: 'Load', body: ['Each package rides in a magnetic carrier.', 'The carriers are built to be used again.'] },
	{ a: L(101.6), b: L(108.4), title: 'Launch, without a rocket', body: ['Coils fire one after another: 100 g for two and a half seconds.', 'At the end of the track it is doing 2.4 km per second.'] },
	{ a: L(110), b: L(115.6), title: 'Shot after shot', body: ['Bulk material for what comes next.', 'Catching it is a job for Phase 2.'] },
	{ a: L(118.6), b: L(127.6), title: 'Build the place that builds', body: ['1.5 million km sunward, robots join a workshop', 'far too large to launch in one piece.'] },
	{ a: L(129), b: L(136.6), title: 'From parts to a collector', body: ['Six cassettes of solar film around one hub.', 'The film and electronics still come from Earth.'] },
	{ a: L(138.8), b: L(148.6), title: 'Collector number one', body: ['Booms run out, then the film unrolls: 280 m across.', 'It opens once, and faces the Sun for decades.'] },
	{ a: L(150.4), b: L(158.4), title: 'One thousand', body: ['Each flies itself to its own place in the formation.', 'Enough to learn what the ground cannot teach.'] },
	{ a: L(160.4), b: L(168), title: 'Put every step under one roof', body: ['Ore goes in at one end. Sunlight melts it,', 'rollers thin it, and it leaves as collectors.'] },
	{ a: 180.4, b: 188.2, title: 'Out comes a collector', body: ['Folded at first. Once clear of the factory, it opens.', 'One factory finishes one every 10 to 25 days.'] },
	{ a: L(169.4), b: L(176.2), title: 'Then let the factory build a factory', body: ['Five alone would need over 500 years.', 'So first, they copy themselves.'] },
	{ a: L(177), b: L(183), title: 'Two, four, eight', body: ['Most of each copy is made on the spot.', 'Chips and other fine parts still come from Earth.'] },
	{ a: L(186.5), b: L(196.8), title: 'A swarm', body: ['100,000 collectors at 0.7 AU, one orbit after another.', 'Side by side they would cover a square just 71 km wide.'] },
	{ a: L(199.2), b: L(207), title: 'Then the power comes home', body: ['Light to relay stations above Earth.', 'Microwaves from there down, through cloud.'] },
	{ a: L(210.5), b: L(217.5), title: 'A third of a terawatt', body: ['Delivered around the clock: close to a tenth', 'of all the electricity the world used in 2024.'] },
	{ a: L(220.5), b: L(227), title: 'The same hillside, 112 years on', body: ['The swarm keeps the evening star’s company:', 'low in the west, after sunset.'] }
];
/** The material's journey, shown as a line of steps */
export const STEPS: [number, string][] = ([[38, 'Dig'], [57, 'Sort'], [64, 'Melt'], [71, 'Cast'], [83.5, 'Launch'], [118, 'Assemble'], [168.5, 'Copy'], [184.5, 'Swarm'], [198.5, 'Power']] as [number, string][]).map(([t, n]) => [L(t), n]);

export interface Label { a: number; b: number; at: (t: number) => V3; text: string; /** ring the spot: the target is still too small to see */ ring?: true }
export const LABELS: Label[] = [
	{ a: 23, b: 29.5, at: () => MOON, text: 'Moon' },
	{ a: 28.6, b: 32.6, at: () => ROCK, text: 'Near-Earth asteroid', ring: true },
	{ a: 41, b: 46.5, at: (t) => rk(0, 0.75, minerZ(t) + 1.76), text: 'Cutting drums' },
	{ a: 42, b: 48.5, at: (t) => rk(0, 2.0, minerZ(t) - 0.4), text: 'Ore canister' },
	{ a: 50.2, b: 54.4, at: (t) => { const c = canisterPos(t); return rk(c[0], c[1] + 1.3, c[2]); }, text: 'Gripper' },
	{ a: 58.6, b: 62.8, at: () => rk(PLANT_X - 1, 7.3, 12.2), text: 'Metal' },
	{ a: 58.6, b: 62.8, at: () => rk(PLANT_X - 1, 8.4, 13.1), text: 'Rock' },
	{ a: 77, b: 82.6, at: (t) => { const p = tugPos(t); return rk(p[0], p[1] + 4, p[2] + 12); }, text: 'Cargo tug, 100 m across' },
	{ a: 78.6, b: 82.4, at: () => rk(PLANT_X, 13, 22), text: 'Processing plant' },
	{ a: 89.6, b: 94.4, at: (t) => ((c) => mn(c.x, 3, c.z))(cartAt(t, 0)), text: 'Cart, no driver' },
	{ a: L(90.6), b: L(94.4), at: () => mn(-47.6, 6.4, 2), text: 'Press' },
	{ a: L(91), b: L(94.8), at: () => mn(-41.6, 4.4, 2), text: 'Furnace' },
	{ a: L(97), b: L(100.4), at: () => mn(LOAD_X, 3.3, 0.5), text: 'Carrier' },
	{ a: L(109.5), b: L(115.5), at: () => EARTH, text: 'Earth' },
	{ a: L(115.6), b: L(118.6), at: () => SEL1, text: 'Sun–Earth L1', ring: true },
	{ a: L(151.5), b: L(158), at: () => SEL1, text: 'Assembly node · Sun–Earth L1' },
	{ a: L(161.6), b: L(166), at: () => fl(42, 38, -54), text: 'Solar furnace' },
	{ a: L(164.5), b: 178, at: () => fl(0, 6, -16), text: 'Rolling mill' },
	{ a: 178.2, b: 181.4, at: () => fl(0, 1, 44), text: 'Film line' },
	{ a: 181.6, b: 187.6, at: (t) => { const p = outPos(t - T.out); return fl(p[0], p[1] + 5, p[2]); }, text: 'New collector' },
	{ a: L(173), b: L(177.4), at: () => fl(COPY[0], COPY[1] + 60, COPY[2]), text: 'The copy' },
	{ a: L(187.5), b: L(205), at: () => EARTH, text: 'Earth' },
	{ a: L(187.5), b: L(203), at: () => [0, 0, 0], text: 'Sun' },
	{ a: L(207.2), b: L(212), at: () => add(RELAY, [0, 2600, 0]), text: 'Laser cells, facing the swarm' },
	{ a: L(209.8), b: L(214), at: () => add(RELAY, [1000, 1500, -500]), text: 'Microwave discs, facing Earth' },
	{ a: L(215), b: L(221), at: () => RECT, text: 'Receiver field' }
];

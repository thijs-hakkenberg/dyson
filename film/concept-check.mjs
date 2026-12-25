// Arithmetic behind the two concept films. Run: node film/concept-check.mjs
const AU = 1.495978707e11, C = 2.99792458e8, G = 6.674e-11, SB = 5.670374e-8;
const L = 3.828e26, M_SUN = 1.989e30, R_SUN = 6.957e8, M_EARTH = 5.972e24, M_MERCURY = 3.301e23, YEAR = 3.15576e7;
const row = (a, ...b) => console.log(`  ${a.padEnd(52)} ${b.join('  ')}`), e = (x, n = 2) => x.toExponential(n);

console.log('MATRIOSHKA BRAIN (phase 3a)');
// Black shells, each passing on the full solar output. The next shell out also warms it: T^4 = T_alone^4 + T_next^4.
const temp = (r) => (L / (4 * Math.PI * (r * AU) ** 2 * SB)) ** 0.25, dist = (T) => Math.sqrt(L / (4 * Math.PI * SB * T ** 4)) / AU;
const nested = []; let next = 0; for (const r of [25, 8, 2.5, 1, 0.5]) { next = (temp(r) ** 4 + next ** 4) ** 0.25; nested.unshift([r, next]); }
for (const [r, t] of nested) row(`Shell at ${r} AU, inside the next ones`, t.toFixed(0) + ' K', (t - 273.15).toFixed(0) + ' °C', `(alone ${temp(r).toFixed(0)} K)`);
for (const T of [1200, 800, 80, 40, 20, 10]) row(`Distance at which a shell can be ${T} K`, dist(T).toPrecision(3) + ' AU');
const tile = 16.2, shell1 = 4 * Math.PI * (0.5 * AU) ** 2, per = shell1 / (1e12 * tile), sigma = 1.74e23 / shell1;
row('10^12 tiles of 16.2 m2 cover 1 part of shell 1 in', e(per), `${Math.log2(per).toFixed(1)} doublings`);
row('Shell 1 at the specified tile mass', e(1.74e23) + ' kg', (1.74e23 / M_MERCURY).toFixed(2) + ' Mercury', sigma.toFixed(2) + ' kg/m2');
for (const r of [1, 2.5, 8, 25]) row(`Shell at ${r} AU, same mass per area`, ((sigma * 4 * Math.PI * (r * AU) ** 2) / M_EARTH).toPrecision(2) + ' Earth');
row('Light across 50 AU', ((50 * AU) / C / 3600).toFixed(2) + ' h');

console.log('\nSTELLAR ENGINE (phase 3b)');
const T = 1.3e6 * YEAR, away = (F) => (0.5 * (F / M_SUN) * T * T) / AU, GL = 0.0636 * 206264.8;
row('Gliese 710 closest pass, 0.0636 pc in 1.3 Myr', GL.toFixed(0) + ' AU');
row('Specified thrust 3e18 N: acceleration', e(3e18 / M_SUN) + ' m/s2');
row('  displacement at the flyby', away(3e18).toFixed(0) + ' AU');
row('  speed after 1 Myr', ((3e18 / M_SUN) * 1e6 * YEAR).toFixed(1) + ' m/s', ((3e18 / M_SUN) * 1e6 * YEAR * 3.6).toFixed(0) + ' km/h');
row('  mass lifted at 1e12 kg/s until then', ((1e12 * T) / M_EARTH).toFixed(1) + ' Earth');
const he = 1e12 * 0.249 * 0.01 * C;
row('Thrust if only the helium (24.9%) leaves, at 0.01 c', e(he) + ' N', away(he).toFixed(0) + ' AU');
row('Jet power, helium at 0.01 c, share of sunlight', ((0.5 * 1e12 * (0.01 * C) ** 2 / L) * 100).toFixed(2) + '% (all gas)', ((0.5 * 0.249e12 * (0.01 * C) ** 2 / L) * 100).toFixed(2) + '% (helium)');
row('Most a mirror over half the Sun can give, L/2c', e(L / (2 * C)) + ' N');
row('Heaviest mirror that can hover (perfect reflector)', ((2 * L) / (4 * Math.PI * G * M_SUN * C) * 1000).toFixed(2) + ' g/m2', 'at any distance');
row('Sun radius', e(R_SUN) + ' m');

console.log('\nSWARM EXPANSION (phase 2). Medians of swarm_buildup_model.py with film life at 0.81 AU (swarm-orbit), dyson-research');
const FACT = 2560, PER_YEAR = 40650, UNITS = 740000, AREA = 5e4, MASS = 31, LIFE = 33.7, YEARS_COPY = 14.5; // yearly output 30,500-54,700 (P10-P90)
row('Doublings from 5 to 2,560 factories', Math.log2(FACT / 5).toFixed(0), `${YEARS_COPY} yr (11.4-16.6)`);
row('One collector every', (YEAR / 60 / PER_YEAR).toFixed(1) + ' min', 'per factory ' + (PER_YEAR / FACT).toFixed(1) + ' a year');
row('The thousand of Phase 1, built again in', (1000 / (PER_YEAR / 365.25)).toFixed(1) + ' days', `${(365250 / 54700).toFixed(1)}-${(365250 / 30500).toFixed(1)}`);
row('Finished mass a day', ((PER_YEAR * MASS) / 365.25).toFixed(0) + ' t');
row('Collectors edge to edge', ((UNITS * AREA) / 1e6).toFixed(0) + ' km2', 'Netherlands: 33,500 land, 41,900 with water');
row('Mass of the swarm', ((UNITS * MASS) / 1e6).toFixed(1) + ' Mt', `${((UNITS * MASS) / 6e6).toFixed(1)} Great Pyramids`);
row('Share of sunlight caught at 0.81 AU', '1 in ' + e((4 * Math.PI * (0.81 * AU) ** 2) / (UNITS * AREA)));
row('Replacing worn collectors, one every', (YEAR / 60 / (UNITS / LIFE)).toFixed(0) + ' min');

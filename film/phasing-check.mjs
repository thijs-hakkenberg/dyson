// Arithmetic behind film/PHASING.md. Run: node film/phasing-check.mjs
const AU = 1.495978707e11, S0 = 1361;
const flux = (au) => S0 / au ** 2;
const arch = { Conservative: [5e3, 1, 170e9], Reference: [5e4, 0.7, 9.5e12], Aggressive: [1e6, 0.5, 272e12] };
console.log('Gross output of 100,000 units at 35% efficiency vs published (rq-2-20)');
for (const [n, [a, r, pub]] of Object.entries(arch)) {
	const w = a * flux(r) * 0.35;
	console.log(`  ${n}: ${(w / 1e6).toFixed(1)} MW/unit, ${((w * 1e5) / 1e12).toFixed(2)} TW (published ${pub / 1e12}); efficiency needed for published: ${((pub / (a * flux(r) * 1e5)) * 100).toFixed(0)}%`);
}
const gross = 5e4 * flux(0.7) * 0.35 * 1e5;
console.log('Delivered at 2.7/10.6/15/30% end to end (TW):', [0.027, 0.106, 0.15, 0.3].map((e) => ((gross * e) / 1e12).toFixed(2)).join(', '));
console.log('End-to-end efficiency needed for 1 TW:', ((1e12 / gross) * 100).toFixed(1) + '%');
const area = 5e4 * 1e5;
console.log('Collector area:', area / 1e6, 'km2 =', Math.sqrt(area / 1e6).toFixed(0), 'km square; share of 0.7 AU sphere', (area / (4 * Math.PI * (0.7 * AU) ** 2)).toExponential(1));
console.log('\nYears for 5 seed foundries to finish 100,000 units (2,000-5,000 m2/day film per node), every node replicating throughout');
for (const film of [2000, 5000]) for (const T of [1, 1.5, 2]) {
	const r = (film * 365.25) / 5e4; // units per node-year
	const t = T * Math.log2(1 + (1e5 * Math.LN2) / (5 * r * T));
	console.log(`  ${film} m2/d, ${T * 12}-month doubling: ${t.toFixed(1)} yr, ${(5 * 2 ** (t / T)).toFixed(0)} nodes`);
}
for (const n of [5]) for (const film of [2000, 5000]) console.log(`  no replication, ${n} nodes, ${film} m2/d: ${(1e5 / ((n * film * 365.25) / 5e4)).toFixed(0)} yr`);
console.log('\nDiffraction: transmitter x receiver diameter (2.44 lambda R), as equal apertures');
for (const [n, l] of [['5.8 GHz', 0.0517], ['1064 nm', 1.064e-6]]) for (const [m, R] of [['0.3 AU (closest)', 0.3 * AU], ['1.7 AU (farthest)', 1.7 * AU], ['GEO', 3.58e7]]) console.log(`  ${n}, ${m}: ${(Math.sqrt(2.44 * l * R) / 1e3).toFixed(3)} km each`);
console.log('\nMax elongation of a 0.7 AU orbit:', ((Math.asin(0.7) * 180) / Math.PI).toFixed(1), 'deg (Venus, 0.723 AU:', ((Math.asin(0.723) * 180) / Math.PI).toFixed(1) + ')');
const L = (flux(0.7) / S0) * 0.1 * 5e4 / (Math.PI * (0.7 * AU) ** 2);
console.log('Apparent magnitude of one collector (albedo 0.1, 0.7 AU away): ~', (-26.74 - 2.5 * Math.log10(L)).toFixed(0));
console.log('Ground stations: 1,000 x $2-5B = $2-5T vs Phase 2 BOM $0.375T:', (2 / 0.375).toFixed(1) + '-' + (5 / 0.375).toFixed(1) + 'x');

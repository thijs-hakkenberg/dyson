/**
 * BOM items accepted provisionally by the owner on 2026-12-23 (reconciliation/DECISIONS.md, D-06).
 *
 * They count in the phase BOM and totals. They are NOT consensus items: no model panel has specified
 * them yet, so every view marks them "provisional". When the panel has assessed an item, move it into
 * content.ts and bom-data.ts with the panel's numbers and drop the flag. If it is rejected, take it out here.
 *
 * bom-1-8 and bom-1-9 moved from Phase 1 to Phase 2 on 2026-12-26 (D-10). Their ids stay.
 *
 * Sizes come from publications/scripts/{power_link,membrane_emitter,swarm_buildup,lunar_catch}_model.py; costs are
 * order-of-magnitude only. Each has a document at static/content/bom-specs/<phase>/<slug>/proposal.md.
 */
import type { BOMItem } from '$lib/types';

const B = 1e9,
	T = 1e12;

export const PROVISIONAL_BOM: Record<string, (BOMItem & { slug: string })[]> = {
	'phase-2': [
		{
			id: 'bom-1-8',
			name: 'Lunar Feedstock and Packing Plant',
			slug: 'lunar-feedstock-plant',
			description:
				'Digs regolith at the mass driver, presses and sinters it into banded 100 kg packages and loads the carriers. The mass-driver spec starts at the breech and assumes the packages exist. One plant per driver, ~17,500 t/yr at 20 launches an hour. It only presses soil; refining it into metal, glass or silicon would take about 4,600 t per driver (A-013). Built only with the drivers, if demand is large enough (rq-1-53).',
			quantity: 2,
			unit: 'plants',
			unitCost: 6 * B,
			totalCost: 12 * B,
			category: 'Infrastructure',
			costMin: 3 * B,
			costMax: 50 * B,
			costConfidence: 'low',
			costBasis: 'Order of magnitude: 80–250 t landed per plant at $20k–100k per kg, hardware included. No model has specified it.',
			provisional: true
		},
		{
			id: 'bom-1-9',
			name: 'Cargo Catcher',
			slug: 'cargo-catcher',
			description:
				'Station near Earth–Moon L2 that collects lunar packages arriving at 150–430 m/s. A launch speed error of 1 cm/s moves the arrival point by about 11 km after two days, so it needs a ±50 km zone, steerable packages and retrieval craft, not one net. Built only with the drivers, if demand is large enough (rq-1-53).',
			quantity: 1,
			unit: 'station',
			unitCost: 5 * B,
			totalCost: 5 * B,
			category: 'Infrastructure',
			costMin: 2 * B,
			costMax: 15 * B,
			costConfidence: 'low',
			costBasis: 'Order of magnitude by analogy with bom-1-4 at about a third of its size. Architecture open (rq-1-25).',
			provisional: true
		},
		{
			id: 'bom-2-4',
			name: 'Power Relay Stations',
			slug: 'power-relay-stations',
			description:
				'Stations in geostationary orbit that take laser light from the swarm, turn it into electricity and send it down at 5.8 GHz. About 100 stations of 10 GW: 6.5 km light receiver, ten 1 km transmitters, large radiators, ~120 kt each (82–173) with areal masses from published designs.',
			quantity: 100,
			unit: 'stations',
			unitCost: 27 * B,
			totalCost: 2.7 * T,
			category: 'Power Systems',
			costMin: 0.8 * T,
			costMax: 8 * T,
			costConfidence: 'low',
			costBasis: 'Order of magnitude, first sized for ~8 Mt at $100–1,000 per kg in orbit (middle ~$340); the mass is now ~12 Mt and the price has no source, so the figure was not changed. Made on Earth it would cost $1,200–2,430 per kg in orbit, or $14–29T for 12 Mt (rq-2-37).',
			provisional: true
		},
		{
			id: 'bom-2-5',
			name: 'Ground Receiving Stations',
			slug: 'ground-receiving-stations',
			description:
				'Rectenna fields that turn the 5.8 GHz beam into grid power. The 230 W/m² beam limit sets the size: 4 km across for 1 GW. About 1,000 for 1 TW, some 12,500 km² in all before safety margins.',
			quantity: 1000,
			unit: 'stations',
			unitCost: 3.2 * B,
			totalCost: 3.2 * T,
			category: 'Power Systems',
			costMin: 2 * T,
			costMax: 5 * T,
			costConfidence: 'low',
			costBasis: 'rq-2-20 conclusion: ~1,000 stations at $2–5T in total (geometric middle shown). Three published designs give $0.4–4.1B per station, middle $1.7B (rq-2-37).',
			provisional: true
		}
	]
};

export const PROVISIONAL_ITEMS = Object.values(PROVISIONAL_BOM).flat();
export const isProvisional = (bomId: string) => PROVISIONAL_ITEMS.some((b) => b.id === bomId);
export const provisionalCost = (phaseId: string) => (PROVISIONAL_BOM[phaseId] ?? []).reduce((s, b) => s + b.totalCost, 0);

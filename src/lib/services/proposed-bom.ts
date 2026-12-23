/**
 * BOM items proposed by the December 2026 review (reconciliation/PLAN-2026-12.md).
 *
 * They are NOT consensus items: no model panel has specified them. They are shown in the plan and the
 * explorer marked "proposed" and are never added to phase totals. An item moves into PHASES and
 * bom-data.ts when the panel has assessed it and the owner accepts it.
 *
 * Sizes come from publications/scripts/{power_link,swarm_buildup,lunar_catch}_model.py; costs are
 * order-of-magnitude only. Each has a document at static/content/bom-specs/<phase>/<slug>/proposal.md.
 */
import type { BOMItem } from '$lib/types';

const B = 1e9,
	T = 1e12;

export const PROPOSED_BOM: Record<string, (BOMItem & { slug: string })[]> = {
	'phase-1': [
		{
			id: 'bom-1-8',
			name: 'Lunar Feedstock and Packing Plant',
			slug: 'lunar-feedstock-plant',
			description:
				'Digs regolith at the mass driver, presses and sinters it into banded 100 kg packages and loads the carriers. The mass-driver spec starts at the breech and assumes the packages exist. One plant per driver, ~17,500 t/yr at 20 launches an hour.',
			quantity: 2,
			unit: 'plants',
			unitCost: 6 * B,
			totalCost: 12 * B,
			category: 'Infrastructure',
			costMin: 3 * B,
			costMax: 50 * B,
			costConfidence: 'low',
			costBasis: 'Order of magnitude: 80–250 t landed per plant at $20k–100k per kg, hardware included. No model has specified it.',
			proposed: true
		},
		{
			id: 'bom-1-9',
			name: 'Cargo Catcher',
			slug: 'cargo-catcher',
			description:
				'Station near Earth–Moon L2 that collects lunar packages arriving at 150–430 m/s. A launch speed error of 1 cm/s moves the arrival point by about 11 km after two days, so it needs a ±50 km zone, steerable packages and retrieval craft, not one net.',
			quantity: 1,
			unit: 'station',
			unitCost: 5 * B,
			totalCost: 5 * B,
			category: 'Infrastructure',
			costMin: 2 * B,
			costMax: 15 * B,
			costConfidence: 'low',
			costBasis: 'Order of magnitude by analogy with bom-1-4 at about a third of its size. Architecture open (rq-1-25).',
			proposed: true
		}
	],
	'phase-2': [
		{
			id: 'bom-2-4',
			name: 'Power Relay Stations',
			slug: 'power-relay-stations',
			description:
				'Stations in geostationary orbit that take laser light from the swarm, turn it into electricity and send it down at 5.8 GHz. About 100 stations of 10 GW: 3–4 km light receiver, ten 1 km transmitters, 12 km² of radiating surface, ~60 kt each.',
			quantity: 100,
			unit: 'stations',
			unitCost: 20 * B,
			totalCost: 2 * T,
			category: 'Power Systems',
			costMin: 0.6 * T,
			costMax: 6 * T,
			costConfidence: 'low',
			costBasis: 'Order of magnitude: ~6 Mt at $100–1,000 per kg in orbit. Only affordable if mostly made in space.',
			proposed: true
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
			costBasis: 'rq-2-20 conclusion: ~1,000 stations at $2–5T in total (geometric middle shown).',
			proposed: true
		}
	]
};

export const PROPOSED_ITEMS = Object.values(PROPOSED_BOM).flat();
export const isProposed = (bomId: string) => PROPOSED_ITEMS.some((b) => b.id === bomId);

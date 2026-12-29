/**
 * Results shown where a simulator was found wrong and taken off the site (A-039, A-041, A-046).
 * The old code is in the version history; the last commit that holds it is e49269e.
 * The numbers are copied from the summaries named in `source`, in the dyson-research repository.
 */
export interface ReplacedSimulator {
	title: string;
	/** Last day the simulator was on the site */
	until: string;
	/** What was wrong, as one full sentence */
	fault: string;
	columns: [string, string];
	rows: [string, string][];
	source: string;
}

export const REPLACED_SIMULATORS = {
	swarm: {
		title: 'Spacing and station-keeping: results',
		until: '28 December 2026',
		fault: 'It treated collectors as gas drifting at random: they did not steer and none broke down.',
		columns: ['Question', 'Result'],
		rows: [
			['Distance for one hit in a million units a year', 'about 15 km (5.5–25)'],
			['Distance for one hit in 10,000 a year, the proposed limit', '1 to 1.5 km for single failures'],
			['Distance when a fault strikes a whole cluster', '5 to 7 km; the plan keeps 25 km'],
			['Mean distance that gives 100 days to fetch a dead unit in a small swarm', 'about 60 km'],
			['Steering needed at 0.7 AU', 'about 6 m/s a year (2.5–15)'],
			['Steering by leaning the collector, without propellant', 'enough in half of the cases']
		],
		source: 'publications/data/steering-swarm, swarm-debris, small-swarm'
	},
	coordination: {
		title: 'Coordination of the swarm: results',
		until: '28 December 2026',
		fault: 'It stopped after minutes of the days it should cover, and its overhead was a formula.',
		columns: ['Question', 'Result'],
		rows: [
			['Link for 100 units with a report every 10 seconds', '35 kbps with one round of retries, if a radio locks on within 10 ms'],
			['Length of a coordinator\u2019s shift', '1 hour to 7 days all work'],
			['Largest swarm for each architecture', 'not known; no result supports a limit']
		],
		source: 'publications/data/steering-swarm'
	},
	depots: {
		title: 'Number of depots: results',
		until: '28 December 2026',
		fault: 'It spread depots over a flat disc around the whole Sun, while the swarm is a ring.',
		columns: ['Longest wait for a repair', 'Depots'],
		rows: [
			['30 days', 'about 520 (420–640)'],
			['90 days', 'about 120 (90–150)'],
			['Lowest cost, at an assumed $50 million to 1 billion per depot', 'about 31 (19–74)']
		],
		source: 'publications/data/steering-swarm'
	},
	localProduction: {
		title: 'Local production against launch from Earth: results',
		until: '28 December 2026',
		fault: 'It compared totals at different numbers of units, so its crossover point meant nothing.',
		columns: ['Case', 'Local production becomes cheaper'],
		rows: [
			['As the paper had it', 'in 85% of draws'],
			['Both routes deliver on the same dates', '54%'],
			['Truss at the paper\u2019s own price of $15–30 million', '26%'],
			['Both corrections', '3.5%']
		],
		source: 'publications/data/paper01-recheck'
	},
	tugFleet: {
		title: 'Tugs between an asteroid and the station: results',
		until: '29 December 2026',
		fault: 'It let a tug leave at any time and return within a year or so; real tugs wait for the planets to line up.',
		columns: ['Question', 'Result'],
		rows: [
			['Years between deliveries of one tug, any good asteroid', '5.7 (4.4–6.7)'],
			['The same, asteroid chosen for its launch windows', '4.5 (4.2–5.0)'],
			['Tugs for a steady 1,150 t a year, two in reserve', '31 (24–37), or 25 (22–29) with the chosen asteroid'],
			['Does a smaller load come home more often?', 'No in two of three asteroids tested: windows set the pace, so larger loads pay'],
			['Losses a year', '1% to plan with; satellites show 0.1–1.7%, no large tug has a record']
		],
		source: 'publications/data/tug-windows, loss-causes'
	}
} satisfies Record<string, ReplacedSimulator>;

/** Question pages whose simulator page now shows results */
export const REPLACED_BY_QUESTION: Record<string, keyof typeof REPLACED_SIMULATORS> = {
	'station-keeping-propellant-budget': 'swarm',
	'swarm-collision-probability': 'swarm',
	'propulsion-actuation-authority': 'swarm',
	'swarm-coordination-architecture-scale': 'coordination',
	'cluster-coordinator-duty-cycle': 'coordination',
	'fleet-coordination-scale-constraints': 'coordination',
	'depot-spacing-logistics-architecture': 'depots',
	'isru-manufacturing-transition-point': 'localProduction',
	'fleet-size-vs-vehicle-capacity': 'tugFleet'
};

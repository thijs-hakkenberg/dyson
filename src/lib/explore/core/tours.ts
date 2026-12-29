/**
 * Narrated tours. Every figure in a caption comes from the BOM data, the
 * consensus documents, or a cited physical constant; nothing is invented for
 * the story. Years are derived from the projected timeline so the tours stay
 * consistent if phase durations change.
 */

import { PHASE_0_TOTALS, moneyRange } from '$lib/services/phase-0-bom';
import type { Tour } from './tour.svelte';
import { phaseWindow } from './timeline';
import { TODAY_YEAR } from './state.svelte';
import { PHASES } from '$lib/services/content';
import { formatUSD } from './units';
import { hardwareDistance, nearFieldModel } from './nearfield';
import { QUESTION_DEPENDENCIES } from '$lib/services/critical-path';
import { DECISION_GATES, GATE_RULINGS } from '$lib/services/decision-gates';

/** Camera distance that frames an item's true-scale model in the orrery. */
const hw = (id: string) => hardwareDistance(nearFieldModel(id)!);

/** Phase facts for captions, derived from content.ts and the timeline. */
function phaseFacts(id: string) {
	const p = PHASES.find((x) => x.id === id)!;
	const w = phaseWindow(id)!;
	return {
		items: p.bom.length,
		cost: formatUSD(p.bom.reduce((s, b) => s + b.totalCost, 0)),
		years: Math.round(w.end - w.start),
		start: Math.round(w.start),
		end: Math.round(w.end)
	};
}
const F1 = phaseFacts('phase-1');
const F0 = phaseFacts('phase-0');
const F2 = phaseFacts('phase-2');
const F3A = phaseFacts('phase-3a');
const F3B = phaseFacts('phase-3b');

/** Year at a fraction of a phase's nominal window. */
function at(phaseId: string, f: number): number {
	const w = phaseWindow(phaseId);
	if (!w) throw new Error(`Unknown phase ${phaseId}`);
	return w.start + (w.end - w.start) * f;
}

export const TOURS: Tour[] = [
	{
		id: 'interface',
		title: 'Tour the interface',
		subtitle: 'What every panel, layer and lens shows — 4 min',
		ui: true,
		steps: [
			{
				title: 'The plan, in 3D',
				body: 'This explorer places the whole Dyson swarm plan (every phase, component and open research question) in a live model of the Solar System. Figures come from the **multi-model consensus specs**; where the AI models disagree, every view is shown.',
				duration: 12,
				lens: 'physical',
				workbench: null,
				select: null,
				focus: 'sun',
				year: at('phase-1', 0.5),
				camera: { distance: 2.6, azimuth: 30, polar: 58 }
			},
			{
				title: 'The orrery',
				body: 'Planets, moons and orbits at **true scale and true positions**. **Drag** to orbit, **scroll** to zoom, **click any label** to select it. Most hardware is far smaller than a pixel here, so reticles mark where it is.',
				duration: 12,
				camera: { distance: 1.8, azimuth: 60, polar: 64 }
			},
			{
				title: 'Two clocks',
				body: '**Construction T** is the projected build year you are viewing. **Knowledge T** is today: how many of the research questions are answered and how many decision-gate criteria are met.',
				duration: 11,
				spot: '.clocks'
			},
			{
				title: 'The timeline',
				body: 'Scrub through the centuries of construction, or press **Space** to play. Each bar is a phase at its nominal duration; hatching marks the min–max envelope. The strip at the right end carries on past the build-out into **deep time**, where the Sun’s galactic orbit, and the sky, keep moving.',
				duration: 11,
				spot: '.timeline'
			},
			{
				title: 'Programme telemetry',
				body: 'What exists at the year you are viewing: **committed spend**, power **output** and **consumption**, how much of the Sun’s output the swarm captures (**saturation**), an illustrative **return on investment**, production rates and the fleet by type. Ranges span the model proposals.',
				duration: 13,
				spot: '.telemetry'
			},
			{
				title: 'Layers',
				body: 'The **Layers** panel (key **0**) switches what the orrery draws. Each layer has its own key: **O** orbits, **T** labels, **A** the asteroid population, **D** divergent views, **S** the Milky Way, **P** fades completed phases, and **1–5** each phase.',
				duration: 13,
				layersOpen: true,
				spot: '.layers'
			},
			{
				title: 'Watch a layer change',
				body: 'Divergent views and the near-Earth asteroids switched off: only the consensus baseline remains. Every alternative the models proposed is one key away.',
				duration: 10,
				layersOpen: true,
				layers: { divergence: false, nea: false },
				spot: '.layers'
			},
			{
				title: 'Reading the legend',
				body: 'Below the layers, the **legend** says how sure each thing is: **solid** is observed (real ephemerides, true scale), **translucent** is the projected consensus, **dashed** is a divergent alternative in its model’s colour, **dotted** is a synthetic population.',
				duration: 13,
				layersOpen: true,
				layers: { divergence: true, nea: true },
				spot: '.layers'
			},
			{
				title: 'Inspect anything',
				layersOpen: false,
				body: 'Selecting an item opens the **Inspector**: quantity and cost, operations per unit, where it is placed, the **divergent views** between models, and the research questions it depends on.',
				duration: 13,
				year: at('phase-1', 0.6),
				focus: 'bom-1-4',
				select: 'bom-1-4',
				spot: '.inspector'
			},
			{
				title: 'Fly to the hardware',
				body: 'Items with a single location can be visited at **true scale**: press **Z** (or the button in the Inspector) to fly down to the model, and again to pull back.',
				duration: 12,
				camera: { distance: hw('bom-1-4'), azimuth: 35, polar: 62 }
			},
			{
				title: 'The Workbench',
				body: 'Press **W** to open an item in the **Workbench**. The translucent core is what the models agree on; the dashed **forks** are where they diverge, coloured by priority and leaning toward the models that hold each position.',
				duration: 13,
				workbench: 'bom-1-4',
				spot: '.wbp'
			},
			{
				title: '3D model view',
				body: 'Press **M** for the detailed model, with a metric scale bar. Each model’s own size proposal stands beside it as a dashed **ghost** at true relative scale.',
				duration: 12,
				workbench: 'bom-1-4',
				wbView: 'model',
				spot: '.wbp'
			},
			{
				title: 'Simulation sandboxes',
				body: 'Some items carry a **sandbox**: the project’s own Monte Carlo models, run on each AI model’s proposal with one curve per model. Here: how fast thin-film collectors lose power at **Gemini’s 0.3 AU**, **Claude’s 0.5 AU** and **GPT’s 1 AU**. Change the inputs and re-run.',
				duration: 15,
				workbench: 'bom-1-1',
				sandbox: true,
				spot: '.sbx'
			},
			{
				title: 'Lenses',
				sandbox: false,
				body: 'The same plan, seen seven ways. **Physical** is the orrery you have been in. The next steps visit each of the others briefly.',
				duration: 10,
				workbench: null,
				lens: 'physical',
				select: null,
				focus: 'sun',
				camera: { distance: 2.6 },
				spot: '.lenses'
			},
			{
				title: 'Network',
				body: 'How the swarm talks: link classes with their one-way **light-time**, the shepherd coordinators, and the worst round trip from Earth, which is why the swarm must decide locally.',
				duration: 9,
				lens: 'network',
				spot: '.leftcol > section'
			},
			{
				title: 'Logistics',
				body: '**Mass flow** through each supply chain, from mining to deployment, at the year you are viewing. Each chain runs at the pace of its weakest stage, shown in red.',
				duration: 9,
				lens: 'logistics',
				spot: '.leftcol > section'
			},
			{
				title: 'Knowledge',
				body: 'The **research nebula**: every research question, grouped by phase and technology thread and coloured by status, with the critical path to the decision gates. Click one to read it.',
				duration: 10,
				lens: 'knowledge',
				spot: '.leftcol > section'
			},
			{
				title: 'Gates',
				body: 'The **gate tunnel**: decision gates in order, one arc per readiness criterion, and the technologies projected to arrive too late for their gate.',
				duration: 10,
				lens: 'gates',
				spot: '.leftcol > section'
			},
			{
				title: 'Consensus',
				body: 'The **deliberation chamber**: how Claude, Gemini and GPT argued each question round by round, how they voted, and what they concluded.',
				duration: 10,
				lens: 'consensus',
				spot: '.leftcol > section'
			},
			{
				title: 'Risk',
				body: 'The **highest-risk items**, scored on technology readiness, cost confidence and cost spread, and how earlier model predictions held up against **validation claims**.',
				duration: 10,
				lens: 'risk',
				spot: '.leftcol > section'
			},
			{
				title: 'Tours and shortcuts',
				body: 'Story tours, from *why build a swarm* to phase-by-phase deep dives, are always under **▶ Tours**. Press **⌘K** to jump to anything and **?** for every shortcut.',
				duration: 12,
				lens: 'physical',
				spot: '.tours-btn'
			}
		]
	},
	{
		id: 'why-swarm',
		title: 'Why build a Dyson swarm?',
		subtitle: 'From one planet’s power budget to the Sun’s — 2 min',
		steps: [
			{
				title: 'Earth, today',
				body: 'All of human civilisation runs on about **19 terawatts** of primary power (2023).',
				duration: 7,
				lens: 'physical',
				workbench: null,
				year: TODAY_YEAR,
				focus: 'earth',
				select: 'earth',
				camera: { distance: 0.00035, polar: 75 }
			},
			{
				title: 'The Sun',
				body: 'The Sun radiates **3.8 × 10²⁶ W** without pause — about **20 trillion times** what we use.',
				duration: 8,
				focus: 'sun',
				select: null,
				camera: { distance: 0.035, polar: 80 }
			},
			{
				title: 'Almost all of it escapes',
				body: 'Earth intercepts less than **one two-billionth** of that output. The rest streams past every planet into deep space.',
				duration: 8,
				focus: 'sun',
				camera: { distance: 2.6, polar: 62 }
			},
			{
				title: 'A swarm, not a shell',
				body: 'A Dyson swarm captures more of it with **independent collectors on their own orbits** — no rigid shell. Phase 1 places the first **1,000**.',
				duration: 9,
				year: { to: at('phase-1', 0.95), over: 5 },
				layers: { divergence: false },
				camera: { distance: 2.2, polar: 58 }
			},
			{
				title: 'Scaling up',
				body: 'Phase 2 grows to **100,000 collector satellites** between 0.5 and 0.8 AU, built largely from asteroid material.',
				duration: 9,
				year: { to: at('phase-2', 0.98), over: 5 },
				camera: { distance: 2.0, polar: 55 }
			},
			{
				title: 'Thinking with starlight',
				body: 'Later, nested **Matrioshka** shells turn sunlight into computation, each layer running on the waste heat of the one inside. How many shells, and where, is still an open question.',
				duration: 10,
				year: { to: at('phase-3a', 0.85), over: 6 },
				camera: { distance: 70, polar: 60 }
			},
			{
				title: 'Moving the Sun',
				body: 'A **stellar engine** — a vast mirror and a thermonuclear jet — would push on the Sun itself. The telemetry panel tracks it: power, compute, thrust, even the Sun’s Δv.',
				duration: 10,
				camera: { distance: 3, polar: 70 }
			},
			{
				title: 'Projections, with their doubts showing',
				body: 'Everything here is generated from **33 bill-of-materials items**, each proposed independently by three AI models. Where they disagree you’ll see **dashed ghosts** in each model’s colour. Explore freely, or continue with the next chapter.',
				duration: 12,
				layers: { divergence: true }
			}
		]
	},
	{
		id: 'asteroid-to-swarm',
		title: 'From asteroid to swarm',
		subtitle: 'Phase 0 → 1, and where the models disagree — 2 min',
		steps: [
			{
				title: 'It starts with rocks',
				body: 'These points are a **synthetic population** of 2,000 near-Earth asteroids, ranked by mining value. Phase 0 begins here.',
				duration: 8,
				lens: 'physical',
				workbench: null,
				year: at('phase-0', 0.01),
				focus: 'sun',
				select: null,
				layers: { nea: true },
				camera: { distance: 2.6, polar: 60 }
			},
			{
				title: 'Prospecting',
				body: 'First Phase 0 has to find a target. The re-assessment replaced the small-prospector fleet with a **remote survey plus electric-propulsion rendezvous scouts** that sample candidates: 4–10 across the models.',
				duration: 8,
				year: { to: at('phase-0', 0.3), over: 3 },
				focus: 'bom-0-1',
				select: 'bom-0-1'
			},
			{
				title: 'Mining',
				body: 'Tether-powered **mining robots** work the target, each excavating **2–5 tonnes per hour**. How many is open: Claude 8 plus 4 replacements, Gemini 20, GPT 6 plus 6.',
				duration: 8,
				year: { to: at('phase-0', 0.6), over: 3 },
				focus: 'bom-0-2',
				select: 'bom-0-2'
			},
			{
				title: 'Processing at the asteroid',
				body: 'Ore is no longer shipped to a central station. All three models put the **plant at the target asteroid** and ship product: **0.6–2.5 kt a year of iron-nickel**. The dashed marker is Claude’s alternative, a central station near SEL1 fed with concentrate.',
				duration: 9,
				year: { to: at('phase-0', 0.8), over: 3 },
				focus: 'bom-0-3',
				select: 'bom-0-3',
				layers: { divergence: true }
			},
			{
				title: 'The assembly node',
				body: 'MW-class tugs carry the metal to the **delivery node at SEL1** (interim, D-04), where the Phase 1 assembly node builds collectors.',
				duration: 8,
				year: { to: at('phase-1', 0.3), over: 4 },
				focus: 'bom-1-4',
				select: 'bom-1-4'
			},
			{
				title: '1,000 collectors — but where?',
				body: 'By the end of Phase 1, **1,000 collectors** orbit at 1 AU. The models don’t agree: the dashed rings are **Claude’s 0.5 AU** and **Gemini’s 0.3 AU** alternatives.',
				duration: 10,
				year: { to: at('phase-1', 0.95), over: 4 },
				focus: 'sun',
				select: 'bom-1-1',
				camera: { distance: 2.4, polar: 55 }
			},
			{
				title: 'Inside one item',
				body: 'Fly into the collector. The **core** is what all models agree on; each **satellite** is one model’s full specification.',
				duration: 9,
				workbench: 'bom-1-1',
				wbSelection: null
			},
			{
				title: 'Where they split',
				body: 'Each **fork** is a disagreement. The biggest is unit size: from GPT’s **40 m² tiles** to Claude’s **10,000 m² sails**. Divergent views are **preserved, not resolved**.',
				duration: 11,
				wbSelection: 'unit-size-power-class'
			},
			{
				title: 'The split, at true scale',
				body: 'Switch to the **3D model**. The ghosts stand at true relative scale: GPT’s **6 m tile**, Gemini’s **100 m hex sail**, Claude’s **100 m square**. The solid model is their geometric mean — no consensus size exists, and the panel says so.',
				duration: 12,
				wbView: 'model',
				camera: { azimuth: 35, polar: 62 }
			},
			{
				title: 'Research decides',
				body: 'Research questions settle these forks. Open the **Knowledge** lens to see what’s answered — and what’s still open.',
				duration: 10,
				wbSelection: null
			}
		]
	},
	{
		id: 'hardware',
		title: 'The hardware, up close',
		subtitle: 'From a 100 kg prospector to a 300 km jet — 3 min',
		steps: [
			{
				title: 'The hardware, up close',
				body: 'Every BOM item has a **3D model** built from its specification. Solid is the main model; dashed **ghosts** are the other models’ proposals at true relative scale. Press **M** in the Workbench any time.',
				duration: 10,
				workbench: 'bom-0-1',
				wbView: 'model',
				camera: { azimuth: 35, polar: 62 }
			},
			{
				title: 'Prospector · 100 kg',
				body: 'A **prospecting satellite**: 0.8 × 0.8 × 1.2 m bus, 5 m across with its 6.5 m² GaAs wings. Thirty-two of them survey near-Earth asteroids.',
				duration: 10,
				camera: { azimuth: 60, polar: 60 }
			},
			{
				title: 'Mining robot · 3 t',
				body: 'A **mining robot** anchors itself to the asteroid and digs with dual counter-rotating bucket wheels, 2–5 t an hour, under a dust shroud.',
				duration: 10,
				workbench: 'bom-0-2',
				wbView: 'model',
				camera: { azimuth: 40, polar: 62 }
			},
			{
				title: 'Ore hauler · 65 m',
				body: 'A **transport vehicle**: 200 t ore container up front, propellant tanks, 45 m solar wings and an electric propulsion cluster for 6–10 km/s round trips.',
				duration: 10,
				workbench: 'bom-0-4',
				wbView: 'model',
				camera: { azimuth: 55, polar: 64 }
			},
			{
				title: 'Assembly node · 18–340 m',
				body: 'The **assembly node** is where the models differ most in scale: a **19×** spread between GPT’s truss and Claude’s six-petal hub.',
				duration: 11,
				workbench: 'bom-1-4',
				wbView: 'model',
				camera: { azimuth: 40, polar: 64 }
			},
			{
				title: 'Mass driver · up to 3.4 km',
				body: 'A **lunar mass driver** throws cargo to L1 at 2.4 km/s. The ghosts mark the short, high-g and long, low-g ends of the track range.',
				duration: 10,
				workbench: 'bom-1-5',
				wbView: 'model',
				camera: { azimuth: 25, polar: 70 }
			},
			{
				title: 'Collector · 5,000 m² to 1 km²',
				body: 'A Phase 2 **collector satellite**. One design, three sizes, a **200×** spread in area and nearly **4,000×** in mass. These are kept as divergent views, not averaged away.',
				duration: 11,
				workbench: 'bom-2-1',
				wbView: 'model',
				camera: { azimuth: 30, polar: 58 }
			},
			{
				title: 'Factory that copies itself',
				body: 'A **manufacturing node**: ~2,400 t with a solar furnace, refinery bays and 12,000 m² of radiators. GPT’s 100 t seed node stands beside it, shown larger than true scale and flagged.',
				duration: 11,
				workbench: 'bom-2-3',
				wbView: 'model',
				camera: { azimuth: 35, polar: 64 }
			},
			{
				title: 'Compute tile · ~5 m',
				body: 'The building block of the **Matrioshka Brain**: a tile with a harvester on the sun side, a radiator on the back and optical links at the edges. 10¹² of them.',
				duration: 10,
				workbench: 'bom-3a-1',
				wbView: 'model',
				camera: { azimuth: 30, polar: 55 }
			},
			{
				title: 'Shell crawler · 2 m',
				body: 'Gemini’s **Weaver**, a six-legged electro-adhesive crawler, places tiles. Beside it, the heavy tugs both models add (envelopes estimated from mass) and GPT’s 0.2–2 kg patch microbots.',
				duration: 11,
				workbench: 'bom-3a-8',
				wbView: 'model',
				camera: { azimuth: 45, polar: 62 }
			},
			{
				title: 'Lifting the Sun · 50–500 km',
				body: 'A **mass-lifting station**: a stack of superconducting coils at 10–60 T drawing a plasma column off the Sun. Coil sizes run from 50 km (GPT) to a 500 km aperture (Gemini).',
				duration: 11,
				workbench: 'bom-3b-4',
				wbView: 'model',
				camera: { azimuth: 30, polar: 70 }
			},
			{
				title: 'The jet · 5–300 km',
				body: 'The **thermonuclear jet**: a magnetic nozzle, kilometres wide, that pushes the Sun. The largest single machines in the project.',
				duration: 11,
				workbench: 'bom-3b-2',
				wbView: 'model',
				camera: { azimuth: 30, polar: 66 }
			},
			{
				title: 'Back to the consensus',
				body: 'Every model is linked to its source spec. Switch back to **Consensus** to see where these designs agree and where they fork.',
				duration: 10,
				wbView: 'consensus'
			},
			{
				title: 'In place, at true scale',
				body: 'The same models live in the orrery. This is the **assembly node** at Sun–Earth L1, drawn at its real size and lit by the Sun. Select any located item and press **Z** to fly down to it.',
				duration: 11,
				workbench: null,
				year: at('phase-1', 0.5),
				focus: 'bom-1-4',
				select: 'bom-1-4',
				camera: { distance: hw('bom-1-4'), azimuth: 35, polar: 62 }
			},
			{
				title: 'And pull back',
				body: 'From a couple of hundred metres out to 7.5 million km: at orbital scale the node is far below a pixel, so the reticle marks where it is.',
				duration: 10,
				camera: { distance: 0.05 }
			}
		]
	},
	{
		id: 'phase-1',
		title: 'Phase 1 in depth',
		subtitle: 'Seven BOM items that build the first swarm — 3 min',
		steps: [
			{
				title: 'Phase 1 · Initial swarm deployment',
				body: `${F1.items} bill-of-materials items, about **${F1.cost}** and **~${F1.years} years** (nominal) to put the first collectors in orbit. Here is how they fit together.`,
				duration: 9,
				lens: 'physical',
				workbench: null,
				year: at('phase-1', 0.02),
				focus: 'sun',
				select: 'phase-1',
				layers: { divergence: true },
				camera: { distance: 2.4, polar: 60 }
			},
			{
				title: 'The assembly node',
				body: 'First comes the **assembly node**: a modular hub of 120–450 t with 1.5–2 MW of power and 4–8 robot arms. It is shown at Sun–Earth L1 (Claude’s choice); Gemini prefers Mercury’s L1, GPT a 0.7–1.0 AU orbit.',
				duration: 11,
				year: { to: at('phase-1', 0.12), over: 3 },
				focus: 'bom-1-4',
				select: 'bom-1-4'
			},
			{
				title: 'Orbital tugs',
				body: '**20 orbital tugs** — 50 kW solar-electric craft with Hall thrusters — haul 2–8 t payloads to the node. In this phase the cargo comes from Earth.',
				duration: 9,
				year: { to: at('phase-1', 0.3), over: 3 },
				focus: 'earth',
				select: 'bom-1-6',
				camera: { distance: 0.02, polar: 60 }
			},
			{
				title: 'Assembly robots',
				body: 'At the node, **assembly robots** in specialised classes — heavy manipulators down to ±0.1 mm precision assemblers — build the collectors. How many are needed is wide open: the BOM lists 50, Claude 350, Gemini 10,000 a month at full rate.',
				duration: 11,
				focus: 'bom-1-3',
				select: 'bom-1-3'
			},
			{
				title: 'Collectors roll out',
				body: 'Finished **collector units** are released at 1 AU, at 1–1.7 MW of collecting capacity per month. The consensus: start at 1 AU to limit thermal and radiation risk, move inward in Phase 2.',
				duration: 11,
				year: { to: at('phase-1', 0.6), over: 4 },
				focus: 'sun',
				select: 'bom-1-1',
				camera: { distance: 2.2, polar: 58 }
			},
			{
				title: 'PV blanket arrays',
				body: 'Each collector carries **PV blankets**: 35–50 g/m² thin film, unrolled by spin or booms, 15–28% efficient, with segment-level fault isolation so a hit dims a patch, not the unit.',
				duration: 10,
				select: 'bom-1-2'
			},
			{
				title: 'Swarm control',
				body: 'The **swarm control system** ties it together: node → cluster → swarm authority, 1550 nm laser links, under 20 W of control power per satellite. Even the swarm’s size is disputed — 1,000 (GPT) or 10,000 (Claude, Gemini).',
				duration: 11,
				select: 'bom-1-7'
			},
			{
				title: 'End of Phase 1',
				body: 'By the end of the phase the telemetry panel shows the result: spend, power, production and fleet counts, all derived from these items.',
				duration: 9,
				year: { to: at('phase-1', 0.99), over: 4 },
				select: null,
				camera: { distance: 2.6, polar: 60 }
			},
			{
				title: 'The node, up close',
				body: 'The assembly node as a model: truss spine, process modules, radiators and a solar furnace. Beside it, the three proposals at true scale — GPT’s **18 m** truss, Gemini’s **120 m** spine, Claude’s **340 m** six-petal hub, a **19×** spread.',
				duration: 12,
				workbench: 'bom-1-4',
				wbView: 'model',
				camera: { azimuth: 40, polar: 64 }
			},
			{
				title: 'Inside the node',
				body: 'Fly into the assembly node. Six forks mark where the models split — starting with **where to put it**.',
				duration: 10,
				workbench: 'bom-1-4',
				wbView: 'consensus',
				wbSelection: 'orbital-location'
			},
			{
				title: 'Nuclear or solar?',
				body: 'Claude proposes **four 500 kW Kilopower-derived reactors**; Gemini solar PV plus concentrators near Mercury; GPT **1.5 MW of solar PV** at 1 AU. All three positions are kept on record.',
				duration: 11,
				wbSelection: 'primary-power-source'
			},
			{
				title: 'What would settle it',
				body: 'Phase 1 has **51 research questions** behind these choices. The Knowledge lens shows which are answered — and lights up the ones behind the node.',
				duration: 11,
				workbench: null,
				lens: 'knowledge',
				select: 'bom-1-4'
			}
		]
	},
	{
		id: 'phase-0',
		title: 'Phase 0 in depth',
		subtitle: 'Space resource processing: the industrial base — 2½ min',
		steps: [
			{
				title: 'Phase 0 · Space resource processing',
				body: `${F0.items} items: **0A ${moneyRange(PHASE_0_TOTALS.a)}** committed, **${moneyRange(PHASE_0_TOTALS.all)}** if production (0B) is exercised; ~${F0.years} years (start year assumed). Before any collector flies, the project needs an industry in space — or proof that it cannot have one.`,
				duration: 9,
				lens: 'physical',
				workbench: null,
				year: at('phase-0', 0.02),
				focus: 'sun',
				select: 'phase-0',
				layers: { nea: true, divergence: true },
				camera: { distance: 2.4, polar: 60 }
			},
			{
				title: 'Prospecting satellites',
				body: '**6 rendezvous scouts** of about 500 kg (4–8 authorised), each sampling one asteroid below the surface and assaying how much metal can actually be recovered. Remote spectra alone cannot pass the target gate.',
				duration: 10,
				year: { to: at('phase-0', 0.25), over: 3 },
				focus: 'bom-0-1',
				select: 'bom-0-1'
			},
			{
				title: 'Mining robots',
				body: '**Tether-powered robots** of 2.65–3.4 t: two pathfinders in 0A, then about 6 active plus reserves and replacements in 0B. Anchoring in rubble (≥200 N sustained) is the first risk to retire; the mobility concept is still a fork.',
				duration: 10,
				year: { to: at('phase-0', 0.5), over: 3 },
				focus: 'bom-0-2',
				select: 'bom-0-2'
			},
			{
				title: 'Transport vehicles',
				body: '**MW-class cargo tugs**, about 1.2–2.0 MWe to the thrusters, 10–18 in all (Claude 12, Gemini 15, GPT 14), bought 2–4 at a time. No propellant is selected yet; iodine is the costed reference, argon the alternate (D-05, interim).',
				duration: 10,
				select: 'bom-0-4'
			},
			{
				title: 'The processing plant',
				body: 'Beneficiation and primary processing at the target asteroid, **iron-nickel only**: 1.0–1.3 kt/yr from three trains, 250–400 t delivered, 0.6–2.5 MWe. Carbonyl or melt is chosen in 0A.',
				duration: 10,
				year: { to: at('phase-0', 0.8), over: 3 },
				focus: 'bom-0-3',
				select: 'bom-0-3'
			},
			{
				title: 'Power and propellant',
				body: 'Site power is **2–8 MW** at the asteroid (about 4 MW for 1.3 kt/yr), built from 200–500 kW modules; tug arrays count with the tugs. There is no propellant production: iodine is imported, and **water is a 10–30 t/yr pilot**, only if the target is C-type (D-05, interim).',
				duration: 10,
				focus: 'earth',
				select: 'bom-0-6',
				camera: { distance: 0.03, polar: 65 }
			},
			{
				title: 'The plant, up close',
				body: 'The plant at the asteroid is **three process trains** of about 0.6 kt/yr each, with 1,000–2,000 m² of radiators and 0.6–2.5 MWe. Its design driver is the waste: 10–20 kt/yr of tailings, handled enclosed.',
				duration: 12,
				workbench: 'bom-0-3',
				wbView: 'model',
				camera: { azimuth: 30, polar: 66 }
			},
			{
				title: 'Where the processing happens',
				body: 'The models still split on the **metallurgy route**: Claude baselines no-melt carbonyl refining, Gemini and GPT rotating melt cartridges. Both routes go to TRL 4–5 in 0A and one is chosen at a Route Selection Review. Silicon is deferred, and Phase 0 is uncrewed.',
				duration: 10,
				workbench: 'bom-0-3',
				wbView: 'consensus',
				wbSelection: 'primary-process-route'
			},
			{
				title: 'The open questions',
				body: `Phase 0 has **${QUESTION_DEPENDENCIES.length} research questions** and ${DECISION_GATES.length} decision gates under D-02, ${GATE_RULINGS.length} gate rulings confirmed and the rest waiting on evidence — the most mature graph in the project. The red artery is its critical path.`,
				duration: 11,
				workbench: null,
				lens: 'knowledge',
				select: null
			}
		]
	},
	{
		id: 'phase-2',
		title: 'Phase 2 in depth',
		subtitle: 'From a thousand collectors to a hundred thousand — 2 min',
		steps: [
			{
				title: 'Phase 2 · Swarm expansion',
				body: `${F2.items} items, **${F2.cost}**, ~${F2.years} years (${F2.start}–${F2.end}, nominal). The swarm grows a hundredfold.`,
				duration: 9,
				lens: 'physical',
				workbench: null,
				year: at('phase-2', 0.02),
				focus: 'sun',
				select: 'phase-2',
				layers: { divergence: true },
				camera: { distance: 2.2, polar: 58 }
			},
			{
				title: 'Self-replicating factories',
				body: '**5 manufacturing nodes** of ~2,400 t each aim to copy themselves every **18–24 months** with 90–94% of their mass from local material, turning out 10–25 t of metal a day. Our own estimate is 19 months with nearly all their time spent on it; no machine has shown it.',
				duration: 11,
				year: { to: at('phase-2', 0.3), over: 4 },
				select: 'bom-2-3'
			},
			{
				title: 'Mass drivers on the Moon',
				body: 'The plan builds these **only if demand is large enough**: about 50 kilotonnes a year for 15 years. Then feedstock leaves the Moon on **mass drivers**: coilguns with 650 m–3.4 km tracks, accelerating cargo at 100–1,000 g. How often they fire is disputed — from 5 launches an hour (Claude) to 6 a minute (Gemini).',
				duration: 13,
				year: { to: at('phase-2', 0.35), over: 3 },
				focus: 'bom-1-5',
				select: 'bom-1-5',
				camera: { distance: 0.004, polar: 65 }
			},
			{
				title: 'Mass driver, at scale',
				body: 'A lunar **mass driver**: coil segments on a track **650 m–3.4 km** long, capacitor banks and a solar field alongside. Short track at 1,000 g, long track at 100 g.',
				duration: 11,
				workbench: 'bom-1-5',
				wbView: 'model',
				camera: { azimuth: 25, polar: 70 }
			},
			{
				title: 'Collector satellites',
				body: '**100,000 satellites** of 1,000–5,000 m² thin film, 25–42% efficient, at 0.5–0.8 AU. The recommended start is GPT’s 5,000 m² class at ~1.3 MW each.',
				duration: 11,
				year: { to: at('phase-2', 0.75), over: 5 },
				workbench: null,
				focus: 'sun',
				select: 'bom-2-1',
				camera: { distance: 1.8, polar: 55 }
			},
			{
				title: 'Earlier phases recede',
				body: 'Phase 1 hardware fades as Phase 2 takes over, so the new swarm stays readable. Select any earlier item to bring its phase back.',
				duration: 9,
				select: null
			},
			{
				title: 'Maintenance drones',
				body: '**5,000 drones** keep the swarm alive: 14–52 kg inspectors and 180–320 kg servicers working out of regional depots.',
				duration: 10,
				select: 'bom-2-2'
			},
			{
				title: 'A collector, at scale',
				body: 'The Phase 2 collector spans a **200× range** in area: GPT’s **5,000 m²** panel beside **1 km** sails from Claude and Gemini. The ghosts are drawn true to scale; the mass gap is wider still, **225 kg to 850 t**.',
				duration: 12,
				year: { to: at('phase-2', 0.98), over: 3 },
				workbench: 'bom-2-1',
				wbView: 'model',
				camera: { azimuth: 30, polar: 58 }
			},
			{
				title: 'Inside a collector',
				body: 'The collector’s forks: where to orbit, how to convert power, how big each unit should be — from a **5,000 m²** panel to a **1 km²** sail.',
				duration: 11,
				workbench: 'bom-2-1',
				wbView: 'consensus',
				wbSelection: 'unit-scale'
			},
			{
				title: 'Simulated: radiation at each orbit',
				body: 'Where the collectors orbit changes how long they last. The sandbox runs the project’s **radiation-degradation Monte Carlo** at each model’s proposed orbit: Gemini 0.3 AU, Claude 0.5 AU, GPT 1 AU.',
				duration: 14,
				workbench: 'bom-2-1',
				wbSelection: null,
				sandbox: true
			},
			{
				title: 'What Phase 2 still needs to know',
				body: '**32 research questions** sit behind Phase 2 — most still open.',
				duration: 10,
				workbench: null,
				lens: 'knowledge',
				select: 'bom-2-1'
			}
		]
	},
	{
		id: 'phase-3a',
		title: 'Matrioshka Brain in depth',
		subtitle: 'Nested shells that compute with starlight — 2½ min',
		steps: [
			{
				title: 'Phase 3a · Matrioshka Brain',
				body: `${F3A.items} items, **${F3A.cost}**, ~${F3A.years} years. Phase 2 and earlier fade back so the shells are visible.`,
				duration: 9,
				lens: 'physical',
				workbench: null,
				year: at('phase-3a', 0.05),
				focus: 'sun',
				select: 'phase-3a',
				layers: { divergence: true, fade: true },
				camera: { distance: 70, polar: 62 }
			},
			{
				title: 'A temperature ladder',
				body: 'Shells step down from **800–1200 K** to **10–20 K**. Each one runs on the infrared waste heat of the shell inside it. Colours below 1000 K are **false colour**.',
				duration: 11,
				year: { to: at('phase-3a', 0.5), over: 6 },
				select: 'bom-3a-3',
				camera: { distance: 32, polar: 58 }
			},
			{
				title: 'Computational tiles',
				body: '**10¹² hexagonal tiles**, each a stack: energy harvester → heat spreader → compute → spectrally tuned radiator. 25–60 PFLOPS per tile.',
				duration: 11,
				select: 'bom-3a-1',
				camera: { distance: 8, polar: 60 }
			},
			{
				title: 'Foundries that copy themselves',
				body: '**1,000 seed foundries** of ~50,000 t, ≥96% built from local material, each producing a daughter every **12–18 months**.',
				duration: 11,
				year: { to: at('phase-3a', 0.7), over: 4 },
				select: 'bom-3a-4',
				camera: { distance: 9, polar: 60 }
			},
			{
				title: 'Light between layers',
				body: 'Shells talk over a **1550 nm** optical backbone: tile-embedded transceivers, sector routers, and ~500 kg trunk relays with 1 m apertures.',
				duration: 10,
				select: 'bom-3a-2'
			},
			{
				title: 'Compute, live',
				body: 'The telemetry panel now tracks **Matrioshka compute** in FLOPS alongside power. Its range spans the models’ tile designs.',
				duration: 9,
				year: { to: at('phase-3a', 0.95), over: 4 },
				select: null,
				camera: { distance: 70, polar: 62 }
			},
			{
				title: 'Where the shells really are',
				body: 'Shell radii and count are **unresolved**: the dashed rings are Gemini’s and GPT’s alternatives to the baseline five shells.',
				duration: 10,
				select: 'bom-3a-1'
			},
			{
				title: 'A tile, up close',
				body: 'One **computational tile**: sun-side harvester, compute layer, radiator face, optical links on every edge. Gemini’s 16 m² hexagon, GPT’s 10 m² CST-10 and Claude’s 50 m² membrane stand beside it.',
				duration: 11,
				workbench: 'bom-3a-1',
				wbView: 'model',
				camera: { azimuth: 30, polar: 55 }
			},
			{
				title: 'A foundry, up close',
				body: 'A **self-replicating foundry**: ~50,000 t, with 250,000–600,000 m² of membrane radiators at 450–600 K. Its size is the one thing both detailed specs agree on.',
				duration: 11,
				workbench: 'bom-3a-4',
				wbView: 'model',
				camera: { azimuth: 35, polar: 64 }
			},
			{
				title: 'Inside a foundry',
				body: 'The foundry’s forks: how to make chips in space, how to damp vibration, how to power it and shed its heat.',
				duration: 11,
				workbench: 'bom-3a-4',
				wbView: 'consensus',
				wbSelection: 'semiconductor-fabrication-strategy'
			},
			{
				title: 'Simulated: how fast it copies itself',
				body: 'The sandbox takes each model’s own copy time, Claude 18 months, Gemini 14, GPT 12, and lets factories **fail and wear out**. Growth then takes years longer. No machine has shown any of these copy times yet.',
				duration: 14,
				workbench: 'bom-3a-4',
				wbSelection: null,
				sandbox: true
			}
		]
	},
	{
		id: 'phase-3b',
		title: 'Stellar Engine in depth',
		subtitle: 'Turning the Sun into a rocket, and beyond — 3½ min',
		steps: [
			{
				title: 'Phase 3b · Stellar engine',
				body: `${F3B.items} items, **${F3B.cost}**, built in parallel with the Matrioshka Brain. The aim: push the whole Solar System.`,
				duration: 9,
				lens: 'physical',
				workbench: null,
				year: at('phase-3b', 0.05),
				focus: 'sun',
				select: 'phase-3b',
				layers: { divergence: true, fade: true },
				camera: { distance: 3, polar: 70 }
			},
			{
				title: 'The Shkadov mirror',
				body: 'A cap of **independent reflective statites** (R ≥ 0.95) bounces sunlight back on one side. The imbalance yields **10¹⁷–10¹⁸ N** — a backup, always-on thrust.',
				duration: 11,
				year: { to: at('phase-3b', 0.4), over: 5 },
				select: 'bom-3b-1',
				camera: { distance: 0.6, polar: 72 }
			},
			{
				title: 'Lifting the Sun’s own mass',
				body: '**Mass-lifting stations** close to the Sun draw plasma off its surface magnetically. How close is a fork: from 3–5 solar radii (Claude) to 0.05 AU (Gemini).',
				duration: 11,
				select: 'bom-3b-4',
				camera: { distance: 0.35, polar: 70 }
			},
			{
				title: 'Sorting the fuel',
				body: '**Helium separation plants** split the lifted stream: hydrogen returns to the Sun, helium becomes exhaust. Their power draw is disputed — petawatts to exawatts.',
				duration: 10,
				select: 'bom-3b-5'
			},
			{
				title: 'Accelerators and the jet',
				body: 'Electromagnetic accelerators drive the helium to **~0.01c (3,000 km/s)**; the thermonuclear jet adds ~**3×10¹⁸ N**.',
				duration: 11,
				year: { to: at('phase-3b', 0.9), over: 5 },
				select: 'bom-3b-2',
				camera: { distance: 3, polar: 65 }
			},
			{
				title: 'Thrust, live',
				body: 'The telemetry panel shows total thrust, the Sun’s acceleration, and the **Δv and distance** it has gained. Tiny per year, decisive over millennia.',
				duration: 10,
				select: null
			},
			{
				title: 'Keeping it pointed',
				body: '**Thrust stabilisation** keeps the vector true to microradians, using quasar astrometry and pulsar timing as reference.',
				duration: 10,
				select: 'bom-3b-8'
			},
			{
				title: 'The jet, up close',
				body: 'A **thermonuclear jet** module: a magnetic throat, superconducting nozzle coils and a plasma plume. Gemini’s **5 km** “Torch”, Claude’s **50–90 km** module, GPT’s nozzle up to **300 km** — ghosts beyond the frame are shown smaller and flagged.',
				duration: 12,
				workbench: 'bom-3b-2',
				wbView: 'model',
				camera: { azimuth: 30, polar: 66 }
			},
			{
				title: 'A mirror statite',
				body: 'One **Shkadov statite**: reflective film held where light pressure balances gravity. Element size spans **100×** — 10 km tiles, 100 km hexagons, 1,000 km segments.',
				duration: 11,
				workbench: 'bom-3b-1',
				wbView: 'model',
				camera: { azimuth: 30, polar: 55 }
			},
			{
				title: 'The biggest open choice',
				body: 'Inside the mirror: where to put it. Claude and Gemini say **0.1 AU**, GPT **1 AU** — a decision that reshapes area, mass and heat.',
				duration: 11,
				workbench: 'bom-3b-1',
				wbView: 'consensus',
				wbSelection: 'standoff-distance-heliocentric-radius'
			},
			{
				title: 'Simulated: the standoff trade',
				body: 'The sandbox sweeps the mirror’s standoff from 0.1 to 2 AU and shows what each choice means for **thrust, temperature and mass**, with the models’ proposals marked.',
				duration: 14,
				workbench: 'bom-3b-1',
				wbSelection: null,
				sandbox: true
			},
			{
				title: 'The power problem',
				body: 'Something doesn’t add up. The **helium separation plants** alone draw **1.5–3 PW**; at full build-out the swarm generates ~8 PW, and the Matrioshka tiles use all of theirs. No BOM item supplies the gap (**CI-24**). The swarm also never nears saturation: about **2×10⁻¹¹** of the Sun’s output (**CI-25**).',
				duration: 15,
				workbench: null,
				year: { to: at('phase-3b', 1), over: 4 },
				select: null,
				focus: 'sun',
				camera: { distance: 3, polar: 65 },
				spot: '.telemetry'
			},
			{
				title: 'Beyond the build-out',
				body: 'The construction timeline ends, but the engine keeps pushing. Playback now runs on in **deep time**: the sky turns as the Sun follows its orbit around the galaxy, nudged off course by the engine. Toggle the engine in the telemetry’s deep-time panel to compare.',
				duration: 16,
				deep: { to: 60, over: 14 },
				layers: { sky: true },
				camera: { distance: 3.5, polar: 80 },
				spot: '.timeline'
			}
		]
	}
];

export function getTour(id: string | null | undefined): Tour | undefined {
	return TOURS.find((t) => t.id === id);
}

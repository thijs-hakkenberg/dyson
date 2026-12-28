# Consensus issues found while building the explorer

Inconsistencies, gaps and ambiguities in the BOM specs / consensus documents
that surfaced while turning them into numbers for the 3D explorer. Logged for
later assessment — **not resolved here**. Divergent model views are expected
and are not issues by themselves; these entries are places where a figure is
internally inconsistent, missing, or can't be mapped onto the BOM.

Each entry notes how the explorer currently handles it (see
`core/metrics.ts`, `core/placements.ts`).

Status: `open` until assessed.

---

## Internal inconsistencies

### CI-01 · Jet engine thrust vs. stated solar acceleration — `bom-3b-2` · open
`phase-3b/thermonuclear-jet-engine/consensus.md` gives ~3×10¹⁸ N with
"~10⁻⁹ m/s² net solar acceleration". With F = M☉·a, 3×10¹⁸ N / 1.989×10³⁰ kg
≈ 1.5×10⁻¹² m/s² — about three orders of magnitude below the stated
acceleration. Either the thrust or the acceleration figure is off (or the
acceleration refers to something else, e.g. a reduced-mass engine-star system).
*Explorer:* uses the thrust figure and derives a = F/M☉ (~1.7×10⁻¹² m/s² at
full build-out).

### CI-02 · Shkadov mirror thrust vs. acceleration — `bom-3b-1` · open (minor)
Consensus: net thrust ~10¹⁷–10¹⁸ N, acceleration ~10⁻¹³–10⁻¹² m/s². F/M☉
gives 5×10⁻¹⁴–5×10⁻¹³ m/s² — same order, ~2× low. Worth a check of which
mass/geometry was assumed.

### CI-03 · Matrioshka shell temperatures misaligned with radii — `phase-3a` · open
`phase-3a/_bom-proposals/consensus.md` (open question 3): Opus "5 layers at
0.5, 1.0, 2.5, 8, and 25 AU (5800 K, 800–1200 K, 200–400 K, 40–80 K,
10–20 K)". 5800 K is the photosphere, not a shell at 0.5 AU, so the
temperature list appears shifted by one relative to the radii.
*Explorer:* interpolates log-log between 1200 K @ 0.5 AU and 20 K @ 25 AU.

### CI-04 · Feedstock pipeline power: per-ship vs. total — `bom-3a-6` · open
Ships are 1–10 MW each (10,000 ships in the BOM → 10–100 GW), but the
consensus states total consumption ~2–3 TW. The difference may be non-ship
infrastructure (mass drivers, catcher tugs), but it isn't itemised.
*Explorer:* sums per-ship power only.

### CI-05 · Helium separation total power — `bom-3b-5` · open
Consensus "1.5–3 PW across the full constellation"; Claude's spec is quoted as
"~10¹⁸ W total" (1 EW) for separation, and Gemini 15 PW *per node* (7.5 EW for
500 plants). The stated consensus range doesn't contain the Claude figure.
*Explorer:* base 1.5–3 PW / 500 plants, max = Gemini.

## Found while making the Phase 3 concept films (2026-12-23)

Arithmetic: `node film/concept-check.mjs`.

### CI-54 · No shell temperature in the specification is possible at its distance — `phase-3a` · open
Extends CI-03. Five black shells at 0.5, 1, 2.5, 8 and 25 AU settle at about 594, 410, 255, 143
and 79 K. The specified 800–1200 K needs 0.11–0.24 AU; 40–80 K needs 24–97 AU; 10–20 K needs
390–1,550 AU. Shifting the list by one row does not repair it.
*Film:* shows the calculated temperatures.

### CI-55 · The tile count covers one part in four billion of shell 1 — `bom-3a-1`, `bom-3a-2` · open
10¹² tiles of 16.2 m² against a sphere at 0.5 AU. Covering it takes 32 further doublings and, at
the tile's mass per area, 1.7×10²³ kg: half of Mercury. Shells 2 to 5 would take about 0.1, 0.7, 7
and 73 Earth masses. Either the brain is a sparse swarm or the parts list is a first batch.
*Film:* says so on screen.

### CI-56 · Shell 2 at 1 AU sits on Earth's orbit — `phase-3a` · open
Closed shells at 0.5 AU and 1 AU also end daylight on Earth. No specification mentions it.
*Film:* listed as an open question.

**Update 2026-12-26.** Even 1% inside Earth's orbit takes at least 0.6% of Earth's sunlight, unless units turn edge-on while they pass in front of the Sun (A-050).

### CI-57 · Jet thrust assumes all lifted gas is exhaust — `bom-3b-2`, `bom-3b-5` · open
3×10¹⁸ N is 10¹² kg/s at 0.01 c. The design returns the hydrogen and expels only helium, a quarter
of the mass: about 7.5×10¹⁷ N, close to the most a half-Sun mirror could give (6.4×10¹⁷ N). By the
Gliese 710 flyby in 1.3 million years the Sun would have moved about 2,100 AU instead of 8,500 AU.
*Film:* uses the specified thrust and states this in the footnote.

### CI-58 · The mirrors are too heavy to hover — `bom-3b-1` · open
A perfect flat reflector hovers against solar gravity only below 1.53 g/m², at any distance. The
specifications give 0.5–5 and 6 g/m². Heavier mirrors have to orbit, so they cannot hold a cap.
*Film:* 1.5 g/m².

### CI-59 · The explorer had mirror and jet pushing against each other — `bom-3b-1`, `bom-3b-2` · resolved
Both sat north of the Sun. The mirror sends light south and pushes the Sun north; a jet leaving
northward pushes it south. *Explorer:* the engine now sits south of the Sun and fires south.

### CI-60 · Literature note on Caplan gives an acceleration 2,000× too high — `phase-3b` · open
`stellar-engines-caplan-2019.md` pairs 10¹⁸ N with 10⁻⁹ m/s² (see CI-01); it is 5×10⁻¹³ m/s². Its
values have not been checked against the paper itself.

## BOM ↔ consensus mismatches (quantity / sizing)

### CI-06 · Jet engine module count — `bom-3b-2` · open
Consensus recommends ~10,000 modules at ~3×10¹⁴ N each; content.ts lists
quantity 100 "engine units" at $4B each.
*Explorer:* spreads the consensus system thrust over the BOM quantity.

### CI-07 · Solar wind collector fleet size — `bom-3b-3` · open
Claude: ~2.75 PW recovered per unit, ~55 EW fleet-wide (→ ~20,000 units).
BOM quantity is 10⁷ collector stations.

**Update 2026-12-23.** Verified. Gemini also gives a number, 12,000 units; Claude gives about 19,200. The BOM
is some 500–800 times higher than either.

### CI-08 · Assembly robot count — `bom-1-3` · open
BOM: 50 units. Consensus: Claude 350 robots total for Phase 1; Gemini
10,000 units/month by end of Phase 1.

**Update 2026-12-23.** Put to the panel with CI-10 and CI-22 as P1-F06.

### CI-09 · Phase 3a unit costs implausibly low — `bom-3a-1`, `bom-3a-3`, `bom-3a-7` · open
content.ts: substrate tiles $1.50 each (35–45 kg, 25–60 PFLOPS per the
consensus); radiator $0.000008 / m²; power interface units $0.008 each.
These read as marginal-energy costs at self-replicating scale, but the basis
isn't stated, and they dominate nothing in the total so it's easy to miss.

### CI-10 · Phase 1 collector unit power spans 5000× — `bom-1-1` · open
GPT 10 kW (40 m² at 1 AU), Gemini 44 MW, Claude 52 MW per unit. The
recommendation (~0.5–5 MW tiles) sits between; unit cost is $100M in the BOM.
Divergence is legitimate, but the BOM unit cost implicitly picks a size.
*Explorer:* base = geometric mid of the recommended 0.5–5 MW.

### CI-16 · Prospecting fleet size — `bom-0-1` · resolved (2026-10-21)
`phase-0/prospecting-satellites/consensus.md` (March): "Fleet size of 50 satellites is
appropriate for comprehensive NEA survey". content.ts / BOM: quantity 32.
*Resolution:* the regenerated consensus (2026-10-20) replaces the survey fleet with
SEP rendezvous scouts: a 6-scout reference in a 4–8 authorisation (Gemini's 12 × 250 kg
impactors kept as a divergent view). The BOM now reads 6 from
`reconciliation/phase-0/bom-numbers.yaml`; the explorer places 6.

## Sign / meaning disagreements

### CI-11 · Solar wind collectors: producer or consumer? — `bom-3b-3` · open
Claude: net producer via MHD deceleration (~2.75 PW/unit). Gemini: 45 PW net
*consumption*. GPT: not quantified. This is a divergent view, but the sign
flip means no aggregate can be computed.
*Explorer:* listed as "not summed".

## Missing data

### CI-12 · Missing `divergent-views.yaml` · resolved
No structured divergent views for: `phase-3a/computational-substrate-tiles`,
`phase-3a/inter-layer-power-distribution-network`,
`phase-3a/shell-construction-maintenance-swarm`,
`phase-3b/solar-wind-collectors`. (The inspector fetch 404s for these.)

**Update 2026-12-23.** All four consensus documents have a "Divergent Views" section that
`scripts/lib/divergent-views.js` parses (six topics each), so `query-bom-specs.js --divergent-only`
can make the missing files without a model.

**Resolved 2026-12-24.** The four files exist, made from the consensus texts with the owner's go-ahead. The parser
first credited "Gemini wants X; GPT wants Y" to Gemini alone and read "no Claude specification was provided" as a
view of Claude; both are fixed. There is no Claude view for three of the four items' topics because no Claude
specification went into those syntheses.

### CI-13 · Items without power/throughput figures · open
No consensus power or rate figure for: swarm control (`bom-1-7`), maintenance drones (`bom-2-2`), optical backbone
(`bom-3a-2`), shell construction swarm (`bom-3a-8`), jet engine power,
mass lifting (`bom-3b-4`), EM accelerators (`bom-3b-6`). Mass drivers give
pulse power (120 MW–2.8 GW) but no average.

### CI-14 · Stellar engine geometry unspecified · open
No consensus thrust-axis direction or jet-engine location relative to the
Shkadov cap. *Explorer:* thrust axis = ecliptic north, labelled illustrative.

### CI-15 · Phase 0 start date · open
`content.ts` gives durations but no absolute start. *Explorer:* assumes 2030
(`ASSUMED_PHASE0_START`).
*2026-10-21:* the regenerated consensus dates its milestones as if 0A starts about
2026–27: LEO furnace free-flyer ~2028–29 (bom-0-12), Route Selection Review ~2029/30
(bom-0-3), tug wear test started by 2030 (bom-0-4), KDP-0B slipping to ~2037–38 if
first-pair sampling fails (bom-0-1). Still no stated start; the explorer keeps 2030.
**2026-12-28 (A-009):** a start in 2030 puts KDP-0B at about 2044 (2041–2045). The start itself is for the owner (A-090).

### CI-17 · Transport vehicle fleet size — `bom-0-4` · resolved (2026-10-21)
`phase-0/transport-vehicles/consensus.md` (March): "Fleet of 10 vehicles for initial
operations". content.ts / BOM: quantity 15 ($133M each).
*Resolution:* the regenerated consensus gives 10–18 MW-class tugs (Claude 12, Gemini 15,
GPT 14), 2–4 bought at KDP-0B, at $0.3–0.8B each including arrays. The BOM carries 14
(the range midpoint and GPT's planning case) with the 10–18 range shown.

## Planning data inconsistencies

### CI-18 · Decision gates scheduled before their technologies are ready · resolved (2026-10-20)
`decision-gates.ts` (decision month from Phase 0 start, assumed 2030) combined with
`trl-assessment.ts` (`yearsToTarget` from today) put 6 gate→technology dependencies
after the gate decided (gate-1, gate-3, gate-4, gate-5 against the March 2026 rows).

**Outcome.** D-02 and the WP-A re-baseline replaced the five March gates with decision
*windows* (KDP-0A M0–3 … KDP-0B M72–180), and each criterion now states the TRL it
requires (KDP-0A requires none; internal 0A milestones TRL 4–5; KDP-0B TRL 6). The
Gate Tunnel times each link against that required TRL, not the target. On the panel's
optimistic estimates no dependency is late. On the pessimistic estimates 17 technologies
can slip into the KDP-0B window, T11/T18 into both scout gates, and 12 into the 0A
mid-term review: shown amber ("at risk"). The old six are history (`decision-gates-legacy.ts`).
*Explorer:* red = misses the window even optimistically; amber = pessimistic estimate
lands inside it; grey = the gate names the technology without a TRL requirement.

### CI-19 · TRL assessments cover only 6 of 33 BOM items · partly resolved (2026-10-20)
`trl-assessment.ts` linked technologies to bom-0-2, 0-3, 0-4, 0-5, 0-6 and a few
others; 27 items had no technology readiness or risk-if-fail rating.

**Outcome.** The Phase 0 TRL re-baseline rates 26 critical technologies, and every
Phase 0 BOM item (bom-0-1 … bom-0-7) now has at least one. Phases 1–3b are still
unassessed; their re-baselines follow the phase-by-phase reconciliation.
*Explorer:* Risk lens marks them "unassessed" (grey halo, technology term unknown,
not zero).

### CI-20 · Phase 0 mining capacity is ~12× the station's processing capacity · resolved (2026-10-21)
`phase-0/mining-robots`: 20 robots × 2–5 t/h continuous excavation ≈ 350–880 kt/yr.
`phase-0/material-processing-station`: 50,000 t/yr at full capacity. Either the
mining fleet is oversized, the robots run at a low duty cycle (not stated), or
concentration on board removes ~90% of mass before transport (consensus mentions
"on-board material processing for initial concentration" but gives no ratio).
*Explorer:* Logistics lens shows the station as the ore chain's bottleneck.
*Resolution:* the regenerated consensus sizes the fleet by formula, N_active =
⌈M_exc / measured per-robot output⌉: about 6 active robots at 2.2–4 kt/yr of regolith
(13–24 kt/yr) feed a 3-train plant making 1.0–1.3 kt/yr of Fe-Ni, a ratio set by the
8–18 wt% feed grade. The logistics lens now runs robots → plant → tugs → SEL1 node;
plant or tugs (~1 kt/yr as a fleet) limit it.

### CI-21 · Phase 2 collector areal density spans ~3,800× for similar areas · open
`phase-2/collector-satellites`: Claude 1 km² at **850 t** (850 g/m²), Gemini
0.785 km² at **225 kg** (~0.29 g/m²), GPT 5,000 m² at 2,500 kg (500 g/m²).
Gemini's figure is below a bare 1 µm polyimide film (~1.4 g/m²) before any PV,
wiring or structure; Claude's is heavier than most rigid panels. The consensus
picks GPT's class as the start point but does not comment on the mass figures.
*Explorer:* 3D model view shows the three sizes as ghosts; the panel lists the masses.

**Update 2026-12-23.** Correction: 3,800× is the ratio of the unit masses. Per area it is about 3,000×
(850 against 0.29 g/m²). Put to the panel as P2-F06.

### CI-22 · Assembly node size differs 19× between models · open
`phase-1/assembly-node`: Claude 340 m hexagonal 6-petal hub (40 m core, 150 m
petals), Gemini 120 m linear spine, GPT 18 m truss spine — yet the consensus
gives a single dry-mass range (120–450 t) and a single radiator area range.
No consensus envelope exists. *Explorer:* the solid model uses the geometric
mean (~90 m) and is flagged; the three proposals stand beside it as ghosts.

### CI-23 · Many element sizes have no consensus value · open
For 16 of 30 physical BOM items the consensus quotes per-model dimensions but
no agreed size (e.g. tiles, PV blankets, mass-lifting coils, EM accelerators,
jet modules, Shkadov elements). Element sizes of Phase 3b proposals span 10–200×.
*Explorer:* `core/models.ts` marks these `sizeBasis: 'geomean'` and the panel
flags them; it does not pick a winner.

### CI-24 · Phase 3 loads have no power source; the energy balance goes negative from ~2143 · open
Summing nominal per-unit power over deployed units (`core/metrics.ts`), Phases 1–2
end with a surplus of ~0.4 TW (PV blankets ~276 GW, Phase 2 collectors ~130 GW).
From the start of Phase 3 consumption exceeds generation for good:
`phase-3b/helium-separation-plant` draws **1.5–3 PW** across 500 plants (Gemini:
15 PW *per node*), `phase-3a/self-replicating-foundries` 0.5–2 GW each (~1 TW),
while the 10¹² Matrioshka tiles are self-powered (their generation equals their
compute load, ~8 PW). At full build-out generation is ~8.0 PW and consumption
~10.3 PW: a **2.25 PW deficit** no BOM item supplies. Either the stellar engine
draws power from the Sun directly (not stated — e.g. part of the swarm dedicated
to it), the tiles export a surplus (not in their figures), or Phase 3b needs its
own collector fleet that is not in the BOM. `phase-3b/em-accelerators` has a
divergent *sign* (Claude: net producer via MHD recovery; Gemini: 45 PW consumer)
and is not summed. *Explorer:* telemetry flags the deficit and its largest loads;
the ROI section shows cumulative net energy turning negative.

**Update 2026-12-26.** The missing 2.25 PW takes about 55 million collectors, some 29 years of growth after Phase 2 (18–51), rq-2-38. They are still in no parts list.

### CI-25 · The BOM never approaches a saturated swarm · open
At full build-out (nominal, 2743) the summed generation is ~8 PW, **2×10⁻¹¹ of
the Sun's 3.8×10²⁶ W**. Phase 2's 10⁵ collectors, even at the largest proposal
(~1 km² each), cover ~4×10⁻¹³ of a 1 AU sphere; the 10¹² Matrioshka tiles at ~5 m
cover ~10⁻¹⁰ of one. The project's framing ("capture the full energy output of a
star", homepage) implies quantities some ten orders of magnitude beyond the BOM. Self-replication
(Phases 2–3a) is the stated route to scale, but no phase lists the target count,
the doubling time to reach it, or where the power for growth comes from (see CI-24).
*Explorer:* telemetry shows generation as a fraction of L☉ (saturation).

**Update 2026-12-26.** With the collector as planned 1% of the Sun is out of reach; 0.01% takes one to five centuries, depending on how fast factories double (A-050, rq-2-38). *Site:* the homepage asks what it takes to put a star to work.

## Phase 0 BOM after regeneration (2026-10-21)

Found while turning the 17 regenerated consensus documents into
`reconciliation/phase-0/bom-numbers.yaml`. Each item's figures are carried as its own
consensus states them; nothing below is netted out.

### CI-26 · Robot replacements counted in two items — `bom-0-2`, `bom-0-14` · open
`phase-0/mining-robots`: the 0B planning reference is "6 active + 2 reserve, plus 2–4
reliability-derived replacements (10–12 total), costing about $280–825M recurring".
`phase-0/spares-replacements`: "Include robot attrition and whole-robot replacements in
bom-0-14. bom-0-2 then means the initial fleet only." Read together, 2–4 robots
($56–260M at $28–65M each) are in both lines. *BOM:* both carried as stated.

### CI-27 · 0A length assumed by operations is shorter than the KDP-0B window — `bom-0-10` · open
`phase-0/mission-operations` prices 0A at $35–55M/yr over about 4–5.5 years
($190–300M). D-02 puts KDP-0B between month 72 and month 180, so 0A lasts 6–15 years;
at the same rate that is $210–825M. The other 0A lines that run per year (bom-0-7,
bom-0-9) do not state the duration they assume. *BOM:* carries the consensus 0A figure.
**2026-12-28 (A-009):** the schedule model gives 0A 13.6 years (11.3–15). On that length the lines paid by the year cost almost three times what was priced.

### CI-28 · Launch mass floor is below the propellant it must carry — `bom-0-8`, `bom-0-16` · open
`phase-0/launch-delivery` plans 1.3–6 kt delivered and rejects a 2.5 kt floor, the low
end being a 0.6 kt/yr × 4 yr low-demand case. `phase-0/ep-propellant-supply` asks bom-0-8
to carry 250–440 t/yr of propellant launch load, which over a 5–6.5 year 0B run is
1.25–2.9 kt of propellant alone, before hardware (plant 250–400 t, 10–18 tugs of 38–70 t
dry). The 1.3 kt floor holds only if propellant scales down with demand, which neither
document states. *BOM:* both envelopes as stated.
*2026-10-25 (rq-0-61 chain model):* launched mass is 5.3 kt at P50 with the consensus
budgets as written and 6.4 kt with catalogue trajectories; no draw falls below 1.3 kt.

### CI-29 · 0A cost is above the D-01 assumption — `phase-0` · open
`reconciliation/phase-0/decisions.md` assumption A4: "0A ($3.5–16B) is fundable".
The regenerated 0A sums to $6.3–12.3B before contingency and $8.8–18.4B with the
bom-0-17 rates (40–50%). The low end is about 2.5× the assumed one, and with contingency
the top passes $16B. NRE and qualification (bom-0-11, $3.9–6.6B) is over half the 0A base.
A4's falsifier is "no funding path". This log does not change the decision record; the
owner re-checks A4.
*2026-10-25 (rq-0-84):* with historical cost growth on development lines, P(0A ≤ $16B) is
0.63–0.81, and the 45% 0A rate buys about 57% confidence.
**2026-12-28 (A-009):** on one basis $15.6B (P50) and $21.4B (P80); at most $16B with probability 0.53. New wording proposed, for the owner (A-090).

### CI-30 · Δv budgets do not close against the asteroid catalogue — `bom-0-1`, `bom-0-4` · open
`phase-0/prospecting-satellites`: ≤3.5 km/s EP to the primary target from launch at C3 ≈ 0.
`phase-0/transport-vehicles`: storage sized for "a 5 km/s-per-leg envelope" and a KDP-0B
criterion of a ≤3.0-year named-target cycle. The rq-0-52 screen of the JPL SBDB catalogue
(direct transfers, 2030–2040) finds **no** asteroid of ~100 m or more that meets all three.
From C3 ≈ 0, scouts reach 2 large targets within 4.5 km/s; at 5 km/s per leg the shortest
tug cycle is 4.7 years. It closes for 15 targets with scouts launched to C3 = 10 and tug legs
of 6.5 km/s within 4 years, still below Claude's falsifier of 20. Gravity assists are not yet
modelled and would add candidates.

**Update 2026-11-12 (second pass, rq-0-52).** With multi-revolution transfers, lunar flybys and optimised low-thrust legs, 45 targets close inside the 5 km/s leg cap if scouts launch to C3 = 10 km²/s², tugs use a lunar flyby at each end and cycles run to 4 years. Nothing closes at the consensus budgets as written, and no setting reaches 20 targets at a 3-year cycle. The specs do not mention lunar flybys, and the result rests on an unsourced flyby gain of 1.0–1.5 km/s. Still open.

**Update 2026-11-13 (flyby literature check, rq-0-52).** The flyby size (1.0–1.5 km/s) is supported by the literature at about 1.4 km/s; the 30-day allowance and free direction are not. With 90 days per assisted leg and the excess velocity within 30° of the ecliptic, 5–16 targets close at 5 km/s per leg and four years (tug only), below the falsifier of 20. It clears at 6.5 km/s per leg (17–31) or with five-year cycles.

**Update 2026-11-13 (three-body flyby model, rq-0-52).** With the flyby computed in a three-body model of the SEL1 node, the Moon and the escape (node burn counted in leg Δv, cycles timed node to node), 26 targets close at 5 km/s per leg and four years, 67 at five years, and 54 at 6.5 km/s and four years (tug only). The 3-year cycle criterion was not re-counted; at the 5 km/s cap the median cycle is 4.6 years and the fastest tenth of targets take 3.6.

**Update 2026-11-14 (scout constraint on those targets).** All 26 remain if scouts launch to C3 = 10 km²/s²; 8–16 remain with the C3 ≈ 0 launch that `phase-0/prospecting-satellites` specifies plus a lunar swingby. The scout launch energy, not the tug, now decides whether the falsifier of 20 clears.

**Update 2026-11-15 (scout launch trade).** C3 = 6 km²/s² keeps all 26 inside the scout's 3.5 km/s, so C3 = 10 is not needed. The specified C3 ≈ 0 launch with a lunar swingby keeps 25–26 if the scout spends 4.5 km/s on the transfer, which Claude's (4.5 km/s) and GPT's (4.81 km/s) designs carry and Gemini's 250 kg design does not (9,000 thruster hours on one 600 W thruster). The ride-along the consensus assumes fixes the launch date, and a 500–550 kg scout exceeds the standard 320 kg large port. Details and a proposed position are in rq-0-52; the model positions are not changed.

**Update 2026-11-15 (halo node orbits, inclined Moon).** With the node on a halo orbit and the Moon on its tilted orbit, 23 targets close at 5 km/s legs and four years (26 before), all within the scout's reach from C3 = 6. This needs node burns of up to 300 m/s; with 150 m/s only, 13 close. The node's orbit type and its departure burn are not in any spec and now bear on the falsifier.

**Update 2026-11-16 (station place on the node orbit).** The 23 assumed a tug could use any place on any halo orbit. A station is at one place on one orbit on a given day, and tugs must leave from and return to it. With that, 5–9 targets close at 5 km/s legs and four years (three orbits, eight initial station places each); 20 is passed only with 6.5 km/s legs (20–30) or five-year cycles (26–42). The new counts are a low estimate (tables not converged, 20-day date steps), the 23 a high one. Claude's bom-0-1 falsifier of 20 is therefore not shown to clear at the consensus leg Δv and cycle. No spec says which node orbit the station is on, how many stations there are, or whether a tug may park away from the station before departure. The chain cost ratios are unchanged (4.9–5.2×, 2.6×, 1.7×).

**Update 2026-11-17 (count solved directly).** Solving the node-to-escape leg for each tug leg directly, instead of reading the tables, gives 3–6 targets at 5 km/s legs and four years for the best node orbit (two station places tried); the tables over-counted by interpolating between bins. The falsifier of 20 is not met at the consensus leg Δv and cycle with one station and no parking. The count depends on an unspecified operational choice: how many stations share the node orbit, or whether tugs park on it before departure.

**Update 2026-11-17 (several stations, or parking).** Solving every leg from each of eight station places and combining them: 2–6 targets with one station, 7–10 with two, 11–12 with four, and 15 with eight. Fifteen is also the upper bound for one station whose tugs park anywhere on the orbit (phasing not charged). Requiring a tug to return to the station it left gives 11 at most. At 5 km/s legs and four-year cycles the falsifier of 20 is not met by any number of stations. Whether it can be met now depends on the caps, which are to be checked directly at 6.5 km/s and five years with the place free. The number of stations, or tug parking, is still an operational choice that no spec makes; it roughly trebles the count.

**Update 2026-11-18 (phasing priced).** Moving a tug round the node orbit with two burns costs about 200 m/s per eighth of the orbit, at about four months per move. Charged against the leg Δv, one station with parking tugs gives 6–11 targets at 5 km/s and four years, compared with 11–12 for four stations. Two burns is an upper bound on the cost.

**Update 2026-11-18 (relaxed caps solved directly).** The relaxed caps were also solved directly. With one station, 6.5 km/s legs and four-year cycles give 17–27 targets, and 5 km/s legs and five-year cycles give 26–34; with the place free, 41 and 51. The falsifier is met at either relaxed cap and not at the consensus caps. Which cap to relax trades import ratio (6.5 km/s exceeds 0.50, rq-0-61) against cost over a short run (five-year cycles). It is recorded in rq-0-52 as an open question, with five-year cycles and one station as the proposed position. The spec conflict stands: the consensus leg Δv and cycle together do not support the 20-target falsifier.

**Update 2026-11-19 (chain model on the direct legs).** The chain model was run on the five-year, one-station legs. It gives 26–34 targets at an import ratio of 0.44–0.46, with a fleet of 24–25 tugs, at 6.0× Earth supply over a 6.25-year run (4.8× at four-year cycles, which have 3–7 targets). The proposed position holds. The consensus cycle limit of four years is what conflicts with the falsifier.

**Update 2026-11-19 (cheaper phasing).** Phasing with many burns over up to a year costs about 187 m/s per eighth of the orbit, against about 206 m/s with two burns. Waiting longer barely helps: the cost follows the chord of the phase shift, as for a linear oscillator. The parking counts do not change (6–11 at the consensus caps), so several stations still beat parking. The number of stations stays an operational choice that no spec makes.

**Update 2026-11-23 (Moon's gravity on the node legs).** Flying the five-year one-station legs with the Moon's gravity all the way, instead of a patched instant swingby, adds a median 135 m/s per leg (upper bound; 90th percentile 348 m/s). The legs spend months near the Moon's orbit before the swingby. The count falls from 32 to 24–27 targets, which still meets the falsifier of 20 with less margin. The counts at the consensus caps, which had none, are the most exposed. No spec states the leg Δv margin for lunar perturbations, and none is set here.
**28 December 2026 (A-008):** with the Moon counted in full, 26 asteroids close at 5 km/s per leg and five years, 21 of them not known to be poor in metal. The limits in the specs are unchanged; the question for the panel is finding P0-F20.

### CI-31 · Propellant demand assumes lighter legs than the catalogue supports — `bom-0-16` · open
`phase-0/ep-propellant-supply` plans 230–400 t/yr of iodine and an import-ratio gate of ≤0.50
(≤0.35 target), noting demand moves "from about 0.13 to 0.61 across 3–6 km/s". The legs the
catalogue supports are 5.6–6.5 km/s. The rq-0-61 chain model then gives 520–860 t/yr (P10–P90)
and an import ratio of 0.66 at P50, failing the ≤0.50 limit in 97% of draws. Isp of
3,000–3,500 s, the bom-0-16 trade range, brings it to about 0.48.

**Update 2026-11-12 (second pass, rq-0-61).** With the optimised legs of rq-0-52 and a lunar flyby at each end, propellant falls to about 420 t/yr and the import ratio to 0.41–0.43 inside the 5 km/s leg cap, so the ≤0.50 limit is met. Without flybys it is 0.58. The specs do not plan on lunar flybys and the flyby gain is unsourced. Still open.
**28 December 2026:** put to the panel as finding P0-F21.

## Found while making the film (2026-12-23)

Arithmetic in `film/phasing-check.mjs`; summary in `film/PHASING.md`.

### CI-32 · Phase 2 gross output is about twice what its inputs give — `bom-2-1` · addressed (2026-12-23)
rq-2-20 and `content.ts` give ~9.5 TW gross for 100,000 units of 50,000 m² at 0.7 AU and 35%.
Those inputs give 48.6 MW per unit and **4.9 TW**; 9.5 TW would need 68% efficiency. The 1 TW
delivered still fits the stated 15–30% end-to-end range (it needs 20.6%). The other two rows of
the rq-2-20 table do not match 35% either (Conservative implies 25%, Aggressive 50%).
*Film:* uses 4.9 TW gross and 1 TW delivered.

**Update 2026-12-23.** `content.ts` now says 4.9 TW gross. Delivered power is restated in CI-36. The consensus text of rq-2-20 is unchanged; a dated note was added to the question.

**Update 2026-12-23.** No specification uses the 9.5 TW figure; it remains only in the concluded rq-2-20 discussion,
which is a record and is not rewritten.

### CI-33 · No BOM item for the link to Earth — `phase-2` · open
Phase 2 promises 1 TW to Earth, but no item covers relay stations or ground receivers. rq-2-20
prices ~1,000 receivers at $2–5T, 5–13× the whole Phase 2 BOM ($0.375T). The specs that put
microwave arrays on each collector do not close at 0.7 AU: 5.8 GHz over 0.3–1.7 AU needs
apertures of ~75–180 km at both ends. *Film:* optical to a relay, microwave to the ground, with
the relay labelled "not yet in the parts list".

**Update 2026-12-23.** Relays and ground stations are in the BOM as *provisional* items (bom-2-4, bom-2-5), accepted by the owner for now (D-06) and counted in the totals. They bring Phase 2 from $0.375T to about $6.3T. The panel still has to specify them (`reconciliation/phase-2/findings.yaml`, P2-F02).

### CI-34 · Earth delivery is in Phase 2 or in Phase 3+ — rq-1-11, rq-2-20 · open
rq-1-11 concludes Earth delivery is "Phase 3+", at ~10,000+ units. rq-2-20 and the Phase 2
objectives put 100 GW at ~10,000 units and 1 TW at 100,000, both inside Phase 2. The unit counts
agree; the phase labels do not. *Film:* follows rq-2-20.

**Update 2026-12-23.** Both conclusions name about the same unit count. The plan keeps Earth delivery in Phase 2 and states thresholds in delivered power. Put to the panel as P2-F05.

### CI-35 · Phase 1 waits for all of Phase 0 without needing its product — `phase-1` · open
`content.ts` makes Phase 1 depend on Phase 0, so the timeline starts it when 0B ends. The
assembly-node consensus uses Earth-made feedstock in Phase 1, the first 1,000–2,000 collectors are
Earth-made, and 0B is a gated option producing Fe-Ni only (D-01). An overlap looks possible; how
much, and what Phase 1 does need from 0A, is an open question. *Explorer and film:* keep the
sequential nominal dates.

**Update 2026-12-23.** Registered as rq-1-52 with three options and a proposed bet: design work and an Earth-made pilot from year 4, node launch after KDP-0B. Nominal dates in the explorer are unchanged.

**Update 2026-12-24.** Priced (A-012). Design and pilot from year 8 end Phase 1 as early as from year 4, because the node waits for KDP-0B.

**Second update 2026-12-24 (A-036).** The node need not wait, but alone that saves nothing; with robots, control and tugs early Phase 1 ends 4 to 5.5
years sooner. Still inconsistent: the timeline makes the swarm of 1,000 wait for lunar drivers, while its first 1,000–2,000 collectors are Earth-made.

## Found in the BOM and plan review (2026-12-23)

Models in `publications/scripts/{power_link,swarm_buildup,lunar_catch}_model.py`; results in
`publications/data/phase12-gaps/results.json`; plan in `reconciliation/PLAN-2026-12.md`.

### CI-36 · Link efficiency assumed for Phase 2 is higher than a stage-by-stage chain gives — `phase-2` · open
rq-2-20 uses 15–30% and rq-1-11 2.7–10.6%. One laser hop plus one microwave hop gives 11–16%
(P10–P90), so 100,000 collectors deliver 0.5–0.8 TW and 1 TW needs 130,000–190,000. Most stage
ranges are judgement. *BOM:* quantity left at 100,000, shortfall stated in the description.

**Update 2026-12-23.** The emitter model (rq-2-36) replaces the assumed optics. The link is now 8–13%, so 100,000
collectors deliver 0.4–0.6 TW and 1 TW needs about 160,000–250,000. The 11–16% above is the first estimate.

### CI-37 · The ±50 km catch zone does not fit a throw to Sun–Earth L1 — `bom-1-5` · open
Claude's 2.4 km/s design aims at Sun–Earth L1; the consensus asks for a ±50 km zone. That zone
allows 4.5 cm/s of launch-speed error for a two-day flight to Earth–Moon L2 but 0.04–1.2 cm/s to
Sun–Earth L1. *Explorer:* the provisional catcher (bom-1-9) is shown at Earth–Moon L2 distance.

### CI-38 · The mass drivers have no cargo in Phase 1 — `bom-1-5`, `bom-1-1` · open
All 1,000 Phase 1 collectors weigh 0.07–1.9 kt at the models' unit masses and are made on Earth.
One driver throws 8.8–31.5 kt a year. See rq-1-53.

**Update 2026-12-23.** Exception: 5,000 PV blankets (bom-1-2) weigh 225 kt at Claude's 1 km² size (3.5–4.3 kt at the
other two). They are cargo only if made in space from lunar material. In Phase 2 the relays may need about 8 Mt.

**Update 2026-12-25.** With the counted collector of about 31 t, 1,000 units weigh 31 kt and all of Phase 1 33 kt (25–46). Lunar supply is still not worth it at that size (A-013). Relays: about 12 Mt per TW, no longer planned for Earth.

**Update 2026-12-26.** The owner moved drivers, plant and catcher to Phase 2, behind the trigger of rq-1-53 (D-10). The specification still describes them as Phase 1 hardware, so this stays open for the panel. *Explorer:* shown in Phase 2 as if the trigger is met.

### CI-39 · Factory count is not stated, and wear sets a floor — `bom-2-3` · open
Five factories copy themselves; no spec says how many there should be in the end. With collectors
lasting 10–25 years, about 530 factories are needed just to keep 1 TW running. `film/PHASING.md`
said factory growth was probably not the limit; it left out wear and is corrected. See rq-2-34.

**Update 2026-12-23.** With the 8–13% link the floor is about 700 factories (470–1,070), and the emitter sheet each
collector needs is not in that number. The proposed bet in rq-2-34 goes from 1,300 to 2,600.

**Update 2026-12-25.** With the 3% link the floor is about 2,200 factories (1,300–3,600) at 0.70 AU and 1,700 (950–2,900) at 0.81 (A-017). The bet of 2,600 leaves little room.

**Update 2026-12-26.** Counted with laser sheet, spares and factory life the floor is 3,800 (1,900–8,700) for 1 TW on Earth and 92 (50–190) for 1 TW used on board (A-015). Proposed: at most 320, stop at 40.

### CI-40 · Coordinator spacecraft are specified but in no parts list — `bom-1-7`, `bom-2-1` · open
The collector consensus has "Shepherd" craft for every 1,000–5,000 collectors (20–100 for Phase 2).
bom-1-7 covers only the 0.45–2.1 kg box on each collector.

### CI-41 · Collectors output DC, and nothing on them can send it — `bom-2-1` · open
The consensus separates collecting from transmitting. Cables cannot bridge 10–50 km spacing, and a
collecting station in the swarm drops the link to about 3%. The remaining option, the collector as a
240 m wide laser emitter, is unproven. See rq-2-6 and rq-2-36. *Explorer and film:* light leaves the
collector directly.

**Update 2026-12-23.** First answer in rq-2-36: lasers on the flexing film fail, stiff tiles with a pilot beam work. The
emitter should be a separate sheet (CI-42).

**Update 2026-12-24.** The sheet as specified passes 5% of its beam because wrinkles tilt the tiles; a purpose-built sheet might pass 88% (A-010).

### CI-42 · A Sun-facing collector cannot see Earth from its shaded side most of the time — `bom-2-1` · open
At 0.7 AU Earth lies on the shaded side 25% of the time. Lasers fixed to the back of the sheet give a
median link of 4.7%; a separate emitter sheet that turns on its own gives 10.3%, or 10.0% at the
lighter 120 m size, about 17 t per collector. No specification has such a part. See rq-2-36. *Explorer and film:* still show the lasers
on the back of the collector.

### CI-43 · The recommended Phase 1 collector is credited with more power than sunlight brings — `bom-1-1` · open
The consensus recommends tiles of 100–1,000 m² "generating ~500 kW–5 MW per unit". At 1 AU 1,000 m² receives
1.36 MW of sunlight, so 5 MW is 3.7 times too much before any cell loss. 1,000 such units at 30% give 0.04–0.41 GW,
not 0.5–5 GW. The $100M unit price was set before a design existed; the designs say $0.15–4.9M (CI-10). Found by the
December 2026 audit. *Explorer:* base is the mid of 0.5–5 MW, so it is too high.

### CI-44 · For power to Earth, arrays in geostationary orbit beat the swarm — `bom-2-1`, `bom-2-4` · open
The plan never compared them. With the same film, prices and transmitters, arrays that follow the Sun deliver 2.4–3.9
times more per m² and cost less per watt in every draw. See rq-2-37, which proposes to build them first.

**Update 2026-12-24.** With sourced inputs the arrays deliver 3.5–6.7 times more per m² (A-011).

**Second update 2026-12-24.** With prices (A-023) the arrays beat ordinary ground plants in 2% of draws if made on Earth, and in 63% at the
project's own prices in space, which no source supports. rq-2-37 now proposes ground power first and arrays as a research line.

**Update 2026-12-25.** For users in space the swarm loses too: arrays on the spot are 20 times cheaper at 1 AU and 11 times at Mars. Exceptions: large day-and-night users on Mars, and bulk power beyond about 7–10 AU (A-040).

### CI-45 · The power link leaves out heat and two loss stages — `bom-2-1`, `bom-2-4` · open
Power conversion in space (~90%) and transmitter losses (~90%) are in NASA's 2024 chain and not in ours, and cells at
0.7 AU run at ~361 K. The link is 6–10%, not 8–13%; 100,000 collectors give 0.2–0.4 TW, not 0.4–0.6. See rq-2-37.

**Update 2026-12-24.** With sourced inputs the link is 3.9% (2.6–5.6) and 100,000 collectors give 0.11–0.23 TW (A-011).

### CI-46 · As drawn, the collector hides its own emitter half the time — `bom-2-1` · open
A 120 m sheet 87 m behind the film loses 49% of its view of Earth over an orbit. Beside the film it loses none. Each
tile must also steer over several milliradians, which no design has. See rq-2-36. *Explorer, blueprint and film:* show
the sheet behind the film.

### CI-47 · Beam safety and misuse are not among the Phase 2 risks — `bom-2-1`, `bom-2-4` · open
Whether by fault or on purpose, the lasers of 100,000 collectors aimed at one place on Earth would put roughly 40–280
kW/m² on a spot 4–6.5 km wide, 30–200 times sunlight. No Phase 2 text lists this, nor arms-control law. The 230 W/m²
limit covers only the microwave beam.

### CI-48 · Phase 2 needs factories that copy themselves, and no work develops that — `bom-2-3` · open
The build-up model never reaches 100 GW without copying, and copying starts in the first years of Phase 2. The first
replication milestone in the timeline is in Phase 3a. No question or Phase 1 item demonstrates it earlier.

### CI-49 · Earth-made parts for 1,300 to 2,600 factories are in no cost — `bom-2-3` · open
At 94% closure a 2,500 t factory still needs ~150 t from Earth. For 1,300 factories that is ~195,000 t, or $0.2–2T at
$1,000–10,000 per kg, against $0.15T for the whole item.

**Update 2026-12-26.** 46,000 t for 320 factories. Parts for the collectors are far more: some 510,000 t a year to hold 1 TW on Earth (A-015).

### CI-50 · The falsifier of D-02 is met and nobody has ruled on it — `phase-0` · open
A2 in D-02 says: TRL ≤ 3 with AD² ≥ 4 for any project-ending technology turns the gate into a research-only programme.
In the readiness baseline four project-ending technologies have no model above TRL 3: excavation (T04), particle
containment (T08), site power (T15) and bulk-solids handling (T19). Six to seven on AD² (T15: five to six). The gating
since adopted may already be the right answer, but it is not written down.

**2026-12-28 (A-026):** a reading is proposed under D-02: 0A is the research programme, with a stop at the mid-term review. The owner rules (A-091).

### CI-51 · Nine answers show tables that their simulator does not produce — `phase-1`, `phase-2` · resolved (2026-12-28)
rq-1-2, 1-6, 1-19, 1-24, 1-36, 1-37, 1-39, 2-7 and 2-17 came in with one commit (df12a43). Spacing, depot count and
duty cycle rest on them. They carry a notice and are open again. The simulators also seeded their runs with consecutive
numbers, so first draws covered 4% of the range; that is fixed (2026-12-23), and older browser results predate it.

**Update 2026-12-24.** Rerun (A-024): none of the nine is supported. 2 km misses the collision limit, about 15 km meets it; 30–520 depots. New results are on the question pages.

**Resolved 2026-12-28:** the tables are off the question pages. The blog posts keep them under their correction notice.

### CI-52 · Self-copying was simulated with 50 t factories; the design says 50,000 t — `bom-3a-4` · open
`self-replication/monte-carlo.ts` uses 50,000 kg; the foundry consensus says ~50,000 t. The parts from Earth in rq-3a-2
(91,000 t) are therefore about a thousand times too low for the design.

### CI-53 · Costly 0A work does not wait for the cheap studies that could stop it — `bom-0-11`, `bom-0-12` · open
The project expects 0B iron to cost several times Earth supply. No gate makes qualification and the pathfinder wait for
the desk studies on demand, cost and targets, and no smaller 0A was compared.

**Update 2026-12-24.** Compared (A-012): a smaller 0A saves $7.8B on average and lowers the chance of 0B from 16% to 10%.
With the stop at month 216 instead of 180 it would be 17% (A-036).

### CI-61 · The reference orbit lies at the edge of the zone Venus makes chaotic — `bom-2-1`, `bom-1-7` · open
The ring at 0.7 AU is 3.5 million km inside Venus's orbit. Units wander by about a million km in 50 years and cannot be held in
fixed places. At 0.65 AU the wander is at least ten times smaller. No specification mentions Venus. See rq-1-19 (A-024).

**Update 2026-12-24 (A-037).** The factor of ten leaves out laser recoil, which moves every ring by ~0.8 million km. The real difference: neighbours stay
together at 0.65 and 0.81 AU and scatter at 0.68–0.79. The band of 0.5–0.8 AU in bom-2-1 also holds 0.63 AU, a resonance with the Earth. Proposed: 0.81 AU.

### CI-62 · No station-keeping budget counts the recoil of the laser light — `bom-2-1`, `bom-1-7` · open
The light a collector sends out pushes it with about a seventh of the push of sunlight, three times what leaning the sheet can
correct sideways. A unit whose laser stops leaves its place although it still steers. See rq-1-37 (A-024).

### CI-63 · The orbit simulator has wrong speed changes and counts the trip from Earth twice — `phase-1` · resolved (2026-12-28)
L4/L5 is 0.9 km/s "from low Earth orbit"; right is about 4.0–4.1. 0.7 AU is 5.1 (6.6), 0.5 AU 8.7 (11.0). With the right values its
first choice is no longer L4/L5. *Site:* simulator repaired 2026-12-24.

**Resolved 2026-12-28 (A-039):** nothing is left to do for this simulator.

### CI-64 · The coordination simulator stops after minutes of a five-day run — `bom-1-7` · resolved (2026-12-28)
It reaches an event limit after 390 seconds, before any handover, so all shift lengths look the same. Overhead and node limits
are formulas, not results. *Site:* a notice stands on the simulator pages; replacement is in `SITE-UPDATES.md` (A-039).

**Resolved 2026-12-28 (A-039):** taken off the three pages, which show the newer results. The code is still in the repository and still wrong.

### CI-65 · A sequential plan cannot pass its own demand gate — `phase-0`, `phase-1` · open
KDP-0B needs signed, financially backed Phase 1 demand (rulings G-1.1, G-1.2). If Phase 1 starts only after Phase 0, nobody can sign
it. An early start of Phase 1 design removes the contradiction (A-012), and a gate of its own for the assembly node does so for the hardware (A-036).

## From the second batch of studies (2026-12-24)

### CI-66 · Finished relay stations are priced at a tenth of our own figure for raw asteroid water — `bom-2-4` · open
bom-2-4 rests on $100–1,000 per kg in orbit, middle about $340. Paper 05 finds $3,333 per kg for water at L4/L5. Both cannot hold (A-023).

**Update 2026-12-25.** With real trips asteroid water at SEL1 costs $3,100–5,200 per kg at 500–10,000 t a year (A-042). The contradiction stands.

### CI-67 · Ground stations cost about twice the sourced middle — `bom-2-5` · open
The project uses $3.2 per W. Three published designs give 0.4, 1.6–1.7 and 4.1 (A-023).

### CI-68 · Our geostationary arrays are 2 to 8 times heavier than most published designs — rq-2-37 · open
11.6 kg per kW against 1.5–5 in three of four designs. Either we are cautious or they are optimistic. It decides the route as much as price does (A-023).

### CI-69 · The assembly node has no demonstrator, no assembly test and little time — `bom-1-4` · open
The consensus wants a one-fifth demonstrator first. No timeline step, cost line or gate contains one, and no gate tests robotic assembly.
The timeline gives the node 5 years from design to launch; 11 NASA projects, nearly all far cheaper, took 7.6 (A-036).

### CI-70 · The gate table allows a second pathfinder that never fits — `phase-0` · open
"Re-fly if inside the sunset": in the simulated schedule none does before month 180 (A-036).

### CI-71 · The film temperature range does not fit the orbit — `bom-1-1`, `bom-2-1` · open
bom-1-1 allows 250–340 K. The film runs at about 375 K at 0.70 AU and 345 K at 0.81 (A-037).

### CI-72 · The assembly-node text rested on a crossover that fails on equal terms — `bom-1-4` · open
The switch to parts made in space at ~4,300 units with 85% certainty becomes 3.5% with equal dates and a truss price (A-029). *Site:* text of
bom-1-4 and rq-1-12 corrected 2026-12-24. The ISRU decision in the Phase 1 timeline still has no criterion.

### CI-73 · The local-production simulator does not compare like with like — `bom-1-2` · resolved (2026-12-28)
Earth makes 100 units a year by default and space 500, and year-end totals are compared at different unit counts (A-029).

**Resolved 2026-12-28 (A-041):** taken off the site; its page shows the comparison on equal terms. The code is still in the repository and still wrong.

### CI-74 · The water comparison lets a tug fly for longer than the programme — `bom-0-4` · resolved (2026-12-25)
It allows 10–30 round trips of about 10.7 years in a 30-year programme, and leaves the grade of the ore out of the cost (A-033).

**Resolved 2026-12-25** by a new model with scheduled trips and ore grade (A-042): from Earth for Phase 0, no choice between asteroid and Moon. Paper 05 itself still has the fault (A-043).

### CI-75 · The coordination simulator called the recommended link infeasible — `bom-1-7` · resolved (2026-12-24)
At its defaults it counted two rounds of retries, where the design has one, and its "minimum rate" repeated the slider (A-034).
*Site:* timing check of the simulator repaired 2026-12-24; it now gives 32.7 kbps as the lowest rate. The event simulation behind it is still wrong (CI-64).

### CI-76 · No specification describes the collector that the plan counts — `bom-2-1` · open
The consensus says 1,000–5,000 m² and 225–2,500 kg. The plan and the simulators use 50,000 m² and about 31 t, from assumed masses (A-038).

### CI-77 · No specification names a safe state for a unit that loses control — `bom-2-1`, `bom-1-7` · open
Facing the Sun drives neighbours into each other. Edge-on with the laser off is about a hundred times safer (A-038).

### CI-78 · The swarm is drawn on crossing orbits, and the plan needs one flat ring — `bom-2-1` · open
The film shows units on many tilted orbits around the Sun, and the explorer a band from 0.5 to 0.8 AU that is 8 degrees thick. Spacing, debris and the calm orbit were worked out for one flat ring, where neighbours
meet below 1 m/s. On crossing orbits they would meet at kilometres per second. 100,000 units fill less than 1% of one ring (A-037, A-038).
**2026-12-26 (A-045):** both pictures are safe at 100,000 units, even if nobody steers. They still show another swarm than the plan's. A larger swarm can avoid crossings as a rope.

### CI-79 · No item refines lunar soil — `bom-1-8` · open
The plant (80–250 t) presses soil into packages. Turning soil into metal, glass or silicon for one driver takes about 4,600 t of plant (2,700–8,500) (A-013).

### CI-80 · The film cannot come from the Moon — `bom-1-1`, `bom-1-5` · open
It is a polymer, and lunar soil lacks carbon, hydrogen and nitrogen. No specification says what a collector from lunar material looks like (A-013).

### CI-81 · The film factory weighs ten times what an earlier study assumed — `bom-2-3` · open
About 5 t per yearly tonne of film; a 1979 study assumed 0.45. This decides whether making collectors in space ever pays (A-013).

### CI-82 · The decision on parts made in space waited for the lunar drivers — `bom-1-5`, `bom-1-4` · open
The first 1,000 collectors come from Earth, so it need not (A-013). *Site:* dependency removed from the timeline 2026-12-25. The drivers followed on 2026-12-26 (D-10).

### CI-83 · Phase 2 has a number of collectors but no user — `bom-2-1` · open
rq-2-37 said the swarm serves power used in space and named nobody. None was found before Phase 3 (A-040).
Computers on board near the Earth were checked too: 1.4–1.5 times as dear as the ground at $20–150 per kg to orbit (A-048, 2026-12-26).
Without a user for sent power nothing asks for the laser sheet: 12 t per collector instead of 31 (A-051, 2026-12-26). The BOM still has it.

### CI-84 · The discussion on power use puts Mercury first — rq-1-11 · open
On cost, arrays beside the factory or a reactor beat a beam from the swarm (A-040). The record stays; the question carries the result.

### CI-85 · The power the factories themselves need is not in the plan — `bom-2-3` · open
Up to 256 GW for the planned fleet (A-040); 11 GW for 320 factories, 0.6% of what the swarm makes (A-015, 2026-12-26).

### CI-86 · Early conclusions rest on one proposal, and ties went to the first model — discussions · open
Of the first 20 conclusions 17 were written by Claude from Claude's proposals alone; 19 of 29 rounds were tied and went to the first in the list. Outside framework mode
`scripts/run-discussion.js` still does both (A-031). *Site:* each of these conclusions says so, and ties show as ties, since 2026-12-25.
**Update 2026-12-26.** The script now passes every proposal and records ties. The conclusions themselves are not rewritten yet (A-047).

### CI-87 · rq-0-14 shows a repeated trial, not the original discussion — `bom-0-6` · open
The record on the site is trial 5 of the February repeats (A-031).

### CI-88 · The gravity asked for slag separation has no droplet size — `bom-0-3` · open
T07 asks for 0.05–0.15 g. The equation gives 0.002 g for 1 mm droplets and 0.18 g for 0.1 mm (A-032).

### CI-89 · The tug fleet is sized on each target's best single cycle — `bom-0-4` · resolved (2026-12-26)
A tug in regular service waits for windows: 6.7 years per delivery (5.0–9.0) against 4.3 on the stored legs, so 24–25 tugs may be about 1.5 times too few (A-042). Thin sample.
*Answer (A-046):* 5.7 years (4.4–6.7) and 31 tugs for any of the ten best asteroids, 4.5 and 25 for one chosen for its windows.

### CI-90 · The thrust rule in the chain model is too kind to heavy tugs — `bom-0-4` · resolved (2026-12-26)
Solved again, 64% of the return legs it allows exist at 300 t of load and 17% at 600 t (A-042).
*Answer (A-046):* the model has a better rule as an option; the bet hardly moves. Neither rule is good at 600 t.

### CI-91 · The trigger for the swarm orbit used the tie of another pair of orbits — rq-1-19 · open
The power of –0.4 belongs to 0.65 against 0.70 AU; for 0.81 against 0.70 it is –0.7 (A-017). *Plan:* corrected 2026-12-25. The share of losses that ignore distance is
21% at 0.81 AU (9–41%) if collectors fail like satellites; no large sheet has a record (A-049, 2026-12-26). The trigger is now a loss rate, not a share.

### CI-92 · Nothing supports a collector life of 10–25 years — `bom-2-1`, `bom-1-1` · open
The longest lamp test found for a thin film cell is about 2,000 sun hours, 41 days at 0.70 AU (A-017).

### CI-93 · The yearly proton dose in rq-1-9 was too high — rq-1-9 · resolved (2026-12-25)
10¹⁰–10¹¹ per cm² above 10 MeV; the ECSS model gives 2.6×10⁹ in a median active year (A-017). *Site:* corrected.

### CI-94 · The factory's own figures do not give its copy time — `bom-2-3` · open
The consensus puts 30% of a factory's time into copies and one copy at 18–24 months. That takes 1.4 times the metal output it states. Claude 4.6 gives a copy in 7 months; its own numbers give 9.8 (A-015).

### CI-95 · Imported share was read as speed — rq-0-28, rq-0-45 · resolved (2026-12-26)
"About 25 copies in 12 months" is one divided by the 4% imported share. That limits copies per tonne sent from Earth, not per year. Mass flow gives about 19 months a copy (A-015). *Site:* corrected on both pages.

### CI-96 · Film output and metal output of one factory differ 17 to 70 times in mass — `bom-2-3` · open
It is unclear what the rest of the metal is for (A-015).

### CI-97 · Imported parts for later factories and their collectors have no budget — `bom-2-3` · open
The $150B names none. 320 factories and their collectors take about 260,000 t until 1 TW on board, some $0.6T ($0.3–1.1T); the February budget post has $80B for all of Phase 2 (A-015).

### CI-98 · The plan has no launch price by date — all phases · open
Studies use $400 per kg to low orbit, also in the trigger for the lunar items. Forecasts for 2040 run from $24 to $300 (A-048).
**2026-12-26 (A-052):** the plan now has 1,600 today, 750 in 2030, 200 in 2035 and 150 from 2040. The older studies still use $400.

### CI-99 · Failure rates of collectors run from 0.1% to 5% a year, without a source — `bom-2-1`, `bom-1-7` · open
Satellites give 0.1–1.7%. A film life of 10–25 years and 2–3% random loss also do not fit together at 0.81 AU: film would end fewer than half of the units (A-049).

### CI-100 · The cell and film cannot be made in the numbers a real share of the Sun needs — `bom-2-1` · open
A version of common elements only is about 1.5 times as heavy per m² (A-051). At 1% the cells take hundreds of times more indium than Mercury holds, and the polymer film three times the carbon of the asteroid belt (A-050).

### CI-101 · Nothing says where the heat of launching from Mercury goes — rq-1-49 · open
About 16 MJ stays behind per kilogram launched (A-050). This limits Mercury more than energy or copying speed.

### CI-102 · A dead collector is safe only if it keeps facing the Sun, and the plan turns it edge-on — `bom-2-1`, `bom-1-7` · open
The safe state of rq-1-41 is edge-on, which takes away the push of sunlight. In a ring or rope such a unit leaves its path and moves through its neighbours at up to about 64 m/s, faster for a lighter collector (A-045).
Edge-on is right for a cluster fault that is mended soon, and wrong for a unit that stays dead.
**2026-12-26 (A-057):** a 20 m boom on the sunward side makes a dead unit face the Sun by itself, if its swing dies out. No specification has such a boom.
**2026-12-26 (A-060):** with a soft, damped hinge a unit held edge-on by its computer falls back to facing the Sun in one to two days when the computer dies. Exactly edge-on nothing turns it. The specification gives no stiffness for the film's frame, which this needs.
**2026-12-27 (A-063):** units about 60 km apart give one that hangs still 100 days at every size of the swarm. One that tumbles needs 255 km, so it must still be fetched within days.

### CI-103 · The factories copy themselves a little faster than all of Earth's industry could — `bom-2-3` · open
Our model has 19 months per copy at 90% effort. US industry making only its own machines, with robots for people, would double in 2.0 years (1.7–2.5), and the robots are assumed (A-053).
**2026-12-26 (A-055, A-056):** with the cost of real robot systems 1.8 years (1.6–2.2). A first list of machines gives 0.74 kg per kg a year (0.50–1.02), decided by a refinery nobody has built.
**2026-12-26 (A-058):** 1.1 on mare rock and 1.3 with a metal asteroid, faster still than Earth's industry. The list probably misses something.
**2026-12-27 (A-061):** with night, power and distance counted 0.64 at a lunar pole, 0.71 on the mare, 1.06 on a stony asteroid with much metal, 0.57 on one with little. These replace the figures of A-056 and A-058. The bet of 0.66 stays.
**2026-12-27 (A-066):** our growth times leave out the time between making a machine and having it at work. With 3 to 12 months of it they grow by about a third, for whole copies by a half. The specification gives no such time.
**2026-12-27 (A-070):** from real plants about 7 months, weighted by mass, and 12 for the refinery. The figures of A-066 hold.
**2026-12-27 (A-080):** whole plants on Earth give a factory 0.75 (steel works) and 1.15 times (aluminium works) as heavy as our list. The pace stays within a factor of two, if the rule for size holds.
**2026-12-27 (A-084):** the rule for size holds in five kinds of machine (exponent about 0.75). With their spread the ratios are 0.57 and 0.88.

### CI-104 · The factory mines asteroids in its specification and lunar rock in our studies — `bom-2-3`, rq-2-34 · open
The consensus plans on asteroid material of unknown make-up. The copy time (A-015) and the list of machines (A-056) counted lunar rock. The ore changes the yearly output from about 0.74 to 1.3 kg per kg (A-058).
**2026-12-27 (A-061):** corrected to 0.57–1.06. An asteroid is faster than the Moon only if it holds much metal, and the factory must stand at the ore. The specification names no kind of asteroid and no metal content.
**2026-12-27 (A-065, A-067):** our sorting plant is about 17 times as heavy as machines on Earth. With lighter ones ordinary stony asteroids beat the pole too, by 1.3 to 1.6 times. Of 58 reachable asteroids 46 have no usable type.
**2026-12-27 (A-068):** a factory at an asteroid gets its imported parts every four to six years. With the tugs of the plan it starves; the first factory belongs at a lunar pole. The specification still says asteroid.
**2026-12-27 (A-071):** a pole has light for about 30 factories (18–53) with towers up to 100 m. The specification names no place for the others.
**2026-12-27 (A-074):** the dark plains of the Moon can take them: 86% of the pole's output if the furnaces are kept hot through the night.
**2026-12-27 (A-079):** corrected. Closed furnaces need about 40% of their working power, not 10%. The plains give about 76% with heat stored in rock, 87% with a small reactor.

### CI-105 · Twenty asteroids and a five-year cycle do not go together in regular service — `bom-0-1`, `bom-0-4`, rq-0-89 · open
Counted on single trips 24–27 asteroids close. Counted on a tug that keeps going back about 7 stay at five years or less (rough estimate, A-046). None of the best is known to hold much metal.
**2026-12-27 (A-064):** with every leg solved from the station the four best need 4.0–4.8 years; with the pull of the Moon Apophis needs 4.5 and 401954 may go over five. Apophis, the best, resembles meteorites with about 4% metal; for 2025 VD24 and 401954 no type was found.
**2026-12-27 (A-065):** the chance that at least one asteroid with much metal can be served within five years is about 38%.
**28 December 2026 (A-008):** on single trips it is now 26 instead of 24–27. The gap with regular service stays.

### CI-106 · The parts list has 14 tugs, a steady product stream needs 24 or more — `bom-0-4` · open
Fourteen tugs carry about 0.55–0.7 kt a year in regular service, not the 1.0–1.3 kt of the plant. They are enough for a run of 6.25 years, when no tug needs a second trip (A-046). The explorer keeps the figure of the specification, 71 t per tug a year.
**2026-12-27 (A-064):** 23 to 27 tugs for the four best asteroids, two of them in reserve.

### CI-107 · Tugs go out nearly empty, a factory at an asteroid needs thousands of tonnes — `bom-0-4`, `bom-2-3` · open
Our tug trips were computed with 10 t of cargo on the way out and 225 t on the way home. A factory of 2,400 t at an asteroid, and the 6% of itself that it imports, would need up to about 100 full loads in one window (A-068). No item in the parts list carries that.
**2026-12-27 (A-072, A-073):** the 10 t was our own choice. The same tug can take 100 t out with no delay to three of four asteroids, and 225 t with 0.1 to 1.7 years more. Imports can fall to about 3%. The parts list still has 14 tugs; a factory at an asteroid needs about 25 that serve only that place.

### CI-108 · Lunar items without a lander — `bom-2-3` and the lunar items of Phase 2 · open
The parts list has a feedstock plant, mass drivers and factories for the Moon, and nothing that lands them. A first factory of 2,400 t takes about 24 landings of 100 t and some 209 launches; two Starship sites are cleared for 69 launches a year (A-075). Neither landers nor launches have a line in the budget.
**2026-12-27 (A-077):** a full first factory costs some $58 billion with development, machines and landing, one of 500 t that grows $25 billion. The whole item has $150 billion in the plan.
**2026-12-27 (A-083):** on equal terms the small start costs $27 to 41 billion, half to two thirds of a full factory. The full one can cost $46 billion if it is built of small machines.

### CI-109 · A launcher at a lunar pole cannot reach the catcher — `bom-1-5`, `bom-1-9`, `bom-2-3` · open
Two of three models put the mass driver at a lunar pole, the catcher is planned at Earth–Moon L2, and the track is drawn level. From a pole the track must rise 32–46° to reach L2; a level one works to about 20–30° from the equator (A-014). The first factory is proposed at a pole as well (A-074). *Also:* the 100 kg package drawn at 0.66 × 0.62 m has the density of a foam and would break.

**2026-12-28 (A-089):** no way at the pole passes our rule; a launcher near the equator does. The specification still says polar.

### CI-110 · How pure silicon must be rests on a misread paper — `bom-0-3`, `bom-2-1`, rq-0-15, rq-1-45, rq-2-14 · open
Several pages say that silicon of 99.99–99.999% makes cells of 20.76%. The paper used 99.9999%, with metals below 0.5 parts per million (A-028). The parts lists still differ: some ask for 4N, some for 6N. No study of the refinery contains the step from raw silicon to cell silicon.
**28 December 2026 (A-092):** worked out. Cells need about 99.9999%, and titanium under 0.1 parts per million in the melt decides. The parts lists that ask for 99.99% cannot be right. Better than one figure is a limit per metal. The parts lists are not changed here; that is for the panel.

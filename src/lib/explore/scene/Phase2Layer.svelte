<script lang="ts">
	import SwarmCloud from './SwarmCloud.svelte';
	import BomMarker from './BomMarker.svelte';
	import { CLOUDS } from '../core/clouds';
	import Traffic from './Traffic.svelte';
	import { lagrangePosition, moonPosition } from '../core/ephemeris';
	import { itemProgress } from '../core/progress';
	import { explorer } from '../core/state.svelte';
	import { PHASE_COLORS } from '../core/theme';

	// Lunar supply, built only if the demand trigger of rq-1-53 is met
	const drivers = $derived(itemProgress('bom-1-5', 'phase-2', explorer.year));
	const lunar = [{ from: moonPosition, to: (y: number) => lagrangePosition('earth', 'L1', y) }];
</script>

<SwarmCloud spec={CLOUDS.find((c) => c.bomId === 'bom-2-1')!} color={PHASE_COLORS['phase-2']} />
<Traffic routes={lunar} color={PHASE_COLORS['phase-2']} packets={4} active={drivers} />
<BomMarker bomId="bom-2-1" />
<BomMarker bomId="bom-1-5" />

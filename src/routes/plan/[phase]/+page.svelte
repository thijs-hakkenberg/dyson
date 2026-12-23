<script lang="ts">
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { getPhaseById, formatCurrency, getPhaseTimeline, costCaveat, isSpeculative } from '$lib/services/content';
	import BOMTable from '$lib/components/phases/BOMTable.svelte';
	import LLMConsensus from '$lib/components/phases/LLMConsensus.svelte';
	import PhaseDAG from '$lib/components/phases/PhaseDAG.svelte';
	import { CostRangeBar } from '$lib/components/bom';
	import type { TimelineNode } from '$lib/types';
	import { trackPhaseView } from '$lib/services/mixpanel';

	const phaseId = $derived($page.params.phase || '');
	const phase = $derived(getPhaseById(phaseId));
	const timeline = $derived(getPhaseTimeline(phaseId));

	// Track phase view
	$effect(() => {
		if (phase) {
			trackPhaseView(phase.id, phase.title);
		}
	});

	// Calculate cost ranges from BOM items
	const totalCostMin = $derived(
		phase?.bom.reduce((sum, item) => sum + (item.costMin ?? item.totalCost), 0) ?? 0
	);
	const totalCostMax = $derived(
		phase?.bom.reduce((sum, item) => sum + (item.costMax ?? item.totalCost), 0) ?? 0
	);
	const hasCostRangeData = $derived(
		phase?.bom.some(item => item.costMin !== undefined && item.costMax !== undefined) ?? false
	);

	function handleTimelineNodeClick(node: TimelineNode) {
		if (node.linkTo) {
			goto(node.linkTo);
		}
	}

	const statusColors = {
		planned: 'bg-space-600 text-star-dim',
		'in-progress': 'bg-cosmic-blue/20 text-cosmic-cyan',
		completed: 'bg-green-500/20 text-green-400'
	};

	const statusLabels = {
		planned: 'Planned',
		'in-progress': 'In Progress',
		completed: 'Completed'
	};
</script>

<svelte:head>
	<title>{phase ? `Phase ${phase.number}: ${phase.title}` : 'Phase Not Found'} - Project Dyson</title>
</svelte:head>

{#if phase}
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
		<!-- Breadcrumb -->
		<nav class="mb-8">
			<ol class="flex items-center gap-2 text-sm">
				<li><a href="/plan" class="text-star-dim hover:text-cosmic-cyan">Plan</a></li>
				<li class="text-star-faint">/</li>
				<li class="text-star-white">Phase {phase.number}</li>
			</ol>
		</nav>

		<!-- Header -->
		<div class="mb-12">
			<div class="flex items-start gap-6 mb-6">
				<div class="w-20 h-20 rounded-full bg-gradient-to-br from-cosmic-blue to-cosmic-purple flex items-center justify-center flex-shrink-0">
					<span class="text-white font-bold text-3xl">{phase.number}</span>
				</div>
				<div>
					<div class="flex items-center gap-3 mb-2">
						<h1 class="text-4xl font-bold text-star-white">{phase.title}</h1>
						<span class="px-3 py-1 rounded text-sm {statusColors[phase.status]}">
							{statusLabels[phase.status]}
						</span>
					</div>
					<p class="text-lg text-star-dim">{phase.description}</p>
				</div>
			</div>

			{#if isSpeculative(phase.id)}
				<p class="mb-6 p-4 rounded-lg bg-amber-500/10 border border-amber-500/30 text-star-dim">
					<strong class="text-amber-300">Speculative.</strong> This phase is an idea to think with, not a plan. Known
					errors are still open: the published acceleration of the stellar engine is several hundred times too high for
					its thrust, and the costs do not follow from quantities and unit prices. Nothing in Phases 0 to 2 depends on it.
				</p>
			{/if}

			<!-- Stats -->
			<div class="grid grid-cols-2 md:grid-cols-4 gap-4">
				<div class="card-glow p-5">
					<p class="text-sm text-star-faint mb-1">{phase.id === 'phase-0' ? 'Total Cost' : 'Cost, placeholder'}</p>
					<p class="text-2xl font-bold text-sun-gold">{formatCurrency(phase.totalCost)}</p>
					<p class="text-xs text-star-faint mt-1">{costCaveat(phase.id)}</p>
					{#if hasCostRangeData}
						<div class="mt-2">
							<CostRangeBar
								min={totalCostMin}
								expected={phase.totalCost}
								max={totalCostMax}
								showLabels={false}
								compact={true}
							/>
							<p class="text-xs text-star-faint mt-1">
								{formatCurrency(totalCostMin)} - {formatCurrency(totalCostMax)}
							</p>
						</div>
					{/if}
				</div>
				<div class="card-glow p-5">
					<p class="text-sm text-star-faint mb-1">Duration</p>
					<p class="text-2xl font-bold text-star-white">{phase.estimatedDuration}</p>
				</div>
				<div class="card-glow p-5">
					<p class="text-sm text-star-faint mb-1">BOM Items</p>
					<p class="text-2xl font-bold text-star-white">{phase.bom.length}</p>
				</div>
				<div class="card-glow p-5">
					<p class="text-sm text-star-faint mb-1">Dependencies</p>
					<p class="text-2xl font-bold text-star-white">{phase.dependencies.length || 'None'}</p>
				</div>
			</div>
		</div>

		<!-- Objectives -->
		<section class="mb-12">
			<h2 class="text-2xl font-bold text-star-white mb-6">Objectives</h2>
			<div class="card-glow p-6">
				<ul class="grid grid-cols-1 md:grid-cols-2 gap-4">
					{#each phase.objectives as objective}
						<li class="flex items-start gap-3">
							<svg class="w-6 h-6 text-cosmic-cyan flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
							</svg>
							<span class="text-star-dim">{objective}</span>
						</li>
					{/each}
				</ul>
			</div>
		</section>

		<!-- Timeline/DAG View -->
		{#if timeline}
			<section class="mb-12">
				<h2 class="text-2xl font-bold text-star-white mb-6">Project Timeline</h2>
				<PhaseDAG graph={timeline} onNodeClick={handleTimelineNodeClick} />
				<p class="text-sm text-star-faint mt-4">
					Click on activities to view detailed specifications. Gold indicators mark the critical path.
				</p>
			</section>
		{/if}

		<!-- Bill of Materials -->
		<section class="mb-12">
			<h2 class="text-2xl font-bold text-star-white mb-6">Bill of Materials</h2>
			<BOMTable items={phase.bom} phaseId={phase.id} />
			{#if phase.bom.some((b) => b.provisional)}
				<p class="mt-4 text-sm text-star-dim">
					Provisional, before any model review, with order-of-magnitude costs:
					{phase.bom.filter((b) => b.provisional).map((b) => b.name).join(', ')}.
				</p>
			{/if}
		</section>

		<!-- LLM Consensus Analysis -->
		<LLMConsensus {phaseId} />

		<!-- Related Research -->
		{#if phase.relatedResearch.length > 0}
			<section class="mb-12">
				<h2 class="text-2xl font-bold text-star-white mb-6">Related Research Topics</h2>
				<div class="card-glow p-6">
					<div class="flex flex-wrap gap-3">
						{#each phase.relatedResearch as term}
							<a
								href="/research?q={encodeURIComponent(term)}"
								class="px-4 py-2 rounded-full bg-space-600 text-star-dim hover:bg-space-500 hover:text-cosmic-cyan transition-colors"
							>
								{term}
							</a>
						{/each}
					</div>
					<p class="text-sm text-star-faint mt-4">
						Click a topic to search for related papers in the Research Hub.
					</p>
				</div>
			</section>
		{/if}

		<!-- Actions -->
		<section class="flex flex-wrap gap-4">
			<a href="/research" class="btn-primary">
				Explore Related Research
			</a>
			<a href="/plan" class="btn-secondary">
				Back to All Phases
			</a>
		</section>
	</div>
{:else}
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
		<div class="card-glow p-12 text-center">
			<svg class="w-16 h-16 mx-auto mb-4 text-star-faint" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
			</svg>
			<h1 class="text-2xl font-bold text-star-white mb-2">Phase Not Found</h1>
			<p class="text-star-dim mb-6">The requested phase doesn't exist.</p>
			<a href="/plan" class="btn-primary">View All Phases</a>
		</div>
	</div>
{/if}

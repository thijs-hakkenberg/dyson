<script lang="ts">
	import { REPLACED_BY_QUESTION } from '$lib/services/replaced-simulators';
	import type { ResearchQuestion } from '$lib/types/entities';
	import type { DiscussionThread } from '$lib/types/discussion';
	import { phaseOfItem } from '$lib/services/bom/bom-data';
	import { renderMarkdown } from '$lib/utils/markdown';
	import QuestionTypeBadge from './QuestionTypeBadge.svelte';
	import PriorityIndicator from './PriorityIndicator.svelte';
	import ResolutionStatus from './ResolutionStatus.svelte';
	import ResolutionSummary from './ResolutionSummary.svelte';
	import { DiscussionThread as DiscussionThreadComponent } from '$lib/components/discussions';

	interface Props {
		question: ResearchQuestion;
		discussion?: DiscussionThread | null;
	}

	let { question, discussion = null }: Props = $props();

	const phaseLabels: Record<string, string> = {
		'phase-0': 'Phase 0 - Resource Acquisition',
		'phase-1': 'Phase 1 - Initial Swarm Deployment',
		'phase-2': 'Phase 2 - Swarm Expansion',
		'phase-3a': 'Phase 3a - Matrioshka Brain',
		'phase-3b': 'Phase 3b - Stellar Engine'
	};

	const statusColors: Record<string, string> = {
		open: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
		investigating: 'bg-cosmic-blue/20 text-cosmic-cyan border-cosmic-cyan/30',
		answered: 'bg-green-500/20 text-green-400 border-green-500/30',
		deferred: 'bg-space-600 text-star-dim border-space-500'
	};

	const statusLabels: Record<string, string> = {
		open: 'Open',
		investigating: 'Investigating',
		answered: 'Answered',
		deferred: 'Deferred'
	};

	const simulatorDescriptions: Record<string, string> = {
		'minimum-constellation-size': 'A record: it sizes a survey fleet that the plan dropped in October 2026.',
		'onboard-vs-ground-spectral-unmixing': 'Compare on-board vs ground processing with our spectral analysis simulator. See how latency and bandwidth affect survey efficiency.',
		'orbital-location-trade-analysis': 'Compare places for a hub or depot by velocity change, heat and signal delay. It does not choose the orbit of the swarm.',
		'standard-orbit-depot-selection': 'Compare places for a depot, from the Moon to Mercury, by velocity change, heat and signal delay.',
		'shkadov-standoff-distance-optimization': 'Explore Shkadov mirror standoff distance trade-offs with our parametric trade study simulator. Analyze thrust, mass, temperature, and thermal feasibility across 0.1-2.0 AU.',
		'thermal-warping-large-membranes': 'Model thermal warping effects on large membranes with our Monte Carlo simulator. Sweep membrane area and see deflection vs phased array and structural tolerances.',
		'thermodynamic-cascade-efficiency-limits': 'Simulate energy flow through nested Matrioshka brain shells. Determine viable layer count and total system efficiency with TPV and spectral selectivity parameters.',
		'self-replication-closure-threshold': 'Let a fleet of factories copy itself while some fail and all wear out. See how long a target takes, and how often it is never reached.',
		'large-scale-membrane-deployment-dynamics': 'Analyze structural stability and flutter boundaries for large-scale membrane deployment. Map stable vs flutter regimes across diameter and tension.',
		'ml-trajectory-deployment-optimization': 'Compare deployment strategies using neural network trajectory estimation. Evaluate sequential, batch, greedy, and NN-guided approaches head-to-head.',
		'solar-mass-extraction-rate-limits': 'Model solar mass extraction rate limits and stellar response. Sweep extraction rates and visualize stability margins, efficiency, and luminosity impact.'
	};
	// Wrong simulators were taken off; their pages show the results that replace them
	const replaced = $derived(question.slug in REPLACED_BY_QUESTION);
	const simulatorText = $derived(
		replaced
			? 'A simulator stood here and was found wrong. The page now shows the results that replace it, and what was wrong.'
			: simulatorDescriptions[question.slug]
	);

	// Render context markdown if available
	const renderedContext = $derived(
		question.context ? renderMarkdown(question.context) : ''
	);
</script>

<div class="space-y-6">
	<!-- Resolution Summary (if resolved) -->
	{#if question.resolutionStatus && question.resolutionStatus !== 'open'}
		<ResolutionSummary {question} showImplications={true} />
	{/if}

	<!-- Main Content -->
	<div class="card-glow p-6 md:p-8">
		<!-- Status Badges -->
		<div class="flex justify-end gap-2 mb-4">
			{#if question.resolutionStatus && question.resolutionStatus !== 'open'}
				<ResolutionStatus status={question.resolutionStatus} size="md" />
			{/if}
			<span class="px-3 py-1.5 rounded border {statusColors[question.status]}">
				{statusLabels[question.status]}
			</span>
		</div>

		<!-- Title -->
		<h1 class="text-2xl md:text-3xl font-bold text-star-white mb-4">
			{question.title}
		</h1>

		<!-- Badges -->
		<div class="flex flex-wrap items-center gap-3 mb-6">
			<QuestionTypeBadge type={question.questionType} size="lg" />
			<PriorityIndicator priority={question.priority} size="lg" />
		</div>

		<!-- Description (fallback if no context) -->
		{#if !question.context}
			<div class="prose prose-invert max-w-none mb-6">
				<p class="text-star-dim text-lg leading-relaxed">
					{question.description}
				</p>
			</div>
		{/if}

		<!-- Tags -->
		<div class="flex flex-wrap gap-2 mb-6">
			{#each question.tags as tag}
				<span class="px-2 py-1 text-sm rounded bg-space-600 text-star-faint">
					{tag}
				</span>
			{/each}
		</div>

		<!-- Context Section (rich markdown content from file) -->
		{#if renderedContext}
			<div class="prose prose-invert max-w-none mt-8">
				{@html renderedContext}
			</div>
		{/if}

		<!-- Answer (if available) -->
		{#if question.answer}
			<div class="mt-8 p-4 rounded-lg bg-green-500/10 border border-green-500/30">
				<h3 class="text-lg font-semibold text-green-400 mb-2">Answer</h3>
				<p class="text-star-dim">{question.answer}</p>
			</div>
		{/if}

		<!-- References (if available) -->
		{#if question.references && question.references.length > 0}
			<div class="mt-6">
				<h3 class="text-lg font-semibold text-star-white mb-3">References</h3>
				<ul class="list-disc list-inside text-star-dim space-y-1">
					{#each question.references as ref}
						<li>{ref}</li>
					{/each}
				</ul>
			</div>
		{/if}

		<!-- Interactive Tool Link (for simulation questions with available tools) -->
		{#if question.questionType === 'simulation' && simulatorText}
			<div class="mt-8 p-6 rounded-lg bg-cosmic-cyan/10 border border-cosmic-cyan/30">
				<div class="flex items-start gap-4">
					<div class="p-3 rounded-lg bg-cosmic-cyan/20">
						<svg class="w-6 h-6 text-cosmic-cyan" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
								d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
						</svg>
					</div>
					<div class="flex-1">
						<h3 class="text-lg font-semibold text-cosmic-cyan mb-2">{replaced ? 'Results in place of a simulator' : 'Interactive simulator'}</h3>
						<p class="text-star-dim text-sm mb-4">
							{simulatorText}
						</p>
						<a
							href="/questions/{question.slug}/simulator"
							class="btn-primary inline-flex items-center gap-2"
						>
							<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
							</svg>
							{replaced ? 'See the results' : 'Open the simulator'}
						</a>
					</div>
				</div>
			</div>
		{/if}

		<!-- Discussion Thread Link (for discussion questions without thread yet) -->
		{#if question.questionType === 'discussion' && !discussion}
			<div class="mt-8 p-6 rounded-lg bg-purple-500/10 border border-purple-500/30">
				<div class="flex items-start gap-4">
					<div class="p-3 rounded-lg bg-purple-500/20">
						<svg class="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
								d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
						</svg>
					</div>
					<div class="flex-1">
						<h3 class="text-lg font-semibold text-purple-400 mb-2">Multi-Model Discussion Available</h3>
						<p class="text-star-dim text-sm mb-4">
							This discussion-type question can be deliberated by Claude, Gemini, and GPT using our multi-model discussion system.
							No discussion thread has been started yet.
						</p>
						<div class="text-xs text-star-faint bg-space-700 rounded p-3 font-mono">
							node scripts/run-discussion.js --question={question.slug} --auto
						</div>
					</div>
				</div>
			</div>
		{/if}
	</div>

	<!-- Discussion Thread (for discussion questions with an active thread) -->
	{#if question.questionType === 'discussion' && discussion}
		<DiscussionThreadComponent thread={discussion} questionSlug={question.slug} />
	{/if}

	<!-- Metadata Panel -->
	<div class="card-glow p-6">
		<h3 class="text-lg font-bold text-star-white mb-4">Question Details</h3>

		<dl class="space-y-4">
			<!-- Source Phase -->
			<div>
				<dt class="text-xs text-star-faint uppercase tracking-wider mb-1">Source Phase</dt>
				<dd>
					<a
						href="/plan/{question.sourcePhaseId}"
						class="text-cosmic-cyan hover:underline"
					>
						{phaseLabels[question.sourcePhaseId]}
					</a>
				</dd>
			</div>

			<!-- Source BOM Item -->
			<div>
				<dt class="text-xs text-star-faint uppercase tracking-wider mb-1">Source BOM Item</dt>
				<dd>
					<a
						href="/plan/{phaseOfItem(question.sourceBOMItemSlug) ?? question.sourcePhaseId}/bom/{question.sourceBOMItemSlug}"
						class="text-cosmic-cyan hover:underline"
					>
						{question.sourceBOMItemName || question.sourceBOMItemSlug}
					</a>
				</dd>
			</div>

			<!-- Question ID -->
			<div>
				<dt class="text-xs text-star-faint uppercase tracking-wider mb-1">Question ID</dt>
				<dd class="font-mono text-star-dim">{question.id}</dd>
			</div>

			<!-- Created Date -->
			<div>
				<dt class="text-xs text-star-faint uppercase tracking-wider mb-1">Created</dt>
				<dd class="text-star-dim">{question.createdDate}</dd>
			</div>

			<!-- Related BOM Items -->
			{#if question.relatedBOMItems.length > 0}
				<div>
					<dt class="text-xs text-star-faint uppercase tracking-wider mb-1">Related BOM Items</dt>
					<dd class="flex flex-wrap gap-1">
						{#each question.relatedBOMItems as bomId}
							<span class="px-2 py-0.5 text-xs rounded bg-space-600 text-star-dim font-mono">
								{bomId}
							</span>
						{/each}
					</dd>
				</div>
			{/if}
		</dl>
	</div>
</div>

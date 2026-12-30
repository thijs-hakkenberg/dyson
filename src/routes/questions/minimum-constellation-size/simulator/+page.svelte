<script lang="ts">
	import { ConstellationSimulator } from '$lib/components/simulators';

	let { data } = $props();
</script>

<svelte:head>
	<title>{data.title} - Project Dyson</title>
	<meta name="description" content={data.description} />
</svelte:head>

<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
	<!-- Breadcrumb -->
	<nav class="mb-8">
		<ol class="flex items-center gap-2 text-sm flex-wrap">
			<li><a href="/questions" class="text-star-dim hover:text-cosmic-cyan">Questions</a></li>
			<li class="text-star-faint">/</li>
			<li>
				<a
					href="/questions/{data.questionSlug}"
					class="text-star-dim hover:text-cosmic-cyan"
				>
					Minimum Constellation Size
				</a>
			</li>
			<li class="text-star-faint">/</li>
			<li class="text-star-white">Simulator</li>
		</ol>
	</nav>

	<!-- Back Link -->
	<div class="mb-8">
		<a
			href="/questions/{data.questionSlug}"
			class="inline-flex items-center gap-2 text-cosmic-cyan hover:underline"
		>
			<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
			</svg>
			Back to Research Question
		</a>
	</div>

	<p class="max-w-3xl mx-auto mb-10 p-4 rounded-lg border border-sun-gold/40 bg-sun-gold/10 text-sm text-star-dim">
		<strong class="text-star-white">Overtaken.</strong> This sizes a survey fleet that the plan dropped in October 2026 for six scouts
		that visit asteroids one by one. It flies past made-up asteroids and its loss of 3% a year is assumed. Kept as a record.
	</p>

	<!-- Simulator -->
	<ConstellationSimulator />

	<!-- Context Link -->
	<div class="mt-12 text-center">
		<p class="text-star-dim mb-4">
			This simulator was built to investigate research question
			<a href="/questions/{data.questionSlug}" class="text-cosmic-cyan hover:underline">
				RQ-0-3: Minimum constellation size for survey coverage
			</a>
		</p>
		<a
			href="/plan/phase-0/bom/prospecting-satellites"
			class="text-sm text-star-faint hover:text-cosmic-cyan transition-colors"
		>
			View Prospecting Satellites BOM Item
		</a>
	</div>
</div>

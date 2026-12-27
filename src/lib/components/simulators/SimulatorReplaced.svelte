<script lang="ts">
	import type { ReplacedSimulator } from '$lib/services/replaced-simulators';

	interface Props {
		questionSlug: string;
		result: ReplacedSimulator;
	}

	let { questionSlug, result }: Props = $props();
</script>

<!-- Stands where a simulator was found wrong and taken off; see SITE-UPDATES.md -->
<section class="max-w-3xl mx-auto">
	<h1 class="text-3xl font-bold text-star-white mb-4">{result.title}</h1>
	<p class="text-star-dim mb-6">
		An interactive simulator stood here until 28 December 2026. {result.fault} These are the results that replace it.
	</p>
	<div class="overflow-x-auto mb-6">
		<table class="w-full text-left text-sm">
			<thead>
				<tr class="border-b border-star-faint/40 text-star-white">
					<th scope="col" class="py-2 pr-4">{result.columns[0]}</th>
					<th scope="col" class="py-2">{result.columns[1]}</th>
				</tr>
			</thead>
			<tbody>
				{#each result.rows as [what, value] (what)}
					<tr class="border-b border-star-faint/20 align-top text-star-dim">
						<td class="py-2 pr-4">{what}</td>
						<td class="py-2 text-star-white">{value}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="text-sm text-star-dim">
		Screening models by one author, not reviewed from outside. Source: <code>{result.source}</code> in the
		dyson-research repository.
		<a href="/questions/{questionSlug}" class="text-cosmic-cyan hover:underline">Read the full result on the question page</a>.
	</p>
</section>

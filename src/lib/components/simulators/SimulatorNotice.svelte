<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		questionSlug: string;
		children: Snippet;
	}

	let { questionSlug, children }: Props = $props();
</script>

<!-- For a simulator that is known to be wrong and not repaired yet; see SITE-UPDATES.md -->
<aside class="max-w-3xl mx-auto mb-10 p-4 rounded-lg bg-sun-red/10 border border-sun-red/40">
	<p class="font-semibold text-star-white mb-1">Do not use this simulator's results</p>
	<p class="text-sm text-star-dim">
		{@render children()}
		<a href="/questions/{questionSlug}" class="text-cosmic-cyan hover:underline">See the newer result on the question page</a>.
	</p>
</aside>

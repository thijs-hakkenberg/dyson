<script lang="ts">
	let { data } = $props();
	const s = $derived(data.status);
	const c = $derived(data.counts);
	const date = $derived(
		new Date(`${s.updated}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
	);
	const totals = $derived([
		['Questions answered', c.answered],
		['Under investigation', c.investigating],
		['Open questions', c.open],
		['Contradictions still open', c.issues]
	]);
</script>

<svelte:head>
	<title>Where we stand - Project Dyson</title>
	<meta name="description" content="What Project Dyson knows, what it got wrong, and what comes next." />
</svelte:head>

{#snippet entry(e: { text: string; link?: string })}
	{e.text}
	{#if e.link}
		<a href={e.link} class="text-cosmic-cyan hover:underline whitespace-nowrap" aria-label="More about: {e.text}">More &rarr;</a>
	{/if}
{/snippet}

<div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
	<header class="mb-10">
		<h1 class="text-4xl font-bold text-star-white mb-4">Where we stand</h1>
		<p class="text-lg text-star-dim mb-3">{s.summary}</p>
		<p class="text-sm text-star-faint">Last updated {date}</p>
	</header>

	<dl class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-14">
		{#each totals as [label, n] (label)}
			<div class="card-glow p-4 flex flex-col-reverse justify-end">
				<dt class="text-sm text-star-dim">{label}</dt>
				<dd class="text-3xl font-bold text-star-white">{n}</dd>
			</div>
		{/each}
	</dl>

	<section class="mb-14">
		<h2 class="text-2xl font-bold text-star-white mb-2">What comes next</h2>
		<p class="text-star-dim mb-6">Grouped by who can do it.</p>
		<div class="space-y-6">
			{#each s.next as group (group.who)}
				<div class="card-glow p-6">
					<h3 class="text-lg font-semibold text-star-white">{group.who}</h3>
					<p class="text-sm text-star-faint mb-4">{group.note}</p>
					<ul class="space-y-3">
						{#each group.items as item (item.text)}
							<li class="text-star-dim">{@render entry(item)}</li>
						{/each}
					</ul>
				</div>
			{/each}
		</div>
	</section>

	<section class="mb-14">
		<h2 class="text-2xl font-bold text-star-white mb-2">What we know now</h2>
		<p class="text-star-dim mb-6">From our own models. The ranges are wide, and no outside expert has checked them.</p>
		<ul class="space-y-4 list-disc pl-5 marker:text-star-faint">
			{#each s.known as item (item.text)}
				<li class="text-star-dim">{@render entry(item)}</li>
			{/each}
		</ul>
	</section>

	<section class="mb-14">
		<h2 class="text-2xl font-bold text-star-white mb-2">What we got wrong</h2>
		<p class="text-star-dim mb-6">Found by checking our own work in December 2026.</p>
		<ul class="space-y-4 list-disc pl-5 marker:text-star-faint">
			{#each s.corrected as item (item.text)}
				<li class="text-star-dim">{@render entry(item)}</li>
			{/each}
		</ul>
	</section>

	<section class="mb-14">
		<h2 class="text-2xl font-bold text-star-white mb-2">Choices we are betting on</h2>
		<p class="text-star-dim mb-6">Each page gives our current bet and what would make us change it.</p>
		<ul class="space-y-3 list-disc pl-5 marker:text-star-faint">
			{#each data.bets as bet (bet.slug)}
				<li><a href="/questions/{bet.slug}" class="text-cosmic-cyan hover:underline">{bet.title}</a></li>
			{/each}
		</ul>
	</section>

	<p class="text-sm text-star-dim">
		The working records are public:
		<a class="text-cosmic-cyan hover:underline" href="https://github.com/thijs-hakkenberg/dyson-research/blob/main/reconciliation/REGISTER.yaml">all actions</a>,
		<a class="text-cosmic-cyan hover:underline" href="https://github.com/thijs-hakkenberg/dyson/blob/main/src/lib/explore/CONSENSUS-ISSUES.md">all contradictions</a>
		and the <a class="text-cosmic-cyan hover:underline" href="/changelog">changelog</a>.
	</p>
</div>

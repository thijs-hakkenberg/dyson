import type { PageLoad } from './$types';

export const prerender = true;

export const load: PageLoad = async () => {
	return {
		title: 'How Fast Do Factories Copy Themselves? Simulator',
		description:
			'A fleet of factories copies itself while some fail and all wear out: time to a target, and how often it never gets there',
		questionSlug: 'self-replication-closure-threshold'
	};
};

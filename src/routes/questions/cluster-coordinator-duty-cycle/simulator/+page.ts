import type { PageLoad } from './$types';

export const prerender = true;

export const load: PageLoad = async () => {
	return {
		title: 'Cluster Coordinator Duty Cycle: results',
		description: 'Results that replace a simulator found wrong and taken off the site',
		questionSlug: 'cluster-coordinator-duty-cycle'
	};
};

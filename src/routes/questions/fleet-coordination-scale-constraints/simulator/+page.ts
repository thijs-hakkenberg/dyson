import type { PageLoad } from './$types';

export const prerender = true;

export const load: PageLoad = async () => {
	return {
		title: 'Fleet Coordination Scale Constraints: results',
		description: 'Results that replace a simulator found wrong and taken off the site',
		questionSlug: 'fleet-coordination-scale-constraints'
	};
};

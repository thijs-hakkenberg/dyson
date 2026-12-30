/**
 * Results in place of the fleet simulator
 */

import type { PageLoad } from './$types';

export const prerender = true;

export const load: PageLoad = async () => {
	return {
		title: 'Fleet Size vs Vehicle Capacity: results',
		description:
			'Results that replace a simulator found wrong and taken off the site',
		questionSlug: 'fleet-size-vs-vehicle-capacity'
	};
};

/**
 * Depot Logistics Simulator Page Load
 */

import type { PageLoad } from './$types';

export const prerender = true;

export const load: PageLoad = async () => {
	return {
		title: 'Depot Spacing Logistics: results',
		description: 'Results that replace a simulator found wrong and taken off the site',
		questionSlug: 'depot-spacing-logistics-architecture'
	};
};

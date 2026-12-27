/**
 * ISRU Manufacturing Transition Point Simulator Page Load
 */

import type { PageLoad } from './$types';

export const prerender = true;

export const load: PageLoad = async () => {
	return {
		title: 'ISRU Manufacturing Transition Point: results',
		description: 'Results that replace a simulator found wrong and taken off the site',
		questionSlug: 'isru-manufacturing-transition-point'
	};
};

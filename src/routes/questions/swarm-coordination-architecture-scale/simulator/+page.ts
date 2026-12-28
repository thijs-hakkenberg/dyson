/**
 * Swarm Coordination Architecture Simulator Page Load
 */

import type { PageLoad } from './$types';

export const prerender = true;

export const load: PageLoad = async () => {
	return {
		title: 'Swarm Coordination Architecture: results',
		description: 'Results that replace a simulator found wrong and taken off the site',
		questionSlug: 'swarm-coordination-architecture-scale'
	};
};

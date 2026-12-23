/**
 * BOM Item Page Load Function
 *
 * Pre-loads phase data and item metadata on the server for better performance and SEO.
 */

import type { PageLoad } from './$types';
import { getPhaseById } from '$lib/services/content';
import { getBOMItemBySlug, fetchAllBOMSpecs } from '$lib/services/bom';
import { fetchQuestionsForBOMItemSlug } from '$lib/services/questions';

export const load: PageLoad = async ({ params, fetch }) => {
	const phase = getPhaseById(params.phase);
	const itemMeta = getBOMItemBySlug(params.item);

	// Only fetch specs if we have valid phase and item
	let specs = null;
	if (phase && itemMeta && !itemMeta.provisional) {
		specs = await fetchAllBOMSpecs(params.phase, params.item);
	}

	// Provisional items have a proposal document instead of model specs
	let proposal: string | null = null;
	if (itemMeta?.provisional) {
		const r = await fetch(`/content/bom-specs/${params.phase}/${params.item}/proposal.md`);
		if (r.ok) proposal = (await r.text()).replace(/^---[\s\S]*?---\s*/, '');
	}

	// Get related research questions
	const relatedQuestions = await fetchQuestionsForBOMItemSlug(params.item);

	return {
		phase,
		itemMeta,
		specs,
		proposal,
		relatedQuestions,
		phaseId: params.phase,
		itemSlug: params.item
	};
};

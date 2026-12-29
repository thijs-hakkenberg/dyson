import yaml from 'js-yaml';
import type { PageServerLoad } from './$types';
import raw from '../../content/status.yaml?raw';
import { fetchAllQuestions } from '$lib/services/questions';
import issueLog from '$lib/explore/CONSENSUS-ISSUES.md?raw';

interface Entry {
	id?: string;
	text: string;
	link?: string;
}
interface Status {
	updated: string;
	summary: string;
	known: Entry[];
	corrected: Entry[];
	next: { who: string; note: string; items: Entry[] }[];
}

export const prerender = true;

export const load: PageServerLoad = async () => {
	const questions = await fetchAllQuestions();
	const count = (s: string) => questions.filter((q) => q.status === s).length;
	return {
		status: yaml.load(raw) as Status,
		counts: {
			answered: count('answered'),
			investigating: count('investigating'),
			open: count('open'),
			issues: (issueLog.match(/^### CI-\d+ · .* · open\b/gm) ?? []).length
		},
		// A programme trade carries a proposed bet and what would overturn it
		bets: questions.filter((q) => q.questionType === 'programme-trade').map((q) => ({ slug: q.slug, title: q.title }))
	};
};

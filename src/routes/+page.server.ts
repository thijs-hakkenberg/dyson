/**
 * Homepage Load Function
 *
 * Fetches recent blog posts and live question counts for the homepage.
 */

import type { PageServerLoad } from './$types';
import { fetchAllBlogPosts } from '$lib/services/blog';
import { fetchAllQuestions } from '$lib/services/questions';

export const load: PageServerLoad = async () => {
	const posts = await fetchAllBlogPosts();
	const recentPosts = posts.slice(0, 3);

	const questions = await fetchAllQuestions();
	const count = (status: string) => questions.filter((q) => q.status === status).length;

	return {
		recentPosts,
		questionCounts: { total: questions.length, answered: count('answered'), investigating: count('investigating') }
	};
};

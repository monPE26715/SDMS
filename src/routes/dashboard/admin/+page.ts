import { getAllMatches } from '#lib/utils.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ data }) => {
	const matches = await getAllMatches(90);

	return {
		matches,
		availableUsers: data.availableUsers || [],
		totalUsers: data.totalUsers || 0
	};
};

import { getAllMatches } from '$lib/utils';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
	const matches = await getAllMatches(90);
	return { matches };
};

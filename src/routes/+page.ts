import { getAllMatches } from '$lib/utils';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
	try {
		return { 
			matches: await getAllMatches(90)
		};
	} catch {
		return {
			matches: []
		}
	}
};

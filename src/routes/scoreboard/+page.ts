import { getAllScores } from '#lib/utils.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
	const scores = await getAllScores();
	return { scores };
};

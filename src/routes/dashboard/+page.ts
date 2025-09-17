import { getAllMatches } from '$lib/utils';
import type { PageLoad } from './$types';
import { getMemberCount } from '$lib/utils';

export const load: PageLoad = async () => {
	const colors = ['Red', 'Blue', 'Green', 'Yellow', 'Pink', 'Purple'];

	const counts = await Promise.all(
		colors.map(async (color) => {
			try {
				return await getMemberCount(color);
			} catch {
				return 0;
			}
		})
	);

	const overview = colors.reduce(
		(acc, color, index) => {
			acc[color] = counts[index];
			return acc;
		},
		{} as Record<string, number>
	);
	const matches = await getAllMatches(90);
	console.log(overview)
	return { overview, matches };
}

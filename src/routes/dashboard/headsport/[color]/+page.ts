import type { PageLoad } from './$types';
import { getAllSports } from '$lib/utils';

export const load: PageLoad = async ({ params }) => {
	// Get all sports from database
	const allSports = await getAllSports();
	
	return {
		color: params.color,
		sports: allSports
	};
};

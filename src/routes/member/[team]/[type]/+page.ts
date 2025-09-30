import { getRequirementBySport } from '$lib/utils';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => {
	const team = params.team;
	const type = params.type;

	// fetch from utils
	const requirement = await getRequirementBySport(type);

	// group requirements by sport_name + type
	const grouped: Record<string, any[]> = {};

	for (const row of requirement) {
		const key = `${row.type}`; // e.g. "Basketball_junior"
		if (!grouped[key]) {
			grouped[key] = row.player;
		}
	}

	return { requirement: grouped, member };
};

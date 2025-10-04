import { getMemberInSportBySport, getRequirementBySport, searchForMemberData } from '$lib/utils';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => {
	const team = params.team;
	const type = params.type;

	// fetch from utils
	const requirement = await getRequirementBySport(type);
	const member = await getMemberInSportBySport(team, type);

	// group requirements by sport_name + type
	const grouped: Record<string, number> = {};

	for (const row of requirement) {
		const key = `${row.type}`;
		if (!grouped[key]) {
			grouped[key] = row.player;
		}
	}

	const grouped_memeber = member.reduce<Record<string, typeof member>>((acc, member) => {
	const type = member.sport_type || "unknown"; // fallback if missing
	if (!acc[type]) acc[type] = [];
	acc[type].push(member);
	return acc;
	}, {});
	

	return { requirement: grouped, members: grouped_memeber };
};


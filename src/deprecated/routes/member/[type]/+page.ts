import { getMemberInSportBySport, getRequirementBySport, searchForMemberData } from '$lib/utils';
import type { Models } from 'node-appwrite';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => {
	const team = params.team;
	const type = params.type;

	const requirement = await getRequirementBySport(type);

	// group requirements by sport_type
	const grouped: Record<string, number> = {};
	for (const row of requirement) {
		const key = row.type;
		if (!grouped[key]) {
			grouped[key] = row.player;
		}
	}

	const member = await getMemberInSportBySport(team, type);

	// start grouped_member as an object (not null)
	let grouped_member: Record<string, typeof member> = {};

	// initialize all keys from requirement
	for (const key of Object.keys(grouped)) {
		grouped_member[key] = [];
	}

	if (member.length > 0) {
		grouped_member = member.reduce<Record<string, typeof member>>((acc, m) => {
			// make sure all requirement keys exist
			for (const key of Object.keys(grouped)) {
				if (!acc[key]) acc[key] = [];
			}

			const sportType = m.sport_type || 'unknown';
			if (!acc[sportType]) acc[sportType] = [];
			acc[sportType].push(m);

			return acc;
		}, grouped_member);
	}

	console.log(grouped_member);

	return { requirement: grouped, members: grouped_member };
};

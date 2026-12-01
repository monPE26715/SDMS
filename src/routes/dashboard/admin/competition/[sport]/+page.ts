// +page.ts
import {
	getAllGroupStageTeamFromSport,
	getAllMatchesFromSportAndMatchType,
	getAllSports,
	getAllSportType,
	getRequirementBySport
} from '#lib/utils.ts';
import type { PageLoad } from './$types';

function groupBySportTypeAndGroup(data: any) {
	const grouped: Record<string, Record<string, any>> = {};
	for (const row of data) {
		const { sport_id, type_id, group } = row;
		if (!grouped[type_id]) grouped[type_id] = {};
		if (!grouped[type_id][group]) grouped[type_id][group] = [];

		grouped[type_id][group].push(row);
	}

	return grouped;
}

function groupMatchesByTypeAndGroup(matches: any) {
	const result: Record<string, Record<string, any[]>> = {};

	for (const match of matches) {
		const type = match.type_id;
		const groupChar = match.$id.slice(-1); // last character of match_id, e.g. 'A' or 'B'
		const group = groupChar === 'A' ? 'A' : groupChar === 'B' ? 'B' : 'Unknown';

		if (!result[type]) {
			result[type] = { A: [], B: [] };
		}

		if (group === 'A' || group === 'B') {
			result[type][group].push(match);
		}
	}

	return result;
}

export const load: PageLoad = async ({ params }) => {
	// Execute all queries in parallel
	const [
		allSport_raw,
		allSportType_raw,
		allGroupStageTeam_raw,
		allSportMatches_raw,
		sport_requirement_raw
	] = await Promise.all([
		getAllSports(),
		getAllSportType(),
		getAllGroupStageTeamFromSport(params.sport),
		getAllMatchesFromSportAndMatchType(params.sport, 'knockout'),
		getRequirementBySport(params.sport)
	]);

	const allSportMatches = groupMatchesByTypeAndGroup(allSportMatches_raw);

	const sportType: string[] = [];
	sport_requirement_raw.forEach((row) => {
		sportType.push(row.type);
	});

	const allSport: Record<string, string> = {};
	for (const sport of allSport_raw) {
		allSport[sport.sport_id] = sport.thai_name;
	}

	const allSportType: Record<string, string> = {};
	for (const sport of allSportType_raw) {
		allSportType[sport.type_id] = sport.thai_name;
	}

	let AllGroupStageTeam = groupBySportTypeAndGroup(allGroupStageTeam_raw);
	for (let type of sportType) {
		if (AllGroupStageTeam[type] != undefined) continue;
		AllGroupStageTeam[type] = {};
	}

	return { sportType, allSport, allSportType, AllGroupStageTeam, allSportMatches };
};

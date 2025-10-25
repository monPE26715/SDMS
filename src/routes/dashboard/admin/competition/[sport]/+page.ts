// +page.ts
import { getAllGroupStageTeamFromSport, getAllMatches, getAllMatchesFromSportAndMatchType, getAllMatchesFromSportAndType, getAllSportRequirements, getAllSports, getAllSportType, getRequirementBySport } from '$lib/utils';
import type { PageLoad } from './$types';



function groupBySportTypeAndGroup(data: any) {
	const grouped: Record<
		string,
		Record<
			string,
			any
		>
	> = {};
	for (const row of data) {
		const { sport_id, type_id, group } = row;
		if (!grouped[type_id]) grouped[type_id] = {};
		if (!grouped[type_id][group]) grouped[type_id][group] = [];

		grouped[type_id][group].push(row);
	}

	return grouped;
}

function groupMatchesByTypeAndGroup(matches: any) {
    const result: Record<string, Record<string,any[]>> = {};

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

export const load: PageLoad = async ({params}) => {
    const allSport_raw = await getAllSports()
    const allSportType_raw = await getAllSportType()
    const allGroupStageTeam_raw = await getAllGroupStageTeamFromSport(params.sport)
    const allSportMatches_raw = await getAllMatchesFromSportAndMatchType(params.sport, 'knockout')
    const sport_requirement_raw = await getRequirementBySport(params.sport);

    const allSportMatches = groupMatchesByTypeAndGroup(allSportMatches_raw)
    
    console.log(sport_requirement_raw)
    console.log(allGroupStageTeam_raw)
    // Suppose your data is in a variable called `rows`
    const sportType: string[] = [];
    sport_requirement_raw.forEach((row) => {
        sportType.push(row.type)
    });
    
    const allSport: Record<string, string> = {};
    for (const sport of allSport_raw) {
        allSport[sport.sport_id] = sport.thai_name;
    }
    
    console.log(allSportType_raw)
    
    const allSportType: Record<string, string> = {};
    for (const sport of allSportType_raw) {
        allSportType[sport.type_id] = sport.thai_name;
    }
    console.log(allSportType)
    
    let AllGroupStageTeam = groupBySportTypeAndGroup(allGroupStageTeam_raw)
    for (let type of sportType) {
        if (AllGroupStageTeam[type] != undefined) continue;
        AllGroupStageTeam[type] = {}
    }
    console.log(AllGroupStageTeam)
    console.log(allSportMatches)
    return {sportType, allSport, allSportType, AllGroupStageTeam, allSportMatches}
};

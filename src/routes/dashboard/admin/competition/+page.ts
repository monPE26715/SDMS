// +page.ts
import { getAllSportRequirements, getAllSports, getAllSportType } from '$lib/utils';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
    const allSport_raw = await getAllSports()
    const allSportType_raw = await getAllSportType()
	const sport_requirement_raw = await getAllSportRequirements();
	console.log(sport_requirement_raw)
	
    // Suppose your data is in a variable called `rows`
    const sportType: Record<string, string[]> = {};

    sport_requirement_raw.forEach((row) => {
        if (!sportType[row.sport_name]) {
            sportType[row.sport_name] = [];
        }
        if (!sportType[row.sport_name].includes(row.type)) {
            sportType[row.sport_name].push(row.type);
        }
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

    return {sportType, allSport, allSportType}
};

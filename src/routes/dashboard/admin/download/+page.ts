// +page.ts
import { getAllMatchSchedule, getAllSportRequirements, getAllSports, getAllSportType,  getAllSportRequirementOnlyType, getAllMatchesFromSport } from '$lib/utils';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
    const allSport_raw = await getAllSports()
    const allSportType_raw = await getAllSportType()
    const sport_requirement_raw = await getAllSportRequirementOnlyType();
    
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
    console.log(allSport_raw)

    const allSport: Record<string, string> = {};
    for (const sport of allSport_raw) {
        allSport[sport.sport_id] = sport.thai_name;
    }

    const allSportFormat: Record<string, string> = {};
    for (const sport of allSport_raw) {
        allSportFormat[sport.sport_id] = sport.format;
    }

    console.log(allSportType_raw)

    const allSportType: Record<string, string> = {};
    for (const sport of allSportType_raw) {
        allSportType[sport.type_id] = sport.thai_name;
    }


    return {sportType, allSport, allSportType, allSportFormat}
};

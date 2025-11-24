// ดึงข้อมูลจาก UserID

import { getAllGroupStageTeamFromSport, getAllMatches, getAllMatchesFromSportAndType, getAllSportRequirements, getAllSports, getAllSportType, getRequirementBySport } from '$lib/utils';
import type { PageLoad } from './$types';



export const load: PageLoad = async ({params}) => {
    let UserID = {
        seth: 12321312
    }
    return { UserID }
};

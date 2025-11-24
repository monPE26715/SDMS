import { matchmaking } from '$lib/utils';
import sports_id from '$lib/databases/sports_id';
import sports_requirement from '$lib/databases/sports_requirement';
import sports_types from '$lib/databases/sports_types';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
    // let allSports = await getAllSports()
    
    // // Filter out all running-related sports
    // let filteredSports = allSports.filter((sport: any) => {
    //     const sportId = sport.sport_id || '';
    //     return !sportId.includes('running') && sportId !== 'running';
    // });
    
    // // Sort to place female_basketball after basketball
    // let sportname = filteredSports.sort((a: any, b: any) => {
    //     const aId = a.sport_id || '';
    //     const bId = b.sport_id || '';
        
    //     // If a is basketball and b is female_basketball, keep order
    //     if (aId === 'basketball' && bId === 'female_basketball') return -1;
    //     if (aId === 'female_basketball' && bId === 'basketball') return 1;
        
    //     // If a is female_basketball and b is not basketball, move female_basketball before b
    //     if (aId === 'female_basketball' && bId !== 'basketball') {
    //         // Find basketball index
    //         const basketballIndex = filteredSports.findIndex((s: any) => s.sport_id === 'basketball');
    //         const bIndex = filteredSports.findIndex((s: any) => s.sport_id === bId);
    //         if (basketballIndex !== -1 && bIndex > basketballIndex) return -1;
    //     }
        
    //     // Keep original order for others
    //     return 0;
    // });
    
    // let sport_requirement_raw = await getAllSportRequirements()
    // console.log(sport_requirement_raw)

    let allSportType : Record<string, string[]> = {}
   //allSportType['volleyball'] = []

    //จัดระเบียบข้อมูลให้สวยงาม
    for (let sport_requirement of sports_requirement) {
        const sportId = sport_requirement.sport_name;
        //ตรวจสอบก่อนว่ามีอยู่จริงไหม
        if (!allSportType[sportId]) {
            allSportType[sportId] = [];
        }
        if (!allSportType[sportId].includes(sport_requirement.type)) {
            allSportType[sportId].push(sport_requirement.type);
        }
    }

    // let typeThaiName_raw = await sportTypes()

    let typeThaiName : Record<string, string> = {}

    for (let t of sports_types) {
        typeThaiName[t.type_id] = t.thai_name;
    }

    /* for (let sport_requirement of sport_requirement_raw) {
        allSportType[sport_requirement.name].push(sport_requirement.type)
    } */

    // Load matchmaking data (only online matches)
    let allMatchmaking = await matchmaking();
    let onlineMatches = allMatchmaking.filter((m: any) => m.online === true);

    return { 
        sportname: Array.from(sports_id.values()).filter(sport => !sport.includes('running')), 
        allSportType, 
        typeThaiName, 
        matchmakingData: onlineMatches 
    }
};

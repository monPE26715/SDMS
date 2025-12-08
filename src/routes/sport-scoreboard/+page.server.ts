import { matchmaking, getAllMedalWithSportID } from '$lib/utils';
import sports_id from '$lib/databases/sports_id';
import sports_requirement from '$lib/databases/sports_requirement';
import sports_types from '$lib/databases/sports_types';
import type { PageServerLoad } from './$types';

import { SDMS_PRESENTATION } from '$env/static/private';
export const prerender = SDMS_PRESENTATION === 'true';

export const load: PageServerLoad = async () => {
    let allSportType: Record<string, string[]> = {}
    // allSportType['volleyball'] = []

    // จัดระเบียบข้อมูลให้สวยงาม
    for (let sport_requirement of sports_requirement) {
        const sportId = sport_requirement.sport_name;
        // ตรวจสอบก่อนว่ามีอยู่จริงไหม
        if (!allSportType[sportId]) {
            allSportType[sportId] = [];
        }
        if (!allSportType[sportId].includes(sport_requirement.type)) {
            allSportType[sportId].push(sport_requirement.type);
        }
    }

    // let typeThaiName_raw = await sportTypes()

    let typeThaiName: Record<string, string> = {}

    for (let t of sports_types) {
        typeThaiName[t.type_id] = t.thai_name;
    }

    // for (let sport_requirement of sport_requirement_raw) {
    //     allSportType[sport_requirement.name].push(sport_requirement.type)
    // }

    // Load matchmaking data (only online matches)
    let allMatchmaking = await matchmaking();
    let matchmakingData = allMatchmaking.filter((m: any) => m.online === true);

    // medal data stuff
    const medalData = [];

    // If prerendering is enabled, do this ONCE on the server. Otherwise, delegate the duty to client. (do not recommend)
    if (prerender) {
        const thaiToEng : any = {
            "แดง": "red",
            "น้ำเงิน": "blue",
            "เขียว": "green",
            "เหลือง": "yellow",
            "ม่วง": "purple",
            "ชมพู": "pink"
        };

        let sportToQuery = ["football", "basketball", "female_basketball", "volleyball", "basketball_3x3", "table_tennis", "badminton", "sepaktakraw", "esport", "frisbee", "petanque"]
        let allMedals = await getAllMedalWithSportID(sportToQuery)

        const teamMeta: any = {
            red:    { color: "Red", thai: "แดง",    bgClass: "bg-red-600" },
            blue:   { color: "Blue", thai: "น้ำเงิน", bgClass: "bg-blue-600" },
            green:  { color: "Green", thai: "เขียว",  bgClass: "bg-green-600" },
            yellow: { color: "Yellow", thai: "เหลือง", bgClass: "bg-yellow-500" },
            purple: { color: "Purple", thai: "ม่วง",   bgClass: "bg-purple-600" },
            pink:   { color: "Pink", thai: "ชมพู",    bgClass: "bg-pink-500" }
        };

        for (const thaiTeam in allMedals) {
            const engTeam = thaiToEng[thaiTeam]; // convert THAI → ENGLISH key

            if (engTeam && teamMeta[engTeam]) {
                const medal = allMedals[thaiTeam];

                medalData.push({
                    color: teamMeta[engTeam].color,
                    thai: teamMeta[engTeam].thai,
                    bgClass: teamMeta[engTeam].bgClass,
                    gold: medal.gold || 0,
                    silver: medal.silver || 0,
                    bronze: medal.bronze || 0
                });
            }
        }
    }
    
    return {
        sportname: Array.from(sports_id.values()).filter(sport => !sport.includes('running')),
        allSportType,
        typeThaiName,
        matchmakingData,
        medalData
    }
};

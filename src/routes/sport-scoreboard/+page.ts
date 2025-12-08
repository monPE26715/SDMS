import { matchmaking, getAllMedalWithSportID} from '$lib/utils';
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

    /* const thaiToEng : any = {
        "แดง": "red",
        "น้ำเงิน": "blue",
        "เขียว": "green",
        "เหลือง": "yellow",
        "ม่วง": "purple",
        "ชมพู": "pink"
    };

    let sportToQuery = ["football", "basketball", "female_basketball", "volleyball", "basketball_3x3", "table_tennis", "badminton", "sepaktakraw", "esport", "frisbee", "petanque"]
    let allMedals = await getAllMedalWithSportID(sportToQuery)
    console.log(allMedals)
    const teamMeta: any = {
        red:    { color: "Red", thai: "แดง",    bgClass: "bg-red-600" },
        blue:   { color: "Blue", thai: "น้ำเงิน", bgClass: "bg-blue-600" },
        green:  { color: "Green", thai: "เขียว",  bgClass: "bg-green-600" },
        yellow: { color: "Yellow", thai: "เหลือง", bgClass: "bg-yellow-500" },
        purple: { color: "Purple", thai: "ม่วง",   bgClass: "bg-purple-600" },
        pink:   { color: "Pink", thai: "ชมพู",    bgClass: "bg-pink-500" }
    };

    const result = [];

    for (const thaiTeam in allMedals) {
        const engTeam = thaiToEng[thaiTeam]; // convert THAI → ENGLISH key

        if (engTeam && teamMeta[engTeam]) {
            const medal = allMedals[thaiTeam];

            result.push({
                color: teamMeta[engTeam].color,
                thai: teamMeta[engTeam].thai,
                bgClass: teamMeta[engTeam].bgClass,
                gold: medal.gold || 0,
                silver: medal.silver || 0,
                bronze: medal.bronze || 0
            });
        }
    }

    console.log(result); */

    let allSportType: Record<string, string[]> = {}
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

    let typeThaiName: Record<string, string> = {}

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
        matchmakingData: onlineMatches,
   /*      allMedal: result */
    }
};

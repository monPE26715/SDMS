import { getAllSportRequirements, getAllSports, sportTypes } from '$lib/utils';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
    let sportname = await getAllSports()
    let sport_requirement_raw = await getAllSportRequirements()
    console.log(sport_requirement_raw)

    let allSportType : Record<string, string[]> = {}
   //allSportType['volleyball'] = []

    //จัดระเบียบข้อมูลให้สวยงาม
    for (let sport_requirement of sport_requirement_raw) {
        //ตรวจสอบก่อนว่ามีอยู่จริงไหม
        if (!allSportType[sport_requirement.sport_name]) {
            allSportType[sport_requirement.sport_name] = [];
        }
        if (!allSportType[sport_requirement.sport_name].includes(sport_requirement.type)) {
            allSportType[sport_requirement.sport_name].push(sport_requirement.type);
        }
    }

    let typeThaiName_raw = await sportTypes()

    let typeThaiName : Record<string, string> = {}

    for (let t of typeThaiName_raw) {
        typeThaiName[t.type_id] = t.thai_name;
    }

    console.log(typeThaiName)

    /* for (let sport_requirement of sport_requirement_raw) {
        allSportType[sport_requirement.name].push(sport_requirement.type)
    } */


    return { sportname, allSportType, typeThaiName }
};

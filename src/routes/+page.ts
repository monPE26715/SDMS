import { getAllSports, getMatchmakingBySportAndDay, getOverallSchedule } from '$lib/utils';
import type { PageLoad } from './$types';

function getThaiFormattedToday() {
    const now = new Date();

    const days = [
        "อาทิตย์",
        "จันทร์",
        "อังคาร",
        "พุธ",
        "พฤหัสบดี",
        "ศุกร์",
        "เสาร์"
    ];

    const months = [
        "ม.ค.",
        "ก.พ.",
        "มี.ค.",
        "เม.ย.",
        "พ.ค.",
        "มิ.ย.",
        "ก.ค.",
        "ส.ค.",
        "ก.ย.",
        "ต.ค.",
        "พ.ย.",
        "ธ.ค."
    ];

    const dayName = days[now.getDay()];
    const date = now.getDate();
    const monthName = months[now.getMonth()];
    const buddhistYear = now.getFullYear() + 543;
    const shortYear = buddhistYear.toString().slice(-2);

    return `${dayName} ${date} ${monthName} ${shortYear}`;
}

export const load: PageLoad = async () => {
	try {
		const overallSchedule = await getOverallSchedule();
		let currentTodaySchedule : any = []
		const item = overallSchedule[0]; // or any item you want
		const sportsOnly = Object.fromEntries(
			Object.entries(item).filter(
				([key, value]) =>
					typeof value === "boolean" &&   // must be a sport (true/false)
					!key.startsWith("$") &&        // remove Appwrite system fields
					key !== "date"                 // remove non-sport normal fields
			)
		);
		console.log(sportsOnly)
		for (const [sportName, value] of Object.entries(sportsOnly)) {
			if (value === true) {
				currentTodaySchedule.push(await getMatchmakingBySportAndDay(sportName, getThaiFormattedToday()));
			}
		}
		// Flatten in case each push returns an array
		currentTodaySchedule = currentTodaySchedule.flat();

		// Sort by time
		currentTodaySchedule.sort((a : any, b : any) => a.time.localeCompare(b.time));

		console.log(currentTodaySchedule)
		const allSport_raw = await getAllSports()
		const allSport: Record<string, string> = {};
		for (const sport of allSport_raw) {
			allSport[sport.sport_id] = sport.thai_name;
		}

		return { 
			matches: currentTodaySchedule,
			sport_thainame: allSport
		};
	} catch {
		return {
			matches: []
		}
	}
};

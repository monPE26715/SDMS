import type { PageLoad } from './$types';
import { tablesDB, Query } from '$lib/appwrite';
import { getThaiFormattedToday } from '$lib/tools';
import sports from "$lib/databases/sports_id"

export const load: PageLoad = async () => {
	try {
		const { rows } = await tablesDB.listRows({
			databaseId: 'matchmaking',
			tableId: 'overall',
			queries: [
				Query.equal("date", getThaiFormattedToday()),
				Query.limit(1)
			]
		});

		// we do not talk about this monstrosity
		const todaySports = Object.keys(Object.fromEntries(Object.entries(rows[0]).filter(([k, v]) => sports.has(k) && v)))
		const todaySchedule: any[] = []

		for (const sport of todaySports) {
			const { rows } = await tablesDB.listRows({
				databaseId: 'matchmaking',
				tableId: sport,
				queries: [
					Query.equal("date", getThaiFormattedToday())
				]
			});

			rows.forEach(row => todaySchedule.push(row))
		}

		todaySchedule.sort((a, b) => a.time.localeCompare(b.time));

		return {
			matches: todaySchedule
		}
	} catch {
		return {
			matches: []
		}
	}

	// try {
	// 	const overallSchedule = await getOverallSchedule();
	// 	let currentTodaySchedule : any = []
	// 	const item = overallSchedule[0]; // or any item you want
	// 	const sportsOnly = Object.fromEntries(
	// 		Object.entries(item).filter(
	// 			([key, value]) =>
	// 				typeof value === "boolean" &&   // must be a sport (true/false)
	// 				!key.startsWith("$") &&        // remove Appwrite system fields
	// 				key !== "date"                 // remove non-sport normal fields
	// 		)
	// 	); 
	// 	console.log(sportsOnly)
	// 	for (const [sportName, value] of Object.entries(sportsOnly)) {
	// 		if (value === true) {
	// 			currentTodaySchedule.push(await getMatchmakingBySportAndDay(sportName, getThaiFormattedToday()));
	// 		}
	// 	}
	// 	// Flatten in case each push returns an array
	// 	currentTodaySchedule = currentTodaySchedule.flat();

	// 	// Sort by time
	// 	currentTodaySchedule.sort((a : any, b : any) => a.time.localeCompare(b.time));

	// 	console.log(currentTodaySchedule)
	// 	const allSport_raw = await getAllSports()
	// 	const allSport: Record<string, string> = {};
	// 	for (const sport of allSport_raw) {
	// 		allSport[sport.sport_id] = sport.thai_name;
	// 	}

	// 	return { 
	// 		matches: currentTodaySchedule,
	// 		sport_thainame: allSport
	// 	};
	// } catch {
	// 	return {
	// 		matches: []
	// 	}
	// }
};

import type { PageLoad } from './$types';
import { tablesDB, Query } from '$lib/appwrite';

export const load: PageLoad = async () => {
	const { rows } = await tablesDB.listRows({
		databaseId: 'matchmaking',
		tableId: 'overall',
		queries: [
			Query.limit(100)
		]
	});
	
	return {
		overallSchedule: rows
	};

	// try {
	// 	// Get all sports from database
	// 	const allSports = await getAllSports();
		
	// 	// Get overall schedule (dates with boolean flags for each sport)
	//  const overallSchedule = await getOverallSchedule();
	// 	console.log(overallSchedule)

	// 	//get Today Schedule
		

		
	// 	// Filter out all running-related sports
	// 	const filteredSports = allSports.filter((sport: any) => {
	// 		const sportId = sport.sport_id || '';
	// 		return !sportId.includes('running') && sportId !== 'running';
	// 	});
		
	// 	// Custom sort to place female_basketball after basketball
	// 	const sortedSports = filteredSports.sort((a: any, b: any) => {
	// 		const aId = a.sport_id || '';
	// 		const bId = b.sport_id || '';
			
	// 		// If a is basketball and b is female_basketball, keep order
	// 		if (aId === 'basketball' && bId === 'female_basketball') return -1;
	// 		if (aId === 'female_basketball' && bId === 'basketball') return 1;
			
	// 		// If a is female_basketball and b is not basketball, move female_basketball before b
	// 		if (aId === 'female_basketball' && bId !== 'basketball') {
	// 			// Find basketball index
	// 			const basketballIndex = filteredSports.findIndex((s: any) => s.sport_id === 'basketball');
	// 			const bIndex = filteredSports.findIndex((s: any) => s.sport_id === bId);
	// 			if (basketballIndex !== -1 && bIndex > basketballIndex) return -1;
	// 		}
			
	// 		// Keep original order for others
	// 		return 0;
	// 	});
		
	// 	return {
	// 		sports: sortedSports,
	// 		overallSchedule: overallSchedule
	// 	};
	// } catch (error) {
	// 	console.error('Error loading sports:', error);
	// 	return {
	// 		sports: [],
	// 		overallSchedule: []
	// 	};
	// }
};

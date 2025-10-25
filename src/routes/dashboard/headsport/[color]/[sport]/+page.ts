import type { PageLoad } from './$types';
import { getAllSports, getAllSportRequirements, sportTypes } from '$lib/utils';
import { error } from '@sveltejs/kit';

export const load: PageLoad = async ({ params }) => {
	// Get all sports from database
	const allSports = await getAllSports();
	
	// Validate that the sport exists in the database
	const currentSport = allSports.find((s: any) => s.sport_id === params.sport);
	
	if (!currentSport) {
		throw error(404, `Sport "${params.sport}" not found`);
	}
	
	// Get sport requirements (member limits per type)
	const sportRequirements = await getAllSportRequirements();
	
	// Get all sport types
	const allSportTypes = await sportTypes();
	
	// Get available types for this sport from requirements
	const sportReqs = sportRequirements.filter((req: any) => req.sport_name === params.sport);
	
	// Build type limits object (type -> limit)
	const sportLimit: Record<string, number> = {};
	const availableTypes: string[] = ['all']; // Always include 'all' option
	
	sportReqs.forEach((req: any) => {
		if (req.type && req.limit) {
			sportLimit[req.type] = req.limit;
			if (!availableTypes.includes(req.type)) {
				availableTypes.push(req.type);
			}
		}
	});
	
	// Build type Thai name mapping
	const typeThaiName: Record<string, string> = {};
	allSportTypes.forEach((type: any) => {
		if (type.type_id && type.thai_name) {
			typeThaiName[type.type_id] = type.thai_name;
		}
	});
	
	return {
		color: params.color,
		sport: params.sport,
		sportData: currentSport,
		availableTypes,
		sportLimit,
		typeThaiName
	};
};

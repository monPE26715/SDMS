import type { PageLoad } from './$types';
import { getAllSports, getAllSportRequirements, sportTypes, getAllMembersFromSportStorage, eachsportheads } from '$lib/utils';
import { error } from '@sveltejs/kit';

export const load: PageLoad = async ({ params, data }) => {
	try {
		// Get all sports from database
	const [allSports, sportRequirements, allSportTypes, sportHeads] = await Promise.all([
		getAllSports(),
		getAllSportRequirements(),
		sportTypes(),
		eachsportheads()
	]);

		
		// Build sport limits object grouped by sport and type
		// Format: { "ฟุตบอล": { "junior": 14, "senior": 14 }, ... }
		const sportLimits: Record<string, Record<string, number>> = {};
		const availableSports: string[] = [];
		
		sportRequirements.forEach((req: any) => {
			if (req.sport_name && req.type && req.player) {
				if (!sportLimits[req.sport_name]) {
					sportLimits[req.sport_name] = {};
					availableSports.push(req.sport_name);
				}
				sportLimits[req.sport_name][req.type] = req.player;
			}
		});
		
		// Build sport Thai name mapping from allSports
		const sportThaiName: Record<string, string> = {};
		allSports.forEach((sport: any) => {
			if (sport.sport_id && sport.thai_name) {
				sportThaiName[sport.sport_id] = sport.thai_name;
			}
		});
		
		// Build type Thai name mapping
		const typeThaiName: Record<string, string> = {};
		allSportTypes.forEach((type: any) => {
			if (type.type_id && type.thai_name) {
				typeThaiName[type.type_id] = type.thai_name;
			}
		});
		
		// Get all members from database for this color
		let members: any[] = [];
		try {
			members = await getAllMembersFromSportStorage(params.color);
		} catch (error) {
			console.error('Error loading members:', error);
			members = [];
		}
		
		// Transform members to match the expected format
		const transformedMembers = members.map((m: any) => ({
			$id: m.$id,
			id: m.student_id,
			fullName: m.name,
			studentId: m.student_id,
			class: m.class,
			classNumber: m.number || '',
			type: m.type_id,
			sport: m.sport_id
		}));
		
		return {
			color: params.color,
			availableSports,
			sportLimits,
			sportThaiName,
			typeThaiName,
			sportHeads,
			existingMembers: transformedMembers,
			availableUsers: data.availableUsers || [],
			totalUsers: data.totalUsers || 0
		};
	} catch (err) {
		console.error('Error loading headsports data:', err);
		throw error(500, `Failed to load sports data: ${err}`);
	}
};

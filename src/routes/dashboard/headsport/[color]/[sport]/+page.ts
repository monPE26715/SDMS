import type { PageLoad } from './$types';
import {
	getAllSports,
	getAllSportRequirements,
	sportTypes,
	getMembersFromSportStorage
} from '#lib/utils.ts';
import { sportRequiresShirtNumber, getMembersFromSportExtra } from '#lib/utils_sportextra.ts';
import { error } from '@sveltejs/kit';

export const load: PageLoad = async ({ params, data }) => {
	try {
		// Get all sports from database
		const allSports = await getAllSports();

		// Validate that the sport exists in the database
		const currentSport = allSports.find((s: any) => s.sport_id === params.sport);

		if (!currentSport) {
			throw error(404, `Sport "${params.sport}" not found`);
		}

		// Get sport member requirements (member limits per type)
		const sportRequirements = await getAllSportRequirements();

		// Get all sport types
		const allSportTypes = await sportTypes();

		// Get available types for this sport from requirements
		const sportReqs = sportRequirements.filter((req: any) => req.sport_name === params.sport);

		// Build type limits object (type -> limit)
		const sportLimit: Record<string, number> = {};
		const availableTypes: string[] = ['all']; // Always include 'all' option

		sportReqs.forEach((req: any) => {
			if (req.type && req.player) {
				sportLimit[req.type] = req.player;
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

		// Get members from database for this color and sport
		// Check if this sport requires shirt numbers
		const requiresShirtNumber = sportRequiresShirtNumber(params.sport);

		// Wrap in try-catch since member database might not exist yet
		let members: any[] = [];
		try {
			// Try loading from sport extra table first (for sports that had shirt numbers before)
			const extraMembers = await getMembersFromSportExtra(params.color, params.sport);
			if (extraMembers && extraMembers.length > 0) {
				members = extraMembers;
			} else {
				// If no data in extra table, try regular storage
				members = await getMembersFromSportStorage(params.color, params.sport);
			}
		} catch (error) {
			// If sport extra fails, try regular storage as fallback
			try {
				members = await getMembersFromSportStorage(params.color, params.sport);
			} catch (err) {
				members = [];
			}
		} // Count members by type
		const memberCount: Record<string, number> = {};
		let totalMembers = 0;

		members.forEach((member: any) => {
			const memberType = member.sport_type || 'unknown';
			memberCount[memberType] = (memberCount[memberType] || 0) + 1;
			totalMembers++;
		});

		return {
			color: params.color,
			sport: params.sport,
			sportData: currentSport,
			availableTypes,
			sportLimit,
			typeThaiName,
			memberCount,
			totalMembers,
			existingMembers: members,
			availableUsers: data.availableUsers || [],
			totalUsers: data.totalUsers || 0,
			requiresShirtNumber
		};
	} catch (err) {
		throw error(500, `Failed to load sport data: ${err}`);
	}
};

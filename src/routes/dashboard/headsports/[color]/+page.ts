import type { PageLoad } from './$types';
import {
	getAllSports,
	getAllSportRequirements,
	sportTypes,
	getAllMembersFromSportStorage,
	getAllSportHeadsFromStorage,
	eachsportheads
} from '#lib/utils.ts';
import { getAllMembersFromSportExtra } from '#lib/utils_sportextra.ts';
import { error } from '@sveltejs/kit';

export const load: PageLoad = async ({ params, data }) => {
	try {
		// Get all sports from database
		const [allSports, sportRequirements, allSportTypes, sportHeadPositions] = await Promise.all([
			getAllSports(),
			getAllSportRequirements(),
			sportTypes(),
			eachsportheads()
		]);

		// Use eachsportheads as sportHeads - defines which sport head positions exist
		const sportHeads = sportHeadPositions;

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
		let extraMembers: any[] = [];
		let sportHeadsMembers: any[] = [];
		try {
			[members, extraMembers, sportHeadsMembers] = await Promise.all([
				getAllMembersFromSportStorage(params.color),
				getAllMembersFromSportExtra(params.color),
				getAllSportHeadsFromStorage(params.color)
			]);
		} catch (error) {
			console.error('Error loading members:', error);
			members = [];
			extraMembers = [];
			sportHeadsMembers = [];
		}

		// Transform members from member_sportstorage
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

		// Transform members from member_sportextra
		const transformedExtraMembers = extraMembers.map((m: any) => ({
			$id: m.$id,
			id: m.student_id,
			fullName: m.name,
			studentId: m.student_id,
			class: m.class,
			classNumber: m.number || '',
			type: m.type_id,
			sport: m.sport_id,
			shirtNumber: m.shirtnumber
		}));

		// Transform sport heads members
		const transformedSportHeads = sportHeadsMembers.map((m: any) => ({
			$id: m.$id,
			id: m.student_id,
			fullName: m.name,
			studentId: m.student_id,
			class: m.class,
			classNumber: m.number || '',
			type: 'head',
			sport: m.sport || '' // Keep the sport value as-is (with 'head' prefix)
		})); // Combine all three arrays
		const allMembers = [
			...transformedMembers,
			...transformedExtraMembers,
			...transformedSportHeads
		];

		return {
			color: params.color,
			availableSports,
			sportLimits,
			sportThaiName,
			typeThaiName,
			sportHeads,
			existingMembers: allMembers,
			availableUsers: data.availableUsers || [],
			totalUsers: data.totalUsers || 0
		};
	} catch (err) {
		console.error('Error loading headsports data:', err);
		throw error(500, `Failed to load sports data: ${err}`);
	}
};

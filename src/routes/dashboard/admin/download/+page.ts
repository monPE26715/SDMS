// +page.ts
import { getAllSports, getAllSportType, getAllSportRequirementOnlyType } from '#lib/utils.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
	const [allSport_raw, allSportType_raw, sport_requirement_raw] = await Promise.all([
		getAllSports(),
		getAllSportType(),
		getAllSportRequirementOnlyType()
	]);

	const sportType: Record<string, string[]> = {};

	sport_requirement_raw.forEach((row) => {
		if (!sportType[row.sport_name]) {
			sportType[row.sport_name] = [];
		}
		if (!sportType[row.sport_name].includes(row.type)) {
			sportType[row.sport_name].push(row.type);
		}
	});

	const allSport: Record<string, string> = {};
	for (const sport of allSport_raw) {
		allSport[sport.sport_id] = sport.thai_name;
	}

	const allSportFormat: Record<string, string> = {};
	for (const sport of allSport_raw) {
		allSportFormat[sport.sport_id] = sport.format;
	}

	const allSportType: Record<string, string> = {};
	for (const sport of allSportType_raw) {
		allSportType[sport.type_id] = sport.thai_name;
	}

	return { sportType, allSport, allSportType, allSportFormat };
};

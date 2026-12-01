// +page.ts
import { getAllSportRequirements, getAllSports, getAllSportType } from '#lib/utils.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
	const sports = await getAllSports();
	const sport_requirement_raw = await getAllSportRequirements();
	console.log(sport_requirement_raw);
	let grouped: Record<string, any[]> = {};
	for (const item of sport_requirement_raw) {
		if (!grouped[item.sport_name]) grouped[item.sport_name] = [];
		grouped[item.sport_name].push(item);
	}
	const sport_requirement = grouped;

	const sport_type = await getAllSportType();
	return {
		sports,
		sport_requirement,
		sport_type
	};
};

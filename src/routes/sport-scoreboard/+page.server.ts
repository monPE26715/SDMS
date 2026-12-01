import { matchmaking, getAllMedalWithSportID } from '#lib/utils.ts';
import sports_id from '#lib/databases/sports_id.ts';
import sports_requirement from '#lib/databases/sports_requirement.ts';
import sports_types from '#lib/databases/sports_types.ts';
import type { PageServerLoad } from './$types';
import { getCachedOrFetch } from '#lib/server/cache.ts';

import { SDMS_PRESENTATION } from '$app/env/private';
export const prerender = SDMS_PRESENTATION === 'true';

const thaiToEng: Record<string, string> = {
	แดง: 'red',
	น้ำเงิน: 'blue',
	เขียว: 'green',
	เหลือง: 'yellow',
	ม่วง: 'purple',
	ชมพู: 'pink'
};

const teamMeta: Record<string, { color: string; thai: string; bgClass: string }> = {
	red: { color: 'Red', thai: 'แดง', bgClass: 'bg-red-600' },
	blue: { color: 'Blue', thai: 'น้ำเงิน', bgClass: 'bg-blue-600' },
	green: { color: 'Green', thai: 'เขียว', bgClass: 'bg-green-600' },
	yellow: { color: 'Yellow', thai: 'เหลือง', bgClass: 'bg-yellow-500' },
	purple: { color: 'Purple', thai: 'ม่วง', bgClass: 'bg-purple-600' },
	pink: { color: 'Pink', thai: 'ชมพู', bgClass: 'bg-pink-500' }
};

const sportToQuery = [
	'football',
	'basketball',
	'female_basketball',
	'volleyball',
	'basketball_3x3',
	'table_tennis',
	'badminton',
	'sepaktakraw',
	'esport',
	'frisbee',
	'petanque'
];

export const load: PageServerLoad = async ({ setHeaders }) => {
	setHeaders({
		'cache-control': 'public, max-age=10, s-maxage=30, stale-while-revalidate=60'
	});

	const allSportType: Record<string, string[]> = {};

	for (const sport_requirement of sports_requirement) {
		const sportId = sport_requirement.sport_name;
		if (!allSportType[sportId]) {
			allSportType[sportId] = [];
		}
		if (!allSportType[sportId].includes(sport_requirement.type)) {
			allSportType[sportId].push(sport_requirement.type);
		}
	}

	const typeThaiName: Record<string, string> = {};
	for (const t of sports_types) {
		typeThaiName[t.type_id] = t.thai_name;
	}

	// 1. Cached online matchmaking data (20-second TTL)
	const matchmakingData = await getCachedOrFetch(
		'scoreboard:matchmaking:online',
		20_000,
		async () => {
			const matches = await matchmaking();
			return matches.filter((m: any) => m.online === true);
		}
	);

	// 2. Cached medal data (30-second TTL) - computed on server so client doesn't hammer DB
	const medalData = await getCachedOrFetch('scoreboard:medals', 30_000, async () => {
		const allMedals = await getAllMedalWithSportID(sportToQuery);
		const list: any[] = [];

		for (const thaiTeam in allMedals) {
			const engTeam = thaiToEng[thaiTeam];
			if (engTeam && teamMeta[engTeam]) {
				const medal = allMedals[thaiTeam];
				list.push({
					color: teamMeta[engTeam].color,
					thai: teamMeta[engTeam].thai,
					bgClass: teamMeta[engTeam].bgClass,
					gold: medal.gold || 0,
					silver: medal.silver || 0,
					bronze: medal.bronze || 0
				});
			}
		}

		return list;
	});

	return {
		sportname: Array.from(sports_id.values()).filter((sport) => !sport.includes('running')),
		allSportType,
		typeThaiName,
		matchmakingData,
		medalData
	};
};

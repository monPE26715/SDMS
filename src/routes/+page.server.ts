import type { PageServerLoad } from './$types';
import { tablesDB, Query, DATABASE_ID } from '#lib/appwrite.ts';
import { getThaiFormattedToday } from '#lib/tools.ts';
import sports from '#lib/databases/sports_id.ts';
import { getCachedOrFetch } from '#lib/server/cache.ts';

import { SDMS_PRESENTATION } from '$app/env/private';
export const prerender = SDMS_PRESENTATION === 'true';

export const load: PageServerLoad = async ({ setHeaders }) => {
	// Enable edge/browser caching for 10s (stale-while-revalidate for 30s)
	setHeaders({
		'cache-control': 'public, max-age=10, s-maxage=30, stale-while-revalidate=60'
	});

	const today = getThaiFormattedToday();

	try {
		const matches = await getCachedOrFetch(`homepage:schedule:${today}`, 20_000, async () => {
			const { rows } = await tablesDB.listRows({
				databaseId: DATABASE_ID,
				tableId: 'overall',
				queries: [Query.equal('date', today), Query.limit(1)]
			});

			if (!rows.length) return [];

			// Identify active sports today
			const todaySports = Object.keys(
				Object.fromEntries(Object.entries(rows[0]).filter(([k, v]) => sports.has(k) && v))
			);

			// Parallelize all sport table queries concurrently with Promise.all
			const sportPromises = todaySports.map(async (sport) => {
				try {
					const { rows: sportRows } = await tablesDB.listRows({
						databaseId: DATABASE_ID,
						tableId: sport,
						queries: [Query.equal('date', today), Query.equal('online', true), Query.limit(50)]
					});
					return sportRows.map((r: any) => ({ ...r, sport }));
				} catch (err) {
					console.error(`Error loading schedule for ${sport}:`, err);
					return [];
				}
			});

			const allResults = await Promise.all(sportPromises);
			const todaySchedule = allResults.flat();
			todaySchedule.sort((a, b) => (a.time || '').localeCompare(b.time || ''));

			return todaySchedule;
		});

		return {
			matches
		};
	} catch (err) {
		console.error('Error loading homepage schedule:', err);
		return {
			matches: []
		};
	}
};

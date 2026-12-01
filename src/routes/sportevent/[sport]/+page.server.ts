import type { PageServerLoad } from './$types';
import { tablesDB, Query, DATABASE_ID } from '#lib/appwrite.ts';
import { error } from '@sveltejs/kit';
import sports from '#lib/databases/sports_id.ts';
import { getCachedOrFetch } from '#lib/server/cache.ts';

import { SDMS_PRESENTATION } from '$app/env/private';
export const prerender = SDMS_PRESENTATION === 'true';

export async function entries() {
	return Array.from(sports.values())
		.filter((sport) => sport.charAt(0) !== 'r')
		.map((sport) => ({ sport }));
}

export const load: PageServerLoad = async ({ params, setHeaders }) => {
	const sport = params.sport;

	setHeaders({
		'cache-control': 'public, max-age=15, s-maxage=30, stale-while-revalidate=60'
	});

	try {
		if (!sports.has(sport)) throw error(404, 'Sport not found');

		const schedules = await getCachedOrFetch(`sport:schedule:${sport}`, 20_000, async () => {
			const { rows } = await tablesDB.listRows({
				databaseId: DATABASE_ID,
				tableId: sport,
				queries: [
					Query.orderAsc('date'),
					Query.orderAsc('time'),
					Query.limit(100),
					Query.equal('online', true)
				]
			});
			return rows;
		});

		return {
			sport,
			schedules
		};
	} catch (err) {
		console.error(`Error loading ${sport} schedule:`, err);
		throw error(500, `Failed to load ${sport} schedule`);
	}
};

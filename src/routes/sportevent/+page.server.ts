import type { PageServerLoad } from './$types';
import { tablesDB, Query, DATABASE_ID } from '#lib/appwrite.ts';
import { getCachedOrFetch } from '#lib/server/cache.ts';

import { SDMS_PRESENTATION } from '$app/env/private';
export const prerender = SDMS_PRESENTATION === 'true';

export const load: PageServerLoad = async ({ setHeaders }) => {
	setHeaders({
		'cache-control': 'public, max-age=15, s-maxage=30, stale-while-revalidate=60'
	});

	const overallSchedule = await getCachedOrFetch('overall:schedule', 30_000, async () => {
		const { rows } = await tablesDB.listRows({
			databaseId: DATABASE_ID,
			tableId: 'overall',
			queries: [Query.limit(100), Query.orderAsc('date')]
		});
		return rows;
	});

	return {
		overallSchedule
	};
};

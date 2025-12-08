import type { PageServerLoad } from './$types';
import { tablesDB, Query } from '$lib/appwrite';

import { SDMS_PRESENTATION } from '$env/static/private';
export const prerender = SDMS_PRESENTATION === 'true';

export const load: PageServerLoad = async () => {
	const { rows } = await tablesDB.listRows({
		databaseId: 'matchmaking',
		tableId: 'overall',
		queries: [
			Query.limit(100)
		]
	});
	
	return {
		overallSchedule: rows
	};
};

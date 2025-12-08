import type { PageServerLoad } from './$types';
import { tablesDB, Query } from '$lib/appwrite';
import { error } from '@sveltejs/kit';
import sports from '$lib/databases/sports_id';

import { SDMS_PRESENTATION } from '$env/static/private';
export const prerender = SDMS_PRESENTATION === 'true';

export async function entries() {
	return Array.from(sports.values())
		.filter(sport => sport.charAt(0) !== 'r')
		.map(sport => ({ sport }));
}

export const load: PageServerLoad = async ({ params }) => {
	const sport = params.sport;
	
	try {
		if (!sports.has(sport)) throw error(404, 'Sport not found');
		
		const { rows } = await tablesDB.listRows({
			databaseId: 'matchmaking',
			tableId: sport,
			queries: [
				Query.orderAsc('date'),
				Query.orderAsc('time'),
				Query.limit(100),
				Query.equal('online', true)
			]
		});
		
		return {
			sport,
			schedules: rows
		};
	} catch (err) {
		console.error(`Error loading ${sport} schedule:`, err);
		throw error(500, `Failed to load ${sport} schedule`);
	}
};

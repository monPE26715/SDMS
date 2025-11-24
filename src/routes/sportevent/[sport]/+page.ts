import type { PageLoad } from './$types';
import { tablesDB, Query } from '$lib/appwrite';
import { error } from '@sveltejs/kit';
import sports from '$lib/databases/sports_id';

export const load: PageLoad = async ({ params }) => {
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

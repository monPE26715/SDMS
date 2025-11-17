import type { PageLoad } from './$types';
import { tablesDB } from '$lib/appwrite';
import { Query } from 'appwrite';
import { error } from '@sveltejs/kit';

export const load: PageLoad = async ({ params }) => {
	const sport = params.sport;
	
	try {
		// Validate sport parameter
		const validSports = [
			'football', 'basketball', 'female_basketball', 'volleyball', 
			'basketball_3x3', 'table_tennis', 'badminton', 'sepaktakraw', 
			'esport', 'frisbee', 'petanque'
		];
		
		if (!validSports.includes(sport)) {
			throw error(404, 'Sport not found');
		}
		
		// Fetch sport-specific matchmaking data from new database
		const response = await tablesDB.listRows({
			databaseId: 'matchmaking',
			tableId: sport,
			queries: [
				Query.orderAsc('date'),
				Query.orderAsc('time'),
				Query.limit(1000)
			]
		});
		
		// Filter only online schedules
		const schedules = response.rows
			.filter((row: any) => row.online === true)
			.map((row: any) => ({
				$id: row.$id,
				date: row.date || '',
				number: row.number || '',
				time: row.time || '',
				type: row.type || '',
				round: row.round || '',
				group: row.group || '',
				team1: row.team1 || '',
				team2: row.team2 || '',
				score1: row.score1,
				score2: row.score2,
				online: row.online
			}));
		
		return {
			sport: sport,
			schedules: schedules
		};
	} catch (err) {
		console.error(`Error loading ${sport} schedule:`, err);
		throw error(500, `Failed to load ${sport} schedule`);
	}
};

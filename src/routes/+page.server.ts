import type { PageServerLoad } from './$types';
import { tablesDB, Query } from '$lib/appwrite';
import { getThaiFormattedToday } from '$lib/tools';
import sports from "$lib/databases/sports_id"

import { SDMS_PRESENTATION } from '$env/static/private';
export const prerender = SDMS_PRESENTATION === 'true';

export const load: PageServerLoad = async () => {
	try {
		const { rows } = await tablesDB.listRows({
			databaseId: 'matchmaking',
			tableId: 'overall',
			queries: [
				Query.equal("date", getThaiFormattedToday()),
				Query.limit(1)
			]
		});

		// we do not talk about this monstrosity
		const todaySports = Object.keys(Object.fromEntries(Object.entries(rows[0]).filter(([k, v]) => sports.has(k) && v)))
		const todaySchedule: any[] = []

		for (const sport of todaySports) {
			const { rows } = await tablesDB.listRows({
				databaseId: 'matchmaking',
				tableId: sport,
				queries: [
					Query.equal("date", getThaiFormattedToday())
				]
			});

			rows.forEach(row => todaySchedule.push(row))
		}

		todaySchedule.sort((a, b) => a.time.localeCompare(b.time));

		return {
			matches: todaySchedule
		}
	} catch {
		return {
			matches: []
		}
	}
};

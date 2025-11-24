import { TablesDB, Query } from 'node-appwrite';
import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals }) => {
	const { client, color } = locals;
	const tablesDB = new TablesDB(client);

	try {
		const { rows } = await tablesDB.listRows({
			databaseId: color,
			tableId: 'accounting',
			queries: [Query.orderAsc('date')]
		});

		return {
			transactions: rows
		};
	} catch (e) {
		console.error(e.message);
		throw redirect(302, '/');
	}
};

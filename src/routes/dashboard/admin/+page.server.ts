import { createAdminClient } from '$lib/server/appwrite';
import type { PageServerLoad } from './$types';
import { Query } from 'node-appwrite';

export const load: PageServerLoad = async ({ request }) => {
	try {
		const { users } = createAdminClient(request);

		// Fetch all users (no color filtering for admin)
		const result = await users.list({
			queries: [Query.limit(9999)]
		});

		return {
			availableUsers: result.users,
			totalUsers: result.total
		};
	} catch (error) {
		console.error(error);
		
		return {
			availableUsers: [],
			totalUsers: 0
		};
	}
};

import { createAdminClient } from '$lib/server/appwrite';
import { Query } from 'node-appwrite';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const { color: colorParam } = params;

	try {
		const { account, users } = await createAdminClient();

		// Fetch users with a high limit to get all users
		const result = await users.list({
			queries: [Query.limit(9999)]
		});

		// Filter users by color on the server side
		const filteredUsers = result.users.filter((user: any) => user.prefs?.color === colorParam);

		return {
			availableUsers: filteredUsers,
			totalUsers: result.total
		};
	} catch (error) {
		return {
			availableUsers: [],
			totalUsers: 0
		};
	}
};

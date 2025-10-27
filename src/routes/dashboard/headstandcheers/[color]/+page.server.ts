import { createAdminClient } from '$lib/server/appwrite';
import type { PageServerLoad } from './$types';
import { Query } from 'node-appwrite';

export const load: PageServerLoad = async ({ request, params }) => {
	try {
		const { users } = createAdminClient(request);

		const colorParam = params.color;

		// Get all users first
		const result = await users.list({
			queries: [
				Query.limit(9999)
			]
		});

		// Filter by color on the server side
		const filteredUsers = result.users.filter((user: any) => {
			return user.prefs?.color === colorParam;
		});
		
		if (filteredUsers.length > 0) {
			const firstUser = filteredUsers[0];
		}

		return {
			availableUsers: filteredUsers,
			totalUsers: filteredUsers.length
		};
	} catch (error) {
		
		return {
			availableUsers: [],
			totalUsers: 0
		};
	}
};

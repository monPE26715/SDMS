import { createAdminClient } from '$lib/server/appwrite';
import { Query } from 'node-appwrite';
import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ params, locals, url }) => {
	const { color: colorParam } = params;

	try {
		// Color enforcement: check if user's color matches (admin bypass)
		const user = locals.user;
		if (user) {
			const userColor = locals.color || user.prefs?.color || 'red';
			if (!user.labels?.includes('admin') && colorParam !== userColor) {
				const newPath = url.pathname.replace(`/dashboard/headsports/${colorParam}`, `/dashboard/headsports/${userColor}`);
				throw redirect(303, newPath);
			}
		}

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
		// Re-throw redirect errors
		if (error instanceof Response && error.status === 303) {
			throw error;
		}
		return {
			availableUsers: [],
			totalUsers: 0
		};
	}
};

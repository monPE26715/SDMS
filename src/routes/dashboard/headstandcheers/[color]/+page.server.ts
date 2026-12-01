import { createAdminClient } from '#lib/server/appwrite.ts';
import type { PageServerLoad } from './$types';
import { Query } from 'node-appwrite';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ request, params, locals, url }) => {
	try {
		const { users } = createAdminClient(request);
		const colorParam = params.color;

		// Color enforcement: check if user's color matches (admin bypass)
		const user = locals.user;
		if (user) {
			const userColor = locals.color || user.prefs?.color || 'red';
			if (!user.labels?.includes('admin') && colorParam !== userColor) {
				const newPath = url.pathname.replace(
					`/dashboard/headstandcheers/${colorParam}`,
					`/dashboard/headstandcheers/${userColor}`
				);
				throw redirect(303, newPath);
			}
		}

		// Get all users first
		const result = await users.list({
			queries: [Query.limit(9999)]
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

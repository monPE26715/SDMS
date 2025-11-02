import { createAdminClient } from '$lib/server/appwrite';
import { Query } from 'node-appwrite';
import type { PageServerLoad, Actions } from './$types';
import { redirect, fail } from '@sveltejs/kit';
import { addLabel, clearLabel } from '$lib/server/roles.server';

export const load: PageServerLoad = async ({ params, locals, url }) => {
	const { color: colorParam } = params;
	console.log("GESLDOWK")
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
			queries: [Query.limit(1000)]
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

export const actions: Actions = {
	addSportHead: async ({ request }) => {
		try {
			const formData = await request.formData();
			const userId = formData.get('userId') as string;
			const sportId = formData.get('sportId') as string;

			if (!userId || !sportId) {
				return fail(400, { error: 'Missing required fields' });
			}

			// Add label with format: head{sportId}
			const label = `head${sportId}`;
			await addLabel(userId, label);

			return { success: true };
		} catch (error) {
			console.error('Error adding sport head label:', error);
			return fail(500, { error: 'Failed to add sport head label' });
		}
	},

	removeSportHead: async ({ request }) => {
		try {
			const formData = await request.formData();
			const userId = formData.get('userId') as string;

			if (!userId) {
				return fail(400, { error: 'Missing userId' });
			}

			// Clear label (reset to 'member')
			await clearLabel(userId);

			return { success: true };
		} catch (error) {
			console.error('Error removing sport head label:', error);
			return fail(500, { error: 'Failed to remove sport head label' });
		}
	}
};

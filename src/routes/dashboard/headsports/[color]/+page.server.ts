import { createAdminClient } from '#lib/server/appwrite.ts';
import { Query } from 'node-appwrite';
import type { PageServerLoad, Actions } from './$types';
import { redirect, fail } from '@sveltejs/kit';
import { addLabel, clearLabel, removeLabel, findUserWithQuery } from '#lib/server/roles.server.ts';

export const load: PageServerLoad = async ({ params, locals, url }) => {
	const { color: colorParam } = params;

	// User authentication check
	const user = locals.user;
	if (!user) {
		const pageName = 'หัวหน้ากีฬา (ทั่วไป)';
		throw redirect(303, `/no-permission?name=${encodeURIComponent(pageName)}`);
	}

	// Permission check: only headsports or admin can access this page
	const hasPermission = user.labels?.includes('admin') || user.labels?.includes('headsports');

	if (!hasPermission) {
		const pageName = 'หัวหน้ากีฬา (ทั่วไป) - คุณไม่มีสิทธิ์เข้าถึงหน้านี้';
		throw redirect(303, `/no-permission?name=${encodeURIComponent(pageName)}`);
	}

	// Color enforcement: check if user's color matches (admin bypass)
	const userColor = locals.color || user.prefs?.color || 'red';
	if (!user.labels?.includes('admin') && colorParam !== userColor) {
		const newPath = url.pathname.replace(
			`/dashboard/headsports/${colorParam}`,
			`/dashboard/headsports/${userColor}`
		);
		throw redirect(303, newPath);
	}

	try {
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

			// Use sportId directly (it already has "head" prefix from engname)
			const label = sportId;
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
			const sportId = formData.get('sportId') as string;

			if (!userId) {
				return fail(400, { error: 'Missing userId' });
			}

			// If sportId is provided, remove specific label; otherwise clear all labels
			if (sportId) {
				// Use sportId directly (it already has "head" prefix from engname)
				const label = sportId;
				await removeLabel(userId, label);
			} else {
				await clearLabel(userId);
			}

			return { success: true };
		} catch (error) {
			console.error('Error removing sport head label:', error);
			return fail(500, { error: 'Failed to remove sport head label' });
		}
	},

	searching: async ({ request }) => {
		const data = await request.formData();
		const query = data.get('Query') as string;

		if (!query) return fail(400, { error: 'Missing query' });
		const result = await findUserWithQuery(query);

		return {
			type: 'success',
			searchingResult: result
		};
	}
};

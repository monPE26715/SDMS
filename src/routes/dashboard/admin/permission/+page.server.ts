import { createAdminClient } from '#lib/server/appwrite.ts';
import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { Query } from 'node-appwrite';

export const load: PageServerLoad = async ({ locals, request }) => {
	const user = locals.user;
	if (!user?.labels?.includes('admin')) {
		throw redirect(303, '/no-permission?name=' + encodeURIComponent('จัดการสิทธิ์'));
	}

	const { users } = createAdminClient(request);
	const result = await users.list({ queries: [Query.limit(1000)] });

	return {
		availableUsers: result.users
	};
};

export const actions: Actions = {
	setRole: async ({ request }) => {
		const formData = await request.formData();
		const userId = String(formData.get('userId') || '');
		const role = String(formData.get('role') || 'none');

		if (!userId) return fail(400, { error: 'Missing userId' });

		const allowedRoles = new Set([
			'admin',
			'head_sports',
			'head_parades',
			'head_standcheers',
			'head_hospitality',
			'head_color',
			'teacher',
			'staff',
			'treasurer'
		]);

		try {
			const { users } = createAdminClient(request);
			const current = await users.get({ userId });
			const retainedLabels = (current.labels || []).filter((label) => !allowedRoles.has(label));
			const labels =
				role === 'none'
					? Array.from(new Set([...retainedLabels, 'member']))
					: Array.from(new Set([...retainedLabels, role]));
			await users.updateLabels({ userId, labels });
			return { success: true };
		} catch (error) {
			console.error('Failed to update user role:', error);
			return fail(500, { error: 'Failed to update user role' });
		}
	}
};

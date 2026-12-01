import { createAdminClient } from '#lib/server/appwrite.ts';
import type { PageServerLoad } from './$types';
import { Query } from 'node-appwrite';
import { fail, redirect, type Actions } from '@sveltejs/kit';
import { clearLabel } from '#lib/server/roles.server.ts';

export const load: PageServerLoad = async ({ request, locals }) => {
	/* เช็คยศ */
	const user = locals.user;
	console.log(user);
	if (!user || !user.labels?.includes('admin')) {
		const pageName = 'แดชบอร์ดแอดมิน';
		throw redirect(303, `/no-permission?name=${encodeURIComponent(pageName)}`);
	}
	/* เช็คยศ */

	const { users } = createAdminClient(request);
	const result = await users.list({
		queries: [Query.limit(1000)]
	});

	return {
		availableUsers: result.users,
		totalUsers: result.total
	};
};

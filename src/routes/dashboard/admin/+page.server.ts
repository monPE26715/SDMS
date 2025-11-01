import { createAdminClient } from '$lib/server/appwrite';
import type { PageServerLoad } from './$types';
import { Query } from 'node-appwrite';
import { redirect } from '@sveltejs/kit';

export const csr = false; // ⬅ force server-side load (important)

export const load: PageServerLoad = async ({ request, locals }) => {
	const user = locals.user;
	console.log(user);

	if (!user || !user.labels?.includes('admin')) {
		const pageName = 'แดชบอร์ดแอดมิน';
		throw redirect(303, `/no-permission?name=${encodeURIComponent(pageName)}`);
	}

	const { users } = createAdminClient(request);
	const result = await users.list({
		queries: [Query.limit(9999)]
	});

	return {
		availableUsers: result.users,
		totalUsers: result.total
	};
};

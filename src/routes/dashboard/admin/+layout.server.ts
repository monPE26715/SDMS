import type { LayoutServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';

export const load: LayoutServerLoad = async ({ locals }) => {
	const user = locals.user;
	
	// Check if user is logged in and has admin role
	if (!user || !user.labels?.includes('admin')) {
		const pageName = 'แดชบอร์ดแอดมิน';
		throw redirect(303, `/no-permission?name=${encodeURIComponent(pageName)}`);
	}
	
	return {};
};

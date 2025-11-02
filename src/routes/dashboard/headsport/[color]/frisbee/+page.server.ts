import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';

export const csr = false;

export const load: PageServerLoad = async ({ params, locals, url }) => {
	const colorParam = params.color;
	
	// User authentication check
	const user = locals.user;
	if (!user) {
		const pageName = 'ฟริสบี';
		throw redirect(303, `/no-permission?name=${encodeURIComponent(pageName)}`);
	}
	
	// Sport-specific permission: only headfrisbee, headsports, or admin can access
	const hasPermission = 
		user.labels?.includes('admin') ||
		user.labels?.includes('headfrisbee') ||
		user.labels?.includes('headsports');
	
	if (!hasPermission) {
		const pageName = 'ฟริสบี - คุณไม่มีสิทธิ์เข้าถึงหน้านี้';
		throw redirect(303, `/no-permission?name=${encodeURIComponent(pageName)}`);
	}
	
	// Color enforcement: check if user's color matches (admin bypass)
	const userColor = locals.color || user.prefs?.color || 'red';
	if (!user.labels?.includes('admin') && colorParam !== userColor) {
		const newPath = url.pathname.replace(`/dashboard/headsport/${colorParam}/frisbee`, `/dashboard/headsport/${userColor}/frisbee`);
		throw redirect(303, newPath);
	}
	
	return {
		color: colorParam
	};
};

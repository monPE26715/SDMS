import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';

export const csr = false;

export const load: PageServerLoad = async ({ params, locals, url }) => {
	const colorParam = params.color;

	// Color enforcement: check if user's color matches (admin bypass)
	const user = locals.user;
	if (user) {
		const userColor = locals.color || user.prefs?.color || 'red';
		if (!user.labels?.includes('admin') && colorParam !== userColor) {
			const newPath = url.pathname.replace(
				`/dashboard/headregistration/${colorParam}`,
				`/dashboard/headregistration/${userColor}`
			);
			throw redirect(303, newPath);
		}
	}

	return {
		color: colorParam
	};
};

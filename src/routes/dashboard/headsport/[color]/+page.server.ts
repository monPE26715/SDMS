import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ params, locals, url }) => {
	/* เช็คยศและสี - basic permission check */
	const user = locals.user;
	const color = params.color;

	if (!user) {
		const pageName = 'หัวหน้ากีฬา';
		throw redirect(303, `/no-permission?name=${encodeURIComponent(pageName)}`);
	}

	// Get user's actual color from Memberships
	const userColor = locals.color || user.prefs?.color || 'red';

	// Enforce color matching (unless user is admin)
	if (!user.labels?.includes('admin') && color !== userColor) {
		// Redirect to their correct color, preserving the rest of the path
		const newPath = url.pathname.replace(
			`/dashboard/headsport/${color}`,
			`/dashboard/headsport/${userColor}`
		);
		throw redirect(303, newPath);
	}

	// Main routing is handled by /dashboard/+page.server.ts
	// This page is for general sport selection or sport-specific pages

	return {
		color: color,
		sports: [] // Add your sports data here if needed
	};
};

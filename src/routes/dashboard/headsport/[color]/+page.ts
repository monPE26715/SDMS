import type { PageLoad } from './$types';
import { error } from '@sveltejs/kit';

export const load: PageLoad = async ({ params }) => {
	// This route should not be accessible directly
	// Users must specify a sport: /dashboard/headsport/[color]/[sport]
	throw error(404, 'Sport parameter is required. Please specify a sport.');
};

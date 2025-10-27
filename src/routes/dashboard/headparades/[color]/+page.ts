import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, data }) => {
	// data comes from +page.server.ts
	
	return {
		color: params.color,
		availableUsers: data.availableUsers || [],
		totalUsers: data.totalUsers || 0
	};
};

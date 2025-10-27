import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, data }) => {
	
	return {
		color: params.color,
		availableUsers: data.availableUsers || [],
		totalUsers: data.totalUsers || 0
	};
};

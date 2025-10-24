import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	return {
		color: params.color,
		sport: params.sport
	};
};

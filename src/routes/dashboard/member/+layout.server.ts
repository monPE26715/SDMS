import type { LayoutServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';

export const load: LayoutServerLoad = async ({ locals }) => {
	const user = locals.user;

	// Check if user is logged in and has member role (or higher roles that can view member pages)
	if (!user) {
		const pageName = 'สมาชิก';
		throw redirect(303, `/no-permission?name=${encodeURIComponent(pageName)}`);
	}

	// Allow access for members and all head roles
	const allowedRoles = [
		'member',
		'team',
		'admin',
		'headmaster',
		'viceheadmaster',
		'headcheerleaders',
		'headparades',
		'headregistration',
		'headsports',
		'headstandcheers',
		'headpetanque',
		'headrunning',
		'viceheadrunning',
		'headfootball',
		'headvolleyball',
		'headbasketball',
		'headfemalebasketball',
		'headtabletennis',
		'headbadminton',
		'headsepaktakraw',
		'headesport',
		'headbasketball3x3',
		'headfrisbee'
	];

	const hasAccess = user.labels?.some((label) => allowedRoles.includes(label));

	if (!hasAccess) {
		const pageName = 'สมาชิก';
		throw redirect(303, `/no-permission?name=${encodeURIComponent(pageName)}`);
	}

	return {};
};

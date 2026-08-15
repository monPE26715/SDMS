import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';

export const csr = false;

export const load: PageServerLoad = async ({ locals }) => {
	/* เช็คยศและ redirect ตามบทบาท */
	const user = locals.user;

	if (!user) {
		const pageName = 'แดชบอร์ด';
		throw redirect(303, `/no-permission?name=${encodeURIComponent(pageName)}`);
	}

	console.log(user);
	// Get user's color from their preferences (set in Memberships)
	const userColor = locals.color || user.prefs?.color || 'red';

	// Admin role - full access
	if (user.labels?.includes('admin')) {
		throw redirect(303, '/dashboard/admin');
	}

	// Head Master (including vice head master)
	if (user.labels?.includes('headmaster') || user.labels?.includes('viceheadmaster')) {
		throw redirect(303, `/dashboard/headmaster/${userColor}`);
	}

	// Head Cheerleaders
	if (user.labels?.includes('headcheerleaders')) {
		throw redirect(303, `/dashboard/headcheerleaders/${userColor}`);
	}

	// Head Parades
	if (user.labels?.includes('headparades')) {
		throw redirect(303, `/dashboard/headparades/${userColor}`);
	}

	// Head Registration
	if (user.labels?.includes('headregistration')) {
		throw redirect(303, `/dashboard/headregistration/${userColor}`);
	}

	// Head Sports (general)
	if (user.labels?.includes('headsports')) {
		console.log('FOund');
		console.log(`/dashboard/headsports/${userColor}`);
		throw redirect(303, `/dashboard/headsports/${userColor}`);
	}

	// Head Stand Cheers
	if (user.labels?.includes('headstandcheers')) {
		throw redirect(303, `/dashboard/headstandcheers/${userColor}`);
	}

	// Specific sport heads - redirect to headsport with color and specific sport
	if (user.labels?.includes('headpetanque')) {
		throw redirect(303, `/dashboard/headsport/${userColor}/petanque`);
	}

	// Running has special page with subcategories
	if (user.labels?.includes('headrunning') || user.labels?.includes('viceheadrunning')) {
		throw redirect(303, `/dashboard/headsport/${userColor}/running`);
	}

	if (user.labels?.includes('headfootball')) {
		throw redirect(303, `/dashboard/headsport/${userColor}/football`);
	}

	if (user.labels?.includes('headfutsal')) {
		throw redirect(303, `/dashboard/headsport/${userColor}/futsal`);
	}

	if (user.labels?.includes('headvolleyball')) {
		throw redirect(303, `/dashboard/headsport/${userColor}/volleyball`);
	}

	if (user.labels?.includes('headbasketball')) {
		throw redirect(303, `/dashboard/headsport/${userColor}/basketball`);
	}

	if (user.labels?.includes('headfemalebasketball')) {
		throw redirect(303, `/dashboard/headsport/${userColor}/female_basketball`);
	}

	if (user.labels?.includes('headtabletennis')) {
		throw redirect(303, `/dashboard/headsport/${userColor}/table_tennis`);
	}

	if (user.labels?.includes('headbadminton')) {
		throw redirect(303, `/dashboard/headsport/${userColor}/badminton`);
	}

	if (user.labels?.includes('headsepaktakraw')) {
		throw redirect(303, `/dashboard/headsport/${userColor}/sepaktakraw`);
	}

	if (user.labels?.includes('headbasketball3x3')) {
		throw redirect(303, `/dashboard/headsport/${userColor}/basketball_3x3`);
	}

	if (user.labels?.includes('headrov')) {
		throw redirect(303, `/dashboard/headsport/${userColor}/rov`);
	}

	if (user.labels?.includes('headfreefire')) {
		throw redirect(303, `/dashboard/headsport/${userColor}/freefire`);
	}

	if (user.labels?.includes('headfrisbee')) {
		throw redirect(303, `/dashboard/headsport/${userColor}/frisbee`);
	}

	// Team member role
	if (user.labels?.includes('team')) {
		throw redirect(303, `/dashboard/team/${userColor}`);
	}

	// Regular member role
	if (user.labels?.includes('member')) {
		throw redirect(303, `/dashboard/member/${userColor}`);
	}

	/* เช็คยศและ redirect ตามบทบาท */

	// If no role matched, redirect to no-permission
	const pageName = 'แดชบอร์ด';
	throw redirect(303, `/no-permission?name=${encodeURIComponent(pageName)}`);
};

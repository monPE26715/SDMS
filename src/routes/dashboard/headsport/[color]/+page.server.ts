import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';

export const csr = false; // ⬅ force server-side load (important)

export const load: PageServerLoad = async ({ params, locals }) => {
	
	/* เช็คยศและ redirect ตามบทบาท */
	const user = locals.user;
	const color = params.color;
	
	if (!user) {
		const pageName = 'หัวหน้ากีฬา';
		throw redirect(303, `/no-permission?name=${encodeURIComponent(pageName)}`);
	}
	
	// Check if user has "head petanque" role -> redirect to petanque
	if (user.labels?.includes('headpetanque')) {
		throw redirect(303, `/dashboard/headsport/${color}/petanque`);
	}
	
	// Check if user has "head running" or "vice head running" role -> redirect to running
	if (user.labels?.includes('headrunning') || user.labels?.includes('viceheadrunning')) {
		throw redirect(303, `/dashboard/headsport/${color}/running`);
	}
	/* เช็คยศและ redirect ตามบทบาท */
	
	// If no specific sport role found, return data for general sport selection
	// You can customize this based on your needs
	return {
		color: color,
		sports: [] // Add your sports data here if needed
	};
};

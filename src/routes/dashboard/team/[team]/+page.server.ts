// +page.server.ts
import { redirect } from '@sveltejs/kit';
import { createSessionClient } from '$lib/server/appwrite';
import { PUBLIC_SESSION_COOKIE } from '$env/static/public';

export const load = async ({ request, cookies, params }) => {
	try {
		// Get user session from cookie
		const client = createSessionClient(request, cookies);
		const user = await client.account.get();
		console.log(user);
		const userColor = user.prefs.color;
		const { team } = params;

		// If the user has no color or tries to access another team's dashboard
		if (!userColor || userColor.toLowerCase() !== team.toLowerCase()) {
			throw redirect(302, `/dashboard/team/${userColor}`);
		}

		return { user };
	} catch (err) {
		console.error('Authentication failed:', err);
	}
};

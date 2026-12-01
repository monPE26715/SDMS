import { createSessionClient } from '#lib/server/appwrite.ts';
import { redirect, isRedirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';

export const handle: Handle = async ({ event, resolve }) => {
	try {
		const { account } = createSessionClient(event.request, event.cookies);
		const u = await account.get();
		// const t = await teams.listMemberships({
		// 	teamId: c,
		// 	queries: [
		// 		Query.equal("userId", u.$id)
		// 	]
		// })
		// const r = t.memberships[0].roles

		Object.assign(event.locals, {
			user: u,
			roles: u.labels,
			color: u.prefs.color || 'Unknown',
			student: {
				id: u.$id,
				class: u.prefs.class || 'Missing Data',
				number: u.prefs.number || 'Missing Data',
				phone: u.prefs.phone,
				line: u.prefs.line,
				instagram: u.prefs.instagram,
				facebook: u.prefs.facebook
			}
		});

		if (u && event.route.id?.startsWith('/login')) throw redirect(302, '/'); // If authenticated, DO NOT login.
	} catch (e) {
		if (isRedirect(e)) throw e;
	}

	return resolve(event);
};

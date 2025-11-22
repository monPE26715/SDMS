import { createSessionClient } from '$lib/server/appwrite';
import { redirect, type Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
	const p = event.route.id;

	try {
		const { client, account } = createSessionClient(event.request, event.cookies);
		const u = await account.get();
		// const t = await teams.listMemberships({
		// 	teamId: c,
		// 	queries: [
		// 		Query.equal("userId", u.$id)
		// 	]
		// })
		// const r = t.memberships[0].roles

		event.locals = {
			client,
			user: u,
			color: u.prefs.color || 'Missing Data',
			roles: u.labels,
			avatar: u.prefs.avatar || '/profile.png',
			student: {
				id: u.$id, 
				class: u.prefs.class || 'Missing Data',
				number: u.prefs.number || 'Missing Data',
				phone: u.prefs.phone,
				line: u.prefs.line,
				instagram: u.prefs.instagram,
				facebook: u.prefs.facebook
			}
		};

		if (u && p?.startsWith('/login')) throw Error('REDIRECT'); // If authenticated, DO NOT login.
	} catch (e) {
		if (e.message.toString() === 'REDIRECT') throw redirect(302, '/');
	}

	return resolve(event);
};

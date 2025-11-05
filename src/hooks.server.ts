import { createSessionClient } from '$lib/server/appwrite';
import { redirect, type Handle } from '@sveltejs/kit';
import { Query } from 'node-appwrite';

export const handle: Handle = async ({ event, resolve }) => {
	const p = event.route.id;

	try {
		const { client, account, teams } = createSessionClient(event.request, event.cookies);
		const u = await account.get();
		const c = u.prefs.color || 'gray'
		// const t = await teams.listMemberships({
		// 	teamId: c,
		// 	queries: [
		// 		Query.equal("userId", u.$id)
		// 	]
		// })
		// const r = t.memberships[0].roles
		const r = u.labels

		event.locals = {
			client,
			user: u,
			color: c,
			roles: r,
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
		if (!p?.startsWith('/login')) throw redirect(302, '/login'); // If unauthenticated, go login.
		// @ts-ignore
		if (e.message.toString() === 'REDIRECT') throw redirect(302, '/');
	}

	return resolve(event);
};

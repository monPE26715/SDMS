import { createSessionClient } from '$lib/server/appwrite';
import { redirect, type Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
	const p = event.route.id;

	try {
		const { client, account } = createSessionClient(event.request, event.cookies);
		const u = await account.get();

		event.locals = {
			client,
			user: u,
			color: u.prefs.color || 'gray',
			roles: new Set(u.labels),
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

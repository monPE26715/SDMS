import { PUBLIC_APPWRITE_ENDPOINT, PUBLIC_APPWRITE_PROJECT } from '$env/static/public';
import { createSessionClient } from '$lib/server/appwrite';
import { redirect, isRedirect, type Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
	try {
		const { client, account, storage } = createSessionClient(event.request, event.cookies);
		const u = await account.get();
		// const t = await teams.listMemberships({
		// 	teamId: c,
		// 	queries: [
		// 		Query.equal("userId", u.$id)
		// 	]
		// })
		// const r = t.memberships[0].roles

		let avatar = `${PUBLIC_APPWRITE_ENDPOINT}/storage/buckets/profiles/files/${u.$id}/view?project=${PUBLIC_APPWRITE_PROJECT}`

		try {
			await storage.getFile({
				bucketId: 'profiles',
				fileId: u.$id
			})
		} catch {
			avatar = '/profile.png'
		}
		
		event.locals = {
			client,
			user: u,
			roles: u.labels,
			color: u.prefs.color || 'Unknown',
			avatar,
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

		if (u && event.route.id?.startsWith('/login')) throw redirect(302, '/'); // If authenticated, DO NOT login.
	} catch (e) {
		if (isRedirect(e)) throw e;
	}

	return resolve(event);
};

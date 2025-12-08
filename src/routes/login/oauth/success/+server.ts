import { PUBLIC_SESSION_COOKIE } from '$env/static/public';
import { createAdminClient, createSessionClient } from '$lib/server/appwrite';
import { redirect, type RequestHandler } from '@sveltejs/kit';
import { AppwriteException, Permission, Role } from 'node-appwrite';

export const GET: RequestHandler = async ({ request, url, cookies, locals }) => {
	const userId = url.searchParams.get('userId');
	const secret = url.searchParams.get('secret');

	if (!userId || !secret) {
		return new Response('Missing `userId` or `secret` query parameters', {
			status: 400
		});
	}

	const a = createAdminClient(request);

	const session = await a.account.createSession({ userId, secret });

	cookies.set(PUBLIC_SESSION_COOKIE, session.secret, {
		sameSite: 'lax',
		expires: new Date(session.expire),
		secure: true,
		httpOnly: false, // omg so safe and secure!!11!
		path: '/'
	});

	const s = createSessionClient(request, cookies);
	locals.user = await s.account.get();

	// First sign-in user setup
	try {
		const user = locals.user;

		// Auto-verify upon successful login
		if (!user.emailVerification) {
			await a.users.updateEmailVerification({
				userId: user.$id,
				emailVerification: true
			});
		}

		// Assign default "member" label
		if (!user.labels || user.labels.length === 0) {
			await a.users.updateLabels({ userId: user.$id, labels: ['member'] });
		}

		try {
			const identities = await s.account.listIdentities();
			const session = identities.identities[0];

			if (!session || !session.providerAccessToken) throw Error('missing session.');

			const res = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
				headers: {
					Authorization: `Bearer ${session.providerAccessToken}`
				}
			});

			if (!res.ok) throw Error('google api error.');

			const data = await res.json();
			const picture = await fetch(data.picture);
			const blob = await picture.blob();

			if (!picture.ok) throw Error('profile picture error.');

			await a.storage.createFile({
				bucketId: 'profiles',
				fileId: userId,
				file: new File([blob], `${userId}.png`, { type: blob.type }),
				permissions: [
					Permission.read(Role.user(userId)),
					Permission.delete(Role.user(userId)),
					Permission.read(Role.any())
				]
			});
		} catch (avatarError) {
			if (
				!(
					avatarError instanceof AppwriteException &&
					avatarError.type === 'storage_file_already_exists'
				)
			) {
				console.error('Error fetching Google avatar:', avatarError);
			}
		}
	} catch (e) {
		console.error('Error performing initial user setup:', e);
	}

	throw redirect(302, '/');
};

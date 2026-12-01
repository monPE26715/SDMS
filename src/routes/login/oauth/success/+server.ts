import { PUBLIC_SESSION_COOKIE } from '$app/env/public';
import { createAdminClient, createSessionClient } from '#lib/server/appwrite.ts';
import { redirect, type RequestHandler } from '@sveltejs/kit';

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
		secure: url.protocol === 'https:',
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
	} catch (e) {
		console.error('Error performing initial user setup:', e);
	}

	throw redirect(302, '/');
};

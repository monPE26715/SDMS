import { PUBLIC_SESSION_COOKIE } from '$env/static/public';
import { createAdminClient, createSessionClient } from '$lib/server/appwrite';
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
		secure: true,
		httpOnly: false, // omg so safe and secure!!11!
		path: '/'
	});

	const s = createSessionClient(request, cookies);
	locals.user = await s.account.get();
	console.log(s)

	throw redirect(302, '/');
};

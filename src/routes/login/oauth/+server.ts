import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { OAuthProvider } from 'node-appwrite';
import { createAdminClient } from '#lib/server/appwrite.ts';

export const GET: RequestHandler = async ({ request, url }) => {
	const { account } = createAdminClient(request);

	const redirectUrl = await account.createOAuth2Token({
		provider: OAuthProvider.Google,
		success: `${url.origin}/login/oauth/success`,
		failure: `${url.origin}/login/oauth/failure`,
		scopes: ['email', 'profile']
	});

	throw redirect(302, `${redirectUrl}&hd=cru.ac.th`, { external: true });
};

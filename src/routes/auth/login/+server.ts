import type { RequestHandler } from './$types';
import { redirect } from '@sveltejs/kit';
import { adminClient } from '$lib/server/appwrite';
import { Account, OAuthProvider } from 'node-appwrite';

export const GET: RequestHandler = async (ctx) => {
    const agent = ctx.request.headers.get('User-Agent')
    if (agent) adminClient.setForwardedUserAgent(agent)

    const account = new Account(adminClient)

    const redirectUrl = await account.createOAuth2Token({
        provider: OAuthProvider.Google,
        success: 'http://localhost:8080/auth/callback',
        failure: 'http://localhost:8080/auth/callback',
        scopes: ['email', 'profile']
    })

    throw redirect(303, redirectUrl + '&hd=cru.ac.th')
};
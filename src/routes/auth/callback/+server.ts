import type { RequestHandler } from './$types';
import { error, redirect } from '@sveltejs/kit';
import { Account } from 'node-appwrite';
import { adminClient } from '$lib/server/appwrite';
import { PUBLIC_APPWRITE_COOKIE } from '$env/static/public';

export const GET: RequestHandler = async ({ request, url, cookies }) => {
    const agent = request.headers.get('User-Agent')
    if (agent) adminClient.setForwardedUserAgent(agent)

    const account = new Account(adminClient)

    const userId = url.searchParams.get('userId')
    const secret = url.searchParams.get('secret')

    if (!userId || !secret) throw error(400)
    
    const session = await account.createSession({ userId, secret });

    cookies.set(PUBLIC_APPWRITE_COOKIE, session.secret, {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        maxAge: new Date(session.expire).getTime() - Date.now(),
        path: '/',
    });

    throw redirect(303, '/')
};
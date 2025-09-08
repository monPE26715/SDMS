import type { RequestHandler } from './$types';
import { redirect } from '@sveltejs/kit';
import { PUBLIC_APPWRITE_COOKIE } from '$env/static/public';

export const GET: RequestHandler = async (ctx) => {
    const account = ctx.locals.account
    
    ctx.cookies.delete(PUBLIC_APPWRITE_COOKIE, { path: '/' })

    try {
        await account.deleteSession({ sessionId: 'current' })
    } catch (e) {
        console.error("logout: session doesn't exist")
    }

    throw redirect(303, '/')
};
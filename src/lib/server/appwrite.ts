import { Account, Client } from 'node-appwrite';
import type { Cookies } from '@sveltejs/kit';
import {
	PUBLIC_APPWRITE_ENDPOINT,
	PUBLIC_APPWRITE_PROJECT,
	PUBLIC_SESSION_COOKIE
} from '$env/static/public';
import { ADMIN_KEY } from '$env/static/private';

export function createAdminClient(request: Request) {
	if (ADMIN_KEY === 'GRAB_THIS_FROM_APPWRITE_CONSOLE') {
		throw new Error('Grab the admin key (API Key) from Appwrite Console and put it in .env file.')
	}

	const client = new Client()
		.setEndpoint(PUBLIC_APPWRITE_ENDPOINT)
		.setProject(PUBLIC_APPWRITE_PROJECT)
		.setForwardedUserAgent(request.headers.get('User-Agent') ?? '')
		.setKey(ADMIN_KEY);

	return {
		get account() {
			return new Account(client);
		},

		get client() {
			return client;
		}
	};
}

export function createSessionClient(request: Request, cookies: Cookies) {
	const client = new Client()
		.setEndpoint(PUBLIC_APPWRITE_ENDPOINT)
		.setProject(PUBLIC_APPWRITE_PROJECT)
		.setForwardedUserAgent(request.headers.get('User-Agent') ?? '');

	const session = cookies.get(PUBLIC_SESSION_COOKIE);
	if (!session) throw new Error('No user session');

	client.setSession(session);

	return {
		get account() {
			return new Account(client);
		},

		get client() {
			return client;
		}
	};
}

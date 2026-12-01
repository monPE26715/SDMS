import { Account, Client, Teams, Users } from 'node-appwrite';
import type { Cookies } from '@sveltejs/kit';
import {
	PUBLIC_APPWRITE_ENDPOINT,
	PUBLIC_APPWRITE_PROJECT_ID,
	PUBLIC_SESSION_COOKIE
} from '$app/env/public';
import { ADMIN_KEY } from '$app/env/private';

export function createAdminClient(request?: Request) {
	const client = new Client()
		.setEndpoint(PUBLIC_APPWRITE_ENDPOINT)
		.setProject(PUBLIC_APPWRITE_PROJECT_ID)
		.setForwardedUserAgent(request ? (request.headers.get('User-Agent') ?? '') : '')
		.setKey(ADMIN_KEY);

	return {
		get teams() {
			return new Teams(client);
		},

		get users() {
			return new Users(client);
		},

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
		.setProject(PUBLIC_APPWRITE_PROJECT_ID)
		.setForwardedUserAgent(request.headers.get('User-Agent') ?? '');

	const session = cookies.get(PUBLIC_SESSION_COOKIE);
	if (!session) throw new Error('No user session');

	client.setSession(session);

	return {
		get teams() {
			return new Teams(client);
		},

		get account() {
			return new Account(client);
		},

		get client() {
			return client;
		}
	};
}

import { PUBLIC_APPWRITE_COOKIE, PUBLIC_APPWRITE_ENDPOINT, PUBLIC_APPWRITE_PROJECT_ID } from "$env/static/public";
import type { Handle } from "@sveltejs/kit";
import { Client, Account } from "node-appwrite";

export const handle: Handle = async ({ event, resolve }) => {
	const cookie = event.cookies.get(PUBLIC_APPWRITE_COOKIE)
	const agent = event.request.headers.get('User-Agent')

	const client = new Client()
		.setEndpoint(PUBLIC_APPWRITE_ENDPOINT)
		.setProject(PUBLIC_APPWRITE_PROJECT_ID)
		
	if (agent) client.setForwardedUserAgent(agent)
	if (cookie) client.setSession(cookie)
	
	let account = new Account(client)
	let user = null
	let identity = null

	// Validate cookie
	if (cookie) {
		try {
			user = await account.get()
			identity = (await account.listIdentities()).identities[0]
		} catch (e: any) {
			console.error('cookie validation: ' + e.message)
			event.cookies.delete(PUBLIC_APPWRITE_COOKIE, { path: '/' })
		}
	}

	event.locals = { account, user, identity }

	return resolve(event)
}
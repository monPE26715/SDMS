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

	console.log(session)

	cookies.set(PUBLIC_SESSION_COOKIE, session.secret, {
		sameSite: 'lax',
		expires: new Date(session.expire),
		secure: true,
		httpOnly: false, // omg so safe and secure!!11!
		path: '/'
	});

	const s = createSessionClient(request, cookies);
	locals.user = await s.account.get();
	
	// Assign default "member" label if user has no labels
	try {
		const user = await s.account.get();
		
		// Check if user has any labels
		if (!user.labels || user.labels.length === 0) {
			// Assign default "member" label
			await a.users.updateLabels({ userId: user.$id, labels: ['member'] });
			console.log('Assigned default "member" label to new user:', user.$id);
		}
	} catch (error) {
		console.error('Error assigning default label:', error);
	}
	
	// Try to get and save Google profile picture
	try {
		const user = await s.account.get();
		const prefs = user.prefs || {};
		console.log(user)
		
		// Fetch user identities to get OAuth provider data
		if (!prefs.avatar) {
			const identities = await a.users.listIdentities({ queries: [`equal("userId", ["${user.$id}"])`] });
			
			// Look for Google OAuth identity which contains the profile picture
			const googleIdentity = identities.identities.find((id: any) => id.provider === 'google');
			
			if (googleIdentity && googleIdentity.providerAccessToken) {
				// Fetch user info from Google using the access token
				const googleResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
					headers: {
						'Authorization': `Bearer ${googleIdentity.providerAccessToken}`
					}
				});
				
				if (googleResponse.ok) {
					const googleUser = await googleResponse.json();
					if (googleUser.picture) {
						// Save the Google profile picture URL
						await a.users.updatePrefs({
							userId: user.$id,
							prefs: {
								...prefs,
								avatar: googleUser.picture
							}
						});
					}
				}
			}
		}

	} catch (error) {
		console.log('Could not save profile picture:', error);
	}

	throw redirect(302, '/');
};

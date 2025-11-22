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

		// Pull their avatar from Google
		if (!user.prefs.avatar) {
			try {
				// Get OAuth sessions to find Google account info
				const identities = await a.users.listIdentities();
				const googleSession = identities.identities[0]
				
				if (googleSession && googleSession.providerAccessToken) {
					// Fetch user info from Google
					const googleResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
						headers: {
							Authorization: `Bearer ${googleSession.providerAccessToken}`
						}
					});
					
					if (googleResponse.ok) {
						const googleData = await googleResponse.json();
						const avatarUrl = googleData.picture;
						
						if (avatarUrl) {
							// Save avatar URL to user preferences
							await a.users.updatePrefs({
								userId: user.$id,
								prefs: {
									...user.prefs,
									avatar: avatarUrl
								}
							});
						}
					}
				}
			} catch (avatarError) {
				console.error('Error fetching Google avatar:', avatarError);
			}
		}
	} catch (e) {
		console.error('Error performing initial user setup:', e);
	}

	throw redirect(302, '/');
};

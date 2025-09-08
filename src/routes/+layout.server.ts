import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	const { account, user, identity } = locals

	let profile = null

	if (identity) {
        const expire = new Date(identity.providerAccessTokenExpiry).getTime() - Date.now()

        if (expire < 0) await account.updateSession({ sessionId: 'current' })

		const r = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
			headers: {
				'Authorization': `Bearer ${identity.providerAccessToken}`
			}
		})

		if (r.ok) {
			const j = await r.json()
			profile = j.picture
		}
	}

	return { 
		user,
		profile
	};
};
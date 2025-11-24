import { Query } from 'node-appwrite';
import type { PageServerLoad } from './$types';
import { createAdminClient } from '$lib/server/appwrite';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ request, params }) => {
    try {
        const { users, teams } = createAdminClient(request)
        const u = await users.get({ userId: params.id })
        const c = u.prefs.color || 'gray'
        // const t = await teams.listMemberships({
        //     teamId: c,
        //     queries: [
        //         Query.equal("userId", u.$id)
        //     ]
        // })
        // const r = t.memberships[0].roles
        const r = u.labels
        
        return {
            user: u,
            color: c,
            roles: r,
            student: {
                id: u.$id,
                class: u.prefs.class || 'Missing Data',
                number: u.prefs.number || 'Missing Data',
                phone: u.prefs.phone,
                line: u.prefs.line,
                instagram: u.prefs.instagram,
                facebook: u.prefs.facebook
            }
        }
    } catch (e) {
        console.error(e.message)
        throw redirect(302, '/')
    }
};

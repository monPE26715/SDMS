import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (e) => {
    const user = e.locals.user;

    // No user = redirect to home (or login)
    if (!user) {
        throw redirect(303, '/');
    }

    // If user has "admin" label → redirect to admin dashboard
    if (user.labels?.includes('admin')) {
        throw redirect(303, '/dashboard/admin');
    }

    // Otherwise, continue as normal (return data for non-admin users)
    return { user };
};

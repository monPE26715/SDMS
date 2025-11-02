import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (e) => {
    const user = e.locals.user;


    // Otherwise, continue as normal (return data for non-admin users)
    return { user };
};

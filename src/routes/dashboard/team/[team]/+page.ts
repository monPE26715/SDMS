import type { PageLoad } from './$types';
import { redirect } from '@sveltejs/kit';
import { account } from '$lib/appwrite';
import { login } from '$lib/user';
import { goto } from '$app/navigation';

export const load: PageLoad = async ({ params }) => {
    const { team } = params;

    try {
        const user = await account.get(); // throws if not logged in
        const userColor = user.prefs.color; // assuming you store team color in prefs
        if (params) {
            if (!userColor || userColor.toLowerCase() !== team.toLowerCase()) {
                goto(`/dashboard/team/${user.prefs.color}`)
            }

        } else {
            goto(`/dashboard/team/${user.prefs.color}`)
        }
        return { user }; // user is authenticated and matches the team
    } catch (err) {
        // not logged in or some error
        console.log("You didn't login")
        login()
    }

};

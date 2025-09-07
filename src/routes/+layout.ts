import { getCurrentSession, getCurrentUser } from "$lib/hopes-and-dreams";
import type { LayoutLoad } from "./$types";

export const load: LayoutLoad = async () => {
    const user = await getCurrentUser()
    const session = await getCurrentSession()

    const gg = session?.providerAccessToken
    
    const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${gg}` }
    });

    const google = await res.json();

    return { user, session, pfp: google.picture }
}
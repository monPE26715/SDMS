import type { PageServerLoad } from './$types';
import { findUserFromLabel, findUserFromLabelAndTeam } from '$lib/server/roles.server';
import { redirect } from '@sveltejs/kit';


export const load: PageServerLoad = async ({ locals, params }) => {
    console.log("Running")
    let label = await findUserFromLabelAndTeam('admin', params.team)
    console.log(label)
    return { member: label }
}

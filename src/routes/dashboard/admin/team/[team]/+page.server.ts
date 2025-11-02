import type { PageServerLoad } from './$types';
import { clearLabel, findUserFromLabel, findUserFromLabelAndTeam } from '$lib/server/roles.server';
import { fail, redirect, type Actions } from '@sveltejs/kit';


export const load: PageServerLoad = async ({ locals, params }) => {
    console.log("Running")
    let head_master = await findUserFromLabelAndTeam('headmaster', params.team)
    let vice_headmaster = await findUserFromLabelAndTeam('viceheadmaster', params.team)
    console.log(head_master)
    return { role: {
        head_master: head_master[0],
        vice_headmaster: vice_headmaster[0]
    } }
}


export const actions: Actions = {
  removeLabel: async ({ request }) => {
    const data = await request.formData();
    const userId = data.get('userId') as string;

    console.log('SERVER received userId:', userId); // ← you will see this

    if (!userId) return fail(400, { error: 'Missing userId' });

    await clearLabel(userId); // your DB function

    return { success: true };
  }
};
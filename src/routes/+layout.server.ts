import { client } from '$lib/appwrite';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	const { client, ...safe } = locals;
	return { locals: safe };
};

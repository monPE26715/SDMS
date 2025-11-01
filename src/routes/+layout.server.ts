import { client } from '$lib/appwrite';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	console.log("Ge;;p")
	const { client, ...safe } = locals;
	return { locals: safe };
};

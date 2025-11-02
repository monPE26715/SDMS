import { createAdminClient } from '$lib/server/appwrite';
import type { PageServerLoad } from './$types';
import { Query } from 'node-appwrite';
import { redirect } from '@sveltejs/kit';
import type { Actions } from '@sveltejs/kit';
import { fail } from '@sveltejs/kit';
import { findUserWithQuery } from '$lib/server/roles.server';
import { query } from '$app/server';

export const load: PageServerLoad = async ({ request, params, locals, url }) => {
	// User authentication check - do this FIRST before try block
	const user = locals.user;
	if (!user) {
		const pageName = 'หัวหน้ากีฬา';
		throw redirect(303, `/no-permission?name=${encodeURIComponent(pageName)}`);
	}

	const colorParam = params.color;
	const sportParam = params.sport;
	
	// Get user's actual color
	const userColor = locals.color || user.prefs?.color || 'red';
	
	// Color enforcement FIRST: check if user's color matches (admin and headsports bypass)
	const canAccessAllColors = user.labels?.includes('admin');
	
	if (!canAccessAllColors && colorParam !== userColor) {
		const pageName = `คุณไม่สามารถเข้าถึงสี ${colorParam} ได้ - คุณอยู่ในทีม ${userColor}`;
		throw redirect(303, `/no-permission?name=${encodeURIComponent(pageName)}`);
	}
	
	// Sport-specific permission mapping
	const sportPermissions: Record<string, string[]> = {
		'football': ['headfootball'],
		'volleyball': ['headvolleyball'],
		'basketball': ['headbasketball'],
		'female_basketball': ['headfemalebasketball'],
		'table_tennis': ['headtabletennis'],
		'badminton': ['headbadminton'],
		'sepaktakraw': ['headsepaktakraw'],
		'esport': ['headesport'],
		'basketball_3x3': ['headbasketball3x3'],
		'frisbee': ['headfrisbee'],
		'petanque_duo': ['headpetanque'],
		'petanque_team': ['headpetanque'],
		'running_100_meters': ['headrunning', 'viceheadrunning'],
		'running_200_meters': ['headrunning', 'viceheadrunning'],
		'running_400_meters': ['headrunning', 'viceheadrunning'],
		'running_800_meters': ['headrunning', 'viceheadrunning'],
		'running_1500_meters': ['headrunning', 'viceheadrunning'],
		'running_4x100_meters': ['headrunning', 'viceheadrunning'],
		'running_4x400_meters': ['headrunning', 'viceheadrunning']
	};
	
	// Check if user has permission for this specific sport
	const allowedRoles = sportPermissions[sportParam] || [];
	const hasPermission = 
		user.labels?.includes('admin') ||
		user.labels?.includes('headsports') ||
		allowedRoles.some(role => user.labels?.includes(role));
	
	if (!hasPermission) {
		const pageName = `${sportParam} - คุณไม่มีสิทธิ์เข้าถึงกีฬานี้`;
		throw redirect(303, `/no-permission?name=${encodeURIComponent(pageName)}`);
	}

	try {
		const { users } = createAdminClient(request);

		// Fetch all users
		const result = await users.list({
			queries: [Query.limit(1)]
		});

		// Filter by color
		const filteredUsers = result.users.filter((user: any) => {
			return user.prefs?.color === colorParam;
		});

		return {
			availableUsers: filteredUsers,
			totalUsers: filteredUsers.length
		};
	} catch (error) {
		// Re-throw redirect errors
		if (error instanceof Response && error.status === 303) {
			throw error;
		}
		return {
			availableUsers: [],
			totalUsers: 0
		};
	}
};



export const actions: Actions = {
	searching: async ({ request }) => {
		const data = await request.formData();
		const query = data.get('Query') as string;

		if (!query) return fail(400, { error: 'Missing query' });
		const result = await findUserWithQuery(query);
		console.log("sadwa")

		console.log(result)

		return {
			type: 'success',
			searchingResult: result
		};
	}
};

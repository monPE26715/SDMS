import { Query } from 'node-appwrite';
import { createAdminClient } from './appwrite';
import { query } from '$app/server';
import { sliceQuery } from '#lib/search.ts';

const { users, teams } = createAdminClient();

/* async function getMembership(userId: string) {
    const user = await users.get({ userId })
    const color = user.prefs.color
    const team = await teams.listMemberships({
        teamId: color,
        queries: [
            Query.equal('userId', userId)
        ]
    })
    const membership = team.memberships[0]

    return membership
}

export async function addRole(userId: string, role: string) {
    const membership = await getMembership(userId)
    
    await teams.updateMembership({
        teamId: membership.teamId,
        membershipId: membership.$id,
        roles: [ role, ...membership.roles ]
    })
}

export async function deleteRole(userId: string, role: string) {
    const membership = await getMembership(userId)
    
    await teams.updateMembership({
        teamId: membership.teamId,
        membershipId: membership.$id,
        roles: membership.roles.filter(r => r !== role)
    })
} */

export async function addLabel(userId: string, label: string) {
	const user = await users.get({ userId });
	const labels = Array.from(new Set([...(user.labels || []), label]));
	await users.updateLabels({ userId, labels });
}

export async function clearLabel(userId: string) {
	await users.updateLabels({ userId, labels: ['member'] });
}

export async function removeLabel(userId: string, labelToRemove: string) {
	try {
		// Get current user labels
		const user = await users.get({ userId });
		const currentLabels = user.labels || [];

		// Remove the specific label
		const newLabels = currentLabels.filter((label) => label !== labelToRemove);

		// If no labels left, set to 'member'
		if (newLabels.length === 0) {
			newLabels.push('member');
		}

		// Update labels
		await users.updateLabels({ userId, labels: newLabels });
	} catch (error) {
		console.error('Error removing label:', error);
		throw error;
	}
}

export async function findUserFromLabel(label: string) {
	const user = await users.list({
		queries: [Query.contains('labels', label)]
	});
	return user;
}

export async function findUserWithQuery(query: string) {
	const queries: string[] = [];
	const sliced = await sliceQuery(query);
	if (!sliced) return {};
	const student_id = sliced.student_id;
	const name = sliced.name;

	if (student_id != '') {
		queries.push(Query.equal('$id', student_id));
	}

	if (name != '') {
		queries.push(Query.startsWith('name', name));
	}
	if (queries.length == 0) return {};
	console.log(queries);
	const user = await users.list({
		queries
	});
	return user;
}

export async function findUserFromLabelAndTeam(label: string, team: string) {
	const response: any = await users.list({
		queries: [Query.contains('labels', label)]
	});
	const matched = response.users.filter((user: any) => {
		const prefs = user.prefs as Record<string, any>;
		return prefs?.['color'] === team;
	});
	return matched;
	/* for (let user of response.users) {
        let prefs : any = user.prefs
        console.log(prefs)
    } */
}

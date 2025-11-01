import { Query } from "node-appwrite";
import { createAdminClient } from "./appwrite";

const { users, teams } = createAdminClient()

async function getMembership(userId: string) {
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
}


export async function addLabel(userId: string, label: string) {
    const user = await users.get({ userId })
    const promise = await users.updateLabels('', ['Hello'])
}
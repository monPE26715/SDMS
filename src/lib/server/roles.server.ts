import { Query } from "node-appwrite";
import { createAdminClient } from "./appwrite";
import { query } from "$app/server";

const { users, teams } = createAdminClient()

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
    const promise = await users.updateLabels(userId, [label])
}

export async function deleteLabel(userId: string) {
    const promise = await users.updateLabels(userId, [''])
}


export async function findUserFromLabel(label: string ) {
    const user = await users.list({
        queries: [Query.contains('labels', label)]
    })
    return user
}

export async function findUserFromLabelAndTeam(label: string, team: string ) {
    const response : any = await users.list({
        queries: [Query.contains('labels', label)]
    })
    const matched = response.users.filter((user : any) => {
    const prefs = user.prefs as Record<string, any>;
    return prefs?.["color"] === team;
  });
  return matched
    /* for (let user of response.users) {
        let prefs : any = user.prefs
        console.log(prefs)
    } */
}

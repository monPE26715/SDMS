import { TablesDB } from "node-appwrite";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals }) => {
    const { account } = locals

    const tablesDB = new TablesDB(account.client)

    const { rows } = await tablesDB.listRows({
        databaseId: '68b6fcb40000866ffee7',
        tableId: 'scoreboard'
    })

    const scores: Record<any, any> = {}

    rows.forEach(r => {
		scores[r.color] = { 
            parades: r.parades, 
            sports: r.sports, 
            cheering: r.cheering 
        }
	})

    return { scores }
}
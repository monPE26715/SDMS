import { OAuthProvider, Query } from 'appwrite';
import { account, tablesDB } from './appwrite.client';

export const GoogleLogin = () => {
	return account.createOAuth2Session({
		provider: OAuthProvider.Google,
		scopes: ['email', 'profile']
	});
};

export const getCurrentUser = async () => {
	let currentUser = null

	try {
		currentUser = await account.get()
	} catch {
		console.error('error, unauthenticated')
	}

	console.log(currentUser)

	return currentUser
}

export const getAllScores = async () => {
	const { rows } = await tablesDB.listRows({
		databaseId: '68b6fcb40000866ffee7',
		tableId: 'scoreboard'
	})

	const data: Record<string, { parades: number; sports: number; cheering: number }> = {}

	rows.forEach(r => {
		const ffs = r.color.charAt(0).toUpperCase() + r.color.slice(1)
		data[ffs] = { parades: r.parades, sports: r.sports, cheering: r.cheering }
	})

	return data
}

export const getAllMatches = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // midnight today
  const isoToday = today.toISOString(); // "2025-09-06T00:00:00.000Z"

  const { rows } = await tablesDB.listRows({
    databaseId: "68b6fcb40000866ffee7",
    tableId: "upcoming_match",
    queries: [
      Query.greaterThanEqual("date", isoToday) // <-- filter
    ],
  });

  return rows;
};
export const updateScoreX = async (color: string, category: string, score: number) => {
	await tablesDB.updateRow({
		databaseId: '68b6fcb40000866ffee7',
		tableId: 'scoreboard',
		rowId: color + '_score',
		data: {
			[category]: score
		}
	})
}
import { OAuthProvider, Query } from 'appwrite';
import { account, tablesDB } from './appwrite.client';

export const GoogleLogin = () => {
	return account.createOAuth2Session({
		provider: OAuthProvider.Google,
		success: 'http://localhost:5173/auth/success',
		failure: 'http://localhost:5173/auth/failure',
		scopes: ['email', 'profile']
	});
};

export const getCurrentUser = async () => {
	let currentUser = null

	try {
		currentUser = await account.get()
		console.log(currentUser)
	} catch {
		console.error('user: unauthenticated')
	}

	return currentUser
}

export const getCurrentSession = async () => {
	let currentSession = null

	try {
		currentSession = await account.getSession({ sessionId: 'current' })
		console.log(currentSession)
	} catch {
		console.error('session: unauthenticated')
	}

	return currentSession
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

  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const fiveDaysLater = new Date(today);
  fiveDaysLater.setDate(today.getDate() + 5);

  const isoTomorrow = tomorrow.toISOString();
  const isoFiveDaysLater = fiveDaysLater.toISOString();

  const { rows } = await tablesDB.listRows({
    databaseId: "68b6fcb40000866ffee7",
    tableId: "upcoming_match",
    queries: [
      Query.greaterThanEqual("date", isoTomorrow), // >= tomorrow
      Query.lessThanEqual("date", isoFiveDaysLater), // <= 5 days later
      Query.orderAsc("date"), // sort chronologically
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
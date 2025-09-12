import { Query } from 'appwrite';
import { tablesDB } from './appwrite';
import { ID } from 'appwrite';

export const getAllScores = async () => {
	const { rows } = await tablesDB.listRows({
		databaseId: '68b6fcb40000866ffee7',
		tableId: 'scoreboard'
	});

	const data: Record<string, { parades: number; sports: number; cheering: number }> = {};

	rows.forEach((r) => {
		const ffs = r.color.charAt(0).toUpperCase() + r.color.slice(1);
		data[ffs] = { parades: r.parades, sports: r.sports, cheering: r.cheering };
	});

	return data;
};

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
		databaseId: '68b6fcb40000866ffee7',
		tableId: 'upcoming_match',
		queries: [
			Query.greaterThanEqual('date', isoTomorrow), // >= tomorrow
			Query.lessThanEqual('date', isoFiveDaysLater), // <= 5 days later
			Query.orderAsc('date') // sort chronologically
		]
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
	});
};

export const addNewSportSchedule = async (
  name: string,
  team1: string, 
  team2: string, 
  sport_type: string, 
  date: string, 
  time: string
) => {
  // Combine date and time and convert to ISO
  const isoDate = new Date(`${date}T${time}`).toISOString();

  try {
    await tablesDB.upsertRow({
      databaseId: '68b6fcb40000866ffee7',
      tableId: 'upcoming_match', // replace with your actual table ID
      rowId: ID.unique(), // generates a unique row ID
      data: {
		sport_type: name,
		type: sport_type,
        team1: team1,
        team2: team2,
        date: isoDate
      },
    });
    console.log('Match added successfully');
  } catch (error) {
    console.error('Error adding match:', error);
  }
};

import { Query } from 'appwrite';
import { tablesDB, teams } from './appwrite';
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

export const getMemberInSportBySport = async (colorName: string, sportName: string) => {
	const { rows } = await tablesDB.listRows({
		databaseId: colorName,
		tableId: 'member',
		queries: [Query.equal("sport_name", sportName)]
	});

	return rows;
};

export const getRequirementBySport = async (sportName: string) => {
	const { rows } = await tablesDB.listRows({
		databaseId: '68b6fcb40000866ffee7',
		tableId: 'member_requirement',
		queries: [
			Query.equal('sport_name', sportName) // filter by sport name
		]
	});

	return rows;
};

export const searchForMemberData = async (
  team: string,
  classStr: string,
  student_id: string,
  name: string
) => {

  const queries: string[] = [];
  const databaseId = team;
  const tableId = "member_list";

  if (classStr != '') {
    queries.push(Query.equal("class", classStr));
  }

  if (student_id != '') {
    queries.push(Query.equal("id", student_id));
  }

  if (name != '') {
    queries.push(Query.startsWith("name", name));
  }
  if (queries.length == 0) return {};

  const { rows } = await tablesDB.listRows({
    databaseId,
    tableId,
    queries
  });
  console.log(rows)
  return rows;
};

export const insertMemberData = async (
	row_id: string,
	team: string,
	name: string,
	sport_name: string,
	sport_type: string,
	role: string,
	number: string,
	id: string,
	classStr: string
) => {
	console.log(row_id, team);

	try {
		const newRow = await tablesDB.createRow({
			databaseId: team,
			tableId: 'member',
			rowId: row_id,
			data: {
				name,
				sport_type,
				sport_name,
				role,
				number,
				id,
				class: classStr
			}
		});
		return newRow; // ✅ success
	} catch (err) {
		console.error("Insert failed:", err);
		alert("Error.");
		return null; // ✅ failure still returns something
	}
};

export const removeMemberData = async (
  team: string,
  row_id: string
) => {


	try {
		await tablesDB.deleteRow({
			databaseId: team,
			tableId: 'member', // replace with your actual table ID
			rowId: row_id // generates a unique row ID
		});
		console.log('Match delete successfully');
	} catch (error) {
		console.error('Error deleting match:', error);
	}

};

export const getAllMatches = async (nextDays: number) => {
	const today = new Date();
	today.setHours(0, 0, 0, 0); // midnight today

	const tomorrow = new Date(today);
	tomorrow.setDate(today.getDate() + 1);

	const fiveDaysLater = new Date(today);
	fiveDaysLater.setDate(today.getDate() + nextDays);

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

export const updateScore = async (color: string, category: string, score: number) => {
	try {
		await tablesDB.updateRow({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'scoreboard',
			rowId: color.toLowerCase(),
			data: {
				[category.toLowerCase()]: score
			}
		});

		alert(`Updated ${color} on ${category} to be ${score} points.`);
	} catch {
		alert(`!! Failed to UPDATE score for ${color}.`);
	}
};

export const addScore = async (color: string, category: string, score: number) => {
	try {
		await tablesDB.incrementRowColumn({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'scoreboard',
			rowId: color.toLowerCase(),
			column: category.toLowerCase(),
			value: score
		});

		alert(`Added ${score} points to ${color} on ${category}.`);
	} catch {
		alert(`!! Failed to ADD score for ${color}.`);
	}
};

export const removeScore = async (color: string, category: string, score: number) => {
	try {
		await tablesDB.decrementRowColumn({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'scoreboard',
			rowId: color.toLowerCase(),
			column: category.toLowerCase(),
			value: score
		});

		alert(`Removed ${score} points from ${color} on ${category}.`);
	} catch {
		alert(`!! Failed to REMOVE score for ${color}.`);
	}
};

export const dateTimeToISOString = (date: string, time: string): string => {
	const isoDate = new Date(`${date}T${time}`).toISOString();
	return isoDate;
};

export const randomId = (): string => {
	return ID.unique();
};

export const insertSportSchedule = async (
	id: string,
	name: string,
	team1: string,
	team2: string,
	sport_type: string,
	date: string,
	location: string
) => {
	try {
		await tablesDB.upsertRow({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'upcoming_match', // replace with your actual table ID
			rowId: id ? id : ID.unique(), // generates a unique row ID
			data: {
				name: name,
				sport_type: sport_type,
				team1: team1,
				team2: team2,
				location: location,
				date: date
			}
		});
		console.log('Match added successfully');
	} catch (error) {
		console.error('Error adding match:', error);
	}
};

export const deleteSportSchedule = async (id: string) => {
	try {
		await tablesDB.deleteRow({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'upcoming_match', // replace with your actual table ID
			rowId: id // generates a unique row ID
		});
		console.log('Match delete successfully');
	} catch (error) {
		console.error('Error deleting match:', error);
	}
};

export const updateSportSchedule = async (id: string, data: any) => {
	if (data) {
		try {
			await tablesDB.updateRow({
				databaseId: '68b6fcb40000866ffee7',
				tableId: 'upcoming_match', // replace with your actual table ID
				rowId: id, // generates a unique row ID
				data: data
			});
			console.log('Match Update successfully');
		} catch (error) {
			console.error('Error Updating match:', error);
		}
	}
};

export const getMemberCount = async (team: string) => {
	const query = await teams.listMemberships({ teamId: team });
	return query.total;
};

export const Capitalize = (s: string) => {
	return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
};

export const startMatch = async (id: string) => {
	try {
		await tablesDB.updateRow({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'upcoming_match',
			rowId: id,
			data: {
				is_started: true,
				start_time: new Date().toISOString()
			}
		});
	} catch {
		alert('!! Failed to start the match.');
	}
};

export const endMatch = async (id: string) => {
	try {
		await tablesDB.updateRow({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'upcoming_match',
			rowId: id,
			data: {
				is_ended: true,
				end_time: new Date().toISOString()
			}
		});
	} catch {
		alert('!! Failed to end the match.');
	}
};

export const resetMatch = async (id: string) => {
	try {
		await tablesDB.updateRow({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'upcoming_match',
			rowId: id,
			data: {
				is_ended: false,
				is_started: false,
				start_time: null,
				end_time: null
			}
		});
	} catch {
		alert('!! Failed to reset the match.');
	}
};

export const deleteMatch = async (id: string) => {
	try {
		await tablesDB.deleteRow({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'upcoming_match',
			rowId: id
		});
	} catch {
		alert('!! Failed to delete the match.');
	}
};

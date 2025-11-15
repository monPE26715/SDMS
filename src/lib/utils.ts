import { Query } from 'appwrite';
import { storage, tablesDB, teams } from './appwrite';
import { ID } from 'appwrite';
import { query } from '$app/server';
import { SPORTS_WITH_SHIRT_NUMBERS } from './utils_sportextra';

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

export const random = async () => {
	const { rows } = await tablesDB.listRows({
		databaseId: 'random',
		tableId: 'randominfo'
	});

	return rows;
};

export const updateRandomCategory = async (category: string, updateData: any) => {
	try {
		// First, find the row with matching category
		const { rows } = await tablesDB.listRows({
			databaseId: 'random',
			tableId: 'randominfo'
		});
		
		const targetRow = rows.find((row: any) => row.category === category);
		
		if (!targetRow) {
			throw new Error(`Category ${category} not found`);
		}
		
		// Update the row with new data
		await tablesDB.updateRow({
			databaseId: 'random',
			tableId: 'randominfo',
			rowId: targetRow.$id,
			data: updateData
		});
		
		console.log(`Successfully updated category: ${category}`, updateData);
		return true;
	} catch (error) {
		console.error('Error updating random category:', error);
		throw error;
	}
};

export const resetRandomCategory = async (category: string) => {
	try {
		// First, find the row with matching category
		const { rows } = await tablesDB.listRows({
			databaseId: 'random',
			tableId: 'randominfo'
		});
		
		const targetRow = rows.find((row: any) => row.category === category);
		
		if (!targetRow) {
			throw new Error(`Category ${category} not found`);
		}
		
		// Reset all team positions to null and status to false
		const resetData = {
			A1: null,
			A2: null,
			A3: null,
			B1: null,
			B2: null,
			B3: null,
			status: false
		};
		
		// Update the row with reset data
		await tablesDB.updateRow({
			databaseId: 'random',
			tableId: 'randominfo',
			rowId: targetRow.$id,
			data: resetData
		});
		
		console.log(`Successfully reset category: ${category}`);
		return true;
	} catch (error) {
		console.error('Error resetting random category:', error);
		throw error;
	}
};

export const randomextra = async () => {
	const { rows } = await tablesDB.listRows({
		databaseId: 'random',
		tableId: 'extra'
	});

	return rows;
};

export const updateRandomExtraCategory = async (category: string, updateData: any) => {
	try {
		// First, find the row with matching category
		const { rows } = await tablesDB.listRows({
			databaseId: 'random',
			tableId: 'extra'
		});
		
		const targetRow = rows.find((row: any) => row.category === category);
		
		if (!targetRow) {
			throw new Error(`Category ${category} not found`);
		}
		
		// Update the row with new data
		await tablesDB.updateRow({
			databaseId: 'random',
			tableId: 'extra',
			rowId: targetRow.$id,
			data: updateData
		});
		
		console.log(`Successfully updated randomextra category: ${category}`, updateData);
		return true;
	} catch (error) {
		console.error('Error updating randomextra category:', error);
		throw error;
	}
};

export const resetRandomExtraCategory = async (category: string) => {
	try {
		// First, find the row with matching category
		const { rows } = await tablesDB.listRows({
			databaseId: 'random',
			tableId: 'extra'
		});
		
		const targetRow = rows.find((row: any) => row.category === category);
		
		if (!targetRow) {
			throw new Error(`Category ${category} not found`);
		}
		
		// Reset all positions to null (no status field for extra table)
		const resetData = {
			N1: null,
			N2: null,
			N3: null,
			N4: null,
			N5: null,
			N6: null
		};
		
		// Update the row with reset data
		await tablesDB.updateRow({
			databaseId: 'random',
			tableId: 'extra',
			rowId: targetRow.$id,
			data: resetData
		});
		
		console.log(`Successfully reset randomextra category: ${category}`);
		return true;
	} catch (error) {
		console.error('Error resetting randomextra category:', error);
		throw error;
	}
};

export const getAllSports = async () => {
	const { rows } = await tablesDB.listRows({
		databaseId: '68b6fcb40000866ffee7',
		tableId: 'sport'
	});

	return rows;
};

export const eachsportheads = async () => {
	const { rows } = await tablesDB.listRows({
		databaseId: '68b6fcb40000866ffee7',
		tableId: 'eachsportheads'
	});

	return rows;
};

export const matchmaking = async () => {
	const { rows } = await tablesDB.listRows({
		databaseId: '68b6fcb40000866ffee7',
		tableId: 'matchmaking'
	});

	return rows;
};

export const createMatchmakingSchedule = async (
	sport: string,
	date: string,
	number: number,
	time: string,
	type: string,
	round: string,
	group: string,
	team1: string,
	team2: string,
	score1: number | null = null,
	score2: number | null = null
) => {
	try {
		const row = await tablesDB.createRow({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'matchmaking',
			rowId: ID.unique(),
			data: {
				sport: sport,
				date: date,
				number: parseInt(number.toString()) || 0,
				time: time,
				type: type,
				round: round,
				group: group,
				team1: team1,
				team2: team2,
				score1: score1,
				score2: score2
			}
		});
		console.log('Matchmaking schedule created successfully:', row);
		return row;
	} catch (error) {
		console.error('Error creating matchmaking schedule:', error);
		throw error;
	}
};

export const deleteMatchmakingSchedule = async (rowId: string) => {
	try {
		console.log('deleteMatchmakingSchedule called with rowId:', rowId);
		console.log('Calling tablesDB.deleteRow with:', {
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'matchmaking',
			rowId: rowId
		});
		await tablesDB.deleteRow({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'matchmaking',
			rowId: rowId
		});
		console.log('Matchmaking schedule deleted successfully from database');
	} catch (error) {
		console.error('Error deleting matchmaking schedule:', error);
		console.error('Error details:', JSON.stringify(error, null, 2));
		throw error;
	}
};

export const updateMatchmakingSchedule = async (
	rowId: string,
	sport: string,
	date: string,
	number: number,
	time: string,
	type: string,
	round: string,
	group: string,
	team1: string,
	team2: string,
	score1: number | null,
	score2: number | null
) => {
	try {
		const result = await tablesDB.updateRow({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'matchmaking',
			rowId: rowId,
			data: {
				sport: sport,
				date: date,
				number: number,
				time: time,
				type: type,
				round: round,
				group: group,
				team1: team1,
				team2: team2,
				score1: score1,
				score2: score2
			}
		});
		console.log('Matchmaking schedule updated successfully');
		return result;
	} catch (error) {
		console.error('Error updating matchmaking schedule:', error);
		throw error;
	}
};

export const updateMatchmakingScore = async (
	rowId: string,
	score1: number | null,
	score2: number | null
) => {
	try {
		await tablesDB.updateRow({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'matchmaking',
			rowId: rowId,
			data: {
				score1: score1,
				score2: score2
			}
		});
		console.log('Matchmaking score updated successfully');
	} catch (error) {
		console.error('Error updating matchmaking score:', error);
		throw error;
	}
};

export const updateMatchmakingOnline = async (
	rowId: string,
	online: boolean
) => {
	try {
		console.log('Updating matchmaking online status:', { rowId, online });
		const result = await tablesDB.updateRow({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'matchmaking',
			rowId: rowId,
			data: {
				online: online
			}
		});
		console.log('Matchmaking online status updated successfully:', result);
		return result;
	} catch (error) {
		console.error('Error updating matchmaking online status:', error);
		console.error('Error details:', { rowId, online, error });
		throw error;
	}
};

export const getMatchmakingBySport = async (sport: string) => {
	try {
		const { rows } = await tablesDB.listRows({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'matchmaking',
			queries: [Query.equal('sport', sport), Query.limit(1000)]
		});
		return rows;
	} catch (error) {
		console.error('Error getting matchmaking schedules by sport:', error);
		throw error;
	}
};

export const sportMemberRequirement = async () => {
	const { rows } = await tablesDB.listRows({
		databaseId: '68b6fcb40000866ffee7',
		tableId: 'member_requirement'
	});

	return rows;
};

export const getMatchesBySportAndSportType = async (sport_id: string, sport_type: string) => {
	const { rows } = await tablesDB.listRows({
		databaseId: '68b6fcb40000866ffee7',
		tableId: 'sport',
		queries: [Query.equal('sport_id', sport_id), Query.equal('type_id', sport_type)]
	});

	return rows;
};

export const sportTypes = async () => {
	const { rows } = await tablesDB.listRows({
		databaseId: '68b6fcb40000866ffee7',
		tableId: 'sport_type'
	});

	return rows;
};

export function formatThaiDate(dateStr: string): string {
	const date = new Date(dateStr);

	const thaiDays = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
	const thaiMonths = [
		'ม.ค.',
		'ก.พ.',
		'มี.ค.',
		'เม.ย.',
		'พ.ค.',
		'มิ.ย.',
		'ก.ค.',
		'ส.ค.',
		'ก.ย.',
		'ต.ค.',
		'พ.ย.',
		'ธ.ค.'
	];

	const dayOfWeek = thaiDays[date.getDay()];
	const day = date.getDate();
	const month = thaiMonths[date.getMonth()];
	const yearBE = date.getFullYear() + 543; // Convert to Buddhist Era

	return `วัน${dayOfWeek}ที่ ${day} ${month} ${yearBE}`;
}

export function toIdFormat(name: string): string {
	return name
		.trim() // Remove leading/trailing spaces
		.toLowerCase() // Make all lowercase
		.replace(/\s+/g, '_') // Replace spaces with underscores
		.replace(/[^\w_]/g, ''); // Remove any non-word characters (like punctuation)
}

export const insertSport = async (
	id: string,
	sport_id: string,
	name: string,
	thai_name: string,
	sport_format: string
) => {
	try {
		let row = await tablesDB.upsertRow({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'sport', // replace with your actual table ID
			rowId: id ? id : ID.unique(), // generates a unique row ID
			data: {
				sport_id: sport_id,
				name: name,
				thai_name: thai_name,
				format: sport_format
			}
		});
		console.log('Sport added successfully');
		return row;
	} catch (error) {
		console.error('Error adding Sport:', error);
	}
};

export const insertMatchSchedule = async (
	schedule_id: string,
	match_id: string,
	sport_id: string,
	type_id: string,
	date: string,
	time: string,
	isParallel: boolean,
	team1: string,
	team2: string,
	team1_score: number,
	team2_score: number,
	isEnded: boolean
) => {
	try {
		console.log(schedule_id);
		if (match_id) {
			let row = await tablesDB.createRow({
				databaseId: 'competition',
				tableId: 'schedules', // replace with your actual table ID
				rowId: schedule_id ? schedule_id : ID.unique(), // generates a unique row ID
				data: {
					sport_id: sport_id,
					type_id: type_id,
					datetime: dateTimeToISOString(date, time),
					isParallel: isParallel,
					team1: team1,
					team2: team2,
					team1_score: team1_score,
					team2_score: team2_score,
					isEnded: isEnded,
					matches: match_id
				}
			});
			return row;
		}
		let row = await tablesDB.createRow({
			databaseId: 'competition',
			tableId: 'schedules', // replace with your actual table ID
			rowId: schedule_id ? schedule_id : ID.unique(), // generates a unique row ID
			data: {
				sport_id: sport_id,
				type_id: type_id,
				datetime: dateTimeToISOString(date, time),
				isParallel: isParallel,
				team1: team1,
				team2: team2,
				team1_score: team1_score,
				team2_score: team2_score,
				isEnded: isEnded,
			}
		});
		return row;
		console.log('Sport added successfully');
	} catch (error) {
		console.error('Error adding Sport:', error);
	}
};

export const getAllMatchSchedule = async (startDate: string, endDate: string) => {
	try {
		const { rows } = await tablesDB.listRows({
			databaseId: 'competition',
			tableId: 'schedules',
			queries: [
				Query.greaterThanEqual('datetime', dateTimeToISOString(startDate, '00:00')),
				Query.lessThanEqual('datetime', dateTimeToISOString(endDate, '23:59')),
				Query.select([
					'*',
					'matches.team1',
					'matches.team2',
					'matches.team1_score',
					'matches.team2_score',
					'matches.match_type'
				])
			]
		});

		return rows;
	} catch (error) {
		console.error('Error fetching match schedules:', error);
		return [];
	}
};

export const updateSport = async (
	row_id: string | null,
	name: string,
	thai_name: string,
	sport_format: string
) => {
	if (!row_id) {
		console.error('row_id is null, cannot update sport');
		return;
	}

	try {
		await tablesDB.updateRow({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'sport',
			rowId: row_id, // guaranteed to be string now
			data: {
				name,
				thai_name,
				format: sport_format
			}
		});
	} catch (err) {
		console.error('Failed to update sport:', err);
	}
};

export const connectSportScheduleAndSportMatch = async (
	schedule_id: string,
	match_id: string,
	team1: string,
	team2: string
) => {
	console.log(schedule_id);
	console.log(match_id);
	const { rows } = await tablesDB.updateRow({
		databaseId: 'competition',
		tableId: 'schedules',
		rowId: schedule_id,
		data: { matches: match_id, team1: team1, team2: team2 }
	});

	const match = await tablesDB.getRow({
		databaseId: 'competition',
		tableId: 'matches',
		rowId: match_id
	});

	return { match };
};

export const disconnectSportScheduleAndSportMatch = async (
	schedule_id: string,
	match_id: string
) => {
	console.log(schedule_id);
	console.log(match_id);
	const { rows } = await tablesDB.updateRow({
		databaseId: 'competition',
		tableId: 'schedules',
		rowId: schedule_id,
		data: { matches: null }
	});
};

export const insertSportType = async (
	id: string,
	sport_id: string,
	name: string,
	thai_name: string
) => {
	try {
		let row = await tablesDB.upsertRow({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'sport_type', // replace with your actual table ID
			rowId: id ? id : ID.unique(), // generates a unique row ID
			data: {
				type_id: sport_id,
				name: name,
				thai_name: thai_name
			}
		});
		console.log('Sport added successfully');
		return row;
	} catch (error) {
		console.error('Error adding Sport:', error);
	}
};

export const insertSportRequirement = async (
	rowId: string,
	sport_id: string,
	sport_type: string,
	playerCount: number
) => {
	try {
		let row = await tablesDB.upsertRow({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'member_requirement', // replace with your actual table ID
			rowId: rowId ? rowId : ID.unique(), // generates a unique row ID
			data: {
				sport_name: sport_id,
				type: sport_type,
				player: playerCount
			}
		});
		console.log('Sport added successfully');
		return row;
	} catch (error) {
		console.error('Error adding Sport:', error);
	}
};

export const removeSportType = async (row_id: string) => {
	try {
		await tablesDB.deleteRow({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'sport_type', // replace with your actual table ID
			rowId: row_id // generates a unique row ID
		});
		console.log('Sport_Type delete successfully');
	} catch (error) {
		console.error('Error deleting Sport_type:', error);
	}
};

export const removeSportRequirement = async (row_id: string) => {
	try {
		await tablesDB.deleteRow({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'member_requirement', // replace with your actual table ID
			rowId: row_id // generates a unique row ID
		});
		console.log('Sport_Requirement delete successfully');
	} catch (error) {
		console.error('Error deleting Sport_Requirement:', error);
	}
};

export const removeSport = async (row_id: string) => {
	try {
		await tablesDB.deleteRow({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'sport', // replace with your actual table ID
			rowId: row_id // generates a unique row ID
		});
		console.log('Sport delete successfully');
	} catch (error) {
		console.error('Error deleting Sport', error);
	}
};

export const getMemberInSportBySport = async (colorName: string, sportName: string) => {
	const { rows } = await tablesDB.listRows({
		databaseId: colorName,
		tableId: 'member',
		queries: [Query.equal('sport_name', sportName)]
	});

	return rows;
};

export const getMatchById = async (match_id: string) => {
	const rows = await tablesDB.getRow({
		databaseId: 'competition',
		tableId: 'matches',
		rowId: match_id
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

export const getAllSportRequirements = async () => {
	const { rows } = await tablesDB.listRows({
		databaseId: '68b6fcb40000866ffee7',
		tableId: 'member_requirement',
		queries: [Query.limit(1000)]
	});
	console.log(rows);
	return rows;
};

export const getAllSportRequirementOnlyType = async () => {
	const { rows } = await tablesDB.listRows({
		databaseId: '68b6fcb40000866ffee7',
		tableId: 'member_requirement',
		queries: [Query.limit(1000), Query.select(['sport_name', 'type'])]
	});
	console.log(rows);
	return rows;
};

export const getAllMatchesFromSportAndType = async (sport_id: string, type_id: string) => {
	const { rows } = await tablesDB.listRows({
		databaseId: 'competition',
		tableId: 'matches',
		queries: [Query.equal('sport_id', sport_id), Query.equal('type_id', type_id)]
	});
	console.log(rows);
	return rows;
};

export const getAllMatchesFromSportAndMatchType = async (sport_id: string, match_type: string) => {
	const { rows } = await tablesDB.listRows({
		databaseId: 'competition',
		tableId: 'matches',
		queries: [Query.equal('sport_id', sport_id), Query.equal('match_type', match_type), Query.select(['*', 'schedules.*'])]
	});
	console.log(rows);
	return rows;
};

export const getAllMatchesFromSport = async (sport_id: string) => {
	const { rows } = await tablesDB.listRows({
		databaseId: 'competition',
		tableId: 'matches',
		queries: [Query.equal('sport_id', sport_id)]
	});
	console.log(rows);
	return rows;
};

export const getAllSportType = async () => {
	const { rows } = await tablesDB.listRows({
		databaseId: '68b6fcb40000866ffee7',
		tableId: 'sport_type'
	});

	return rows;
};

export const getAllGroupStageTeamFromSport = async (sport_id: string) => {
	const { rows } = await tablesDB.listRows({
		databaseId: 'competition',
		tableId: 'group_stage',
		queries: [Query.equal('sport_id', sport_id)]
	});

	return rows;
};

export const updateSportRequirements = async (sport_type_id: string, data: any[]) => {
	for (const dt of data) {
		const { rows } = await tablesDB.updateRow({
			databaseId: '68b6fcb40000866ffee7',
			tableId: 'member_requirement',
			rowId: dt.$id,
			data: {
				player: dt.player
			}
		});
	}
};

export const searchForMemberData = async (
	team: string,
	classStr: string,
	student_id: string,
	name: string
) => {

	const queries: string[] = [];
	const databaseId = team;
	const tableId = 'member_list';

	if (classStr != '') {
		queries.push(Query.equal('class', classStr));
	}

	if (student_id != '') {
		queries.push(Query.equal('id', student_id));
	}
	
	if (name != '') {
		queries.push(Query.startsWith('name', name));
	}
	if (queries.length == 0) return {};
	console.log(databaseId, tableId, queries)
	const { rows } = await tablesDB.listRows({
		databaseId,
		tableId,
		queries
	});
	console.log(rows);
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
		console.error('Insert failed:', err);
		alert('Error.');
		return null; // ✅ failure still returns something
	}
};

export const insertNewMatch = async (
	match_id: string,
	sport_id: string,
	type_id: string,
	match_type: string,
	team1: string,
	team2: string,
	team1_score: number,
	team2_score: number,
	team_win: string,
	team_lose: string,
	isSchedule: boolean,
	isEnded: boolean,
	state: string
) => {
	try {
		const newRow = await tablesDB.createRow({
			databaseId: 'competition',
			tableId: 'matches',
			rowId: match_id,
			data: {
				sport_id: sport_id,
				type_id: type_id,
				match_type: match_type,
				team1: team1,
				team2: team2,
				team1_score: team1_score,
				team2_score: team2_score,
				team_win: team_win,
				team_lose: team_lose,
				is_schedule: isSchedule,
				is_ended: isEnded,
				state: state
			}
		});
		return newRow; // ✅ success
	} catch (err) {
		console.error('Insert failed:', err);
		alert('Error.');
		return null; // ✅ failure still returns something
	}
};

export const insertGroupStageTeam = async (
	id: string,
	sport_id: string,
	sport_type: string,
	team: string,
	group: string,
	point: number,
	played: number,
	win: number,
	lose: number,
	draw: number
) => {
	try {
		const newRow = await tablesDB.createRow({
			databaseId: 'competition',
			tableId: 'group_stage',
			rowId: id ? id : ID.unique(),
			data: {
				sport_id: sport_id,
				type_id: sport_type,
				team: team,
				point: point,
				group: group,
				played: played,
				win: win,
				lose: lose,
				draw: draw
			}
		});
		return newRow; // ✅ success
	} catch (err) {
		console.error('Insert failed:', err);
		alert('Error.');
		return null; // ✅ failure still returns something
	}
};

export const removeMemberData = async (team: string, row_id: string) => {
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

export const updateScoreKnockoutScoreWithMatchIdAndScheduleId = async (
	match_id: string,
	schedule_id: string,
	team1_score: string,
	team2_score: string
) => {
	console.log({ match_id, team1_score, team2_score });
	console.log(parseInt(team1_score));
	console.log(match_id);
	let team1_score_new = parseInt(team1_score);
	let team2_score_new = parseInt(team2_score);
	try {
		if (match_id != '') {
			await tablesDB.updateRow({
				databaseId: 'competition',
				tableId: 'matches',
				rowId: match_id,
				data: {
					team1_score: team1_score_new,
					team2_score: team2_score_new,
					is_ended: true
				}
			});
		}
		await tablesDB.updateRow({
			databaseId: 'competition',
			tableId: 'schedules',
			rowId: schedule_id,
			data: {
				team1_score: team1_score_new,
				team2_score: team2_score_new,
				isEnded: true
			}
		});
	} catch {
		alert(`!! Failed to UPDATE score.`);
	}
};

export const updateScoreGroupStageScore = async (
	sport_id: string,
	type_id: string,
	team: string,
	updateType: string,
	updateColumn: string,
	point: number
) => {
	console.log({ sport_id, type_id, team, updateType, updateColumn, point });
	try {
		let newRow = await tablesDB.listRows({
			databaseId: 'competition',
			tableId: 'group_stage',
			queries: [
				Query.equal('sport_id', sport_id),
				Query.equal('type_id', type_id),
				Query.equal('team', team)
			]
		});
		if (updateType == 'set') {
			await tablesDB.updateRow({
				databaseId: 'competition',
				tableId: 'group_stage',
				rowId: newRow.rows[0].$id,
				data: {
					point: point
				}
			});
		} else if (updateType == 'increment') {
			await tablesDB.incrementRowColumn({
				databaseId: 'competition',
				tableId: 'group_stage',
				rowId: newRow.rows[0].$id,
				column: updateColumn,
				value: point
			});
			await tablesDB.incrementRowColumn({
				databaseId: 'competition',
				tableId: 'group_stage',
				rowId: newRow.rows[0].$id,
				column: 'played',
				value: 1
			});
		}
	} catch {
		alert(`!! Failed to UPDATE score.`);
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

export function isoStringToDateTime(isoString: string): { date: string; time: string } {
	const dateObj = new Date(isoString);
	const options: Intl.DateTimeFormatOptions = {
		weekday: 'long',
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		timeZone: 'Asia/Bangkok'
	};
	const newFormat = dateObj.toLocaleTimeString('th-TH', options);
	console.log(newFormat);
	const date = dateObj.toISOString().split('T')[0]; // "2025-10-25"
	const time = dateObj.toISOString().split('T')[1].slice(0, 5); // "18:17"
	return { date, time };
}

export function isoStringToThaiDateAndTime(isoString: string): { date: string; time: string } {
	const dateObj = new Date(isoString);
	const options: Intl.DateTimeFormatOptions = {
		weekday: 'long',
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		timeZone: 'Asia/Bangkok'
	};
	const options_time: Intl.DateTimeFormatOptions = {
		hour: '2-digit',
		minute: '2-digit',
		hour12: false, // use 24-hour format
		timeZone: 'Asia/Bangkok' // convert to Thai local time
	};
	const date = dateObj.toLocaleDateString('th-TH', options); // "2025-10-25"
	const time = dateObj.toLocaleTimeString('th-TH', options_time); // "18:17"
	return { date, time };
}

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

export const updateMatchSportSchedule = async (schedule_id: string, sport_id : string, type_id : string, datetime : string, team1 : string, team2 : string) => {
		try {
			let updatedRow = await tablesDB.updateRow({
				databaseId: 'competition',
				tableId: 'schedules', // replace with your actual table ID
				rowId: schedule_id, // generates a unique row ID
				data: {
					sport_id: sport_id,
					type_id: type_id,
					datetime: datetime,
					team1: team1,
					team2: team2
				}
			});
			return updatedRow
			console.log('Match Update successfully');
		} catch (error) {
			console.error('Error Updating match:', error);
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

export const deleteScheduleMatch = async (schedule_id: string) => {
	console.log(schedule_id)
	try {
		await tablesDB.deleteRow({
			databaseId: 'competition',
			tableId: 'schedules',
			rowId: schedule_id
		});
	} catch {
		alert('!! Failed to delete the match.');
	}
};

// Member storage functions
export const addMemberToSportStorage = async (
	colorName: string,
	sportId: string,
	typeId: string,
	name: string,
	studentId: string,
	className: string,
	classNumber: string,
) => {
	try {
		/* console.log('addMemberToSportStorage called with:', {
			databaseId: colorName,
			tableId: 'member_sportstorage',
			data: {
				sport_id: sportId,
				type_id: typeId,
				name: name,
				student_id: studentId,
				class: className
			}
		}); */

		const row = await tablesDB.createRow({
			databaseId: colorName,
			tableId: 'member_sportstorage',
			rowId: ID.unique(),
			data: {
				sport_id: sportId,
				type_id: typeId,
				name: name,
				student_id: studentId,
				class: className,
				number: classNumber
			}
		});
		console.log('Member added successfully:', row);
		return row;
	} catch (error) {
		console.error('Error adding member to sport storage:', error);
		throw error;
	}
};

export const getAllMemberSportFromAllTeamAndSportId = async (sport_id: string
	
) => {
	let allTeam : Record<string, any> = {}
	let storage_type = "member_sportstorage"
	if (SPORTS_WITH_SHIRT_NUMBERS.includes(sport_id)) {
		storage_type = "member_sportextra"
	}
	try {
		/* console.log('addMemberToSportStorage called with:', {
			databaseId: colorName,
			tableId: 'member_sportstorage',
			data: {
				sport_id: sportId,
				type_id: typeId,
				name: name,
				student_id: studentId,
				class: className
			}
		}); */

		allTeam["Red"] = await tablesDB.listRows({
			databaseId: "red",
			tableId: storage_type,
			queries: [
				Query.equal('sport_id', sport_id),
				Query.limit(9999)
			]
		});
		allTeam["Purple"] = await tablesDB.listRows({
			databaseId: "purple",
			tableId: storage_type,
			queries: [
				Query.equal('sport_id', sport_id),
				Query.limit(9999)
			]
		});
		allTeam["Yellow"] = await tablesDB.listRows({
			databaseId: "yellow",
			tableId: storage_type,
			queries: [
				Query.equal('sport_id', sport_id),
				Query.limit(9999)
			]
		});
		allTeam["Pink"] = await tablesDB.listRows({
			databaseId: "pink",
			tableId: storage_type,
			queries: [
				Query.equal('sport_id', sport_id),
				Query.limit(9999)
			]
		});
		allTeam["Green"] = await tablesDB.listRows({
			databaseId: "green",
			tableId: storage_type,
			queries: [
				Query.equal('sport_id', sport_id),
				Query.limit(9999)
			]
		});
		allTeam["Blue"] = await tablesDB.listRows({
			databaseId: "blue",
			tableId: storage_type,
			queries: [
				Query.equal('sport_id', sport_id),
				Query.limit(9999)
			]
		});
		console.log(allTeam)
		return allTeam;
	} catch (error) {
		console.error('Error adding member to sport storage:', error);
		throw error;
	}
};

export const removeMemberFromSportStorage = async (colorName: string, rowId: string) => {
	try {
		await tablesDB.deleteRow({
			databaseId: colorName,
			tableId: 'member_sportstorage',
			rowId: rowId
		});
		console.log('Member removed successfully');
	} catch (error) {
		console.error('Error removing member from sport storage:', error);
		throw error;
	}
};

export const getMembersFromSportStorage = async (
	colorName: string,
	sportId: string,
	typeId?: string
) => {
	try {
		const queries = [Query.equal('sport_id', sportId), Query.limit(1000)];
		
		if (typeId && typeId !== 'all') {
			queries.push(Query.equal('type_id', typeId));
		}

		const { rows } = await tablesDB.listRows({
			databaseId: colorName,
			tableId: 'member_sportstorage',
			queries: queries
		});
		
		return rows;
	} catch (error) {
		console.error('Error getting members from sport storage:', error);
		throw error;
	}
};

export const getAllMembersFromSportStorage = async (colorName: string) => {
	try {
		const { rows } = await tablesDB.listRows({
			databaseId: colorName,
			tableId: 'member_sportstorage',
			queries: [Query.limit(1000)]
		});
		
		return rows;
	} catch (error) {
		console.error('Error getting all members from sport storage:', error);
		throw error;
	}
};

// Sport Heads functions
export const addSportHeadToStorage = async (
	colorName: string,
	sport: string,
	name: string,
	studentId: string,
	className: string,
	classNumber: string,
) => {
	try {
		const row = await tablesDB.createRow({
			databaseId: colorName,
			tableId: 'sport_heads',
			rowId: ID.unique(),
			data: {
				sport: sport,
				name: name,
				student_id: studentId,
				class: className,
				number: classNumber
			}
		});
		console.log('Sport head added successfully:', row);
		return row;
	} catch (error) {
		console.error('Error adding sport head to storage:', error);
		throw error;
	}
};

export const removeSportHeadFromStorage = async (colorName: string, rowId: string) => {
	try {
		await tablesDB.deleteRow({
			databaseId: colorName,
			tableId: 'sport_heads',
			rowId: rowId
		});
		console.log('Sport head removed successfully');
	} catch (error) {
		console.error('Error removing sport head from storage:', error);
		throw error;
	}
};

export const getAllSportHeadsFromStorage = async (colorName: string) => {
	try {
		const { rows } = await tablesDB.listRows({
			databaseId: colorName,
			tableId: 'sport_heads',
			queries: [Query.limit(1000)]
		});
		
		return rows;
	} catch (error) {
		console.error('Error getting sport heads from storage:', error);
		throw error;
	}
};

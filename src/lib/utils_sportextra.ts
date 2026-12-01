import { tablesDB, DATABASE_ID } from './appwrite';
import { Query, ID } from 'appwrite';

/**
 * Add a member to the sport extra storage (for sports requiring shirt numbers)
 * Sports: football, volleyball, basketball, femalebasketball, basketball3x3, frisbee
 */
export const addMemberToSportExtra = async (
	colorName: string,
	sportId: string,
	typeId: string,
	name: string,
	studentId: string,
	studentClass: string,
	classNumber: string,
	shirtNumber: string
) => {
	try {
		const row = await tablesDB.createRow({
			databaseId: DATABASE_ID,
			tableId: 'member_sportextra',
			rowId: ID.unique(),
			data: {
				color: colorName.toLowerCase(),
				sport_id: sportId,
				type_id: typeId,
				name: name,
				student_id: studentId,
				class: studentClass,
				number: classNumber,
				shirtnumber: shirtNumber
			}
		});

		return row;
	} catch (error) {
		console.error('Error adding member to sport extra:', error);
		throw error;
	}
};

/**
 * Remove a member from the sport extra storage
 */
export const removeMemberFromSportExtra = async (colorName: string, rowId: string) => {
	try {
		await tablesDB.deleteRow({
			databaseId: DATABASE_ID,
			tableId: 'member_sportextra',
			rowId: rowId
		});

		return { success: true };
	} catch (error) {
		console.error('Error removing member from sport extra:', error);
		throw error;
	}
};

/**
 * Update a member's shirt number in the sport extra storage
 */
export const updateMemberShirtNumber = async (
	colorName: string,
	rowId: string,
	shirtNumber: string
) => {
	try {
		console.log('updateMemberShirtNumber called with:', {
			databaseId: DATABASE_ID,
			tableId: 'member_sportextra',
			rowId: rowId,
			shirtNumber: shirtNumber
		});

		const row = await tablesDB.updateRow({
			databaseId: DATABASE_ID,
			tableId: 'member_sportextra',
			rowId: rowId,
			data: {
				shirtnumber: shirtNumber
			}
		});

		console.log('Shirt number updated successfully:', row);
		return row;
	} catch (error) {
		console.error('Error updating shirt number:', error);
		throw error;
	}
};

/**
 * Check if a shirt number is already taken in the sport/type
 */
export const isShirtNumberTaken = async (
	colorName: string,
	sportId: string,
	typeId: string,
	shirtNumber: string,
	excludeDocumentId?: string
): Promise<boolean> => {
	try {
		const queries = [
			Query.equal('color', colorName.toLowerCase()),
			Query.equal('sport_id', sportId),
			Query.equal('type_id', typeId),
			Query.equal('shirtnumber', shirtNumber)
		];

		const { rows } = await tablesDB.listRows({
			databaseId: DATABASE_ID,
			tableId: 'member_sportextra',
			queries: queries
		});

		// If excluding a document (for updates), check if any OTHER document has this number
		if (excludeDocumentId) {
			return rows.some((doc) => doc.$id !== excludeDocumentId);
		}

		return rows.length > 0;
	} catch (error) {
		console.error('Error checking shirt number:', error);
		return false;
	}
};

/**
 * List of sports that require shirt numbers
 */
export const SPORTS_WITH_SHIRT_NUMBERS = [
	'football',
	'basketball',
	'female_basketball',
	'frisbee',
	'futsal'
];

/**
 * Check if a sport requires shirt numbers
 */
export const sportRequiresShirtNumber = (sportId: string): boolean => {
	return SPORTS_WITH_SHIRT_NUMBERS.includes(sportId);
};

/**
 * Get all members from sport extra storage for a specific color and sport
 */
export const getMembersFromSportExtra = async (colorName: string, sportId: string) => {
	try {
		const queries = [
			Query.equal('color', colorName.toLowerCase()),
			Query.equal('sport_id', sportId),
			Query.limit(50)
		];

		const { rows } = await tablesDB.listRows({
			databaseId: DATABASE_ID,
			tableId: 'member_sportextra',
			queries: queries
		});

		return rows.map((doc) => ({
			$id: doc.$id,
			sport_id: doc.sport_id,
			type_id: doc.type_id,
			sport_type: doc.type_id,
			name: doc.name,
			student_id: doc.student_id,
			class: doc.class,
			number: doc.number,
			shirtnumber: doc.shirtnumber
		}));
	} catch (error) {
		console.error('Error fetching members from sport extra:', error);
		return [];
	}
};

// Get all members from member_sportextra for a color (across all sports)
export const getAllMembersFromSportExtra = async (colorName: string) => {
	try {
		const { rows } = await tablesDB.listRows({
			databaseId: DATABASE_ID,
			tableId: 'member_sportextra',
			queries: [Query.equal('color', colorName.toLowerCase()), Query.limit(1000)]
		});

		return rows;
	} catch (error) {
		console.error('Error getting all members from sport extra:', error);
		throw error;
	}
};

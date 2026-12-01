import { Client, Users, Teams, Query } from 'node-appwrite';
import * as XLSX from 'xlsx';
import path from 'node:path';

// ============================================================
// CONFIG
// ============================================================

const ENDPOINT = process.env.PUBLIC_APPWRITE_ENDPOINT;
const PROJECT_ID = process.env.PUBLIC_APPWRITE_PROJECT_ID;
const API_KEY = process.env.ADMIN_KEY;

if (!ENDPOINT || !PROJECT_ID || !API_KEY) {
	throw new Error(
		'Missing Appwrite env vars. Required: PUBLIC_APPWRITE_ENDPOINT, PUBLIC_APPWRITE_PROJECT_ID, ADMIN_KEY'
	);
}

// Put this script in the same folder as these Excel files,
// or change the paths here.
const FILES = [
	{ grade: 1, file: 'student-import/รายชื่อ ม1_1_2569 (ย้ายห้อง).xlsx' },
	{ grade: 2, file: 'student-import/รายชื่อ ม2_1_2569.xlsx' },
	{ grade: 3, file: 'student-import/รายชื่อ ม3_1_2569.xlsx' },
	{ grade: 4, file: 'student-import/รายชื่อ ม4_1_2569 (ย้ายห้อง).xlsx' },
	{ grade: 5, file: 'student-import/รายชื่อ ม5_1_2569 (ย้ายห้อง).xlsx' },
	{ grade: 6, file: 'student-import/รายชื่อ ม6_1_2569 (ย้ายห้อง).xlsx' }
];

// prefs.color is lowercase.
// Appwrite Team names are capitalized.
const TEAM_NAME_BY_COLOR: Record<string, string> = {
	red: 'Red',
	blue: 'Blue',
	green: 'Green',
	pink: 'Pink',
	purple: 'Purple',
	yellow: 'Yellow'
};

// Class -> lowercase prefs.color
const COLOR_BY_CLASS: Record<string, string> = {};

function addClasses(color: string, classes: string[]) {
	for (const className of classes) {
		if (COLOR_BY_CLASS[className]) {
			throw new Error(
				`Duplicate class mapping: ${className} is in both ${COLOR_BY_CLASS[className]} and ${color}`
			);
		}
		COLOR_BY_CLASS[className] = color;
	}
}

addClasses('purple', [
	'1/7',
	'1/9',
	'2/6',
	'2/11',
	'3/1',
	'3/12',
	'4/5',
	'4/8',
	'4/12',
	'5/9',
	'5/15',
	'6/6',
	'6/12',
	'6/14'
]);

addClasses('yellow', [
	'1/1',
	'1/6',
	'2/7',
	'2/10',
	'3/4',
	'3/8',
	'4/2',
	'4/7',
	'4/14',
	'5/3',
	'5/8',
	'5/12',
	'6/3',
	'6/7',
	'6/16'
]);

addClasses('blue', [
	'1/2',
	'1/12',
	'2/1',
	'2/8',
	'2/14',
	'3/5',
	'3/13',
	'4/3',
	'4/6',
	'4/13',
	'5/5',
	'5/10',
	'5/16',
	'6/1',
	'6/8',
	'6/11'
]);

addClasses('red', [
	'1/3',
	'1/11',
	'2/2',
	'2/9',
	'2/12',
	'3/2',
	'3/3',
	'3/11',
	'4/4',
	'4/11',
	'5/6',
	'5/14',
	'6/2',
	'6/5',
	'6/9'
]);

addClasses('pink', [
	'1/5',
	'1/8',
	'1/14',
	'2/3',
	'2/4',
	'3/6',
	'3/10',
	'4/1',
	'4/9',
	'4/16',
	'5/1',
	'5/4',
	'5/7',
	'6/10',
	'6/13'
]);

addClasses('green', [
	'1/4',
	'1/10',
	'1/13',
	'2/5',
	'2/13',
	'3/7',
	'3/9',
	'4/10',
	'4/15',
	'5/2',
	'5/11',
	'5/13',
	'6/4',
	'6/15'
]);

// ============================================================
// APPWRITE
// ============================================================

const client = new Client().setEndpoint(ENDPOINT).setProject(PROJECT_ID).setKey(API_KEY);

const users = new Users(client);
const teams = new Teams(client);

// ============================================================
// EXCEL PARSING
// ============================================================

type Student = {
	userId: string;
	className: string;
	number: number;
	color: string;
};

function loadStudents(): Student[] {
	const students: Student[] = [];
	const seenUserIds = new Set<string>();

	for (const { grade, file } of FILES) {
		const filePath = path.resolve(file);
		const workbook = XLSX.readFile(filePath);

		for (const sheetName of workbook.SheetNames) {
			// Only numbered room sheets. Ignore สรุป / formula sheets.
			if (!/^\d+$/.test(sheetName)) continue;

			const room = Number(sheetName);
			const className = `${grade}/${room}`;
			const color = COLOR_BY_CLASS[className];

			if (!color) {
				throw new Error(`No color mapping found for class ${className}`);
			}

			const sheet = workbook.Sheets[sheetName];
			const rows = XLSX.utils.sheet_to_json<any[]>(sheet, {
				header: 1,
				raw: false,
				defval: ''
			});

			// Student rows start after the header.
			// A = class number, B = student ID.
			for (const row of rows) {
				const numberRaw = String(row[0] ?? '').trim();
				const userId = String(row[1] ?? '').trim();

				if (!/^\d+$/.test(numberRaw)) continue;
				if (!/^\d+$/.test(userId)) continue;

				const number = Number(numberRaw);

				if (seenUserIds.has(userId)) {
					throw new Error(`Duplicate student ID found in Excel files: ${userId}`);
				}

				seenUserIds.add(userId);
				students.push({
					userId,
					className,
					number,
					color
				});
			}
		}
	}

	return students;
}

// ============================================================
// MAIN
// ============================================================

async function main() {
	console.log('Reading Excel files...');
	const students = loadStudents();

	console.log(`Found ${students.length} students.`);

	// Find the 6 existing Appwrite Teams by NAME.
	console.log('Loading Appwrite Teams...');
	const teamList = await teams.list({
		queries: [Query.limit(100)]
	});

	const teamByColor = new Map<string, { id: string; name: string }>();

	for (const [color, expectedName] of Object.entries(TEAM_NAME_BY_COLOR)) {
		const found = teamList.teams.find((team) => team.name === expectedName);

		if (!found) {
			throw new Error(`Appwrite Team not found: ${expectedName}`);
		}

		teamByColor.set(color, {
			id: found.$id,
			name: found.name
		});
	}

	console.log(
		'Teams:',
		[...teamByColor.entries()]
			.map(([color, team]) => `${color} -> ${team.name} (${team.id})`)
			.join(', ')
	);

	// Load current membership user IDs once, so rerunning this script
	// will not create duplicate memberships.
	const existingMembers = new Map<string, Set<string>>();

	for (const [color, team] of teamByColor) {
		const userIds = new Set<string>();
		let offset = 0;

		while (true) {
			const result = await teams.listMemberships({
				teamId: team.id,
				queries: [Query.limit(100), Query.offset(offset)]
			});

			for (const membership of result.memberships) {
				if (membership.userId) userIds.add(membership.userId);
			}

			if (result.memberships.length < 100) break;
			offset += 100;
		}

		existingMembers.set(color, userIds);
		console.log(`${team.name}: ${userIds.size} existing members`);
	}

	let prefsUpdated = 0;
	let membershipsAdded = 0;
	let skippedMemberships = 0;
	let failed = 0;

	for (let i = 0; i < students.length; i++) {
		const student = students[i];
		const team = teamByColor.get(student.color)!;

		try {
			// User IDs in Appwrite are the student IDs.
			await users.updatePrefs({
				userId: student.userId,
				prefs: {
					class: student.className,
					number: student.number,
					color: student.color
				}
			});

			prefsUpdated++;

			const memberSet = existingMembers.get(student.color)!;

			if (!memberSet.has(student.userId)) {
				await teams.createMembership({
					teamId: team.id,
					roles: [],
					userId: student.userId
				});

				memberSet.add(student.userId);
				membershipsAdded++;
			} else {
				skippedMemberships++;
			}

			console.log(
				`[${i + 1}/${students.length}] ✓ ${student.userId} -> ${student.className} #${student.number} ${student.color} / ${team.name}`
			);
		} catch (error: any) {
			failed++;
			console.error(
				`[${i + 1}/${students.length}] ✗ ${student.userId} (${student.className}):`,
				error?.message ?? error
			);
		}
	}

	console.log('\n================ DONE ================');
	console.log(`Students found:       ${students.length}`);
	console.log(`Prefs updated:        ${prefsUpdated}`);
	console.log(`Team memberships add: ${membershipsAdded}`);
	console.log(`Already in team:      ${skippedMemberships}`);
	console.log(`Failed:               ${failed}`);
	console.log('======================================');
}

main().catch((error) => {
	console.error('\nFATAL ERROR:');
	console.error(error);
	process.exit(1);
});

import { Client, Users } from 'node-appwrite';
import * as XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';
import 'dotenv/config';

const DRY_RUN = false;
const IMPORT_FOLDER = './student-import';

const client = new Client()
	.setEndpoint(process.env.PUBLIC_APPWRITE_ENDPOINT)
	.setProject(process.env.PUBLIC_APPWRITE_PROJECT)
	.setKey(process.env.CLEANUP_ADMIN_KEY);

const users = new Users(client);

function clean(value) {
	if (value === undefined || value === null) return '';
	return String(value).trim();
}

function findStudentRows(sheet) {
	const rows = XLSX.utils.sheet_to_json(sheet, {
		header: 1,
		defval: ''
	});

	const students = [];

	for (const row of rows) {
		const studentId = clean(row[1]);

		const prefix = clean(row[2]);
		const firstName = clean(row[3]);
		const lastName = clean(row[4]);

		const name = `${prefix} ${firstName} ${lastName}`
			.replace(/\s+/g, ' ')
			.trim();

		// Ignore rows that aren't students
		if (!/^\d+$/.test(studentId)) continue;

		// Make sure we actually have a name
		if (!prefix || !firstName) continue;

		students.push({
			userId: studentId,
			name
		});
	}

	return students;
}

// ==============================
// READ ALL EXCEL FILES
// ==============================

const files = fs
	.readdirSync(IMPORT_FOLDER)
	.filter((file) => /\.(xlsx|xls)$/i.test(file));

const studentMap = new Map();

for (const file of files) {
	const filePath = path.join(IMPORT_FOLDER, file);
	const workbook = XLSX.readFile(filePath);

	console.log(`Reading: ${file}`);

	for (const sheetName of workbook.SheetNames) {
		const students = findStudentRows(
			workbook.Sheets[sheetName]
		);

		for (const student of students) {
			studentMap.set(student.userId, student);
		}
	}
}

const students = [...studentMap.values()];

console.log('\n==============================');
console.log(`Students found: ${students.length}`);
console.log('==============================\n');

// ==============================
// DRY RUN
// ==============================

if (DRY_RUN) {
	console.log('DRY RUN — NOTHING WILL BE UPDATED\n');

	for (const student of students) {
		console.log(
			`UPDATE | ${student.userId} | ${student.name}`
		);
	}

	console.log('\n==============================');
	console.log(`Would update: ${students.length} users`);
	console.log('==============================');

	process.exit(0);
}

// ==============================
// UPDATE APPWRITE NAMES
// ==============================

let updated = 0;
let failed = 0;

for (const student of students) {
	try {
		await users.updateName({
			userId: student.userId,
			name: student.name
		});

		updated++;

		console.log(
			`UPDATED ${updated}/${students.length} | ${student.userId} | ${student.name}`
		);
	} catch (error) {
		failed++;

		console.error(
			`FAILED | ${student.userId} | ${student.name}`
		);

		console.error(error?.message ?? error);
	}
}

console.log('\n==============================');
console.log('NAME UPDATE FINISHED');
console.log(`Updated: ${updated}`);
console.log(`Failed: ${failed}`);
console.log('==============================');
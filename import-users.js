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

		// Student ID must be numbers only
		if (!/^\d+$/.test(studentId)) {
			continue;
		}

		// Ignore empty names
		if (!name) {
			continue;
		}

		students.push({
			userId: studentId,
			name,
			email: `${studentId}@cru.ac.th`
		});
	}

	return students;
}

function loadStudentsFromExcelFiles() {
	const files = fs
		.readdirSync(IMPORT_FOLDER)
		.filter((file) => /\.(xlsx|xls)$/i.test(file));

	console.log(`Found ${files.length} Excel files.\n`);

	const allStudents = [];

	for (const file of files) {
		const filePath = path.join(IMPORT_FOLDER, file);

		const workbook = XLSX.readFile(filePath);

		console.log(`Reading: ${file}`);

		for (const sheetName of workbook.SheetNames) {
			const sheet = workbook.Sheets[sheetName];

			const students = findStudentRows(sheet);

			console.log(
				`  ${sheetName}: ${students.length} students`
			);

			allStudents.push(...students);
		}
	}

	return allStudents;
}

const students = loadStudentsFromExcelFiles();

// Remove duplicate student IDs
const uniqueStudents = new Map();

for (const student of students) {
	if (uniqueStudents.has(student.userId)) {
		console.log(
			`DUPLICATE: ${student.userId} | ${student.name}`
		);
		continue;
	}

	uniqueStudents.set(student.userId, student);
}

const finalStudents = [...uniqueStudents.values()];

console.log('\n==============================');
console.log(`Total rows found: ${students.length}`);
console.log(`Unique students: ${finalStudents.length}`);
console.log('==============================\n');

if (DRY_RUN) {
	console.log('DRY RUN — NOTHING WILL BE CREATED\n');

	for (const student of finalStudents) {
		console.log(
			`CREATE | ${student.userId} | ${student.email} | ${student.name}`
		);
	}

	console.log('\n==============================');
	console.log(`Would create: ${finalStudents.length} users`);
	console.log('==============================');

	process.exit(0);
}

console.log('STARTING APPWRITE IMPORT...\n');

let created = 0;
let failed = 0;

for (const student of finalStudents) {
	try {
		await users.create({
			userId: student.userId,
			email: student.email,
			name: student.name
		});

		created++;

		console.log(
			`CREATED ${created}/${finalStudents.length} | ${student.userId} | ${student.name}`
		);
	} catch (error) {
		failed++;

		console.error(
			`FAILED | ${student.userId} | ${student.name}`
		);

		console.error(
			error?.message ?? error
		);
	}
}

console.log('\n==============================');
console.log('IMPORT FINISHED');
console.log(`Created: ${created}`);
console.log(`Failed: ${failed}`);
console.log('==============================');
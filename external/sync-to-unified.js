/**
 * sync-to-unified.js
 *
 * One-way synchronization script to pull data from original Appwrite databases
 * and sync/upsert into the new consolidated "Unified" database.
 *
 * SAFETY GUARANTEES:
 * - Read-only on all source databases (NO write, NO delete on old databases).
 * - Idempotent: Can be safely re-run anytime. Uses upsert/update to prevent duplicate rows.
 * - Preserves original document/row $ids.
 *
 * Usage:
 *   node sync-to-unified.js             # Full sync of all tables
 *   node sync-to-unified.js --dry-run   # Preview row counts without writing to Unified
 *   node sync-to-unified.js --only=colors # Sync only color team rosters (member_sportstorage, member_sportextra, sport_heads)
 *   node sync-to-unified.js --only=matchmaking # Sync only matchmaking schedules
 *   node sync-to-unified.js --only=global      # Sync only global metadata (scores, sports, etc.)
 */

import { Client, TablesDB, Query } from 'node-appwrite';
import 'dotenv/config';

// ---------------------------------------------------------------------------
// Configuration & Client Initialization
// ---------------------------------------------------------------------------
const ENDPOINT = process.env.PUBLIC_APPWRITE_ENDPOINT || 'https://app.mon.rip/v1';
const PROJECT_ID = process.env.PUBLIC_APPWRITE_PROJECT_ID || 'sdms';
const ADMIN_KEY = process.env.ADMIN_KEY || process.env.CLEANUP_ADMIN_KEY;
const TARGET_DB = process.env.PUBLIC_APPWRITE_DATABASE_ID || 'unified';

if (!ADMIN_KEY) {
	console.error('❌ Error: ADMIN_KEY or CLEANUP_ADMIN_KEY is not defined in .env');
	process.exit(1);
}

const client = new Client().setEndpoint(ENDPOINT).setProject(PROJECT_ID).setKey(ADMIN_KEY);

const tablesDB = new TablesDB(client);

// Parse CLI flags
const args = process.argv.slice(2);
const IS_DRY_RUN = args.includes('--dry-run');
const ONLY_ARG = args
	.find((a) => a.startsWith('--only='))
	?.split('=')[1]
	?.toLowerCase();

// ---------------------------------------------------------------------------
// Source Database Definitions
// ---------------------------------------------------------------------------
const OLD_GLOBAL_DB = '68b6fcb40000866ffee7';
const MATCHMAKING_DB = 'matchmaking';
const RANDOM_DB = 'random';
const COMPETITION_DB = 'competition';
const COLOR_DATABASES = ['red', 'blue', 'green', 'yellow', 'pink', 'purple'];

// Matchmaking sport tables
const MATCHMAKING_SPORT_TABLES = [
	'football',
	'basketball',
	'female_basketball',
	'volleyball',
	'basketball_3x3',
	'badminton',
	'sepaktakraw',
	'esport',
	'frisbee',
	'petanque',
	'table_tennis'
];

// ---------------------------------------------------------------------------
// Helper Functions
// ---------------------------------------------------------------------------

/**
 * Remove internal Appwrite system attributes before syncing data
 */
function sanitizeRowData(row) {
	const clean = {};
	for (const [key, value] of Object.entries(row)) {
		if (!key.startsWith('$')) {
			clean[key] = value;
		}
	}
	return clean;
}

/**
 * Fetch all rows from a table with pagination handling
 */
async function fetchAllRows(databaseId, tableId) {
	const allRows = [];
	const pageSize = 100;
	let offset = 0;

	while (true) {
		try {
			const res = await tablesDB.listRows({
				databaseId,
				tableId,
				queries: [Query.limit(pageSize), Query.offset(offset)]
			});

			const rows = res.rows || [];
			allRows.push(...rows);

			if (rows.length < pageSize || allRows.length >= (res.total || 0)) {
				break;
			}
			offset += pageSize;
		} catch (err) {
			throw new Error(`Could not fetch rows from ${databaseId}.${tableId}: ${err.message}`, {
				cause: err
			});
		}
	}

	return allRows;
}

/**
 * Concurrency helper to run async tasks in bounded batches
 */
async function runConcurrent(items, limit, asyncFn) {
	const results = [];
	for (let i = 0; i < items.length; i += limit) {
		const chunk = items.slice(i, i + limit);
		const chunkResults = await Promise.all(chunk.map(asyncFn));
		results.push(...chunkResults);
	}
	return results;
}

/**
 * Sync / upsert a single document into the target unified database
 */
async function upsertUnifiedRow(tableId, rowId, data) {
	if (IS_DRY_RUN) return 'dry_run';

	await tablesDB.upsertRow({
		databaseId: TARGET_DB,
		tableId,
		rowId,
		data
	});
	return 'upserted';
}

/**
 * Sync a standard 1:1 table from source database to target unified database
 */
async function syncTable(srcDb, srcTable, destTable, transformFn = null) {
	process.stdout.write(`Syncing ${srcDb}.${srcTable} -> ${TARGET_DB}.${destTable}... `);
	const rows = await fetchAllRows(srcDb, srcTable);

	if (rows.length === 0) {
		console.log(`0 rows (skipped)`);
		return { total: 0, synced: 0 };
	}

	const results = await runConcurrent(rows, 8, async (row) => {
		try {
			let data = sanitizeRowData(row);
			if (transformFn) {
				data = transformFn(data, row);
			}
			await upsertUnifiedRow(destTable, row.$id, data);
			return { rowId: row.$id };
		} catch (err) {
			return { rowId: row.$id, error: err };
		}
	});

	const failed = results.filter((result) => result.error);
	const successCount = results.length - failed.length;
	console.log(`✅ ${successCount}/${rows.length} rows synced`);
	for (const result of failed) {
		console.error(
			`  ❌ Failed to sync row ${result.rowId} in ${destTable}: ${result.error.message}`
		);
	}
	if (failed.length > 0) {
		throw new Error(
			`Failed to sync ${failed.length} of ${rows.length} rows to ${TARGET_DB}.${destTable}`
		);
	}
	return { total: rows.length, synced: successCount };
}

// ---------------------------------------------------------------------------
// Section Sync Handlers
// ---------------------------------------------------------------------------

/**
 * 1. Sync Global Metadata (scores, sports, requirements, heads)
 */
async function syncGlobalTables() {
	console.log('\n======================================================');
	console.log('📌 1. Syncing Global Metadata & Configuration Tables');
	console.log('======================================================');

	await syncTable(OLD_GLOBAL_DB, 'scoreboard', 'scoreboard');
	await syncTable(OLD_GLOBAL_DB, 'upcoming_match', 'upcoming_match');
	await syncTable(OLD_GLOBAL_DB, 'event', 'event');
	await syncTable(OLD_GLOBAL_DB, 'sport', 'sport');
	await syncTable(OLD_GLOBAL_DB, 'sport_type', 'sport_type');
	await syncTable(OLD_GLOBAL_DB, 'eachsportheads', 'eachsportheads');
	await syncTable(OLD_GLOBAL_DB, 'medal', 'medal');

	// Keep the deployed legacy alias in sync as well as the configured table ID.
	await syncTable(OLD_GLOBAL_DB, 'member_requirement', 'member_requirement');
	await syncTable(OLD_GLOBAL_DB, 'member_requirement', 'sport_member_requirement');
}

/**
 * 2. Sync Matchmaking Tables (overall schedule + 11 sport tournament tables)
 */
async function syncMatchmakingTables() {
	console.log('\n======================================================');
	console.log('📌 2. Syncing Matchmaking & Match Fixture Tables');
	console.log('======================================================');

	await syncTable(MATCHMAKING_DB, 'overall', 'overall');

	for (const sport of MATCHMAKING_SPORT_TABLES) {
		await syncTable(MATCHMAKING_DB, sport, sport);
	}
}

/**
 * 3. Sync & Consolidate Color House Tables into Unified Tables
 * (member_sportstorage, member_sportextra, sport_heads)
 */
async function syncColorTables() {
	console.log('\n======================================================');
	console.log('📌 3. Syncing & Consolidating Color House Rosters');
	console.log('======================================================');

	const tablesToConsolidate = ['member_sportstorage', 'member_sportextra', 'sport_heads'];

	for (const tableName of tablesToConsolidate) {
		console.log(`\n--- Consolidating "${tableName}" across all 6 colors ---`);
		let grandTotal = 0;
		let grandSynced = 0;

		for (const color of COLOR_DATABASES) {
			process.stdout.write(`  Pulling from ${color}.${tableName}... `);
			const rows = await fetchAllRows(color, tableName);

			if (rows.length === 0) {
				console.log('0 rows');
				continue;
			}

			const results = await runConcurrent(rows, 8, async (row) => {
				try {
					const data = sanitizeRowData(row);
					// Attach color attribute so all teams live in 1 table
					data.color = color.toLowerCase();

					await upsertUnifiedRow(tableName, row.$id, data);
					return { rowId: row.$id };
				} catch (err) {
					return { rowId: row.$id, error: err };
				}
			});

			const failed = results.filter((result) => result.error);
			const colorSynced = results.length - failed.length;
			console.log(`✅ ${colorSynced}/${rows.length} rows`);
			for (const result of failed) {
				console.error(`    ❌ Error syncing ${result.rowId} (${color}): ${result.error.message}`);
			}
			if (failed.length > 0) {
				throw new Error(
					`Failed to sync ${failed.length} of ${rows.length} rows from ${color}.${tableName}`
				);
			}
			grandTotal += rows.length;
			grandSynced += colorSynced;
		}

		console.log(
			`Total for ${tableName}: ${grandSynced}/${grandTotal} rows synced into ${TARGET_DB}.${tableName}`
		);
	}

	// Also sync red.accounting table
	console.log('\n--- Syncing Red Accounting Data ---');
	await syncTable('red', 'accounting', 'accounting');
}

/**
 * 4. Sync Pre-event Random Draw Tables
 */
async function syncRandomTables() {
	console.log('\n======================================================');
	console.log('📌 4. Syncing Pre-event Random / Draw Tables');
	console.log('======================================================');

	await syncTable(RANDOM_DB, 'randominfo', 'randominfo');
	await syncTable(RANDOM_DB, 'extra', 'extra');
}

/**
 * 5. Sync Legacy Competition Tables (if any active fixtures exist)
 */
async function syncCompetitionTables() {
	console.log('\n======================================================');
	console.log('📌 5. Syncing Legacy Competition Tables');
	console.log('======================================================');

	await syncTable(COMPETITION_DB, 'group_stage', 'group_stage');
	await syncTable(COMPETITION_DB, 'matches', 'matches');
	await syncTable(COMPETITION_DB, 'schedules', 'schedules');
	await syncTable(COMPETITION_DB, 'status', 'status');
}

// ---------------------------------------------------------------------------
// Main Entrypoint
// ---------------------------------------------------------------------------
async function main() {
	console.log('=============================================================');
	console.log('🚀 SDMS DATABASE SYNCHRONIZATION: OLD DATABASES -> UNIFIED');
	console.log('=============================================================');
	console.log(`Endpoint:  ${ENDPOINT}`);
	console.log(`Project:   ${PROJECT_ID}`);
	console.log(`Target DB: ${TARGET_DB}`);
	console.log(
		`Mode:      ${IS_DRY_RUN ? 'DRY-RUN (No writes will be made)' : 'LIVE SYNC (Upserting to Unified)'}`
	);
	if (ONLY_ARG) console.log(`Filter:    Only syncing "${ONLY_ARG}"`);
	console.log('-------------------------------------------------------------');

	const startTime = Date.now();

	try {
		if (!ONLY_ARG || ONLY_ARG === 'global') {
			await syncGlobalTables();
		}

		if (!ONLY_ARG || ONLY_ARG === 'matchmaking') {
			await syncMatchmakingTables();
		}

		if (!ONLY_ARG || ONLY_ARG === 'colors') {
			await syncColorTables();
		}

		if (!ONLY_ARG || ONLY_ARG === 'random') {
			await syncRandomTables();
		}

		if (!ONLY_ARG || ONLY_ARG === 'competition') {
			await syncCompetitionTables();
		}

		const durationSec = ((Date.now() - startTime) / 1000).toFixed(2);
		console.log('\n=============================================================');
		console.log(`✨ All synchronization operations completed in ${durationSec}s!`);
		console.log('=============================================================');
	} catch (error) {
		console.error('\n❌ Fatal error during synchronization:', error);
		process.exit(1);
	}
}

main();

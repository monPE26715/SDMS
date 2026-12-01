import { ID } from 'appwrite';
import { writable } from 'svelte/store';
import type { ColorName, LocationType, SportName } from '#lib/types/types.ts';
import { insertSportSchedule, dateTimeToISOString } from '#lib/utils.ts';

// --- Types ---
export type SportSchedule = {
	id: string;
	name: SportName;
	team1: ColorName;
	team2: ColorName;
	sport_type: string;
	date: string;
	start_time: string;
	location: LocationType;
};

// --- Global store ---
export const schedules = writable<SportSchedule[]>([]);

// --- Utility: Random unique ID ---
export function randomId(): string {
	return ID.unique();
}

// --- Function: Add new schedule ---
export async function addSportSchedule(schedule: SportSchedule) {
	schedules.update((current) => [...current, schedule]);

	try {
		await insertSportSchedule(
			schedule.id,
			schedule.name,
			schedule.team1,
			schedule.team2,
			schedule.sport_type,
			dateTimeToISOString(schedule.date, schedule.start_time),
			schedule.location
		);
		console.log('✅ Schedule inserted into Appwrite');
	} catch (err) {
		console.error('❌ Failed to insert schedule into Appwrite:', err);
	}
}

// --- Function: Delete a schedule ---
export function deleteSchedule(id: string) {
	schedules.update((current) => current.filter((schedule) => schedule.id !== id));
}

// --- Function: Create a new schedule object ---
export function createSportSchedule(
	id: string,
	name: SportName,
	team1: ColorName,
	team2: ColorName,
	sport_type: string,
	date: string,
	start_time: string,
	location: LocationType
): SportSchedule {
	return {
		id,
		name,
		team1,
		team2,
		sport_type,
		date,
		start_time,
		location
	};
}

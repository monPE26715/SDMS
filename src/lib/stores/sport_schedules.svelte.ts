import { ID } from 'appwrite';
import type { ColorName, LocationType, SportName } from '$lib/types/types';
import { insertSportSchedule, dateTimeToISOString } from '$lib/utils';

export type SportSchedule = {
  id: string;
  name: SportName,
	team1: ColorName,
	team2: ColorName,
	sport_type: string,
	date: string,
	start_time: string,
	location: LocationType
}

export let schedules = $state<SportSchedule[]>([]);

export function randomId(): string {
  return ID.unique();
}

// Function to add a new schedule
export function addSportSchedule(schedule: SportSchedule) {
  schedules = [...schedules, schedule]; // Append new schedule reactively
  insertSportSchedule(schedule.id, schedule.name, schedule.team1, schedule.team2, schedule.sport_type, dateTimeToISOString(schedule.date, schedule.start_time), schedule.location)
}

// Optional: Function to delete a schedule
export function deleteSchedule(id: string) {
  schedules = schedules.filter(schedule => schedule.id !== id); // Remove schedule by ID
}

export function createSportSchedule(
  id: string,
  name: SportName,
	team1: ColorName,
	team2: ColorName,
	sport_type: string,
	date: string,
	start_time: string,
	location: LocationType
) {
  const newSchedule: SportSchedule = {
    id,
    name,
    team1,
    team2,
    sport_type,
    date,
    start_time: start_time,
    location,
  };
  return newSchedule
}
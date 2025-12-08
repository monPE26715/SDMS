import { writable } from 'svelte/store';

export const sport_schedules = writable<any[]>([]);
export const sports = writable<any[]>([]);
export const sports_requirement = writable<Record<string, any[]>>({});
export const sports_type = writable<any[]>([]);

export const sportGroupStage = writable<Record<string, any>>([]);
export const sportKnockoutMatches = writable<Record<string, any>>([]);

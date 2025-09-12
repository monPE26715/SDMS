import type { ColorName, LocationType, SportName } from "../types";

export const colors: { name: ColorName; bg: string; text: string; count: number }[] = [
	{ name: 'Red', bg: 'bg-red-500', text: 'text-red-500', count: 45 },
	{ name: 'Blue', bg: 'bg-blue-500', text: 'text-blue-500', count: 42 },
	{ name: 'Green', bg: 'bg-green-500', text: 'text-green-500', count: 48 },
	{ name: 'Yellow', bg: 'bg-yellow-500', text: 'text-yellow-500', count: 41 },
	{ name: 'Purple', bg: 'bg-purple-500', text: 'text-purple-500', count: 46 },
	{ name: 'Pink', bg: 'bg-pink-500', text: 'text-pink-500', count: 43 }
];

export type SportScheduleData = {
	name: SportName; 
	type: String;
	date: String;
	startTime: String;
	location: LocationType;
	team1: ColorName;
	team2: ColorName;
};

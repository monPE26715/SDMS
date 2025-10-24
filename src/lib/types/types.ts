export type ColorName = 'Red' | 'Blue' | 'Green' | 'Yellow' | 'Purple' | 'Pink' | 'TBD';
export type EventType = 'Sports' | 'Parades' | 'Cheering' | 'Meeting';
export type LocationType = 'A Building' | 'B Building' | 'Football Field';

export const Locations: LocationType[] = ['A Building', 'B Building', 'Football Field'];
export type Event = {
	id: string;
	name: string;
	type: EventType;
	date: string;
	startTime: string;
	endTime?: string;
	location: LocationType;
	description: string;
};

export type SportName =
	| 'Football'
	| 'Basketball'
	| 'Basketball 3x3'
	| 'Volleyball'
	| 'Chairball'
	| 'Table Tennis'
	| 'Petanque Duo'
	| 'Petanque Triple'
	| 'Running 100m'
	| 'Running 200m'
	| 'Running 400m'
	| 'Running 800m'
	| 'Running 1500m'
	| 'Running 4x100m'
	| 'E-Sport'
	| 'Badminton'
	| 'Sepaktakraw';

export const SportNames: SportName[] = [
	'Football',
	'Basketball',
	'Basketball 3x3',
	'Volleyball',
	'Chairball',
	'Table Tennis',
	'Petanque Duo',
	'Petanque Triple',
	'Running 100m',
	'Running 200m',
	'Running 400m',
	'Running 800m',
	'Running 1500m',
	'Running 4x100m',
	'E-Sport',
	'Badminton',
	'Sepaktakraw'
];

export const colorThaiName: Record<string, string> = {
		Red: 'แดง',
		Blue: 'น้ำเงิน',
		Green: 'เขียว',
		Yellow: 'เหลือง',
		Purple: 'ม่วง',
		Pink: 'ชมพู',
		TBD: 'ไม่มี'
	};

export const ColorNames: ColorName[] = ['Red', 'Blue', 'Green', 'Yellow', 'Purple', 'Pink', 'TBD'];

// src/lib/constants/sports.ts

export type Category = 'Junior' | 'Middle' | 'Senior' | 'Female';

export const SPORTS: Record<string, string[] | Record<string, Category[]>> = {
	Football: ['Junior', 'Senior'],
	Basketball: ['Junior', 'Senior'],
	'Basketball 3x3': ['Junior', 'Senior', 'Female'],
	Volleyball: ['Junior', 'Senior', 'Female'],
	Chairball: ['Female'],
	'Table Tennis': ['Junior', 'Middle', 'Senior', 'Female'],
	'Pentanque Duo': ['Junior', 'Senior', 'Female'],
	'Pentanque Triple': ['Junior', 'Senior', 'Female'],
	'Running 100m': ['Junior', 'Middle', 'Senior', 'Female'],
	'Running 200m': ['Junior', 'Middle', 'Senior', 'Female'],
	'Running 400m': ['Junior', 'Middle', 'Senior', 'Female'],
	'Running 800m': ['Junior', 'Middle', 'Senior', 'Female'],
	'Running 1500m': ['Junior', 'Senior', 'Female'],
	'Running 4x100m': ['Junior', 'Middle', 'Senior', 'Female'],
	'E-Sport': ['Junior', 'Senior'], // male + female together
	Badminton: ['Junior', 'Senior', 'Female'],
	Sepaktakraw: ['Junior', 'Senior'] // U15
};

// Thai months array
export const thMonths = [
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

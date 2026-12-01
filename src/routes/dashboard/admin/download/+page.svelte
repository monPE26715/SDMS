<script lang="ts">
	import { t } from '#lib/i18n/index.ts';
	import { exportTeamBasedExcel, exportMatchTimeExcel } from './download';
	import type { PageData } from './$types';
	import { getAllMemberSportFromAllTeamAndSportId, getMatchmakingBySport } from '#lib/utils.ts';
	import { error } from '@sveltejs/kit';
	const { data }: { data: PageData } = $props(); // Page data prop
	let currentSportList = $state('');
	let currentSportMatchMaking = $state('');
	let errorMessage = $state('');
	let errorMessageMatchMaking = $state('');
	// --- 1. SVELTE 5 RUNE ---
	// The reactive state variable that will hold our final, transformed player list.
	let players = $state<Player[]>([]);

	// --- 2. TYPE DEFINITIONS ---
	// These interfaces ensure our code is type-safe and predictable.
	interface InputRow {
		sport_id: string;
		type_id: string;
		name: string;
		student_id: string;
		class: string;
		number: string;
		// Allows for metadata fields like $id, $createdAt, etc.
		[key: string]: any;
	}

	interface InputTeam {
		rows: InputRow[];
	}

	interface InputData {
		[teamColor: string]: InputTeam;
	}

	// The desired structure for each player object in our final array.
	interface Player {
		team: string;
		sport_id: string;
		type_id: string;
		name: string;
		class: string;
		student_id: string;
		number: string;
	}

	// --- 3. RAW INPUT DATA ---
	// This is the initial data object you want to transform.
	let initialDataList: any = $state({});
	let initialDataMatchMaking: any = $state({});

	// --- 4. TRANSFORMATION LOGIC ---

	// A simple map to translate English color names to Thai.
	const teamColorMap: { [key: string]: string } = {
		Red: 'สีแดง',
		Purple: 'สีม่วง',
		Blue: 'สีน้ำเงิน',
		Green: 'สีเขียว'
	};

	/**
	 * Transforms the nested data structure into a flat array of Player objects.
	 * @param data The initial data grouped by team color.
	 * @returns A flattened array of players.
	 */
	function flattenAndMapData(data: InputData): Player[] {
		// Use Object.entries and flatMap for a concise, functional approach.
		return Object.entries(data).flatMap(([teamColor, teamData]) => {
			// Get the Thai team name from our map, or use the English name as a fallback.
			const thaiTeamName = teamColorMap[teamColor] || teamColor;
			console.log(teamData);
			console.log(teamData.rows[0]);
			console.log(teamData.rows[0] != undefined);
			if (teamData && teamData?.rows && teamData.rows[0]?.shirtnumber != undefined) {
				return teamData.rows.map((row) => ({
					team: teamColor,
					sport_id: row.sport_id,
					type_id: row.type_id,
					name: row.name,
					shirtnumber: row.shirtnumber,
					class: row.class,
					student_id: row.student_id,
					number: row.number
				}));
			} else {
				return teamData.rows.map((row) => ({
					team: teamColor,
					sport_id: row.sport_id,
					type_id: row.type_id,
					name: row.name,
					class: row.class,
					student_id: row.student_id,
					number: row.number
				}));
			}
			// Map over each player in the team's 'rows' array.
		});
	}

	function sortAndFlattenByType(matches: any) {
		// 1. Sort by match number
		const sorted = matches.toSorted((a: any, b: any) => a.number - b.number);

		// 2. Flatten into types
		const grouped: Record<string, any[]> = {};

		sorted.forEach((m: any) => {
			if (!grouped[m.type]) {
				grouped[m.type] = [];
			}
			grouped[m.type].push(m);
		});

		return grouped;
	}
	// --- 5. INITIALIZE THE STATE ---
	// Run the transformation and assign the result to our reactive 'players' variable.
	// This only needs to run once when the component is created.
	players = flattenAndMapData(initialDataList);

	/* const players: Player[] = $state([
		{
			team: 'สีม่วง',
			sport_id: 'football',
			type_id: 'senior',
			name: 'นายพงษ์ฐิกร ทองอาจ',
			class: '6/5',
			student_id: '49764',
			number: '27'
		},
		{
			team: 'สีม่วง',
			sport_id: 'football',
			type_id: 'senior',
			name: 'นายสมชาย ใจดี',
			class: '6/1',
			student_id: '49712',
			number: '12'
		},
		{
			team: 'สีแดง',
			sport_id: 'football',
			type_id: 'senior',
			name: 'นายธนกฤต รักเรียน',
			class: '6/3',
			student_id: '49788',
			number: '7'
		},
		{
			team: 'สีแดง',
			sport_id: 'football',
			type_id: 'junior',
			name: 'นายธนกฤต รักเรียน',
			class: '6/3',
			student_id: '49788',
			number: '7'
		}
	]) */
</script>

<div class="bg-base-100 min-h-screen py-8">
	<div class="mx-auto max-w-7xl px-4">
		<div class="mb-10">
			<div class="mt-2 mb-2">
				<h1 class="text-base-content mb-2 text-4xl font-bold">ดาวน์โหลด "รายชื่อนักกีฬา"</h1>
				<p class="text-base-content/60">รายชื่อนักกีฬาของแต่ละคณะสี</p>
			</div>

			<div class="flex w-full flex-row gap-5">
				<select bind:value={currentSportList} class="select select-bordered w-full">
					<option value="" disabled={true}>กรุณาเลือกชนิดกีฬา</option>
					{#each Object.keys(data.sportType) as name}
						<option value={name}>{data.allSport[name]}</option>
					{/each}
				</select>
				<button
					class="btn btn-soft btn-success rounded-full"
					onclick={async () => {
						if (currentSportList != '') {
							initialDataList = await getAllMemberSportFromAllTeamAndSportId(currentSportList);
							const flattenData = flattenAndMapData(initialDataList);
							console.log(flattenData);
							if (flattenData && flattenData.length > 0) {
								exportTeamBasedExcel(
									flattenData,
									currentSportList,
									data.allSport,
									data.allSportType
								);
							} else {
								errorMessage =
									'ไม่มีข้อมูลรายชื่อของกีฬาชนิดดังกล่าว อาจเกิดจากการโหลดข้อมูลผิดพลาด หรือทีมยังไม่ได้ส่งรายชื่อมา';
							}
						} else {
							errorMessage = 'กรุณาเลือกชนิดกีฬาก่อนกดดาวโหลด';
						}
					}}
				>
					ดาวน์โหลดไฟล์ Excel
				</button>
			</div>
			<div class="mb-4"></div>
			{#if errorMessage != ''}
				<div class="text-error">{errorMessage}</div>
			{/if}
		</div>
		<div class="">
			<div class="mt-2 mb-2">
				<h1 class="text-base-content mb-2 text-4xl font-bold">ดาวน์โหลด "ตารางการแข่งขัน"</h1>
				<p class="text-base-content/60">ตารางการแข่งขันของกีฬาที่เลือก พร้อมระบุวันวันเวลา และคะแนน</p>
			</div>

			<div class="flex w-full flex-row gap-5">
				<select bind:value={currentSportMatchMaking} class="select select-bordered w-full">
					<option value="" disabled={true}>กรุณาเลือกชนิดกีฬา</option>
					{#each Object.keys(data.sportType) as name}
						<option value={name}>{data.allSport[name]}</option>
					{/each}
				</select>
				<button
					class="btn btn-soft btn-success rounded-full"
					onclick={async () => {
						if (currentSportMatchMaking != '') {
							initialDataMatchMaking = await getMatchmakingBySport(currentSportMatchMaking);
							console.log(initialDataMatchMaking);
							const flattenData: any = sortAndFlattenByType(initialDataMatchMaking);
							console.log(flattenData);
							if (flattenData) {
								console.log(initialDataMatchMaking);
								exportMatchTimeExcel(
									flattenData,
									initialDataMatchMaking,
									data.allSport,
									currentSportMatchMaking
								);
							} else {
								errorMessageMatchMaking =
									'ไม่มีข้อมูลรายชื่อของกีฬาชนิดดังกล่าว อาจเกิดจากการโหลดข้อมูลผิดพลาด หรือทีมยังไม่ได้ส่งรายชื่อมา';
							}
						} else {
							errorMessageMatchMaking = 'กรุณาเลือกชนิดกีฬาก่อนกดดาวโหลด';
						}
					}}
				>
					ดาวน์โหลดไฟล์ Excel
				</button>
			</div>
			<div class="mb-4"></div>
			{#if errorMessageMatchMaking != ''}
				<div class="text-error">{errorMessage}</div>
			{/if}
		</div>
	</div>
</div>

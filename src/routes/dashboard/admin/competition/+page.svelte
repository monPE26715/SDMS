<script lang="ts">
	import { goto } from '$app/navigation';
	import { slide } from 'svelte/transition';
	import { t } from '$lib/i18n';
	import type { PageData } from './$types';
	import ScheduleOverviewCard from '$cmp/ScheduleOverviewCard.svelte';
	import { ColorNames, colorThaiName } from '$lib/types/types';
	import {
		connectSportScheduleAndSportMatch,
		dateTimeToISOString,
		disconnectSportScheduleAndSportMatch,
		getAllMatchesFromSportAndType,
		getAllMatchSchedule,
		getMatchById,
		insertMatchSchedule,
		isoStringToThaiDateAndTime,
		randomId,
		updateScoreGroupStageScore,
		updateScoreKnockoutScoreWithMatchIdAndScheduleId,
		isoStringToDateTime,
		updateMatchSportSchedule,
		deleteMatch,

		deleteScheduleMatch

	} from '$lib/utils';
	import { logout } from '$lib/appwrite';
	import { derived } from 'svelte/store';
	import { sports_type } from '$lib/stores';

	// Filter states for match schedules
	let currentSport = $state('all'); // Selected sport filter
	let currentSportType = $state('all'); // Selected sport type filter
	let startDate = $state('2025-01-01'); // Start date for filtering matches
	let endDate = $state('2030-01-01'); // End date for filtering matches
	let invalidDateField = $state(false); // Flag for invalid date input

	// States for insert schedule modal
	let isInsertScheduleModal = $state(false); // Controls visibility of insert schedule modal
	let scheduleModalCurrentSport = $state(''); // Selected sport in modal
	let scheduleModalCurrentType = $state(''); // Selected sport type in modal
	let scheduleModalCurrentDate = $state(''); // Selected date in modal
	let scheduleModalCurrentTime = $state(''); // Selected time in modal
	let scheduleModalCurrentMatch_Id = $state(''); // Match ID for schedule
	let scheduleModalCurrentTeam1 = $state('TBD'); // Team 1 in modal
	let scheduleModalCurrentTeam2 = $state('TBD'); // Team 2 in modal
	let isScheduleModalMatchBased = $state(false); // Flag for match-based schedule creation

	//States for score modal
	let isShowScoreModal = $state(false);
	let currentTargetScoreSchedule: any = $state({});
	let currentTeam1Score = $state(0);
	let currentTeam2Score = $state(0);
	let currentWinner = $state('');
	let currentWinnerScore = $state(0);
	let currentLoser = $state('');
	let currentLoserScore = $state(0);
	let isScoreDraw = $state(false);
	let isSummary = $state(false);

	// States for connect schedule modal
	let isConnectScheduleModal = $state(true); // Controls visibility of connect schedule modal
	let currentTargetSchedule: any = $state({}); // Selected schedule for connection
	let isEditing: any = $state(false); // Selected schedule for connection
	let currentEditing: any = $state(false); // Selected schedule for connection
	let currentEditing_sport_id: any = $state(''); // Selected schedule for connection
	let currentEditing_type_id: any = $state(''); // Selected schedule for connection
	let currentEditing_date: any = $state(''); // Selected schedule for connection
	let currentEditing_time: any = $state(''); // Selected schedule for connection
	let currentEditing_team1: any = $state(''); // Selected schedule for connection
	let currentEditing_team2: any = $state(''); // Selected schedule for connection
	let isMatchDeleteConfirm = $state(false); // Current match state (unused?)

	// Loading states
	let isLoadingSchedule = $state(false); // Loading state for schedules
	let isLoadingMatches = $state(false); // Loading state for matches

	// UI state for grouping matches by date
	let openGroups: Record<string, boolean> = $state({}); // Tracks which date groups are expanded

	// Raw data for match schedules
	let currentFetchMatchSchedule_Raw: any = $state([]); // Raw fetched match schedule data

	// Derived store to filter and group match schedules
	let filteredMatches = $derived.by(() => {
		let filtered = [];

		// Apply sport and type filters
		if (currentSport !== 'all') {
			if (currentSportType !== 'all') {
				filtered = currentFetchMatchSchedule_Raw.filter(
					(s: any) => s.sport_id === currentSport && s.type_id === currentSportType
				);
			} else {
				filtered = currentFetchMatchSchedule_Raw.filter((s: any) => s.sport_id === currentSport);
			}
		} else {
			filtered = currentFetchMatchSchedule_Raw;
		}

		// Sort by datetime
		filtered = filtered
			.slice()
			.sort((a: any, b: any) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime());

		// Group by date (YYYY-MM-DD)
		const grouped = filtered.reduce((acc: any, match: any) => {
			const date = new Date(match.datetime).toISOString().split('T')[0];
			if (!acc[date]) acc[date] = [];
			acc[date].push(match);
			return acc;
		}, {});

		return grouped;
	});

	$inspect(filteredMatches);

	// Raw data for matches by sport and type
	let currentFetchMatchesFromSportAndType_Raw: any = $state([]); // Raw fetched matches for sport/type

	// Gradient classes for team colors
	const gradientClasses: Record<string, string> = $state({
		Red: 'red-gradient',
		Blue: 'blue-gradient',
		Green: 'green-gradient',
		Yellow: 'yellow-gradient',
		Purple: 'purple-gradient',
		Pink: 'pink-gradient',
		TBD: 'tbd-gradient'
	});

	// Validation states for modal inputs
	let invalidFields: Record<string, boolean> = $state({
		sport: false,
		type: false,
		date: false,
		time: false,
		match_based_no_team: false
	});

	// Function to add a new schedule
	async function addNewSchedule(
		sport: string,
		type: string,
		date: string,
		time: string,
		team1: string,
		team2: string,
		match_id: string
	) {
		let dataValid = true;
		// Validate inputs
		if (scheduleModalCurrentSport == '') {
			invalidFields['sport'] = true;
			dataValid = false;
		} else invalidFields['sport'] = false;
		if (scheduleModalCurrentDate == '') {
			invalidFields['date'] = true;
			dataValid = false;
		} else invalidFields['date'] = false;
		if (scheduleModalCurrentType == '') {
			invalidFields['type'] = true;
			dataValid = false;
		} else invalidFields['type'] = false;
		if (scheduleModalCurrentTime == '') {
			invalidFields['time'] = true;
			dataValid = false;
		} else invalidFields['time'] = false;
		if (match_id != '') {
			if (team1 == 'TBD' || team2 == 'TBD') {
				invalidFields['match_based_no_team'] = true;
				dataValid = false;
			} else {
				invalidFields['match_based_no_team'] = false;
			}
		}
		console.log(scheduleModalCurrentDate);
		console.log(scheduleModalCurrentTime);
		if (!dataValid) return; // Exit if validation fails
		let isParallel = data.allSportFormat[sport] == 'parallel';
		// Insert new schedule
		let newMatch = await insertMatchSchedule(
			randomId(),
			match_id,
			sport,
			type,
			date,
			time,
			isParallel,
			scheduleModalCurrentTeam1,
			scheduleModalCurrentTeam2,
			0,
			0,
			false
		);
		console.log(newMatch);
		currentFetchMatchSchedule_Raw.push(newMatch);
		closeInsertScheduleModal();
	}

	// Fetch match schedules by date range
	async function getSpecificMatchesByDate(startDate: string, endDate: string) {
		try {
			isLoadingSchedule = true;
			return await getAllMatchSchedule(startDate, endDate);
		} catch (err) {
			console.error('❌ Error fetching matches:', err);
			return [];
		} finally {
			isLoadingSchedule = false;
		}
	}

	const { data }: { data: PageData } = $props(); // Page data prop

	// Current view state (schedule or sport)
	let currentView = $state('schedule');

	// Close insert schedule modal and reset fields
	function closeInsertScheduleModal() {
		isInsertScheduleModal = false;
		scheduleModalCurrentSport = '';
		scheduleModalCurrentType = '';
		scheduleModalCurrentDate = '';
		scheduleModalCurrentTime = '';
		scheduleModalCurrentMatch_Id = '';
		scheduleModalCurrentTeam1 = 'TBD';
		scheduleModalCurrentTeam2 = 'TBD';
	}

	// Close connect schedule modal and reset data
	function closeConnectScheduleModal() {
		isConnectScheduleModal = false;
		currentFetchMatchesFromSportAndType_Raw = '';
		currentTargetSchedule = '';
		currentEditing_sport_id = ''; // Selected schedule for connection
		currentEditing_type_id = ''; // Selected schedule for connection
		currentEditing_date = ''; // Selected schedule for connection
		currentEditing_time = ''; // Selected schedule for connection
		currentEditing_team1 = ''; // Selected schedule for connection
		currentEditing_team2 = ''; // Selected schedule for connection
		isMatchDeleteConfirm = false;
		isEditing = false;
	}

	function openScoreModal(targetSchedule: any) {
		isShowScoreModal = true;
		currentTargetScoreSchedule = targetSchedule;

	}
	function closeScoreModal() {
		isShowScoreModal = false;
		currentTargetScoreSchedule = {};
		currentTeam1Score = 0;
		currentTeam2Score = 0;
		currentWinner = '';
		currentWinnerScore = 0;
		currentLoser = '';
		currentLoserScore = 0;
		isScoreDraw = false;
		isSummary = false;
	}

	// Fetch matches for a specific sport and type
	async function get_matches_from_sport_and_type(sport_id: string, type_id: string) {
		try {
			isLoadingMatches = true;
			return await getAllMatchesFromSportAndType(sport_id, type_id);
		} catch (err) {
			console.error('❌ Error fetching matches:', err);
			return [];
		} finally {
			isLoadingMatches = false;
		}
	}

	// Connect a schedule to a match
	async function connectScheduleAndMatch(targetSchedule: any, match_id: string) {
		console.log(targetSchedule);
		let newRow = await connectSportScheduleAndSportMatch(
			targetSchedule.$id,
			match_id,
			targetSchedule.team1,
			targetSchedule.team2
		);
		const index = currentFetchMatchSchedule_Raw.findIndex((s: any) => s.$id === targetSchedule.$id);
		if (index !== -1) currentFetchMatchSchedule_Raw[index].matches = newRow.match;
		if (index !== -1) currentFetchMatchSchedule_Raw[index].team1 = newRow.match.team1;
		if (index !== -1) currentFetchMatchSchedule_Raw[index].team2 = newRow.match.team2;

		currentEditing_date = isoStringToDateTime(currentTargetSchedule.datetime).date;
		currentEditing_time = isoStringToDateTime(currentTargetSchedule.datetime).time;
		currentEditing_sport_id =
			currentTargetSchedule.matches && currentTargetSchedule.matches?.sport_id
				? currentTargetSchedule.matches?.sport_id
				: currentTargetSchedule.sport_id;
		currentEditing_type_id =
			currentTargetSchedule.matches && currentTargetSchedule.matches?.type_id
				? currentTargetSchedule.matches?.type_id
				: currentTargetSchedule.type_id;
		currentEditing_team1 =
			currentTargetSchedule.matches && currentTargetSchedule.matches?.team1
				? currentTargetSchedule.matches?.team1
				: currentTargetSchedule.team1;
		currentEditing_team2 =
			currentTargetSchedule.matches && currentTargetSchedule.matches?.team2
				? currentTargetSchedule.matches?.team2
				: currentTargetSchedule.team2;
		console.log(currentTargetSchedule);
	}

	// Disconnect a schedule from a match
	async function disconnectScheduleAndMatch(targetSchedule: any, match_id: string) {
		let newRow = await disconnectSportScheduleAndSportMatch(targetSchedule.$id, match_id);
		const index = currentFetchMatchSchedule_Raw.findIndex((s: any) => s.$id === targetSchedule.$id);
		if (index !== -1) currentFetchMatchSchedule_Raw[index].matches = null;

		currentEditing_date = isoStringToDateTime(currentTargetSchedule.datetime).date;
		currentEditing_time = isoStringToDateTime(currentTargetSchedule.datetime).time;
		currentEditing_sport_id =
			currentTargetSchedule.matches && currentTargetSchedule.matches?.sport_id
				? currentTargetSchedule.matches?.sport_id
				: currentTargetSchedule.sport_id;
		currentEditing_type_id =
			currentTargetSchedule.matches && currentTargetSchedule.matches?.type_id
				? currentTargetSchedule.matches?.type_id
				: currentTargetSchedule.type_id;
		currentEditing_team1 =
			currentTargetSchedule.matches && currentTargetSchedule.matches?.team1
				? currentTargetSchedule.matches?.team1
				: currentTargetSchedule.team1;
		currentEditing_team2 =
			currentTargetSchedule.matches && currentTargetSchedule.matches?.team2
				? currentTargetSchedule.matches?.team2
				: currentTargetSchedule.team2;
		console.log(currentTargetSchedule);
	}

	async function update_match_sport_chedule() {
		let updatedRow = await updateMatchSportSchedule(
			currentTargetSchedule.$id,
			currentEditing_sport_id,
			currentEditing_type_id,
			dateTimeToISOString(currentEditing_date, currentEditing_time),
			currentEditing_team1,
			currentEditing_team2
		);
		const index = currentFetchMatchSchedule_Raw.findIndex((s: any) => s.$id === updatedRow?.$id);
		if (index !== -1) currentFetchMatchSchedule_Raw[index] = updatedRow;
	}

	async function delete_matches(schedule_id: string) {
		await deleteScheduleMatch(schedule_id);
		currentFetchMatchSchedule_Raw = currentFetchMatchSchedule_Raw.filter(
		(s: any) => s.$id !== schedule_id
	);
	}
</script>

<!-- Main content -->
<div class="bg-base-100 min-h-screen p-5 py-8">
	<div class="mx-auto max-w-7xl px-4">
		<!-- View toggle buttons -->
		<div class="flex-wra mb-5 flex w-full flex-row justify-center gap-2.5">
			<button class="btn btn-soft btn-info rounded-4xl" onclick={() => (currentView = 'schedule')}>
				ตารางการแข่งขัน
			</button>
			<button class="btn btn-soft btn-info rounded-4xl" onclick={() => (currentView = 'sport')}>
				กิฬา
			</button>
		</div>
		{#if currentView == 'sport'}
			<!-- Sport view table -->
			<div class="rounded-4xl bg-[var(--menu-background)] p-4">
				<p class="mb-4 text-center text-lg font-semibold">ทีมต่อทีม</p>
				<div class="overflow-x-auto">
					<table
						class="table-sm table w-full transition-all duration-200"
						transition:slide={{ duration: 300 }}
					>
						<thead>
							<tr class="border-base-300">
								<th class="text-xs font-semibold">กิฬา</th>
								<th class="text-xs font-semibold">ประเภทย่อย</th>
								<th class="text-xs font-semibold">รอบ Knockout</th>
								<th class="text-xs font-semibold">รอบคัดเลือก</th>
								<th class="text-xs font-semibold">รอบชนะเลิศ (สายล่าง)</th>
								<th class="text-xs font-semibold">รอบชนะเลิศ (สายบน)</th>
							</tr>
						</thead>
						<tbody>
							{#each Object.keys(data.sportType) as name}
								<tr class="hover:bg-base-200/50 border-base-300 transition-all duration-200">
									<td class="py-3 text-sm font-medium">
										<button
											onclick={() => goto(`/dashboard/admin/competition/${name}`)}
											class="btn relative flex h-1/2 cursor-pointer flex-col place-items-center justify-center gap-1
						rounded-full border-[0.1rem] bg-[var(--dashboard-btn-bg)] p-2 text-[clamp(0.25rem,5vw,1rem)]
						transition-colors duration-200 hover:border-[var(--menu-background)] hover:bg-white hover:text-black"
										>
											{data.allSport[name]}
										</button>
									</td>
									<td class="py-3 text-sm">
										<div class="w-full bg-gray-700 py-[0.025rem]"></div>
									</td>
									<td class="py-3 text-sm">
										<div class="w-full bg-gray-700 py-[0.025rem]"></div>
									</td>
									<td class="py-3 text-sm">
										<div class="w-full bg-gray-700 py-[0.025rem]"></div>
									</td>
									<td class="py-3 text-sm">
										<div class="w-full bg-gray-700 py-[0.025rem]"></div>
									</td>
									<td class="py-3 text-sm">
										<div class="w-full bg-gray-700 py-[0.025rem]"></div>
									</td>
								</tr>
								{#each data.sportType[name] as type}
									<tr class="hover:bg-base-200/50 border-base-300 transition-all duration-200">
										<td class="py-3 text-sm font-medium"> </td>
										<td class="py-3 text-sm">
											{data.allSportType[type]}
										</td>
										<td class="py-3 text-sm">
											<div
												class="bg- rounded-4xl border-2 border-emerald-500 text-center text-emerald-500"
											>
												เสร็จสิ้น
											</div>
										</td>
										<td class="py-3 text-sm">
											<div class="rounded-4xl border-2 border-amber-300 text-center text-amber-300">
												จัดตารางแล้ว
											</div>
										</td>
										<td class="py-3 text-sm">
											<div class="text-gray-500">ยังไม่ได้จัดการ</div>
										</td>
										<td class="py-3 text-sm">
											<div class="text-gray-500">ยังไม่ได้จัดการ</div>
										</td>
									</tr>
								{/each}
								<tr class=" border-base-300 transition-all duration-200">
									<td class="py-3 text-sm"></td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</div>
		{:else}
			<!-- Schedule view -->
			<div class="rounded-4xl bg-[var(--menu-background)] p-4">
				<div class="mb-6 text-center">
					<h2 class="mb-2 text-3xl font-bold">ตาราง</h2>
				</div>

				<!-- Date filter inputs -->
				<div class="flex flex-row flex-wrap items-center justify-center gap-5 px-5 text-center">
					<div class="flex flex-row items-center gap-5">
						<div class="">ตั้งแต่วันที่</div>
						<input
							bind:value={startDate}
							class="rounded-full border p-3"
							type="date"
							id="start"
							name="trip-start"
						/>
					</div>
					<div class="flex flex-row items-center gap-5">
						<div class="">ถึง</div>
						<input
							bind:value={endDate}
							class="rounded-full border p-3"
							type="date"
							id="start"
							name="trip-start"
						/>
					</div>
					<button
						class="btn btn-soft btn-success rounded-full"
						onclick={async () => {
							if (startDate == '' || endDate == '') {
								invalidDateField = true;
								return;
							} else {
								invalidDateField = false;
								currentFetchMatchSchedule_Raw = await getSpecificMatchesByDate(startDate, endDate);
							}
						}}>ค้นหา</button
					>
				</div>

				{#if invalidDateField}
					<div class="text-error text-center">กรุณากรอกข้อมูลให้ครบ</div>
				{/if}
				<div class="mb-16"></div>
				<!-- Sport and type filters -->
				<div
					class="mb-3 flex flex-row flex-wrap items-center justify-center gap-5 px-5 text-center"
				>
					<div class="flex flex-row items-center gap-5">
						<div class="">กิฬา</div>
						<select bind:value={currentSport} class="select select-bordered w-full">
							<option value="all">ทั้งหมด</option>
							{#each Object.keys(data.sportType) as name}
								<option value={name}>{data.allSport[name]}</option>
							{/each}
						</select>
					</div>
					<div class="flex flex-row items-center gap-5">
						<div class="">ประเภทย่อย</div>
						<select bind:value={currentSportType} class="select select-bordered w-full">
							<option value="all">ทั้งหมด</option>
							{#each data.sportType[currentSport] as type}
								<option value={type}>{data.allSportType[type]}</option>
							{/each}
						</select>
					</div>
				</div>
				{#if isLoadingSchedule}
					<!-- Loading skeleton -->
					<div class="mb-4 flex justify-center gap-4">
						<div class="flex w-52 flex-col gap-4">
							<div class="skeleton h-32 w-full"></div>
							<div class="skeleton h-4 w-28"></div>
							<div class="skeleton h-4 w-full"></div>
							<div class="skeleton h-4 w-full"></div>
						</div>
						<div class="flex w-52 flex-col gap-4">
							<div class="skeleton h-32 w-full"></div>
							<div class="skeleton h-4 w-28"></div>
							<div class="skeleton h-4 w-full"></div>
							<div class="skeleton h-4 w-full"></div>
						</div>
					</div>
				{:else}
					<!-- Match schedule table grouped by date -->
					{#each Object.keys(filteredMatches) as date}
						<div class="border-base-300 mb-5 overflow-hidden rounded-xl border">
							<button
								class="bg-base-300 flex w-full items-center justify-between px-4 py-2 font-bold"
								onclick={() => {
									openGroups[date] = !openGroups[date];
								}}
							>
								<span>{isoStringToThaiDateAndTime(dateTimeToISOString(date, '00:00')).date}</span>
								<span>{openGroups[date] ? '▲' : '▼'}</span>
							</button>
							{#if openGroups[date]}
								<div class="bg-base-300 overflow-x-auto" transition:slide>
									<div class="mb-4 rounded-b-3xl p-4">
										<table class="table w-full">
											<thead class="bg-base-300">
												<tr>
													<th
														class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
														>กิฬา</th
													>
													<th
														class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
														>ประเภท</th
													>
													<th
														class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
														>เวลา</th
													>
													<th
														class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
														>ทีม</th
													>
													<th
														class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
														>คะแนน</th
													>
													<th
														class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
														>สถานะ</th
													>
													<th
														class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
														>การตัดสิน</th
													>
													<th
														class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
														>ลงคะแนน</th
													>
												</tr>
											</thead>
											<tbody class="divide-base-300 divide-y">
												{#each filteredMatches[date] as match}
													{@const team1 =
														match.matches && match.matches?.team1
															? match.matches.team1
															: match.team1}

													{@const team2 =
														match.matches && match.matches?.team2
															? match.matches.team2
															: match.team2}
													{@const team1_score =
														match.matches && match.matches?.team1_score
															? match.matches.team1_score
															: match.team1_score}
													{@const team2_score =
														match.matches && match.matches?.team2_score
															? match.matches.team2_score
															: match.team2_score}
													<tr class="hover:bg-base-300">
														<td class=" py-4 text-sm font-medium whitespace-nowrap"
															>{data.allSport[match.sport_id]}</td
														>
														<td class=" py-4 text-sm font-medium whitespace-nowrap"
															>{data.allSportType[match.type_id]}</td
														>
														<td class=" py-4 text-sm font-medium whitespace-nowrap"
															>{isoStringToThaiDateAndTime(match.datetime).time} น.</td
														>
														<td class=" py-4 text-sm font-medium whitespace-nowrap">
															<div class="flex flex-row">
																<div class="flex items-center gap-2">
																	<span
																		class={`badge ${gradientClasses[team1]} aspect-square w-1/4 rounded-4xl text-lg font-bold text-white`}
																	></span>
																	<span class="w-3/4 text-[1rem] font-bold text-white"
																		>{colorThaiName[team1]}</span
																	>
																</div>
																<span class="w-1/12 text-[1rem] font-bold text-white"></span>
																<span class="w-1/12 text-[1rem] font-bold text-white">-</span>
																<div class="flex items-center gap-2">
																	<span
																		class={`badge ${gradientClasses[team2]} aspect-square w-1/4 rounded-4xl text-lg font-bold text-white`}
																	></span>
																	<span class="w-3/4 text-[1rem] font-bold text-white"
																		>{colorThaiName[team2]}</span
																	>
																</div>
															</div>
														</td>
														<td class=" py-4 text-sm font-medium whitespace-nowrap"
															>{team1_score} - {team2_score}</td
														>
														<td class=" px-6 py-4 font-medium whitespace-nowrap">
															{#if match.isEnded == true}
																<div class="text-success text-sm font-medium">เสร็จสิ้น</div>
															{:else if !match.matches?.$id}
																<div class="text-sm font-medium text-gray-700">
																	ยังไม่ได้เชื่อมต่อ
																</div>
															{:else}
																<div class="text-info text-sm font-medium">เชื่อมต่อแล้ว</div>
															{/if}
														</td>
														<td class=" py-4 text-sm font-medium whitespace-nowrap">
															<button
																class="btn btn-soft btn-info"
																onclick={() => {
																	currentTargetSchedule = match;
																	isConnectScheduleModal = true;
																	console.log(currentTargetSchedule);
																}}>จัดการ</button
															>
														</td>
														<td class=" py-4 text-sm font-medium whitespace-nowrap">
															{#if !match.isEnded}
																<button
																	class="btn btn-soft btn-success"
																	disabled={(match.matches?.team1 == 'TBD' &&
																		match.matches?.team2 == 'TBD') ||
																		((match.team1 == 'TBD' || match.team2 == 'TBD') &&
																			!match.matches)}
																	onclick={() => {
																		console.log(match);
																		openScoreModal(match);
																	}}
																>
																	บันทึกคะแนน
																</button>
															{:else}
																<button
																	class="btn btn-soft btn-warning"
																	disabled={(match.matches?.team1 == 'TBD' &&
																		match.matches?.team2 == 'TBD') ||
																		((match.team1 == 'TBD' || match.team2 == 'TBD') &&
																			!match.matches)}
																	onclick={() => {
																		openScoreModal(match);
																	}}
																>
																	แก้ไขคะแนน
																</button>
															{/if}
														</td>
													</tr>
												{/each}
											</tbody>
										</table>
									</div>
									<div class="mb-4 flex items-center justify-center">
										<button
											class="btn btn-soft btn-success w-3/4 rounded-full"
											onclick={() => {
												isInsertScheduleModal = !isInsertScheduleModal;
												scheduleModalCurrentDate = date;
											}}>เพิ่ม</button
										>
									</div>
								</div>
							{/if}
						</div>
					{/each}
				{/if}
				<button
					class="btn btn-soft btn-success w-full rounded-4xl"
					onclick={() => (isInsertScheduleModal = !isInsertScheduleModal)}>เพิ่ม</button
				>
			</div>
		{/if}
	</div>
</div>

<!-- Insert Schedule Modal -->
{#if isInsertScheduleModal}
	<div class="modal modal-open">
		<div class="modal-box overflow-auto rounded-2xl bg-[var(--menu-background)]">
			<div class="flex flex-row items-center justify-between">
				<h2 class="text-base-content m-6 mb-6 flex items-center gap-3 text-2xl font-bold">
					<svg
						class="text-base-content/70 h-6 w-6"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
						></path>
					</svg>
					สร้างตารางเวลา
				</h2>
				<button
					class="btn btn-error btn-soft"
					onclick={() => {
						closeInsertScheduleModal();
					}}>ปิด</button
				>
			</div>
			<button
				class="btn btn-soft btn-warning"
				onclick={() => {
					scheduleModalCurrentTeam1 = 'TBD';
					scheduleModalCurrentTeam2 = 'TBD';
					isScheduleModalMatchBased = false;
				}}>สร้างตารางเวลาเปล่า</button
			>
			<div class="mb-3"></div>
			<button
				class="btn btn-soft btn-warning"
				onclick={() => {
					isScheduleModalMatchBased = true;
					scheduleModalCurrentSport = '';
					scheduleModalCurrentType = '';
					scheduleModalCurrentTeam1 = 'TBD';
					scheduleModalCurrentTeam2 = 'TBD';
				}}>สร้างตารางเวลาจากแมตช์</button
			>
			<div class="mb-3"></div>
			<div
				class="border-base-300 mb-6 rounded-4xl border bg-[var(--dashboard_admin_sport-bg)] p-10"
			>
				<h3 class="text-base-content mb-4 text-lg font-semibold">
					{#if !isScheduleModalMatchBased}
						เพิ่มตารางเวลาเปล่า
					{:else}
						เพิ่มตารางจากแมตช์
					{/if}
				</h3>
				<div class="space-y-4">
					<!-- Sport and type selection -->
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
						<div>
							<label class="text-base-content/80 mb-2 block text-sm font-medium">ชนิดกิฬา</label>
							<div class="">
								<select
									bind:value={scheduleModalCurrentSport}
									disabled={isScheduleModalMatchBased}
									class="select select-bordered w-full overflow-y-auto"
								>
									{#each Object.keys(data.sportType) as sport}
										<option value={sport}>{data.allSport[sport]}</option>
									{:else}
										<option disabled>No sports available</option>
									{/each}
								</select>
								{#if invalidFields.sport}
									<p class="text-sm text-red-500">กรุณากรอกชนิดกิฬา</p>
								{/if}
							</div>
						</div>
						<div>
							<label class="text-base-content/80 mb-2 block text-sm font-medium">ประเภทย่อย</label>
							<select
								disabled={isScheduleModalMatchBased}
								bind:value={scheduleModalCurrentType}
								class="select select-bordered w-full"
							>
								{#each data.sportType[scheduleModalCurrentSport] as type}
									<option value={type}>{data.allSportType[type]}</option>
								{:else}
									<option disabled>No sports available</option>
								{/each}
							</select>
							{#if invalidFields.type}
								<p class="text-sm text-red-500">กรุณากรอกประเภทย่อยกิฬา</p>
							{/if}
						</div>
					</div>
					<label class="text-base-content/80 mb-2 block pb-8 text-sm font-medium"
						>หากไม่พบกิฬาที่ต้องการสามารถไปเพิ่มได้ที่หมวด "ตั้งค่ากิฬา"</label
					>
					{#if isScheduleModalMatchBased}
						<!-- Match ID input for match-based schedule -->
						<div>
							<label class="text-base-content/80 mb-2 block text-sm font-medium"
								>ไอดีของการแข่งขัน (ไม่จำเป็นต้องใส่หากต้องการสร้างตารางเวลาแบบเปล่า)</label
							>
							<div class="flex flex-row gap-3">
								<input
									bind:value={scheduleModalCurrentMatch_Id}
									class="input input-bordered w-full flex-2 gap-3"
								/>
								<button
									class="btn btn-soft btn-info flex-1"
									onclick={async () => {
										let matchRow = await getMatchById(scheduleModalCurrentMatch_Id);
										scheduleModalCurrentSport = matchRow.sport_id;
										scheduleModalCurrentType = matchRow.type_id;
										scheduleModalCurrentTeam1 = matchRow.team1;
										scheduleModalCurrentTeam2 = matchRow.team2;
									}}>ดึงข้อมูล</button
								>
							</div>
						</div>
					{/if}
					<div class="pb-8"></div>
					<!-- Date and time inputs -->
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
						<div>
							<label class="text-base-content/80 mb-2 block text-sm font-medium"
								>{$t('event.date')}</label
							>
							<input
								bind:value={scheduleModalCurrentDate}
								type="date"
								class="input input-bordered w-full"
							/>
							{#if invalidFields.date}
								<p class="text-sm text-red-500">กรุณากรอกวันที่เริ่มการแข่งขัน</p>
							{/if}
						</div>
						<div>
							<label class="text-base-content/80 mb-2 block text-sm font-medium"
								>{$t('event.start_time')}</label
							>
							<input
								bind:value={scheduleModalCurrentTime}
								type="time"
								class="input input-bordered w-full"
							/>
							{#if invalidFields.time}
								<p class="text-sm text-red-500">กรุณากรอกเวลาเริ่มการแข่งขัน</p>
							{/if}
						</div>
					</div>
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
						<div></div>
					</div>
					<!-- Team selection -->
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
						<div>
							<label class="text-base-content/80 mb-2 block text-sm font-medium">Team1</label>
							<select
								bind:value={scheduleModalCurrentTeam1}
								disabled={isScheduleModalMatchBased}
								class="select select-bordered w-full"
							>
								{#each ColorNames as name}
									<option value={name}>{colorThaiName[name]}</option>
								{:else}
									<option disabled>No sports available</option>
								{/each}
							</select>
						</div>
						<div>
							<label class="text-base-content/80 mb-2 block text-sm font-medium">Team2</label>
							<select
								bind:value={scheduleModalCurrentTeam2}
								disabled={isScheduleModalMatchBased}
								class="select select-bordered w-full"
							>
								{#each ColorNames as name}
									<option value={name}>{colorThaiName[name]}</option>
								{:else}
									<option disabled>No sports available</option>
								{/each}
							</select>
						</div>
						{#if invalidFields.match_based_no_team}
							<p class="text-sm text-red-500">
								พบเลขไอดี แต่ไม่พบการใส่ทีม 1 และทีม 2 ที่ถูกต้อง กรุณากดปุ่ม "ดึงข้อมูล"
								ข้างช่องสำหรับกรอกไอดีการแข่งขัน เพื่อความถูกต้อง
							</p>
						{/if}
					</div>
					<button
						class="btn btn-soft btn-success w-full"
						onclick={() => {
							addNewSchedule(
								scheduleModalCurrentSport,
								scheduleModalCurrentType,
								scheduleModalCurrentDate,
								scheduleModalCurrentTime,
								scheduleModalCurrentTeam1,
								scheduleModalCurrentTeam2,
								scheduleModalCurrentMatch_Id
							);
						}}
					>
						{#if !isScheduleModalMatchBased}
							สร้างตารางเวลาเปล่า
						{:else}
							สร้างตารางจากแมตช์
						{/if}
					</button>
				</div>
			</div>
		</div>
	</div>
{/if}

<!-- Connect Schedule Modal -->
{#if isConnectScheduleModal}
	{@const isConnect = currentTargetSchedule.matches ? true : false}
	<div class="modal modal-open">
		<div class="modal-box rounded-2xl bg-[var(--menu-background)]">
			<div class="flex flex-row items-center justify-between">
				<h2 class="text-base-content m-6 mb-6 flex items-center gap-3 text-2xl font-bold">
					<svg
						class="text-base-content/70 h-6 w-6"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
						></path>
					</svg>
					จัดการตารางเวลา
				</h2>
				<button
					class="btn btn-info btn-soft"
					onclick={() => {
						closeConnectScheduleModal();
					}}>ย้อนกลับ</button
				>
			</div>
			<div class="mb-3"></div>
			<div class="border-base-300 border-base-300 mb-6 rounded-4xl border p-6">
				<h3 class="text-base-content mb-4 text-lg font-semibold whitespace-pre-line">
					{`${isoStringToThaiDateAndTime(currentTargetSchedule.datetime).date} ${isoStringToThaiDateAndTime(currentTargetSchedule.datetime).time} น.\n(${data.allSport[currentTargetSchedule.sport_id]} - ${data.allSportType[currentTargetSchedule.type_id]})`}
				</h3>
				<button
					class="btn btn-soft btn-success mb-3 w-full rounded-full"
					disabled={currentTargetSchedule.matches?.$id}
					onclick={async () => {
						currentFetchMatchesFromSportAndType_Raw = await get_matches_from_sport_and_type(
							currentTargetSchedule.sport_id,
							currentTargetSchedule.type_id
						);
						console.log(currentFetchMatchesFromSportAndType_Raw);
					}}>เชื่อมต่อเข้ากับการแข่งขัน</button
				>
				{#if !currentTargetSchedule.matches?.$id}
					<div class="mb-3 overflow-x-auto whitespace-nowrap" transition:slide>
						<div class="mb-4 rounded-b-3xl p-4">
							{#if isLoadingMatches}
								<div class="mb-4 flex w-52 flex-col gap-4">
									<div class="skeleton h-32 w-full"></div>
									<div class="skeleton h-4 w-28"></div>
									<div class="skeleton h-4 w-full"></div>
									<div class="skeleton h-4 w-full"></div>
								</div>
							{:else if currentFetchMatchesFromSportAndType_Raw.length != 0}
								<p class="mb-4 text-center text-lg font-semibold">
									{data.allSport[currentTargetSchedule.sport_id]} ({data.allSportType[
										currentTargetSchedule.type_id
									]})
								</p>
								<table class="border-base-300 table w-max min-w-full">
									<thead class="bg-base-300">
										<tr>
											<th
												class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
												>ทีม</th
											>
											<th
												class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
												>รอบ</th
											>
											<th
												class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
												>คำสั่ง</th
											>
										</tr>
									</thead>
									<tbody class="divide-base-300 divide-y">
										{#each currentFetchMatchesFromSportAndType_Raw as match}
											<tr class="hover:bg-base-300">
												<td class="border-base-300 py-4 text-sm font-medium whitespace-nowrap">
													<div class="flex flex-row">
														<div class="flex items-center gap-2">
															<span
																class={`badge ${gradientClasses[match.team1]} aspect-square w-1/4 rounded-4xl text-lg font-bold text-white`}
															></span>
															<span class="w-3/4 text-[1rem] font-bold text-white"
																>{colorThaiName[match.team1]}</span
															>
														</div>
														<span class="w-1/12 text-[1rem] font-bold text-white"></span>
														<span class="w-1/12 text-[1rem] font-bold text-white">-</span>
														<div class="flex items-center gap-2">
															<span
																class={`badge ${gradientClasses[match.team2]} aspect-square w-1/4 rounded-4xl text-lg font-bold text-white`}
															></span>
															<span class="w-3/4 text-[1rem] font-bold text-white"
																>{colorThaiName[match.team2]}</span
															>
														</div>
													</div>
												</td>
												<td class="py-4 text-sm font-medium whitespace-nowrap"
													>{match.match_type}</td
												>
												<td class="py-4 text-sm font-medium whitespace-nowrap">
													<button
														class="btn btn-soft btn-info"
														disabled={match.schedules}
														onclick={() =>
															connectScheduleAndMatch(currentTargetSchedule, match.$id)}
													>
														{#if !match.schedules}
															เชื่อมต่อ
														{:else}
															เชื่อมต่อแล้ว
														{/if}
													</button>
												</td>
											</tr>
										{/each}
									</tbody>
								</table>
							{:else}
								<div class="text text-warning">
									ไม่พบการแข่งขัน หรือยังไม่ได้กดปุ่ม "เชื่อมต่อการแข่งขัน"
								</div>
							{/if}
						</div>
					</div>
				{:else}
					<button
						class="btn btn-soft btn-error w-full rounded-full"
						onclick={() =>
							disconnectScheduleAndMatch(currentTargetSchedule, currentTargetSchedule.matches.$id)}
					>
						ยกเลิกการเชื่อมต่อ
					</button>
				{/if}
			</div>
			<div class="mb-3"></div>
			<button
				class="btn btn-soft btn-info mb-4 w-full"
				onclick={() => {
					isEditing = !isEditing;
					currentEditing_date = isoStringToDateTime(currentTargetSchedule.datetime).date;
					currentEditing_time = isoStringToDateTime(currentTargetSchedule.datetime).time;
					currentEditing_sport_id =
						currentTargetSchedule.matches && currentTargetSchedule.matches?.sport_id
							? currentTargetSchedule.matches?.sport_id
							: currentTargetSchedule.sport_id;
					currentEditing_type_id =
						currentTargetSchedule.matches && currentTargetSchedule.matches?.type_id
							? currentTargetSchedule.matches?.type_id
							: currentTargetSchedule.type_id;
					currentEditing_team1 =
						currentTargetSchedule.matches && currentTargetSchedule.matches?.team1
							? currentTargetSchedule.matches?.team1
							: currentTargetSchedule.team1;
					currentEditing_team2 =
						currentTargetSchedule.matches && currentTargetSchedule.matches?.team2
							? currentTargetSchedule.matches?.team2
							: currentTargetSchedule.team2;
					console.log(currentTargetSchedule);
				}}>แก้ไขตารางเวลา</button
			>
			{#if isEditing}
				<div
					class="border-base-300 mb-6 rounded-4xl border bg-[var(--dashboard_admin_sport-bg)] p-10"
					transition:slide={{ duration: 300 }}
				>
					<div class="space-y-4">
						<!-- Sport and type selection -->
						<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
							<div>
								<label class="text-base-content/80 mb-2 block text-sm font-medium">ชนิดกิฬา</label>
								<div class="">
									<select
										bind:value={currentEditing_sport_id}
										disabled={isConnect}
										class="select select-bordered w-full overflow-y-auto"
									>
										{#each Object.keys(data.sportType) as sport}
											<option value={sport}>{data.allSport[sport]}</option>
										{:else}
											<option disabled>No sports available</option>
										{/each}
									</select>
									{#if invalidFields.sport}
										<p class="text-sm text-red-500">กรุณากรอกชนิดกิฬา</p>
									{/if}
								</div>
							</div>
							<div>
								<label class="text-base-content/80 mb-2 block text-sm font-medium">ประเภทย่อย</label
								>
								<select
									disabled={isConnect}
									bind:value={currentEditing_type_id}
									class="select select-bordered w-full"
								>
									{#each data.sportType[currentEditing_sport_id] as type}
										<option value={type}>{data.allSportType[type]}</option>
									{:else}
										<option disabled>No sports available</option>
									{/each}
								</select>
								{#if invalidFields.type}
									<p class="text-sm text-red-500">กรุณากรอกประเภทย่อยกิฬา</p>
								{/if}
							</div>
						</div>
						{#if isConnect}
							<label class="text-warning mb-2 block pb-8 text-sm font-medium"
								>ไม่สามารถตั้งค่าชนิดและประเภทย่อยของกิฬาได้เนื่องจากตารางเวลานี้กำลังถูกเชื่อมต่ออยู่</label
							>
						{:else}
							<label class="text-base-content/80 mb-2 block pb-8 text-sm font-medium"
								>หากไม่พบกิฬาที่ต้องการสามารถไปเพิ่มได้ที่หมวด "ตั้งค่ากิฬา"</label
							>
						{/if}
						<!-- Date and time inputs -->
						<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
							<div>
								<label class="text-base-content/80 mb-2 block text-sm font-medium"
									>{$t('event.date')}</label
								>
								<input
									bind:value={currentEditing_date}
									type="date"
									class="input input-bordered w-full"
								/>
								{#if invalidFields.date}
									<p class="text-sm text-red-500">กรุณากรอกวันที่เริ่มการแข่งขัน</p>
								{/if}
							</div>
							<div>
								<label class="text-base-content/80 mb-2 block text-sm font-medium"
									>{$t('event.start_time')}</label
								>
								<input
									bind:value={currentEditing_time}
									type="time"
									class="input input-bordered w-full"
								/>
								{#if invalidFields.time}
									<p class="text-sm text-red-500">กรุณากรอกเวลาเริ่มการแข่งขัน</p>
								{/if}
							</div>
						</div>
						<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
							<div></div>
						</div>
						<!-- Team selection -->
						<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
							<div>
								<label class="text-base-content/80 mb-2 block text-sm font-medium">Team1</label>
								<select
									bind:value={currentEditing_team1}
									disabled={isConnect}
									class="select select-bordered w-full"
								>
									{#each ColorNames as name}
										<option value={name}>{colorThaiName[name]}</option>
									{:else}
										<option disabled>No sports available</option>
									{/each}
								</select>
							</div>
							<div>
								<label class="text-base-content/80 mb-2 block text-sm font-medium">Team2</label>
								<select
									bind:value={currentEditing_team2}
									disabled={isConnect}
									class="select select-bordered w-full"
								>
									{#each ColorNames as name}
										<option value={name}>{colorThaiName[name]}</option>
									{:else}
										<option disabled>No sports available</option>
									{/each}
								</select>
							</div>

							{#if invalidFields.match_based_no_team}
								<p class="text-sm text-red-500">
									พบเลขไอดี แต่ไม่พบการใส่ทีม 1 และทีม 2 ที่ถูกต้อง กรุณากดปุ่ม "ดึงข้อมูล"
									ข้างช่องสำหรับกรอกไอดีการแข่งขัน เพื่อความถูกต้อง
								</p>
							{/if}
						</div>
						{#if isConnect}
							<label class="text-warning mb-2 block pb-8 text-sm font-medium"
								>ไม่สามารถตั้งค่าทีมที่ 1 และทีมที่ 2 ได้เนื่องจากตารางเวลานี้กำลังถูกเชื่อมต่ออยู่</label
							>
						{:else}
							<label class="text-base-content/80 mb-2 block pb-8 text-sm font-medium"
								>หากไม่พบกิฬาที่ต้องการสามารถไปเพิ่มได้ที่หมวด "ตั้งค่ากิฬา"</label
							>
						{/if}
						<button
							class="btn btn-soft btn-success w-full"
							onclick={() => {
								update_match_sport_chedule();
								isEditing = false;
							}}
						>
							บันทึกการแก้ไข
						</button>
					</div>
				</div>
			{/if}

			<button
				class={`btn btn-soft ${isMatchDeleteConfirm ? 'btn-warning' : 'btn-error'} ease-in-out" mb-1 w-full rounded-2xl transition duration-300`}
				onclick={() => (isMatchDeleteConfirm = !isMatchDeleteConfirm)}
				>{#if !isMatchDeleteConfirm}
					ลบตารางเวลา
				{:else}
					ยกเลิกการลบตารางเวลา
				{/if}</button
			>
			{#if isMatchDeleteConfirm}
				<button
					class="btn btn-soft btn-error w-full rounded-2xl"
					onclick={() => {
						delete_matches(currentTargetSchedule.$id)
					}}
					transition:slide={{ duration: 300 }}>ยืนยันการลบตารางเวลา</button
				>
			{/if}
		</div>
	</div>
{/if}

<!-- Connect Schedule Modal -->
{#if isShowScoreModal}
	{@const isConnect = currentTargetScoreSchedule.matches ? true : false}
	{@const team1 =
		isConnect && currentTargetScoreSchedule.matches?.team1
			? currentTargetScoreSchedule.matches?.team1
			: currentTargetScoreSchedule.team1}
	{@const team2 =
		isConnect && currentTargetScoreSchedule.matches?.team2
			? currentTargetScoreSchedule.matches?.team2
			: currentTargetScoreSchedule.team2}
	<div class="modal modal-open">
		<div class="modal-box rounded-2xl bg-[var(--menu-background)]">
			<div class="flex flex-row items-center justify-between">
				<h2 class="text-base-content m-3 mb-3 flex items-center gap-3 text-2xl font-bold">
					<svg
						class="text-base-content/70 h-6 w-6"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
						></path>
					</svg>
					จัดการคะแนน
				</h2>
				<button
					class="btn btn-info btn-soft"
					onclick={() => {
						closeScoreModal();
					}}>ย้อนกลับ</button
				>
			</div>
			<div class="mb-2"></div>
			<div class="border-base-300 border-base-300 mb-4 rounded-4xl border p-6">
				<h3 class="text-base-content mb-10 text-lg font-semibold whitespace-pre-line">
					{`${isoStringToThaiDateAndTime(currentTargetScoreSchedule.datetime).date} ${isoStringToThaiDateAndTime(currentTargetScoreSchedule.datetime).time} น.\n(${data.allSport[currentTargetScoreSchedule.sport_id]} - ${data.allSportType[currentTargetScoreSchedule.type_id]})`}
				</h3>
				<div class="mb-5 flex justify-between">
					<div class="flex items-center gap-2">
						<span
							class={`badge ${gradientClasses[team1]} aspect-square w-1/4 rounded-4xl text-lg font-bold text-white`}
						></span>
						<span class="w-3/4 text-[1rem] font-bold text-white">{colorThaiName[team1]}</span>
					</div>
					<div class="flex items-center gap-2">
						<input
							type="text"
							bind:value={currentTeam1Score}
							placeholder="คะแนนทีม '{colorThaiName[team1]}'"
							class="input"
						/>
					</div>
					<div class="flex items-center gap-2">
						<span class="w-3/4 text-[1rem] font-bold text-white">คะแนน</span>
					</div>
				</div>
				<div class="flex justify-between">
					<div class="flex items-center gap-2">
						<span
							class={`badge ${gradientClasses[team2]} aspect-square w-1/4 rounded-4xl text-lg font-bold text-white`}
						></span>
						<span class="w-3/4 text-[1rem] font-bold text-white">{colorThaiName[team2]}</span>
					</div>
					<div class="flex items-center gap-2">
						<input
							type="text"
							bind:value={currentTeam2Score}
							placeholder="คะแนนทีม '{colorThaiName[team2]}'"
							class="input"
						/>
					</div>
					<div class="flex items-center gap-2">
						<span class="w-3/4 text-[1rem] font-bold text-white">คะแนน</span>
					</div>
				</div>
				<div class="mb-4"></div>
				<div class="flex items-center justify-center">
					<button
						class="btn btn-soft btn-info w-3/4 rounded-4xl"
						onclick={() => {
							console.log(currentTargetScoreSchedule.matches);
							if (currentTeam1Score > currentTeam2Score) {
								currentWinner = currentTargetScoreSchedule.matches?.team1;
								currentLoser = currentTargetScoreSchedule.matches?.team2;
								currentWinnerScore = currentTeam1Score;
								currentLoserScore = currentTeam2Score;
							} else if (currentTeam1Score < currentTeam2Score) {
								currentWinner = currentTargetScoreSchedule.matches?.team2;
								currentLoser = currentTargetScoreSchedule.matches?.team1;
								currentWinnerScore = currentTeam2Score;
								currentLoserScore = currentTeam1Score;
							} else {
								isScoreDraw = true;
							}
							isSummary = true;
						}}>สรุปผล</button
					>
				</div>
				<div class="mb-4"></div>
				{#if isSummary}
					<div class="">
						{#if !isConnect}
							<div class="text-warning">
								เนื่องจากท่านยังไม่ได้เชื่อมต่อตารางเวลานี้กับการแข่งขันใด ๆ
								หากกดบันทึกผลแล้วจะเป็นการบันทึกผลแบบไม่ได้เชื่อมต่อ
								ซึ่งจะไม่ถูกนำไปใช้งานในระบบคำนวนคะแนน หากท่านต้องการให้ระบบคำนวนคะแนนให้ด้วย
								กรุณาเชื่อมต่อการแข่งขันก่อนกด "บันทึกคะแนน"
							</div>
						{:else if currentTargetScoreSchedule.matches?.match_type == 'knockout'}
							{#if !isScoreDraw}
								<span
									class="badge {gradientClasses[
										currentWinner
									]} text-sm font-bold text-red-50 shadow-sm">{colorThaiName[currentWinner]}</span
								>
								<div class="">
									ชนะการแข่งขัน ด้วยคะแนน {currentWinnerScore} - {currentLoserScore} (ได้รับ 3 แต้ม ในรอบ
									Knockout)
								</div>
							{:else}
								<span
									class="badge {gradientClasses[
										currentTargetScoreSchedule.matches?.team1
									]} text-sm font-bold text-red-50 shadow-sm"
									>{colorThaiName[currentTargetScoreSchedule.matches?.team1]}</span
								>
								<div class="">
									เสมอด้วยคะแนน {currentTeam1Score} - {currentTeam2Score} (ได้รับ 1 แต้ม ในรอบ Knockout)
								</div>
								<span
									class="badge {gradientClasses[
										currentTargetScoreSchedule.matches?.team2
									]} text-sm font-bold text-red-50 shadow-sm"
									>{colorThaiName[currentTargetScoreSchedule.matches?.team2]}</span
								>
								<div class="">
									เสมอด้วยคะแนน {currentTeam1Score} - {currentTeam2Score} (ได้รับ 1 แต้ม ในรอบ Knockout)
								</div>
							{/if}
						{/if}
					</div>
				{/if}
			</div>
			<div class="mb-3"></div>
			<button
				class="btn btn-soft btn-success w-full"
				onclick={() => {
					if (isConnect) {
						updateScoreKnockoutScoreWithMatchIdAndScheduleId(
							currentTargetScoreSchedule.matches?.$id,
							currentTargetScoreSchedule.$id,
							currentTeam1Score.toString(),
							currentTeam2Score.toString()
						);
						if (!isScoreDraw) {
							if (currentTeam1Score > currentTeam2Score) {
								updateScoreGroupStageScore(
									currentTargetScoreSchedule.sport_id,
									currentTargetScoreSchedule.type_id,
									currentTargetScoreSchedule.matches?.team1,
									'increment',
									'win',
									3
								);
							} else if (currentTeam1Score < currentTeam2Score) {
								updateScoreGroupStageScore(
									currentTargetScoreSchedule.sport_id,
									currentTargetScoreSchedule.type_id,
									currentTargetScoreSchedule.matches?.team2,
									'increment',
									'win',
									3
								);
							}
						} else {
							updateScoreGroupStageScore(
								currentTargetScoreSchedule.sport_id,
								currentTargetScoreSchedule.type_id,
								currentTargetScoreSchedule.matches?.team1,
								'increment',
								'draw',
								1
							);
							updateScoreGroupStageScore(
								currentTargetScoreSchedule.sport_id,
								currentTargetScoreSchedule.type_id,
								currentTargetScoreSchedule.matches?.team2,
								'increment',
								'draw',
								1
							);
						}
					} else {
						updateScoreKnockoutScoreWithMatchIdAndScheduleId(
							'',
							currentTargetScoreSchedule.$id,
							currentTeam1Score.toString(),
							currentTeam2Score.toString()
						);
					}
					console.log(currentTargetScoreSchedule);
				}}>บันทึกคะแนน</button
			>
		</div>
	</div>
{/if}

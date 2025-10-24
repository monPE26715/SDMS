<script lang="ts">
	import { goto } from '$app/navigation';
	import { slide } from 'svelte/transition';
	import { t } from '$lib/i18n';
	import type { PageData } from './$types';
	import ScheduleOverviewCard from '$cmp/ScheduleOverviewCard.svelte';
	import { ColorNames, colorThaiName } from '$lib/types/types';
	import {
	dateTimeToISOString,
	formatThaiDate,
		getAllMatches,
		getAllMatchSchedule,
		insertMatchSchedule,
		insertNewMatch,
		isoStringToDateTime,
		isoStringToThaiDateAndTime,
		randomId
	} from '$lib/utils';
	import { logout } from '$lib/appwrite';
	import { derived } from 'svelte/store';
	import { sports_type } from '$lib/stores';

	let currentSport = $state('all');
	let currentSportType = $state('all');
	let startDate = $state('');
	let endDate = $state('');
	let invalidDateField = $state(false);

	let isInsertScheduleModal = $state(false);
	let scheduleModalCurrentSport = $state('');
	let scheduleModalCurrentType = $state('');
	let scheduleModalCurrentDate = $state('');
	let scheduleModalCurrentTime = $state('');
	let scheduleModalCurrentMatch_Id = $state('');
	let scheduleModalCurrentTeam1 = $state('TBD');
	let scheduleModalCurrentTeam2 = $state('TBD');
	let isScheduleModalMatchBased = $state(false);

	let openGroups: Record<string, boolean> = $state({});

	let currentFetchMatchSchedule_Raw: any = $state([]);
	let filteredMatches = $derived.by(() => {
		let filtered = [];

		// 1️⃣ Apply filters by sport and type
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

		// 2️⃣ Sort by datetime
		  filtered = filtered.slice().sort(
				(a: any, b: any) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime()
			);

		// 3️⃣ Group by date (YYYY-MM-DD)
		const grouped = filtered.reduce((acc: any, match: any) => {
			const date = new Date(match.datetime).toISOString().split('T')[0];
			if (!acc[date]) acc[date] = [];
			acc[date].push(match);
			return acc;
		}, {});

		return grouped;
	});

	$inspect(filteredMatches);

	const gradientClasses: Record<string, string> = $state({
		Red: 'red-gradient',
		Blue: 'blue-gradient',
		Green: 'green-gradient',
		Yellow: 'yellow-gradient',
		Purple: 'purple-gradient',
		Pink: 'pink-gradient',
		TBD: 'tbd-gradient'
	});

	let invalidFields: Record<string, boolean> = $state({
		sport: false,
		type: false,
		date: false,
		time: false,
		match_based_no_team: false
	});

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
		if ((dataValid = false)) return;
		let isParallel = data.allSportFormat[sport] == 'parallel';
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
		currentFetchMatchSchedule_Raw.push(newMatch)
	}

	async function getSpecificMatchesByDate(startDate: string, endDate: string) {
		return await getAllMatchSchedule(startDate, endDate);
	}
	
	const { data }: { data: PageData } = $props();

	let currentView = $state('schedule');
</script>

<div class="bg-base-100 min-h-screen p-5 py-8">
	<div class="mx-auto max-w-7xl px-4">
		<div class="flex-wra mb-5 flex w-full flex-row justify-center gap-2.5">
			<button class="btn btn-soft btn-info rounded-4xl" onclick={() => (currentView = 'schedule')}
				>ตารางการแข่งขัน</button
			>
			<button class="btn btn-soft btn-info rounded-4xl" onclick={() => (currentView = 'sport')}
				>กิฬา</button
			>
		</div>
		{#if currentView == 'sport'}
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
			<div class="rounded-4xl bg-[var(--menu-background)] p-4">
				<div class="mb-6 text-center">
					<h2 class="mb-2 text-3xl font-bold">ตาราง</h2>
				</div>
				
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

				{#each Object.keys(filteredMatches) as date}
				<div class="border-base-300  mb-5 overflow-hidden rounded-xl border">
					<button
						class="bg-base-300 flex w-full items-center justify-between px-4 py-2 font-bold"
						onclick={() => {
							openGroups[date] = !openGroups[date];
						}}
					>
						<span>{isoStringToThaiDateAndTime(dateTimeToISOString(date, "00:00")).date}</span>
						<span>{openGroups[date] ? '▲' : '▼'}</span>
					</button>
					{#if openGroups[date]}
					<div class="overflow-x-auto" transition:slide>
						<div class="mb-4 rounded-b-3xl bg-base-300 p-4">
							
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
									</tr>
								</thead>
								<tbody class="divide-base-300 divide-y">
									{#each filteredMatches[date] as match }
										
									<tr class="hover:bg-base-300">
										<td class=" py-4 text-sm font-medium whitespace-nowrap">{data.allSport[match.sport_id]}</td>
										<td class=" py-4 text-sm font-medium whitespace-nowrap">{data.allSportType[match.type_id]}</td>
										
										<td class=" py-4 text-sm font-medium whitespace-nowrap">{isoStringToThaiDateAndTime(match.datetime).time} น.</td>
										<td class=" py-4 text-sm font-medium whitespace-nowrap">
											<div class="flex flex-row">
												<div class="flex items-center gap-2">
													<span
														class={`badge ${gradientClasses[match.team2]} aspect-square w-1/4 rounded-4xl text-lg font-bold text-white`}
													></span> <span class="w-3/4 text-[1rem] font-bold text-white">{colorThaiName[match.team1]}</span>
												</div>
												<span class="w-1/12 text-[1rem] font-bold text-white"></span>
												<span class="w-1/12 text-[1rem] font-bold text-white">-</span>
												<div class="flex items-center gap-2">
													<span
														class={`badge ${gradientClasses[match.team1]} aspect-square w-1/4 rounded-4xl text-lg font-bold text-white`}
													></span> <span class="w-3/4 text-[1rem] font-bold text-white">{colorThaiName[match.team2]}</span>
												</div>
											</div>
										</td>
										<td class=" py-4 text-sm font-medium whitespace-nowrap">{match.team1_score} - {match.team2_score}</td>
										<td class=" px-6 py-4 font-medium whitespace-nowrap"
											>
											{#if match.match_id == ''}
												<div class="text-gray-700 text-sm font-medium">ยังไม่ได้เชื่อมต่อ</div>
											{:else if match.match_id != '' && (match.team1 == 'TBD' || match.team2 == 'TBD')}
												<div class="text-success text-sm font-medium">เชื่อมต่อแล้ว แสดงผลผิดพลาด</div>
											{:else if match.match_id != '' && (match.team1 == 'TBD' || match.team2 == 'TBD')}
											
											{/if}
											</td
										>
										<td class=" py-4 text-sm font-medium whitespace-nowrap">
											<button class="btn btn-soft btn-info">เชื่อมต่อการแข่งขัน</button>
										</td>
									</tr>
									{/each}
								</tbody>
							</table>
						</div>
					</div>
					{/if}
				</div>
				{/each}
				<button
					class="btn btn-soft btn-success w-full rounded-4xl"
					onclick={() => (isInsertScheduleModal = !isInsertScheduleModal)}>เพิ่ม</button
				>
			</div>
		{/if}
	</div>
</div>

{#if isInsertScheduleModal}
	<div class="modal modal-open">
		<div class="modal-box overflow-auto rounded-2xl bg-[var(--menu-background)]">
			<div class="flex flex-row justify-between items-center">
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
				<button class="btn btn-error btn-soft" onclick={() => {
					scheduleModalCurrentDate = ''
					scheduleModalCurrentMatch_Id = ''
					scheduleModalCurrentSport = ''
					scheduleModalCurrentTeam1 = ''
					scheduleModalCurrentTeam2 = ''
					scheduleModalCurrentTime = ''
					scheduleModalCurrentType = ''
					isInsertScheduleModal = false
				}}>ปิด</button>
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
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
						<div>
							<label class="text-base-content/80 mb-2 block text-sm font-medium">ชนิดกิฬา</label>
							<div class="">
								<select
									bind:value={scheduleModalCurrentSport}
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
							<select bind:value={scheduleModalCurrentType} class="select select-bordered w-full">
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
						<div>
							<label class="text-base-content/80 mb-2 block text-sm font-medium"
								>ไอดีของการแข่งขัน (ไม่จำเป็นต้องใส่หากต้องการสร้างตารางเวลาแบบเปล่า)</label
							>
							<div class="flex flex-row gap-3">
								<input
									bind:value={scheduleModalCurrentMatch_Id}
									class="input input-bordered w-full flex-2 gap-3"
								/>
								<button class="btn btn-soft btn-info flex-1">ดึงข้อมูล</button>
							</div>
						</div>
					{/if}
					<div class="pb-8"></div>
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
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
						<div>
							<label class="text-base-content/80 mb-2 block text-sm font-medium">Team1</label>
							<select
								bind:value={scheduleModalCurrentTeam1}
								disabled={true}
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
								disabled={true}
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
						onclick={() =>
							addNewSchedule(
								scheduleModalCurrentSport,
								scheduleModalCurrentType,
								scheduleModalCurrentDate,
								scheduleModalCurrentTime,
								scheduleModalCurrentTeam1,
								scheduleModalCurrentTeam2,
								scheduleModalCurrentMatch_Id
							)}
						>{#if !isScheduleModalMatchBased}
							สร้างตารางเวลาเปล่า
						{:else}
							สร้างตารางจากแมตช์
						{/if}</button
					>
				</div>
			</div>
		</div>
	</div>
{/if}

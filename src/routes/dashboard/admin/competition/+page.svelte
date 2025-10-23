<script lang="ts">
	import { goto } from '$app/navigation';
	import { slide } from 'svelte/transition';
	import { t } from '$lib/i18n';
	import type { PageData } from './$types';
	import ScheduleOverviewCard from '$cmp/ScheduleOverviewCard.svelte';

	let currentSport = $state('all');
	let currentSportType = $state('all');

	let isInsertScheduleModal = $state(true);
	let scheduleModalCurrentSport = $state('');
	let scheduleModalCurrentType = $state('');
	let scheduleModalState = $state('empty'); //empty, match_base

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
				<div
					class="mb-20 flex flex-row flex-wrap items-center justify-center gap-5 px-5 text-center"
				>
					<div class="flex flex-row items-center gap-5">
						<div class="">ตั้งแต่วันที่</div>
						<input class="rounded-full border p-3" type="date" id="start" name="trip-start" />
					</div>
					<div class="flex flex-row items-center gap-5">
						<div class="">ถึง</div>
						<input class="rounded-full border p-3" type="date" id="start" name="trip-start" />
					</div>
					<button class="btn btn-soft btn-success rounded-full">ค้นหา</button>
				</div>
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
				<div class="border-base-300 bg-base-100 mb-5 overflow-hidden rounded-xl border">
					<div class="overflow-x-auto">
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
										>วันที่</th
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
								<tr class="hover:bg-base-300">
									<td class=" py-4 text-sm font-medium whitespace-nowrap">บาสเก็ตบอล</td>
									<td class=" py-4 text-sm font-medium whitespace-nowrap">ม.1 - ม.6</td>
									<td class=" py-4 text-sm font-medium whitespace-nowrap"
										>วันจันทร์ที่ 13 ก.ค. 2568</td
									>
									<td class=" py-4 text-sm font-medium whitespace-nowrap">13:00 น. - 15:00 น.</td>
									<td class=" py-4 text-sm font-medium whitespace-nowrap">
										<div class="flex flex-row">
											<div class="flex items-center gap-2">
												<span
													class="badge purple-gradient aspect-square w-1/4 rounded-4xl text-lg font-bold text-white"
												></span> <span class="w-3/4 text-[1rem] font-bold text-white">ม่วง</span>
											</div>
											<span class="w-1/12 text-[1rem] font-bold text-white"></span>
											<span class="w-1/12 text-[1rem] font-bold text-white">-</span>
											<div class="flex items-center gap-2">
												<span
													class="badge purple-gradient aspect-square w-1/4 rounded-4xl text-lg font-bold text-white"
												></span> <span class="w-3/4 text-[1rem] font-bold text-white">ม่วง</span>
											</div>
										</div>

										<!-- <span
											class={`badge  aspect-square w-1/4 rounded-4xl text-lg red-gradient font-bold text-white`}
										>
										</span>
										<span class="w-3/4 text-[1rem] font-bold text-white">แดง</span> -->
										<!-- <span class=" text-[1rem] font-bold text-white">-</span>
										<span
											class={`badge  aspect-square w-1/4 rounded-4xl text-lg red-gradient font-bold text-white`}
										>
										</span>
										<span class="w-2/4 text-[1rem] font-bold text-white">แดง</span> -->
									</td>
									<td class=" py-4 text-sm font-medium whitespace-nowrap">2 - 1</td>
									<td class="text-success px-6 py-4 text-sm font-medium whitespace-nowrap"
										>{$t('status.finished')}</td
									>
									<td class=" py-4 text-sm font-medium whitespace-nowrap">2 - 1</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>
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
		<div class="modal-box rounded-2xl bg-[var(--menu-background)]">
			<h2 class="text-base-content mb-6 flex items-center gap-3 text-2xl font-bold">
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
				Sport Schedule
			</h2>
			<button class="btn btn-soft btn-warning">สร้างตารางเวลาเปล่า</button>
			<div class="mb-3"></div>
			<button class="btn btn-soft btn-warning">สร้างตารางเวลาจากแมตช์</button>
			<div class="mb-3"></div>
			<div class="border-base-300 mb-6 rounded-4xl border bg-[var(--dashboard_admin_sport-bg)] p-10">
				<h3 class="text-base-content mb-4 text-lg font-semibold">เพิ่มตารางเวลาเปล่า</h3>

				<div class="space-y-4">
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
						<div>
							<label class="text-base-content/80 mb-2 block  text-sm font-medium">ชนิดกิฬา</label>
							<select bind:value={scheduleModalCurrentSport} class="select overflow-y-auto select-bordered w-full">
								{#each Object.keys(data.sportType) as sport}
									<option value={sport}>{data.allSport[sport]}</option>
								{:else}
									<option disabled>No sports available</option>
								{/each}
							</select>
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
							<!-- {#if invalidFields.type}
								<p class="text-sm text-red-500">Sport Type is required</p>
							{/if} -->
						</div>
					</div>

					<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
						<div>
							<label class="text-base-content/80 mb-2 block text-sm font-medium"
								>{$t('event.date')}</label
							>
							<input type="date" class="input input-bordered w-full" />
							<!-- {#if invalidFields.date}
								<p class="text-sm text-red-500">Date is required</p>
							{/if} -->
						</div>
						<div>
							<label class="text-base-content/80 mb-2 block text-sm font-medium"
								>{$t('event.start_time')}</label
							>
							<input type="time" class="input input-bordered w-full" />
							<!-- {#if invalidFields.startTime}
								<p class="text-sm text-red-500">Start time is required</p>
							{/if} -->
						</div>
					</div>

					<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
						<div>
							
						</div>
					</div>
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
						<div>
							<label class="text-base-content/80 mb-2 block text-sm font-medium">Team1</label>
							<select class="select select-bordered w-full">
								<!-- {#each ColorNames as name}
									<option value={name}>{name}</option>
								{:else}
									<option disabled>No sports available</option>
								{/each}
								{#if invalidFields.Team1}
									<p class="text-sm text-red-500">Team 1 is required</p>
								{/if} -->
							</select>
						</div>
						<div>
							<label class="text-base-content/80 mb-2 block text-sm font-medium">Team2</label>
							<select class="select select-bordered w-full">
								<!-- {#each ColorNames as name}
									<option value={name}>{name}</option>
								{:else}
									<option disabled>No sports available</option>
								{/each}
								{#if invalidFields.Team2}
									<p class="text-sm text-red-500">Team 2 is required</p>
								{/if} -->
							</select>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
{/if}

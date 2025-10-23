<script lang="ts">
	import { goto } from '$app/navigation';
	import { slide } from 'svelte/transition';
	import { t } from '$lib/i18n';
	import type { PageData } from './$types';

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
									<td class="py-3 text-sm"> <div class="w-full bg-gray-700 py-[0.025rem]"></div> </td>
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
			<div class="mb-6 text-center">
				<h2 class="mb-2 text-3xl font-bold">{$t('schedule.football')} — ตาราง</h2>
			</div>
			<div class="border-base-300 bg-base-200 overflow-hidden rounded-xl border">
				<div class="overflow-x-auto">
					<table class="table w-full">
						<thead class="bg-base-300">
							<tr>
								<th
									class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
									>{$t('schedule.day')}</th
								>
								<th
									class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
									>เวลา</th
								>
								<th
									class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
									>Match</th
								>
								<th
									class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
									>Field</th
								>
								<th
									class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
									>Score</th
								>
								<th
									class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
									>Status</th
								>
							</tr>
						</thead>
						<tbody class="divide-base-300 divide-y">
							<tr class="hover:bg-base-300">
								<td class="px-6 py-4 text-sm font-medium whitespace-nowrap">{$t('days.monday')}</td>
								<td class="px-6 py-4 text-sm font-medium whitespace-nowrap">09:00</td>
								<td class="px-6 py-4 text-sm font-medium whitespace-nowrap">Team A vs Team B</td>
								<td class="px-6 py-4 text-sm font-medium whitespace-nowrap">Field 1</td>
								<td class="px-6 py-4 text-sm font-medium whitespace-nowrap">2 - 1</td>
								<td class="text-success px-6 py-4 text-sm font-medium whitespace-nowrap"
									>{$t('status.finished')}</td
								>
							</tr>
						</tbody>
					</table>
				</div>
			</div>
		{/if}
	</div>
</div>

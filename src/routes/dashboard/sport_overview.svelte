<script lang="ts">
	import { t } from '$lib/i18n';
	import ScheduleOverviewCard from '$cmp/ScheduleOverviewCard.svelte';
	import { getAllMatches } from '$lib/utils';
	import { sport_schedules } from '$lib/stores';
	import { slide } from 'svelte/transition'

	/* export type Schedule = {
		team1: string;
		team2: string;
		sport_type: string;
		is_started: boolean;
		is_ended: boolean;
		start_time: string | null; // ISO string or null
		date: string; // ISO string
		name: string;
		location: string | null;
		$id: string;
		$sequence: number;
		$createdAt: string; // ISO string
		$updatedAt: string; // ISO string
		$permissions: any[];	$databaseId: string;
		$tableId: string;
	}; */

	let { matches } = $props();
	let currentSchedule: any[] = $state([]);

	const thaiWeekdays = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
	const thaiMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

	function formatDateKeyToLongDate(dateKey: string) {
		const [dd, mm, yyyyBE] = dateKey.split('/').map(Number);
		const date = new Date(yyyyBE - 543, mm - 1, dd); // convert B.E. -> CE
		const weekday = thaiWeekdays[date.getDay()];
		const month = thaiMonths[date.getMonth()];
		const buddhistYear = date.getFullYear() + 543;

		return `วัน${weekday}ที่ ${dd} ${month} ${buddhistYear}`;
	}


	sport_schedules.subscribe((value) => {
		currentSchedule = value;
	});

	sport_schedules.set(matches)

	function formatToBuddhistDate(isoString: string): string {
		const date = new Date(isoString);

		const day = String(date.getDate()).padStart(2, '0'); // dd
		const month = String(date.getMonth() + 1).padStart(2, '0'); // mm
		const buddhistYear = date.getFullYear() + 543; // B.E. year
		const hours = String(date.getHours()).padStart(2, '0'); // hh
		const minutes = String(date.getMinutes()).padStart(2, '0'); // mm

		return `${day}/${month}/${buddhistYear}`;
	}
	function formatToTime(isoString: string): string {
		const date = new Date(isoString);

		const hours = String(date.getHours()).padStart(2, '0'); // hh
		const minutes = String(date.getMinutes()).padStart(2, '0'); // mm

		return `${hours}:${minutes} น.`;
	}

	function getTime(iso: string) {
		return new Date(iso).toLocaleTimeString([], {
			hour: '2-digit',
			minute: '2-digit'
		});
	}
	let groupedMatches = $derived.by(() => {
    const byDate: Record<string, any[]> = {};

    for (const sched of $sport_schedules) {
      const key = formatToBuddhistDate(sched.date);
      if (!byDate[key]) byDate[key] = [];
      byDate[key].push(sched);
    }

    // Parse Buddhist key back into a real Date for sorting
    const parseBuddhist = (key: string) => {
      const [dd, mm, yyyyBE] = key.split('/').map(Number);
      return new Date(yyyyBE - 543, mm - 1, dd).getTime();
    };

    return Object.entries(byDate).sort(([d1], [d2]) => parseBuddhist(d1) - parseBuddhist(d2));
  });

	// Track which groups are open
	let openGroups: Record<string, boolean> = $state({});
	
	console.log(groupedMatches)
</script>

<div class="border-base-300 mb-8 rounded-2xl border bg-[var(--menu-background)] p-6">
	<h2 class="text-base-content mb-6 flex items-center gap-3 text-2xl font-bold">
		<svg class="text-base-content/70 h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path
				stroke-linecap="round"
				stroke-linejoin="round"
				stroke-width="2"
				d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
			></path>
		</svg>
		{$t('colors.overview_title')}
		<!-- <button
			class="btn btn-primary rounded-md"
			onclick={async () => {
				matches = await getAllMatches(90);
			}}>Refresh</button
		> -->
	</h2>
	{#each groupedMatches as [date, curr_schedule]}
		<div class="mb-4 rounded-3xl bg-[var(--dashboard-collapse-container-background)]">
			<button
				class="w-full flex justify-between items-center px-4 py-2 bg-base-300 font-bold"
				onclick={() => {(openGroups[date] = !openGroups[date])}}
			>
				<span>{formatDateKeyToLongDate(date)}</span>
				<span>{openGroups[date] ? '▲' : '▼'}</span>
			</button>
			{#if openGroups[date]}
				<div class="grid grid-cols-1 p-5 gap-4 md:grid-cols-2 lg:grid-cols-4" transition:slide>
					{#each curr_schedule as { $id, name, date, start_time, team1, team2, location, sport_type, is_ended, is_started }}
						<ScheduleOverviewCard
							id={$id}
							{location}
							{name}
							{sport_type}
							{team1}
							{team2}
							time={formatToTime(date)}
							date={formatToBuddhistDate(date)}
							startTime={getTime(date)}
							card_status={is_ended ? 'end' : is_started ? 'started' : 'not_started'}
						/>
					{/each}
				</div>
			{/if}
		</div>
	{/each}
	<!-- <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
		{#each currentSchedule as { $id, name, date, start_time, team1, team2, location, sport_type, is_ended, is_started }}
			<ScheduleOverviewCard
				id={$id}
				{location}
				{name}
				{sport_type}
				{team1}
				{team2}
				time={formatToTime(date)}
				date={formatToBuddhistDateTime(date)}
				startTime={getTime(date)}
				card_status={is_ended ? 'end' : is_started ? 'started' : 'not_started'}
			/>
		{/each}
	</div> -->
</div>

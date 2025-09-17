<script lang="ts">
	import { t } from '$lib/i18n';
	import { thMonths } from '$lib/types/types';
	import ScheduleOverviewCard from '$cmp/ScheduleOverviewCard.svelte';
	import { deleteSportSchedule } from '$lib/utils';
	import { sport_schedules } from '$lib/stores';

	interface Props {
		schedule_data: any;
	}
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

	let { schedule_data }: Props = $props();

	let currentSchedule  :any = $state([])
	
	sport_schedules.subscribe((value) => {
		currentSchedule = value
	})
	sport_schedules.set(schedule_data)

	let grouped: Record<string, any> = {};
	for (const m of currentSchedule ?? []) {
		if (!m.date) continue;
		const dateKey = new Date(m.date).toISOString().split('T')[0]; // "2025-09-13"
		if (!grouped[dateKey]) grouped[dateKey] = [];
		grouped[dateKey].push(m);
	}

	// Make iterable and sort by date
	let groupedMatches = Object.entries(grouped).sort(([d1], [d2]) => {
		return new Date(d1).getTime() - new Date(d2).getTime();
	});

	// Helper functions for rendering Thai months
	function getDay(dateStr: string) {
		return new Date(dateStr).getDate();
	}
	function getMonthName(dateStr: string) {
		return thMonths[new Date(dateStr).getMonth()];
	}
	function getYear(dateStr: string) {
		return new Date(dateStr).getFullYear(); // optionally add +543 for พ.ศ.
	}
	function removeSportSchedule(id: string) {
		deleteSportSchedule(id);
		sport_schedules.set(currentSchedule.filter((s: any) => s.$id !== id));
		console.log("Delete" + id);
	}
	function formatToBuddhistDateTime(isoString: string): string {
		const date = new Date(isoString);

		const day = String(date.getDate()).padStart(2, '0');         // dd
		const month = String(date.getMonth() + 1).padStart(2, '0');  // mm
		const buddhistYear = date.getFullYear() + 543;               // B.E. year
		const hours = String(date.getHours()).padStart(2, '0');      // hh
		const minutes = String(date.getMinutes()).padStart(2, '0');  // mm

		return `${day}/${month}/${buddhistYear} ${hours}:${minutes} น.`;
	}

	// ✅ New helper for match time
	function getTime(iso: string) {
		return new Date(iso).toLocaleTimeString([], {
			hour: '2-digit',
			minute: '2-digit'
		});
	}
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
	</h2>
	<div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
		{#each currentSchedule as { $id, name, date, team1, team2, location, sport_type, is_ended, is_started }}
							<ScheduleOverviewCard
								id = {$id}
								{location}
								{name}
								{sport_type}
								{team1}
								{team2}
								date = {formatToBuddhistDateTime(date)}
								startTime={getTime(date)}
								card_status={is_ended ? 'end' : is_started ? 'started' : 'not_started'}
								onDelete = {removeSportSchedule}
							/>
		{/each}
	</div>
</div>

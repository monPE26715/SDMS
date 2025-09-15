<script lang="ts">
	import { t } from '$lib/i18n';
	import { thMonths } from '$lib/types/types';
	import ScheduleOverviewCard from '$cmp/ScheduleOverviewCard.svelte';

	interface Props {
		schedule_data: any;
	}
	let { schedule_data }: Props = $props();

	let grouped: Record<string, typeof schedule_data> = {};
	for (const m of schedule_data ?? []) {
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

	// ✅ New helper for match time
	function getTime(iso: string) {
		return new Date(iso).toLocaleTimeString([], {
			hour: '2-digit',
			minute: '2-digit'
		});
	}
	console.log(grouped);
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
		{#each matches_data as { date, team1, team2, sport_type, is_ended, is_started }}
							<ScheduleOverviewCard
								{sport_type}
								{team1}
								{team2}
								time={getTime(date)}
								card_status={is_ended ? 'end' : is_started ? 'started' : 'not_started'}
							/>
		{/each}
	</div>
</div>

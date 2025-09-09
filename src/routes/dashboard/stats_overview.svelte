<script lang="ts">
	import { updateScoreX } from '$lib/utils';
	import { t } from '$lib/i18n';
	import SportSchedule from './sport_schedule.svelte';
	import MemberManagement from './member_management.svelte';
	import ScoreManagement from './score_management.svelte';
	import EventSchedule from './event_schedule.svelte';
	import StatsOverview from './stats_overview.svelte';

	import type { ColorName, EventType, Event, LocationType } from '$lib/types/types';
	import { colors } from '$lib/types/dashboard/dashboard_types';

	// ----- Data -----

	let stats = $state({
		totalMembers: colors.reduce((sum, color) => sum + color.count, 0),
		upcomingEvents: 8,
		completedEvents: 12,
		activeCompetitions: 3
	});
</script>

<div class="mb-8 grid grid-cols-1 gap-6 md:grid-cols-4">
	<div class="rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 p-6 text-white">
		<div class="flex items-center justify-between">
			<div>
				<p class="text-sm font-medium text-blue-100">{$t('stats.total_members')}</p>
				<p class="text-3xl font-bold">{stats.totalMembers}</p>
			</div>
			<svg class="h-8 w-8 text-blue-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
				></path>
			</svg>
		</div>
	</div>

	<div class="rounded-xl bg-gradient-to-r from-green-600 to-green-500 p-6 text-white">
		<div class="flex items-center justify-between">
			<div>
				<p class="text-sm font-medium text-green-100">{$t('stats.upcoming_events')}</p>
				<p class="text-3xl font-bold">{stats.upcomingEvents}</p>
			</div>
			<svg class="h-8 w-8 text-green-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
				></path>
			</svg>
		</div>
	</div>

	<div class="rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 p-6 text-white">
		<div class="flex items-center justify-between">
			<div>
				<p class="text-sm font-medium text-purple-100">{$t('stats.completed_events')}</p>
				<p class="text-3xl font-bold">{stats.completedEvents}</p>
			</div>
			<svg class="h-8 w-8 text-purple-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
				></path>
			</svg>
		</div>
	</div>

	<div class="rounded-xl bg-gradient-to-r from-orange-600 to-orange-500 p-6 text-white">
		<div class="flex items-center justify-between">
			<div>
				<p class="text-sm font-medium text-orange-100">{$t('stats.active_competitions')}</p>
				<p class="text-3xl font-bold">{stats.activeCompetitions}</p>
			</div>
			<svg class="h-8 w-8 text-orange-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M13 10V3L4 14h7v7l9-11h-7z"
				></path>
			</svg>
		</div>
	</div>
</div>

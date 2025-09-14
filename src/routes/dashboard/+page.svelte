<script lang="ts">
	import { updateScoreX } from '$lib/utils';
	import { t } from '$lib/i18n';
	import SportSchedule from './sport_schedule.svelte';
	import MemberManagement from './member_management.svelte';
	import ScoreManagement from './score_management.svelte';
	import EventSchedule from './event_schedule.svelte';
	import StatsOverview from './stats_overview.svelte';
	import ColorOverview from './color_overview.svelte';
	import SportOverview from './sport_overview.svelte';
	import type { ColorName, EventType, Event, LocationType } from '$lib/types/types';
	import { colors } from '$lib/types/dashboard/dashboard_types';
	import type { PageProps } from '../$types';
	const { data }: PageProps = $props();
</script>

<div class="bg-base-100 min-h-screen py-8">
	<div class="mx-auto max-w-7xl px-4">
		<!-- Header -->
		<div class="mb-8 text-center">
			<h1 class="text-base-content mb-2 text-4xl font-bold">{$t('dashboard.title')}</h1>
		</div>

		<StatsOverview></StatsOverview>
		<ColorOverview></ColorOverview>
		<SportOverview schedule_data={data.matches}></SportOverview>

		<div class="grid grid-cols-1 gap-8 lg:grid-cols-2">
			<SportSchedule></SportSchedule>
			<EventSchedule></EventSchedule>

			<div class="space-y-8">
				<ScoreManagement></ScoreManagement>
				<MemberManagement></MemberManagement>
			</div>
		</div>
	</div>
</div>

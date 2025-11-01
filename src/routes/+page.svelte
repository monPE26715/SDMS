<script lang="ts">
	import { thMonths } from '$lib/types/types';
	import type { PageProps } from './$types';
	import ScheduleCard from '$cmp/ScheduleCard.svelte';
	import { onDestroy, onMount } from 'svelte';
	import { getAllMatches } from '$lib/utils';
	import type { Models } from 'appwrite';

	const { data }: PageProps = $props();

	let intervalId: number;
	let matches = $state(data.matches);

	async function refreshSchedules() {
		try {
			matches = await getAllMatches(90); // fetch fresh data
		} catch (err) {
			console.error('Failed to refresh schedules:', err);
		}
	}
	
	onMount(() => {
		// start auto-refresh
	/* 	intervalId = setInterval(refreshSchedules, 30_000); // every 30 sec */
	});

	onDestroy(() => {
		/* clearInterval(intervalId); */
	});

	/* // Group matches by date (YYYY-MM-DD)
	let grouped: Record<string, typeof matches> = {};
	for (const m of matches ?? []) {
		if (!m.date) continue;
		const dateKey = new Date(m.date).toISOString().split('T')[0]; // "2025-09-13"
		if (!grouped[dateKey]) grouped[dateKey] = [];
		grouped[dateKey].push(m);
	}

	// Make iterable and sort by date
	let groupedMatches = Object.entries(grouped).sort(([d1], [d2]) => {
		return new Date(d1).getTime() - new Date(d2).getTime();
	}); */

	let groupedMatches = $derived.by(() => {
		const byDate: Record<string, any[]> = {};

		// Group schedules by ISO date
		for (const sched of matches) {
			if (!sched.date) continue;
			const key = new Date(sched.date).toISOString().split('T')[0]; // "YYYY-MM-DD"
			if (!byDate[key]) byDate[key] = [];
			byDate[key].push(sched);
		}

		// Sort by actual Date
		return Object.entries(byDate).sort(([d1], [d2]) => {
			return new Date(d1).getTime() - new Date(d2).getTime();
		});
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
	console.log(groupedMatches);
</script>
<div class="absolute inset-0 overflow-hidden">
		<!-- Floating orbs -->
		<div class="floating-orb orb-1 bg-primary/30 absolute h-32 w-32 rounded-full blur-xl"></div>
		<div class="floating-orb orb-2 bg-secondary/40 absolute h-24 w-24 rounded-full blur-xl"></div>
		<div class="floating-orb orb-3 bg-accent/20 absolute h-40 w-40 rounded-full blur-2xl"></div>
		<div class="floating-orb orb-4 bg-info/30 absolute h-20 w-20 rounded-full blur-xl"></div>
		<div class="floating-orb orb-5 bg-primary/25 absolute h-28 w-28 rounded-full blur-xl"></div>

		<!-- Animated grid lines -->
		<div class="grid-lines absolute inset-0 opacity-10">
			<div class="grid-line line-1"></div>
			<div class="grid-line line-2"></div>
			<div class="grid-line line-3"></div>
		</div>

		<!-- Pulsing dots -->
		<div class="pulse-dot dot-1 bg-primary absolute h-2 w-2 rounded-full"></div>
		<div class="pulse-dot dot-2 bg-secondary absolute h-2 w-2 rounded-full"></div>
		<div class="pulse-dot dot-3 bg-accent absolute h-2 w-2 rounded-full"></div>
		<div class="pulse-dot dot-4 bg-info absolute h-2 w-2 rounded-full"></div>
	</div>
<div class="mt-12">
	<div
		class="mx-auto my-4 flex max-w-[1280px] min-w-[320px] flex-col items-center justify-center gap-4"
	>
		<div
			class="header-container flex h-auto w-full flex-col items-center justify-center text-center lg:h-[32rem] lg:flex-row lg:justify-evenly lg:text-left"
		>
			<div class="text-container flex h-full flex-col items-center justify-center lg:items-start">
				<div
					class="title gradient-title text-center text-[clamp(1.25rem,10cqw,5.75rem)] font-extrabold"
				>
					CRU SPORT DAY
				</div>
				<div
					class="sub-title gradient-subtitle w-full text-center text-[clamp(1.25rem,10cqw,5.75rem)] font-extrabold"
				>
					2025
				</div>
			</div>
			<div class="image-container mt-6 flex w-4/6 items-center justify-center lg:mt-0 lg:w-1/3">
				<div
					class="left-image-container relative flex w-[clamp(1rem,50%,35%)] flex-col items-center"
				>
					<div class="aspect-[0.787109375] w-full">
						<div
							class="image-template mb-2 h-full w-full translate-x-4/12 bg-[url(/header_image_1.png)] mask-[url(/mask.png)] bg-cover [mask-size:cover] [mask-position:center] [mask-repeat:no-repeat]"
						></div>
					</div>
					<div class="aspect-[0.787109375] w-full">
						<div
							class="image-template h-full w-full -translate-x-1/12 translate-y-1 bg-[url(/header_image_2.png)] mask-[url(/mask.png)] bg-cover [mask-size:cover] [mask-position:center] [mask-repeat:no-repeat]"
						></div>
					</div>
				</div>
				<div
					class="right-image-container relative flex w-[clamp(1rem,50%,35%)] flex-col items-start justify-center"
				>
					<div class="aspect-[0.787109375] w-full">
						<div
							class="h-full w-full -translate-x-3/12 bg-black bg-[url(/header_image_3.png)] mask-[url(/mask.png)] bg-cover [mask-size:cover] [mask-position:center] [mask-repeat:no-repeat]"
						></div>
					</div>
					<!-- <img src="" alt="" class="image-template mask-cover mask-[url(/mask.png)] bg-[url(/header_image_1.png)] w-[clamp(1.25rem,60cqw,90rem)] h-64 -translate-x-[26%]" /> -->
				</div>
			</div>
		</div>
		<div class="p-7"></div>
		<div
			class="schedule-title-text gradient-title mb-[2vh] text-center text-[clamp(1.25rem,10cqw,5.75rem)] font-extrabold"
		>
			Schedule
		</div>
		{#each groupedMatches as [data, matches_data]}
			<div
				class="grid w-full grid-cols-1 items-stretch gap-2 p-4 sm:w-11/12 md:grid-cols-[3fr_12fr]"
			>
				<!-- Date header -->
				<div
					class="
				date gradient-subtitle flex w-full flex-row
				items-center justify-center rounded-lg
				p-2 text-center
				text-[clamp(1rem,10cqw,3rem)]
				font-extrabold md:flex-col
			"
				>
					<span class="mx-1">{getDay(data)}</span>
					<span class="mx-1">{getMonthName(data)}</span>
					<span class="mx-1">{getYear(data)}</span>
				</div>

				<!-- Matches list -->
				<div class="schedule-container w-full p-4">
					<div
						class="grid-3d mx-auto grid max-w-[700px] grid-cols-1 gap-0.5 rounded-4xl p-3 after:mt-2 sm:grid-cols-2 sm:gap-1 md:grid-cols-2 md:gap-1.5"
					>
						{#each matches_data as { name, date, team1, team2, start_time, sport_type, is_ended, is_started }}
							<ScheduleCard
								{name}
								{sport_type}
								{team1}
								{team2}
								time={getTime(date)}
								{is_ended}
								{start_time}
							/>
						{/each}
					</div>
				</div>
			</div>
		{/each}
	</div>
</div>

<!-- <script>
    import { browser } from "$app/environment";
	import { onMount } from "svelte";
    
    let MapComponent = $state();

    onMount(async () => {
        const { default: Map } = await import('../lib/Map.svelte')
        MapComponent = Map
    })
</script>

<div class="tabs tabs-box m-4">
    <input type="radio" name="my_tabs_6" class="tab" aria-label="Map" checked />
    <div class="tab-content bg-base-100 border-base-300 p-6">
        {#if browser}
            <MapComponent />
        {/if}
    </div>
    

    <input type="radio" name="my_tabs_6" class="tab" aria-label="Events" />
    <div class="tab-content bg-base-100 border-base-300 p-6">
        
    </div>
</div> -->
<style>
	.grid-3d {
		position: relative;
		z-index: 10;
	}
	.grid-3d::before {
		content: '';
		position: absolute;
		top: 50px; /* Moves background down for 3D effect */
		left: 0;
		right: 0;
		bottom: -8px; /* Extends background below */
		background: var(--menu-background); /* Matches bg-gray-200 */
		z-index: -1; /* Places behind grid */
		border-radius: var(--card-bg-rounded); /* Optional: softens edges */
	}
	
</style>

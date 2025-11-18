<script lang="ts">
	import { thMonths } from '$lib/types/types';
	import type { PageProps } from './$types';
	import ScheduleCard from '$cmp/ScheduleCard.svelte';

	const { data }: PageProps = $props();

	let matches = $state(data.matches);

	let groupedMatches = $derived.by(() => {
		const byDate: Record<string, any[]> = {};

		for (const sched of matches) {
			if (!sched.date) continue;
			const key = new Date(sched.date).toISOString().split('T')[0]; // "YYYY-MM-DD"
			if (!byDate[key]) byDate[key] = [];
			byDate[key].push(sched);
		}
		return Object.entries(byDate).sort(([d1], [d2]) => {
			return new Date(d1).getTime() - new Date(d2).getTime();
		});
	});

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
		<!-- Hero Section - Desktop Horizontal (Landscape) -->
		<div
			class="header-container-landscape relative hidden aspect-[21/9] w-full items-center justify-center overflow-hidden rounded-3xl min-[1025px]:landscape:flex"
		>
			<!-- Background Image -->
			<div class="absolute inset-0 z-0">
				<img 
					src="/chonradpic.webp" 
					alt="CRU Sport Day" 
					class="h-full w-full object-cover object-center"
				/>
				<div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/30"></div>
			</div>
			
			<!-- Text Overlay -->
			<div class="relative z-10 flex flex-col items-center justify-center px-4 text-center">
				<div
					class="title text-white drop-shadow-2xl text-[clamp(2rem,8vw,6rem)] font-extrabold leading-tight"
				>
					CHONCHAI GAMES
				</div>
				<div
					class="sub-title text-white drop-shadow-2xl text-[clamp(2rem,8vw,6rem)] font-extrabold leading-tight"
				>
					2025
				</div>
			</div>
		</div>

		<!-- Hero Section - iPad Landscape -->
		<div
			class="header-container-ipad hidden landscape:flex min-[1025px]:landscape:hidden w-full items-center justify-center overflow-hidden rounded-3xl"
		>
			<div class="relative w-full h-[85vh] min-h-[500px]">
				<img 
					src="/chonradpic.webp" 
					alt="CRU Sport Day" 
					class="h-full w-full object-cover object-center"
				/>
				<div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
				
				<!-- Text Overlay at Center -->
				<div class="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center">
					<div
						class="title text-white drop-shadow-2xl text-[clamp(3rem,9vw,5.5rem)] font-extrabold leading-tight"
					>
						CRU SPORT DAY
					</div>
					<div
						class="sub-title text-white drop-shadow-2xl text-[clamp(3rem,9vw,5.5rem)] font-extrabold leading-tight"
					>
						2025
					</div>
				</div>
			</div>
		</div>

		<!-- Hero Section - Vertical (Portrait) -->
		<div
			class="header-container-portrait relative flex w-full flex-col items-center justify-start overflow-hidden rounded-3xl landscape:hidden"
		>
			<!-- Background Image - Cropped to upper portion -->
			<div class="relative w-full aspect-[4/3]">
				<img 
					src="/chonradpic.webp" 
					alt="CRU Sport Day" 
					class="h-full w-full object-cover object-[50%_30%]"
				/>
				<div class="absolute inset-0 bg-gradient-to-b from-transparent via-black/30 to-black/70"></div>
			</div>
			
			<!-- Text Below Image -->
			<div class="relative z-10 -mt-20 flex flex-col items-center justify-center px-4 pb-8 text-center">
				<div
					class="title gradient-title text-[clamp(2.5rem,15vw,5rem)] font-extrabold leading-tight"
				>
					CRU SPORT DAY
				</div>
				<div
					class="sub-title gradient-subtitle text-[clamp(2.5rem,15vw,5rem)] font-extrabold leading-tight"
				>
					2025
				</div>
			</div>
		</div>
		<div class="p-4 md:p-7"></div>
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

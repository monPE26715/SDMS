<script lang="ts">
	import { getThaiFormattedToday } from '$lib/tools';
	import sports from '$lib/databases/sports_mapping';
	import type { PageProps } from './$types';
	
	const { data }: PageProps = $props();

	const gradientClasses: Record<string, string> = {
		แดง: 'red-gradient',
		น้ำเงิน: 'blue-gradient',
		เขียว: 'green-gradient',
		เหลือง: 'yellow-gradient',
		ม่วง: 'purple-gradient',
		ชมพู: 'pink-gradient',
		TBD: 'tbd-gradient'
	};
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
		class="mx-auto my-4 flex max-w-7xl min-w-[320px] flex-col items-center justify-center gap-4"
	>
		<!-- Hero Section - Desktop Horizontal (Landscape) -->
		<div
			class="header-container-landscape relative hidden aspect-21/9 w-full items-center justify-center overflow-hidden rounded-3xl min-[1025px]:landscape:flex"
		>
			<!-- Background Image -->
			<div class="absolute inset-0 z-0">
				<img
					src="/chonradpic.webp"
					alt="CRU Sport Day"
					class="object-fit h-full w-full object-center opacity-5"
				/>
				<div class="absolute inset-0 bg-linear-to-t"></div>
			</div>

			<!-- Text Overlay -->
			<div class="relative z-10 flex flex-col items-center justify-center px-4 text-center">
				<div
					class="title gradient-title text-[clamp(3rem,9vw,5.5rem)] leading-tight font-extrabold drop-shadow-2xl"
				>
					CHONCHAI GAMES
				</div>
				<div
					class="sub-title gradient-subtitle text-[clamp(2rem,8vw,6rem)] leading-tight font-extrabold drop-shadow-2xl"
				>
					2025
				</div>
			</div>
		</div>

		<!-- Hero Section - iPad Landscape -->
		<div
			class="header-container-ipad hidden w-full items-center justify-center overflow-hidden rounded-3xl landscape:flex min-[1025px]:landscape:hidden"
		>
			<div class="relative h-[85vh] min-h-[500px] w-full">
				<img
					src="/chonradpic.webp"
					alt="CRU Sport Day"
					class="h-full w-full object-cover object-center opacity-5"
				/>
				<div
					class="absolute inset-0 bg-linear-to-t"
				></div>

				<!-- Text Overlay at Center -->
				<div
					class="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center"
				>
					<div
						class="title gradient-title text-[clamp(3rem,9vw,5.5rem)] leading-tight font-extrabold drop-shadow-2xl"
					>
						CHONCHAI GAMES
					</div>
					<div
						class="sub-title gradient-subtitle text-[clamp(3rem,9vw,5.5rem)] leading-tight font-extrabold drop-shadow-2xl"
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
			<div class="relative aspect-4/3 w-full">
				<img
					src="/chonradpic.webp"
					alt="CRU Sport Day"
					class="h-full w-full object-cover object-[50%_30%] opacity-5"
				/>
				<div class="absolute inset-0 bg-linear-to-b"></div>
			</div>

			<!-- Text Below Image -->
			<div
				class="relative z-10 -mt-20 flex flex-col items-center justify-center px-4 pb-8 text-center"
			>
				<div
					class="title gradient-title text-[clamp(2.5rem,15vw,5rem)] leading-tight font-extrabold"
				>
					CHONCHAI GAMES
				</div>
				<div
					class="sub-title gradient-subtitle text-[clamp(2.5rem,15vw,5rem)] leading-tight font-extrabold"
				>
					2025
				</div>
			</div>
		</div>

		<!-- Display ONLY if data exists. -->
		{#if data.matches.length}
			<div class="p-2 md:p-6"></div>
			<div class="title gradient-title text-[clamp(2rem,5vw,4rem)] leading-tight font-extrabold">
				ตารางการแข่งขัน
			</div>
			<div class="title text-[clamp(2rem,5vw,2rem)] leading-tight font-extrabold text-gray-500">
				(วัน{getThaiFormattedToday()})
			</div>
			<div
				class="border-base-300 w-[90%] overflow-hidden rounded-xl border bg-(--menu-background)"
			>
				<div class="overflow-x-auto">
					<table class="table w-full text-xs sm:text-sm">
						<thead class="bg-base-300">
							<tr>
								<th
									class="text-base-content/70 px-2 py-2 sm:px-4 sm:py-4 text-center text-[0.65rem] sm:text-xs font-medium tracking-wider uppercase"
									>เวลา</th
								>
								<th
									class="text-base-content/70 px-2 py-2 sm:px-4 sm:py-4 text-center text-[0.65rem] sm:text-xs font-medium tracking-wider uppercase"
									>กีฬา</th
								>
								<th
									class="text-base-content/70 px-2 py-2 sm:px-4 sm:py-4 text-center text-[0.65rem] sm:text-xs font-medium tracking-wider uppercase"
									>ประเภท</th
								>
								<th
									class="text-base-content/70 px-2 py-2 sm:px-4 sm:py-4 text-center text-[0.65rem] sm:text-xs font-medium tracking-wider uppercase"
									>รอบ</th
								>

								<th
									class="text-base-content/70 px-2 py-2 sm:px-4 sm:py-4 text-center text-[0.65rem] sm:text-xs font-medium tracking-wider uppercase"
									>ทีม</th
								>
							</tr>
						</thead>
						<tbody class="divide-base-300 divide-y">
							{#each data.matches as match}
								<tr class="">
									<!-- Date Column -->
									<td class="px-2 py-2 sm:px-4 sm:py-4 text-center text-[0.7rem] sm:text-sm font-medium"> {match.time} น. </td>
									<!-- Match Column -->
									<td class="px-2 py-2 sm:px-4 sm:py-4 text-center text-[0.7rem] sm:text-sm font-medium">
										{sports[match.$tableId].thai_name}
									</td>
									<!-- Time Column -->
									<td class="px-2 py-2 sm:px-4 sm:py-4 text-center text-[0.7rem] sm:text-sm font-medium"> {match.type} </td>
									<!-- Type Column -->
									<td class="px-2 py-2 sm:px-4 sm:py-4 text-center text-[0.7rem] sm:text-sm font-medium"> {match.round} </td>
									<!-- Round Column -->
									<td class="py-2 text-center text-[0.7rem] sm:text-sm font-medium">
										<div class=" ">
											<div class="flex items-center justify-center gap-1 sm:gap-2">
												<div class="flex items-center gap-0.5 sm:gap-1">
													<div
														class={`h-4 w-4 sm:h-6 sm:w-6 rounded-full ${gradientClasses[match.team1]}`}
													></div>
													<span class="text-[0.65rem] sm:text-sm">{match.team1}</span>
												</div>
												<span class="font-bold text-[0.65rem] sm:text-sm">VS</span>
												<div class="flex items-center gap-0.5 sm:gap-1">
													<span class="text-[0.65rem] sm:text-sm">{match.team2}</span>
													<div
														class={`h-4 w-4 sm:h-6 sm:w-6 rounded-full ${gradientClasses[match.team2]}`}
													></div>
												</div>
											</div>
										</div>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</div>
		{/if}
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

<script lang="ts">
	import { onMount } from 'svelte';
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

	// News modal state
	let showNewsModal = $state(false);

	onMount(() => {
		// Check if user has seen the news today
		const lastSeen = localStorage.getItem('newsModalLastSeen');
		const today = new Date().toDateString();

		if (lastSeen !== today) {
			showNewsModal = true;
		}
	});

	function closeNewsModal() {
		showNewsModal = false;
		// Remember that user has seen the news today
		localStorage.setItem('newsModalLastSeen', new Date().toDateString());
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
	<div class="mx-auto my-4 flex max-w-7xl min-w-[320px] flex-col items-center justify-center gap-4">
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
				<div class="absolute inset-0 bg-linear-to-t"></div>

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
			<div class="border-base-300 w-[90%] overflow-hidden rounded-xl border bg-(--menu-background)">
				<div class="overflow-x-auto">
					<table class="table w-full text-xs sm:text-sm">
						<thead class="bg-base-300">
							<tr>
								<th
									class="text-base-content/70 px-2 py-2 text-center text-[0.65rem] font-medium tracking-wider uppercase sm:px-4 sm:py-4 sm:text-xs"
									>เวลา</th
								>
								<th
									class="text-base-content/70 px-2 py-2 text-center text-[0.65rem] font-medium tracking-wider uppercase sm:px-4 sm:py-4 sm:text-xs"
									>กีฬา</th
								>
								<th
									class="text-base-content/70 px-2 py-2 text-center text-[0.65rem] font-medium tracking-wider uppercase sm:px-4 sm:py-4 sm:text-xs"
									>ประเภท</th
								>
								<th
									class="text-base-content/70 px-2 py-2 text-center text-[0.65rem] font-medium tracking-wider uppercase sm:px-4 sm:py-4 sm:text-xs"
									>รอบ</th
								>

								<th
									class="text-base-content/70 px-2 py-2 text-center text-[0.65rem] font-medium tracking-wider uppercase sm:px-4 sm:py-4 sm:text-xs"
									>ทีม</th
								>
							</tr>
						</thead>
						<tbody class="divide-base-300 divide-y">
							{#each data.matches as match}
								<tr class="">
									<!-- Date Column -->
									<td
										class="px-2 py-2 text-center text-[0.7rem] font-medium sm:px-4 sm:py-4 sm:text-sm"
									>
										{match.time} น.
									</td>
									<!-- Match Column -->
									<td
										class="px-2 py-2 text-center text-[0.7rem] font-medium sm:px-4 sm:py-4 sm:text-sm"
									>
										{sports[match.$tableId].thai_name}
									</td>
									<!-- Time Column -->
									<td
										class="px-2 py-2 text-center text-[0.7rem] font-medium sm:px-4 sm:py-4 sm:text-sm"
									>
										{match.type}
									</td>
									<!-- Type Column -->
									<td
										class="px-2 py-2 text-center text-[0.7rem] font-medium sm:px-4 sm:py-4 sm:text-sm"
									>
										{match.round}
									</td>
									<!-- Round Column -->
									<td class="py-2 text-center text-[0.7rem] font-medium sm:text-sm">
										<div class=" ">
											<div class="flex items-center justify-center gap-1 sm:gap-2">
												{#if match.team1 && match.team2}
													<div class="flex items-center gap-0.5 sm:gap-1">
														<div
															class={`h-4 w-4 rounded-full sm:h-6 sm:w-6 ${gradientClasses[match.team1]}`}
														></div>
														<span class="text-[0.65rem] sm:text-sm">{match.team1}</span>
													</div>
													<span class="text-[0.65rem] font-bold sm:text-sm">VS</span>
													<div class="flex items-center gap-0.5 sm:gap-1">
														<span class="text-[0.65rem] sm:text-sm">{match.team2}</span>
														<div
															class={`h-4 w-4 rounded-full sm:h-6 sm:w-6 ${gradientClasses[match.team2]}`}
														></div>
													</div>
												{:else}
													<div class="text-gray-500">ไม่มีข้อมูล</div>
												{/if}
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

<!-- News/Announcement Modal -->
{#if showNewsModal}
	<div
		class="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
		onclick={closeNewsModal}
		role="button"
		tabindex="0"
	>
		<div
			class="from-warning/10 via-base-100 to-base-100 border-warning/30 relative w-full max-w-md animate-[slideIn_0.3s_ease-out] rounded-3xl border-2 bg-gradient-to-br p-8 shadow-2xl"
			onclick={(e) => e.stopPropagation()}
			role="dialog"
			tabindex="-1"
		>
			<!-- Close button -->
			<button
				onclick={closeNewsModal}
				class="btn btn-ghost btn-sm btn-circle hover:bg-base-300 absolute top-4 right-4"
				aria-label="Close"
			>
				<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M6 18L18 6M6 6l12 12"
					></path>
				</svg>
			</button>

			<!-- Icon -->
			<div class="mb-4 flex justify-center">
				<div class="bg-warning/20 rounded-full p-4">
					<svg class="text-warning h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
						></path>
					</svg>
				</div>
			</div>

			<!-- Title with emoji -->
			<h3 class="mb-4 flex items-center justify-center gap-2 text-center text-2xl font-bold">
				<span>🙏</span>
				<span>ขออภัยในความไม่สะดวก</span>
				<span>🙏</span>
			</h3>

			<!-- Message -->
			<div class="bg-base-200/50 mb-6 rounded-2xl p-6">
				<p class="text-center text-base leading-relaxed">
					คะแนนบางกีฬาอาจจะยังไม่อัพเดท<br />
					แอดมินกำลังรีบดำเนินการให้อยู่ครับ
				</p>
			</div>

			<!-- Decorative elements -->
			<div class="mb-4 flex justify-center gap-2">
				<span class="animate-bounce text-2xl" style="animation-delay: 0ms;">⚽</span>
				<span class="animate-bounce text-2xl" style="animation-delay: 100ms;">🏀</span>
				<span class="animate-bounce text-2xl" style="animation-delay: 200ms;">🏐</span>
				<span class="animate-bounce text-2xl" style="animation-delay: 300ms;">🏸</span>
			</div>

			<!-- OK button -->
			<button onclick={closeNewsModal} class="btn btn-warning w-full text-base font-semibold">
				เข้าใจแล้ว
			</button>
		</div>
	</div>
{/if}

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
	@keyframes slideIn {
		from {
			opacity: 0;
			transform: translateY(-20px) scale(0.95);
		}
		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}
</style>

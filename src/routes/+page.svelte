<script lang="ts">
	import ScheduleCard from '$cmp/ScheduleCard.svelte';

	const now = new Date(Date.now());

	const thMonths = [
		'ม.ค.',
		'ก.พ.',
		'มี.ค.',
		'เม.ย.',
		'พ.ค.',
		'มิ.ย.',
		'ก.ค.',
		'ส.ค.',
		'ก.ย.',
		'ต.ค.',
		'พ.ย.',
		'ธ.ค.'
	];
</script>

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
		<div class="grid w-full grid-cols-1 items-stretch gap-4 p-4 sm:w-11/12 md:grid-cols-[3fr_12fr]">
			<!-- date -->
			<div
				class="
					date gradient-subtitle flex w-full flex-row
					items-center justify-center rounded-lg
					p-2 text-center
					text-[clamp(1rem,10cqw,3rem)]
					font-extrabold md:flex-col
				"
			>
				<span class="mx-1">{now.getDate()}</span>
				<span class="mx-1">{thMonths[now.getMonth()]}</span>
				<span class="mx-1">{now.getFullYear() + 543}</span>
			</div>

			<!-- schedule cards -->
			<div class="schedule-container w-full p-4">
<<<<<<< HEAD
  <div class="grid grid-3d after:mt-2 p-3 gap-0.5 sm:gap-1 md:gap-1.5 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 max-w-[700px] mx-auto ">

      <ScheduleCard sport_type="Sepak_Takraw" team1="A" team2="B" time="18:00" />
=======
				<div
					class="grid-3d mx-auto grid max-w-[700px] grid-cols-1 gap-0.5 rounded-4xl p-3 after:mt-2 sm:grid-cols-2 sm:gap-1 md:grid-cols-3 md:gap-1.5"
				>
					<ScheduleCard sport_type="Soccer" team1="A" team2="B" time="18:00" />

					<ScheduleCard sport_type="Soccer" team1="A" team2="B" time="18:00" />
>>>>>>> f0efdbf50a0280f7efaa288d76c73642e8f96900

					<ScheduleCard sport_type="Soccer" team1="A" team2="B" time="18:00" />

					<ScheduleCard sport_type="Soccer" team1="A" team2="B" time="18:00" />

					<ScheduleCard sport_type="Soccer" team1="A" team2="B" time="18:00" />

					<ScheduleCard sport_type="Soccer" team1="A" team2="B" time="18:00" />

					<!-- Card 2 -->
					<div class="aspect-square">
						<ScheduleCard sport_type="Basketball" team1="C" team2="D" time="19:00" />
					</div>

<<<<<<< HEAD
      <ScheduleCard sport_type="Basketball" team1="A" team2="B" time="18:00" />
  </div>
</div>
=======
					<!-- Card 3 -->
					<div class="aspect-square">
						<ScheduleCard sport_type="Tennis" team1="E" team2="F" time="10:00" />
					</div>
>>>>>>> f0efdbf50a0280f7efaa288d76c73642e8f96900

					<!-- Add more cards manually -->
				</div>
			</div>
		</div>
	</div>
</div>

<<<<<<< HEAD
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
=======
>>>>>>> f0efdbf50a0280f7efaa288d76c73642e8f96900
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
		border-radius: 32px; /* Optional: softens edges */
	}
</style>

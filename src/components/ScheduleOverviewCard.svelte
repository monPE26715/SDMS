<script lang="ts">
  import { sportIconData } from '$lib/icon/sport_icon';
  import type { SportName, LocationType, ColorName } from '$lib/types/types';


  interface Props {
		id: String,
		name: SportName,
		type: '',
		date: '',
		startTime: '',
		location: LocationType,
		Team1: ColorName,
		Team2: ColorName
	}
	let { id, name, type, date, startTime, location, Team1, Team2 }: Props = $props();
</script>


<div class="border-base-300 bg-card-menu relative rounded-4xl border p-4">
	<!-- Delete button -->
	<button
		type="button"
		class="bg-amber- textarea-xs absolute -top-2 -right-2 aspect-square w-[8%] rounded-full bg-[var(--dashboard-delete-schedule-btn)] hover:text-red-700"
		aria-label="Delete"
		onclick={() => console.log(id)}
	>
		X
	</button>

	<!-- Header: Sport + Date -->
	<div class="mb-7 flex items-center justify-evenly gap-15">
		<div class="sportContainer flex">
			{@html sportIconData['Basketball'].icon}
			<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium">BasketBall</span>
		</div>
		<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium">13/09/2568</span>
	</div>

	<!-- Teams -->
	<div class="mb-7 flex items-center justify-evenly gap-3">
		<div class="team1-container flex-column items-center justify-center">
			<div class={`team1-color aspect-square w-[5cqh] rounded-full bg-amber-100`}></div>
			<div class="mt-2 text-center">ส้ม</div>
		</div>
		<div class="dash">/</div>
		<div class="team1-container flex-column items-center justify-center">
			<div class={`team1-color aspect-square w-[5cqh] rounded-full bg-amber-100`}></div>
			<div class="mt-2 text-center">ส้ม</div>
		</div>
	</div>

	<!-- Location -->
	<div class="mb-2 flex items-center gap-3 pl-3">
		<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium">สถานที่:</span>
		<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium">สนามบาส</span>
	</div>
	<div class=" flex items-center gap-1">
		<button class="btn-disabled mt-4 h-7 w-2/6 rounded-full bg-[var(--dashboard-edit-schedule-btn)]"
			>แก้ไข</button
		>
		<button
			class="btn-disabled mt-4 h-7 w-4/6 rounded-full bg-[var(--dashboard-start-schedule-btn)]"
			>เริ่มการแข่งขัน</button
		>
	</div>
</div>

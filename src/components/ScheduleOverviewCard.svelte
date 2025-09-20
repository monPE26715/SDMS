<script lang="ts">
	import { sportIconData } from '$lib/icon/sport_icon';
	import type { SportName, LocationType, ColorName } from '$lib/types/types';
	import { deleteMatch, endMatch, startMatch } from '$lib/utils';

	interface Props {
		id: string;
		name: SportName;
		sport_type: string;
		date: string;
		time: string
		startTime: string;
		location: LocationType;
		team1: ColorName;
		team2: ColorName;
		card_status: string;
	}

	let { id, name, date, location, time, team1, team2, card_status }: Props = $props();

	let shown = $state(false);
	let alive = $state(true);

	const teamData: Record<ColorName, { name: string; gradient: string }> = {
		Purple: {
			name: 'Purple',
			gradient: 'purple-gradient'
		},
		Red: {
			name: 'Red',
			gradient: 'red-gradient'
		},
		Green: {
			name: 'Green',
			gradient: 'green-gradient'
		},
		Yellow: {
			name: 'Yellow',
			gradient: 'yellow-gradient'
		},
		Pink: {
			name: 'Pink',
			gradient: 'pink-gradient'
		},
		Blue: {
			name: 'Blue',
			gradient: 'blue-gradient'
		},
		TBD: {
			name: 'TBD',
			gradient: 'tbd-gradient'
		}
	};
	
</script>

{#if alive}
	<div class="border-base-300 bg-card-menu relative rounded-4xl border p-4">
		<!-- Delete button -->
		<button
			type="button"
			class="bg-amber- textarea-xs absolute -top-2 -right-2 aspect-square w-[8%] rounded-full bg-[var(--dashboard-delete-schedule-btn)] hover:text-red-700"
			aria-label="Delete"
			onclick={() => (shown = true)}
		>
			X
		</button>

		<!-- Confirm popup inside card -->
		{#if shown}
			<div
				class="absolute top-0 left-0 z-50 flex h-full w-full items-center justify-center rounded-4xl bg-black/50"
			>
				<div
					class="w-3/4 rounded-xl bg-[var(--dashboard-confirm_delete-background)] p-4 text-center shadow-lg"
				>
					<p class="mb-4 text-base font-medium">คุณต้องการลบตารางเวลานี้หรือไม่</p>
					<div class="flex justify-evenly gap-4">
						<button
							class="rounded-full bg-red-500 px-4 py-2 text-white"
							onclick={async () => {
								await deleteMatch(id);
								alive = false;
								shown = false;
							}}
						>
							Delete
						</button>
						<button
							class="rounded-full bg-gray-300 px-4 py-2 text-black"
							onclick={() => (shown = false)}
						>
							Cancel
						</button>
					</div>
				</div>
			</div>
		{/if}

		<!-- Header: Sport + Date -->
		<div class="mb-7 flex items-center justify-evenly gap-8">
			<div class="sportContainer flex">
				{@html sportIconData['Basketball'].icon}
				<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium">{name}</span>
			</div>
			<p class="text-base-content text-center text-[clamp(0.7rem,2vw,1rem)] font-medium"
				>{date}<br>{time}</p
			>
		</div>

		<!-- Teams -->
		<div class="mb-7 flex items-center justify-evenly gap-3">
			<div class="team1-container flex-column items-center justify-center">
				<div
					class={`team1-color aspect-square w-[5cqh] rounded-full ${teamData[team1].gradient}`}
				></div>
				<div class="mt-2 text-center">{team1}</div>
			</div>
			<div class="dash">/</div>
			<div class="team1-container flex-column items-center justify-center">
				<div
					class={`team1-color aspect-square w-[5cqh] rounded-full ${teamData[team2].gradient}`}
				></div>
				<div class="mt-2 text-center">{team2}</div>
			</div>
		</div>

		<!-- Location -->
		<div class="mb-2 flex items-center gap-3 pl-3">
			<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium">สถานที่:</span>
			<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium">{location}</span>
		</div>

		<!-- Buttons -->
		<div class="flex items-center gap-1">
			<button
				class="btn btn-disabled ---bg-[var(--dashboard-edit-schedule-btn)] mt-4 h-7 w-2/6 rounded-full"
			>
				แก้ไข
			</button>
			{#if card_status === 'started'}
				<button
					onclick={async () => await endMatch(id)}
					class="btn mt-4 h-7 w-4/6 rounded-full bg-red-500"
				>
					สิ้นสุดการแข่งขัน
				</button>
			{:else if card_status === 'end'}
				<button class="btn btn-disabled mt-4 h-7 w-4/6 rounded-full bg-gray-400">
					การแข่งขันสิ้นสุดแล้ว
				</button>
			{:else}
				<button
					onclick={async () => await startMatch(id)}
					class="btn mt-4 h-7 w-4/6 rounded-full bg-[var(--dashboard-start-schedule-btn)]"
				>
					เริ่มการแข่งขัน
				</button>
			{/if}
		</div>
	</div>
{/if}

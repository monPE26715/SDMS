<script lang="ts">
	import { sportIconData } from '$lib/icon/sport_icon';
	import {
		type SportName,
		type LocationType,
		type ColorName,
		SPORTS,
		ColorNames,
		Locations
	} from '$lib/types/types';
	import {
		dateTimeToISOString,
		deleteMatch,
		endMatch,
		resetMatch,
		startMatch,
		updateSportSchedule
	} from '$lib/utils';
	import { sineInOut } from 'svelte/easing';
	import { fromStore } from 'svelte/store';
	import { fade, fly, scale, slide } from 'svelte/transition';

	interface Props {
		id: string;
		name: SportName;
		sport_type: string;
		date: string;
		time: string;
		startTime: string;
		location: LocationType;
		team1: ColorName;
		team2: ColorName;
		is_started: boolean;
		is_ended: boolean;
	}

	let dummySportSchedule = $state({
		name: 'Football' as SportName,
		type: '',
		date: '',
		startTime: '',
		location: 'A Building' as LocationType,
		Team1: 'TBD' as ColorName,
		Team2: 'TBD' as ColorName
	});

	let { id, name, sport_type, date, location, time, team1, team2, is_started, is_ended }: Props =
		$props();

	let shown = $state(false);
	let alive = $state(true);
	let isEditting = $state(false);
	let updateData: any = {};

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
	let sportTypes: string[] = $derived.by(() => {
		if (!dummySportSchedule.name) return [];

		const value = SPORTS[dummySportSchedule.name];

		if (Array.isArray(value)) {
			return value; // string[]
		}

		return Object.keys(value);
	});
	function handleInput(e: InputEvent) {
		const val = (e.target as HTMLInputElement).value; // DD/MM/YYYY
		const [dd, mm, yyyy] = val.split('/');
		date = `${yyyy}-${mm}-${dd}`; // convert to ISO for internal use
	}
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
								if (is_started) {
									endMatch(id);
								}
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

		{#if !isEditting}
			<div>
				<!-- Header: Sport + Date -->
				<div class="mb-7 flex items-center justify-evenly gap-8">
					<div class="sportContainer flex">
						{@html sportIconData['Basketball'].icon}
						<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium"
							>{name} ({sport_type})</span
						>
					</div>
					<p class="text-base-content text-center text-[clamp(0.7rem,2vw,1rem)] font-medium">
						{date}<br />{time}
					</p>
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
					<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium">{location}</span
					>
				</div>
			</div>
		{:else}
			<div>
				<!-- Header: Sport + Date -->
				<div class="mb-4 flex items-center justify-evenly gap-2">
					<div class="name_and_type_select flex flex-col gap-0.5">
						<div class="">
							<select
								bind:value={name}
								onchange={() => (updateData['name'] = name)}
								class="select select-bordered w-full rounded-4xl"
							>
								{#each Object.keys(SPORTS) as sport}
									<option value={sport}>{sport}</option>
								{:else}
									<option disabled>No sports available</option>
								{/each}
							</select>
						</div>
						<select
							bind:value={sport_type}
							onchange={() => (updateData['sport_type'] = sport_type)}
							class="select select-bordered w-full rounded-4xl"
						>
							{#if dummySportSchedule.name.length > 0}
								{#each sportTypes as sport_type}
									<option value={sport_type}>{sport_type}</option>
								{/each}
							{:else}
								<option disabled>No types available</option>
							{/if}
						</select>
					</div>
					<div class="name_and_type_select flex flex-col gap-0.5">
						<div class="">
							<input
								type="date"
								bind:value={date}
								onchange={() => (updateData['date'] = dateTimeToISOString(date, time))}
								placeholder="dd/mm/yy"
								class="input input-bordered w-full rounded-4xl"
							/>
						</div>
						<input
							type="time"
							bind:value={time}
							onchange={() => (updateData['date'] = dateTimeToISOString(date, time))}
							class="input input-bordered w-full rounded-4xl"
						/>
					</div>
				</div>

				<!-- Teams -->
				<div class="bg mb-4 flex items-center justify-evenly gap-3">
					<div class="team1-container flex flex-col items-center justify-center gap-1">
						<div
							class={`team1-color aspect-square w-[5cqh] rounded-full ${teamData[team1].gradient}`}
						></div>
						<select
							bind:value={team1}
							onchange={() => (updateData['team1'] = team1)}
							class="select w-full rounded-4xl"
						>
							{#each ColorNames as name}
								<option value={name}>{name}</option>
							{/each}
						</select>
					</div>
					<div class="dash">/</div>
					<div class="team1-container flex flex-col items-center justify-center gap-1">
						<div
							class={`team1-color aspect-square w-[5cqh] rounded-full ${teamData[team2].gradient}`}
						></div>
						<select
							bind:value={team2}
							onchange={() => (updateData['team2'] = team2)}
							class="select select-bordered w-full rounded-4xl"
						>
							{#each ColorNames as name}
								<option value={name}>{name}</option>
							{/each}
						</select>
					</div>
				</div>

				<!-- Location -->
				<div class="mb-2 flex items-center gap-3 pl-3">
					<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium">สถานที่:</span>
					<select
						bind:value={location}
						onchange={() => (updateData['location'] = location)}
						class="select select-bordered w-2/4 rounded-4xl"
					>
						{#each Locations as location}
							<option value={location}>{location}</option>
						{/each}
					</select>
				</div>
			</div>
		{/if}

		<!-- Buttons -->
		<div class="flex items-center gap-1">
			{#if isEditting == false}
				<button
					class="mt-4 h-7 w-2/6 rounded-full bg-[var(--dashboard-edit-schedule-btn)]"
					onclick={() => {
						isEditting = true;
						updateData = {};
					}}
				>
					แก้ไข
				</button>
				{#if is_started == true && is_ended == false}
					<button
						onclick={async () => {
							await endMatch(id);
							is_ended = true;
						}}
						class="btn text-base-content mt-4 h-7 w-4/6 rounded-full bg-red-500 text-[clamp(0.7rem,2vw,1rem)]"
					>
						สิ้นสุดการแข่งขัน
					</button>
				{:else if is_started == true && is_ended == true}
					<button
						class="btn btn-disabled text-base-content mt-4 h-7 w-4/6 rounded-full bg-gray-400 text-[clamp(0.5rem,1.55vw,0.8rem)]"
					>
						การแข่งขันสิ้นสุดแล้ว
					</button>
				{:else}
					<button
						onclick={async () => {
							await startMatch(id);
							is_started = true;
						}}
						class="btn text-base-content mt-4 h-7 w-4/6 rounded-full bg-[var(--dashboard-start-schedule-btn)] text-[clamp(0.7rem,2vw,1rem)]"
					>
						เริ่มการแข่งขัน
					</button>
				{/if}
			{:else}
				<button
					class="mt-4 h-7 w-2/6 rounded-full bg-[var(--dashboard-edit-schedule-btn)]"
					onclick={() => {
						isEditting = false;
						updateSportSchedule(id, updateData);
					}}
				>
					ตกลง
				</button>
				<button
					onclick={async () => {
						await resetMatch(id);
						is_started = false;
						is_ended = false;
						isEditting = false;
					}}
					class="btn text-base-content mt-4 h-7 w-4/6 rounded-full bg-[var(--dashboard-reset-schedule-btn)] text-[clamp(0.7rem,2vw,1rem)]"
				>
					รีเซ็ตตารางนี้
				</button>
			{/if}
		</div>
	</div>
{/if}

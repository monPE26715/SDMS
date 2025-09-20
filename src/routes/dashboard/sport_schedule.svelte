<script lang="ts">
	import { insertSportSchedule, randomId, dateTimeToISOString } from '$lib/utils';
	import { t } from '$lib/i18n';
	import {
		type ColorName,
		type Event,
		type LocationType,
		type SportName,
		SportNames,
		ColorNames,
		SPORTS
	} from '$lib/types/types';
	import { colors } from '$lib/types/dashboard/dashboard_types';
	import ScheduleCard from '$cmp/ScheduleCard.svelte';
	import { sport_schedules } from '$lib/stores';

	let currentSchedule: any[] = $state([]);

	sport_schedules.subscribe((value) => {
		currentSchedule = value;
	});

	let stats = $state({
		totalMembers: colors.reduce((sum, color) => sum + color.count, 0),
		upcomingEvents: 8,
		completedEvents: 12,
		activeCompetitions: 3
	});

	let dummySportSchedule = $state({
		name: 'Football' as SportName,
		type: '',
		date: '',
		startTime: '',
		location: 'A Building' as LocationType,
		Team1: 'TBD' as ColorName,
		Team2: 'TBD' as ColorName
	});

	let events = $state<Event[]>([
		{
			id: '1',
			name: 'Basketball Tournament',
			type: 'Sports',
			date: '2025-08-15',
			startTime: '14:00',
			endTime: '17:00',
			location: 'Football Field',
			description: 'Inter-color basketball competition'
		},
		{
			id: '2',
			name: 'Color Flag Parade',
			type: 'Parades',
			date: '2025-08-20',
			startTime: '09:00',
			location: 'A Building',
			description: 'Traditional color flag parade ceremony'
		}
	]);

	let invalidFields = $state<{ [key: string]: boolean }>({});

	function addSportScheduleCard() {
		invalidFields = {}; // reset previous errors

		// List of required fields
		const requiredFields: (keyof typeof dummySportSchedule)[] = [
			'name',
			'type',
			'date',
			'startTime',
			'Team1',
			'Team2'
		];

		// Check each required field
		let hasError = false;
		for (const field of requiredFields) {
			if (!dummySportSchedule[field]) {
				invalidFields[field] = true;
				hasError = true;
			} else {
				invalidFields[field] = false;
			}
		}

		if (hasError) return; // stop execution, errors exist

		// Build scheduleData
		const scheduleData = {
			name: dummySportSchedule.name,
			type: dummySportSchedule.type,
			date: dummySportSchedule.date,
			startTime: dummySportSchedule.startTime,
			location: dummySportSchedule.location,
			team1: dummySportSchedule.Team1,
			team2: dummySportSchedule.Team2
		};

		dummySportSchedule = {
			name: 'Basketball' as SportName,
			type: '',
			date: dummySportSchedule.date,
			startTime: dummySportSchedule.startTime,
			location: 'A Building' as LocationType,
			Team1: 'TBD' as ColorName,
			Team2: 'TBD' as ColorName
		};

		/* TODO: Make it update overview when add new card */
		let id: string = randomId();
		insertSportSchedule(
			id,
			scheduleData.name,
			scheduleData.team1,
			scheduleData.team2,
			scheduleData.type,
			dateTimeToISOString(scheduleData.date, scheduleData.startTime),
			scheduleData.location
		);

		let newSchedule = [
			...currentSchedule,
			{
				$id: id,
				name: scheduleData.name,
				sport_type: scheduleData.type,
				team1: scheduleData.team1,
				team2: scheduleData.team2,
				is_started: false,
				is_ended: false,
				date: dateTimeToISOString(scheduleData.date, scheduleData.startTime),
				start_time: null,
				location: scheduleData.location,
				$sequence: Date.now(),
				$createdAt: new Date().toISOString(),
				$updatedAt: new Date().toISOString(),
				$permissions: [],
				$databaseId: 'local',
				$tableId: 'upcoming_match'
			}
		];
		console.log(newSchedule);
		sport_schedules.set(newSchedule);
		console.log(currentSchedule);

		console.log('Event added:', scheduleData);
		alert('Event added successfully!');
	}
	console.log(typeof sport_schedules);
	/* // ----- Handlers -----
	function addSportScheduleCard() {
		if (dummySportSchedule.name && dummySportSchedule.date && dummySportSchedule.startTime) {
			const eventData: Event = {
				id: Date.now().toString(),
				name: dummySportSchedule.name,
				type: dummySportSchedule.type as EventType,
				date: dummySportSchedule.date,
				startTime: dummySportSchedule.startTime,
				location: dummySportSchedule.location,
				description: dummySportSchedule.description
			};
			if (dummySportSchedule.hasEndTime && dummySportSchedule.endTime)
				eventData.endTime = dummySportSchedule.endTime;
			console.log(eventData.date);
			console.log(eventData.startTime);

			events.push(eventData);
/* 			dummySportSchedule = {
				name: '',
				type: 'Sports',
				date: '',
				startTime: '',
				endTime: '',
				hasEndTime: false,
				location: 'A Building',
				description: ''
			}; 
		}
	}*/

	function deleteEvent(id: string) {
		events = events.filter((e) => e.id !== id);
	}

	let sportTypes: string[] = $derived.by(() => {
		if (!dummySportSchedule.name) return [];

		const value = SPORTS[dummySportSchedule.name];

		if (Array.isArray(value)) {
			return value; // string[]
		}

		return Object.keys(value);
	});

	$inspect('new Sport Name: ($inspect)', sportTypes);

	/* $effect(() => {
		if (dummySportSchedule.name && SPORTS[dummySportSchedule.name]) {
		const types = SPORTS[dummySportSchedule.name];
		sportTypes = Array.isArray(types) ? types : []; // Ensure sportTypes is always an array
		dummySportSchedule.type = sportTypes[0] ?? 'Sports'; // Set default type
		} else {
		sportTypes = []; // Reset to empty array
		dummySportSchedule.type = 'Sports'; // Reset type
		}
  	}); */
</script>

<div class="border-base-300 rounded-2xl border bg-[var(--menu-background)] p-6">
	<h2 class="text-base-content mb-6 flex items-center gap-3 text-2xl font-bold">
		<svg class="text-base-content/70 h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path
				stroke-linecap="round"
				stroke-linejoin="round"
				stroke-width="2"
				d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
			></path>
		</svg>
		Sport Schedule
	</h2>

	<div class="border-base-300 mb-6 rounded-lg border bg-[var(--menu-background)] p-4">
		<h3 class="text-base-content mb-4 text-lg font-semibold">{$t('event.add_new')}</h3>

		<div class="space-y-4">
			<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
				<div>
					<label class="text-base-content/80 mb-2 block text-sm font-medium">Sport Name</label>
					<select bind:value={dummySportSchedule.name} class="select select-bordered w-full">
						{#each Object.keys(SPORTS) as sport}
							<option value={sport}>{sport}</option>
						{:else}
							<option disabled>No sports available</option>
						{/each}
					</select>
					{#if invalidFields.name}
						<p class="text-sm text-red-500">Sport Name is required</p>
					{/if}
				</div>
				<div>
					<label class="text-base-content/80 mb-2 block text-sm font-medium">Sport Type</label>
					<select bind:value={dummySportSchedule.type} class="select select-bordered w-full">
						{#if dummySportSchedule.name.length > 0}
							{#each sportTypes as sport_type}
								<option value={sport_type}>{sport_type}</option>
							{/each}
						{:else}
							<option disabled>No types available</option>
						{/if}
					</select>
					{#if invalidFields.type}
						<p class="text-sm text-red-500">Sport Type is required</p>
					{/if}
				</div>
			</div>

			<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
				<div>
					<label class="text-base-content/80 mb-2 block text-sm font-medium"
						>{$t('event.date')}</label
					>
					<input
						type="date"
						bind:value={dummySportSchedule.date}
						class="input input-bordered w-full"
					/>
					{#if invalidFields.date}
						<p class="text-sm text-red-500">Date is required</p>
					{/if}
				</div>
				<div>
					<label class="text-base-content/80 mb-2 block text-sm font-medium"
						>{$t('event.start_time')}</label
					>
					<input
						type="time"
						bind:value={dummySportSchedule.startTime}
						class="input input-bordered w-full"
					/>
					{#if invalidFields.startTime}
						<p class="text-sm text-red-500">Start time is required</p>
					{/if}
				</div>
			</div>

			<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
				<div>
					<label class="text-base-content/80 mb-2 block text-sm font-medium"
						>{$t('event.location')}</label
					>
					<select bind:value={dummySportSchedule.location} class="select select-bordered w-full">
						<option value="A Building">A Building</option>
						<option value="B Building">B Building</option>
						<option value="Football Field">Football Field</option>
					</select>
				</div>
			</div>
			<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
				<div>
					<label class="text-base-content/80 mb-2 block text-sm font-medium">Team1</label>
					<select bind:value={dummySportSchedule.Team1} class="select select-bordered w-full">
						{#each ColorNames as name}
							<option value={name}>{name}</option>
						{:else}
							<option disabled>No sports available</option>
						{/each}
						{#if invalidFields.Team1}
							<p class="text-sm text-red-500">Team 1 is required</p>
						{/if}
					</select>
				</div>
				<div>
					<label class="text-base-content/80 mb-2 block text-sm font-medium">Team2</label>
					<select bind:value={dummySportSchedule.Team2} class="select select-bordered w-full">
						{#each ColorNames as name}
							<option value={name}>{name}</option>
						{:else}
							<option disabled>No sports available</option>
						{/each}
						{#if invalidFields.Team2}
							<p class="text-sm text-red-500">Team 2 is required</p>
						{/if}
					</select>
				</div>
			</div>

			<ScheduleCard
				name={dummySportSchedule.name}
				sport_type={dummySportSchedule.type}
				team1={dummySportSchedule.Team1}
				team2={dummySportSchedule.Team2}
				time={dummySportSchedule.startTime}
				card_status="not_started"
			/>

			<button
				onclick={addSportScheduleCard}
				class="w-full rounded bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700"
			>
				{$t('event.add_event')}
			</button>
		</div>
	</div>
</div>

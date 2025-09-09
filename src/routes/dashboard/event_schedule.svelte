<script lang="ts">
	import { updateScoreX } from '$lib/utils';
	import { t } from '$lib/i18n';

	import type { ColorName, EventType, Event, LocationType } from '$lib/types/types';
	import { colors } from '$lib/types/dashboard/dashboard_types';

	let stats = $state({
		totalMembers: colors.reduce((sum, color) => sum + color.count, 0),
		upcomingEvents: 8,
		completedEvents: 12,
		activeCompetitions: 3
	});

	let newEvent = $state({
		name: '',
		type: 'Sports' as EventType,
		date: '',
		startTime: '',
		endTime: '',
		hasEndTime: false,
		location: 'A Building' as LocationType,
		description: ''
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

	// ----- Handlers -----
	function addEvent() {
		if (newEvent.name && newEvent.date && newEvent.startTime) {
			const eventData: Event = {
				id: Date.now().toString(),
				name: newEvent.name,
				type: newEvent.type,
				date: newEvent.date,
				startTime: newEvent.startTime,
				location: newEvent.location,
				description: newEvent.description
			};
			if (newEvent.hasEndTime && newEvent.endTime) eventData.endTime = newEvent.endTime;
			console.log(eventData.date);
			console.log(eventData.startTime);

			events.push(eventData);
			newEvent = {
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
	}

	function deleteEvent(id: string) {
		events = events.filter((e) => e.id !== id);
	}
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
		{$t('event.schedule_title')}
	</h2>

	<div class="border-base-300 mb-6 rounded-lg border bg-[var(--menu-background)] p-4">
		<h3 class="text-base-content mb-4 text-lg font-semibold">{$t('event.add_new')}</h3>

		<div class="space-y-4">
			<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
				<div>
					<label class="text-base-content/80 mb-2 block text-sm font-medium"
						>{$t('event.name')}</label
					>
					<input type="text" bind:value={newEvent.name} class="input input-bordered w-full" />
				</div>

				<div>
					<label class="text-base-content/80 mb-2 block text-sm font-medium"
						>{$t('event.type')}</label
					>
					<select bind:value={newEvent.type} class="select select-bordered w-full">
						<option value="Sports">{$t('categories.sports')}</option>
						<option value="Parades">{$t('categories.parades')}</option>
						<option value="Cheering">{$t('categories.cheering')}</option>
						<option value="Meeting">{$t('categories.meeting')}</option>
					</select>
				</div>
			</div>

			<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
				<div>
					<label class="text-base-content/80 mb-2 block text-sm font-medium"
						>{$t('event.date')}</label
					>
					<input type="date" bind:value={newEvent.date} class="input input-bordered w-full" />
				</div>
				<div>
					<label class="text-base-content/80 mb-2 block text-sm font-medium"
						>{$t('event.start_time')}</label
					>
					<input type="time" bind:value={newEvent.startTime} class="input input-bordered w-full" />
				</div>
			</div>

			<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
				<div>
					<label class="text-base-content/80 mb-2 block text-sm font-medium"
						>{$t('event.location')}</label
					>
					<select bind:value={newEvent.location} class="select select-bordered w-full">
						<option value="A Building">A Building</option>
						<option value="B Building">B Building</option>
						<option value="Football Field">Football Field</option>
					</select>
				</div>

				<div>
					<div class="mb-2 flex items-center gap-2">
						<input type="checkbox" bind:checked={newEvent.hasEndTime} class="checkbox" />
						<label class="text-base-content/80 text-sm font-medium"
							>{$t('event.set_end_time')}</label
						>
					</div>

					{#if newEvent.hasEndTime}
						<input type="time" bind:value={newEvent.endTime} class="input input-bordered w-full" />
					{:else}
						<div
							class="border-base-300 text-base-content/60 w-full rounded border bg-[var(--menu-background)] px-3 py-2 text-sm"
						>
							{$t('event.no_end_time')}
						</div>
					{/if}
				</div>
			</div>

			<div>
				<label class="text-base-content/80 mb-2 block text-sm font-medium"
					>{$t('event.description')}</label
				>
				<textarea
					bind:value={newEvent.description}
					rows="3"
					class="textarea textarea-bordered w-full"
				></textarea>
			</div>

			<button
				onclick={addEvent}
				class="w-full rounded bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700"
			>
				{$t('event.add_event')}
			</button>
		</div>
	</div>

	<div class="space-y-3">
		<h3 class="text-base-content text-lg font-semibold">{$t('event.upcoming')}</h3>
		{#each events as event}
			<div class="border-base-300 rounded-lg border bg-[var(--menu-background)] p-4">
				<div class="flex items-start justify-between">
					<div class="flex-1">
						<h4 class="text-base-content font-semibold">{event.name}</h4>
						<p class="text-base-content/70 text-sm">
							{event.type} • {event.date} · {event.startTime}{#if event.endTime}
								– {event.endTime}{/if}
						</p>
						<p class="text-base-content/70 text-sm">{event.location}</p>
						{#if event.description}
							<p class="text-base-content/80 mt-2 text-sm">{event.description}</p>
						{/if}
					</div>
					<button onclick={() => deleteEvent(event.id)} class="text-error hover:text-error/80 p-1">
						<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
							></path>
						</svg>
					</button>
				</div>
			</div>
		{/each}
	</div>
</div>

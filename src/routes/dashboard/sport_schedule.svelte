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

	let dummySportSchedule = $state({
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
		if (dummySportSchedule.name && dummySportSchedule.date && dummySportSchedule.startTime) {
			const eventData: Event = {
				id: Date.now().toString(),
				name: dummySportSchedule.name,
				type: dummySportSchedule.type,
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
			dummySportSchedule = {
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
		Sport Schedule
	</h2>

	<div class="border-base-300 mb-6 rounded-lg border bg-[var(--menu-background)] p-4">
		<h3 class="text-base-content mb-4 text-lg font-semibold">{$t('event.add_new')}</h3>

		<div class="space-y-4">
			<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
				<div>
					<label class="text-base-content/80 mb-2 block text-sm font-medium"
						>{$t('event.type')}</label
					>
					<select bind:value={dummySportSchedule.type} class="select select-bordered w-full">
						<option value="Sports">{$t('categories.sports')}</option>
						<option value="Parades">{$t('categories.parades')}</option>
						<option value="Cheering">{$t('categories.cheering')}</option>
						<option value="Meeting">{$t('categories.meeting')}</option>
					</select>
				</div>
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
					<label class="text-base-content/80 mb-2 block text-sm font-medium"
						>{$t('event.date')}</label
					>
					<input
						type="date"
						bind:value={dummySportSchedule.date}
						class="input input-bordered w-full"
					/>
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
				</div>
			</div>

			<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
				<div>
					<label class="text-base-content/80 mb-2 block text-sm font-medium">Team1</label>
					<select bind:value={dummySportSchedule.location} class="select select-bordered w-full">
						<option value="A Building">A Building</option>
						<option value="B Building">B Building</option>
						<option value="Football Field">Football Field</option>
					</select>
				</div>
				<div>
					<label class="text-base-content/80 mb-2 block text-sm font-medium">Team2</label>
					<select bind:value={dummySportSchedule.location} class="select select-bordered w-full">
						<option value="A Building">A Building</option>
						<option value="B Building">B Building</option>
						<option value="Football Field">Football Field</option>
					</select>
				</div>
			</div>

			<button
				onclick={addEvent}
				class="w-full rounded bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700"
			>
				{$t('event.add_event')}
			</button>
		</div>
	</div>
</div>

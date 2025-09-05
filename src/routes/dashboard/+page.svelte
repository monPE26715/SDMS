<script lang="ts">
	// Define types
	type ColorName = 'Red' | 'Blue' | 'Green' | 'Yellow' | 'Purple' | 'Pink';
	type EventType = 'Sports' | 'Parades' | 'Cheering' | 'Meeting';
	type LocationType = 'A Building' | 'B Building' | 'Football Field';

	type Event = {
		id: string;
		name: string;
		type: EventType;
		date: string;
		startTime: string;
		endTime?: string;
		location: LocationType;
		description: string;
	};

	type Member = {
		id: string;
		name: string;
		studentId: string;
		color: ColorName;
		events: EventType[];
	};

	// Color teams data
	const colors: { name: ColorName; bg: string; text: string; count: number }[] = [
		{ name: 'Red', bg: 'bg-red-500', text: 'text-red-500', count: 45 },
		{ name: 'Blue', bg: 'bg-blue-500', text: 'text-blue-500', count: 42 },
		{ name: 'Green', bg: 'bg-green-500', text: 'text-green-500', count: 48 },
		{ name: 'Yellow', bg: 'bg-yellow-500', text: 'text-yellow-500', count: 41 },
		{ name: 'Purple', bg: 'bg-purple-500', text: 'text-purple-500', count: 46 },
		{ name: 'Pink', bg: 'bg-pink-500', text: 'text-pink-500', count: 43 }
	];

	// Dashboard stats
	let stats = $state({
		totalMembers: colors.reduce((sum, color) => sum + color.count, 0),
		upcomingEvents: 8,
		completedEvents: 12,
		activeCompetitions: 3
	});

	// Event form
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

	// Member form
	let newMember = $state({
		name: '',
		studentId: '',
		color: 'Red' as ColorName,
		events: [] as EventType[]
	});

	// Score update form
	let scoreUpdate = $state({
		color: 'Red' as ColorName,
		category: 'Sports' as EventType,
		score: 0
	});

	// Sample events data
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

	// Functions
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

			if (newEvent.hasEndTime && newEvent.endTime) {
				eventData.endTime = newEvent.endTime;
			}

			events.push(eventData);

			// Reset form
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
		events = events.filter((event) => event.id !== id);
	}

	function addMember() {
		if (newMember.name && newMember.studentId) {
			console.log('Adding member:', newMember);
			// Reset form
			newMember = {
				name: '',
				studentId: '',
				color: 'Red',
				events: []
			};
		}
	}

	function updateScore() {
		if (scoreUpdate.score > 0) {
			console.log('Updating score:', scoreUpdate);
			// Reset form
			scoreUpdate = {
				color: 'Red',
				category: 'Sports',
				score: 0
			};
		}
	}
</script>

<!-- Admin Dashboard -->
<div class="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 py-8">
	<div class="mx-auto max-w-7xl px-4">
		<!-- Header -->
		<div class="mb-8 text-center">
			<h1 class="mb-2 text-4xl font-bold text-white">Admin Dashboard</h1>
			<p class="text-gray-300">Manage events, members, and competition data</p>
		</div>

		<!-- Stats Overview -->
		<div class="mb-8 grid grid-cols-1 gap-6 md:grid-cols-4">
			<!-- Total Members -->
			<div class="rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 p-6 text-white">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm font-medium text-blue-100">Total Members</p>
						<p class="text-3xl font-bold">{stats.totalMembers}</p>
					</div>
					<svg class="h-8 w-8 text-blue-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
						></path>
					</svg>
				</div>
			</div>

			<!-- Upcoming Events -->
			<div class="rounded-xl bg-gradient-to-r from-green-600 to-green-500 p-6 text-white">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm font-medium text-green-100">Upcoming Events</p>
						<p class="text-3xl font-bold">{stats.upcomingEvents}</p>
					</div>
					<svg class="h-8 w-8 text-green-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
						></path>
					</svg>
				</div>
			</div>

			<!-- Completed Events -->
			<div class="rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 p-6 text-white">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm font-medium text-purple-100">Completed Events</p>
						<p class="text-3xl font-bold">{stats.completedEvents}</p>
					</div>
					<svg
						class="h-8 w-8 text-purple-100"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
						></path>
					</svg>
				</div>
			</div>

			<!-- Active Competitions -->
			<div class="rounded-xl bg-gradient-to-r from-orange-600 to-orange-500 p-6 text-white">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm font-medium text-orange-100">Active Competitions</p>
						<p class="text-3xl font-bold">{stats.activeCompetitions}</p>
					</div>
					<svg
						class="h-8 w-8 text-orange-100"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M13 10V3L4 14h7v7l9-11h-7z"
						></path>
					</svg>
				</div>
			</div>
		</div>

		<!-- Color Teams Overview -->
		<div class="mb-8 rounded-2xl border border-gray-700 bg-gray-800 p-6">
			<h2 class="mb-6 flex items-center gap-3 text-2xl font-bold text-white">
				<svg class="h-6 w-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
					></path>
				</svg>
				Color Teams Overview
			</h2>
			<div class="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
				{#each colors as color}
					<div class="rounded-lg border border-gray-600 bg-gray-700 p-4">
						<div class="mb-2 flex items-center gap-3">
							<div class={`h-4 w-4 rounded-full ${color.bg}`}></div>
							<span class="font-semibold text-white">{color.name}</span>
						</div>
						<p class={`text-2xl font-bold ${color.text}`}>{color.count}</p>
						<p class="text-sm text-gray-400">members</p>
					</div>
				{/each}
			</div>
		</div>

		<!-- Main Content Grid -->
		<div class="grid grid-cols-1 gap-8 lg:grid-cols-2">
			<!-- Event Schedule Management -->
			<div class="rounded-2xl border border-gray-700 bg-gray-800 p-6">
				<h2 class="mb-6 flex items-center gap-3 text-2xl font-bold text-white">
					<svg class="h-6 w-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
						></path>
					</svg>
					Event Schedule
				</h2>

				<!-- Add Event Form -->
				<div class="mb-6 rounded-lg border border-gray-600 bg-gray-700 p-4">
					<h3 class="mb-4 text-lg font-semibold text-white">Add New Event</h3>
					<div class="space-y-4">
						<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
							<div>
								<label class="mb-2 block text-sm font-medium text-gray-300">Event Name</label>
								<input
									type="text"
									bind:value={newEvent.name}
									placeholder="Enter event name"
									class="w-full rounded border border-gray-500 bg-gray-600 px-3 py-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
								/>
							</div>
							<div>
								<label for="select" class="mb-2 block text-sm font-medium text-gray-300">Type</label
								>
								<select
									bind:value={newEvent.type}
									class="w-full rounded border border-gray-500 bg-gray-600 px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
								>
									<option value="Sports">Sports</option>
									<option value="Parades">Parades</option>
									<option value="Cheering">Cheering</option>
									<option value="Meeting">Meeting</option>
								</select>
							</div>
						</div>
						<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
							<div>
								<label class="mb-2 block text-sm font-medium text-gray-300">Date</label>
								<input
									type="date"
									bind:value={newEvent.date}
									class="w-full rounded border border-gray-500 bg-gray-600 px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
								/>
							</div>
							<div>
								<label class="mb-2 block text-sm font-medium text-gray-300">Start Time</label>
								<input
									type="time"
									bind:value={newEvent.startTime}
									class="w-full rounded border border-gray-500 bg-gray-600 px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
								/>
							</div>
						</div>
						<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
							<div>
								<label class="mb-2 block text-sm font-medium text-gray-300">Location</label>
								<select
									bind:value={newEvent.location}
									class="w-full rounded border border-gray-500 bg-gray-600 px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
								>
									<option value="A Building">A Building</option>
									<option value="B Building">B Building</option>
									<option value="Football Field">Football Field</option>
								</select>
							</div>
							<div>
								<div class="mb-2 flex items-center gap-2">
									<input type="checkbox" bind:checked={newEvent.hasEndTime} class="rounded" />
									<label class="text-sm font-medium text-gray-300">Set End Time</label>
								</div>
								{#if newEvent.hasEndTime}
									<input
										type="time"
										bind:value={newEvent.endTime}
										placeholder="End time"
										class="w-full rounded border border-gray-500 bg-gray-600 px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
									/>
								{:else}
									<div
										class="w-full rounded border border-gray-600 bg-gray-700 px-3 py-2 text-sm text-gray-400"
									>
										No end time required
									</div>
								{/if}
							</div>
						</div>
						<div>
							<label class="mb-2 block text-sm font-medium text-gray-300">Description</label>
							<textarea
								bind:value={newEvent.description}
								placeholder="Enter event description"
								rows="3"
								class="w-full rounded border border-gray-500 bg-gray-600 px-3 py-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
							></textarea>
						</div>
						<button
							onclick={addEvent}
							class="w-full rounded bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700"
						>
							Add Event
						</button>
					</div>
				</div>

				<!-- Events List -->
				<div class="space-y-3">
					<h3 class="text-lg font-semibold text-white">Upcoming Events</h3>
					{#each events as event}
						<div class="rounded-lg border border-gray-600 bg-gray-700 p-4">
							<div class="flex items-start justify-between">
								<div class="flex-1">
									<h4 class="font-semibold text-white">{event.name}</h4>
									<p class="text-sm text-gray-400">
										{event.type} • {event.date} at {event.startTime}
										{#if event.endTime}
											- {event.endTime}{/if}
									</p>
									<p class="text-sm text-gray-400">{event.location}</p>
									{#if event.description}
										<p class="mt-2 text-sm text-gray-300">{event.description}</p>
									{/if}
								</div>
								<button
									onclick={() => deleteEvent(event.id)}
									class="p-1 text-red-400 hover:text-red-300"
								>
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

			<!-- Member Management & Scoreboard -->
			<div class="space-y-8">
				<!-- Scoreboard Management -->
				<div class="rounded-2xl border border-gray-700 bg-gray-800 p-6">
					<h2 class="mb-6 flex items-center gap-3 text-2xl font-bold text-white">
						<svg
							class="h-6 w-6 text-gray-300"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
							></path>
						</svg>
						Score Management
					</h2>

					<div class="rounded-lg border border-gray-600 bg-gray-700 p-4">
						<h3 class="mb-4 text-lg font-semibold text-white">Update Scores</h3>
						<div class="space-y-4">
							<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
								<div>
									<label class="mb-2 block text-sm font-medium text-gray-300">Color Team</label>
									<select
										bind:value={scoreUpdate.color}
										class="w-full rounded border border-gray-500 bg-gray-600 px-3 py-2 text-white focus:ring-2 focus:ring-yellow-500 focus:outline-none"
									>
										{#each colors as color}
											<option value={color.name}>{color.name}</option>
										{/each}
									</select>
								</div>
								<div>
									<label class="mb-2 block text-sm font-medium text-gray-300">Category</label>
									<select
										bind:value={scoreUpdate.category}
										class="w-full rounded border border-gray-500 bg-gray-600 px-3 py-2 text-white focus:ring-2 focus:ring-yellow-500 focus:outline-none"
									>
										<option value="Sports">Sports</option>
										<option value="Parades">Parades</option>
										<option value="Cheering">Cheering</option>
									</select>
								</div>
							</div>
							<div>
								<label class="mb-2 block text-sm font-medium text-gray-300">Score</label>
								<input
									type="number"
									bind:value={scoreUpdate.score}
									placeholder="Enter score"
									min="0"
									max="100"
									class="w-full rounded border border-gray-500 bg-gray-600 px-3 py-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-yellow-500 focus:outline-none"
								/>
							</div>
							<button
								onclick={updateScore}
								class="w-full rounded bg-yellow-600 px-4 py-2 font-medium text-white transition-colors hover:bg-yellow-700"
							>
								Update Score
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>

<script lang="ts">
	import { onMount } from 'svelte';
	import { fly, scale } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { page } from '$app/stores';
	import { t } from '$lib/i18n';

	// Types for our data structure
	interface SportsMatch {
		id: string;
		sport: string;
		time: string;
		matchNo: string;
		status: 'upcoming' | 'live' | 'completed';
	}

	interface OtherEvent {
		id: string;
		topic: string;
		date: string;
		location: string;
		time: string;
		hostedBy: string;
	}

	interface DayEvent {
		id: string;
		type: 'sports' | 'other';
		title: string;
		data: SportsMatch[] | OtherEvent;
	}

	interface CalendarDay {
		date: Date;
		events: DayEvent[];
	}

	// State variables
	let currentMonth = new Date();
	let selectedDay: CalendarDay | null = null;
	let selectedEvent: DayEvent | null = null;
	let selectedSport: string | null = null;
	let showDayView = false;
	let showEventPopup = false;
	let showSportsPopup = false;

	// Mock data for demonstration
	const mockEvents: { [key: string]: DayEvent[] } = {
		'2025-08-15': [
			{
				id: 'sports-1',
				type: 'sports',
				title: 'Sports Matches',
				data: [
					{ id: 's1', sport: 'Football', time: '14:00', matchNo: 'M001', status: 'upcoming' },
					{ id: 's2', sport: 'Basketball', time: '16:30', matchNo: 'M002', status: 'live' },
					{ id: 's3', sport: 'Tennis', time: '19:00', matchNo: 'M003', status: 'upcoming' }
				]
			},
			{
				id: 'other-1',
				type: 'other',
				title: 'Annual Conference',
				data: {
					id: 'o1',
					topic: 'Tech Innovation Summit',
					date: '2025-08-15',
					location: 'Convention Center',
					time: '09:00 - 17:00',
					hostedBy: 'Tech Corp'
				}
			}
		],
		'2025-08-20': [
			{
				id: 'sports-2',
				type: 'sports',
				title: 'Championship Games',
				data: [
					{ id: 's4', sport: 'Soccer', time: '15:00', matchNo: 'C001', status: 'upcoming' },
					{ id: 's5', sport: 'Volleyball', time: '18:00', matchNo: 'C002', status: 'upcoming' }
				]
			}
		],
		'2025-08-25': [
			{
				id: 'other-2',
				type: 'other',
				title: 'Workshop',
				data: {
					id: 'o2',
					topic: 'AI Development Workshop',
					date: '2025-08-25',
					location: 'Innovation Lab',
					time: '10:00 - 15:00',
					hostedBy: 'AI Institute'
				}
			}
		]
	};

	// Calendar generation
	function generateCalendarDays(month: Date): CalendarDay[] {
		const year = month.getFullYear();
		const monthIndex = month.getMonth();
		const firstDay = new Date(year, monthIndex, 1);
		const lastDay = new Date(year, monthIndex + 1, 0);
		const startDate = new Date(firstDay);
		startDate.setDate(startDate.getDate() - firstDay.getDay());

		const days: CalendarDay[] = [];
		const current = new Date(startDate);

		// Generate 6 weeks (42 days) to fill the calendar grid
		for (let i = 0; i < 42; i++) {
			const dateKey = current.toISOString().split('T')[0];
			const events = mockEvents[dateKey] || [];

			days.push({
				date: new Date(current),
				events
			});

			current.setDate(current.getDate() + 1);
		}

		return days;
	}

	$: calendarDays = generateCalendarDays(currentMonth);

	// Event handlers
	function handleDayClick(day: CalendarDay) {
		if (day.events.length === 0) return;
		selectedDay = day;
		showDayView = true;
	}

	function handleEventClick(event: DayEvent) {
		selectedEvent = event;
		if (event.type === 'sports') {
			showSportsPopup = true;
		} else {
			showEventPopup = true;
		}
	}

	function handleSportClick(sport: string | null) {
		selectedSport = selectedSport === sport ? null : sport;
	}

	function closeDayView() {
		showDayView = false;
		selectedDay = null;
		setTimeout(() => {
			selectedEvent = null;
			selectedSport = null;
			showEventPopup = false;
			showSportsPopup = false;
		}, 300);
	}

	function closePopup() {
		selectedEvent = null;
		selectedSport = null;
		showEventPopup = false;
		showSportsPopup = false;
	}

	function navigateMonth(direction: number) {
		currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + direction, 1);
	}

	// Helper functions
	function formatDate(date: Date): string {
		return date.toLocaleDateString('en-US', {
			weekday: 'long',
			year: 'numeric',
			month: 'long',
			day: 'numeric'
		});
	}

	function isToday(date: Date): boolean {
		const today = new Date();
		return date.toDateString() === today.toDateString();
	}

	function isCurrentMonth(date: Date): boolean {
		return date.getMonth() === currentMonth.getMonth();
	}

	function getSportsMatches(event: DayEvent, sport?: string): SportsMatch[] {
		if (event.type !== 'sports' || !Array.isArray(event.data)) return [];
		return sport
			? (event.data as SportsMatch[]).filter((match) => match.sport === sport)
			: (event.data as SportsMatch[]);
	}

	function getUniqueSports(event: DayEvent): string[] {
		if (event.type !== 'sports' || !Array.isArray(event.data)) return [];
		const sports = (event.data as SportsMatch[]).map((match) => match.sport);
		return [...new Set(sports)];
	}
</script>

<div class="bg-base-100 bg-main relative min-h-screen p-4">
	<!-- Navigation Buttons -->
	<div class="mb-6 flex justify-center gap-4">
		<a
			href="/event"
			class="btn {$page.url.pathname === '/event'
				? 'btn-primary'
				: 'btn-outline btn-primary'} rounded-lg px-6 py-2"
		>
			{$t('nav.event_calendar')}
		</a>
		<a
			href="/sport-event"
			class="btn {$page.url.pathname === '/sport-event'
				? 'btn-primary'
				: 'btn-outline btn-primary'} rounded-lg px-6 py-2"
		>
			{$t('nav.sport_schedule')}
		</a>
	</div>

	{#if showDayView && selectedDay && !showSportsPopup && !showEventPopup}
		<div class="fixed inset-0 z-50 flex items-center justify-center">
			<div
				class="absolute inset-0 bg-black/40 backdrop-blur-sm transition-all"
				on:click={closeDayView}
			></div>
			<div class="relative z-60 mx-auto w-full max-w-lg">
				<button
					class="btn btn-ghost btn-circle absolute top-3 right-3 z-70"
					aria-label="Close"
					on:click={closeDayView}
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-6 w-6"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M6 18L18 6M6 6l12 12"
						/>
					</svg>
				</button>
				<div
					class="card bg-base-100 animate-popup-in shadow-2xl"
					transition:scale={{ duration: 400, start: 0.3, easing: cubicOut }}
				>
					<div class="card-body">
						<div class="mb-6">
							<h2 class="text-base-content text-2xl font-bold">{formatDate(selectedDay.date)}</h2>
							<div class="text-base-content/60 text-sm">
								{selectedDay.events.length} events scheduled
							</div>
						</div>
						<div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
							{#each selectedDay.events as event}
								<button
									type="button"
									class="card bg-base-200 hover:bg-base-300 hover:border-primary cursor-pointer border-2 border-transparent text-left transition-all duration-200"
									class:border-primary={event.type === 'sports'}
									class:border-secondary={event.type === 'other'}
									on:click={() => handleEventClick(event)}
									aria-label={event.title}
								>
									<div class="card-body p-4">
										<div class="flex items-start justify-between">
											<div class="flex-1">
												<h3 class="card-title text-lg">
													{event.title}
													<div
														class="badge"
														class:badge-primary={event.type === 'sports'}
														class:badge-secondary={event.type === 'other'}
													>
														{event.type}
													</div>
												</h3>
												<div class="text-base-content/60 mt-2 text-sm">
													{#if event.type === 'sports' && Array.isArray(event.data)}
														<div class="flex items-center gap-2">
															<svg
																xmlns="http://www.w3.org/2000/svg"
																class="h-4 w-4"
																fill="none"
																viewBox="0 0 24 24"
																stroke="currentColor"
															>
																<path
																	stroke-linecap="round"
																	stroke-linejoin="round"
																	stroke-width="2"
																	d="M13 10V3L4 14h7v7l9-11h-7z"
																/>
															</svg>
															{event.data.length} matches scheduled
														</div>
													{:else if event.type === 'other'}
														<div class="flex items-center gap-2">
															<svg
																xmlns="http://www.w3.org/2000/svg"
																class="h-4 w-4"
																fill="none"
																viewBox="0 0 24 24"
																stroke="currentColor"
															>
																<path
																	stroke-linecap="round"
																	stroke-linejoin="round"
																	stroke-width="2"
																	d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
																/>
															</svg>
															{event.data.time}
														</div>
													{/if}

													{#if (showSportsPopup && selectedEvent && selectedEvent.type === 'sports') || (showEventPopup && selectedEvent && selectedEvent.type === 'other')}
														<div class="fixed inset-0 z-50 flex items-center justify-center">
															<div
																class="absolute inset-0 bg-black/40 backdrop-blur-sm transition-all"
																on:click={closePopup}
															></div>
															<div class="relative z-60 mx-auto w-full max-w-2xl">
																<button
																	class="btn btn-ghost btn-circle absolute top-3 right-3 z-70"
																	aria-label="Close"
																	on:click={closePopup}
																>
																	<svg
																		xmlns="http://www.w3.org/2000/svg"
																		class="h-6 w-6"
																		fill="none"
																		viewBox="0 0 24 24"
																		stroke="currentColor"
																	>
																		<path
																			stroke-linecap="round"
																			stroke-linejoin="round"
																			stroke-width="2"
																			d="M6 18L18 6M6 6l12 12"
																		/>
																	</svg>
																</button>
																{#if showSportsPopup && selectedEvent && selectedEvent.type === 'sports'}
																	<div
																		class="modal-box animate-popup-in max-w-2xl"
																		transition:scale={{ duration: 200 }}
																	>
																		<div class="mb-6 flex items-center justify-between">
																			<h3 class="text-2xl font-bold">Sports Matches</h3>
																		</div>
																		<div class="space-y-4">
																			{#each getUniqueSports(selectedEvent) as sport}
																				<div
																					class="collapse-plus bg-base-200 collapse"
																					class:collapse-open={selectedSport === sport}
																				>
																					<input
																						type="checkbox"
																						class="peer"
																						checked={selectedSport === sport}
																						on:change={() =>
																							handleSportClick(
																								selectedSport === sport ? null : sport
																							)}
																					/>
																					<div
																						class="collapse-title flex items-center justify-between text-xl font-medium"
																					>
																						<div class="flex items-center gap-3">
																							<div class="avatar placeholder">
																								<div
																									class="bg-primary text-primary-content w-8 rounded-full"
																								>
																									<span class="text-xs">{sport[0]}</span>
																								</div>
																							</div>
																							{sport}
																						</div>
																						<div class="badge badge-primary">
																							{getSportsMatches(selectedEvent, sport).length} matches
																						</div>
																					</div>
																					{#if selectedSport === sport}
																						<div
																							class="collapse-content"
																							transition:fly={{ y: -20, duration: 200 }}
																						>
																							<div class="space-y-2">
																								{#each getSportsMatches(selectedEvent, sport) as match}
																									<div class="card bg-base-100 shadow-sm">
																										<div class="card-body p-4">
																											<div
																												class="grid grid-cols-3 items-center gap-4"
																											>
																												<div class="flex items-center gap-2">
																													<svg
																														xmlns="http://www.w3.org/2000/svg"
																														class="h-4 w-4"
																														fill="none"
																														viewBox="0 0 24 24"
																														stroke="currentColor"
																													>
																														<path
																															stroke-linecap="round"
																															stroke-linejoin="round"
																															stroke-width="2"
																															d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
																														/>
																													</svg>
																													<span class="font-semibold"
																														>{match.time}</span
																													>
																												</div>
																												<div class="text-center">
																													<div class="badge badge-outline">
																														Match {match.matchNo}
																													</div>
																												</div>
																												<div class="text-right">
																													<div
																														class="badge"
																														class:badge-error={match.status ===
																															'live'}
																														class:badge-success={match.status ===
																															'completed'}
																														class:badge-warning={match.status ===
																															'upcoming'}
																													>
																														{match.status}
																													</div>
																												</div>
																											</div>
																										</div>
																									</div>
																								{/each}
																							</div>
																						</div>
																					{/if}
																				</div>
																			{/each}
																		</div>
																	</div>
																{/if}
																{#if showEventPopup && selectedEvent && selectedEvent.type === 'other'}
																	<div
																		class="modal-box animate-popup-in"
																		transition:scale={{ duration: 200 }}
																	>
																		<div class="mb-6 flex items-center justify-between">
																			<h3 class="text-2xl font-bold">Event Details</h3>
																		</div>
																		<div class="space-y-4">
																			<div class="card bg-base-200">
																				<div class="card-body p-4">
																					<div class="grid gap-4">
																						<div class="flex items-start gap-3">
																							<svg
																								xmlns="http://www.w3.org/2000/svg"
																								class="text-primary mt-1 h-5 w-5"
																								fill="none"
																								viewBox="0 0 24 24"
																								stroke="currentColor"
																							>
																								<path
																									stroke-linecap="round"
																									stroke-linejoin="round"
																									stroke-width="2"
																									d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
																								/>
																							</svg>
																							<div>
																								<div
																									class="text-base-content/60 text-sm font-semibold"
																								>
																									Topic
																								</div>
																								<div class="text-base-content">
																									{selectedEvent.data.topic}
																								</div>
																							</div>
																						</div>
																						<div class="flex items-start gap-3">
																							<svg
																								xmlns="http://www.w3.org/2000/svg"
																								class="text-primary mt-1 h-5 w-5"
																								fill="none"
																								viewBox="0 0 24 24"
																								stroke="currentColor"
																							>
																								<path
																									stroke-linecap="round"
																									stroke-linejoin="round"
																									stroke-width="2"
																									d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
																								/>
																							</svg>
																							<div>
																								<div
																									class="text-base-content/60 text-sm font-semibold"
																								>
																									Date
																								</div>
																								<div class="text-base-content">
																									{selectedEvent.data.date}
																								</div>
																							</div>
																						</div>
																						<div class="flex items-start gap-3">
																							<svg
																								xmlns="http://www.w3.org/2000/svg"
																								class="text-primary mt-1 h-5 w-5"
																								fill="none"
																								viewBox="0 0 24 24"
																								stroke="currentColor"
																							>
																								<path
																									stroke-linecap="round"
																									stroke-linejoin="round"
																									stroke-width="2"
																									d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
																								/>
																							</svg>
																							<div>
																								<div
																									class="text-base-content/60 text-sm font-semibold"
																								>
																									Time
																								</div>
																								<div class="text-base-content">
																									{selectedEvent.data.time}
																								</div>
																							</div>
																						</div>
																						<div class="flex items-start gap-3">
																							<svg
																								xmlns="http://www.w3.org/2000/svg"
																								class="text-primary mt-1 h-5 w-5"
																								fill="none"
																								viewBox="0 0 24 24"
																								stroke="currentColor"
																							>
																								<path
																									stroke-linecap="round"
																									stroke-linejoin="round"
																									stroke-width="2"
																									d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
																								/>
																								<path
																									stroke-linecap="round"
																									stroke-linejoin="round"
																									stroke-width="2"
																									d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
																								/>
																							</svg>
																							<div>
																								<div
																									class="text-base-content/60 text-sm font-semibold"
																								>
																									Location
																								</div>
																								<div class="text-base-content">
																									{selectedEvent.data.location}
																								</div>
																							</div>
																						</div>
																						<div class="flex items-start gap-3">
																							<svg
																								xmlns="http://www.w3.org/2000/svg"
																								class="text-primary mt-1 h-5 w-5"
																								fill="none"
																								viewBox="0 0 24 24"
																								stroke="currentColor"
																							>
																								<path
																									stroke-linecap="round"
																									stroke-linejoin="round"
																									stroke-width="2"
																									d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
																								/>
																							</svg>
																							<div>
																								<div
																									class="text-base-content/60 text-sm font-semibold"
																								>
																									Hosted by
																								</div>
																								<div class="text-base-content">
																									{selectedEvent.data.hostedBy}
																								</div>
																							</div>
																						</div>
																					</div>
																				</div>
																			</div>
																		</div>
																	</div>
																{/if}
															</div>
														</div>
													{/if}
												</div>
											</div>
											<svg
												xmlns="http://www.w3.org/2000/svg"
												class="text-base-content/40 h-5 w-5"
												fill="none"
												viewBox="0 0 24 24"
												stroke="currentColor"
											>
												<path
													stroke-linecap="round"
													stroke-linejoin="round"
													stroke-width="2"
													d="M9 5l7 7-7 7"
												/>
											</svg>
										</div>
									</div>
								</button>
							{/each}
						</div>
					</div>
				</div>
			</div>
		</div>
	{/if}
	<div class={showDayView ? 'pointer-events-none transition-all' : ''}>
		<!-- Calendar Header -->
		<div class="card bg-base-100 mb-4 shadow-xl md:mb-6">
			<div class="card-body p-4 md:p-6">
				<div class="flex items-center justify-between">
					<div class="flex items-center gap-2 md:gap-4">
						<button
							class="btn btn-circle btn-primary btn-sm md:btn-md"
							on:click={() => navigateMonth(-1)}
							aria-label="Previous month"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-4 w-4 md:h-6 md:w-6"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M15 19l-7-7 7-7"
								/>
							</svg>
						</button>
						<h1 class="text-base-content text-xl font-bold md:text-3xl">
							{currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
						</h1>
						<button
							class="btn btn-circle btn-primary btn-sm md:btn-md"
							on:click={() => navigateMonth(1)}
							aria-label="Next month"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-4 w-4 md:h-6 md:w-6"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M9 5l7 7-7 7"
								/>
							</svg>
						</button>
					</div>
					<div class="hidden items-center gap-2 md:flex">
						<div class="flex items-center gap-2">
							<div class="badge badge-primary badge-sm">Sports</div>
							<div class="badge badge-secondary badge-sm">Other Events</div>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- Calendar Grid -->
		{#if !showDayView}
			<div
				class="card bg-base-100 shadow-xl"
				transition:scale={{ duration: 400, start: 1, easing: cubicOut }}
			>
				<div class="card-body p-0">
					<!-- Day headers -->
					<div class="bg-base-200 grid grid-cols-7">
						{#each ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as day, index}
							<div
								class="text-base-content border-base-300 border-r p-2 text-center font-semibold last:border-r-0 md:p-4"
							>
								<!-- Mobile: Show single letter -->
								<span class="text-sm md:hidden">{day[0]}</span>
								<!-- Desktop: Show full day name -->
								<span class="hidden text-sm md:inline">{day}</span>
							</div>
						{/each}
					</div>

					<!-- Calendar days -->
					<div class="grid grid-cols-7">
						{#each calendarDays as day}
							<div
								class="border-base-300 hover:bg-base-200 group relative min-h-24 cursor-pointer overflow-hidden border p-1 transition-all duration-200 md:min-h-32 md:p-3"
								class:bg-primary={isToday(day.date)}
								class:text-primary-content={isToday(day.date)}
								class:opacity-50={!isCurrentMonth(day.date)}
								class:bg-accent={day.events.length > 0 && !isToday(day.date)}
								class:text-accent-content={day.events.length > 0 && !isToday(day.date)}
								on:click={() => handleDayClick(day)}
							>
								<div class="relative z-10 flex h-full flex-col">
									<!-- Day number -->
									<div class="mb-1 flex items-center justify-between">
										<span class="text-sm font-semibold md:text-lg">{day.date.getDate()}</span>
										{#if day.events.length > 0}
											<div class="hidden md:block">
												<div class="h-2 w-2 rounded-full bg-current opacity-60"></div>
											</div>
										{/if}
									</div>

									<!-- Events display -->
									{#if day.events.length > 0}
										<!-- Mobile view (small screens) -->
										<div class="flex flex-1 flex-col justify-center md:hidden">
											<div class="flex flex-wrap justify-center gap-1">
												{#each day.events.slice(0, 3) as event}
													<div
														class="h-2 w-2 rounded-full transition-all duration-200"
														class:bg-blue-500={event.type === 'sports'}
														class:bg-purple-500={event.type === 'other'}
													></div>
												{/each}
												{#if day.events.length > 3}
													<div class="h-2 w-2 rounded-full bg-gray-400"></div>
												{/if}
											</div>
											<div class="mt-1 text-center">
												<span class="text-xs font-medium opacity-80">{day.events.length}</span>
											</div>
										</div>

										<!-- Desktop view (medium screens and up) -->
										<div class="hidden md:flex md:flex-1 md:flex-col md:space-y-1">
											{#each day.events.slice(0, 2) as event, index}
												<div class="group/event relative">
													<div
														class="truncate rounded-md border border-current/20 px-2 py-1 text-xs font-medium transition-all duration-200 {isToday(
															day.date
														)
															? 'bg-opacity-20 text-primary-content border-opacity-30 border-white bg-white'
															: ''}"
														class:bg-blue-50={event.type === 'sports' && !isToday(day.date)}
														class:text-blue-700={event.type === 'sports' && !isToday(day.date)}
														class:border-blue-200={event.type === 'sports' && !isToday(day.date)}
														class:bg-purple-50={event.type === 'other' && !isToday(day.date)}
														class:text-purple-700={event.type === 'other' && !isToday(day.date)}
														class:border-purple-200={event.type === 'other' && !isToday(day.date)}
													>
														{event.title}
													</div>

													<!-- Tooltip for truncated text -->
													<div
														class="bg-base-content text-base-100 pointer-events-none absolute bottom-full left-1/2 z-20 mb-1 -translate-x-1/2 transform rounded px-2 py-1 text-xs whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover/event:opacity-100"
													>
														{event.title}
													</div>
												</div>
											{/each}

											{#if day.events.length > 2}
												<div class="py-1 text-center text-xs font-medium opacity-70">
													+{day.events.length - 2} more
												</div>
											{/if}
										</div>
									{/if}
								</div>

								<!-- Hover effect overlay -->
								{#if day.events.length > 0}
									<div
										class="to-primary/5 absolute inset-0 rounded-lg bg-gradient-to-br from-transparent via-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
									></div>
								{/if}

								<!-- Click ripple effect -->
								<div
									class="bg-primary/10 absolute inset-0 scale-0 rounded-lg transition-transform duration-200 group-active:scale-100"
								></div>
							</div>
						{/each}
					</div>
				</div>
			</div>
		{/if}

		<!-- Day View -->
		{#if showDayView && selectedDay}
			<div
				class="card bg-base-100 shadow-xl"
				transition:scale={{ duration: 400, start: 0.3, easing: cubicOut }}
			>
				<div class="card-body">
					<div class="mb-6 flex items-center justify-between">
						<div class="flex items-center gap-4">
							<button class="btn btn-ghost btn-circle" on:click={closeDayView}>
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-6 w-6"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M10 19l-7-7m0 0l7-7m-7 7h18"
									/>
								</svg>
							</button>
							<div>
								<h2 class="text-base-content text-2xl font-bold">{formatDate(selectedDay.date)}</h2>
								<div class="text-base-content/60 text-sm">
									{selectedDay.events.length} events scheduled
								</div>
							</div>
						</div>
					</div>

					<div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
						{#each selectedDay.events as event}
							<div
								class="card bg-base-200 hover:bg-base-300 hover:border-primary cursor-pointer border-2 border-transparent transition-all duration-200"
								class:border-primary={event.type === 'sports'}
								class:border-secondary={event.type === 'other'}
								on:click={() => handleEventClick(event)}
							>
								<div class="card-body p-4">
									<div class="flex items-start justify-between">
										<div class="flex-1">
											<h3 class="card-title text-lg">
												{event.title}
												<div
													class="badge"
													class:badge-primary={event.type === 'sports'}
													class:badge-secondary={event.type === 'other'}
												>
													{event.type}
												</div>
											</h3>
											<div class="text-base-content/60 mt-2 text-sm">
												{#if event.type === 'sports' && Array.isArray(event.data)}
													<div class="flex items-center gap-2">
														<svg
															xmlns="http://www.w3.org/2000/svg"
															class="h-4 w-4"
															fill="none"
															viewBox="0 0 24 24"
															stroke="currentColor"
														>
															<path
																stroke-linecap="round"
																stroke-linejoin="round"
																stroke-width="2"
																d="M13 10V3L4 14h7v7l9-11h-7z"
															/>
														</svg>
														{event.data.length} matches scheduled
													</div>
												{:else if event.type === 'other'}
													<div class="flex items-center gap-2">
														<svg
															xmlns="http://www.w3.org/2000/svg"
															class="h-4 w-4"
															fill="none"
															viewBox="0 0 24 24"
															stroke="currentColor"
														>
															<path
																stroke-linecap="round"
																stroke-linejoin="round"
																stroke-width="2"
																d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
															/>
														</svg>
														{event.data.time}
													</div>
												{/if}
											</div>
										</div>
										<svg
											xmlns="http://www.w3.org/2000/svg"
											class="text-base-content/40 h-5 w-5"
											fill="none"
											viewBox="0 0 24 24"
											stroke="currentColor"
										>
											<path
												stroke-linecap="round"
												stroke-linejoin="round"
												stroke-width="2"
												d="M9 5l7 7-7 7"
											/>
										</svg>
									</div>
								</div>
							</div>
						{/each}
					</div>
				</div>
			</div>
		{/if}

		<!-- Sports Popup -->
		{#if showSportsPopup && selectedEvent && selectedEvent.type === 'sports'}
			<div class="modal modal-open">
				<div class="modal-box max-w-2xl" transition:scale={{ duration: 200 }}>
					<div class="mb-6 flex items-center justify-between">
						<h3 class="text-2xl font-bold">Sports Matches</h3>
						<button class="btn btn-sm btn-circle btn-ghost" on:click={closePopup}>✕</button>
					</div>

					<div class="space-y-4">
						{#each getUniqueSports(selectedEvent) as sport}
							<div
								class="collapse-plus bg-base-200 collapse"
								class:collapse-open={selectedSport === sport}
							>
								<input
									type="checkbox"
									class="peer"
									checked={selectedSport === sport}
									on:change={() => handleSportClick(selectedSport === sport ? null : sport)}
								/>
								<div class="collapse-title flex items-center justify-between text-xl font-medium">
									<div class="flex items-center gap-3">
										<div class="avatar placeholder">
											<div class="bg-primary text-primary-content w-8 rounded-full">
												<span class="text-xs">{sport[0]}</span>
											</div>
										</div>
										{sport}
									</div>
									<div class="badge badge-primary">
										{getSportsMatches(selectedEvent, sport).length} matches
									</div>
								</div>

								{#if selectedSport === sport}
									<div class="collapse-content" transition:fly={{ y: -20, duration: 200 }}>
										<div class="space-y-2">
											{#each getSportsMatches(selectedEvent, sport) as match}
												<div class="card bg-base-100 shadow-sm">
													<div class="card-body p-4">
														<div class="grid grid-cols-3 items-center gap-4">
															<div class="flex items-center gap-2">
																<svg
																	xmlns="http://www.w3.org/2000/svg"
																	class="h-4 w-4"
																	fill="none"
																	viewBox="0 0 24 24"
																	stroke="currentColor"
																>
																	<path
																		stroke-linecap="round"
																		stroke-linejoin="round"
																		stroke-width="2"
																		d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
																	/>
																</svg>
																<span class="font-semibold">{match.time}</span>
															</div>
															<div class="text-center">
																<div class="badge badge-outline">Match {match.matchNo}</div>
															</div>
															<div class="text-right">
																<div
																	class="badge"
																	class:badge-error={match.status === 'live'}
																	class:badge-success={match.status === 'completed'}
																	class:badge-warning={match.status === 'upcoming'}
																>
																	{match.status}
																</div>
															</div>
														</div>
													</div>
												</div>
											{/each}
										</div>
									</div>
								{/if}
							</div>
						{/each}
					</div>
				</div>
				<form method="dialog" class="modal-backdrop" on:click={closePopup}>
					<button>close</button>
				</form>
			</div>
		{/if}

		<!-- Other Event Popup -->
		{#if showEventPopup && selectedEvent && selectedEvent.type === 'other'}
			<div class="modal modal-open">
				<div class="modal-box" transition:scale={{ duration: 200 }}>
					<div class="mb-6 flex items-center justify-between">
						<h3 class="text-2xl font-bold">Event Details</h3>
						<button class="btn btn-sm btn-circle btn-ghost" on:click={closePopup}>✕</button>
					</div>

					<div class="space-y-4">
						<div class="card bg-base-200">
							<div class="card-body p-4">
								<div class="grid gap-4">
									<div class="flex items-start gap-3">
										<svg
											xmlns="http://www.w3.org/2000/svg"
											class="text-primary mt-1 h-5 w-5"
											fill="none"
											viewBox="0 0 24 24"
											stroke="currentColor"
										>
											<path
												stroke-linecap="round"
												stroke-linejoin="round"
												stroke-width="2"
												d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
											/>
										</svg>
										<div>
											<div class="text-base-content/60 text-sm font-semibold">Topic</div>
											<div class="text-base-content">{selectedEvent.data.topic}</div>
										</div>
									</div>

									<div class="flex items-start gap-3">
										<svg
											xmlns="http://www.w3.org/2000/svg"
											class="text-primary mt-1 h-5 w-5"
											fill="none"
											viewBox="0 0 24 24"
											stroke="currentColor"
										>
											<path
												stroke-linecap="round"
												stroke-linejoin="round"
												stroke-width="2"
												d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
											/>
										</svg>
										<div>
											<div class="text-base-content/60 text-sm font-semibold">Date</div>
											<div class="text-base-content">{selectedEvent.data.date}</div>
										</div>
									</div>

									<div class="flex items-start gap-3">
										<svg
											xmlns="http://www.w3.org/2000/svg"
											class="text-primary mt-1 h-5 w-5"
											fill="none"
											viewBox="0 0 24 24"
											stroke="currentColor"
										>
											<path
												stroke-linecap="round"
												stroke-linejoin="round"
												stroke-width="2"
												d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
											/>
										</svg>
										<div>
											<div class="text-base-content/60 text-sm font-semibold">Time</div>
											<div class="text-base-content">{selectedEvent.data.time}</div>
										</div>
									</div>

									<div class="flex items-start gap-3">
										<svg
											xmlns="http://www.w3.org/2000/svg"
											class="text-primary mt-1 h-5 w-5"
											fill="none"
											viewBox="0 0 24 24"
											stroke="currentColor"
										>
											<path
												stroke-linecap="round"
												stroke-linejoin="round"
												stroke-width="2"
												d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
											/>
											<path
												stroke-linecap="round"
												stroke-linejoin="round"
												stroke-width="2"
												d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
											/>
										</svg>
										<div>
											<div class="text-base-content/60 text-sm font-semibold">Location</div>
											<div class="text-base-content">{selectedEvent.data.location}</div>
										</div>
									</div>

									<div class="flex items-start gap-3">
										<svg
											xmlns="http://www.w3.org/2000/svg"
											class="text-primary mt-1 h-5 w-5"
											fill="none"
											viewBox="0 0 24 24"
											stroke="currentColor"
										>
											<path
												stroke-linecap="round"
												stroke-linejoin="round"
												stroke-width="2"
												d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
											/>
										</svg>
										<div>
											<div class="text-base-content/60 text-sm font-semibold">Hosted by</div>
											<div class="text-base-content">{selectedEvent.data.hostedBy}</div>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
				<form method="dialog" class="modal-backdrop" on:click={closePopup}>
					<button>close</button>
				</form>
			</div>
		{/if}
	</div>
</div>

<style>
	/* Smooth grid transitions */
	.grid > div {
		transition: all 0.2s ease-in-out;
	}

	/* Enhanced hover effects */
	.group:hover .group-hover\:opacity-100 {
		opacity: 1;
	}
	@keyframes popup-in {
		0% {
			opacity: 0;
			transform: scale(0.7) translateY(40px);
		}
		100% {
			opacity: 1;
			transform: scale(1) translateY(0);
		}
	}
	.animate-popup-in {
		animation: popup-in 0.4s cubic-bezier(0.22, 1, 0.36, 1);
	}
</style>

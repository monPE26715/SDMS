<script lang="ts">
	import { slide } from 'svelte/transition';
	import { t } from '$lib/i18n';

	// Types
	interface Member {
		id: string;
		fullName: string;
		studentId: string;
		class: string;
		classNumber: string;
		type: string;
		event: string;
	}

	interface SearchResult {
		id: string;
		fullName: string;
		studentId: string;
		class: string;
		classNumber: string;
		type: string;
		isAlreadyMember: boolean;
	}

	// Props - specific to running
	let category: 'running' = 'running';

	// Running event categories with limits
	const runningEvents = {
		m1_2: {
			'100m': 1,
			'200m': 1,
			'400m': 1,
			'4x100m': 4,
			'4x400m': 4
		},
		m3_4: {
			'100m': 1,
			'200m': 1,
			'400m': 1,
			'4x100m': 4,
			'4x400m': 4
		},
		m5_6: {
			'100m': 1,
			'200m': 1,
			'400m': 1,
			'4x100m': 4,
			'4x400m': 4
		},
		female: {
			'100m': 1,
			'200m': 1,
			'400m': 1,
			'4x100m': 4,
			'4x400m': 4
		},
		m1_6: {
			'1500m': 2
		}
	};

	// State
	let members: Member[] = [
		{
			id: '1',
			fullName: 'Alex Thompson',
			studentId: 'STD011',
			class: '9A',
			classNumber: '15',
			type: 'm1_2',
			event: '100m'
		},
		{
			id: '2',
			fullName: 'Sophie Davis',
			studentId: 'STD012',
			class: '10B',
			classNumber: '22',
			type: 'female',
			event: '200m'
		}
	];

	let showAddForm = false;
	let searchQuery = '';
	let searchResults: SearchResult[] = [];
	let selectedType = 'all';
	let selectedEvent = '100m';
	let isSearching = false;

	// Modal states
	let showRemoveConfirm = false;
	let memberToRemove: Member | null = null;

	// Mock database search results
	const mockDatabase = [
		{
			id: '6',
			fullName: 'Alice Cooper',
			studentId: 'STD006',
			class: '9A',
			classNumber: '05',
			type: 'm1_2'
		},
		{
			id: '7',
			fullName: 'Bob Wilson',
			studentId: 'STD007',
			class: '12B',
			classNumber: '18',
			type: 'female'
		},
		{
			id: '8',
			fullName: 'Charlie Brown',
			studentId: 'STD008',
			class: '11C',
			classNumber: '27',
			type: 'm3_4'
		},
		{
			id: '9',
			fullName: 'Diana Prince',
			studentId: 'STD009',
			class: '10D',
			classNumber: '14',
			type: 'm5_6'
		},
		{
			id: '10',
			fullName: 'Edward Norton',
			studentId: 'STD010',
			class: '9B',
			classNumber: '33',
			type: 'm1_6'
		}
	];

	// Get available sport types for running
	const sportTypes = ['all', 'm1_2', 'm3_4', 'm5_6', 'female', 'm1_6'];

	// Computed
	$: availableEvents = runningEvents[selectedType as keyof typeof runningEvents]
		? Object.keys(runningEvents[selectedType as keyof typeof runningEvents])
		: [];
	$: currentEventMembers = members.filter(
		(m) => m.type === selectedType && m.event === selectedEvent
	);
	$: currentEventLimit = (() => {
		const typeEvents = runningEvents[selectedType as keyof typeof runningEvents];
		return typeEvents ? (typeEvents as any)[selectedEvent] || 0 : 0;
	})();
	$: isLimitReached = currentEventMembers.length >= currentEventLimit;
	$: totalMembers = members.length;

	// Check if a member is already in 2 events (participation limit)
	$: getMemberEventCount = (studentId: string) => {
		return members.filter((m) => m.studentId === studentId).length;
	};

	// Functions
	function searchMembers() {
		if (!searchQuery.trim()) {
			searchResults = [];
			return;
		}

		isSearching = true;
		// Simulate API call delay
		setTimeout(() => {
			const query = searchQuery.toLowerCase();
			const results = mockDatabase
				.filter(
					(person) =>
						person.fullName.toLowerCase().includes(query) ||
						person.studentId.toLowerCase().includes(query) ||
						person.class.toLowerCase().includes(query) ||
						person.classNumber.includes(query)
				)
				.map((person) => ({
					...person,
					isAlreadyMember: members.some((member) => member.id === person.id)
				}));

			searchResults = results;
			isSearching = false;
		}, 500);
	}

	function addMemberFromSearch(searchResult: SearchResult) {
		// Check if member already has 2 events
		const memberEventCount = getMemberEventCount(searchResult.studentId);
		if (memberEventCount >= 2) {
			alert('This member is already participating in 2 events. Cannot add more.');
			return;
		}

		// Check if the event has space
		const eventMembers = members.filter(
			(m) => m.type === searchResult.type && m.event === selectedEvent
		);
		const eventLimit = (() => {
			const typeEvents = runningEvents[searchResult.type as keyof typeof runningEvents];
			return typeEvents ? (typeEvents as any)[selectedEvent] || 0 : 0;
		})();

		if (eventMembers.length < eventLimit && !searchResult.isAlreadyMember) {
			const newMember: Member = {
				id: searchResult.id,
				fullName: searchResult.fullName,
				studentId: searchResult.studentId,
				class: searchResult.class,
				classNumber: searchResult.classNumber,
				type: searchResult.type,
				event: selectedEvent
			};
			members = [...members, newMember];

			// Update search results to reflect the change
			searchResults = searchResults.map((result) =>
				result.id === searchResult.id ? { ...result, isAlreadyMember: true } : result
			);
		}
	}

	function confirmRemoveMember(member: Member) {
		memberToRemove = member;
		showRemoveConfirm = true;
	}

	function removeMember() {
		if (memberToRemove) {
			const memberIdToRemove = memberToRemove.id;
			members = members.filter((m) => m.id !== memberIdToRemove);

			// Update search results if the removed member appears in search
			searchResults = searchResults.map((result) =>
				result.id === memberIdToRemove ? { ...result, isAlreadyMember: false } : result
			);

			showRemoveConfirm = false;
			memberToRemove = null;
		}
	}

	function toggleAddForm() {
		if (!isLimitReached) {
			showAddForm = !showAddForm;
			if (!showAddForm) {
				searchQuery = '';
				searchResults = [];
			}
		}
	}

	// Reactive search
	$: if (searchQuery) {
		searchMembers();
	} else {
		searchResults = [];
	}

	// Update selected event when type changes
	$: if (selectedType && availableEvents.length > 0) {
		selectedEvent = availableEvents[0];
	}

	// Helper function to get type display name
	function getTypeDisplayName(type: string): string {
		switch (type) {
			case 'm1_2':
				return 'M.1-2';
			case 'm3_4':
				return 'M.3-4';
			case 'm5_6':
				return 'M.5-6';
			case 'female':
				return 'Female';
			case 'm1_6':
				return 'M.1-6';
			default:
				return type;
		}
	}

	// Helper function to get event display name
	function getEventDisplayName(event: string): string {
		switch (event) {
			case '100m':
				return '100 Meters';
			case '200m':
				return '200 Meters';
			case '400m':
				return '400 Meters';
			case '4x100m':
				return '4x100 Meters';
			case '4x400m':
				return '4x400 Meters';
			case '1500m':
				return '1500 Meters';
			default:
				return event;
		}
	}
</script>

<div class="bg-base-200 min-h-screen p-2 sm:p-4">
	<div class="mx-auto max-w-full">
		<!-- Full Width Category Header -->
		<div class="bg-primary text-primary-content mb-4 rounded-lg p-4 shadow-lg sm:p-6">
			<div class="mx-auto max-w-6xl">
				<div class="text-center">
					<h1 class="mb-2 text-2xl font-bold sm:text-3xl">
						{$t('sports.running')}
						{$t('member.title')}
					</h1>
					<p class="text-sm opacity-90 sm:text-base">
						{$t('running.track_field_events')}
					</p>
				</div>
			</div>
		</div>

		<!-- Red Warning Alert -->
		<div class="mx-auto mb-4 max-w-6xl">
			<div class="alert alert-error">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-6 w-6 shrink-0 stroke-current"
					fill="none"
					viewBox="0 0 24 24"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
					/>
				</svg>
				<span class="font-bold text-white">{$t('member.running_warning')}</span>
			</div>
		</div>

		<div class="mx-auto max-w-6xl">
			<!-- Controls Card -->
			<div class="card bg-base-100 mb-4 shadow-lg">
				<div class="card-body p-4 sm:p-6">
					<div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
						<div class="flex flex-col gap-3 sm:flex-row sm:items-center">
							<!-- Type Filter -->
							<div class="form-control">
								<label class="label" for="type-select">
									<span class="label-text text-xs font-medium">Category</span>
								</label>
								<select
									id="type-select"
									class="select select-bordered select-sm sm:select-md w-full sm:w-auto"
									bind:value={selectedType}
								>
									{#each sportTypes as type}
										<option value={type}
											>{type === 'all' ? $t('member.all_types') : $t(`sport_types.${type}`)}</option
										>
									{/each}
								</select>
							</div>

							{#if selectedType !== 'all'}
								<!-- Event Filter -->
								<div class="form-control">
									<label class="label" for="event-select">
										<span class="label-text text-xs font-medium">Event</span>
									</label>
									<select
										id="event-select"
										class="select select-bordered select-sm sm:select-md w-full sm:w-auto"
										bind:value={selectedEvent}
									>
										{#each availableEvents as event}
											<option value={event}>{$t(`running.${event}`)}</option>
										{/each}
									</select>
								</div>
							{/if}
						</div>

						<button
							class="btn btn-primary btn-sm sm:btn-md"
							class:btn-disabled={isLimitReached}
							on:click={toggleAddForm}
						>
							{showAddForm ? $t('member.cancel') : $t('member.add_member')}
						</button>
					</div>

					{#if isLimitReached}
						<div class="alert alert-warning mt-4">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-4 w-4 shrink-0 stroke-current"
								fill="none"
								viewBox="0 0 24 24"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.728-.833-2.498 0L3.316 16.5c-.77.833.192 2.5 1.732 2.5z"
								/>
							</svg>
							<span class="text-sm"
								>{getEventDisplayName(selectedEvent)} limit reached ({currentEventLimit})</span
							>
						</div>
					{/if}
				</div>
			</div>

			<!-- Search and Add Form -->
			{#if showAddForm && !isLimitReached}
				<div class="card bg-base-100 mb-4 shadow-lg" transition:slide={{ duration: 300 }}>
					<div class="card-body p-4 sm:p-6">
						<h3 class="mb-4 text-lg font-semibold">{$t('member.add_new_member')}</h3>

						<!-- Search Input -->
						<div class="form-control mb-4">
							<label class="label" for="search-input">
								<span class="label-text text-sm">{$t('member.search_member')}</span>
							</label>
							<div class="relative">
								<input
									id="search-input"
									type="text"
									placeholder={$t('member.search_placeholder')}
									class="input input-bordered w-full pr-12"
									bind:value={searchQuery}
								/>
								<div class="absolute inset-y-0 right-0 flex items-center pr-4">
									{#if isSearching}
										<span class="loading loading-spinner loading-sm"></span>
									{:else}
										<svg
											xmlns="http://www.w3.org/2000/svg"
											class="h-5 w-5 opacity-50"
											fill="none"
											viewBox="0 0 24 24"
											stroke="currentColor"
										>
											<path
												stroke-linecap="round"
												stroke-linejoin="round"
												stroke-width="2"
												d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
											/>
										</svg>
									{/if}
								</div>
							</div>
						</div>

						<!-- Search Results -->
						{#if searchResults.length > 0}
							<div class="mb-4">
								<h4 class="mb-2 text-sm font-medium opacity-70">
									{$t('member.search_results')} ({searchResults.length})
								</h4>
								<div class="max-h-60 space-y-2 overflow-y-auto rounded-lg border p-2">
									{#each searchResults as result}
										<div
											class="bg-base-50 hover:bg-base-100 flex items-center justify-between rounded-lg p-3 transition-colors"
										>
											<div class="flex-1">
												<div class="text-sm font-medium">{result.fullName}</div>
												<div class="mt-1 text-xs opacity-70">
													ID: {result.studentId} • {$t('member.class')}: {result.class} • #{result.classNumber}
													• {getTypeDisplayName(result.type)}
													{#if getMemberEventCount(result.studentId) > 0}
														<span class="text-warning font-semibold"
															>• Events: {getMemberEventCount(result.studentId)}/2</span
														>
													{/if}
												</div>
											</div>
											<div class="flex items-center gap-2">
												<button
													class="btn btn-success btn-xs"
													class:btn-disabled={result.isAlreadyMember ||
														getMemberEventCount(result.studentId) >= 2 ||
														currentEventMembers.length >= currentEventLimit}
													on:click={() => addMemberFromSearch(result)}
												>
													{result.isAlreadyMember
														? 'Added'
														: getMemberEventCount(result.studentId) >= 2
															? 'Max Events'
															: $t('member.add_member')}
												</button>
											</div>
										</div>
									{/each}
								</div>
							</div>
						{:else if searchQuery && !isSearching}
							<div class="py-6 text-center text-sm opacity-60">
								{$t('member.no_search_results')}
							</div>
						{/if}
					</div>
				</div>
			{/if}

			<!-- Members List -->
			<div class="card bg-base-100 shadow-lg">
				<div class="card-body p-4 sm:p-6">
					{#if selectedType === 'all'}
						<!-- Summary View for All Types -->
						<div class="mb-4">
							<h3 class="text-lg font-semibold">{$t('member.summary')}</h3>
						</div>

						<div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
							{#each ['m1_2', 'm3_4', 'm5_6', 'female', 'm1_6'] as type}
								{@const typeMembers = members.filter((m) => m.type === type)}
								{@const typeEvents = runningEvents[type as keyof typeof runningEvents]}
								{@const totalTypeLimit = Object.values(typeEvents).reduce((a, b) => a + b, 0)}
								{@const percentage =
									totalTypeLimit > 0 ? (typeMembers.length / totalTypeLimit) * 100 : 0}
								{@const isNearLimit = percentage >= 80}
								{@const isAtLimit = typeMembers.length >= totalTypeLimit}

								<div
									class="card from-base-100 to-base-200 border-2 bg-gradient-to-br"
									class:border-success={!isNearLimit}
									class:border-warning={isNearLimit && !isAtLimit}
									class:border-error={isAtLimit}
								>
									<div class="card-body p-4">
										<div class="mb-3 flex items-center justify-between">
											<h4 class="text-base font-bold">{$t(`sport_types.${type}`)}</h4>
											<div
												class="badge"
												class:badge-success={!isNearLimit}
												class:badge-warning={isNearLimit && !isAtLimit}
												class:badge-error={isAtLimit}
											>
												{typeMembers.length}/{totalTypeLimit}
											</div>
										</div>

										<div class="mb-3">
											<div class="mb-1 flex justify-between text-sm">
												<span>{$t('member.members')}</span>
												<span>{percentage.toFixed(0)}%</span>
											</div>
											<progress
												class="progress progress-primary w-full"
												value={percentage}
												max="100"
											></progress>
										</div>

										{#if typeMembers.length > 0}
											<div class="space-y-1">
												{#each typeMembers.slice(0, 3) as member}
													<div class="bg-base-200 flex justify-between rounded px-2 py-1 text-xs">
														<span>{member.fullName}</span>
														<span class="text-primary">{$t(`running.${member.event}`)}</span>
													</div>
												{/each}
												{#if typeMembers.length > 3}
													<div class="text-base-content/60 py-1 text-center text-xs">
														+{typeMembers.length - 3}
														{$t('member.more')}
													</div>
												{/if}
											</div>
										{:else}
											<div class="text-base-content/60 py-2 text-center text-xs">
												{$t('member.no_members_yet')}
											</div>
										{/if}
									</div>
								</div>
							{/each}
						</div>
					{:else}
						<!-- Individual Type/Event View -->
						<div class="mb-4 flex items-center justify-between">
							<h3 class="text-lg font-semibold">
								{$t(`sport_types.${selectedType}`)} - {$t(`running.${selectedEvent}`)} ({currentEventMembers.length}/{currentEventLimit})
							</h3>
						</div>

						{#if currentEventMembers.length === 0}
							<div class="py-12 text-center">
								<div
									class="bg-base-200 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full"
								>
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="text-base-content/40 h-8 w-8"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
										/>
									</svg>
								</div>
								<p class="text-base-content/60 text-sm sm:text-base">
									No {getEventDisplayName(selectedEvent).toLowerCase()} participants yet.
								</p>
							</div>
						{:else}
							<div class="w-full">
								<!-- Mobile Cards View (hidden on tablet/desktop) -->
								<div class="block space-y-3 sm:hidden">
									{#each currentEventMembers as member (member.id)}
										<div
											class="from-base-100 to-base-50 border-base-300 rounded-lg border bg-gradient-to-r p-3 shadow-sm transition-all duration-200 hover:shadow-md"
											transition:slide={{ duration: 300 }}
										>
											<div class="space-y-3">
												<!-- Header with name and badges -->
												<div class="flex items-start justify-between gap-2">
													<div class="flex-1">
														<h4 class="text-base-content text-base leading-tight font-bold">
															{member.fullName}
														</h4>
														<p class="text-base-content/70 mt-0.5 text-sm font-medium">
															ID: {member.studentId}
														</p>
													</div>
													<div class="flex flex-shrink-0 flex-col gap-1">
														<div class="badge badge-outline badge-sm font-medium">
															{getTypeDisplayName(member.type)}
														</div>
														<div class="badge badge-primary badge-sm font-medium">
															{getEventDisplayName(member.event)}
														</div>
														{#if getMemberEventCount(member.studentId) > 1}
															<div class="badge badge-warning badge-sm font-medium">
																Events: {getMemberEventCount(member.studentId)}
															</div>
														{/if}
													</div>
												</div>

												<!-- Info section -->
												<div class="bg-base-200/50 rounded-lg p-3">
													<div class="flex items-center justify-between">
														<div class="flex-1">
															<p class="text-base-content/60 mb-0.5 text-xs font-medium">
																{$t('member.class')}
															</p>
															<p class="text-base-content text-lg font-bold">{member.class}</p>
														</div>
														<div class="px-3 text-center">
															<p class="text-base-content/60 mb-0.5 text-xs font-medium">
																{$t('member.class_number')}
															</p>
															<p class="text-base-content text-lg font-bold">
																#{member.classNumber}
															</p>
														</div>
													</div>
												</div>

												<!-- Action button -->
												<div class="flex justify-end">
													<button
														class="btn btn-error btn-sm hover:btn-outline px-4 transition-all duration-200"
														on:click={() => confirmRemoveMember(member)}
													>
														<svg
															xmlns="http://www.w3.org/2000/svg"
															class="mr-1 h-3 w-3"
															fill="none"
															viewBox="0 0 24 24"
															stroke="currentColor"
														>
															<path
																stroke-linecap="round"
																stroke-linejoin="round"
																stroke-width="2"
																d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
															/>
														</svg>
														{$t('member.remove')}
													</button>
												</div>
											</div>
										</div>
									{/each}
								</div>

								<!-- Table View (hidden on mobile, visible on tablet/desktop) -->
								<div class="hidden sm:block">
									<div class="overflow-x-auto">
										<table class="table-sm table w-full">
											<thead>
												<tr class="border-base-300">
													<th class="text-xs font-semibold">{$t('member.full_name')}</th>
													<th class="text-xs font-semibold">{$t('member.student_id')}</th>
													<th class="text-xs font-semibold">{$t('member.class')}</th>
													<th class="text-xs font-semibold">{$t('member.class_number')}</th>
													<th class="text-xs font-semibold">Category</th>
													<th class="text-xs font-semibold">Event</th>
													<th class="text-xs font-semibold">Total Events</th>
													<th class="w-24 text-xs font-semibold">{$t('member.actions')}</th>
												</tr>
											</thead>
											<tbody>
												{#each currentEventMembers as member (member.id)}
													<tr
														class="hover:bg-base-200/50 border-base-300"
														transition:slide={{ duration: 300 }}
													>
														<td class="py-3 text-sm font-medium">{member.fullName}</td>
														<td class="py-3 text-sm">{member.studentId}</td>
														<td class="py-3 text-sm">{member.class}</td>
														<td class="py-3 text-sm">#{member.classNumber}</td>
														<td class="py-3">
															<div class="badge badge-outline badge-xs">
																{getTypeDisplayName(member.type)}
															</div>
														</td>
														<td class="py-3">
															<div class="badge badge-primary badge-xs">
																{getEventDisplayName(member.event)}
															</div>
														</td>
														<td class="py-3">
															<div
																class="badge badge-warning badge-xs"
																class:badge-error={getMemberEventCount(member.studentId) >= 2}
															>
																{getMemberEventCount(member.studentId)}/2
															</div>
														</td>
														<td class="py-3">
															<button
																class="btn btn-error btn-xs"
																on:click={() => confirmRemoveMember(member)}
															>
																{$t('member.remove')}
															</button>
														</td>
													</tr>
												{/each}
											</tbody>
										</table>
									</div>
								</div>
							</div>
						{/if}
					{/if}
				</div>
			</div>
		</div>
	</div>
</div>

<!-- Remove Confirmation Modal -->
{#if showRemoveConfirm}
	<div class="modal modal-open">
		<div class="modal-box">
			<h3 class="text-lg font-bold">{$t('member.confirm_remove')}</h3>
			<p class="py-4 text-sm">
				{$t('member.confirm_remove_message')}
			</p>
			{#if memberToRemove}
				<div class="bg-base-200 mb-4 rounded-lg p-3">
					<div class="font-medium">{memberToRemove.fullName}</div>
					<div class="text-sm opacity-70">
						ID: {memberToRemove.studentId} • {$t('member.class')}: {memberToRemove.class} • #{memberToRemove.classNumber}
						• {$t('sports.running')} • {getTypeDisplayName(memberToRemove.type)} • {getEventDisplayName(
							memberToRemove.event
						)}
					</div>
				</div>
			{/if}
			<div class="modal-action">
				<button
					class="btn btn-ghost"
					on:click={() => {
						showRemoveConfirm = false;
						memberToRemove = null;
					}}
				>
					{$t('member.cancel')}
				</button>
				<button class="btn btn-error" on:click={removeMember}>
					{$t('member.confirm')}
				</button>
			</div>
		</div>
	</div>
{/if}

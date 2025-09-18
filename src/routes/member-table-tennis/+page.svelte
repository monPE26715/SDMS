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

	// Props - specific to table tennis
	let category: 'table_tennis' = 'table_tennis';

	// Member limits for table tennis
	const memberLimits = {
		m1_2: 2,
		m3_4: 2,
		m5_6: 2,
		female: 2
	};

	// State
	let members: Member[] = [
		{
			id: '1',
			fullName: 'Ping Champion',
			studentId: 'STD021',
			class: '10A',
			classNumber: '15',
			type: 'm1_2'
		},
		{
			id: '2',
			fullName: 'Pong Master',
			studentId: 'STD022',
			class: '11B',
			classNumber: '22',
			type: 'female'
		}
	];

	let showAddForm = false;
	let searchQuery = '';
	let searchResults: SearchResult[] = [];
	let selectedType = 'all';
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
			type: 'junior'
		},
		{
			id: '7',
			fullName: 'Bob Wilson',
			studentId: 'STD007',
			class: '12B',
			classNumber: '18',
			type: 'senior'
		},
		{
			id: '8',
			fullName: 'Charlie Brown',
			studentId: 'STD008',
			class: '11C',
			classNumber: '27',
			type: 'junior'
		},
		{
			id: '9',
			fullName: 'Diana Prince',
			studentId: 'STD009',
			class: '10D',
			classNumber: '14',
			type: 'senior'
		},
		{
			id: '10',
			fullName: 'Edward Norton',
			studentId: 'STD010',
			class: '9B',
			classNumber: '33',
			type: 'junior'
		}
	];

	// Get available sport types for table tennis
	const sportTypes = ['all', 'm1_2', 'm3_4', 'm5_6', 'female'];

	// Computed
	$: currentTypeMembers =
		selectedType === 'all' ? members : members.filter((m) => m.type === selectedType);
	$: currentTypeLimit =
		selectedType === 'all' ? totalLimit : memberLimits[selectedType as keyof typeof memberLimits];
	$: isLimitReached =
		selectedType === 'all'
			? totalMembers >= totalLimit
			: currentTypeMembers.length >= memberLimits[selectedType as keyof typeof memberLimits];
	$: totalMembers = members.length;
	$: totalLimit = memberLimits.m1_2 + memberLimits.m3_4 + memberLimits.m5_6 + memberLimits.female;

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
		const typeMembers = members.filter((m) => m.type === searchResult.type);
		const typeLimit = memberLimits[searchResult.type as keyof typeof memberLimits];

		if (typeMembers.length < typeLimit && !searchResult.isAlreadyMember) {
			const newMember: Member = {
				id: searchResult.id,
				fullName: searchResult.fullName,
				studentId: searchResult.studentId,
				class: searchResult.class,
				classNumber: searchResult.classNumber,
				type: searchResult.type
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

	// Helper function to get type display name
	function getTypeDisplayName(type: string): string {
		if (type === 'all') {
			return $t('member.all_types');
		}
		return $t(`sport_types.${type}`);
	}
</script>

<div class="bg-base-200 min-h-screen p-2 sm:p-4">
	<div class="mx-auto max-w-full">
		<!-- Full Width Category Header -->
		<div class="bg-primary text-primary-content mb-4 rounded-lg p-4 shadow-lg sm:p-6">
			<div class="mx-auto max-w-6xl">
				<div class="text-center">
					<h1 class="mb-2 text-2xl font-bold sm:text-3xl">
						{$t('sports.table_tennis')}
						{$t('member.title')}
					</h1>
					<p class="text-sm opacity-90 sm:text-base">
						{$t('sport_types.m1_2')}: {memberLimits.m1_2} | {$t('sport_types.m3_4')}: {memberLimits.m3_4}
						| {$t('sport_types.m5_6')}: {memberLimits.m5_6} | {$t('sport_types.female')}: {memberLimits.female}
					</p>
				</div>
			</div>
		</div>

		<!-- Information Note -->
		<div class="bg-info text-info-content mb-4 rounded-lg p-4 shadow-md">
			<div class="mx-auto max-w-6xl">
				<div class="flex items-start space-x-3">
					<svg class="mt-0.5 h-5 w-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
						<path
							fill-rule="evenodd"
							d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
							clip-rule="evenodd"
						></path>
					</svg>
					<div class="text-sm">
						<p class="mb-1 font-medium">{$t('member.table_tennis_info_title')}</p>
						<p>{$t('member.table_tennis_info_desc')}</p>
					</div>
				</div>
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
									<span class="label-text text-xs font-medium">{$t('member.type_label')}</span>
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
								>{getTypeDisplayName(selectedType)} limit reached ({currentTypeLimit})</span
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
												</div>
											</div>
											<div class="flex items-center gap-2">
												<button
													class="btn btn-success btn-xs"
													class:btn-disabled={result.isAlreadyMember ||
														members.filter((m) => m.type === result.type).length >=
															memberLimits[result.type as keyof typeof memberLimits]}
													on:click={() => addMemberFromSearch(result)}
												>
													{result.isAlreadyMember ? 'Added' : $t('member.add_member')}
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
					<div class="mb-4 flex items-center justify-between">
						<h3 class="text-lg font-semibold">
							{#if selectedType === 'all'}
								{$t('member.summary')}
							{:else}
								{$t(`sport_types.${selectedType}`)} ({currentTypeMembers.length}/{currentTypeLimit})
							{/if}
						</h3>
					</div>

					{#if selectedType === 'all'}
						<!-- Summary View for All Types -->
						<div class="grid gap-4 md:grid-cols-2">
							{#each ['m1_2', 'm3_4', 'm5_6', 'female'] as type}
								{@const typeMembers = members.filter((m) => m.type === type)}
								{@const typeLimit = memberLimits[type]}
								{@const percentage = (typeMembers.length / typeLimit) * 100}
								{@const isNearLimit = percentage >= 80}
								{@const isAtLimit = typeMembers.length >= typeLimit}

								<div
									class="card from-base-100 to-base-200 border-2 bg-gradient-to-br"
									class:border-success={!isNearLimit}
									class:border-warning={isNearLimit && !isAtLimit}
									class:border-error={isAtLimit}
								>
									<div class="card-body p-6">
										<div class="mb-4 flex items-center justify-between">
											<h4 class="text-lg font-bold">{$t(`sport_types.${type}`)}</h4>
											<div
												class="badge"
												class:badge-success={!isNearLimit}
												class:badge-warning={isNearLimit && !isAtLimit}
												class:badge-error={isAtLimit}
											>
												{typeMembers.length}/{typeLimit}
											</div>
										</div>

										<div class="mb-4">
											<div class="mb-1 flex justify-between text-sm">
												<span>{$t('member.members')}</span>
												<span>{percentage.toFixed(0)}%</span>
											</div>
											<progress
												class="progress w-full"
												class:progress-success={!isNearLimit}
												class:progress-warning={isNearLimit && !isAtLimit}
												class:progress-error={isAtLimit}
												value={typeMembers.length}
												max={typeLimit}
											></progress>
										</div>

										{#if typeMembers.length > 0}
											<div class="text-base-content/70 text-sm">
												<div class="flex justify-between">
													<span>{$t('member.available_slots')}:</span>
													<span class="font-medium">{typeLimit - typeMembers.length}</span>
												</div>
											</div>
										{:else}
											<div class="text-base-content/60 py-2 text-center text-sm">
												{$t('member.no_members_yet')}
											</div>
										{/if}
									</div>
								</div>
							{/each}
						</div>
					{:else if currentTypeMembers.length === 0}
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
								{$t('member.no_members')}
							</p>
						</div>
					{:else}
						<div class="w-full">
							<!-- Mobile Cards View (hidden on tablet/desktop) -->
							<div class="block space-y-3 sm:hidden">
								{#each currentTypeMembers as member (member.id)}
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
														{$t('sports.table_tennis')}
													</div>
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
														<p class="text-base-content text-lg font-bold">#{member.classNumber}</p>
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
												<th class="text-xs font-semibold">{$t('member.type_label')}</th>
												<th class="w-24 text-xs font-semibold">{$t('member.actions')}</th>
											</tr>
										</thead>
										<tbody>
											{#each currentTypeMembers as member (member.id)}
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
						• {$t('sports.table_tennis')} • {getTypeDisplayName(memberToRemove.type)}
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

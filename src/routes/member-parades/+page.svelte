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
		position: string;
		color: string;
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

	// Props - can be passed from parent or set default
	let category: 'parades' = 'parades';
	let memberLimit = 150; // Large team for parades

	// State
	let members: Member[] = [
		{ id: '1', fullName: 'Grace Wilson', studentId: 'STD001', class: '10A', classNumber: '15', type: 'senior', position: 'parade_leader', color: 'red' },
		{ id: '2', fullName: 'Henry Brown', studentId: 'STD002', class: '11B', classNumber: '22', type: 'senior', position: 'performer', color: 'blue' }
	];

	let showAddForm = false;
	let searchQuery = '';
	let searchResults: SearchResult[] = [];
	let selectedType = 'all';
	let selectedColor = 'all';
	let selectedPosition = 'performer';
	let selectedColorForAdd = 'red';
	let isSearching = false;

	// Modal states
	let showRemoveConfirm = false;
	let memberToRemove: Member | null = null;

	// Mock database search results
	const mockDatabase = [
		{ id: '6', fullName: 'Alice Cooper', studentId: 'STD006', class: '9A', classNumber: '05', type: 'senior' },
		{ id: '7', fullName: 'Bob Wilson', studentId: 'STD007', class: '12B', classNumber: '18', type: 'junior' },
		{ id: '8', fullName: 'Charlie Brown', studentId: 'STD008', class: '11C', classNumber: '27', type: 'senior' },
		{ id: '9', fullName: 'Diana Prince', studentId: 'STD009', class: '10D', classNumber: '14', type: 'junior' },
		{ id: '10', fullName: 'Edward Norton', studentId: 'STD010', class: '9B', classNumber: '33', type: 'senior' }
	];

	// Available positions
	const availablePositions = [
		'parade_leader', 'vice_leader', 'choreographer', 'performer', 'flag_bearer', 'musician'
	];

	// Available types
	const availableTypes = ['senior', 'junior'];

	// Available colors
	const availableColors = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'];

	// Computed
	$: isLimitReached = members.length >= memberLimit;
	$: filteredMembers = members.filter(m => 
		(selectedType === 'all' || m.type === selectedType) &&
		(selectedColor === 'all' || m.color === selectedColor)
	);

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
			const results = mockDatabase.filter(person => 
				person.fullName.toLowerCase().includes(query) ||
				person.studentId.toLowerCase().includes(query) ||
				person.class.toLowerCase().includes(query) ||
				person.classNumber.includes(query)
			).map(person => ({
				...person,
				isAlreadyMember: members.some(member => member.id === person.id)
			}));
			
			searchResults = results;
			isSearching = false;
		}, 500);
	}

	function addMemberFromSearch(searchResult: SearchResult, position: string, color: string) {
		if (members.length < memberLimit && !searchResult.isAlreadyMember) {
			const newMember: Member = {
				id: searchResult.id,
				fullName: searchResult.fullName,
				studentId: searchResult.studentId,
				class: searchResult.class,
				classNumber: searchResult.classNumber,
				type: searchResult.type,
				position: position,
				color: color
			};
			members = [...members, newMember];
			
			// Update search results to reflect the change
			searchResults = searchResults.map(result => 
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
			searchResults = searchResults.map(result => 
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
</script>

<div class="bg-base-200 min-h-screen p-2 sm:p-4">
	<div class="mx-auto max-w-full">
		<!-- Full Width Category Header -->
		<div class="bg-primary text-primary-content mb-4 p-4 sm:p-6 rounded-lg shadow-lg">
			<div class="mx-auto max-w-6xl">
				<div class="text-center">
					<h1 class="text-2xl sm:text-3xl font-bold mb-2">
						{$t(`member.categories.${category}`)}
					</h1>
					<p class="opacity-90 text-sm sm:text-base">
						Manage parade team members and performers
					</p>
				</div>
			</div>
		</div>

		<div class="mx-auto max-w-6xl">
			<!-- Controls Card -->
			<div class="card bg-base-100 mb-4 shadow-lg">
				<div class="card-body p-4 sm:p-6">
					<div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
						<div class="flex flex-col sm:flex-row sm:items-center gap-3">
							<!-- Type Filter -->
							<div class="form-control">
								<label class="label" for="type-select">
									<span class="label-text text-xs font-medium">{$t('member.type_label')}</span>
								</label>
								<select id="type-select" class="select select-bordered select-sm sm:select-md w-full sm:w-auto" bind:value={selectedType}>
									<option value="all">{$t('member.all_types')}</option>
									{#each availableTypes as type}
										<option value={type}>{$t(`sport_types.${type}`)}</option>
									{/each}
								</select>
							</div>

							<!-- Color Filter -->
							<div class="form-control">
								<label class="label" for="color-select">
									<span class="label-text text-xs font-medium">{$t('member.color_label')}</span>
								</label>
								<select id="color-select" class="select select-bordered select-sm sm:select-md w-full sm:w-auto" bind:value={selectedColor}>
									<option value="all">{$t('member.all_colors')}</option>
									{#each availableColors as color}
										<option value={color}>{$t(`member.colors.${color}`)}</option>
									{/each}
								</select>
							</div>
							
							<!-- Member Count Info -->
							<div class="flex flex-col sm:pl-4 sm:border-l sm:border-base-300">
								<div class="text-sm opacity-70 mb-1">{$t('member.member_count')}</div>
								<div class="font-medium">
									{filteredMembers.length} / {members.length} ({$t('member.member_limit')}: {memberLimit})
								</div>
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
							<svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-4 w-4" fill="none" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.728-.833-2.498 0L3.316 16.5c-.77.833.192 2.5 1.732 2.5z" />
							</svg>
							<span class="text-sm">{$t('member.limit_reached')}</span>
						</div>
					{/if}
				</div>
			</div>

			<!-- Search and Add Form -->
			{#if showAddForm && !isLimitReached}
				<div class="card bg-base-100 mb-4 shadow-lg" transition:slide={{ duration: 300 }}>
					<div class="card-body p-4 sm:p-6">
						<h3 class="mb-4 font-semibold text-lg">{$t('member.add_new_member')}</h3>
						
						<div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
							<!-- Position Selection -->
							<div class="form-control">
								<label class="label" for="position-select">
									<span class="label-text text-sm">{$t('member.position_label')}</span>
								</label>
								<select id="position-select" class="select select-bordered w-full" bind:value={selectedPosition}>
									{#each availablePositions as position}
										<option value={position}>{$t(`member.positions.${position}`)}</option>
									{/each}
								</select>
							</div>

							<!-- Color Selection -->
							<div class="form-control">
								<label class="label" for="color-add-select">
									<span class="label-text text-sm">{$t('member.color_label')}</span>
								</label>
								<select id="color-add-select" class="select select-bordered w-full" bind:value={selectedColorForAdd}>
									{#each availableColors as color}
										<option value={color}>{$t(`member.colors.${color}`)}</option>
									{/each}
								</select>
							</div>
						</div>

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
										<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
										</svg>
									{/if}
								</div>
							</div>
						</div>

						<!-- Search Results -->
						{#if searchResults.length > 0}
							<div class="mb-4">
								<h4 class="text-sm font-medium mb-2 opacity-70">{$t('member.search_results')} ({searchResults.length})</h4>
								<div class="max-h-60 overflow-y-auto space-y-2 border rounded-lg p-2">
									{#each searchResults as result}
										<div class="flex items-center justify-between p-3 bg-base-50 rounded-lg hover:bg-base-100 transition-colors">
											<div class="flex-1">
												<div class="font-medium text-sm">{result.fullName}</div>
												<div class="text-xs opacity-70 mt-1">
													ID: {result.studentId} • {$t('member.class')}: {result.class} • #{result.classNumber} • {$t(`sport_types.${result.type}`)}
												</div>
											</div>
											<button 
												class="btn btn-success btn-xs"
												class:btn-disabled={result.isAlreadyMember || members.length >= memberLimit}
												on:click={() => addMemberFromSearch(result, selectedPosition, selectedColorForAdd)}
											>
												{result.isAlreadyMember ? 'Added' : $t('member.add_member')}
											</button>
										</div>
									{/each}
								</div>
							</div>
						{:else if searchQuery && !isSearching}
							<div class="text-center py-6 text-sm opacity-60">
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
						<h3 class="font-semibold text-lg">
							{#if selectedType === 'all' && selectedColor === 'all'}
								{$t(`member.categories.${category}`)} ({filteredMembers.length})
							{:else if selectedType !== 'all' && selectedColor === 'all'}
								{$t(`sport_types.${selectedType}`)} {$t(`member.categories.${category}`)} ({filteredMembers.length})
							{:else if selectedType === 'all' && selectedColor !== 'all'}
								{$t(`member.colors.${selectedColor}`)} {$t(`member.categories.${category}`)} ({filteredMembers.length})
							{:else}
								{$t(`sport_types.${selectedType}`)} {$t(`member.colors.${selectedColor}`)} {$t(`member.categories.${category}`)} ({filteredMembers.length})
							{/if}
						</h3>
					</div>

					{#if filteredMembers.length === 0}
						<div class="py-12 text-center">
							<div class="mx-auto mb-4 h-16 w-16 rounded-full bg-base-200 flex items-center justify-center">
								<svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-base-content/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
								</svg>
							</div>
							<p class="text-base-content/60 text-sm sm:text-base">
								{$t('member.no_members_found')}
							</p>
						</div>
					{:else}
						<div class="w-full">
							<!-- Mobile Cards View (hidden on tablet/desktop) -->
							<div class="block sm:hidden space-y-3">
								{#each filteredMembers as member (member.id)}
									<div class="bg-gradient-to-r from-base-100 to-base-50 border border-base-300 rounded-lg p-3 shadow-sm hover:shadow-md transition-all duration-200" transition:slide={{ duration: 300 }}>
										<div class="space-y-3">
											<!-- Header with name and badges -->
											<div class="flex items-start justify-between gap-2">
												<div class="flex-1">
													<h4 class="font-bold text-base text-base-content leading-tight">{member.fullName}</h4>
													<p class="text-sm text-base-content/70 font-medium mt-0.5">ID: {member.studentId}</p>
												</div>
												<div class="flex-shrink-0 flex flex-col gap-1">
													<div class="badge badge-outline badge-sm font-medium">{$t(`sport_types.${member.type}`)}</div>
													<div class="badge badge-primary badge-sm font-medium">{$t(`member.colors.${member.color}`)}</div>
													<div class="badge badge-secondary badge-sm font-medium">{$t(`member.positions.${member.position}`)}</div>
												</div>
											</div>
											
											<!-- Info section -->
											<div class="bg-base-200/50 rounded-lg p-3">
												<div class="flex justify-between items-center">
													<div class="flex-1">
														<p class="text-xs text-base-content/60 font-medium mb-0.5">{$t('member.class')}</p>
														<p class="font-bold text-lg text-base-content">{member.class}</p>
													</div>
													<div class="text-center px-3">
														<p class="text-xs text-base-content/60 font-medium mb-0.5">{$t('member.class_number')}</p>
														<p class="font-bold text-lg text-base-content">#{member.classNumber}</p>
													</div>
												</div>
											</div>
											
											<!-- Action button -->
											<div class="flex justify-end">
												<button class="btn btn-error btn-sm hover:btn-outline transition-all duration-200 px-4" on:click={() => confirmRemoveMember(member)}>
													<svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
														<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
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
									<table class="table table-sm w-full">
										<thead>
											<tr class="border-base-300">
												<th class="text-xs font-semibold">{$t('member.full_name')}</th>
												<th class="text-xs font-semibold">{$t('member.student_id')}</th>
												<th class="text-xs font-semibold">{$t('member.class')}</th>
												<th class="text-xs font-semibold">{$t('member.class_number')}</th>
												<th class="text-xs font-semibold">{$t('member.color_label')}</th>
												<th class="text-xs font-semibold">{$t('member.position_label')}</th>
												<th class="text-xs font-semibold">{$t('member.type_label')}</th>
												<th class="text-xs font-semibold w-24">{$t('member.actions')}</th>
											</tr>
										</thead>
										<tbody>
											{#each filteredMembers as member (member.id)}
												<tr class="hover:bg-base-200/50 border-base-300" transition:slide={{ duration: 300 }}>
													<td class="font-medium text-sm py-3">{member.fullName}</td>
													<td class="text-sm py-3">{member.studentId}</td>
													<td class="text-sm py-3">{member.class}</td>
													<td class="text-sm py-3">#{member.classNumber}</td>
													<td class="py-3">
														<div class="badge badge-primary badge-xs">{$t(`member.colors.${member.color}`)}</div>
													</td>
													<td class="py-3">
														<div class="badge badge-secondary badge-xs">{$t(`member.positions.${member.position}`)}</div>
													</td>
													<td class="py-3">
														<div class="badge badge-outline badge-xs">{$t(`sport_types.${member.type}`)}</div>
													</td>
													<td class="py-3">
														<button class="btn btn-error btn-xs" on:click={() => confirmRemoveMember(member)}>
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
			<h3 class="font-bold text-lg">{$t('member.confirm_remove')}</h3>
			<p class="py-4 text-sm">
				{$t('member.confirm_remove_message')}
			</p>
			{#if memberToRemove}
				<div class="bg-base-200 rounded-lg p-3 mb-4">
					<div class="font-medium">{memberToRemove.fullName}</div>
					<div class="text-sm opacity-70">
						ID: {memberToRemove.studentId} • {$t('member.class')}: {memberToRemove.class} • #{memberToRemove.classNumber} • {$t(`member.colors.${memberToRemove.color}`)} • {$t(`member.positions.${memberToRemove.position}`)} • {$t(`sport_types.${memberToRemove.type}`)}
					</div>
				</div>
			{/if}
			<div class="modal-action">
				<button class="btn btn-ghost" on:click={() => { showRemoveConfirm = false; memberToRemove = null; }}>
					{$t('member.cancel')}
				</button>
				<button class="btn btn-error" on:click={removeMember}>
					{$t('member.confirm')}
				</button>
			</div>
		</div>
	</div>
{/if}

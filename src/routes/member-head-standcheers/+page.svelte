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
		section?: string; // Only used for helpers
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
	let category: 'head_standcheers' = 'head_standcheers';

	// Main type selector - primary navigation
	let selectedMainType: 'helpers' | 'standcheers_staff' | 'standcheers_members' | 'member_cheerleaders' = 'helpers';

	// State - separate arrays for different types
	let helpers: Member[] = [
		{ id: '1', fullName: 'John Smith', studentId: 'STD001', class: '10A', classNumber: '15', type: 'senior', section: 'Head Cheerleader' }
	];

	let standcheers_staff: Member[] = [
		{ id: '3', fullName: 'Standcheers Staff', studentId: 'STF001', class: '12A', classNumber: '01', type: 'senior' },
	];

	let standcheers_members: Member[] = [
		{ id: '4', fullName: 'Standcheers Member', studentId: 'MBR001', class: '11C', classNumber: '12', type: 'junior' },
		{ id: '5', fullName: 'Another Standcheers Member', studentId: 'MBR002', class: '10D', classNumber: '08', type: 'senior' }
	];

	let member_cheerleaders: Member[] = [
		{ id: '6', fullName: 'Cheerleader Member', studentId: 'CHR001', class: '11A', classNumber: '05', type: 'junior' }
	];

	// Reactive variable to get current list based on selected type
	$: currentList = selectedMainType === 'helpers' ? helpers : 
					selectedMainType === 'standcheers_staff' ? standcheers_staff :
					selectedMainType === 'standcheers_members' ? standcheers_members :
					selectedMainType === 'member_cheerleaders' ? member_cheerleaders :
					[];

	let showAddForm = false;
	let searchQuery = '';
	let searchResults: SearchResult[] = [];
	let currentSectionToAdd = ''; // Track which section we're adding to
	let isSearching = false;

	// Modal states
	let showRemoveConfirm = false;
	let memberToRemove: Member | null = null;

	// Mock database search results
	const mockDatabase = [
		{ id: '6', fullName: 'Alice Cooper', studentId: 'STD006', class: '9A', classNumber: '05', type: 'senior' },
		{ id: '7', fullName: 'Bob Wilson', studentId: 'STD007', class: '12B', classNumber: '18', type: 'senior' },
		{ id: '8', fullName: 'Charlie Brown', studentId: 'STD008', class: '11C', classNumber: '27', type: 'senior' },
		{ id: '9', fullName: 'Diana Prince', studentId: 'STD009', class: '10D', classNumber: '14', type: 'senior' },
		{ id: '10', fullName: 'Edward Norton', studentId: 'STD010', class: '9B', classNumber: '33', type: 'senior' }
	];

	// Define sections with limits - Head Standcheers has Head Cheerleader + Standcheers Helpers
	$: sections = [
		{ name: $t('member.head_sections.head_cheerleader'), limit: 1, key: 'Head Cheerleader' },
		{ name: $t('member.head_sections.standcheers_helpers'), limit: 1, key: 'Standcheers Helpers' }
	];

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
				isAlreadyMember: currentList.some(member => member.id === person.id)
			}));
			
			searchResults = results;
			isSearching = false;
		}, 500);
	}

	function addMemberFromSearch(searchResult: SearchResult) {
		if (!searchResult.isAlreadyMember) {
			if (selectedMainType === 'helpers' && currentSectionToAdd) {
				// Helpers logic - check section limits
				const sectionMembers = helpers.filter(m => m.section === currentSectionToAdd);
				const section = sections.find(s => s.key === currentSectionToAdd);
				
				if (section && sectionMembers.length < section.limit) {
					const newMember: Member = {
						id: searchResult.id,
						fullName: searchResult.fullName,
						studentId: searchResult.studentId,
						class: searchResult.class,
						classNumber: searchResult.classNumber,
						type: searchResult.type,
						section: currentSectionToAdd
					};
					helpers = [...helpers, newMember];
				}
			} else if (selectedMainType === 'standcheers_staff') {
				// Staff logic - simple add
				const newMember: Member = {
					id: searchResult.id,
					fullName: searchResult.fullName,
					studentId: searchResult.studentId,
					class: searchResult.class,
					classNumber: searchResult.classNumber,
					type: searchResult.type
				};
				standcheers_staff = [...standcheers_staff, newMember];
			} else if (selectedMainType === 'standcheers_members') {
				// Members logic - simple add
				const newMember: Member = {
					id: searchResult.id,
					fullName: searchResult.fullName,
					studentId: searchResult.studentId,
					class: searchResult.class,
					classNumber: searchResult.classNumber,
					type: searchResult.type
				};
				standcheers_members = [...standcheers_members, newMember];
			} else if (selectedMainType === 'member_cheerleaders') {
				// Member Cheerleaders logic - simple add
				const newMember: Member = {
					id: searchResult.id,
					fullName: searchResult.fullName,
					studentId: searchResult.studentId,
					class: searchResult.class,
					classNumber: searchResult.classNumber,
					type: searchResult.type
				};
				member_cheerleaders = [...member_cheerleaders, newMember];
			}
			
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
			
			if (selectedMainType === 'helpers') {
				helpers = helpers.filter((m) => m.id !== memberIdToRemove);
			} else if (selectedMainType === 'standcheers_staff') {
				standcheers_staff = standcheers_staff.filter((m) => m.id !== memberIdToRemove);
			} else if (selectedMainType === 'standcheers_members') {
				standcheers_members = standcheers_members.filter((m) => m.id !== memberIdToRemove);
			} else if (selectedMainType === 'member_cheerleaders') {
				member_cheerleaders = member_cheerleaders.filter((m) => m.id !== memberIdToRemove);
			}
			
			// Update search results if the removed member appears in search
			searchResults = searchResults.map(result => 
				result.id === memberIdToRemove ? { ...result, isAlreadyMember: false } : result
			);
			
			showRemoveConfirm = false;
			memberToRemove = null;
		}
	}

	function toggleAddForm(sectionKey?: string) {
		if (selectedMainType === 'helpers' && sectionKey) {
			// Helpers mode - section-specific
			if (showAddForm && currentSectionToAdd === sectionKey) {
				showAddForm = false;
				currentSectionToAdd = '';
				searchQuery = '';
				searchResults = [];
			} else {
				showAddForm = true;
				currentSectionToAdd = sectionKey;
				searchQuery = '';
				searchResults = [];
			}
		} else {
			// Staff/Members mode - simple toggle
			showAddForm = !showAddForm;
			if (!showAddForm) {
				searchQuery = '';
				searchResults = [];
				currentSectionToAdd = '';
			}
		}
	}

	function getSectionMembers(sectionKey: string) {
		return helpers.filter(m => m.section === sectionKey);
	}

	function isSectionFull(sectionKey: string) {
		const section = sections.find(s => s.key === sectionKey);
		const sectionMembers = getSectionMembers(sectionKey);
		return section ? sectionMembers.length >= section.limit : false;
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
				</div>
			</div>
		</div>

		<div class="mx-auto max-w-6xl">
			<!-- Main Type Selector -->
			<div class="card bg-base-100 mb-4 shadow-lg">
				<div class="card-body p-4 sm:p-6">
					<div class="form-control w-full max-w-xs">
						<label class="label" for="main-type-select">
							<span class="label-text text-sm">{$t('member.type')}</span>
						</label>
						<select 
							id="main-type-select"
							class="select select-bordered select-sm sm:select-md" 
							bind:value={selectedMainType}
						>
							<option value="helpers">{$t('member.helpers')}</option>
							<option value="standcheers_staff">{$t('member.standcheers_staff')}</option>
							<option value="standcheers_members">{$t('member.standcheers_members')}</option>
							<option value="member_cheerleaders">{$t('member.member_cheerleaders')}</option>
						</select>
					</div>
				</div>
			</div>

			<!-- Conditional Content Based on Selected Type -->

			<!-- HELPERS MODE: Original section-based functionality -->
			{#if selectedMainType === 'helpers'}
			<!-- Search and Add Form -->
			{#if showAddForm}
				<div class="card bg-base-100 mb-4 shadow-lg" transition:slide={{ duration: 300 }}>
					<div class="card-body p-4 sm:p-6">
						<h3 class="mb-4 font-semibold text-lg">
							{$t('member.add_new_member')} - {currentSectionToAdd}
						</h3>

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
													ID: {result.studentId} • {$t('member.class')}: {result.class} • #{result.classNumber}
												</div>
											</div>
											<button 
												class="btn btn-success btn-xs"
												class:btn-disabled={result.isAlreadyMember || isSectionFull(currentSectionToAdd)}
												on:click={() => addMemberFromSearch(result)}
											>
												{result.isAlreadyMember ? 'Added' : isSectionFull(currentSectionToAdd) ? 'Full' : $t('member.add_member')}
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

						<div class="flex justify-end gap-2">
							<button class="btn btn-ghost" on:click={() => toggleAddForm('')}>
								{$t('member.cancel')}
							</button>
						</div>
					</div>
				</div>
			{/if}

			<!-- Sections -->
			<div class="space-y-4">
				{#each sections as section}
					{@const sectionMembers = getSectionMembers(section.key)}
					{@const isFull = isSectionFull(section.key)}
					
					<div class="card bg-base-100 shadow-lg">
						<div class="card-body p-4 sm:p-6">
							<div class="mb-4 flex items-center justify-between">
								<h3 class="font-semibold text-lg flex items-center gap-2">
									{section.name} ({sectionMembers.length}/{section.limit})
									{#if isFull}
										<div class="badge badge-success badge-sm">Full</div>
									{:else}
										<div class="badge badge-outline badge-sm">
											{section.limit - sectionMembers.length} slots left
										</div>
									{/if}
								</h3>
								<button 
									class="btn btn-primary btn-sm" 
									class:btn-disabled={isFull}
									on:click={() => toggleAddForm(section.key)}
								>
									{showAddForm && currentSectionToAdd === section.key ? $t('member.cancel') : $t('member.add_member')}
								</button>
							</div>

							{#if sectionMembers.length === 0}
								<div class="py-12 text-center">
									<div class="mx-auto mb-4 h-16 w-16 rounded-full bg-base-200 flex items-center justify-center">
										<svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-base-content/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
										</svg>
									</div>
									<p class="text-base-content/60 text-sm sm:text-base">
										No members in {section.name}
									</p>
								</div>
							{:else}
								<div class="w-full">
									<!-- Mobile Cards View -->
									<div class="block sm:hidden space-y-3">
										{#each sectionMembers as member (member.id)}
											<div class="bg-gradient-to-r from-base-100 to-base-50 border border-base-300 rounded-lg p-3 shadow-sm hover:shadow-md transition-all duration-200" transition:slide={{ duration: 300 }}>
												<div class="space-y-3">
													<div class="flex items-start justify-between gap-2">
														<div class="flex-1">
															<h4 class="font-bold text-base text-base-content leading-tight">{member.fullName}</h4>
															<p class="text-sm text-base-content/70 font-medium mt-0.5">ID: {member.studentId}</p>
														</div>
													</div>
													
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

									<!-- Table View -->
									<div class="hidden sm:block">
										<div class="overflow-x-auto">
											<table class="table table-sm w-full">
												<thead>
													<tr class="border-base-300">
														<th class="text-xs font-semibold">{$t('member.full_name')}</th>
														<th class="text-xs font-semibold">{$t('member.student_id')}</th>
														<th class="text-xs font-semibold">{$t('member.class')}</th>
														<th class="text-xs font-semibold">{$t('member.class_number')}</th>
														<th class="text-xs font-semibold w-24">{$t('member.actions')}</th>
													</tr>
												</thead>
												<tbody>
													{#each sectionMembers as member (member.id)}
														<tr class="hover:bg-base-200/50 border-base-300" transition:slide={{ duration: 300 }}>
															<td class="font-medium text-sm py-3">{member.fullName}</td>
															<td class="text-sm py-3">{member.studentId}</td>
															<td class="text-sm py-3">{member.class}</td>
															<td class="text-sm py-3">#{member.classNumber}</td>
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
				{/each}
			</div>
			
			<!-- END HELPERS MODE -->
			
			<!-- STAFF/MEMBERS MODE: Simple member management -->
			{:else}
				<!-- Controls Card -->
				<div class="card bg-base-100 mb-4 shadow-lg">
					<div class="card-body p-4 sm:p-6">
						<div class="flex justify-end">
							<button 
								class="btn btn-primary btn-sm sm:btn-md" 
								on:click={() => showAddForm = !showAddForm}
							>
								{showAddForm ? $t('member.cancel') : $t('member.add_member')}
							</button>
						</div>
					</div>
				</div>

				<!-- Search and Add Form for Staff/Members -->
				{#if showAddForm}
					<div class="card bg-base-100 mb-4 shadow-lg" transition:slide={{ duration: 300 }}>
						<div class="card-body p-4 sm:p-6">
							<h3 class="mb-4 font-semibold text-lg">{$t('member.add_new_member')}</h3>

							<!-- Search Input -->
							<div class="form-control mb-4">
								<label class="label" for="search-input-simple">
									<span class="label-text text-sm">{$t('member.search_member')}</span>
								</label>
								<div class="relative">
									<input
										id="search-input-simple"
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
													class:btn-disabled={result.isAlreadyMember}
													on:click={() => addMemberFromSearch(result)}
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

				<!-- Simple Members List -->
				<div class="card bg-base-100 shadow-lg">
					<div class="card-body p-4 sm:p-6">
						<div class="mb-4 flex items-center justify-between">
							<h3 class="font-semibold text-lg">
								{$t(`member.${selectedMainType}`)} ({currentList.length})
							</h3>
						</div>

						{#if currentList.length === 0}
							<div class="py-12 text-center">
								<div class="mx-auto mb-4 h-16 w-16 rounded-full bg-base-200 flex items-center justify-center">
									<svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-base-content/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
										<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
									</svg>
								</div>
								<p class="text-base-content/60 text-sm sm:text-base">
									{$t('member.no_members')}
								</p>
							</div>
						{:else}
							<div class="w-full">
								<!-- Mobile Cards View -->
								<div class="block sm:hidden space-y-3">
									{#each currentList as member (member.id)}
										<div class="bg-gradient-to-r from-base-100 to-base-50 border border-base-300 rounded-lg p-3 shadow-sm hover:shadow-md transition-all duration-200" transition:slide={{ duration: 300 }}>
											<div class="space-y-3">
												<div class="flex items-start justify-between gap-2">
													<div class="flex-1">
														<h4 class="font-bold text-base text-base-content leading-tight">{member.fullName}</h4>
														<p class="text-sm text-base-content/70 font-medium mt-0.5">ID: {member.studentId}</p>
													</div>
												</div>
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

								<!-- Table View -->
								<div class="hidden sm:block">
									<div class="overflow-x-auto">
										<table class="table table-sm w-full">
											<thead>
												<tr class="border-base-300">
													<th class="text-xs font-semibold">{$t('member.full_name')}</th>
													<th class="text-xs font-semibold">{$t('member.student_id')}</th>
													<th class="text-xs font-semibold">{$t('member.class')}</th>
													<th class="text-xs font-semibold">{$t('member.class_number')}</th>
													<th class="text-xs font-semibold w-24">{$t('member.actions')}</th>
												</tr>
											</thead>
											<tbody>
												{#each currentList as member (member.id)}
													<tr class="hover:bg-base-200/50 border-base-300" transition:slide={{ duration: 300 }}>
														<td class="font-medium text-sm py-3">{member.fullName}</td>
														<td class="text-sm py-3">{member.studentId}</td>
														<td class="text-sm py-3">{member.class}</td>
														<td class="text-sm py-3">#{member.classNumber}</td>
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
			{/if}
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
						ID: {memberToRemove.studentId} • {$t('member.class')}: {memberToRemove.class} • #{memberToRemove.classNumber} • Section: {memberToRemove.section}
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

<script lang="ts">
	import { slide } from 'svelte/transition';
	import { t } from '../../../lib/i18n';

	// Types for different management modes
	interface Member {
		id: string;
		fullName: string;
		studentId: string;
		class: string;
		classNumber: string;
		type: string;
		sport?: string; // For sports management
		section?: string; // For helpers in parades/standcheers/hospitality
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

	// Main page state - which management page to show
	let currentPage: 'main' | 'head_circle' | 'sports' | 'parades' | 'standcheers' | 'hospitality' =
		'main';

	// Mock database for search
	const mockDatabase = [
		{
			id: '6',
			fullName: 'Alice Cooper',
			studentId: 'STD006',
			class: '9A',
			classNumber: '05',
			type: 'senior'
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
			type: 'senior'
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
			type: 'senior'
		}
	];

	// ===== HEAD CIRCLE STATE =====
	let headCircleMembers: Member[] = [
		{
			id: '1',
			fullName: 'John Smith',
			studentId: 'STD001',
			class: '10A',
			classNumber: '15',
			type: 'senior',
			sport: 'Head Sports'
		}
	];

	const headCirclePositions = [
		'Head Sports',
		'Head Parades',
		'Head Standcheers',
		'Head Hospitality'
	];

	// ===== SPORTS MANAGEMENT STATE =====
	let sportsMembers: Member[] = [
		{
			id: '2',
			fullName: 'Emma Johnson',
			studentId: 'STD002',
			class: '10B',
			classNumber: '22',
			type: 'senior',
			sport: 'Football'
		}
	];

	const availableSports = [
		'Football',
		'Basketball',
		'Basketball 3x3',
		'Volleyball',
		'Chairball',
		'Table Tennis',
		'Petanque',
		'E-Sport',
		'Badminton',
		'Sepak Takraw',
		'Running'
	];

	// ===== PARADES MANAGEMENT STATE =====
	let selectedParadesType: 'helpers' | 'parades_staff' | 'parades_members' = 'helpers';
	let paradesHelpers: Member[] = [
		{
			id: '3',
			fullName: 'Parades Helper',
			studentId: 'STD003',
			class: '10A',
			classNumber: '15',
			type: 'senior',
			section: 'Parades Helper'
		}
	];
	let paradesStaff: Member[] = [];
	let paradesMembers: Member[] = [];

	// ===== STANDCHEERS MANAGEMENT STATE =====
	let selectedStandcheersType:
		| 'helpers'
		| 'standcheers_staff'
		| 'standcheers_members'
		| 'member_cheerleaders' = 'helpers';
	let standcheersHelpers: Member[] = [];
	let standcheersStaff: Member[] = [];
	let standcheersMembers: Member[] = [];
	let memberCheerleaders: Member[] = [];

	// ===== HOSPITALITY MANAGEMENT STATE =====
	let selectedHospitalityType: 'helpers' | 'hospitality_staff' = 'helpers';
	let hospitalityHelpers: Member[] = [];
	let hospitalityStaff: Member[] = [];

	// ===== SHARED FORM STATE =====
	let showAddForm = false;
	let searchQuery = '';
	let searchResults: SearchResult[] = [];
	let currentSectionToAdd = '';
	let isSearching = false;
	let showRemoveConfirm = false;
	let memberToRemove: Member | null = null;

	// ===== REACTIVE COMPUTATIONS =====
	$: currentList = getCurrentList();
	$: sections = getCurrentSections();

	function getCurrentList(): Member[] {
		switch (currentPage) {
			case 'head_circle':
				return headCircleMembers;
			case 'sports':
				return sportsMembers;
			case 'parades':
				return selectedParadesType === 'helpers'
					? paradesHelpers
					: selectedParadesType === 'parades_staff'
						? paradesStaff
						: paradesMembers;
			case 'standcheers':
				return selectedStandcheersType === 'helpers'
					? standcheersHelpers
					: selectedStandcheersType === 'standcheers_staff'
						? standcheersStaff
						: selectedStandcheersType === 'standcheers_members'
							? standcheersMembers
							: memberCheerleaders;
			case 'hospitality':
				return selectedHospitalityType === 'helpers' ? hospitalityHelpers : hospitalityStaff;
			default:
				return [];
		}
	}

	function getCurrentSections() {
		switch (currentPage) {
			case 'parades':
				return [
					{ name: $t('member.head_sections.parades_helper'), limit: 2, key: 'Parades Helper' }
				];
			case 'standcheers':
				return [
					{ name: $t('member.head_sections.head_cheerleader'), limit: 1, key: 'Head Cheerleader' },
					{
						name: $t('member.head_sections.standcheers_helpers'),
						limit: 1,
						key: 'Standcheers Helpers'
					}
				];
			case 'hospitality':
				return [
					{
						name: $t('member.head_sections.hospitality_helper'),
						limit: 2,
						key: 'Hospitality Helper'
					}
				];
			default:
				return [];
		}
	}

	// ===== UTILITY FUNCTIONS =====
	function getSportTranslationKey(sport: string): string {
		const mapping: Record<string, string> = {
			Football: 'schedule.football',
			Basketball: 'schedule.basketball',
			'Basketball 3x3': 'schedule.basketball_3x3',
			Volleyball: 'schedule.volleyball',
			Chairball: 'schedule.chairball',
			'Table Tennis': 'schedule.table_tennis',
			Petanque: 'schedule.petanque',
			'E-Sport': 'schedule.e_sport',
			Badminton: 'schedule.badminton',
			'Sepak Takraw': 'schedule.sepak_takraw',
			Running: 'schedule.running'
		};
		return mapping[sport] || sport;
	}

	function getMemberBySport(sport: string): Member | null {
		return currentList.find((m) => m.sport === sport) || null;
	}

	function getSectionMembers(sectionKey: string): Member[] {
		if (currentPage === 'parades') return paradesHelpers.filter((m) => m.section === sectionKey);
		if (currentPage === 'standcheers')
			return standcheersHelpers.filter((m) => m.section === sectionKey);
		if (currentPage === 'hospitality')
			return hospitalityHelpers.filter((m) => m.section === sectionKey);
		return [];
	}

	function isSectionFull(sectionKey: string): boolean {
		const section = sections.find((s) => s.key === sectionKey);
		const sectionMembers = getSectionMembers(sectionKey);
		return section ? sectionMembers.length >= section.limit : false;
	}

	// ===== SEARCH FUNCTIONS =====
	function searchMembers() {
		if (!searchQuery.trim()) {
			searchResults = [];
			return;
		}

		isSearching = true;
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
					isAlreadyMember: currentList.some((member) => member.id === person.id)
				}));

			searchResults = results;
			isSearching = false;
		}, 500);
	}

	// Auto-search when typing
	$: if (searchQuery) {
		searchMembers();
	} else {
		searchResults = [];
	}

	// ===== ADD MEMBER FUNCTIONS =====
	function addMemberFromSearch(searchResult: SearchResult) {
		if (searchResult.isAlreadyMember) return;

		const newMember: Member = {
			id: searchResult.id,
			fullName: searchResult.fullName,
			studentId: searchResult.studentId,
			class: searchResult.class,
			classNumber: searchResult.classNumber,
			type: searchResult.type
		};

		// Handle different page types
		if (currentPage === 'head_circle') {
			newMember.sport = currentSectionToAdd; // Using sport field for position
			headCircleMembers = [
				...headCircleMembers.filter((m) => m.sport !== currentSectionToAdd),
				newMember
			];
		} else if (currentPage === 'sports') {
			newMember.sport = currentSectionToAdd;
			sportsMembers = [...sportsMembers.filter((m) => m.sport !== currentSectionToAdd), newMember];
		} else if (currentPage === 'parades') {
			if (selectedParadesType === 'helpers' && currentSectionToAdd) {
				const sectionMembers = paradesHelpers.filter((m) => m.section === currentSectionToAdd);
				const section = sections.find((s) => s.key === currentSectionToAdd);
				if (section && sectionMembers.length < section.limit) {
					newMember.section = currentSectionToAdd;
					paradesHelpers = [...paradesHelpers, newMember];
				}
			} else if (selectedParadesType === 'parades_staff') {
				paradesStaff = [...paradesStaff, newMember];
			} else if (selectedParadesType === 'parades_members') {
				paradesMembers = [...paradesMembers, newMember];
			}
		} else if (currentPage === 'standcheers') {
			if (selectedStandcheersType === 'helpers' && currentSectionToAdd) {
				const sectionMembers = standcheersHelpers.filter((m) => m.section === currentSectionToAdd);
				const section = sections.find((s) => s.key === currentSectionToAdd);
				if (section && sectionMembers.length < section.limit) {
					newMember.section = currentSectionToAdd;
					standcheersHelpers = [...standcheersHelpers, newMember];
				}
			} else if (selectedStandcheersType === 'standcheers_staff') {
				standcheersStaff = [...standcheersStaff, newMember];
			} else if (selectedStandcheersType === 'standcheers_members') {
				standcheersMembers = [...standcheersMembers, newMember];
			} else if (selectedStandcheersType === 'member_cheerleaders') {
				memberCheerleaders = [...memberCheerleaders, newMember];
			}
		} else if (currentPage === 'hospitality') {
			if (selectedHospitalityType === 'helpers' && currentSectionToAdd) {
				const sectionMembers = hospitalityHelpers.filter((m) => m.section === currentSectionToAdd);
				const section = sections.find((s) => s.key === currentSectionToAdd);
				if (section && sectionMembers.length < section.limit) {
					newMember.section = currentSectionToAdd;
					hospitalityHelpers = [...hospitalityHelpers, newMember];
				}
			} else if (selectedHospitalityType === 'hospitality_staff') {
				hospitalityStaff = [...hospitalityStaff, newMember];
			}
		}

		// Update search results
		searchResults = searchResults.map((result) =>
			result.id === searchResult.id ? { ...result, isAlreadyMember: true } : result
		);
	}

	// ===== REMOVE MEMBER FUNCTIONS =====
	function confirmRemoveMember(member: Member) {
		memberToRemove = member;
		showRemoveConfirm = true;
	}

	function removeMember() {
		if (!memberToRemove) return;

		const memberIdToRemove = memberToRemove.id;

		if (currentPage === 'head_circle') {
			headCircleMembers = headCircleMembers.filter((m) => m.id !== memberIdToRemove);
		} else if (currentPage === 'sports') {
			sportsMembers = sportsMembers.filter((m) => m.id !== memberIdToRemove);
		} else if (currentPage === 'parades') {
			if (selectedParadesType === 'helpers') {
				paradesHelpers = paradesHelpers.filter((m) => m.id !== memberIdToRemove);
			} else if (selectedParadesType === 'parades_staff') {
				paradesStaff = paradesStaff.filter((m) => m.id !== memberIdToRemove);
			} else if (selectedParadesType === 'parades_members') {
				paradesMembers = paradesMembers.filter((m) => m.id !== memberIdToRemove);
			}
		} else if (currentPage === 'standcheers') {
			if (selectedStandcheersType === 'helpers') {
				standcheersHelpers = standcheersHelpers.filter((m) => m.id !== memberIdToRemove);
			} else if (selectedStandcheersType === 'standcheers_staff') {
				standcheersStaff = standcheersStaff.filter((m) => m.id !== memberIdToRemove);
			} else if (selectedStandcheersType === 'standcheers_members') {
				standcheersMembers = standcheersMembers.filter((m) => m.id !== memberIdToRemove);
			} else if (selectedStandcheersType === 'member_cheerleaders') {
				memberCheerleaders = memberCheerleaders.filter((m) => m.id !== memberIdToRemove);
			}
		} else if (currentPage === 'hospitality') {
			if (selectedHospitalityType === 'helpers') {
				hospitalityHelpers = hospitalityHelpers.filter((m) => m.id !== memberIdToRemove);
			} else if (selectedHospitalityType === 'hospitality_staff') {
				hospitalityStaff = hospitalityStaff.filter((m) => m.id !== memberIdToRemove);
			}
		}

		// Update search results
		searchResults = searchResults.map((result) =>
			result.id === memberIdToRemove ? { ...result, isAlreadyMember: false } : result
		);

		showRemoveConfirm = false;
		memberToRemove = null;
	}

	// ===== FORM TOGGLE FUNCTIONS =====
	function toggleAddForm(sectionKey?: string) {
		if (currentPage === 'head_circle' || currentPage === 'sports') {
			// Position/Sport specific modes
			if (showAddForm && currentSectionToAdd === sectionKey) {
				showAddForm = false;
				currentSectionToAdd = '';
				searchQuery = '';
				searchResults = [];
			} else {
				showAddForm = true;
				currentSectionToAdd = sectionKey || '';
				searchQuery = '';
				searchResults = [];
			}
		} else if (
			(currentPage === 'parades' && selectedParadesType === 'helpers') ||
			(currentPage === 'standcheers' && selectedStandcheersType === 'helpers') ||
			(currentPage === 'hospitality' && selectedHospitalityType === 'helpers')
		) {
			// Helpers mode - section-specific
			if (sectionKey) {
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
			}
		} else {
			// Simple mode for staff/members
			showAddForm = !showAddForm;
			searchQuery = '';
			searchResults = [];
		}
	}

	// ===== PAGE NAVIGATION =====
	function goToPage(page: typeof currentPage) {
		currentPage = page;
		showAddForm = false;
		searchQuery = '';
		searchResults = [];
		currentSectionToAdd = '';
	}
</script>

<div class="bg-base-200 min-h-screen p-2 sm:p-4">
	<div class="mx-auto max-w-full">
		<!-- Page Header -->
		<div class="bg-primary text-primary-content mb-4 rounded-lg p-4 shadow-lg sm:p-6">
			<div class="mx-auto max-w-6xl">
				<div class="text-center">
					<h1 class="mb-2 text-2xl font-bold sm:text-3xl">
						{#if currentPage === 'main'}
							{$t('headmaster.title')}
						{:else if currentPage === 'head_circle'}
							{$t('headmaster.head_circle_selection')}
						{:else if currentPage === 'sports'}
							{$t('headmaster.sports_management')}
						{:else if currentPage === 'parades'}
							{$t('headmaster.parades_management')}
						{:else if currentPage === 'standcheers'}
							{$t('headmaster.standcheers_management')}
						{:else if currentPage === 'hospitality'}
							{$t('headmaster.hospitality_management')}
						{/if}
					</h1>
				</div>
			</div>
		</div>

		<div class="mx-auto max-w-6xl">
			{#if currentPage === 'main'}
				<!-- Main Page - Navigation Buttons -->
				<div class="space-y-4">
					<!-- Navigation Buttons Grid -->
					<div class="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
						<!-- Head Circle Selection -->
						<button
							class="btn btn-primary btn-lg h-auto flex-col space-y-2 p-6"
							on:click={() => goToPage('head_circle')}
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-8 w-8"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"
								/>
							</svg>
							<span class="text-center text-sm font-medium"
								>{$t('headmaster.head_circle_selection')}</span
							>
						</button>

						<!-- Sports Management -->
						<button
							class="btn btn-secondary btn-lg h-auto flex-col space-y-2 p-6"
							on:click={() => goToPage('sports')}
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-8 w-8"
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
							<span class="text-center text-sm font-medium"
								>{$t('headmaster.sports_management')}</span
							>
						</button>

						<!-- Parades Management -->
						<button
							class="btn btn-accent btn-lg h-auto flex-col space-y-2 p-6"
							on:click={() => goToPage('parades')}
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-8 w-8"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"
								/>
							</svg>
							<span class="text-center text-sm font-medium"
								>{$t('headmaster.parades_management')}</span
							>
						</button>

						<!-- Standcheers Management -->
						<button
							class="btn btn-warning btn-lg h-auto flex-col space-y-2 p-6"
							on:click={() => goToPage('standcheers')}
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-8 w-8"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m4 0H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2z"
								/>
							</svg>
							<span class="text-center text-sm font-medium"
								>{$t('headmaster.standcheers_management')}</span
							>
						</button>

						<!-- Hospitality Management -->
						<button
							class="btn btn-info btn-lg h-auto flex-col space-y-2 p-6"
							on:click={() => goToPage('hospitality')}
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-8 w-8"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"
								/>
							</svg>
							<span class="text-center text-sm font-medium"
								>{$t('headmaster.hospitality_management')}</span
							>
						</button>
					</div>

					<!-- Reserved Space for Future Content -->
					<div
						class="bg-base-100 text-base-content/60 border-base-300 rounded-lg border-2 border-dashed p-8 text-center"
					>
						<p class="text-sm">{$t('headmaster.reserved_space')}</p>
					</div>
				</div>
			{:else}
				<!-- Sub-page Content -->
				<!-- Back Button -->
				<div class="mb-4">
					<button class="btn btn-ghost" on:click={() => goToPage('main')}>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="mr-2 h-5 w-5"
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
						{$t('headmaster.back_to_main')}
					</button>
				</div>

				<!-- Include appropriate management component based on currentPage -->
				{#if currentPage === 'head_circle'}
					<!-- Head Circle Management (Head positions, 1 slot each) -->
					<!-- Search and Add Form -->
					{#if showAddForm}
						<div class="card bg-base-100 mb-4 shadow-lg" transition:slide={{ duration: 300 }}>
							<div class="card-body p-4 sm:p-6">
								<h3 class="mb-4 text-lg font-semibold">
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
									<div class="py-6 text-center text-sm opacity-60">
										{$t('member.no_search_results')}
									</div>
								{/if}

								<div class="flex justify-end gap-2">
									<button class="btn btn-ghost" on:click={() => toggleAddForm()}>
										{$t('member.cancel')}
									</button>
								</div>
							</div>
						</div>
					{/if}

					<!-- Head Circle Positions Grid -->
					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						{#each headCirclePositions as position}
							{@const member = getMemberBySport(position)}
							<div class="card bg-base-100 shadow-lg">
								<div class="card-body p-4 sm:p-6">
									<div class="mb-4 flex items-center justify-between">
										<h3 class="text-lg font-semibold">{position} (1 slot)</h3>
										<button
											class="btn btn-primary btn-sm"
											class:btn-disabled={!!member}
											on:click={() => toggleAddForm(position)}
										>
											{showAddForm && currentSectionToAdd === position
												? $t('member.cancel')
												: member
													? 'Replace'
													: $t('member.add_member')}
										</button>
									</div>

									{#if !member}
										<div class="py-8 text-center">
											<div
												class="bg-base-200 mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full"
											>
												<svg
													xmlns="http://www.w3.org/2000/svg"
													class="text-base-content/40 h-6 w-6"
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
											<p class="text-base-content/60 text-sm">No {position} assigned</p>
										</div>
									{:else}
										<div
											class="from-base-100 to-base-50 border-base-300 rounded-lg border bg-gradient-to-r p-3"
										>
											<div class="flex items-center justify-between">
												<div>
													<h4 class="text-base font-bold">{member.fullName}</h4>
													<p class="text-sm opacity-70">
														ID: {member.studentId} • {member.class} • #{member.classNumber}
													</p>
												</div>
												<button
													class="btn btn-error btn-xs"
													on:click={() => confirmRemoveMember(member)}
												>
													{$t('member.remove')}
												</button>
											</div>
										</div>
									{/if}
								</div>
							</div>
						{/each}
					</div>
				{:else if currentPage === 'sports'}
					<!-- Sports Management - Same as member-inner-sports -->
					<!-- [Copy the sports management content from member-inner-sports here] -->
					<div class="py-12 text-center">
						<p class="text-lg">{$t('headmaster.sports_component')}</p>
						<p class="text-sm opacity-60">{$t('headmaster.component_placeholder', 'sports')}</p>
					</div>
				{:else if currentPage === 'parades'}
					<!-- Parades Management - Same as member-inner-parades -->
					<!-- Type Selector -->
					<div class="card bg-base-100 mb-4 shadow-lg">
						<div class="card-body p-4 sm:p-6">
							<div class="form-control w-full max-w-xs">
								<label class="label" for="parades-type-select">
									<span class="label-text text-sm">{$t('member.type')}</span>
								</label>
								<select
									id="parades-type-select"
									class="select select-bordered select-sm sm:select-md"
									bind:value={selectedParadesType}
								>
									<option value="helpers">{$t('member.helpers')}</option>
									<option value="parades_staff">{$t('member.parades_staff')}</option>
									<option value="parades_members">{$t('member.parades_members')}</option>
								</select>
							</div>
						</div>
					</div>

					<div class="py-12 text-center">
						<p class="text-lg">{$t('headmaster.parades_component')}</p>
						<p class="text-sm opacity-60">{$t('headmaster.component_placeholder', 'parades')}</p>
					</div>
				{:else if currentPage === 'standcheers'}
					<!-- Standcheers Management - Same as member-inner-standcheers -->
					<!-- Type Selector -->
					<div class="card bg-base-100 mb-4 shadow-lg">
						<div class="card-body p-4 sm:p-6">
							<div class="form-control w-full max-w-xs">
								<label class="label" for="standcheers-type-select">
									<span class="label-text text-sm">{$t('member.type')}</span>
								</label>
								<select
									id="standcheers-type-select"
									class="select select-bordered select-sm sm:select-md"
									bind:value={selectedStandcheersType}
								>
									<option value="helpers">{$t('member.helpers')}</option>
									<option value="standcheers_staff">{$t('member.standcheers_staff')}</option>
									<option value="standcheers_members">{$t('member.standcheers_members')}</option>
									<option value="member_cheerleaders">{$t('member.member_cheerleaders')}</option>
								</select>
							</div>
						</div>
					</div>

					<div class="py-12 text-center">
						<p class="text-lg">{$t('headmaster.standcheers_component')}</p>
						<p class="text-sm opacity-60">
							{$t('headmaster.component_placeholder', 'standcheers')}
						</p>
					</div>
				{:else if currentPage === 'hospitality'}
					<!-- Hospitality Management - Same as member-inner-hospitality -->
					<!-- Type Selector -->
					<div class="card bg-base-100 mb-4 shadow-lg">
						<div class="card-body p-4 sm:p-6">
							<div class="form-control w-full max-w-xs">
								<label class="label" for="hospitality-type-select">
									<span class="label-text text-sm">{$t('member.type')}</span>
								</label>
								<select
									id="hospitality-type-select"
									class="select select-bordered select-sm sm:select-md"
									bind:value={selectedHospitalityType}
								>
									<option value="helpers">{$t('member.helpers')}</option>
									<option value="hospitality_staff">{$t('member.hospitality_staff')}</option>
								</select>
							</div>
						</div>
					</div>

					<div class="py-12 text-center">
						<p class="text-lg">{$t('headmaster.hospitality_component')}</p>
						<p class="text-sm opacity-60">
							{$t('headmaster.component_placeholder', 'hospitality')}
						</p>
					</div>
				{/if}
			{/if}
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

<script lang="ts">
	import { slide } from 'svelte/transition';
	import { t } from '../../../lib/i18n';

	// Types
	interface Member {
		id: string;
		fullName: string;
		studentId: string;
		class: string;
		classNumber: string;
		type: string;
		sport: string;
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
	let category: 'head_circles' = 'head_circles';

	// State
	let members: Member[] = [
		{
			id: '1',
			fullName: 'John Smith',
			studentId: 'STD001',
			class: '10A',
			classNumber: '15',
			type: 'senior',
			sport: 'Football'
		},
		{
			id: '2',
			fullName: 'Emma Johnson',
			studentId: 'STD002',
			class: '10B',
			classNumber: '22',
			type: 'senior',
			sport: 'Basketball'
		}
	];

	let showAddForm = false;
	let searchQuery = '';
	let searchResults: SearchResult[] = [];
	let currentSportToAdd = ''; // Track which sport we're adding to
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

	// Available sports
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

	// Sport name to translation key mapping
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

	// Functions
	function getMemberBySport(sport: string): Member | null {
		return members.find((m) => m.sport === sport) || null;
	}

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

	function addMemberFromSearch(searchResult: SearchResult, sport: string) {
		if (!searchResult.isAlreadyMember) {
			// Remove any existing member for this sport first
			members = members.filter((m) => m.sport !== sport);

			const newMember: Member = {
				id: searchResult.id,
				fullName: searchResult.fullName,
				studentId: searchResult.studentId,
				class: searchResult.class,
				classNumber: searchResult.classNumber,
				type: searchResult.type,
				sport: sport
			};
			members = [...members, newMember];

			// Update search results to reflect the change
			searchResults = searchResults.map((result) =>
				result.id === searchResult.id ? { ...result, isAlreadyMember: true } : result
			);

			// Close the add form
			showAddForm = false;
			searchQuery = '';
			searchResults = [];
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

	function startAddingMember(sport: string) {
		currentSportToAdd = sport;
		showAddForm = true;
		searchQuery = '';
		searchResults = [];
	}

	function cancelAddForm() {
		showAddForm = false;
		currentSportToAdd = '';
		searchQuery = '';
		searchResults = [];
	}

	// Reactive search
	$: if (searchQuery && showAddForm) {
		searchMembers();
	} else if (!showAddForm) {
		searchResults = [];
	}
</script>

<div class="bg-base-200 min-h-screen p-2 sm:p-4">
	<div class="mx-auto max-w-full">
		<!-- Full Width Category Header -->
		<div class="bg-primary text-primary-content mb-4 rounded-lg p-4 shadow-lg sm:p-6">
			<div class="mx-auto max-w-6xl">
				<div class="text-center">
					<h1 class="mb-2 text-2xl font-bold sm:text-3xl">
						{$t('member.positions.sport_head')}
					</h1>
				</div>
			</div>
		</div>

		<div class="mx-auto max-w-6xl">
			<!-- Member Management Button -->
			<div class="mb-4">
				<a href="/member-all-sports" class="btn btn-primary btn-lg">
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
							d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
						/>
					</svg>
					{$t('nav.member_management')}
				</a>
			</div>

			<!-- Search and Add Form Modal -->
			{#if showAddForm}
				<div class="card bg-base-100 mb-4 shadow-lg" transition:slide={{ duration: 300 }}>
					<div class="card-body p-4 sm:p-6">
						<div class="mb-4 flex items-center justify-between">
							<h3 class="text-lg font-semibold">
								{$t('member.add_member')} for {$t(getSportTranslationKey(currentSportToAdd))}
							</h3>
							<button class="btn btn-sm btn-ghost" on:click={cancelAddForm}>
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
										d="M6 18L18 6M6 6l12 12"
									/>
								</svg>
							</button>
						</div>

						<!-- Search Input -->
						<div class="form-control mb-4">
							<label class="label" for="search-input">
								<span class="label-text text-sm">Search Member</span>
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
									Search Results ({searchResults.length})
								</h4>
								<div class="max-h-60 space-y-2 overflow-y-auto rounded-lg border p-2">
									{#each searchResults as result}
										<div
											class="bg-base-50 hover:bg-base-100 flex items-center justify-between rounded-lg p-3 transition-colors"
										>
											<div class="flex-1">
												<div class="text-sm font-medium">{result.fullName}</div>
												<div class="mt-1 text-xs opacity-70">
													ID: {result.studentId} • Class: {result.class} • #{result.classNumber}
												</div>
											</div>
											<button
												class="btn btn-success btn-xs"
												class:btn-disabled={result.isAlreadyMember}
												on:click={() => addMemberFromSearch(result, currentSportToAdd)}
											>
												{result.isAlreadyMember
													? $t('member.already_added')
													: $t('member.add_member')}
											</button>
										</div>
									{/each}
								</div>
							</div>
						{:else if searchQuery && !isSearching}
							<div class="py-6 text-center text-sm opacity-60">
								No members found matching your search.
							</div>
						{/if}
					</div>
				</div>
			{/if}

			<!-- Sports Sections -->
			<div class="space-y-4">
				{#each availableSports as sport}
					{@const member = getMemberBySport(sport)}
					<div class="card bg-base-100 shadow-lg">
						<div class="card-body p-4 sm:p-6">
							<div class="mb-4 flex items-center justify-between">
								<h3 class="text-lg font-semibold">{$t(getSportTranslationKey(sport))}</h3>
							</div>

							{#if member}
								<!-- Desktop Table View -->
								<div class="hidden sm:block">
									<div class="overflow-x-auto">
										<table class="table-sm table w-full">
											<thead>
												<tr class="border-base-300">
													<th class="text-xs font-semibold">{$t('member.full_name')}</th>
													<th class="text-xs font-semibold">{$t('member.id_label')}</th>
													<th class="text-xs font-semibold">{$t('member.class')}</th>
													<th class="text-xs font-semibold">{$t('member.class_number')}</th>
													<th class="w-24 text-xs font-semibold">{$t('member.actions')}</th>
												</tr>
											</thead>
											<tbody>
												<tr class="hover:bg-base-200/50 border-base-300">
													<td class="py-3 text-sm font-medium">{member.fullName}</td>
													<td class="py-3 text-sm">{member.studentId}</td>
													<td class="py-3 text-sm">{member.class}</td>
													<td class="py-3 text-sm">#{member.classNumber}</td>
													<td class="py-3">
														<button
															class="btn btn-error btn-xs"
															on:click={() => confirmRemoveMember(member)}
														>
															{$t('member.remove')}
														</button>
													</td>
												</tr>
											</tbody>
										</table>
									</div>
								</div>

								<!-- Mobile Card View -->
								<div class="block sm:hidden">
									<div
										class="from-base-100 to-base-50 border-base-300 rounded-lg border bg-gradient-to-r p-3 shadow-sm"
									>
										<div class="space-y-3">
											<div class="flex items-start justify-between gap-2">
												<div class="flex-1">
													<h4 class="text-base-content text-base leading-tight font-bold">
														{member.fullName}
													</h4>
													<p class="text-base-content/70 mt-0.5 text-sm font-medium">
														ID: {member.studentId}
													</p>
												</div>
											</div>

											<div class="bg-base-200/50 rounded-lg p-3">
												<div class="flex items-center justify-between">
													<div class="flex-1">
														<p class="text-base-content/60 mb-0.5 text-xs font-medium">Class</p>
														<p class="text-base-content text-lg font-bold">{member.class}</p>
													</div>
													<div class="px-3 text-center">
														<p class="text-base-content/60 mb-0.5 text-xs font-medium">CN</p>
														<p class="text-base-content text-lg font-bold">#{member.classNumber}</p>
													</div>
												</div>
											</div>

											<div class="flex justify-end">
												<button
													class="btn btn-error btn-sm"
													on:click={() => confirmRemoveMember(member)}
												>
													{$t('member.remove')}
												</button>
											</div>
										</div>
									</div>
								</div>
							{:else}
								<!-- Empty state with Add button -->
								<div class="py-8 text-center">
									<div class="mb-4">
										<svg
											xmlns="http://www.w3.org/2000/svg"
											class="text-base-content/40 mx-auto h-12 w-12"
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
									<p class="text-base-content/60 mb-4 text-sm">{$t('member.no_members_yet')}</p>
									<button class="btn btn-primary btn-sm" on:click={() => startAddingMember(sport)}>
										{$t('member.add_member')}
									</button>
								</div>
							{/if}
						</div>
					</div>
				{/each}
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
						{$t('member.id_label')}: {memberToRemove.studentId} • {$t('member.class')}: {memberToRemove.class}
						• #{memberToRemove.classNumber} • {$t('member.sport_label')}: {$t(
							getSportTranslationKey(memberToRemove.sport)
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
					{$t('member.remove')}
				</button>
			</div>
		</div>
	</div>
{/if}

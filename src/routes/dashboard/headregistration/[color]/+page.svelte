<script lang="ts">
	import { slide } from 'svelte/transition';
	import type { PageData } from './$types';
	import type { Models } from 'node-appwrite';

	const { data }: { data: PageData } = $props();

	const colorParam = data.color;
	const availableUsers = (data.availableUsers || []) as Models.User<Models.Preferences>[];

	// Types
	interface Member {
		id: string;
		fullName: string;
		studentId: string;
		class: string;
		classNumber: string;
		type: string;
		sport?: string;
		section?: string;
	}

	interface SearchResult {
		id: string;
		fullName: string;
		studentId: string;
		class: string;
		classNumber: string;
		type: string;
		email: string;
		isAlreadyMember: boolean;
		sport?: string;
	}

	// Color definitions
	const colors = [
		{ id: 'red', name: 'สีแดง', bgClass: 'bg-red-500', hoverClass: 'hover:bg-red-600' },
		{ id: 'green', name: 'สีเขียว', bgClass: 'bg-green-500', hoverClass: 'hover:bg-green-600' },
		{ id: 'blue', name: 'สีน้ำเงิน', bgClass: 'bg-blue-500', hoverClass: 'hover:bg-blue-600' },
		{ id: 'pink', name: 'สีชมพู', bgClass: 'bg-pink-500', hoverClass: 'hover:bg-pink-600' },
		{ id: 'purple', name: 'สีม่วง', bgClass: 'bg-purple-500', hoverClass: 'hover:bg-purple-600' },
		{ id: 'yellow', name: 'สีเหลือง', bgClass: 'bg-yellow-500', hoverClass: 'hover:bg-yellow-600' }
	] as const;

	const currentColor = colors.find((c) => c.id === colorParam);

	// Page state
	type PageType = 'main' | 'sports' | 'parades' | 'standcheers' | 'hospitality';
	let currentPage = $state<PageType>('main');
	let currentSportsPage = $state<'athletes' | 'sport_heads'>('athletes');

	// Member state
	let sportsMembers = $state<Member[]>([]);
	let paradesMembers = $state<Member[]>([]);
	let standcheersMembers = $state<Member[]>([]);
	let hospitalityHelpers = $state<Member[]>([]);

	// Form state
	let showAddForm = $state(false);
	let searchQuery = $state('');
	let searchResults = $state<SearchResult[]>([]);
	let isSearching = $state(false);
	let showRemoveConfirm = $state(false);
	let memberToRemove = $state<Member | null>(null);
	let currentSectionToAdd = $state('');
	let selectedSportHeadToAdd = $state<string>('');

	// Sports filters
	let selectedSportFilter = $state('all');
	let selectedTypeFilter = $state('all');

	// Available sports
	const availableSports = [
		'ฟุตบอล',
		'บาสเกตบอล',
		'บาสเกตบอล 3x3',
		'วอลเลย์บอล',
		'แชร์บอล',
		'ปิงปอง',
		'เปตอง',
		'อีสปอร์ต',
		'แบดมินตัน',
		'ตะกร้อ',
		'วิ่ง'
	];

	// Sport limits
	const sportLimits: Record<string, Record<string, number>> = {
		ฟุตบอล: { junior: 20, senior: 20 },
		บาสเกตบอล: { junior: 12, senior: 12 },
		'บาสเกตบอล 3x3': { m1_6: 5, female: 5 },
		วอลเลย์บอล: { junior: 14, senior: 14, female: 14 },
		แชร์บอล: { female: 12 },
		ปิงปอง: { junior: 8, senior: 8 },
		เปตอง: { junior: 6, senior: 6 },
		อีสปอร์ต: { junior: 7, mix: 7 },
		แบดมินตัน: { junior: 12, senior: 12 },
		ตะกร้อ: { junior: 6, senior: 6 },
		วิ่ง: { events: 100 }
	};

	const liveSearchUsers = $derived(
		availableUsers.map((person) => {
			const prefs = person.prefs as Record<string, unknown>;
			return {
				id: person.$id,
				fullName: person.name || 'ไม่มีชื่อ',
				studentId: String(prefs.studentId || prefs.id || person.$id),
				class: String(prefs.class || 'N/A'),
				classNumber: String(prefs.number || 'N/A'),
				type: String(prefs.type || 'junior'),
				email: person.email
			};
		})
	);

	// Derived state
	let availableTypesForSport = $derived(getAvailableTypes(selectedSportFilter));
	let currentSportLimit = $derived(getCurrentSportLimit());
	let filteredSportsMembers = $derived(
		sportsMembers.filter((m) => {
			if (m.type === 'head') return false;
			const matchesType = selectedTypeFilter === 'all' || m.type === selectedTypeFilter;
			const matchesSport = selectedSportFilter === 'all' || m.sport === selectedSportFilter;
			return matchesType && matchesSport;
		})
	);
	let isSportLimitReached = $derived(
		selectedSportFilter !== 'all' &&
			selectedTypeFilter !== 'all' &&
			filteredSportsMembers.filter(
				(m) => m.sport === selectedSportFilter && m.type === selectedTypeFilter
			).length >= currentSportLimit
	);

	// Functions
	function goToPage(page: PageType) {
		currentPage = page;
		showAddForm = false;
		searchQuery = '';
		searchResults = [];
		if (page === 'sports') {
			currentSportsPage = 'athletes';
		}
	}

	function getAvailableTypes(sport: string): string[] {
		if (sport === 'all') return ['all', 'junior', 'senior', 'female', 'mix', 'm1_6', 'events'];
		if (sport === 'บาสเกตบอล 3x3') return ['m1_6', 'female'];
		if (sport === 'วอลเลย์บอล') return ['junior', 'senior', 'female'];
		if (sport === 'แชร์บอล') return ['female'];
		if (sport === 'อีสปอร์ต') return ['junior', 'mix'];
		if (sport === 'วิ่ง') return ['events'];
		return ['junior', 'senior'];
	}

	function getCurrentSportLimit(): number {
		if (selectedSportFilter === 'all' || selectedTypeFilter === 'all') return 500;
		return sportLimits[selectedSportFilter]?.[selectedTypeFilter] || 50;
	}

	function toggleAddForm(section?: string) {
		showAddForm = !showAddForm;
		if (section) {
			currentSectionToAdd = section;
		}
		if (!showAddForm) {
			searchQuery = '';
			searchResults = [];
			currentSectionToAdd = '';
			selectedSportHeadToAdd = '';
		}
	}

	function searchMembers() {
		if (!searchQuery.trim()) {
			searchResults = [];
			return;
		}

		isSearching = true;
		setTimeout(() => {
			const query = searchQuery.toLowerCase();
			const currentList =
				currentPage === 'sports'
					? sportsMembers
					: currentPage === 'parades'
						? paradesMembers
						: currentPage === 'standcheers'
							? standcheersMembers
							: hospitalityHelpers;

			const results = liveSearchUsers
				.filter(
					(person) =>
						person.fullName.toLowerCase().includes(query) ||
						person.studentId.toLowerCase().includes(query) ||
						person.class.toLowerCase().includes(query) ||
						person.classNumber.includes(query) ||
						person.email.toLowerCase().includes(query)
				)
				.map((person) => ({
					...person,
					isAlreadyMember: currentList.some((member) => member.id === person.id)
				}));

			searchResults = results;
			isSearching = false;
		}, 500);
	}

	function addMemberFromSearch(result: SearchResult) {
		if (result.isAlreadyMember) return;

		const newMember: Member = {
			id: result.id,
			fullName: result.fullName,
			studentId: result.studentId,
			class: result.class,
			classNumber: result.classNumber,
			type: result.type
		};

		if (currentPage === 'sports' && currentSportsPage === 'sport_heads' && selectedSportHeadToAdd) {
			newMember.sport = selectedSportHeadToAdd;
			newMember.type = 'head';
			sportsMembers = [
				...sportsMembers.filter((m) => m.sport !== selectedSportHeadToAdd || m.type !== 'head'),
				newMember
			];
		} else if (currentPage === 'parades') {
			paradesMembers = [...paradesMembers, newMember];
		} else if (currentPage === 'standcheers') {
			standcheersMembers = [...standcheersMembers, newMember];
		} else if (currentPage === 'hospitality') {
			hospitalityHelpers = [...hospitalityHelpers, newMember];
		}

		searchResults = searchResults.map((r) =>
			r.id === result.id ? { ...r, isAlreadyMember: true } : r
		);
		showAddForm = false;
		searchQuery = '';
		searchResults = [];
		selectedSportHeadToAdd = '';
	}

	function addMemberToSport(result: SearchResult, sport: string) {
		if (isSportLimitReached) return;

		const newMember: Member = {
			id: result.id,
			fullName: result.fullName,
			studentId: result.studentId,
			class: result.class,
			classNumber: result.classNumber,
			type: selectedTypeFilter === 'all' ? result.type : selectedTypeFilter,
			sport: sport
		};

		sportsMembers = [...sportsMembers, newMember];
		searchResults = searchResults.map((r) =>
			r.id === result.id ? { ...r, isAlreadyMember: true } : r
		);
		searchQuery = '';
		searchResults = [];
		showAddForm = false;
	}

	function confirmRemoveMember(member: Member) {
		memberToRemove = member;
		showRemoveConfirm = true;
	}

	function removeMember() {
		if (!memberToRemove) return;

		const memberIdToRemove = memberToRemove.id;

		if (currentPage === 'sports') {
			sportsMembers = sportsMembers.filter((m) => m.id !== memberIdToRemove);
		} else if (currentPage === 'parades') {
			paradesMembers = paradesMembers.filter((m) => m.id !== memberIdToRemove);
		} else if (currentPage === 'standcheers') {
			standcheersMembers = standcheersMembers.filter((m) => m.id !== memberIdToRemove);
		} else if (currentPage === 'hospitality') {
			hospitalityHelpers = hospitalityHelpers.filter((m) => m.id !== memberIdToRemove);
		}

		showRemoveConfirm = false;
		memberToRemove = null;
	}

	// Auto-search
	$effect(() => {
		if (searchQuery) {
			searchMembers();
		} else {
			searchResults = [];
		}
	});

	// Update selectedTypeFilter when sport changes
	$effect(() => {
		if (selectedSportFilter !== 'all' && !availableTypesForSport.includes(selectedTypeFilter)) {
			selectedTypeFilter = availableTypesForSport[0] || 'junior';
		}
	});
</script>

<!-- Main Grid View -->
{#if currentPage === 'main'}
	<div class="bg-base-200 min-h-screen p-2 sm:p-4">
		<div class="mx-auto max-w-7xl">
			<!-- Page Header -->
			<div
				class="{currentColor?.bgClass ||
					'bg-primary'} mb-4 rounded-lg p-4 text-white shadow-lg sm:p-6"
			>
				<div class="mx-auto max-w-6xl">
					<div class="text-center">
						<h1 class="mb-2 text-2xl font-bold sm:text-3xl">
							{currentColor?.name} - การจัดการงานทะเบียน
						</h1>
						<p class="text-sm opacity-90">เลือกส่วนที่ต้องการจัดการ</p>
					</div>
				</div>
			</div>

			<!-- 2x2 Compact Grid -->
			<div class="grid grid-cols-2 gap-2 px-4 sm:gap-3">
				<!-- การจัดการกีฬา -->
				<button
					class="group card from-secondary to-secondary/80 text-secondary-content bg-gradient-to-br shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl"
					onclick={() => goToPage('sports')}
				>
					<div class="card-body items-center p-3 text-center sm:p-4">
						<div
							class="bg-secondary-content/20 mb-2 flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300 group-hover:scale-110 sm:h-12 sm:w-12"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-5 w-5 sm:h-6 sm:w-6"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
								stroke-width="2"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									d="M13 10V3L4 14h7v7l9-11h-7z"
								/>
							</svg>
						</div>
						<h3 class="text-xs font-bold sm:text-sm">การจัดการกีฬา</h3>
					</div>
				</button>

				<!-- การจัดการขบวนพาเหรด -->
				<button
					class="group card from-accent to-accent/80 text-accent-content bg-gradient-to-br shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl"
					onclick={() => goToPage('parades')}
				>
					<div class="card-body items-center p-3 text-center sm:p-4">
						<div
							class="bg-accent-content/20 mb-2 flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300 group-hover:scale-110 sm:h-12 sm:w-12"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-5 w-5 sm:h-6 sm:w-6"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
								stroke-width="2"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"
								/>
							</svg>
						</div>
						<h3 class="text-xs font-bold sm:text-sm">การจัดการขบวนพาเหรด</h3>
					</div>
				</button>

				<!-- การจัดการสแตนด์เชียร์ -->
				<button
					class="group card from-warning to-warning/80 text-warning-content bg-gradient-to-br shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl"
					onclick={() => goToPage('standcheers')}
				>
					<div class="card-body items-center p-3 text-center sm:p-4">
						<div
							class="bg-warning-content/20 mb-2 flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300 group-hover:scale-110 sm:h-12 sm:w-12"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-5 w-5 sm:h-6 sm:w-6"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
								stroke-width="2"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m4 0H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2z"
								/>
							</svg>
						</div>
						<h3 class="text-xs font-bold sm:text-sm">การจัดการสแตนด์เชียร์</h3>
					</div>
				</button>

				<!-- การจัดการเชียร์ลีดเดอร์ -->
				<button
					class="group card from-info to-info/80 text-info-content bg-gradient-to-br shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl"
					onclick={() => goToPage('hospitality')}
				>
					<div class="card-body items-center p-3 text-center sm:p-4">
						<div
							class="bg-info-content/20 mb-2 flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300 group-hover:scale-110 sm:h-12 sm:w-12"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-5 w-5 sm:h-6 sm:w-6"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
								stroke-width="2"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"
								/>
							</svg>
						</div>
						<h3 class="text-xs font-bold sm:text-sm">การจัดการเชียร์ลีดเดอร์</h3>
					</div>
				</button>
			</div>
		</div>
	</div>
{:else}
	<!-- Sub-page Content -->
	<div class="bg-base-200 min-h-screen p-2 sm:p-4">
		<div class="mx-auto max-w-6xl">
			<!-- Page Header -->
			<div
				class="{currentColor?.bgClass ||
					'bg-primary'} mb-4 rounded-lg p-4 text-white shadow-lg sm:p-6"
			>
				<div class="mx-auto max-w-6xl">
					<div class="text-center">
						<h1 class="mb-2 text-2xl font-bold sm:text-3xl">
							{currentColor?.name} - การจัดการงานทะเบียน
						</h1>
						<p class="text-sm opacity-90">
							{#if currentPage === 'sports'}
								การจัดการกีฬา
							{:else if currentPage === 'parades'}
								การจัดการขบวนพาเหรด
							{:else if currentPage === 'standcheers'}
								การจัดการสแตนด์เชียร์
							{:else if currentPage === 'hospitality'}
								การจัดการเชียร์ลีดเดอร์
							{/if}
						</p>
					</div>
				</div>
			</div>

			<!-- Back Button -->
			<div class="mb-4">
				<button class="btn btn-ghost" onclick={() => goToPage('main')}>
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
					กลับไปหน้าหลัก
				</button>
			</div>

			<!-- Content Area -->
			{#if currentPage === 'sports'}
				<!-- Sports Management -->
				<!-- Sub-navigation buttons -->
				<div class="mb-4 flex justify-center gap-2">
					<button
						class="btn btn-sm"
						class:btn-primary={currentSportsPage === 'athletes'}
						class:btn-ghost={currentSportsPage !== 'athletes'}
						onclick={() => {
							currentSportsPage = 'athletes';
							showAddForm = false;
							searchQuery = '';
							searchResults = [];
						}}
					>
						รายชื่อนักกีฬา
					</button>
					<button
						class="btn btn-sm"
						class:btn-primary={currentSportsPage === 'sport_heads'}
						class:btn-ghost={currentSportsPage !== 'sport_heads'}
						onclick={() => {
							currentSportsPage = 'sport_heads';
							showAddForm = false;
							searchQuery = '';
							searchResults = [];
						}}
					>
						หัวหน้ากีฬาต่างๆ
					</button>
				</div>

				{#if currentSportsPage === 'athletes'}
					<!-- Controls Card -->
					<div class="card bg-base-100 mb-4 shadow-lg">
						<div class="card-body p-4 sm:p-6">
							<div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
								<div class="flex flex-col gap-3 sm:flex-row sm:items-center">
									<!-- Sport Filter -->
									<div class="form-control">
										<label class="label" for="sport-select">
											<span class="label-text text-xs font-medium">กีฬา</span>
										</label>
										<select
											id="sport-select"
											class="select select-bordered select-sm sm:select-md w-full sm:w-auto"
											bind:value={selectedSportFilter}
										>
											<option value="all">ทุกกีฬา</option>
											{#each availableSports as sport}
												<option value={sport}>{sport}</option>
											{/each}
										</select>
									</div>

									<!-- Type Filter -->
									<div class="form-control">
										<label class="label" for="type-select">
											<span class="label-text text-xs font-medium">ประเภท</span>
										</label>
										<select
											id="type-select"
											class="select select-bordered select-sm sm:select-md w-full sm:w-auto"
											bind:value={selectedTypeFilter}
										>
											{#each availableTypesForSport as type}
												<option value={type}
													>{type === 'all'
														? 'ทุกประเภท'
														: type === 'junior'
															? 'รุ่นเยาว์'
															: type === 'senior'
																? 'รุ่นอาวุโส'
																: type === 'female'
																	? 'หญิง'
																	: type === 'mix'
																		? 'ผสม'
																		: type === 'm1_6'
																			? 'ม.1-6'
																			: type === 'events'
																				? 'เหตุการณ์'
																				: type}</option
												>
											{/each}
										</select>
									</div>
								</div>
							</div>
						</div>
					</div>
					<!-- Members List -->
					<div class="card bg-base-100 shadow-lg">
						<div class="card-body p-4 sm:p-6">
							<div class="mb-4 flex items-center justify-between">
								<h3 class="text-lg font-semibold">
									{#if selectedSportFilter === 'all'}
										{selectedTypeFilter === 'all'
											? 'สรุปทุกกีฬา'
											: 'ทั้งหมด ' +
												(selectedTypeFilter === 'junior'
													? 'รุ่นเยาว์'
													: selectedTypeFilter === 'senior'
														? 'รุ่นอาวุโส'
														: selectedTypeFilter) +
												' สมาชิก (' +
												filteredSportsMembers.length +
												')'}
									{:else if selectedTypeFilter === 'all'}
										{`ทั้งหมด ${selectedSportFilter} สมาชิก (${filteredSportsMembers.length})`}
									{:else}
										{`${selectedSportFilter} - ${selectedTypeFilter === 'junior' ? 'รุ่นเยาว์' : selectedTypeFilter === 'senior' ? 'รุ่นอาวุโส' : selectedTypeFilter} (${filteredSportsMembers.length}/${currentSportLimit})`}
									{/if}
								</h3>
							</div>

							{#if selectedSportFilter === 'all'}
								<!-- Sports Summary Dashboard -->
								<div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
									{#each availableSports as sport}
										{@const sportMembers = sportsMembers.filter(
											(m) => m.sport === sport && m.type !== 'head'
										)}
										{@const sportLimitTotal = sportLimits[sport]
											? Object.values(sportLimits[sport]).reduce((sum, limit) => sum + limit, 0)
											: 0}
										{@const fillPercentage =
											sportLimitTotal > 0 ? (sportMembers.length / sportLimitTotal) * 100 : 0}

										<div
											class="from-primary/5 to-primary/10 border-primary/20 rounded-lg border bg-gradient-to-r p-4 transition-all duration-300 hover:shadow-lg"
										>
											<div class="mb-3 flex items-center justify-between">
												<h4 class="text-base font-semibold">{sport}</h4>
											</div>
											<div class="text-primary mb-2 text-2xl font-bold">
												{sportMembers.length} / {sportLimitTotal}
											</div>
											<div class="mb-3 text-sm opacity-70">
												{sportLimitTotal - sportMembers.length} ที่ว่างเหลือ
											</div>
											<div class="bg-base-200 mb-3 h-2 overflow-hidden rounded-full">
												<div
													class="bg-primary h-full rounded-full transition-all duration-300"
													style="width: {fillPercentage}%"
												></div>
											</div>

											<!-- Type breakdown for this sport -->
											{#if sportLimits[sport]}
												<div class="space-y-1">
													{#each Object.entries(sportLimits[sport]) as [type, limit]}
														{@const typeCount = sportMembers.filter((m) => m.type === type).length}
														<div class="flex justify-between text-xs">
															<span class="opacity-70"
																>{type === 'junior'
																	? 'รุ่นเยาว์'
																	: type === 'senior'
																		? 'รุ่นอาวุโส'
																		: type === 'female'
																			? 'หญิง'
																			: type === 'mix'
																				? 'ผสม'
																				: type === 'm1_6'
																					? 'ม.1-6'
																					: type === 'events'
																						? 'เหตุการณ์'
																						: type}</span
															>
															<span class="font-medium">{typeCount}/{limit}</span>
														</div>
													{/each}
												</div>
											{/if}
										</div>
									{/each}
								</div>
							{:else if filteredSportsMembers.length === 0}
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
										{#if selectedSportFilter === 'all'}
											{selectedTypeFilter === 'all' ? 'ยังไม่มีสมาชิก' : 'ไม่มีสมาชิกในประเภทนี้'}
										{:else}
											{`ไม่มี${selectedTypeFilter === 'all' ? selectedSportFilter : selectedSportFilter + ' ' + (selectedTypeFilter === 'junior' ? 'รุ่นเยาว์' : selectedTypeFilter === 'senior' ? 'รุ่นอาวุโส' : selectedTypeFilter === 'female' ? 'หญิง' : selectedTypeFilter === 'mix' ? 'ผสม' : selectedTypeFilter === 'm1_6' ? 'ม.1-6' : selectedTypeFilter)}สมาชิกยัง`}
										{/if}
									</p>
								</div>
							{:else}
								<div class="overflow-x-auto">
									<table class="table-sm table w-full">
										<thead>
											<tr class="border-base-300">
												<th class="text-xs font-semibold">ชื่อ-นามสกุล</th>
												<th class="text-xs font-semibold">รหัสนักเรียน</th>
												<th class="text-xs font-semibold">ห้องเรียน</th>
												<th class="text-xs font-semibold">เลขที่</th>
												<th class="text-xs font-semibold">กีฬา</th>
												<th class="text-xs font-semibold">ประเภท</th>
											</tr>
										</thead>
										<tbody>
											{#each filteredSportsMembers as member (member.id)}
												<tr
													class="hover:bg-base-200/50 border-base-300"
													transition:slide={{ duration: 300 }}
												>
													<td class="py-3 text-sm font-medium">{member.fullName}</td>
													<td class="py-3 text-sm">{member.studentId}</td>
													<td class="py-3 text-sm">{member.class}</td>
													<td class="py-3 text-sm">#{member.classNumber}</td>
													<td class="py-3">
														<div class="badge badge-primary badge-xs">{member.sport}</div>
													</td>
													<td class="py-3">
														<div class="badge badge-outline badge-xs">
															{member.type === 'junior'
																? 'รุ่นเยาว์'
																: member.type === 'senior'
																	? 'รุ่นอาวุโส'
																	: member.type}
														</div>
													</td>
												</tr>
											{/each}
										</tbody>
									</table>
								</div>
							{/if}
						</div>
					</div>
				{:else if currentSportsPage === 'sport_heads'}
					<!-- Sport Heads Section -->
					<div class="card bg-base-100 shadow-lg">
						<div class="card-body p-4 sm:p-6">
							<h3 class="mb-4 text-lg font-semibold">หัวหน้ากีฬาต่างๆ</h3>
							<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
								{#each availableSports as sport}
									{@const member = sportsMembers.find(
										(m) => m.sport === sport && m.type === 'head'
									)}
									<div class="card bg-base-100 border shadow-sm">
										<div class="card-body p-4">
											<div class="mb-3">
												<h4 class="text-base font-semibold">หัวหน้า{sport}</h4>
											</div>

											{#if !member}
												<div class="py-6 text-center">
													<p class="text-base-content/60 text-xs">ยังไม่มีหัวหน้า</p>
												</div>
											{:else}
												<!-- Member Card -->
												<div
													class="from-info/10 to-info/5 border-info/20 rounded-xl border bg-gradient-to-br p-4"
												>
													<div class="mb-3">
														<h5 class="text-info text-base font-bold">{member.fullName}</h5>
														<p class="text-xs opacity-70">รหัส: {member.studentId}</p>
													</div>
													<div class="grid grid-cols-2 gap-2">
														<div class="bg-base-100 rounded-lg p-2">
															<p class="text-xs opacity-60">ชั้น</p>
															<p class="text-sm font-semibold">{member.class}</p>
														</div>
														<div class="bg-base-100 rounded-lg p-2">
															<p class="text-xs opacity-60">เลขที่</p>
															<p class="text-sm font-semibold">#{member.classNumber}</p>
														</div>
													</div>
												</div>
											{/if}
										</div>
									</div>
								{/each}
							</div>
						</div>
					</div>
				{/if}
			{:else if currentPage === 'parades'}
				<!-- Parades Members List -->
				<div class="card bg-base-100 shadow-lg">
					<div class="card-body p-4 sm:p-6">
						<div class="mb-4 flex items-center justify-between">
							<h3 class="text-lg font-semibold">สมาชิกขบวนพาเหรด ({paradesMembers.length})</h3>
						</div>

						{#if paradesMembers.length === 0}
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
								<p class="text-base-content/60 text-sm sm:text-base">ยังไม่มีสมาชิกขบวนพาเหรด</p>
							</div>
						{:else}
							<div class="overflow-x-auto">
								<table class="table-sm table w-full">
									<thead>
										<tr class="border-base-300">
											<th class="text-xs font-semibold">ชื่อ-นามสกุล</th>
											<th class="text-xs font-semibold">รหัสนักเรียน</th>
											<th class="text-xs font-semibold">ห้องเรียน</th>
											<th class="text-xs font-semibold">เลขที่</th>
											<th class="text-xs font-semibold">ตำแหน่ง</th>
										</tr>
									</thead>
									<tbody>
										{#each paradesMembers as member (member.id)}
											<tr class="hover:bg-base-200/50 border-base-300">
												<td class="py-3 text-sm font-medium">{member.fullName}</td>
												<td class="py-3 text-sm">{member.studentId}</td>
												<td class="py-3 text-sm">{member.class}</td>
												<td class="py-3 text-sm">#{member.classNumber}</td>
												<td class="py-3">
													<div class="badge badge-primary badge-xs">
														{member.type === 'head' ? 'หัวหน้า' : 'สมาชิก'}
													</div>
												</td>
											</tr>
										{/each}
									</tbody>
								</table>
							</div>
						{/if}
					</div>
				</div>
			{:else if currentPage === 'standcheers'}
				<!-- Standcheers Members List -->
				<div class="card bg-base-100 shadow-lg">
					<div class="card-body p-4 sm:p-6">
						<div class="mb-4 flex items-center justify-between">
							<h3 class="text-lg font-semibold">
								สมาชิกสแตนด์เชียร์ ({standcheersMembers.length})
							</h3>
						</div>

						{#if standcheersMembers.length === 0}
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
								<p class="text-base-content/60 text-sm sm:text-base">ยังไม่มีสมาชิกสแตนด์เชียร์</p>
							</div>
						{:else}
							<div class="overflow-x-auto">
								<table class="table-sm table w-full">
									<thead>
										<tr class="border-base-300">
											<th class="text-xs font-semibold">ชื่อ-นามสกุล</th>
											<th class="text-xs font-semibold">รหัสนักเรียน</th>
											<th class="text-xs font-semibold">ห้องเรียน</th>
											<th class="text-xs font-semibold">เลขที่</th>
											<th class="text-xs font-semibold">ตำแหน่ง</th>
										</tr>
									</thead>
									<tbody>
										{#each standcheersMembers as member (member.id)}
											<tr class="hover:bg-base-200/50 border-base-300">
												<td class="py-3 text-sm font-medium">{member.fullName}</td>
												<td class="py-3 text-sm">{member.studentId}</td>
												<td class="py-3 text-sm">{member.class}</td>
												<td class="py-3 text-sm">#{member.classNumber}</td>
												<td class="py-3">
													<div class="badge badge-primary badge-xs">
														{member.type === 'head' ? 'หัวหน้า' : 'สมาชิก'}
													</div>
												</td>
											</tr>
										{/each}
									</tbody>
								</table>
							</div>
						{/if}
					</div>
				</div>
			{:else if currentPage === 'hospitality'}
				<!-- Cheerleaders Members List -->
				<div class="card bg-base-100 shadow-lg">
					<div class="card-body p-4 sm:p-6">
						<div class="mb-4 flex items-center justify-between">
							<h3 class="text-lg font-semibold">
								สมาชิกเชียร์ลีดเดอร์ ({hospitalityHelpers.length})
							</h3>
						</div>

						{#if hospitalityHelpers.length === 0}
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
								<p class="text-base-content/60 text-sm sm:text-base">ยังไม่มีสมาชิกเชียร์ลีดเดอร์</p>
							</div>
						{:else}
							<div class="overflow-x-auto">
								<table class="table-sm table w-full">
									<thead>
										<tr class="border-base-300">
											<th class="text-xs font-semibold">ชื่อ-นามสกุล</th>
											<th class="text-xs font-semibold">รหัสนักเรียน</th>
											<th class="text-xs font-semibold">ห้องเรียน</th>
											<th class="text-xs font-semibold">เลขที่</th>
											<th class="text-xs font-semibold">ตำแหน่ง</th>
										</tr>
									</thead>
									<tbody>
										{#each hospitalityHelpers as member (member.id)}
											<tr class="hover:bg-base-200/50 border-base-300">
												<td class="py-3 text-sm font-medium">{member.fullName}</td>
												<td class="py-3 text-sm">{member.studentId}</td>
												<td class="py-3 text-sm">{member.class}</td>
												<td class="py-3 text-sm">#{member.classNumber}</td>
												<td class="py-3">
													<div class="badge badge-primary badge-xs">
														{member.type === 'head' ? 'หัวหน้า' : 'สมาชิก'}
													</div>
												</td>
											</tr>
										{/each}
									</tbody>
								</table>
							</div>
						{/if}
					</div>
				</div>
			{/if}
		</div>
	</div>
{/if}

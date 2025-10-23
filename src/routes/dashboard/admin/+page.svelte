<script lang="ts">
	import { t } from '$lib/i18n';
	import { slide } from 'svelte/transition';
	import SportSchedule from './sport_schedule.svelte';
	import MemberManagement from './member_management.svelte';
	import ScoreManagement from './score_management.svelte';
	import EventSchedule from './event_schedule.svelte';
	import SportOverview from './sport_overview.svelte';
	import ColorOverview from './color_overview.svelte';
	import NavigateButton from './navigate_button.svelte';
	import type { PageProps } from './$types';

	const { data }: PageProps = $props();

	const sportManagementIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
  <path stroke-linecap="round" stroke-linejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418" />
</svg>
`
	const scoreManagementIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
  <path stroke-linecap="round" stroke-linejoin="round" d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" />
</svg>
`
	const permissionIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
</svg>
`

	console.log(data)

	// ===== COLOR MANAGEMENT SYSTEM =====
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

	// Color system - main navigation
	type ColorType = 'red' | 'green' | 'blue' | 'pink' | 'purple' | 'yellow';
	let selectedColor = $state<ColorType | null>(null);

	// Page state within each color management
	let currentPage = $state<'main' | 'head_circle' | 'sports' | 'parades' | 'standcheers' | 'hospitality' | 'finance'>(
		'main'
	);

	// Color definitions with their styling
	const colors = [
		{ id: 'red', name: 'สีแดง', bgClass: 'bg-red-500', hoverClass: 'hover:bg-red-600' },
		{ id: 'green', name: 'สีเขียว', bgClass: 'bg-green-500', hoverClass: 'hover:bg-green-600' },
		{ id: 'blue', name: 'สีน้ำเงิน', bgClass: 'bg-blue-500', hoverClass: 'hover:bg-blue-600' },
		{ id: 'pink', name: 'สีชมพู', bgClass: 'bg-pink-500', hoverClass: 'hover:bg-pink-600' },
		{ id: 'purple', name: 'สีม่วง', bgClass: 'bg-purple-500',hoverClass: 'hover:bg-purple-600'},
		{id: 'yellow', name: 'สีเหลือง', bgClass: 'bg-yellow-500', hoverClass: 'hover:bg-yellow-600'}
	] as const;

	// State for each color's management system
	// Each color has its own separate state management
	const colorStates: Record<
		ColorType,
		{
			headCircleMembers: Member[];
			sportsMembers: Member[];
			paradesHelpers: Member[];
			paradesStaff: Member[];
			paradesMembers: Member[];
			standcheersHelpers: Member[];
			standcheersStaff: Member[];
			standcheersMembers: Member[];
			memberCheerleaders: Member[];
			hospitalityHelpers: Member[];
			hospitalityStaff: Member[];
			selectedParadesType: 'helpers' | 'parades_staff' | 'parades_members';
			selectedStandcheersType:
				| 'helpers'
				| 'standcheers_staff'
				| 'standcheers_members'
				| 'member_cheerleaders';
			selectedHospitalityType: 'helpers' | 'hospitality_staff';
		}
	> = {
		red: {
			headCircleMembers: [],
			sportsMembers: [],
			paradesHelpers: [],
			paradesStaff: [],
			paradesMembers: [],
			standcheersHelpers: [],
			standcheersStaff: [],
			standcheersMembers: [],
			memberCheerleaders: [],
			hospitalityHelpers: [],
			hospitalityStaff: [],
			selectedParadesType: 'helpers',
			selectedStandcheersType: 'helpers',
			selectedHospitalityType: 'helpers'
		},
		green: {
			headCircleMembers: [],
			sportsMembers: [],
			paradesHelpers: [],
			paradesStaff: [],
			paradesMembers: [],
			standcheersHelpers: [],
			standcheersStaff: [],
			standcheersMembers: [],
			memberCheerleaders: [],
			hospitalityHelpers: [],
			hospitalityStaff: [],
			selectedParadesType: 'helpers',
			selectedStandcheersType: 'helpers',
			selectedHospitalityType: 'helpers'
		},
		blue: {
			headCircleMembers: [],
			sportsMembers: [],
			paradesHelpers: [],
			paradesStaff: [],
			paradesMembers: [],
			standcheersHelpers: [],
			standcheersStaff: [],
			standcheersMembers: [],
			memberCheerleaders: [],
			hospitalityHelpers: [],
			hospitalityStaff: [],
			selectedParadesType: 'helpers',
			selectedStandcheersType: 'helpers',
			selectedHospitalityType: 'helpers'
		},
		pink: {
			headCircleMembers: [],
			sportsMembers: [],
			paradesHelpers: [],
			paradesStaff: [],
			paradesMembers: [],
			standcheersHelpers: [],
			standcheersStaff: [],
			standcheersMembers: [],
			memberCheerleaders: [],
			hospitalityHelpers: [],
			hospitalityStaff: [],
			selectedParadesType: 'helpers',
			selectedStandcheersType: 'helpers',
			selectedHospitalityType: 'helpers'
		},
		purple: {
			headCircleMembers: [],
			sportsMembers: [],
			paradesHelpers: [],
			paradesStaff: [],
			paradesMembers: [],
			standcheersHelpers: [],
			standcheersStaff: [],
			standcheersMembers: [],
			memberCheerleaders: [],
			hospitalityHelpers: [],
			hospitalityStaff: [],
			selectedParadesType: 'helpers',
			selectedStandcheersType: 'helpers',
			selectedHospitalityType: 'helpers'
		},
		yellow: {
			headCircleMembers: [],
			sportsMembers: [],
			paradesHelpers: [],
			paradesStaff: [],
			paradesMembers: [],
			standcheersHelpers: [],
			standcheersStaff: [],
			standcheersMembers: [],
			memberCheerleaders: [],
			hospitalityHelpers: [],
			hospitalityStaff: [],
			selectedParadesType: 'helpers',
			selectedStandcheersType: 'helpers',
			selectedHospitalityType: 'helpers'
		}
	};

	// Head circle positions - same for all colors
	const headCirclePositions = [
		'หัวหน้ากีฬา',
		'หัวหน้าพาเหรด',
		'หัวหน้าสแตนเชียร์',
		'หัวหน้าปฏิคม'
	];

	// Available sports - same for all colors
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

	// Mock database for search
	const mockDatabase = [
		{
			id: '6',
			fullName: 'อลิส คูเปอร์',
			studentId: 'STD006',
			class: '9A',
			classNumber: '05',
			type: 'senior'
		},
		{
			id: '7',
			fullName: 'บ็อบ วิลสัน',
			studentId: 'STD007',
			class: '12B',
			classNumber: '18',
			type: 'senior'
		},
		{
			id: '8',
			fullName: 'ชาร์ลี บราวน์',
			studentId: 'STD008',
			class: '11C',
			classNumber: '27',
			type: 'senior'
		},
		{
			id: '9',
			fullName: 'ไดอาน่า พรินซ์',
			studentId: 'STD009',
			class: '10D',
			classNumber: '14',
			type: 'senior'
		},
		{
			id: '10',
			fullName: 'เอ็ดเวิร์ด นอร์ตัน',
			studentId: 'STD010',
			class: '9B',
			classNumber: '33',
			type: 'senior'
		}
	];

	// ===== SHARED FORM STATE =====
	let showAddForm = $state(false);
	let searchQuery = $state('');
	let searchResults = $state<SearchResult[]>([]);
	let currentSectionToAdd = $state('');
	let isSearching = $state(false);
	let showRemoveConfirm = $state(false);
	let memberToRemove = $state<Member | null>(null);

	// ===== REACTIVE COMPUTATIONS =====
	let currentColorState = $derived.by(() => {
		if (!selectedColor) return null;
		return colorStates[selectedColor];
	});
	let currentList = $derived(getCurrentList());
	let sections = $derived(getCurrentSections());

	function getCurrentList(): Member[] {
		if (!currentColorState) return [];

		switch (currentPage) {
			case 'head_circle':
				return currentColorState.headCircleMembers;
			case 'sports':
				return currentColorState.sportsMembers;
			case 'parades':
				return currentColorState.selectedParadesType === 'helpers'
					? currentColorState.paradesHelpers
					: currentColorState.selectedParadesType === 'parades_staff'
						? currentColorState.paradesStaff
						: currentColorState.paradesMembers;
			case 'standcheers':
				return currentColorState.selectedStandcheersType === 'helpers'
					? currentColorState.standcheersHelpers
					: currentColorState.selectedStandcheersType === 'standcheers_staff'
						? currentColorState.standcheersStaff
						: currentColorState.selectedStandcheersType === 'standcheers_members'
							? currentColorState.standcheersMembers
							: currentColorState.memberCheerleaders;
			case 'hospitality':
				return currentColorState.selectedHospitalityType === 'helpers'
					? currentColorState.hospitalityHelpers
					: currentColorState.hospitalityStaff;
			default:
				return [];
		}
	}

	function getCurrentSections() {
		switch (currentPage) {
			case 'parades':
				return [
					{ name: $t('member.head_sections.parades_helper'), limit: 2, key: 'ผู้ช่วยพาเหรด' }
				];
			case 'standcheers':
				return [
					{ name: $t('member.head_sections.head_cheerleader'), limit: 1, key: 'หัวหน้าสแตนเชียร์ลีดเดอร์' },
					{
						name: $t('member.head_sections.standcheers_helpers'),
						limit: 1,
						key: 'ผู้ช่วยสแตนเชียร์'
					}
				];
			case 'hospitality':
				return [
					{
						name: $t('member.head_sections.hospitality_helper'),
						limit: 2,
						key: 'ผู้ช่วยปฏิคม'
					}
				];
			default:
				return [];
		}
	}

	// ===== UTILITY FUNCTIONS =====
	function getMemberBySport(sport: string): Member | null {
		return currentList.find((m) => m.sport === sport) || null;
	}

	// ===== NAVIGATION FUNCTIONS =====
	function selectColor(color: ColorType) {
		selectedColor = color;
		currentPage = 'main';
		showAddForm = false;
		searchQuery = '';
		searchResults = [];
		currentSectionToAdd = '';
	}

	function goToPage(page: typeof currentPage) {
		currentPage = page;
		showAddForm = false;
		searchQuery = '';
		searchResults = [];
		currentSectionToAdd = '';
	}

	function goBackToColors() {
		selectedColor = null;
		currentPage = 'main';
		showAddForm = false;
		searchQuery = '';
		searchResults = [];
		currentSectionToAdd = '';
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
	$effect(() => {
		if (searchQuery) {
			searchMembers();
		} else {
			searchResults = [];
		}
	});

	// ===== ADD MEMBER FUNCTIONS =====
	function addMemberFromSearch(searchResult: SearchResult) {
		if (!currentColorState || searchResult.isAlreadyMember) return;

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
			newMember.sport = currentSectionToAdd;
			currentColorState.headCircleMembers = [
				...currentColorState.headCircleMembers.filter((m) => m.sport !== currentSectionToAdd),
				newMember
			];
		} else if (currentPage === 'finance') {
			newMember.sport = currentSectionToAdd;
			currentColorState.headCircleMembers = [
				...currentColorState.headCircleMembers.filter((m) => m.sport !== currentSectionToAdd),
				newMember
			];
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
		if (!memberToRemove || !currentColorState) return;

		const memberIdToRemove = memberToRemove.id;

		if (currentPage === 'head_circle' || currentPage === 'finance') {
			currentColorState.headCircleMembers = currentColorState.headCircleMembers.filter(
				(m) => m.id !== memberIdToRemove
			);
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
		if (currentPage === 'head_circle' || currentPage === 'sports' || currentPage === 'finance') {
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
		}
	}
	
</script>

{#if selectedColor}
	<!-- Color Management View -->
	<div class="bg-base-200 min-h-screen p-2 sm:p-4">
		<div class="mx-auto max-w-full">
			<!-- Page Header -->
			<div class="bg-primary text-primary-content mb-4 rounded-lg p-4 shadow-lg sm:p-6">
				<div class="mx-auto max-w-6xl">
					<div class="text-center">
						<h1 class="mb-2 text-2xl font-bold sm:text-3xl">
							{#if currentPage === 'main'}
								{colors.find((c) => c.id === selectedColor)?.name} - {$t('headmaster.title')}
							{:else if currentPage === 'head_circle'}
								{colors.find((c) => c.id === selectedColor)?.name} - {$t(
									'headmaster.head_circle_selection'
								)}
							{:else if currentPage === 'sports'}
								{colors.find((c) => c.id === selectedColor)?.name} - {$t(
									'headmaster.sports_management'
								)}
							{:else if currentPage === 'parades'}
								{colors.find((c) => c.id === selectedColor)?.name} - {$t(
									'headmaster.parades_management'
								)}
							{:else if currentPage === 'standcheers'}
								{colors.find((c) => c.id === selectedColor)?.name} - {$t(
									'headmaster.standcheers_management'
								)}
							{:else if currentPage === 'hospitality'}
								{colors.find((c) => c.id === selectedColor)?.name} - {$t(
									'headmaster.hospitality_management'
								)}
							{:else if currentPage === 'finance'}
								{colors.find((c) => c.id === selectedColor)?.name} - การเงิน
							{/if}
						</h1>
					</div>
				</div>
			</div>

			<div class="mx-auto max-w-6xl">
				{#if currentPage === 'main'}
					<!-- หน้าหลักการจัดการหัวหน้าทีมสี -->
					<div class="space-y-4">
						<!-- ปุ่มกลับ -->
						<div class="mb-4">
							<button class="btn btn-ghost" on:click={goBackToColors}>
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
								กลับไปเลือกสี
							</button>
						</div>

						<!-- กริดปุ่มนำทาง -->
						<div class="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
							<!-- การเลือกหัวหน้าสี -->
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

							<!-- การจัดการกีฬา -->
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

							<!-- การจัดการพาเหรด -->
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

							<!-- การจัดการสแตนเชียร์ -->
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

							<!-- การจัดการปฏิคม -->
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

							<!-- การเงิน -->
							<button
								class="btn btn-success btn-lg h-auto flex-col space-y-2 p-6"
								on:click={() => goToPage('finance')}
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
										d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
									/>
								</svg>
								<span class="text-center text-sm font-medium">การเงิน</span>
							</button>
						</div>
					</div>
				{:else}
					<!-- เนื้อหาหน้าย่อย (เหมือนกับ member-color-headmaster แต่มีบริบทสี) -->
					<!-- ปุ่มกลับ -->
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

					<!-- รวมส่วนการจัดการที่เหมาะสมตาม currentPage -->
					{#if currentPage === 'head_circle'}
						<!-- การจัดการหัวหน้าสี (ตำแหน่งหัวหน้า, 1 ตำแหน่งแต่ละอัน) -->
						<!-- ฟอร์มค้นหาและเพิ่ม -->
						{#if showAddForm}
							<div class="card bg-base-100 mb-4 shadow-lg" transition:slide={{ duration: 300 }}>
								<div class="card-body p-4 sm:p-6">
									<h3 class="mb-4 text-lg font-semibold">
										{$t('member.add_new_member')} - {currentSectionToAdd}
									</h3>

									<!-- ช่องค้นหา -->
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

									<!-- ผลการค้นหา -->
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
															{result.isAlreadyMember ? 'เพิ่มแล้ว' : $t('member.add_member')}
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

						<!-- กริดตำแหน่งหัวหน้าสี -->
						<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
							{#each headCirclePositions as position}
								{@const member = getMemberBySport(position)}
								<div class="card bg-base-100 shadow-lg">
									<div class="card-body p-4 sm:p-6">
										<div class="mb-4 flex items-center justify-between">
											<h3 class="text-lg font-semibold">{position} (1 ตำแหน่ง)</h3>
											<button
												class="btn btn-primary btn-sm"
												class:btn-disabled={!!member}
												on:click={() => toggleAddForm(position)}
											>
												{showAddForm && currentSectionToAdd === position
													? $t('member.cancel')
													: member
														? 'แทนที่'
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
												<p class="text-base-content/60 text-sm">ไม่มี{position}ที่ได้รับมอบหมาย</p>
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
					{:else if currentPage === 'finance'}
						<!-- การเงิน (เหรัญญิก, 1 ตำแหน่ง) -->
						<!-- ฟอร์มค้นหาและเพิ่ม -->
						{#if showAddForm}
							<div class="card bg-base-100 mb-4 shadow-lg" transition:slide={{ duration: 300 }}>
								<div class="card-body p-4 sm:p-6">
									<h3 class="mb-4 text-lg font-semibold">
										{$t('member.add_new_member')} - {currentSectionToAdd}
									</h3>

									<!-- ช่องค้นหา -->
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

									<!-- ผลการค้นหา -->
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
															{result.isAlreadyMember ? 'เพิ่มแล้ว' : $t('member.add_member')}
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

						<!-- เหรัญญิก Selection -->
						<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
							{#if true}
								{@const treasurerPosition = 'เหรัญญิก'}
								{@const member = getMemberBySport(treasurerPosition)}
								<div class="card bg-base-100 shadow-lg">
									<div class="card-body p-4 sm:p-6">
										<div class="mb-4 flex items-center justify-between">
											<h3 class="text-lg font-semibold">{treasurerPosition} (1 ตำแหน่ง)</h3>
											<button
												class="btn btn-primary btn-sm"
												class:btn-disabled={!!member}
												on:click={() => toggleAddForm(treasurerPosition)}
											>
												{showAddForm && currentSectionToAdd === treasurerPosition
													? $t('member.cancel')
													: member
														? 'แทนที่'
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
															d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
														/>
													</svg>
												</div>
												<p class="text-base-content/60 text-sm">ไม่มี{treasurerPosition}ที่ได้รับมอบหมาย</p>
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
							{/if}
						</div>
					{:else}
						<!-- หน้าการจัดการอื่นๆ (กีฬา, พาเหรด, สแตนเชียร์, ปฏิคม) -->
						<div class="py-12 text-center">
							<p class="text-lg">
								{#if currentPage === 'sports'}
									{$t('headmaster.sports_component')}
								{:else if currentPage === 'parades'}
									{$t('headmaster.parades_component')}
								{:else if currentPage === 'standcheers'}
									{$t('headmaster.standcheers_component')}
								{:else if currentPage === 'hospitality'}
									{$t('headmaster.hospitality_component')}
								{/if}
							</p>
							<p class="text-sm opacity-60">ระบบนี้จะพัฒนาในอนาคต</p>
							<p class="mt-2 text-xs opacity-40">
								สี: {colors.find((c) => c.id === selectedColor)?.name}
							</p>
						</div>
					{/if}
				{/if}
			</div>
		</div>
	</div>

	<!-- โมดัลยืนยันการลบ -->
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
{:else}
	<!-- Original Dashboard View -->
	<div class="bg-base-100 min-h-screen py-8">
		<div class="mx-auto max-w-7xl px-4">
			<!-- Header -->
			<div class="mb-8 text-center">
				<h1 class="text-base-content mb-2 text-4xl font-bold">{$t('dashboard.title')}</h1>
			</div>

			<!-- Color Team Buttons Grid -->
			<div class="mb-8">
				<h2 class="text-2xl font-bold mb-4 text-center">จัดการทีมสี 6 สี</h2>
				<div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
					{#each colors as color}
						<button
							class="btn btn-lg h-auto flex-col space-y-2 border-none p-6 text-white {color.bgClass} {color.hoverClass}"
							on:click={() => selectColor(color.id)}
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
									d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
								/>
							</svg>
							<span class="text-center text-sm font-medium">{color.name}</span>
						</button>
					{/each}
				</div>
			</div>

			
			<div class="grid grid-cols-1 gap-8 lg:grid-cols-2 mb-4">
				<ScoreManagement />
				<MemberManagement />
			</div>
			<div class="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-6 p-4">
				<!-- <NavigateButton icon={calendarIcon} name="จัดการตารางเวลา" href="admin/schedule"></NavigateButton> -->
				<NavigateButton icon={scoreManagementIcon} name="จัดการการแข่งขัน" href="admin/competition"></NavigateButton>
				<NavigateButton icon={permissionIcon} name="จัดการการอนุญาติ" href="admin/permission"></NavigateButton>
				<NavigateButton icon={sportManagementIcon} name="ตั้งค่ากิฬา" href="admin/sport"></NavigateButton>
			</div>
		</div>
	</div>


	<!-- <SportOverview matches={data.matches} /> -->
	<!-- <SportSchedule />
	<EventSchedule /> -->
{/if}
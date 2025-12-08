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
`;
	const scoreManagementIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
  <path stroke-linecap="round" stroke-linejoin="round" d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" />
</svg>
`;
	const permissionIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
</svg>
`;
	const downloadIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
  <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
</svg>
`;

	console.log(data);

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
		email: string;
		isAlreadyMember: boolean;
		sport?: string; // For sports assignment
	}

	// Color system - main navigation
	type ColorType = 'red' | 'green' | 'blue' | 'pink' | 'purple' | 'yellow';
	let selectedColor = $state<ColorType | null>(null);

	// Page state within each color management
	let currentPage = $state<
		'main' | 'head_circle' | 'sports' | 'parades' | 'standcheers' | 'hospitality' | 'finance'
	>('main');

	// Sports sub-page state
	let currentSportsPage = $state<'athletes' | 'sport_heads'>('athletes');

	// Color definitions with their styling
	const colors = [
		{ id: 'red', name: 'สีแดง', bgClass: 'bg-red-500', hoverClass: 'hover:bg-red-600' },
		{ id: 'green', name: 'สีเขียว', bgClass: 'bg-green-500', hoverClass: 'hover:bg-green-600' },
		{ id: 'blue', name: 'สีน้ำเงิน', bgClass: 'bg-blue-500', hoverClass: 'hover:bg-blue-600' },
		{ id: 'pink', name: 'สีชมพู', bgClass: 'bg-pink-500', hoverClass: 'hover:bg-pink-600' },
		{ id: 'purple', name: 'สีม่วง', bgClass: 'bg-purple-500', hoverClass: 'hover:bg-purple-600' },
		{ id: 'yellow', name: 'สีเหลือง', bgClass: 'bg-yellow-500', hoverClass: 'hover:bg-yellow-600' }
	] as const;

	// State for each color's management system
	// Each color has its own separate state management
	let colorStates: Record<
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
	> = $state({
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
	});

	// Head circle positions - same for all colors
	const headCirclePositions = [
		'หัวหน้ากีฬา',
		'หัวหน้าพาเหรด',
		'หัวหน้าสแตนเชียร์',
		'หัวหน้าปฏิคม',
		'หัวหน้าเชียร์ลีดเดอร์',
		'หัวหน้างานทะเบียน'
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

	// Sport limits configuration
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

	// Mock database for search
	const mockDatabase = [
		{
			id: '6',
			fullName: 'อลิส คูเปอร์',
			studentId: 'STD006',
			class: '9A',
			classNumber: '05',
			type: 'senior',
			email: 'alice.cooper@school.ac.th'
		},
		{
			id: '7',
			fullName: 'บ็อบ วิลสัน',
			studentId: 'STD007',
			class: '12B',
			classNumber: '18',
			type: 'senior',
			email: 'bob.wilson@school.ac.th'
		},
		{
			id: '8',
			fullName: 'ชาร์ลี บราวน์',
			studentId: 'STD008',
			class: '11C',
			classNumber: '27',
			type: 'senior',
			email: 'charlie.brown@school.ac.th'
		},
		{
			id: '9',
			fullName: 'ไดอาน่า พรินซ์',
			studentId: 'STD009',
			class: '10D',
			classNumber: '14',
			type: 'senior',
			email: 'diana.prince@school.ac.th'
		},
		{
			id: '10',
			fullName: 'เอ็ดเวิร์ด นอร์ตัน',
			studentId: 'STD010',
			class: '9B',
			classNumber: '33',
			type: 'senior',
			email: 'edward.norton@school.ac.th'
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

	// ===== SPORTS MANAGEMENT STATE =====
	let selectedSportFilter = $state('all');
	let selectedTypeFilter = $state('all');
	let selectedSportHeadToAdd = $state<string>(''); // For sport head selection

	// ===== REACTIVE COMPUTATIONS =====
	let currentColorState = $derived.by(() => {
		if (!selectedColor) return null;
		return colorStates[selectedColor];
	});
	let currentList = $derived(getCurrentList());
	let sections = $derived(getCurrentSections());

	// Sports management derived state
	let availableTypesForSport = $derived(getAvailableTypes(selectedSportFilter));
	let currentSportLimit = $derived(getCurrentSportLimit());
	let isSportLimitReached = $derived(
		selectedSportFilter === 'all'
			? currentColorState &&
					currentColorState.sportsMembers.filter((m) => m.type !== 'head').length >=
						currentSportLimit
			: currentColorState &&
					currentColorState.sportsMembers.filter(
						(m) =>
							m.type !== 'head' &&
							m.sport === selectedSportFilter &&
							(selectedTypeFilter === 'all' || m.type === selectedTypeFilter)
					).length >= currentSportLimit
	);
	let filteredSportsMembers = $derived(
		currentColorState
			? currentColorState.sportsMembers.filter((m) => {
					// Exclude sport heads (type: 'head') from athlete list
					if (m.type === 'head') return false;
					const matchesType = selectedTypeFilter === 'all' || m.type === selectedTypeFilter;
					const matchesSport = selectedSportFilter === 'all' || m.sport === selectedSportFilter;
					return matchesType && matchesSport;
				})
			: []
	);

	function getCurrentList(): Member[] {
		if (!currentColorState) return [];

		switch (currentPage) {
			case 'main':
				// For president and vice president on main page
				return currentColorState.headCircleMembers;
			case 'head_circle':
				return currentColorState.headCircleMembers;
			case 'finance':
				return currentColorState.headCircleMembers;
			case 'sports':
				return currentColorState.sportsMembers;
			case 'parades':
				return currentColorState.paradesMembers;
			case 'standcheers':
				return currentColorState.standcheersMembers;
			case 'hospitality':
				return currentColorState.hospitalityHelpers;
			default:
				return [];
		}
	}

	function getCurrentSections() {
		switch (currentPage) {
			case 'parades':
				return [];
			case 'standcheers':
				return [
					{
						name: $t('member.head_sections.head_cheerleader'),
						limit: 1,
						key: 'หัวหน้าสแตนเชียร์ลีดเดอร์'
					},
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

	// Get available types for current sport
	function getAvailableTypes(sport: string): string[] {
		if (sport === 'all') {
			return ['all', 'junior', 'senior', 'female', 'mix', 'm1_6'];
		}
		if (sport === 'บาสเกตบอล 3x3') {
			return ['m1_6', 'female'];
		}
		if (sport === 'วอลเลย์บอล') {
			return ['junior', 'senior', 'female'];
		}
		if (sport === 'แชร์บอล') {
			return ['female'];
		}
		if (sport === 'อีสปอร์ต') {
			return ['junior', 'mix'];
		}
		if (sport === 'วิ่ง') {
			return ['events'];
		}
		// Default for most sports
		return ['junior', 'senior'];
	}

	// Get current member limit based on selected sport and type
	function getCurrentSportLimit(): number {
		if (selectedSportFilter === 'all') {
			return 500; // High limit for all sports view
		}

		const limits = sportLimits[selectedSportFilter];
		if (!limits) return 50;

		if (selectedTypeFilter === 'all') {
			return Object.values(limits).reduce((sum, limit) => sum + limit, 0);
		}

		return limits[selectedTypeFilter] || 50;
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
		// Reset sports sub-page when entering sports
		if (page === 'sports') {
			currentSportsPage = 'athletes';
		}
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

	// Auto-search when typing
	$effect(() => {
		if (searchQuery) {
			searchMembers();
		} else {
			searchResults = [];
		}
	});

	// Update selectedTypeFilter when sport changes to ensure valid combination
	$effect(() => {
		if (selectedSportFilter !== 'all' && !availableTypesForSport.includes(selectedTypeFilter)) {
			selectedTypeFilter = availableTypesForSport[0] || 'junior';
		}
	});

	// ===== ADD MEMBER FUNCTIONS =====
	function addMemberFromSearch(searchResult: SearchResult) {
		if (!currentColorState || !selectedColor || searchResult.isAlreadyMember) return;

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
			colorStates[selectedColor].headCircleMembers = [
				...colorStates[selectedColor].headCircleMembers.filter(
					(m) => m.sport !== currentSectionToAdd
				),
				newMember
			];
		} else if (currentPage === 'finance') {
			newMember.sport = currentSectionToAdd;
			colorStates[selectedColor].headCircleMembers = [
				...colorStates[selectedColor].headCircleMembers.filter(
					(m) => m.sport !== currentSectionToAdd
				),
				newMember
			];
		} else if (currentPage === 'sports' && currentSportsPage === 'sport_heads') {
			// For sport heads
			if (selectedSportHeadToAdd) {
				newMember.sport = selectedSportHeadToAdd;
				newMember.type = 'head';
				colorStates[selectedColor].sportsMembers = [
					...colorStates[selectedColor].sportsMembers.filter(
						(m) => m.sport !== selectedSportHeadToAdd || m.type !== 'head'
					),
					newMember
				];
			}
		} else if (currentPage === 'sports') {
			// For sports, use the sport from searchResult
			if (searchResult.sport) {
				newMember.sport = searchResult.sport;
				newMember.type = searchResult.type;
				colorStates[selectedColor].sportsMembers = [
					...colorStates[selectedColor].sportsMembers,
					newMember
				];
			}
		} else if (currentPage === 'main') {
			// For president and vice president on main page
			newMember.sport = currentSectionToAdd; // Will be 'ประธานสี' or 'รองประธานสี'
			colorStates[selectedColor].headCircleMembers = [
				...colorStates[selectedColor].headCircleMembers.filter(
					(m) => m.sport !== currentSectionToAdd
				),
				newMember
			];
		} else if (currentPage === 'parades') {
			// For parades members
			colorStates[selectedColor].paradesMembers = [
				...colorStates[selectedColor].paradesMembers,
				newMember
			];
		} else if (currentPage === 'standcheers') {
			// For standcheers members
			colorStates[selectedColor].standcheersMembers = [
				...colorStates[selectedColor].standcheersMembers,
				newMember
			];
		} else if (currentPage === 'hospitality') {
			// For hospitality members (cheerleaders)
			colorStates[selectedColor].hospitalityHelpers = [
				...colorStates[selectedColor].hospitalityHelpers,
				newMember
			];
		}

		// Update search results
		searchResults = searchResults.map((result) =>
			result.id === searchResult.id ? { ...result, isAlreadyMember: true } : result
		);

		// Close the search form and clear search state
		showAddForm = false;
		currentSectionToAdd = '';
		selectedSportHeadToAdd = '';
		searchQuery = '';
		searchResults = [];
	}

	function addMemberToSport(searchResult: SearchResult, sport: string) {
		if (!currentColorState || !selectedColor || searchResult.isAlreadyMember) return;

		// Check sport-specific limits
		const limits = sportLimits[sport];
		if (!limits) return;

		const currentSportMembers = colorStates[selectedColor].sportsMembers.filter(
			(m) => m.sport === sport && m.type === searchResult.type && m.type !== 'head'
		);
		const typeLimit = limits[searchResult.type] || 0;

		if (currentSportMembers.length >= typeLimit) {
			alert(`Limit reached for ${sport} ${searchResult.type}: ${typeLimit} members maximum`);
			return;
		}

		const newMember: Member = {
			id: searchResult.id,
			fullName: searchResult.fullName,
			studentId: searchResult.studentId,
			class: searchResult.class,
			classNumber: searchResult.classNumber,
			type: searchResult.type,
			sport: sport
		};

		colorStates[selectedColor].sportsMembers = [
			...colorStates[selectedColor].sportsMembers,
			newMember
		];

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
		if (!memberToRemove || !currentColorState || !selectedColor) return;

		const memberIdToRemove = memberToRemove.id;

		if (currentPage === 'head_circle' || currentPage === 'finance' || currentPage === 'main') {
			colorStates[selectedColor].headCircleMembers = colorStates[
				selectedColor
			].headCircleMembers.filter((m) => m.id !== memberIdToRemove);
		} else if (currentPage === 'sports') {
			colorStates[selectedColor].sportsMembers = colorStates[selectedColor].sportsMembers.filter(
				(m) => m.id !== memberIdToRemove
			);
		} else if (currentPage === 'parades') {
			colorStates[selectedColor].paradesMembers = colorStates[selectedColor].paradesMembers.filter(
				(m) => m.id !== memberIdToRemove
			);
		} else if (currentPage === 'standcheers') {
			colorStates[selectedColor].standcheersMembers = colorStates[
				selectedColor
			].standcheersMembers.filter((m) => m.id !== memberIdToRemove);
		} else if (currentPage === 'hospitality') {
			colorStates[selectedColor].hospitalityHelpers = colorStates[
				selectedColor
			].hospitalityHelpers.filter((m) => m.id !== memberIdToRemove);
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
		if (currentPage === 'head_circle' || currentPage === 'finance' || currentPage === 'main') {
			// Position/Sport specific modes (including president/vice president on main page)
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
		} else if (currentPage === 'sports') {
			if (currentSportsPage === 'sport_heads') {
				// For sport heads, use sectionKey as the sport name
				if (showAddForm && currentSectionToAdd === sectionKey) {
					showAddForm = false;
					currentSectionToAdd = '';
					selectedSportHeadToAdd = '';
					searchQuery = '';
					searchResults = [];
				} else {
					showAddForm = true;
					currentSectionToAdd = sectionKey || '';
					selectedSportHeadToAdd = sectionKey || '';
					searchQuery = '';
					searchResults = [];
				}
			} else {
				// For athletes
				if (!isSportLimitReached) {
					showAddForm = !showAddForm;
					if (!showAddForm) {
						searchQuery = '';
						searchResults = [];
					}
				}
			}
		} else if (currentPage === 'parades') {
			// For parades members
			showAddForm = !showAddForm;
			if (!showAddForm) {
				searchQuery = '';
				searchResults = [];
			}
		} else if (currentPage === 'standcheers') {
			// For standcheers members
			showAddForm = !showAddForm;
			if (!showAddForm) {
				searchQuery = '';
				searchResults = [];
			}
		} else if (currentPage === 'hospitality') {
			// For hospitality/cheerleader members
			showAddForm = !showAddForm;
			if (!showAddForm) {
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
			<div
				class="{colors.find((c) => c.id === selectedColor)?.bgClass ||
					'bg-primary'} mb-4 rounded-lg p-4 text-white shadow-lg sm:p-6"
			>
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

						<!-- ประธานสีและรองประธานสี -->
						<div class="mb-8">
							<h2 class="mb-4 text-center text-xl font-bold">ประธานสีและรองประธานสี</h2>
							<div class="mx-auto grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2">
								<!-- ประธานสี -->
								{#if true}
									{@const presidentPosition = 'ประธานสี'}
									{@const president = getMemberBySport(presidentPosition)}
									<div class="card bg-base-100 shadow-lg">
										<div class="card-body p-4 sm:p-6">
											<div class="mb-4 flex items-center justify-between">
												<h3 class="text-lg font-semibold">{presidentPosition}</h3>
												{#if !president}
													<button
														class="btn btn-primary btn-sm"
														on:click={() => toggleAddForm(presidentPosition)}
													>
														{showAddForm && currentSectionToAdd === presidentPosition
															? $t('member.cancel')
															: $t('member.add_member')}
													</button>
												{/if}
											</div>

											{#if !president}
												{#if showAddForm && currentSectionToAdd === presidentPosition}
													<!-- Search Form -->
													<div
														class="bg-base-200/50 rounded-lg p-3"
														transition:slide={{ duration: 300 }}
													>
														<div class="mb-3">
															<label class="label py-1">
																<span class="label-text text-xs font-semibold">ค้นหาสมาชิก</span>
															</label>
															<input
																type="text"
																bind:value={searchQuery}
																placeholder="อีเมล, ชื่อ, รหัส, ห้อง, เลขที่"
																class="input input-bordered input-sm w-full text-sm"
															/>
														</div>

														{#if isSearching}
															<div class="py-3 text-center">
																<span class="loading loading-spinner loading-sm"></span>
															</div>
														{:else if searchResults.length > 0}
															<div class="max-h-48 space-y-2 overflow-y-auto">
																{#each searchResults as result}
																	<div
																		class="bg-base-100 flex items-center justify-between rounded-lg p-2"
																	>
																		<div class="flex-1">
																			<p class="text-xs font-semibold">{result.fullName}</p>
																			<p class="text-xs opacity-60">
																				{result.studentId} • {result.class} • #{result.classNumber}
																			</p>
																		</div>
																		{#if result.isAlreadyMember}
																			<span class="badge badge-success badge-xs"
																				>เป็นสมาชิกแล้ว</span
																			>
																		{:else}
																			<button
																				class="btn btn-primary btn-xs"
																				on:click={() => addMemberFromSearch(result)}
																			>
																				เพิ่ม
																			</button>
																		{/if}
																	</div>
																{/each}
															</div>
														{:else if searchQuery.trim()}
															<div class="py-3 text-center">
																<p class="text-xs opacity-60">ไม่พบผลการค้นหา</p>
															</div>
														{/if}
													</div>
												{:else}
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
														<p class="text-base-content/60 text-sm">
															ไม่มี{presidentPosition}ที่ได้รับมอบหมาย
														</p>
													</div>
												{/if}
											{:else}
												<!-- Member Details Card -->
												<div class="space-y-4">
													<div
														class="rounded-xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-4 shadow-lg"
													>
														<!-- Profile Picture and Info -->
														<div class="mb-3 flex items-start gap-3">
															<div class="avatar placeholder flex-shrink-0">
																<div
																	class="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white"
																>
																	<span class="text-lg font-bold"
																		>{president.fullName.charAt(0)}</span
																	>
																</div>
															</div>

															<div class="min-w-0 flex-1">
																<h4 class="truncate text-base font-bold text-white">
																	{president.fullName}
																</h4>
																<p class="truncate text-xs text-slate-400">
																	{mockDatabase.find((m) => m.id === president.id)?.email ||
																		'ไม่มีอีเมล'}
																</p>
															</div>

															<button
																class="btn btn-error btn-xs"
																on:click={() => confirmRemoveMember(president)}
															>
																ลบ
															</button>
														</div>

														<!-- Info Display -->
														<div class="grid grid-cols-3 gap-2 text-xs">
															<div>
																<p class="mb-0.5 text-slate-400">รหัสนักเรียน</p>
																<p class="font-semibold text-white">{president.studentId}</p>
															</div>
															<div>
																<p class="mb-0.5 text-slate-400">ชั้นเรียน</p>
																<p class="font-semibold text-white">{president.class}</p>
															</div>
															<div>
																<p class="mb-0.5 text-slate-400">เลขที่</p>
																<p class="font-semibold text-white">#{president.classNumber}</p>
															</div>
														</div>
													</div>
												</div>
											{/if}
										</div>
									</div>
								{/if}

								<!-- รองประธานสี -->
								{#if true}
									{@const vicePresidentPosition = 'รองประธานสี'}
									{@const vicePresident = getMemberBySport(vicePresidentPosition)}
									<div class="card bg-base-100 shadow-lg">
										<div class="card-body p-4 sm:p-6">
											<div class="mb-4 flex items-center justify-between">
												<h3 class="text-lg font-semibold">{vicePresidentPosition}</h3>
												{#if !vicePresident}
													<button
														class="btn btn-primary btn-sm"
														on:click={() => toggleAddForm(vicePresidentPosition)}
													>
														{showAddForm && currentSectionToAdd === vicePresidentPosition
															? $t('member.cancel')
															: $t('member.add_member')}
													</button>
												{/if}
											</div>

											{#if !vicePresident}
												{#if showAddForm && currentSectionToAdd === vicePresidentPosition}
													<!-- Search Form -->
													<div
														class="bg-base-200/50 rounded-lg p-3"
														transition:slide={{ duration: 300 }}
													>
														<div class="mb-3">
															<label class="label py-1">
																<span class="label-text text-xs font-semibold">ค้นหาสมาชิก</span>
															</label>
															<input
																type="text"
																bind:value={searchQuery}
																placeholder="ชื่อ, รหัส, ห้อง, เลขที่, อีเมล"
																class="input input-bordered input-sm w-full text-sm"
															/>
														</div>

														{#if isSearching}
															<div class="py-3 text-center">
																<span class="loading loading-spinner loading-sm"></span>
															</div>
														{:else if searchResults.length > 0}
															<div class="max-h-48 space-y-2 overflow-y-auto">
																{#each searchResults as result}
																	<div
																		class="bg-base-100 flex items-center justify-between rounded-lg p-2"
																	>
																		<div class="flex-1">
																			<p class="text-xs font-semibold">{result.fullName}</p>
																			<p class="text-xs opacity-60">
																				{result.studentId} • {result.class} • #{result.classNumber}
																			</p>
																		</div>
																		{#if result.isAlreadyMember}
																			<span class="badge badge-success badge-xs"
																				>เป็นสมาชิกแล้ว</span
																			>
																		{:else}
																			<button
																				class="btn btn-primary btn-xs"
																				on:click={() => addMemberFromSearch(result)}
																			>
																				เพิ่ม
																			</button>
																		{/if}
																	</div>
																{/each}
															</div>
														{:else if searchQuery.trim()}
															<div class="py-3 text-center">
																<p class="text-xs opacity-60">ไม่พบผลการค้นหา</p>
															</div>
														{/if}
													</div>
												{:else}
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
														<p class="text-base-content/60 text-sm">
															ไม่มี{vicePresidentPosition}ที่ได้รับมอบหมาย
														</p>
													</div>
												{/if}
											{:else}
												<!-- Member Details Card -->
												<div class="space-y-4">
													<div
														class="rounded-xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-4 shadow-lg"
													>
														<!-- Profile Picture and Info -->
														<div class="mb-3 flex items-start gap-3">
															<div class="avatar placeholder flex-shrink-0">
																<div
																	class="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white"
																>
																	<span class="text-lg font-bold"
																		>{vicePresident.fullName.charAt(0)}</span
																	>
																</div>
															</div>

															<div class="min-w-0 flex-1">
																<h4 class="truncate text-base font-bold text-white">
																	{vicePresident.fullName}
																</h4>
																<p class="truncate text-xs text-slate-400">
																	{mockDatabase.find((m) => m.id === vicePresident.id)?.email ||
																		'ไม่มีอีเมล'}
																</p>
															</div>

															<button
																class="btn btn-error btn-xs"
																on:click={() => confirmRemoveMember(vicePresident)}
															>
																ลบ
															</button>
														</div>

														<!-- Info Display -->
														<div class="grid grid-cols-3 gap-2 text-xs">
															<div>
																<p class="mb-0.5 text-slate-400">รหัสนักเรียน</p>
																<p class="font-semibold text-white">{vicePresident.studentId}</p>
															</div>
															<div>
																<p class="mb-0.5 text-slate-400">ชั้นเรียน</p>
																<p class="font-semibold text-white">{vicePresident.class}</p>
															</div>
															<div>
																<p class="mb-0.5 text-slate-400">เลขที่</p>
																<p class="font-semibold text-white">#{vicePresident.classNumber}</p>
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

							<!-- การจัดการเชียร์ลีดเดอร์ -->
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
						<!-- กริดตำแหน่งหัวหน้าสี -->
						<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
							{#each headCirclePositions as position}
								{@const member = getMemberBySport(position)}
								<div class="card bg-base-100 shadow-lg">
									<div class="card-body p-4 sm:p-6">
										<div class="mb-4 flex items-center justify-between">
											<h3 class="text-lg font-semibold">{position} (1 ตำแหน่ง)</h3>
											{#if !member}
												<button
													class="btn btn-primary btn-sm"
													on:click={() => toggleAddForm(position)}
												>
													{showAddForm && currentSectionToAdd === position
														? $t('member.cancel')
														: $t('member.add_member')}
												</button>
											{/if}
										</div>

										{#if !member}
											{#if showAddForm && currentSectionToAdd === position}
												<!-- Search Form -->
												<div
													class="bg-base-200/50 rounded-lg p-3"
													transition:slide={{ duration: 300 }}
												>
													<div class="mb-3">
														<label class="label py-1">
															<span class="label-text text-xs font-semibold">ค้นหาสมาชิก</span>
														</label>
														<input
															type="text"
															bind:value={searchQuery}
															placeholder="ชื่อ, รหัส, ห้อง, เลขที่, อีเมล"
															class="input input-bordered input-sm w-full text-sm"
														/>
													</div>

													{#if isSearching}
														<div class="py-3 text-center">
															<span class="loading loading-spinner loading-sm"></span>
														</div>
													{:else if searchResults.length > 0}
														<div class="max-h-48 space-y-2 overflow-y-auto">
															{#each searchResults as result}
																<div
																	class="bg-base-100 flex items-center justify-between rounded-lg p-2"
																>
																	<div class="flex-1">
																		<p class="text-xs font-semibold">{result.fullName}</p>
																		<p class="text-xs opacity-60">
																			{result.studentId} • {result.class} • #{result.classNumber}
																		</p>
																	</div>
																	{#if result.isAlreadyMember}
																		<span class="badge badge-success badge-xs">เป็นสมาชิกแล้ว</span>
																	{:else}
																		<button
																			class="btn btn-primary btn-xs"
																			on:click={() => addMemberFromSearch(result)}
																		>
																			เพิ่ม
																		</button>
																	{/if}
																</div>
															{/each}
														</div>
													{:else if searchQuery.trim()}
														<div class="py-3 text-center">
															<p class="text-xs opacity-60">ไม่พบผลการค้นหา</p>
														</div>
													{/if}
												</div>
											{:else}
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
													<p class="text-base-content/60 text-sm">
														ไม่มี{position}ที่ได้รับมอบหมาย
													</p>
												</div>
											{/if}
										{:else}
											<!-- Member Details Card -->
											<div class="space-y-4">
												<div
													class="rounded-xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-4 shadow-lg"
												>
													<!-- Profile Picture and Info -->
													<div class="mb-3 flex items-start gap-3">
														<div class="avatar placeholder flex-shrink-0">
															<div
																class="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white"
															>
																<span class="text-lg font-bold">{member.fullName.charAt(0)}</span>
															</div>
														</div>

														<div class="min-w-0 flex-1">
															<h4 class="truncate text-base font-bold text-white">
																{member.fullName}
															</h4>
															<p class="truncate text-xs text-slate-400">
																{mockDatabase.find((m) => m.id === member.id)?.email ||
																	'ไม่มีอีเมล'}
															</p>
														</div>

														<button
															class="btn btn-error btn-xs"
															on:click={() => confirmRemoveMember(member)}
														>
															ลบ
														</button>
													</div>

													<!-- Info Display -->
													<div class="grid grid-cols-3 gap-2 text-xs">
														<div>
															<p class="mb-0.5 text-slate-400">รหัสนักเรียน</p>
															<p class="font-semibold text-white">{member.studentId}</p>
														</div>
														<div>
															<p class="mb-0.5 text-slate-400">ชั้นเรียน</p>
															<p class="font-semibold text-white">{member.class}</p>
														</div>
														<div>
															<p class="mb-0.5 text-slate-400">เลขที่</p>
															<p class="font-semibold text-white">#{member.classNumber}</p>
														</div>
													</div>
												</div>
											</div>
										{/if}
									</div>
								</div>
							{/each}
						</div>
					{:else if currentPage === 'finance'}
						<!-- การเงิน (เหรัญญิก, 1 ตำแหน่ง) -->
						<!-- เหรัญญิก Selection -->
						<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
							{#if true}
								{@const treasurerPosition = 'เหรัญญิก'}
								{@const member = getMemberBySport(treasurerPosition)}
								<div class="card bg-base-100 shadow-lg">
									<div class="card-body p-4 sm:p-6">
										<div class="mb-4 flex items-center justify-between">
											<h3 class="text-lg font-semibold">{treasurerPosition} (1 ตำแหน่ง)</h3>
											{#if !member}
												<button
													class="btn btn-primary btn-sm"
													on:click={() => toggleAddForm(treasurerPosition)}
												>
													{showAddForm && currentSectionToAdd === treasurerPosition
														? $t('member.cancel')
														: $t('member.add_member')}
												</button>
											{/if}
										</div>

										{#if !member}
											{#if showAddForm && currentSectionToAdd === treasurerPosition}
												<!-- Search Form -->
												<div
													class="bg-base-200/50 rounded-lg p-3"
													transition:slide={{ duration: 300 }}
												>
													<div class="mb-3">
														<label class="label py-1">
															<span class="label-text text-xs font-semibold">ค้นหาสมาชิก</span>
														</label>
														<input
															type="text"
															bind:value={searchQuery}
															placeholder="ชื่อ, รหัส, ห้อง, เลขที่, อีเมล"
															class="input input-bordered input-sm w-full text-sm"
														/>
													</div>

													{#if isSearching}
														<div class="py-3 text-center">
															<span class="loading loading-spinner loading-sm"></span>
														</div>
													{:else if searchResults.length > 0}
														<div class="max-h-48 space-y-2 overflow-y-auto">
															{#each searchResults as result}
																<div
																	class="bg-base-100 flex items-center justify-between rounded-lg p-2"
																>
																	<div class="flex-1">
																		<p class="text-xs font-semibold">{result.fullName}</p>
																		<p class="text-xs opacity-60">
																			{result.studentId} • {result.class} • #{result.classNumber}
																		</p>
																	</div>
																	{#if result.isAlreadyMember}
																		<span class="badge badge-success badge-xs">เป็นสมาชิกแล้ว</span>
																	{:else}
																		<button
																			class="btn btn-primary btn-xs"
																			on:click={() => addMemberFromSearch(result)}
																		>
																			เพิ่ม
																		</button>
																	{/if}
																</div>
															{/each}
														</div>
													{:else if searchQuery.trim()}
														<div class="py-3 text-center">
															<p class="text-xs opacity-60">ไม่พบผลการค้นหา</p>
														</div>
													{/if}
												</div>
											{:else}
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
													<p class="text-base-content/60 text-sm">
														ไม่มี{treasurerPosition}ที่ได้รับมอบหมาย
													</p>
												</div>
											{/if}
										{:else}
											<!-- Member Details Card -->
											<div class="space-y-4">
												<div
													class="rounded-xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-4 shadow-lg"
												>
													<!-- Profile Picture and Info -->
													<div class="mb-3 flex items-start gap-3">
														<div class="avatar placeholder flex-shrink-0">
															<div
																class="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white"
															>
																<span class="text-lg font-bold">{member.fullName.charAt(0)}</span>
															</div>
														</div>

														<div class="min-w-0 flex-1">
															<h4 class="truncate text-base font-bold text-white">
																{member.fullName}
															</h4>
															<p class="truncate text-xs text-slate-400">
																{mockDatabase.find((m) => m.id === member.id)?.email ||
																	'ไม่มีอีเมล'}
															</p>
														</div>

														<button
															class="btn btn-error btn-xs"
															on:click={() => confirmRemoveMember(member)}
														>
															ลบ
														</button>
													</div>

													<!-- Info Display -->
													<div class="grid grid-cols-3 gap-2 text-xs">
														<div>
															<p class="mb-0.5 text-slate-400">รหัสนักเรียน</p>
															<p class="font-semibold text-white">{member.studentId}</p>
														</div>
														<div>
															<p class="mb-0.5 text-slate-400">ชั้นเรียน</p>
															<p class="font-semibold text-white">{member.class}</p>
														</div>
														<div>
															<p class="mb-0.5 text-slate-400">เลขที่</p>
															<p class="font-semibold text-white">#{member.classNumber}</p>
														</div>
													</div>
												</div>
											</div>
										{/if}
									</div>
								</div>
							{/if}
						</div>
					{:else}
						<!-- หน้าการจัดการอื่นๆ (กีฬา, พาเหรด, สแตนเชียร์, ปฏิคม) -->
						{#if currentPage === 'sports'}
							<!-- Sports Management -->
							<!-- Sub-navigation buttons -->
							<div class="mb-4 flex justify-center gap-2">
								<button
									class="btn btn-sm"
									class:btn-primary={currentSportsPage === 'athletes'}
									class:btn-ghost={currentSportsPage !== 'athletes'}
									on:click={() => {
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
									on:click={() => {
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
								<!-- Athletes List Section -->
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

											<button
												class="btn btn-primary btn-sm sm:btn-md"
												class:btn-disabled={isSportLimitReached || selectedSportFilter === 'all'}
												on:click={() => toggleAddForm()}
											>
												{showAddForm ? 'ยกเลิก' : 'เพิ่มสมาชิก'}
											</button>
										</div>

										{#if isSportLimitReached}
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
												<span class="text-sm">ถึงขีดจำกัดจำนวนสมาชิกแล้ว</span>
											</div>
										{/if}
									</div>
								</div>

								<!-- Search and Add Form -->
								{#if showAddForm && !isSportLimitReached}
									<div class="card bg-base-100 mb-4 shadow-lg" transition:slide={{ duration: 300 }}>
										<div class="card-body p-4 sm:p-6">
											<h3 class="mb-4 text-lg font-semibold">เพิ่มสมาชิกใหม่</h3>

											<!-- Search Input -->
											<div class="form-control mb-4">
												<label class="label" for="search-input-sports">
													<span class="label-text text-sm">ค้นหาสมาชิก</span>
												</label>
												<div class="relative">
													<input
														id="search-input-sports"
														type="text"
														placeholder="ค้นหาด้วยชื่อ, รหัส, ห้องเรียน, อีเมล"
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
														ผลการค้นหา ({searchResults.length})
													</h4>
													<div class="max-h-60 space-y-2 overflow-y-auto rounded-lg border p-2">
														{#each searchResults as result}
															<div
																class="bg-base-50 hover:bg-base-100 flex items-center justify-between rounded-lg p-3 transition-colors"
															>
																<div class="flex-1">
																	<div class="text-sm font-medium">{result.fullName}</div>
																	<div class="mt-1 text-xs opacity-70">
																		ID: {result.studentId} • ห้องเรียน: {result.class} • #{result.classNumber}
																	</div>
																</div>
																<div class="flex items-center gap-2">
																	{#if result.isAlreadyMember}
																		<span class="badge badge-success badge-sm">เพิ่มแล้ว</span>
																	{:else}
																		<button
																			class="btn btn-primary btn-xs"
																			on:click={() => {
																				const sportToAdd =
																					selectedSportFilter === 'all'
																						? 'ฟุตบอล'
																						: selectedSportFilter;
																				const typeToAdd =
																					selectedTypeFilter === 'all'
																						? result.type
																						: selectedTypeFilter;
																				addMemberToSport(
																					{ ...result, sport: sportToAdd, type: typeToAdd },
																					sportToAdd
																				);
																			}}
																		>
																			เพิ่มสมาชิก
																		</button>
																	{/if}
																</div>
															</div>
														{/each}
													</div>
												</div>
											{:else if searchQuery && !isSearching}
												<div class="py-6 text-center text-sm opacity-60">ไม่พบผลการค้นหา</div>
											{/if}
										</div>
									</div>
								{/if}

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
																	: selectedTypeFilter === 'female'
																		? 'หญิง'
																		: selectedTypeFilter === 'mix'
																			? 'ผสม'
																			: selectedTypeFilter === 'm1_6'
																				? 'ม.1-6'
																				: selectedTypeFilter) +
															' สมาชิก (' +
															filteredSportsMembers.length +
															')'}
												{:else if selectedTypeFilter === 'all'}
													{`ทั้งหมด ${selectedSportFilter} สมาชิก (${filteredSportsMembers.length})`}
												{:else}
													{`${selectedSportFilter} - ${selectedTypeFilter === 'junior' ? 'รุ่นเยาว์' : selectedTypeFilter === 'senior' ? 'รุ่นอาวุโส' : selectedTypeFilter === 'female' ? 'หญิง' : selectedTypeFilter === 'mix' ? 'ผสม' : selectedTypeFilter === 'm1_6' ? 'ม.1-6' : selectedTypeFilter} (${filteredSportsMembers.length}/${currentSportLimit})`}
												{/if}
											</h3>

											{#if selectedSportFilter !== 'all' && selectedTypeFilter !== 'all'}
												{@const currentCount = filteredSportsMembers.length}
												{@const limit = currentSportLimit}
												{@const isNearLimit = currentCount >= limit * 0.8}
												{@const isAtLimit = currentCount >= limit}

												<div class="text-sm">
													<div
														class="badge"
														class:badge-error={isAtLimit}
														class:badge-warning={isNearLimit && !isAtLimit}
														class:badge-info={!isNearLimit}
													>
														{currentCount}/{limit}
													</div>
												</div>
											{/if}
										</div>

										{#if selectedSportFilter === 'all'}
											<!-- Sports Summary Dashboard -->
											<div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
												{#each availableSports as sport}
													{@const sportMembers = currentColorState
														? currentColorState.sportsMembers.filter(
																(m) => m.sport === sport && m.type !== 'head'
															)
														: []}
													{@const sportLimitTotal = sportLimits[sport]
														? Object.values(sportLimits[sport]).reduce(
																(sum, limit) => sum + limit,
																0
															)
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
																	{@const typeCount = sportMembers.filter(
																		(m) => m.type === type
																	).length}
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
														{selectedTypeFilter === 'all'
															? 'ยังไม่มีสมาชิก'
															: 'ไม่มีสมาชิกในประเภทนี้'}
													{:else}
														{`ไม่มี${selectedTypeFilter === 'all' ? selectedSportFilter : selectedSportFilter + ' ' + (selectedTypeFilter === 'junior' ? 'รุ่นเยาว์' : selectedTypeFilter === 'senior' ? 'รุ่นอาวุโส' : selectedTypeFilter === 'female' ? 'หญิง' : selectedTypeFilter === 'mix' ? 'ผสม' : selectedTypeFilter === 'm1_6' ? 'ม.1-6' : selectedTypeFilter)}สมาชิกยัง`}
													{/if}
												</p>
											</div>
										{:else}
											<div class="w-full">
												<!-- Mobile Cards View -->
												<div class="block space-y-3 sm:hidden">
													{#each filteredSportsMembers as member (member.id)}
														<div
															class="from-base-100 to-base-50 border-base-300 rounded-lg border bg-gradient-to-r p-3 shadow-sm transition-all duration-200 hover:shadow-md"
															transition:slide={{ duration: 300 }}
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
																	<div class="flex flex-shrink-0 flex-col gap-1">
																		<div class="badge badge-outline badge-sm font-medium">
																			{member.type === 'junior'
																				? 'รุ่นเยาว์'
																				: member.type === 'senior'
																					? 'รุ่นอาวุโส'
																					: member.type === 'female'
																						? 'หญิง'
																						: member.type === 'mix'
																							? 'ผสม'
																							: member.type === 'm1_6'
																								? 'ม.1-6'
																								: member.type}
																		</div>
																		<div class="badge badge-primary badge-sm font-medium">
																			{member.sport}
																		</div>
																	</div>
																</div>

																<div class="bg-base-200/50 rounded-lg p-3">
																	<div class="flex items-center justify-between">
																		<div class="flex-1">
																			<p class="text-base-content/60 mb-0.5 text-xs font-medium">
																				ห้องเรียน
																			</p>
																			<p class="text-base-content text-lg font-bold">
																				{member.class}
																			</p>
																		</div>
																		<div class="px-3 text-center">
																			<p class="text-base-content/60 mb-0.5 text-xs font-medium">
																				เลขที่
																			</p>
																			<p class="text-base-content text-lg font-bold">
																				#{member.classNumber}
																			</p>
																		</div>
																	</div>
																</div>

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
																		ลบ
																	</button>
																</div>
															</div>
														</div>
													{/each}
												</div>

												<!-- Table View -->
												<div class="hidden sm:block">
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
																	<th class="w-24 text-xs font-semibold">การดำเนินการ</th>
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
																						: member.type === 'female'
																							? 'หญิง'
																							: member.type === 'mix'
																								? 'ผสม'
																								: member.type === 'm1_6'
																									? 'ม.1-6'
																									: member.type}
																			</div>
																		</td>
																		<td class="py-3">
																			<button
																				class="btn btn-error btn-xs"
																				on:click={() => confirmRemoveMember(member)}
																			>
																				ลบ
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
							{:else if currentSportsPage === 'sport_heads'}
								<!-- Sport Heads Section -->
								<div class="card bg-base-100 shadow-lg">
									<div class="card-body p-4 sm:p-6">
										<h3 class="mb-4 text-lg font-semibold">หัวหน้ากีฬาต่างๆ</h3>
										<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
											{#each availableSports as sport}
												{@const member = currentColorState
													? currentColorState.sportsMembers.find(
															(m) => m.sport === sport && m.type === 'head'
														)
													: null}
												<div class="card bg-base-100 border shadow-sm">
													<div class="card-body p-4">
														<div class="mb-3 flex items-center justify-between">
															<h4 class="text-base font-semibold">หัวหน้า{sport}</h4>
															{#if !member}
																<button
																	class="btn btn-primary btn-xs"
																	on:click={() => {
																		toggleAddForm(sport);
																		selectedSportHeadToAdd = sport;
																	}}
																>
																	+ เพิ่มสมาชิก
																</button>
															{/if}
														</div>

														{#if !member}
															<!-- Search Form -->
															{#if showAddForm && currentSectionToAdd === sport}
																<div
																	class="bg-base-200/50 mt-3 rounded-lg p-3"
																	transition:slide={{ duration: 300 }}
																>
																	<div class="mb-3">
																		<label class="label py-1">
																			<span class="label-text text-xs font-semibold"
																				>ค้นหาสมาชิก</span
																			>
																		</label>
																		<input
																			type="text"
																			bind:value={searchQuery}
																			placeholder="อีเมล, ชื่อ, รหัส, ห้อง, เลขที่"
																			class="input input-bordered input-sm w-full text-sm"
																		/>
																	</div>

																	{#if isSearching}
																		<div class="py-3 text-center">
																			<span class="loading loading-spinner loading-sm"></span>
																		</div>
																	{:else if searchResults.length > 0}
																		<div class="max-h-48 space-y-2 overflow-y-auto">
																			{#each searchResults as result}
																				<div
																					class="bg-base-100 flex items-center justify-between rounded-lg p-2"
																				>
																					<div class="flex-1">
																						<p class="text-xs font-semibold">{result.fullName}</p>
																						<p class="text-xs opacity-60">
																							{result.studentId} • {result.class} • #{result.classNumber}
																						</p>
																					</div>
																					{#if result.isAlreadyMember}
																						<span class="badge badge-success badge-xs"
																							>เป็นสมาชิกแล้ว</span
																						>
																					{:else}
																						<button
																							class="btn btn-primary btn-xs"
																							on:click={() => addMemberFromSearch(result)}
																						>
																							เพิ่ม
																						</button>
																					{/if}
																				</div>
																			{/each}
																		</div>
																	{:else if searchQuery.trim()}
																		<div class="py-3 text-center">
																			<p class="text-xs opacity-60">ไม่พบผลการค้นหา</p>
																		</div>
																	{/if}
																</div>
															{:else}
																<div class="py-6 text-center">
																	<div
																		class="bg-base-200 mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full"
																	>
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
																				d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
																			/>
																		</svg>
																	</div>
																	<p class="text-base-content/60 text-xs">ยังไม่มีหัวหน้า</p>
																</div>
															{/if}
														{:else}
															<!-- Member Details Card -->
															<div
																class="from-info/10 to-info/5 border-info/20 rounded-xl border bg-gradient-to-br p-4"
															>
																<div class="mb-3 flex items-start justify-between">
																	<div class="flex items-center gap-2">
																		<div class="avatar placeholder">
																			<div class="bg-info text-info-content h-12 w-12 rounded-full">
																				<span class="text-lg font-bold"
																					>{member.fullName.charAt(0)}</span
																				>
																			</div>
																		</div>
																		<div>
																			<h5 class="text-info text-base font-bold">
																				{member.fullName}
																			</h5>
																			<p class="text-xs opacity-70">รหัส: {member.studentId}</p>
																		</div>
																	</div>
																	<button
																		class="btn btn-error btn-xs"
																		on:click={() => confirmRemoveMember(member)}
																	>
																		ลบ
																	</button>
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
							<!-- Parades Management -->
							<div class="card bg-base-100 mb-4 shadow-lg">
								<div class="card-body p-4 sm:p-6">
									<div class="flex items-center justify-between">
										<h3 class="text-lg font-semibold">
											ขบวนพาเหรด - สมาชิก ({currentColorState?.paradesMembers.length || 0})
										</h3>
										<button class="btn btn-primary btn-sm" on:click={() => toggleAddForm()}>
											{showAddForm ? 'ยกเลิก' : 'เพิ่มสมาชิก'}
										</button>
									</div>
								</div>
							</div>

							<!-- Search and Add Form -->
							{#if showAddForm}
								<div class="card bg-base-100 mb-4 shadow-lg" transition:slide={{ duration: 300 }}>
									<div class="card-body p-4 sm:p-6">
										<h3 class="mb-4 text-lg font-semibold">เพิ่มสมาชิกใหม่</h3>

										<!-- Search Input -->
										<div class="form-control mb-4">
											<label class="label" for="search-input-parades">
												<span class="label-text text-sm">ค้นหาสมาชิก</span>
											</label>
											<div class="relative">
												<input
													id="search-input-parades"
													type="text"
													placeholder="ค้นหาด้วยชื่อ, รหัส, ห้องเรียน, อีเมล..."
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
													ผลการค้นหา ({searchResults.length})
												</h4>
												<div class="max-h-60 space-y-2 overflow-y-auto rounded-lg border p-2">
													{#each searchResults as result}
														<div
															class="bg-base-50 hover:bg-base-100 flex items-center justify-between rounded-lg p-3 transition-colors"
														>
															<div class="flex-1">
																<div class="text-sm font-medium">{result.fullName}</div>
																<div class="mt-1 text-xs opacity-70">
																	ID: {result.studentId} • ห้องเรียน: {result.class} • #{result.classNumber}
																</div>
															</div>
															<button
																class="btn btn-success btn-xs"
																class:btn-disabled={result.isAlreadyMember}
																on:click={() => addMemberFromSearch(result)}
															>
																{result.isAlreadyMember ? 'เพิ่มแล้ว' : 'เพิ่มสมาชิก'}
															</button>
														</div>
													{/each}
												</div>
											</div>
										{:else if searchQuery && !isSearching}
											<div class="py-6 text-center text-sm opacity-60">ไม่พบผลการค้นหา</div>
										{/if}
									</div>
								</div>
							{/if}

							<!-- Members List -->
							<div class="card bg-base-100 shadow-lg">
								<div class="card-body p-4 sm:p-6">
									{#if currentColorState && currentColorState.paradesMembers.length === 0}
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
											<p class="text-base-content/60 text-sm sm:text-base">ยังไม่มีสมาชิก</p>
										</div>
									{:else if currentColorState}
										<div class="w-full">
											<!-- Mobile Cards View -->
											<div class="block space-y-3 sm:hidden">
												{#each currentColorState.paradesMembers as member (member.id)}
													<div
														class="from-base-100 to-base-50 border-base-300 rounded-lg border bg-gradient-to-r p-3 shadow-sm transition-all duration-200 hover:shadow-md"
														transition:slide={{ duration: 300 }}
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
																		<p class="text-base-content/60 mb-0.5 text-xs font-medium">
																			ห้องเรียน
																		</p>
																		<p class="text-base-content text-lg font-bold">
																			{member.class}
																		</p>
																	</div>
																	<div class="px-3 text-center">
																		<p class="text-base-content/60 mb-0.5 text-xs font-medium">
																			เลขที่
																		</p>
																		<p class="text-base-content text-lg font-bold">
																			#{member.classNumber}
																		</p>
																	</div>
																</div>
															</div>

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
																	ลบ
																</button>
															</div>
														</div>
													</div>
												{/each}
											</div>

											<!-- Table View -->
											<div class="hidden sm:block">
												<div class="overflow-x-auto">
													<table class="table-sm table w-full">
														<thead>
															<tr class="border-base-300">
																<th class="text-xs font-semibold">ชื่อ-นามสกุล</th>
																<th class="text-xs font-semibold">รหัสนักเรียน</th>
																<th class="text-xs font-semibold">ห้องเรียน</th>
																<th class="text-xs font-semibold">เลขที่</th>
																<th class="w-24 text-xs font-semibold">การดำเนินการ</th>
															</tr>
														</thead>
														<tbody>
															{#each currentColorState.paradesMembers as member (member.id)}
																<tr
																	class="hover:bg-base-200/50 border-base-300"
																	transition:slide={{ duration: 300 }}
																>
																	<td class="py-3 text-sm font-medium">{member.fullName}</td>
																	<td class="py-3 text-sm">{member.studentId}</td>
																	<td class="py-3 text-sm">{member.class}</td>
																	<td class="py-3 text-sm">#{member.classNumber}</td>
																	<td class="py-3">
																		<button
																			class="btn btn-error btn-xs"
																			on:click={() => confirmRemoveMember(member)}
																		>
																			ลบ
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
						{:else if currentPage === 'standcheers'}
							<!-- Standcheers Management -->
							<div class="card bg-base-100 mb-4 shadow-lg">
								<div class="card-body p-4 sm:p-6">
									<div class="flex items-center justify-between">
										<h3 class="text-lg font-semibold">
											สแตนด์เชียร์ - สมาชิก ({currentColorState?.standcheersMembers.length || 0})
										</h3>
										<button class="btn btn-primary btn-sm" on:click={() => toggleAddForm()}>
											{showAddForm ? 'ยกเลิก' : 'เพิ่มสมาชิก'}
										</button>
									</div>
								</div>
							</div>

							<!-- Search and Add Form -->
							{#if showAddForm}
								<div class="card bg-base-100 mb-4 shadow-lg" transition:slide={{ duration: 300 }}>
									<div class="card-body p-4 sm:p-6">
										<h3 class="mb-4 text-lg font-semibold">เพิ่มสมาชิกใหม่</h3>

										<!-- Search Input -->
										<div class="form-control mb-4">
											<label class="label" for="search-input-standcheers">
												<span class="label-text text-sm">ค้นหาสมาชิก</span>
											</label>
											<div class="relative">
												<input
													id="search-input-standcheers"
													type="text"
													placeholder="ค้นหาด้วยชื่อ, รหัส, ห้องเรียน, อีเมล..."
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
													ผลการค้นหา ({searchResults.length})
												</h4>
												<div class="max-h-60 space-y-2 overflow-y-auto rounded-lg border p-2">
													{#each searchResults as result}
														<div
															class="bg-base-50 hover:bg-base-100 flex items-center justify-between rounded-lg p-3 transition-colors"
														>
															<div class="flex-1">
																<div class="text-sm font-medium">{result.fullName}</div>
																<div class="mt-1 text-xs opacity-70">
																	ID: {result.studentId} • ห้องเรียน: {result.class} • #{result.classNumber}
																</div>
															</div>
															<button
																class="btn btn-success btn-xs"
																class:btn-disabled={result.isAlreadyMember}
																on:click={() => addMemberFromSearch(result)}
															>
																{result.isAlreadyMember ? 'เพิ่มแล้ว' : 'เพิ่มสมาชิก'}
															</button>
														</div>
													{/each}
												</div>
											</div>
										{:else if searchQuery && !isSearching}
											<div class="py-6 text-center text-sm opacity-60">ไม่พบผลการค้นหา</div>
										{/if}
									</div>
								</div>
							{/if}

							<!-- Members List -->
							<div class="card bg-base-100 shadow-lg">
								<div class="card-body p-4 sm:p-6">
									{#if currentColorState && currentColorState.standcheersMembers.length === 0}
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
											<p class="text-base-content/60 text-sm sm:text-base">ยังไม่มีสมาชิก</p>
										</div>
									{:else if currentColorState}
										<div class="w-full">
											<!-- Mobile Cards View -->
											<div class="block space-y-3 sm:hidden">
												{#each currentColorState.standcheersMembers as member (member.id)}
													<div
														class="from-base-100 to-base-50 border-base-300 rounded-lg border bg-gradient-to-r p-3 shadow-sm transition-all duration-200 hover:shadow-md"
														transition:slide={{ duration: 300 }}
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
																		<p class="text-base-content/60 mb-0.5 text-xs font-medium">
																			ห้องเรียน
																		</p>
																		<p class="text-base-content text-lg font-bold">
																			{member.class}
																		</p>
																	</div>
																	<div class="px-3 text-center">
																		<p class="text-base-content/60 mb-0.5 text-xs font-medium">
																			เลขที่
																		</p>
																		<p class="text-base-content text-lg font-bold">
																			#{member.classNumber}
																		</p>
																	</div>
																</div>
															</div>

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
																	ลบ
																</button>
															</div>
														</div>
													</div>
												{/each}
											</div>

											<!-- Table View -->
											<div class="hidden sm:block">
												<div class="overflow-x-auto">
													<table class="table-sm table w-full">
														<thead>
															<tr class="border-base-300">
																<th class="text-xs font-semibold">ชื่อ-นามสกุล</th>
																<th class="text-xs font-semibold">รหัสนักเรียน</th>
																<th class="text-xs font-semibold">ห้องเรียน</th>
																<th class="text-xs font-semibold">เลขที่</th>
																<th class="w-24 text-xs font-semibold">การดำเนินการ</th>
															</tr>
														</thead>
														<tbody>
															{#each currentColorState.standcheersMembers as member (member.id)}
																<tr
																	class="hover:bg-base-200/50 border-base-300"
																	transition:slide={{ duration: 300 }}
																>
																	<td class="py-3 text-sm font-medium">{member.fullName}</td>
																	<td class="py-3 text-sm">{member.studentId}</td>
																	<td class="py-3 text-sm">{member.class}</td>
																	<td class="py-3 text-sm">#{member.classNumber}</td>
																	<td class="py-3">
																		<button
																			class="btn btn-error btn-xs"
																			on:click={() => confirmRemoveMember(member)}
																		>
																			ลบ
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
						{:else if currentPage === 'hospitality'}
							<!-- Hospitality/Cheerleader Management -->
							<div class="card bg-base-100 mb-4 shadow-lg">
								<div class="card-body p-4 sm:p-6">
									<div class="flex items-center justify-between">
										<h3 class="text-lg font-semibold">
											เชียร์ลีดเดอร์ - สมาชิก ({currentColorState?.hospitalityHelpers.length || 0})
										</h3>
										<button class="btn btn-primary btn-sm" on:click={() => toggleAddForm()}>
											{showAddForm ? 'ยกเลิก' : 'เพิ่มสมาชิก'}
										</button>
									</div>
								</div>
							</div>

							<!-- Search and Add Form -->
							{#if showAddForm}
								<div class="card bg-base-100 mb-4 shadow-lg" transition:slide={{ duration: 300 }}>
									<div class="card-body p-4 sm:p-6">
										<h3 class="mb-4 text-lg font-semibold">เพิ่มสมาชิกใหม่</h3>

										<!-- Search Input -->
										<div class="form-control mb-4">
											<label class="label" for="search-input-hospitality">
												<span class="label-text text-sm">ค้นหาสมาชิก</span>
											</label>
											<div class="relative">
												<input
													id="search-input-hospitality"
													type="text"
													placeholder="ค้นหาด้วยชื่อ, รหัส, ห้องเรียน, อีเมล..."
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
													ผลการค้นหา ({searchResults.length})
												</h4>
												<div class="max-h-60 space-y-2 overflow-y-auto rounded-lg border p-2">
													{#each searchResults as result}
														<div
															class="bg-base-50 hover:bg-base-100 flex items-center justify-between rounded-lg p-3 transition-colors"
														>
															<div class="flex-1">
																<div class="text-sm font-medium">{result.fullName}</div>
																<div class="mt-1 text-xs opacity-70">
																	ID: {result.studentId} • ห้องเรียน: {result.class} • #{result.classNumber}
																</div>
															</div>
															<button
																class="btn btn-success btn-xs"
																class:btn-disabled={result.isAlreadyMember}
																on:click={() => addMemberFromSearch(result)}
															>
																{result.isAlreadyMember ? 'เพิ่มแล้ว' : 'เพิ่มสมาชิก'}
															</button>
														</div>
													{/each}
												</div>
											</div>
										{:else if searchQuery && !isSearching}
											<div class="py-6 text-center text-sm opacity-60">ไม่พบผลการค้นหา</div>
										{/if}
									</div>
								</div>
							{/if}

							<!-- Members List -->
							<div class="card bg-base-100 shadow-lg">
								<div class="card-body p-4 sm:p-6">
									{#if currentColorState && currentColorState.hospitalityHelpers.length === 0}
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
											<p class="text-base-content/60 text-sm sm:text-base">ยังไม่มีสมาชิก</p>
										</div>
									{:else if currentColorState}
										<div class="w-full">
											<!-- Mobile Cards View -->
											<div class="block space-y-3 sm:hidden">
												{#each currentColorState.hospitalityHelpers as member (member.id)}
													<div
														class="from-base-100 to-base-50 border-base-300 rounded-lg border bg-gradient-to-r p-3 shadow-sm transition-all duration-200 hover:shadow-md"
														transition:slide={{ duration: 300 }}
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
																		<p class="text-base-content/60 mb-0.5 text-xs font-medium">
																			ห้องเรียน
																		</p>
																		<p class="text-base-content text-lg font-bold">
																			{member.class}
																		</p>
																	</div>
																	<div class="px-3 text-center">
																		<p class="text-base-content/60 mb-0.5 text-xs font-medium">
																			เลขที่
																		</p>
																		<p class="text-base-content text-lg font-bold">
																			#{member.classNumber}
																		</p>
																	</div>
																</div>
															</div>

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
																	ลบ
																</button>
															</div>
														</div>
													</div>
												{/each}
											</div>

											<!-- Table View -->
											<div class="hidden sm:block">
												<div class="overflow-x-auto">
													<table class="table-sm table w-full">
														<thead>
															<tr class="border-base-300">
																<th class="text-xs font-semibold">ชื่อ-นามสกุล</th>
																<th class="text-xs font-semibold">รหัสนักเรียน</th>
																<th class="text-xs font-semibold">ห้องเรียน</th>
																<th class="text-xs font-semibold">เลขที่</th>
																<th class="w-24 text-xs font-semibold">การดำเนินการ</th>
															</tr>
														</thead>
														<tbody>
															{#each currentColorState.hospitalityHelpers as member (member.id)}
																<tr
																	class="hover:bg-base-200/50 border-base-300"
																	transition:slide={{ duration: 300 }}
																>
																	<td class="py-3 text-sm font-medium">{member.fullName}</td>
																	<td class="py-3 text-sm">{member.studentId}</td>
																	<td class="py-3 text-sm">{member.class}</td>
																	<td class="py-3 text-sm">#{member.classNumber}</td>
																	<td class="py-3">
																		<button
																			class="btn btn-error btn-xs"
																			on:click={() => confirmRemoveMember(member)}
																		>
																			ลบ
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
							{#if memberToRemove.sport && currentPage === 'sports'}
								• {memberToRemove.sport} • {memberToRemove.type === 'junior'
									? 'รุ่นเยาว์'
									: memberToRemove.type === 'senior'
										? 'รุ่นอาวุโส'
										: memberToRemove.type === 'female'
											? 'หญิง'
											: memberToRemove.type === 'mix'
												? 'ผสม'
												: memberToRemove.type === 'm1_6'
													? 'ม.1-6'
													: memberToRemove.type}
							{/if}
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
				<h2 class="mb-4 text-center text-2xl font-bold">รายชื่อนักกีฬา</h2>
				<div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
					{#each colors as color}
						<a
							href="/dashboard/headsports/{color.id}"
							class="btn btn-lg h-auto flex-col space-y-2 border-none p-6 text-white {color.bgClass} {color.hoverClass}"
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
						</a>
					{/each}
				</div>
			</div>

			<div class="mb-4 grid grid-cols-1 gap-8 lg:grid-cols-2">
				<ScoreManagement />
				<div class="space-y-4">
					<MemberManagement />
					<div class="grid grid-cols-2 gap-4">
						<NavigateButton
							icon={scoreManagementIcon}
							name="ตารางแข่งกีฬา"
							href="admin/matchmaking"
							disabled={false}
						></NavigateButton>
						<NavigateButton
							icon={downloadIcon}
							name="ดาวน์โหลด"
							href="admin/download"
							disabled={false}
						></NavigateButton>
					</div>
				</div>
			</div>
		</div>
	</div>

	<!-- <SportOverview matches={data.matches} /> -->
	<!-- <SportSchedule />
	<EventSchedule /> -->
{/if}

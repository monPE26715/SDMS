<script lang="ts">
import { t } from '$lib/i18n';
import { slide } from 'svelte/transition';
import { goto } from '$app/navigation';
import { page } from '$app/stores';
import type { PageData } from './$types';

const { data }: { data: PageData } = $props();

const colorParam = data.color;

// ===== TYPES =====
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

// ===== STATE =====
type PageType =
    | 'main'
    | 'head_circle'
    | 'sports'
    | 'parades'
    | 'standcheers'
    | 'hospitality'
    | 'finance';
let currentPage = $state<PageType>('main');
let currentSportsPage = $state<'athletes' | 'sport_heads'>('athletes');

// Color definitions
const colors = [
    { id: 'red', name: 'สีแดง', bgClass: 'bg-red-500', hoverClass: 'hover:bg-red-600' },
    { id: 'green', name: 'สีเขียว', bgClass: 'bg-green-500', hoverClass: 'hover:bg-green-600' },
    { id: 'blue', name: 'สีน้ำเงิน', bgClass: 'bg-blue-500', hoverClass: 'hover:bg-blue-600' },
    { id: 'pink', name: 'สีชมพู', bgClass: 'bg-pink-500', hoverClass: 'hover:bg-pink-600' },
    { id: 'purple', name: 'สีม่วง', bgClass: 'bg-purple-500', hoverClass: 'hover:bg-purple-600' },
    {
        id: 'yellow',
        name: 'สีเหลือง',
        bgClass: 'bg-yellow-500',
        hoverClass: 'hover:bg-yellow-600'
    }
] as const;

const currentColor = colors.find((c) => c.id === colorParam);

// Member state - complete structure matching admin
let colorState = $state({
    headCircleMembers: [] as Member[],
    sportsMembers: [] as Member[],
    paradesHelpers: [] as Member[],
    paradesStaff: [] as Member[],
    paradesMembers: [] as Member[],
    standcheersHelpers: [] as Member[],
    standcheersStaff: [] as Member[],
    standcheersMembers: [] as Member[],
    memberCheerleaders: [] as Member[],
    hospitalityHelpers: [] as Member[],
    hospitalityStaff: [] as Member[],
    selectedParadesType: 'helpers' as 'helpers' | 'parades_staff' | 'parades_members',
    selectedStandcheersType: 'helpers' as 'helpers' | 'standcheers_staff' | 'standcheers_members' | 'member_cheerleaders',
    selectedHospitalityType: 'helpers' as 'helpers' | 'hospitality_staff'
});

// Positions
const headCirclePositions = [
    'หัวหน้ากีฬา',
    'หัวหน้าพาเหรด',
    'หัวหน้าสแตนเชียร์',
    'หัวหน้าปฏิคม',
    'หัวหน้าเชียร์ลีดเดอร์',
    'หัวหน้างานทะเบียน'
];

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

// Form state
let showAddForm = $state(false);
let searchQuery = $state('');
let searchResults = $state<SearchResult[]>([]);
let currentSectionToAdd = $state('');
let isSearching = $state(false);
let showRemoveConfirm = $state(false);
let memberToRemove = $state<Member | null>(null);
let selectedSportFilter = $state('all');
let selectedTypeFilter = $state('all');
let selectedSportHeadToAdd = $state<string>('');

// Mock database
const mockDatabase = [
    {
        id: '1',
        fullName: 'สมชาย ใจดี',
        studentId: 'STD001',
        class: '10A',
        classNumber: '01',
        type: 'junior',
        email: 'somchai.jaidee@school.ac.th'
    },
    {
        id: '2',
        fullName: 'สมหญิง รักเรียน',
        studentId: 'STD002',
        class: '11B',
        classNumber: '12',
        type: 'senior',
        email: 'somying.rakrian@school.ac.th'
    },
    {
        id: '3',
        fullName: 'ประยุทธ์ มั่นคง',
        studentId: 'STD003',
        class: '12A',
        classNumber: '05',
        type: 'senior',
        email: 'prayut.mankhong@school.ac.th'
    },
    {
        id: '4',
        fullName: 'นภา สวยงาม',
        studentId: 'STD004',
        class: '10C',
        classNumber: '08',
        type: 'junior',
        email: 'napa.suayngam@school.ac.th'
    },
    {
        id: '5',
        fullName: 'วิชัย กล้าหาญ',
        studentId: 'STD005',
        class: '11A',
        classNumber: '15',
        type: 'senior',
        email: 'wichai.klahan@school.ac.th'
    },
    {
        id: '6',
        fullName: 'อลิส คูเปอร์',
        studentId: 'STD006',
        class: '9A',
        classNumber: '05',
        type: 'junior',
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
    }
];

// ===== DERIVED STATE =====
let currentList = $derived(getCurrentList());

let availableTypesForSport = $derived(getAvailableTypes(selectedSportFilter));

let currentSportLimit = $derived(getCurrentSportLimit());

let filteredSportsMembers = $derived(
    colorState.sportsMembers.filter((m) => {
        if (m.type === 'head') return false;
        const matchesType = selectedTypeFilter === 'all' || m.type === selectedTypeFilter;
        const matchesSport = selectedSportFilter === 'all' || m.sport === selectedSportFilter;
        return matchesType && matchesSport;
    })
);

let isSportLimitReached = $derived(
    selectedSportFilter !== 'all' &&
        selectedTypeFilter !== 'all' &&
        colorState.sportsMembers.filter(
            (m) =>
                m.sport === selectedSportFilter && m.type === selectedTypeFilter && m.type !== 'head'
        ).length >= currentSportLimit
);

// ===== FUNCTIONS =====
function getCurrentList(): Member[] {
    switch (currentPage) {
        case 'main':
        case 'head_circle':
        case 'finance':
            return colorState.headCircleMembers;
        case 'sports':
            return colorState.sportsMembers;
        case 'parades':
            return colorState.paradesMembers;
        case 'standcheers':
            return colorState.standcheersMembers;
        case 'hospitality':
            return colorState.hospitalityHelpers;
        default:
            return [];
    }
}

function getMemberBySport(sport: string): Member | null {
    return currentList.find((m) => m.sport === sport) || null;
}

function getAvailableTypes(sport: string): string[] {
    if (sport === 'all') {
        return ['all', 'junior', 'senior', 'female', 'mix', 'm1_6', 'events'];
    }
    if (sport === 'บาสเกตบอล 3x3') return ['m1_6', 'female'];
    if (sport === 'วอลเลย์บอล') return ['junior', 'senior', 'female'];
    if (sport === 'แชร์บอล') return ['female'];
    if (sport === 'อีสปอร์ต') return ['junior', 'mix'];
    if (sport === 'วิ่ง') return ['events'];
    return ['junior', 'senior'];
}

function getCurrentSportLimit(): number {
    if (selectedSportFilter === 'all' || selectedTypeFilter === 'all') return 0;
    return sportLimits[selectedSportFilter]?.[selectedTypeFilter] || 0;
}

function goToPage(page: PageType) {
    currentPage = page;
    showAddForm = false;
    searchQuery = '';
    searchResults = [];
    currentSectionToAdd = '';
    if (page === 'sports') {
        currentSportsPage = 'athletes';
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

    if (currentPage === 'head_circle' || currentPage === 'finance' || currentPage === 'main') {
        newMember.sport = currentSectionToAdd;
        colorState.headCircleMembers = [
            ...colorState.headCircleMembers.filter((m) => m.sport !== currentSectionToAdd),
            newMember
        ];
    } else if (currentPage === 'sports' && currentSportsPage === 'sport_heads') {
        if (selectedSportHeadToAdd) {
            newMember.sport = selectedSportHeadToAdd;
            newMember.type = 'head';
            colorState.sportsMembers = [
                ...colorState.sportsMembers.filter(
                    (m) => m.sport !== selectedSportHeadToAdd || m.type !== 'head'
                ),
                newMember
            ];
        }
    } else if (currentPage === 'sports' && searchResult.sport) {
        newMember.sport = searchResult.sport;
        newMember.type = searchResult.type;
        colorState.sportsMembers = [...colorState.sportsMembers, newMember];
    } else if (currentPage === 'parades') {
        colorState.paradesMembers = [...colorState.paradesMembers, newMember];
    } else if (currentPage === 'standcheers') {
        colorState.standcheersMembers = [...colorState.standcheersMembers, newMember];
    } else if (currentPage === 'hospitality') {
        colorState.hospitalityHelpers = [...colorState.hospitalityHelpers, newMember];
    }

    searchResults = searchResults.map((result) =>
        result.id === searchResult.id ? { ...result, isAlreadyMember: true } : result
    );

    showAddForm = false;
    currentSectionToAdd = '';
    selectedSportHeadToAdd = '';
    searchQuery = '';
    searchResults = [];
}

function addMemberToSport(searchResult: SearchResult) {
    if (selectedSportFilter === 'all' || selectedTypeFilter === 'all') return;
    if (isSportLimitReached) return;

    const newMember: Member = {
        id: searchResult.id,
        fullName: searchResult.fullName,
        studentId: searchResult.studentId,
        class: searchResult.class,
        classNumber: searchResult.classNumber,
        type: selectedTypeFilter,
        sport: selectedSportFilter
    };

    colorState.sportsMembers = [...colorState.sportsMembers, newMember];

    searchResults = searchResults.map((result) =>
        result.id === searchResult.id ? { ...result, isAlreadyMember: true } : result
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

    if (currentPage === 'head_circle' || currentPage === 'finance' || currentPage === 'main') {
        colorState.headCircleMembers = colorState.headCircleMembers.filter(
            (m) => m.id !== memberIdToRemove
        );
    } else if (currentPage === 'sports') {
        colorState.sportsMembers = colorState.sportsMembers.filter((m) => m.id !== memberIdToRemove);
    } else if (currentPage === 'parades') {
        colorState.paradesMembers = colorState.paradesMembers.filter((m) => m.id !== memberIdToRemove);
    } else if (currentPage === 'standcheers') {
        colorState.standcheersMembers = colorState.standcheersMembers.filter(
            (m) => m.id !== memberIdToRemove
        );
    } else if (currentPage === 'hospitality') {
        colorState.hospitalityHelpers = colorState.hospitalityHelpers.filter(
            (m) => m.id !== memberIdToRemove
        );
    }

    searchResults = searchResults.map((result) =>
        result.id === memberIdToRemove ? { ...result, isAlreadyMember: false } : result
    );

    showRemoveConfirm = false;
    memberToRemove = null;
}

function toggleAddForm(sectionKey?: string) {
    if (currentPage === 'head_circle' || currentPage === 'finance' || currentPage === 'main') {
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
            showAddForm = !showAddForm;
            if (!showAddForm) {
                searchQuery = '';
                searchResults = [];
            }
        }
    } else {
        showAddForm = !showAddForm;
        if (!showAddForm) {
            searchQuery = '';
            searchResults = [];
        }
    }
}

// Auto-search effect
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

<div class="bg-base-200 min-h-screen p-2 sm:p-4">
    <div class="mx-auto max-w-full">
        <!-- Page Header -->
        <div class="{currentColor?.bgClass || 'bg-primary'} text-white mb-4 rounded-lg p-4 shadow-lg sm:p-6">
            <div class="mx-auto max-w-6xl">
                <div class="text-center">
                    <h1 class="mb-2 text-2xl font-bold sm:text-3xl">
                        {#if currentPage === 'main'}
                            {currentColor ? currentColor.name : 'แดชบอร์ดหัวหน้าสี'} - {$t('headmaster.title')}
                        {:else if currentPage === 'head_circle'}
                            {currentColor ? currentColor.name : 'แดชบอร์ดหัวหน้าสี'} - {$t('headmaster.head_circle_selection')}
                        {:else if currentPage === 'sports'}
                            {currentColor ? currentColor.name : 'แดชบอร์ดหัวหน้าสี'} - {$t('headmaster.sports_management')}
                        {:else if currentPage === 'parades'}
                            {currentColor ? currentColor.name : 'แดชบอร์ดหัวหน้าสี'} - {$t('headmaster.parades_management')}
                        {:else if currentPage === 'standcheers'}
                            {currentColor ? currentColor.name : 'แดชบอร์ดหัวหน้าสี'} - {$t('headmaster.standcheers_management')}
                        {:else if currentPage === 'hospitality'}
                            {currentColor ? currentColor.name : 'แดชบอร์ดหัวหน้าสี'} - {$t('headmaster.hospitality_management')}
                        {:else if currentPage === 'finance'}
                            {currentColor ? currentColor.name : 'แดชบอร์ดหัวหน้าสี'} - การเงิน
                        {/if}
                    </h1>
                </div>
            </div>
        </div>

        <div class="mx-auto max-w-6xl">
            <!-- Back Button (shown when not on main page) -->
            {#if currentPage !== 'main'}
                <div class="mb-4">
                    <button class="btn btn-ghost" onclick={() => currentPage = 'main'}>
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
                        กลับ
                    </button>
                </div>
            {/if}

            <!-- 6-grid main actions -->
            {#if currentPage === 'main'}
                <div class="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mb-6">
                <button class="btn btn-primary btn-lg h-auto flex-col space-y-2 p-6" onclick={() => goToPage('head_circle')}>
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    <span class="text-center text-sm font-medium">วงหัวหน้า</span>
                </button>

                <button class="btn btn-secondary btn-lg h-auto flex-col space-y-2 p-6" onclick={() => goToPage('sports')}>
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
                    </svg>
                    <span class="text-center text-sm font-medium">การจัดการกีฬา</span>
                </button>

                <button class="btn btn-accent btn-lg h-auto flex-col space-y-2 p-6" onclick={() => goToPage('parades')}>
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"/>
                    </svg>
                    <span class="text-center text-sm font-medium">การจัดการขบวนพาเหรด</span>
                </button>

                <button class="btn btn-warning btn-lg h-auto flex-col space-y-2 p-6" onclick={() => goToPage('standcheers')}>
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m4 0H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2z"/>
                    </svg>
                    <span class="text-center text-sm font-medium">การจัดการสแตนด์เชียร์</span>
                </button>

                <button class="btn btn-info btn-lg h-auto flex-col space-y-2 p-6" onclick={() => goToPage('hospitality')}>
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"/>
                    </svg>
                    <span class="text-center text-sm font-medium">การจัดการเชียร์ลีดเดอร์</span>
                </button>

                <button class="btn btn-success btn-lg h-auto flex-col space-y-2 p-6" onclick={() => goToPage('finance')}>
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"/>
                    </svg>
                    <span class="text-center text-sm font-medium">การเงิน</span>
                </button>
            </div>
        {/if}

        <!-- HEAD CIRCLE -->
        {#if currentPage === 'head_circle'}
            <div class="space-y-4">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {#each headCirclePositions as position}
                        {@const member = getMemberBySport(position)}
                        <div class="card bg-base-100 shadow-lg">
                            <div class="card-body p-4 sm:p-6">
                                <div class="mb-4 flex items-center justify-between">
                                    <h3 class="text-lg font-semibold">{position}</h3>
                                    {#if !member}
                                        <button class="btn btn-primary btn-sm" onclick={() => toggleAddForm(position)}>
                                            {showAddForm && currentSectionToAdd === position ? 'ยกเลิก' : 'เพิ่มสมาชิก'}
                                        </button>
                                    {/if}
                                </div>

                                {#if !member}
                                    {#if showAddForm && currentSectionToAdd === position}
                                        <!-- Search Form -->
                                        <div class="rounded-lg bg-base-200/50 p-3" transition:slide={{ duration: 300 }}>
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
                                                        <div class="flex items-center justify-between rounded-lg bg-base-100 p-2">
                                                            <div class="flex-1">
                                                                <p class="text-xs font-semibold">{result.fullName}</p>
                                                                <p class="text-xs opacity-60">
                                                                    {result.studentId} • {result.class} • #{result.classNumber}
                                                                </p>
                                                            </div>
                                                            {#if result.isAlreadyMember}
                                                                <span class="badge badge-success badge-xs">เป็นสมาชิกแล้ว</span>
                                                            {:else}
                                                                <button class="btn btn-primary btn-xs" onclick={() => addMemberFromSearch(result)}>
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
                                            <div class="bg-base-200 mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full">
                                                <svg xmlns="http://www.w3.org/2000/svg" class="text-base-content/40 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"/>
                                                </svg>
                                            </div>
                                            <p class="text-base-content/60 text-sm">ไม่มี{position}ที่ได้รับมอบหมาย</p>
                                        </div>
                                    {/if}
                                {:else}
                                    <!-- Member Details Card -->
                                    <div class="space-y-4">
                                        <div class="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-4 border border-slate-700 shadow-lg">
                                            <!-- Profile Picture and Info -->
                                            <div class="flex items-start gap-3 mb-3">
                                                <div class="avatar placeholder flex-shrink-0">
                                                    <div class="bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-full w-12 h-12">
                                                        <span class="text-lg font-bold">{member.fullName.charAt(0)}</span>
                                                    </div>
                                                </div>
                                                
                                                <div class="flex-1 min-w-0">
                                                    <h4 class="text-base font-bold text-white truncate">{member.fullName}</h4>
                                                    <p class="text-slate-400 text-xs truncate">{mockDatabase.find(m => m.id === member.id)?.email || 'ไม่มีอีเมล'}</p>
                                                </div>
                                                
                                                <button
                                                    class="btn btn-error btn-xs"
                                                    onclick={() => confirmRemoveMember(member)}
                                                >
                                                    ลบ
                                                </button>
                                            </div>
                                            
                                            <!-- Info Display -->
                                            <div class="grid grid-cols-3 gap-2 text-xs">
                                                <div>
                                                    <p class="text-slate-400 mb-0.5">รหัสนักเรียน</p>
                                                    <p class="text-white font-semibold">{member.studentId}</p>
                                                </div>
                                                <div>
                                                    <p class="text-slate-400 mb-0.5">ชั้นเรียน</p>
                                                    <p class="text-white font-semibold">{member.class}</p>
                                                </div>
                                                <div>
                                                    <p class="text-slate-400 mb-0.5">เลขที่</p>
                                                    <p class="text-white font-semibold">#{member.classNumber}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                {/if}
                            </div>
                        </div>
                    {/each}
                </div>
            </div>
        {/if}

        <!-- SPORTS -->
        {#if currentPage === 'sports'}
            <div class="space-y-4">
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
                    <!-- Athletes List Section -->
                    <!-- Controls Card -->
                    <div class="card bg-base-100 mb-4 shadow-lg">
                        <div class="card-body p-4 sm:p-6">
                            <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
                                    <!-- Sport Filter -->
                                    <div class="form-control">
                                        <label class="label">
                                            <span class="label-text text-xs font-medium">กีฬา</span>
                                        </label>
                                        <select class="select select-bordered select-sm sm:select-md w-full sm:w-auto" bind:value={selectedSportFilter}>
                                            <option value="all">ทุกกีฬา</option>
                                            {#each availableSports as sport}
                                                <option value={sport}>{sport}</option>
                                            {/each}
                                        </select>
                                    </div>

                                    <!-- Type Filter -->
                                    <div class="form-control">
                                        <label class="label">
                                            <span class="label-text text-xs font-medium">ประเภท</span>
                                        </label>
                                        <select class="select select-bordered select-sm sm:select-md w-full sm:w-auto" bind:value={selectedTypeFilter}>
                                            {#each availableTypesForSport as type}
                                                <option value={type}>
                                                    {type === 'all' ? 'ทุกประเภท' : type === 'junior' ? 'รุ่นเยาว์' : type === 'senior' ? 'รุ่นอาวุโส' : type === 'female' ? 'หญิง' : type === 'mix' ? 'ผสม' : type === 'm1_6' ? 'ม.1-6' : type === 'events' ? 'เหตุการณ์' : type}
                                                </option>
                                            {/each}
                                        </select>
                                    </div>
                                </div>

                                <button
                                    class="btn btn-primary btn-sm sm:btn-md"
                                    class:btn-disabled={isSportLimitReached || selectedSportFilter === 'all'}
                                    onclick={() => toggleAddForm()}
                                >
                                    {showAddForm ? 'ยกเลิก' : 'เพิ่มสมาชิก'}
                                </button>
                            </div>

                            {#if isSportLimitReached}
                                <div class="alert alert-warning mt-4">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.728-.833-2.498 0L3.316 16.5c-.77.833.192 2.5 1.732 2.5z"/>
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
                                    <label class="label">
                                        <span class="label-text text-sm">ค้นหาสมาชิก</span>
                                    </label>
                                    <div class="relative">
                                        <input
                                            type="text"
                                            placeholder="ค้นหาด้วยชื่อ, รหัส, ห้องเรียน, อีเมล"
                                            class="input input-bordered w-full pr-12"
                                            bind:value={searchQuery}
                                        />
                                        <div class="absolute inset-y-0 right-0 flex items-center pr-4">
                                            {#if isSearching}
                                                <span class="loading loading-spinner loading-sm"></span>
                                            {:else}
                                                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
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
                                                <div class="bg-base-50 hover:bg-base-100 flex items-center justify-between rounded-lg p-3 transition-colors">
                                                    <div class="flex-1">
                                                        <div class="text-sm font-medium">{result.fullName}</div>
                                                        <div class="mt-1 text-xs opacity-70">
                                                            ID: {result.studentId} • ห้องเรียน: {result.class} • #{result.classNumber}
                                                        </div>
                                                    </div>
                                                    <button
                                                        class="btn btn-success btn-xs"
                                                        class:btn-disabled={result.isAlreadyMember}
                                                        onclick={() => addMemberFromSearch(result)}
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
                            <div class="mb-4 flex items-center justify-between">
                                <h3 class="text-lg font-semibold">
                                    {#if selectedSportFilter === 'all'}
                                        {selectedTypeFilter === 'all' ? 'สรุปทุกกีฬา' : `ทั้งหมด ${selectedTypeFilter === 'junior' ? 'รุ่นเยาว์' : selectedTypeFilter === 'senior' ? 'รุ่นอาวุโส' : selectedTypeFilter === 'female' ? 'หญิง' : selectedTypeFilter === 'mix' ? 'ผสม' : selectedTypeFilter === 'm1_6' ? 'ม.1-6' : selectedTypeFilter} สมาชิก (${filteredSportsMembers.length})`}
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
                                        <div class="badge" class:badge-error={isAtLimit} class:badge-warning={isNearLimit && !isAtLimit} class:badge-info={!isNearLimit}>
                                            {currentCount}/{limit}
                                        </div>
                                    </div>
                                {/if}
                            </div>

                            {#if selectedSportFilter === 'all'}
                                <!-- Sports Summary Dashboard -->
                                <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                    {#each availableSports as sport}
                                        {@const sportMembers = colorState.sportsMembers.filter((m) => m.sport === sport && m.type !== 'head')}
                                        {@const sportLimitTotal = sportLimits[sport] ? Object.values(sportLimits[sport]).reduce((sum, limit) => sum + limit, 0) : 0}
                                        {@const fillPercentage = sportLimitTotal > 0 ? (sportMembers.length / sportLimitTotal) * 100 : 0}

                                        <div class="from-primary/5 to-primary/10 border-primary/20 rounded-lg border bg-gradient-to-r p-4 transition-all duration-300 hover:shadow-lg">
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
                                                <div class="bg-primary h-full rounded-full transition-all duration-300" style="width: {fillPercentage}%"></div>
                                            </div>

                                            <!-- Type breakdown for this sport -->
                                            {#if sportLimits[sport]}
                                                <div class="space-y-1">
                                                    {#each Object.entries(sportLimits[sport]) as [type, limit]}
                                                        {@const typeCount = sportMembers.filter((m) => m.type === type).length}
                                                        <div class="flex justify-between text-xs">
                                                            <span class="opacity-70">
                                                                {type === 'junior' ? 'รุ่นเยาว์' : type === 'senior' ? 'รุ่นอาวุโส' : type === 'female' ? 'หญิง' : type === 'mix' ? 'ผสม' : type === 'm1_6' ? 'ม.1-6' : type === 'events' ? 'เหตุการณ์' : type}
                                                            </span>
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
                                    <div class="bg-base-200 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
                                        <svg xmlns="http://www.w3.org/2000/svg" class="text-base-content/40 h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"/>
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
                                <div class="w-full">
                                    <!-- Table View -->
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
                                                    <tr class="hover:bg-base-200/50 border-base-300" transition:slide={{ duration: 300 }}>
                                                        <td class="py-3 text-sm font-medium">{member.fullName}</td>
                                                        <td class="py-3 text-sm">{member.studentId}</td>
                                                        <td class="py-3 text-sm">{member.class}</td>
                                                        <td class="py-3 text-sm">#{member.classNumber}</td>
                                                        <td class="py-3">
                                                            <div class="badge badge-primary badge-xs">{member.sport}</div>
                                                        </td>
                                                        <td class="py-3">
                                                            <div class="badge badge-outline badge-xs">
                                                                {member.type === 'junior' ? 'รุ่นเยาว์' : member.type === 'senior' ? 'รุ่นอาวุโส' : member.type === 'female' ? 'หญิง' : member.type === 'mix' ? 'ผสม' : member.type === 'm1_6' ? 'ม.1-6' : member.type}
                                                            </div>
                                                        </td>
                                                        <td class="py-3">
                                                            <button class="btn btn-error btn-xs" onclick={() => confirmRemoveMember(member)}>
                                                                ลบ
                                                            </button>
                                                        </td>
                                                    </tr>
                                                {/each}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            {/if}
                        </div>
                    </div>
                {:else}
                    <!-- Sport Heads Section -->
                    <div class="card bg-base-100 shadow-lg">
                        <div class="card-body p-4 sm:p-6">
                            <h3 class="text-lg font-semibold mb-4">หัวหน้ากีฬาต่างๆ</h3>
                            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                {#each availableSports as sport}
                                    {@const member = colorState.sportsMembers.find((m) => m.sport === sport && m.type === 'head')}
                                    <div class="card bg-base-100 border shadow-sm">
                                        <div class="card-body p-4">
                                            <div class="mb-3 flex items-center justify-between">
                                                <h4 class="text-base font-semibold">หัวหน้า{sport}</h4>
                                                {#if !member}
                                                    <button
                                                        class="btn btn-primary btn-xs"
                                                        onclick={() => {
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
                                                    <div class="mt-3 rounded-lg bg-base-200/50 p-3" transition:slide={{ duration: 300 }}>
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
                                                                    <div class="flex items-center justify-between rounded-lg bg-base-100 p-2">
                                                                        <div class="flex-1">
                                                                            <p class="text-xs font-semibold">{result.fullName}</p>
                                                                            <p class="text-xs opacity-60">
                                                                                {result.studentId} • {result.class} • #{result.classNumber}
                                                                            </p>
                                                                        </div>
                                                                        {#if result.isAlreadyMember}
                                                                            <span class="badge badge-success badge-xs">เป็นสมาชิกแล้ว</span>
                                                                        {:else}
                                                                            <button class="btn btn-primary btn-xs" onclick={() => addMemberFromSearch(result)}>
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
                                                        <div class="bg-base-200 mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full">
                                                            <svg xmlns="http://www.w3.org/2000/svg" class="text-base-content/40 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"/>
                                                            </svg>
                                                        </div>
                                                        <p class="text-base-content/60 text-xs">ยังไม่มีหัวหน้า</p>
                                                    </div>
                                                {/if}
                                            {:else}
                                                <!-- Member Details Card -->
                                                <div class="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-4 border border-slate-700 shadow-lg">
                                                    <!-- Profile Picture and Info -->
                                                    <div class="flex items-start gap-3 mb-3">
                                                        <div class="avatar placeholder flex-shrink-0">
                                                            <div class="bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-full w-12 h-12">
                                                                <span class="text-lg font-bold">{member.fullName.charAt(0)}</span>
                                                            </div>
                                                        </div>
                                                        
                                                        <div class="flex-1 min-w-0">
                                                            <h4 class="text-base font-bold text-white truncate">{member.fullName}</h4>
                                                            <p class="text-slate-400 text-xs truncate">{mockDatabase.find(m => m.id === member.id)?.email || 'ไม่มีอีเมล'}</p>
                                                        </div>
                                                        
                                                        <button
                                                            class="btn btn-error btn-xs"
                                                            onclick={() => confirmRemoveMember(member)}
                                                        >
                                                            ลบ
                                                        </button>
                                                    </div>
                                                    
                                                    <!-- Info Display -->
                                                    <div class="grid grid-cols-3 gap-2 text-xs">
                                                        <div>
                                                            <p class="text-slate-400 mb-0.5">รหัสนักเรียน</p>
                                                            <p class="text-white font-semibold">{member.studentId}</p>
                                                        </div>
                                                        <div>
                                                            <p class="text-slate-400 mb-0.5">ชั้นเรียน</p>
                                                            <p class="text-white font-semibold">{member.class}</p>
                                                        </div>
                                                        <div>
                                                            <p class="text-slate-400 mb-0.5">เลขที่</p>
                                                            <p class="text-white font-semibold">#{member.classNumber}</p>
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
            </div>
        {/if}

        <!-- PARADES / STANDCHEERS / HOSPITALITY (same layout) -->
        {#if currentPage === 'parades' || currentPage === 'standcheers' || currentPage === 'hospitality'}
            {@const list = currentPage === 'parades' ? colorState.paradesMembers : currentPage === 'standcheers' ? colorState.standcheersMembers : colorState.hospitalityHelpers}
            {@const title = currentPage === 'parades' ? 'ขบวนพาเหรด' : currentPage === 'standcheers' ? 'สแตนด์เชียร์' : 'เชียร์ลีดเดอร์'}
            
            <!-- Header Card -->
            <div class="card bg-base-100 mb-4 shadow-lg">
                <div class="card-body p-4 sm:p-6">
                    <div class="flex items-center justify-between">
                        <h3 class="text-lg font-semibold">{title} - สมาชิก ({list.length})</h3>
                        <button class="btn btn-primary btn-sm" onclick={() => toggleAddForm(currentPage)}>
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
                            <label class="label">
                                <span class="label-text text-sm">ค้นหาสมาชิก</span>
                            </label>
                            <div class="relative">
                                <input
                                    type="text"
                                    placeholder="ค้นหาด้วยชื่อ, รหัส, ห้องเรียน, อีเมล..."
                                    class="input input-bordered w-full pr-12"
                                    bind:value={searchQuery}
                                />
                                <div class="absolute inset-y-0 right-0 flex items-center pr-4">
                                    {#if isSearching}
                                        <span class="loading loading-spinner loading-sm"></span>
                                    {:else}
                                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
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
                                        <div class="bg-base-50 hover:bg-base-100 flex items-center justify-between rounded-lg p-3 transition-colors">
                                            <div class="flex-1">
                                                <div class="text-sm font-medium">{result.fullName}</div>
                                                <div class="mt-1 text-xs opacity-70">
                                                    ID: {result.studentId} • ห้องเรียน: {result.class} • #{result.classNumber}
                                                </div>
                                            </div>
                                            <button
                                                class="btn btn-success btn-xs"
                                                class:btn-disabled={result.isAlreadyMember}
                                                onclick={() => addMemberFromSearch(result)}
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
                    {#if list.length === 0}
                        <div class="py-12 text-center">
                            <div class="bg-base-200 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
                                <svg xmlns="http://www.w3.org/2000/svg" class="text-base-content/40 h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"/>
                                </svg>
                            </div>
                            <p class="text-base-content/60 text-sm sm:text-base">ยังไม่มีสมาชิก</p>
                        </div>
                    {:else}
                        <div class="w-full">
                            <!-- Table View -->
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
                                        {#each list as member (member.id)}
                                            <tr class="hover:bg-base-200/50 border-base-300" transition:slide={{ duration: 300 }}>
                                                <td class="py-3 text-sm font-medium">{member.fullName}</td>
                                                <td class="py-3 text-sm">{member.studentId}</td>
                                                <td class="py-3 text-sm">{member.class}</td>
                                                <td class="py-3 text-sm">#{member.classNumber}</td>
                                                <td class="py-3">
                                                    <button class="btn btn-error btn-xs" onclick={() => confirmRemoveMember(member)}>
                                                        ลบ
                                                    </button>
                                                </td>
                                            </tr>
                                        {/each}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    {/if}
                </div>
            </div>
        {/if}

        <!-- FINANCE -->
        {#if currentPage === 'finance'}
            {@const treasurer = getMemberBySport('การเงิน')}
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div class="card bg-base-100 shadow-lg">
                    <div class="card-body p-4 sm:p-6">
                        <div class="mb-4 flex items-center justify-between">
                            <h3 class="text-lg font-semibold">เหรัญญิก</h3>
                            {#if !treasurer}
                                <button class="btn btn-primary btn-sm" onclick={() => toggleAddForm('การเงิน')}>
                                    {showAddForm && currentSectionToAdd === 'การเงิน' ? 'ยกเลิก' : 'เพิ่มสมาชิก'}
                                </button>
                            {/if}
                        </div>

                        {#if !treasurer}
                            {#if showAddForm && currentSectionToAdd === 'การเงิน'}
                                <!-- Search Form -->
                                <div class="rounded-lg bg-base-200/50 p-3" transition:slide={{ duration: 300 }}>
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
                                                <div class="flex items-center justify-between rounded-lg bg-base-100 p-2">
                                                    <div class="flex-1">
                                                        <p class="text-xs font-semibold">{result.fullName}</p>
                                                        <p class="text-xs opacity-60">
                                                            {result.studentId} • {result.class} • #{result.classNumber}
                                                        </p>
                                                    </div>
                                                    {#if result.isAlreadyMember}
                                                        <span class="badge badge-success badge-xs">เป็นสมาชิกแล้ว</span>
                                                    {:else}
                                                        <button class="btn btn-primary btn-xs" onclick={() => addMemberFromSearch(result)}>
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
                                    <div class="bg-base-200 mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full">
                                        <svg xmlns="http://www.w3.org/2000/svg" class="text-base-content/40 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"/>
                                        </svg>
                                    </div>
                                    <p class="text-base-content/60 text-sm">ไม่มีเหรัญญิกที่ได้รับมอบหมาย</p>
                                </div>
                            {/if}
                        {:else}
                            <!-- Member Details Card -->
                            <div class="space-y-4">
                                <div class="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-4 border border-slate-700 shadow-lg">
                                    <!-- Profile Picture and Info -->
                                    <div class="flex items-start gap-3 mb-3">
                                        <div class="avatar placeholder flex-shrink-0">
                                            <div class="bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-full w-12 h-12">
                                                <span class="text-lg font-bold">{treasurer.fullName.charAt(0)}</span>
                                            </div>
                                        </div>
                                        
                                        <div class="flex-1 min-w-0">
                                            <h4 class="text-base font-bold text-white truncate">{treasurer.fullName}</h4>
                                            <p class="text-slate-400 text-xs truncate">{mockDatabase.find(m => m.id === treasurer.id)?.email || 'ไม่มีอีเมล'}</p>
                                        </div>
                                        
                                        <button
                                            class="btn btn-error btn-xs"
                                            onclick={() => confirmRemoveMember(treasurer)}
                                        >
                                            ลบ
                                        </button>
                                    </div>
                                    
                                    <!-- Info Display -->
                                    <div class="grid grid-cols-3 gap-2 text-xs">
                                        <div>
                                            <p class="text-slate-400 mb-0.5">รหัสนักเรียน</p>
                                            <p class="text-white font-semibold">{treasurer.studentId}</p>
                                        </div>
                                        <div>
                                            <p class="text-slate-400 mb-0.5">ชั้นเรียน</p>
                                            <p class="text-white font-semibold">{treasurer.class}</p>
                                        </div>
                                        <div>
                                            <p class="text-slate-400 mb-0.5">เลขที่</p>
                                            <p class="text-white font-semibold">#{treasurer.classNumber}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        {/if}
                    </div>
                </div>
            </div>
        {/if}

        <!-- Remove confirm modal -->
        {#if showRemoveConfirm}
            <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <div class="bg-base-100 p-6 rounded shadow-lg w-full max-w-md">
                    <h3 class="font-semibold mb-3">ยืนยันการลบ</h3>
                    <p class="text-sm text-muted-foreground mb-4">คุณแน่ใจที่จะลบสมาชิกนี้?</p>
                    <div class="flex justify-end gap-2">
                        <button class="btn btn-ghost" onclick={() => (showRemoveConfirm = false)}>ยกเลิก</button>
                        <button class="btn btn-danger" onclick={() => removeMember()}>ลบ</button>
                    </div>
                </div>
            </div>
        {/if}
        </div> <!-- Close max-w-6xl -->
    </div>
</div>
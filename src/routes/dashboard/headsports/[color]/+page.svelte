<script lang="ts">
import { t } from '$lib/i18n';
import { slide } from 'svelte/transition';
import { goto } from '$app/navigation';
import type { PageData } from './$types';
import type { Models } from 'node-appwrite';
import { addMemberToSportStorage, removeMemberFromSportStorage } from '$lib/utils';
import { enhance } from '$app/forms';

const { data }: { data: PageData } = $props();

const colorParam = data.color;
const availableUsers = data.availableUsers as Models.User<Models.Preferences>[];
const totalUsers = data.totalUsers;

// Load data from database
const availableSports = data.availableSports || [];
const sportLimits: Record<string, Record<string, number>> = data.sportLimits || {};
const sportThaiName: Record<string, string> = data.sportThaiName || {};
const typeThaiName: Record<string, string> = data.typeThaiName || {};
const sportHeads = data.sportHeads || [];

// ===== TYPES =====
interface Member {
    $id?: string;
    id: string;
    fullName: string;
    studentId: string;
    class: string;
    classNumber: string;
    type: string;
    sport?: string;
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

// Member state - Initialize from database
let colorState = $state({
    sportsMembers: (data.existingMembers || []) as Member[]
});

// Search state
let searchQuery = $state('');
let searchResults = $state<SearchResult[]>([]);
let isSearching = $state(false);
let showAddForm = $state(false);
let currentSectionToAdd = $state('');
let selectedSportHeadToAdd = $state('');

// Sport filters
let selectedSportFilter = $state<string>('all');
let selectedTypeFilter = $state<string>('all');

// Remove modal state
let showRemoveConfirm = $state(false);
let memberToRemove = $state<Member | null>(null);

// ===== DERIVED STATE =====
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
// Helper function to get Thai name for sport
function getSportThaiName(sport: string): string {
    if (sport === 'all') return 'ทุกกีฬา';
    return sportThaiName[sport] || sport;
}

// Helper function to get Thai name for type
function getTypeThaiName(type: string): string {
    if (type === 'all') return 'ทุกประเภท';
    return typeThaiName[type] || type;
}

function getAvailableTypes(sport: string): string[] {
    if (sport === 'all') {
        // Get all unique types from sportLimits
        const allTypes = new Set<string>();
        Object.values(sportLimits).forEach((limits) => {
            Object.keys(limits).forEach((type) => allTypes.add(type));
        });
        return ['all', ...Array.from(allTypes)];
    }
    // Get types for specific sport from sportLimits
    if (sportLimits[sport]) {
        return Object.keys(sportLimits[sport]);
    }
    return ['all'];
}

function getCurrentSportLimit(): number {
    if (selectedSportFilter === 'all' || selectedTypeFilter === 'all') return 0;
    return sportLimits[selectedSportFilter]?.[selectedTypeFilter] || 0;
}

function searchMembers() {
    if (!searchQuery.trim()) {
        searchResults = [];
        return;
    }

    isSearching = true;
    setTimeout(() => {
        const query = searchQuery.toLowerCase();
        const results = availableUsers
            .filter((user) => {
                const nameMatch = user.name?.toLowerCase().includes(query);
                const emailMatch = user.email?.toLowerCase().includes(query);
                const idMatch = user.$id?.toLowerCase().includes(query);
                const classMatch = (user.prefs as any)?.class?.toLowerCase().includes(query);
                const numberMatch = (user.prefs as any)?.number?.toString().includes(query);

                return nameMatch || emailMatch || idMatch || classMatch || numberMatch;
            })
            .map((user) => ({
                id: user.$id,
                fullName: user.name || 'Unknown',
                studentId: user.$id,
                class: (user.prefs as any)?.class || 'N/A',
                classNumber: (user.prefs as any)?.number?.toString() || '0',
                type: 'junior',
                email: user.email || '',
                isAlreadyMember: colorState.sportsMembers.some((member) => member.id === user.$id)
            }));

        searchResults = results;
        isSearching = false;
    }, 500);
}

async function addMemberFromSearch(searchResult: SearchResult) {
    if (searchResult.isAlreadyMember) return;

    const newMember: Member = {
        id: searchResult.id,
        fullName: searchResult.fullName,
        studentId: searchResult.studentId,
        class: searchResult.class,
        classNumber: searchResult.classNumber,
        type: searchResult.type
    };

    if (currentSportsPage === 'sport_heads') {
        if (selectedSportHeadToAdd) {
            newMember.sport = selectedSportHeadToAdd;
            newMember.type = 'head';
            
            // Remove existing head for this sport if any
            const existingHead = colorState.sportsMembers.find(
                (m) => m.sport === selectedSportHeadToAdd && m.type === 'head'
            );
            if (existingHead && existingHead.$id) {
                try {
                    await removeMemberFromSportStorage(colorParam, existingHead.$id);
                    
                    // Remove label from existing head
                    const formData = new FormData();
                    formData.append('userId', existingHead.id);
                    await fetch(`?/removeSportHead`, {
                        method: 'POST',
                        body: formData
                    });
                } catch (error) {
                    console.error('Error removing existing head:', error);
                }
            }
            
            // Add new head to database
            try {
                const result = await addMemberToSportStorage(
                    colorParam,
                    selectedSportHeadToAdd,
                    'head',
                    searchResult.fullName,
                    searchResult.studentId,
                    searchResult.class,
                    searchResult.classNumber
                );
                newMember.$id = result.$id;
                
                // Add label to new head
                const formData = new FormData();
                formData.append('userId', searchResult.id);
                formData.append('sportId', selectedSportHeadToAdd);
                const response = await fetch(`?/addSportHead`, {
                    method: 'POST',
                    body: formData
                });
                
                if (!response.ok) {
                    console.error('Failed to add sport head label');
                }
            } catch (error) {
                console.error('Error adding member to database:', error);
                alert('เกิดข้อผิดพลาดในการเพิ่มสมาชิก');
                return;
            }
            
            colorState.sportsMembers = [
                ...colorState.sportsMembers.filter(
                    (m) => m.sport !== selectedSportHeadToAdd || m.type !== 'head'
                ),
                newMember
            ];
        }
    } else if (selectedSportFilter !== 'all' && selectedTypeFilter !== 'all') {
        newMember.sport = selectedSportFilter;
        newMember.type = selectedTypeFilter;
        
        // Add member to database
        try {
            const result = await addMemberToSportStorage(
                colorParam,
                selectedSportFilter,
                selectedTypeFilter,
                searchResult.fullName,
                searchResult.studentId,
                searchResult.class,
                searchResult.classNumber
            );
            newMember.$id = result.$id;
        } catch (error) {
            console.error('Error adding member to database:', error);
            alert('เกิดข้อผิดพลาดในการเพิ่มสมาชิก');
            return;
        }
        
        colorState.sportsMembers = [...colorState.sportsMembers, newMember];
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

function confirmRemoveMember(member: Member) {
    memberToRemove = member;
    showRemoveConfirm = true;
}

async function removeMember() {
    if (!memberToRemove) return;

    const memberIdToRemove = memberToRemove.id;
    const memberDbId = memberToRemove.$id;
    const isSportHead = memberToRemove.type === 'head';

    // Remove from database if it has a database ID
    if (memberDbId) {
        try {
            await removeMemberFromSportStorage(colorParam, memberDbId);
            
            // Remove label if it's a sport head
            if (isSportHead) {
                const formData = new FormData();
                formData.append('userId', memberIdToRemove);
                const response = await fetch(`?/removeSportHead`, {
                    method: 'POST',
                    body: formData
                });
                
                if (!response.ok) {
                    console.error('Failed to remove sport head label');
                }
            }
        } catch (error) {
            console.error('Error removing member from database:', error);
            alert('เกิดข้อผิดพลาดในการลบสมาชิก');
            return;
        }
    }

    colorState.sportsMembers = colorState.sportsMembers.filter((m) => m.id !== memberIdToRemove);

    searchResults = searchResults.map((result) =>
        result.id === memberIdToRemove ? { ...result, isAlreadyMember: false } : result
    );

    showRemoveConfirm = false;
    memberToRemove = null;
}

function toggleAddForm(sectionKey?: string) {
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
                        {currentColor ? currentColor.name : 'แดชบอร์ดหัวหน้ากีฬา'} - {$t('headmaster.sports_management')}
                    </h1>
                </div>
            </div>
        </div>

        <div class="mx-auto max-w-6xl">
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
                            currentSectionToAdd = '';
                            selectedSportHeadToAdd = '';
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
                                                <option value={sport}>{getSportThaiName(sport)}</option>
                                            {/each}
                                        </select>
                                    </div>

                                    <!-- Type Filter -->
                                    <div class="form-control">
                                        <label class="label">
                                            <span class="label-text text-xs font-medium">ประเภท</span>
                                        </label>
                                        <select 
                                            class="select select-bordered select-sm sm:select-md w-full sm:w-auto" 
                                            bind:value={selectedTypeFilter}
                                            disabled={selectedSportFilter === 'all'}
                                        >
                                            {#each availableTypesForSport as type}
                                                <option value={type}>
                                                    {getTypeThaiName(type)}
                                                </option>
                                            {/each}
                                        </select>
                                    </div>
                                </div>

                                <button
                                    class="btn btn-primary btn-sm sm:btn-md"
                                    class:btn-disabled={isSportLimitReached || selectedSportFilter === 'all' || selectedTypeFilter === 'all'}
                                    disabled={isSportLimitReached || selectedSportFilter === 'all' || selectedTypeFilter === 'all'}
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
                                                        disabled={result.isAlreadyMember}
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
                                        {selectedTypeFilter === 'all' ? 'สรุปทุกกีฬา' : `ทั้งหมด ${getTypeThaiName(selectedTypeFilter)} สมาชิก (${filteredSportsMembers.length})`}
                                    {:else if selectedTypeFilter === 'all'}
                                        {`ทั้งหมด ${getSportThaiName(selectedSportFilter)} สมาชิก (${filteredSportsMembers.length})`}
                                    {:else}
                                        {`${getSportThaiName(selectedSportFilter)} - ${getTypeThaiName(selectedTypeFilter)} (${filteredSportsMembers.length}/${currentSportLimit})`}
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
                                                <h4 class="text-base font-semibold">{getSportThaiName(sport)}</h4>
                                            </div>
                                            <div class="mb-2 text-2xl font-bold">
                                                {#if sportMembers.length >= sportLimitTotal}
                                                    <span class="text-green-600">ครบ</span>
                                                {:else}
                                                    <span class="text-red-600">ไม่ครบ</span>
                                                {/if}
                                            </div>
                                            <div class="mb-3 text-sm opacity-70">
                                                {sportMembers.length} / {sportLimitTotal}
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
                                                                {getTypeThaiName(type)}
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
                                            {`ไม่มี${selectedTypeFilter === 'all' ? getSportThaiName(selectedSportFilter) : getSportThaiName(selectedSportFilter) + ' ' + getTypeThaiName(selectedTypeFilter)}สมาชิกยัง`}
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
                                                            <div class="badge badge-primary badge-xs">{getSportThaiName(member.sport || '')}</div>
                                                        </td>
                                                        <td class="py-3">
                                                            <div class="badge badge-outline badge-xs">
                                                                {getTypeThaiName(member.type)}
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
                                {#each sportHeads as sportHead}
                                    {@const member = colorState.sportsMembers.find((m) => m.sport === sportHead.sport_id && m.type === 'head')}
                                    <div class="card bg-base-100 border shadow-sm">
                                        <div class="card-body p-4">
                                            <div class="mb-3 flex items-center justify-between">
                                                <h4 class="text-base font-semibold">{sportHead.thainame || sportHead.name}</h4>
                                                {#if !member}
                                                    <button
                                                        class="btn btn-primary btn-xs"
                                                        onclick={() => toggleAddForm(sportHead.sport_id)}
                                                    >
                                                        + เพิ่มสมาชิก
                                                    </button>
                                                {/if}
                                            </div>

                                            {#if !member}
                                                <!-- Search Form -->
                                                {#if showAddForm && currentSectionToAdd === sportHead.sport_id}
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
                                                <div class="bg-linear-to-br from-slate-800 to-slate-900 rounded-xl p-4 border border-slate-700 shadow-lg">
                                                    <div class="flex items-start gap-3 mb-3">
                                                        <div class="avatar placeholder shrink-0">
                                                            <div class="bg-linear-to-br from-blue-500 to-purple-600 text-white rounded-full w-12 h-12">
                                                                <span class="text-lg font-bold">{member.fullName.charAt(0)}</span>
                                                            </div>
                                                        </div>
                                                        <div class="flex-1 min-w-0">
                                                            <h4 class="text-base font-bold text-white truncate">{member.fullName}</h4>
                                                            <p class="text-slate-400 text-xs truncate">{availableUsers.find((u) => u.$id === member.id)?.email || 'ไม่มีอีเมล'}</p>
                                                        </div>
                                                        <button class="btn btn-error btn-xs" onclick={() => confirmRemoveMember(member)}>
                                                            ลบ
                                                        </button>
                                                    </div>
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
        </div>
    </div>
</div>

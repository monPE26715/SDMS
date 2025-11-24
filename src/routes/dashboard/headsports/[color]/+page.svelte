<script lang="ts">
import { t } from '$lib/i18n';
import { slide } from 'svelte/transition';
import { goto } from '$app/navigation';
import type { PageData } from './$types';
import type { Models } from 'node-appwrite';
import { addMemberToSportStorage, removeMemberFromSportStorage, addSportHeadToStorage, removeSportHeadFromStorage } from '$lib/utils';
import { sportRequiresShirtNumber, updateMemberShirtNumber, addMemberToSportExtra, removeMemberFromSportExtra } from '$lib/utils_sportextra';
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
    shirtNumber?: string;
}

interface SearchResult {
    id: string;
    fullName: string;
    studentId: string;
    class: string;
    classNumber: string;
    type: string;
    email: string;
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
const initialMembers = (data.existingMembers || []) as Member[];
console.log('Initial members loaded:', initialMembers);
console.log('Total members:', initialMembers.length);
console.log('Athletes:', initialMembers.filter(m => m.type !== 'head').length);
console.log('Sport heads:', initialMembers.filter(m => m.type === 'head').length);

let originalMembers = $state<Member[]>(initialMembers);

// Sport heads state - kept separate for immediate save behavior
let colorState = $state({
    sportsMembers: initialMembers
});

// Track pending changes (for athletes only)
let pendingAdditions = $state<Member[]>([]);
let pendingRemovals = $state<string[]>([]); // Store IDs of members to remove
let pendingShirtNumberUpdates = $state<Map<string, string>>(new Map()); // Track shirt number changes

// Combined members list for display (original athletes + sport heads + pending changes)
const displayMembers = $derived.by(() => {
    const athletes = [...originalMembers, ...pendingAdditions].filter((m) => !pendingRemovals.includes(m.id));
    const sportHeads = colorState.sportsMembers.filter((m) => m.type === 'head');
    const combined = [...athletes, ...sportHeads];
    console.log('displayMembers calculated:', {
        athletes: athletes.length,
        sportHeads: sportHeads.length,
        total: combined.length,
        pendingAdditions: pendingAdditions.length,
        pendingRemovals: pendingRemovals.length
    });
    return combined;
});

// Check if there are unsaved changes
const hasUnsavedChanges = $derived(
    pendingAdditions.length > 0 || pendingRemovals.length > 0 || pendingShirtNumberUpdates.size > 0
);

// Search state
let searchQuery = $state('');
let searchResults = $state<SearchResult[]>([]);
let isSearching = $state(false);
let showAddForm = $state(false);
let currentSectionToAdd = $state('');
let selectedSportHeadToAdd = $state('');
let isSaving = $state(false);

// Sport filters
let selectedSportFilter = $state<string>('all');
let selectedTypeFilter = $state<string>('all');

// Remove modal state
let showRemoveConfirm = $state(false);
let memberToRemove = $state<Member | null>(null);

// Edit shirt number modal state
let showEditShirtNumberModal = $state(false);
let memberToEdit = $state<Member | null>(null);
let editingShirtNumber = $state('');

// Success modal state
let showSuccessModal = $state(false);
let successMessage = $state('');

// Error toast state
let showErrorToast = $state(false);
let errorMessage = $state('');

// ===== DERIVED STATE =====
let availableTypesForSport = $derived(getAvailableTypes(selectedSportFilter));

let currentSportLimit = $derived(getCurrentSportLimit());

let filteredSportsMembers = $derived(
    displayMembers.filter((m) => {
        if (m.type === 'head') return false;
        const matchesType = selectedTypeFilter === 'all' || m.type === selectedTypeFilter;
        const matchesSport = selectedSportFilter === 'all' || m.sport === selectedSportFilter;
        return matchesType && matchesSport;
    })
);

let isSportLimitReached = $derived(
    selectedSportFilter !== 'all' &&
        selectedTypeFilter !== 'all' &&
        displayMembers.filter(
            (m) =>
                m.sport === selectedSportFilter && m.type === selectedTypeFilter && m.type !== 'head'
        ).length >= currentSportLimit
);

// ===== FUNCTIONS =====
// Helper function to check if deadline has passed for a sport
function isDeadlinePassedForSport(sport: string): boolean {
    // Running sports are always allowed to add/edit/remove members
    if (sport && sport.includes('running')) {
        return false;
    }
    // All other sports have deadline passed
    return true;
}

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
        return ['all', ...Object.keys(sportLimits[sport])];
    }
    return ['all'];
}

function getCurrentSportLimit(): number {
    if (selectedSportFilter === 'all' || selectedTypeFilter === 'all') return 0;
    return sportLimits[selectedSportFilter]?.[selectedTypeFilter] || 0;
}

// New form-based search callback
const searchCallback = () => {
    return ({ result, update }: any) => {
        if (result.type === 'success') {
            isSearching = false;
            let results = result.data.searchingResult.users.map((user: any) => ({
                id: user.$id,
                fullName: user.name || 'Unknown',
                studentId: user.$id,
                class: (user.prefs as any)?.class || 'N/A',
                classNumber: (user.prefs as any)?.number?.toString() || '0',
                type: 'junior',
                email: user.email || ''
            }));
            searchResults = results;
            console.log('Search results:', searchResults);
        }
    };
};

async function addMemberFromSearch(searchResult: SearchResult) {
    console.log('Adding member:', searchResult);
    console.log('Current sports page:', currentSportsPage);
    console.log('Selected sport head to add:', selectedSportHeadToAdd);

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
            
            console.log('Adding sport head for sport:', selectedSportHeadToAdd);
            
            // Remove existing head for this sport if any
            const existingHead = colorState.sportsMembers.find(
                (m) => m.sport === selectedSportHeadToAdd && m.type === 'head'
            );
            if (existingHead && existingHead.$id) {
                try {
                    console.log('Removing existing head:', existingHead);
                    await removeSportHeadFromStorage(colorParam, existingHead.$id);
                    
                    // Remove label from existing head
                    const formData = new FormData();
                    formData.append('userId', existingHead.id);
                    formData.append('sportId', selectedSportHeadToAdd);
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
                console.log('Adding new head to database...');
                const result = await addSportHeadToStorage(
                    colorParam,
                    selectedSportHeadToAdd,
                    searchResult.fullName,
                    searchResult.studentId,
                    searchResult.class,
                    searchResult.classNumber
                );
                newMember.$id = result.$id;
                console.log('Added to database with ID:', result.$id);
                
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
                } else {
                    console.log('Sport head label added successfully');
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
            console.log('Member added to state successfully');
        } else {
            console.warn('No sport head selected!');
        }
    } else if (selectedSportFilter !== 'all' && selectedTypeFilter !== 'all') {
        // Check if already in pending additions
        const isDuplicate = pendingAdditions.some((m) => m.id === searchResult.id);
        if (isDuplicate) {
            errorMessage = 'สมาชิกนี้ถูกเพิ่มไปแล้ว (รอการบันทึก)';
            showErrorToast = true;
            setTimeout(() => (showErrorToast = false), 3000);
            return;
        }

        // Check if already in original members (and not in pending removals)
        const isAlreadyMember = originalMembers.some(
            (m) => m.id === searchResult.id && m.sport === selectedSportFilter && m.type === selectedTypeFilter && !pendingRemovals.includes(m.id)
        );
        if (isAlreadyMember) {
            errorMessage = 'สมาชิกนี้อยู่ในรายชื่อแล้ว';
            showErrorToast = true;
            setTimeout(() => (showErrorToast = false), 3000);
            return;
        }

        // Check if limit is reached before adding
        if (isSportLimitReached) {
            errorMessage = `ไม่สามารถเพิ่มสมาชิกได้ ถึงขีดจำกัดแล้ว`;
            showErrorToast = true;
            setTimeout(() => (showErrorToast = false), 3000);
            return;
        }

        newMember.sport = selectedSportFilter;
        newMember.type = selectedTypeFilter;
        
        // Add to pending additions (not saved to database yet)
        pendingAdditions = [...pendingAdditions, newMember];
    }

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
    const sportId = memberToRemove.sport;

    // Sport heads: immediate removal from database
    if (isSportHead) {
        if (memberDbId) {
            try {
                await removeSportHeadFromStorage(colorParam, memberDbId);
                
                // Remove label
                if (sportId) {
                    const formData = new FormData();
                    formData.append('userId', memberIdToRemove);
                    formData.append('sportId', sportId);
                    const response = await fetch(`?/removeSportHead`, {
                        method: 'POST',
                        body: formData
                    });
                    
                    if (!response.ok) {
                        console.error('Failed to remove sport head label');
                    }
                }
            } catch (error) {
                console.error('Error removing sport head from database:', error);
                alert('เกิดข้อผิดพลาดในการลบหัวหน้ากีฬา');
                showRemoveConfirm = false;
                memberToRemove = null;
                return;
            }
        }
        
        // Remove from UI
        colorState.sportsMembers = colorState.sportsMembers.filter((m) => m.id !== memberIdToRemove);
    } else {
        // Athletes: add to pending removals (not removed from database yet)
        if (!pendingRemovals.includes(memberIdToRemove)) {
            pendingRemovals = [...pendingRemovals, memberIdToRemove];
        }
        
        // If it was in pending additions, just remove it from there
        const wasJustAdded = pendingAdditions.some((m) => m.id === memberIdToRemove);
        if (wasJustAdded) {
            pendingAdditions = pendingAdditions.filter((m) => m.id !== memberIdToRemove);
        }
    }

    showRemoveConfirm = false;
    memberToRemove = null;
}

async function saveChanges() {
    isSaving = true;
    errorMessage = '';

    console.log('=== SAVE CHANGES START ===');
    console.log('Pending additions:', pendingAdditions);
    console.log('Pending removals:', pendingRemovals);
    console.log('Pending shirt number updates:', Array.from(pendingShirtNumberUpdates.entries()));

    try {
        // Process pending additions
        console.log(`Processing ${pendingAdditions.length} additions...`);
        for (const member of pendingAdditions) {
            try {
                const requiresShirtNumber = member.sport ? sportRequiresShirtNumber(member.sport) : false;
                console.log(`Adding ${member.fullName} to ${member.sport}, requiresShirtNumber:`, requiresShirtNumber);
                
                if (requiresShirtNumber) {
                    // Add to sport extra table with shirt number
                    const result = await addMemberToSportExtra(
                        colorParam,
                        member.sport!,
                        member.type,
                        member.fullName,
                        member.studentId,
                        member.class,
                        member.classNumber,
                        member.shirtNumber || ''
                    );
                    console.log('Added to sport extra, result ID:', result.$id);
                    member.$id = result.$id;
                } else {
                    // Add to regular sport storage
                    const result = await addMemberToSportStorage(
                        colorParam,
                        member.sport!,
                        member.type,
                        member.fullName,
                        member.studentId,
                        member.class,
                        member.classNumber
                    );
                    console.log('Added to sport storage, result ID:', result.$id);
                    member.$id = result.$id;
                }
            } catch (error) {
                console.error('Error adding member:', member, error);
                throw new Error(`ไม่สามารถเพิ่ม ${member.fullName} ได้`);
            }
        }

        // Process pending shirt number updates (for existing members)
        console.log(`Processing ${pendingShirtNumberUpdates.size} shirt number updates...`);
        if (pendingShirtNumberUpdates.size > 0) {
            for (const [memberId, newShirtNumber] of pendingShirtNumberUpdates.entries()) {
                const member = displayMembers.find((m) => m.id === memberId);
                console.log(`Updating shirt number for ${member?.fullName} (ID: ${memberId}) to ${newShirtNumber}`);
                if (member?.$id) {
                    try {
                        await updateMemberShirtNumber(colorParam, member.$id, newShirtNumber);
                        console.log('Shirt number updated successfully');
                    } catch (error) {
                        console.error('Error updating shirt number for member:', member, error);
                        throw new Error(`ไม่สามารถอัพเดทเลขเสื้อของ ${member.fullName} ได้`);
                    }
                } else {
                    console.warn('Member not found or missing $id:', memberId);
                }
            }
        }

        // Process pending removals
        console.log(`Processing ${pendingRemovals.length} removals...`);
        for (const memberId of pendingRemovals) {
            const member = originalMembers.find((m) => m.id === memberId);
            if (member && member.$id) {
                try {
                    const requiresShirtNumber = member.sport ? sportRequiresShirtNumber(member.sport) : false;
                    console.log(`Removing ${member.fullName} from ${member.sport}, requiresShirtNumber:`, requiresShirtNumber);
                    
                    if (requiresShirtNumber) {
                        await removeMemberFromSportExtra(colorParam, member.$id);
                    } else {
                        await removeMemberFromSportStorage(colorParam, member.$id);
                    }
                    console.log('Member removed successfully');
                } catch (error) {
                    console.error('Error removing member:', member, error);
                    throw new Error(`ไม่สามารถลบ ${member.fullName} ได้`);
                }
            }
        }

        console.log('All operations completed successfully');
        
        // Update original members with new state
        originalMembers = [
            ...originalMembers.filter((m) => !pendingRemovals.includes(m.id)),
            ...pendingAdditions
        ];
        console.log('Updated originalMembers count:', originalMembers.length);
        
        // Also update colorState for sport heads that might have been added
        const sportHeads = colorState.sportsMembers.filter((m) => m.type === 'head');
        colorState.sportsMembers = [...originalMembers, ...sportHeads];
        console.log('Updated colorState.sportsMembers count:', colorState.sportsMembers.length);

        // Clear pending changes
        pendingAdditions = [];
        pendingRemovals = [];
        pendingShirtNumberUpdates = new Map(); // Create new Map instead of .clear()
        console.log('Cleared all pending changes');
        console.log('=== SAVE CHANGES COMPLETE ===');

        // Show success message
        showSuccessModal = true;
        setTimeout(() => {
            showSuccessModal = false;
        }, 3000);
    } catch (error) {
        console.error('=== SAVE CHANGES FAILED ===');
        console.error('Error saving changes:', error);
        errorMessage = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการบันทึกข้อมูล';
        showErrorToast = true;
        setTimeout(() => {
            showErrorToast = false;
        }, 3000);
    } finally {
        isSaving = false;
    }
}

function cancelChanges() {
    // Discard all pending changes
    pendingAdditions = [];
    pendingRemovals = [];
    pendingShirtNumberUpdates.clear();
    
    // Reset shirt numbers to original values
    originalMembers.forEach(member => {
        const pending = pendingShirtNumberUpdates.get(member.id);
        if (pending !== undefined) {
            // Restore original shirt number
            member.shirtNumber = member.shirtNumber; // Already at original
        }
    });
    
    // Reset display to original state
    // The $derived displayMembers will automatically update
}

// Shirt number editing functions
function openEditShirtNumberModal(member: Member) {
    memberToEdit = member;
    editingShirtNumber = member.shirtNumber || '';
    showEditShirtNumberModal = true;
}

function saveEditedShirtNumber() {
    if (!memberToEdit) return;
    
    const member = memberToEdit; // Store in local variable for type safety

    // Track the shirt number change as pending (not saved to database yet)
    // IMPORTANT: In Svelte 5, Maps don't trigger reactivity with .set()
    // We need to create a new Map to trigger reactivity
    const newMap = new Map(pendingShirtNumberUpdates);
    newMap.set(member.id, editingShirtNumber);
    pendingShirtNumberUpdates = newMap;
    
    console.log('Added shirt number to pending updates:', member.id, editingShirtNumber);
    console.log('Pending shirt number updates size:', pendingShirtNumberUpdates.size);
    
    // Update the member's shirt number in the UI
    const memberIndex = displayMembers.findIndex(m => m.id === member.id);
    if (memberIndex !== -1) {
        displayMembers[memberIndex].shirtNumber = editingShirtNumber;
    }
    
    const originalIndex = originalMembers.findIndex(m => m.id === member.id);
    if (originalIndex !== -1) {
        originalMembers[originalIndex].shirtNumber = editingShirtNumber;
    }
    
    const pendingIndex = pendingAdditions.findIndex(m => m.id === member.id);
    if (pendingIndex !== -1) {
        pendingAdditions[pendingIndex].shirtNumber = editingShirtNumber;
    }

    const stateIndex = colorState.sportsMembers.findIndex(m => m.id === member.id);
    if (stateIndex !== -1) {
        colorState.sportsMembers[stateIndex].shirtNumber = editingShirtNumber;
    }

    // Close modal
    showEditShirtNumberModal = false;
    memberToEdit = null;
    editingShirtNumber = '';
}

function toggleAddForm(sectionKey?: string) {
    console.log('toggleAddForm called with sectionKey:', sectionKey);
    console.log('currentSportsPage:', currentSportsPage);
    
    if (currentSportsPage === 'sport_heads') {
        if (showAddForm && currentSectionToAdd === sectionKey) {
            console.log('Closing add form for:', sectionKey);
            showAddForm = false;
            currentSectionToAdd = '';
            selectedSportHeadToAdd = '';
            searchQuery = '';
            searchResults = [];
        } else {
            console.log('Opening add form for:', sectionKey);
            showAddForm = true;
            currentSectionToAdd = sectionKey || '';
            selectedSportHeadToAdd = sectionKey || '';
            searchQuery = '';
            searchResults = [];
            console.log('selectedSportHeadToAdd set to:', selectedSportHeadToAdd);
        }
    } else {
        showAddForm = !showAddForm;
        if (!showAddForm) {
            searchQuery = '';
            searchResults = [];
        }
    }
}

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

                <!-- Unsaved Changes Banner -->
                {#if hasUnsavedChanges}
                    <div class="alert alert-warning shadow-lg">
                        <div class="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div class="flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                                <span class="text-sm sm:text-base">
                                    มีการเปลี่ยนแปลงที่ยังไม่ได้บันทึก ({pendingAdditions.length} เพิ่ม, {pendingRemovals.length} ลบ{#if pendingShirtNumberUpdates.size > 0}, {pendingShirtNumberUpdates.size} แก้ไขเลขเสื้อ{/if})
                                </span>
                            </div>
                            <div class="flex w-full gap-2 sm:w-auto">
                                <button class="btn btn-error btn-sm sm:btn-md flex-1 sm:flex-none" onclick={cancelChanges} disabled={isSaving}>
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                    ยกเลิก
                                </button>
                                <button class="btn btn-success btn-sm sm:btn-md flex-1 sm:flex-none" onclick={saveChanges} disabled={isSaving}>
                                    {#if isSaving}
                                        <span class="loading loading-spinner loading-sm"></span>
                                        กำลังบันทึก...
                                    {:else}
                                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                                        </svg>
                                        บันทึกการเปลี่ยนแปลง
                                    {/if}
                                </button>
                            </div>
                        </div>
                    </div>
                {/if}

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
                                    class:btn-disabled={isSportLimitReached || selectedSportFilter === 'all' || selectedTypeFilter === 'all' || isDeadlinePassedForSport(selectedSportFilter)}
                                    disabled={isSportLimitReached || selectedSportFilter === 'all' || selectedTypeFilter === 'all' || isDeadlinePassedForSport(selectedSportFilter)}
                                    onclick={() => toggleAddForm()}
                                    title={isDeadlinePassedForSport(selectedSportFilter) ? 'หมดเขตการเพิ่มนักกีฬา' : isSportLimitReached ? 'ถึงขีดจำกัดแล้ว' : ''}
                                >
                                    {showAddForm ? 'ยกเลิก' : isDeadlinePassedForSport(selectedSportFilter) ? '🚫 หมดเขตการเพิ่มนักกีฬา' : 'เพิ่มสมาชิก'}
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
                                            placeholder="ค้นหาด้วย รหัสนักเรียน, ชื่อ"
                                            class="input input-bordered w-full pr-12"
                                            bind:value={searchQuery}
                                        />
                                        <form method="POST" action="?/searching" use:enhance={searchCallback}>
                                            <input type="hidden" name="Query" value={searchQuery} />
                                            <button type="submit" class="btn btn-soft btn-info mt-5 w-full" onclick={() => isSearching = true}>ค้นหา</button>
                                        </form>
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
                                                        onclick={() => addMemberFromSearch(result)}
                                                    >
                                                        เพิ่มสมาชิก
                                                    </button>
                                                </div>
                                            {/each}
                                        </div>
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
                                {/if}
                            </div>

                            {#if selectedSportFilter === 'all'}
                                <!-- Sports Summary Dashboard -->
                                <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                    {#each availableSports as sport}
                                        {@const sportMembers = colorState.sportsMembers.filter((m) => m.sport === sport && m.type !== 'head')}
                                        {@const sportLimitTotal = sportLimits[sport] ? Object.values(sportLimits[sport]).reduce((sum, limit) => sum + limit, 0) : 0}
                                        {@const fillPercentage = sportLimitTotal > 0 ? (sportMembers.length / sportLimitTotal) * 100 : 0}

                                        <div class="from-primary/5 to-primary/10 border-primary/20 rounded-lg border bg-linear-to-r p-4 transition-all duration-300 hover:shadow-lg">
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
                                                    {#if selectedSportFilter === 'all' || selectedTypeFilter === 'all'}
                                                        <th class="text-xs font-semibold">กีฬา</th>
                                                    {/if}
                                                    {#if selectedSportFilter === 'all' || selectedTypeFilter === 'all'}
                                                        <th class="text-xs font-semibold">ประเภท</th>
                                                    {/if}
                                                    {#if selectedSportFilter !== 'all' && sportRequiresShirtNumber(selectedSportFilter)}
                                                        <th class="text-xs font-semibold">เลขเสื้อ</th>
                                                    {/if}
                                                    <th class="text-xs font-semibold">การดำเนินการ</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {#each filteredSportsMembers as member (member.id)}
                                                    <tr class="hover:bg-base-200/50 border-base-300" transition:slide={{ duration: 300 }}>
                                                        <td class="py-3 text-sm font-medium">{member.fullName}</td>
                                                        <td class="py-3 text-sm">{member.studentId}</td>
                                                        <td class="py-3 text-sm">{member.class}</td>
                                                        <td class="py-3 text-sm">#{member.classNumber}</td>
                                                        {#if selectedSportFilter === 'all' || selectedTypeFilter === 'all'}
                                                            <td class="py-3">
                                                                <div class="badge badge-primary badge-xs">{getSportThaiName(member.sport || '')}</div>
                                                            </td>
                                                        {/if}
                                                        {#if selectedSportFilter === 'all' || selectedTypeFilter === 'all'}
                                                            <td class="py-3">
                                                                <div class="badge badge-outline badge-xs">
                                                                    {getTypeThaiName(member.type)}
                                                                </div>
                                                            </td>
                                                        {/if}
                                                        {#if selectedSportFilter !== 'all' && sportRequiresShirtNumber(selectedSportFilter)}
                                                            <td class="py-3 text-sm">
                                                                <button
                                                                    class="btn btn-xs"
                                                                    class:btn-warning={!member.shirtNumber || member.shirtNumber === ''}
                                                                    class:btn-ghost={member.shirtNumber && member.shirtNumber !== ''}
                                                                    disabled={isDeadlinePassedForSport(member.sport || '')}
                                                                    onclick={() => openEditShirtNumberModal(member)}
                                                                    title={isDeadlinePassedForSport(member.sport || '') ? 'หมดเขตการแก้ไข' : ''}
                                                                >
                                                                    {member.shirtNumber || 'ระบุเลขเสื้อ'}
                                                                </button>
                                                            </td>
                                                        {/if}
                                                        <td class="py-3">
                                                            <button 
                                                                class="btn btn-error btn-xs" 
                                                                disabled={isDeadlinePassedForSport(member.sport || '')}
                                                                onclick={() => confirmRemoveMember(member)}
                                                                title={isDeadlinePassedForSport(member.sport || '') ? 'หมดเขตการลบ' : ''}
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
                                    {@const sportId = sportHead.engname}
                                    {@const member = colorState.sportsMembers.find((m) => m.sport === sportId && m.type === 'head')}
                                    <div class="card bg-base-100 border shadow-sm">
                                        <div class="card-body p-4">
                                            <div class="mb-3 flex items-center justify-between">
                                                <h4 class="text-base font-semibold">{sportHead.thainame}</h4>
                                                {#if !member}
                                                    <button
                                                        class="btn btn-primary btn-xs"
                                                        onclick={() => {
                                                            console.log('Sport head data:', sportHead);
                                                            console.log('Using sport ID (engname):', sportId);
                                                            toggleAddForm(sportId);
                                                        }}
                                                    >
                                                        + เพิ่มสมาชิก
                                                    </button>
                                                {/if}
                                            </div>

                                            {#if !member}
                                                <!-- Search Form -->
                                                {#if showAddForm && currentSectionToAdd === sportId}
                                                    <div class="mt-3 rounded-lg bg-base-200/50 p-3" transition:slide={{ duration: 300 }}>
                                                        <div class="mb-3">
                                                            <label class="label py-1">
                                                                <span class="label-text text-xs font-semibold">ค้นหาสมาชิก</span>
                                                            </label>
                                                            <input
                                                                type="text"
                                                                bind:value={searchQuery}
                                                                placeholder="ค้นหาด้วย รหัสนักเรียน, ชื่อ"
                                                                class="input input-bordered input-sm w-full text-sm"
                                                            />
                                                            <form method="POST" action="?/searching" use:enhance={searchCallback}>
                                                                <input type="hidden" name="Query" value={searchQuery} />
                                                                <button type="submit" class="btn btn-soft btn-info btn-xs mt-2 w-full" onclick={() => isSearching = true}>ค้นหา</button>
                                                            </form>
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
                                                                        <button class="btn btn-primary btn-xs" onclick={() => addMemberFromSearch(result)}>
                                                                            เพิ่ม
                                                                        </button>
                                                                    </div>
                                                                {/each}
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
                                                            <p class="text-slate-400 text-xs truncate">{availableUsers.find((u) => u.$id === member.id)?.email || ''}</p>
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
                            <button class="btn btn-error" onclick={() => removeMember()}>ลบ</button>
                        </div>
                    </div>
                </div>
            {/if}

            <!-- Edit Shirt Number Modal -->
            {#if showEditShirtNumberModal && memberToEdit}
                <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50" transition:slide={{ duration: 200 }}>
                    <div class="bg-base-100 w-full max-w-md rounded-lg p-6 shadow-xl">
                        <h3 class="mb-4 text-lg font-semibold">แก้ไขเลขเสื้อ</h3>

                        <div class="mb-4">
                            <p class="mb-2 text-sm opacity-70">
                                <span class="font-medium">{memberToEdit.fullName}</span>
                            </p>
                            <p class="text-xs opacity-60">
                                {memberToEdit.class} • กีฬา: {getSportThaiName(memberToEdit.sport || '')} • ประเภท: {getTypeThaiName(memberToEdit.type)}
                            </p>
                        </div>

                        <div class="form-control mb-6">
                            <label class="label" for="shirt-number-input">
                                <span class="label-text">เลขเสื้อ</span>
                            </label>
                            <input
                                id="shirt-number-input"
                                type="text"
                                placeholder="กรอกเลขเสื้อ (1-99)"
                                class="input input-bordered w-full"
                                bind:value={editingShirtNumber}
                                maxlength="2"
                                oninput={(e) => {
                                    const target = e.target as HTMLInputElement;
                                    target.value = target.value.replace(/[^0-9]/g, '');
                                    editingShirtNumber = target.value;
                                }}
                                onkeydown={(e) => {
                                    if (e.key === 'Enter') {
                                        saveEditedShirtNumber();
                                    }
                                }}
                            />
                            <div class="label">
                                <span class="label-text-alt opacity-60">ใส่ตัวเลข 1-2 หลัก หรือเว้นว่างไว้</span>
                            </div>
                        </div>

                        <div class="flex justify-end gap-2">
                            <button
                                class="btn btn-ghost"
                                onclick={() => {
                                    showEditShirtNumberModal = false;
                                    memberToEdit = null;
                                    editingShirtNumber = '';
                                }}
                            >
                                ยกเลิก
                            </button>
                            <button class="btn btn-primary" onclick={() => saveEditedShirtNumber()}>
                                บันทึก
                            </button>
                        </div>
                    </div>
                </div>
            {/if}

            <!-- Success Modal -->
            {#if showSuccessModal}
                <div class="modal modal-open" transition:slide={{ duration: 300 }}>
                    <div class="modal-box relative bg-green-500 text-white">
                        <!-- Close button -->
                        <button
                            class="btn btn-sm btn-circle btn-ghost absolute top-2 right-2 text-white hover:bg-white/20"
                            onclick={() => (showSuccessModal = false)}
                        >
                            ✕
                        </button>

                        <!-- Success Icon -->
                        <div class="flex flex-col items-center justify-center py-6">
                            <div
                                class="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    class="h-12 w-12 text-white"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        stroke-width="2"
                                        d="M5 13l4 4L19 7"
                                    />
                                </svg>
                            </div>

                            <h3 class="mb-2 text-2xl font-bold">สำเร็จ!</h3>
                            <p class="mb-6 text-center text-white/90">บันทึกการเปลี่ยนแปลงเรียบร้อยแล้ว</p>

                            <!-- Action Button -->
                            <button
                                class="btn btn-wide border-none bg-white text-green-600 hover:bg-white/90"
                                onclick={() => (showSuccessModal = false)}
                            >
                                เรียบร้อย
                            </button>
                        </div>
                    </div>
                </div>
            {/if}

            <!-- Error Toast -->
            {#if showErrorToast}
                <div class="toast toast-top toast-end z-50">
                    <div class="alert alert-error">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>{errorMessage}</span>
                    </div>
                </div>
            {/if}
        </div>
    </div>
</div>

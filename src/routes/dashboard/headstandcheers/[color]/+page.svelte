<script lang="ts">
import { t } from '$lib/i18n';
import { slide } from 'svelte/transition';
import type { PageData } from './$types';
import type { Models } from 'node-appwrite';

const { data }: { data: PageData } = $props();

const colorParam = data.color;
const availableUsers = ((data as any).availableUsers || []) as Models.User<Models.Preferences>[];

// ===== TYPES =====
interface Member {
    id: string;
    fullName: string;
    studentId: string;
    class: string;
    classNumber: string;
    type: string;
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

// Member state
let standcheersMembers = $state<Member[]>([]);

// Search state
let searchQuery = $state('');
let searchResults = $state<SearchResult[]>([]);
let isSearching = $state(false);
let showAddForm = $state(false);

// Remove modal state
let showRemoveConfirm = $state(false);
let memberToRemove = $state<Member | null>(null);

// ===== FUNCTIONS =====
function searchMembers() {
    if (!searchQuery.trim()) {
        searchResults = [];
        return;
    }

    isSearching = true;
    setTimeout(() => {
        const query = searchQuery.toLowerCase().trim();
        const results = availableUsers
            .filter((person: Models.User<Models.Preferences>) => {
                const name = person.name?.toLowerCase() || '';
                const userId = person.$id?.toLowerCase() || '';
                const email = person.email?.toLowerCase() || '';
                const classValue = ((person.prefs as any)?.class || '').toString().toLowerCase();
                const numberValue = ((person.prefs as any)?.number || '').toString().toLowerCase();
                
                // Search across all fields
                return name.includes(query) ||
                       userId.includes(query) ||
                       email.includes(query) ||
                       classValue.includes(query) ||
                       numberValue.includes(query);
            })
            .map((person: Models.User<Models.Preferences>) => ({
                id: person.$id,
                fullName: person.name || 'No Name',
                studentId: person.$id,
                class: (person.prefs as any)?.class || 'N/A',
                classNumber: (person.prefs as any)?.number || 'N/A',
                type: (person.prefs as any)?.type || 'N/A',
                email: person.email || '',
                isAlreadyMember: standcheersMembers.some((member) => member.id === person.$id)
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

    standcheersMembers = [...standcheersMembers, newMember];

    searchResults = searchResults.map((result) =>
        result.id === searchResult.id ? { ...result, isAlreadyMember: true } : result
    );

    showAddForm = false;
    searchQuery = '';
    searchResults = [];
}

function confirmRemoveMember(member: Member) {
    memberToRemove = member;
    showRemoveConfirm = true;
}

function removeMember() {
    if (!memberToRemove) return;

    const memberIdToRemove = memberToRemove.id;
    standcheersMembers = standcheersMembers.filter((m) => m.id !== memberIdToRemove);

    searchResults = searchResults.map((result) =>
        result.id === memberIdToRemove ? { ...result, isAlreadyMember: false } : result
    );

    showRemoveConfirm = false;
    memberToRemove = null;
}

function toggleAddForm() {
    showAddForm = !showAddForm;
    if (!showAddForm) {
        searchQuery = '';
        searchResults = [];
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
</script>

<div class="bg-base-200 min-h-screen p-2 sm:p-4">
    <div class="mx-auto max-w-full">
        <!-- Page Header -->
        <div class="{currentColor?.bgClass || 'bg-primary'} text-white mb-4 rounded-lg p-4 shadow-lg sm:p-6">
            <div class="mx-auto max-w-6xl">
                <div class="text-center">
                    <h1 class="mb-2 text-2xl font-bold sm:text-3xl">
                        {currentColor ? currentColor.name : 'แดชบอร์ดหัวหน้าคณะเชียร์ลีดเดอร์'} - {$t('headmaster.standcheers_management')}
                    </h1>
                </div>
            </div>
        </div>

        <div class="mx-auto max-w-6xl">
            <!-- Header Card -->
            <div class="card bg-base-100 mb-4 shadow-lg">
                <div class="card-body p-4 sm:p-6">
                    <div class="flex items-center justify-between">
                        <h3 class="text-lg font-semibold">คณะเชียร์ลีดเดอร์ - สมาชิก ({standcheersMembers.length})</h3>
                        <button class="btn btn-primary btn-sm" onclick={() => toggleAddForm()}>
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
                            <label class="label" for="standcheer-search-input">
                                <span class="label-text text-sm">ค้นหาสมาชิก</span>
                            </label>
                            <div class="relative">
                                <input
                                    id="standcheer-search-input"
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
                    {#if standcheersMembers.length === 0}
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
                                        {#each standcheersMembers as member (member.id)}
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
        </div>
    </div>
</div>

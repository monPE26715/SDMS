<script lang="ts">
	import { t } from '$lib/i18n';
	import { slide } from 'svelte/transition';
	import type { PageData } from './$types';
	import { goto } from '$app/navigation';
	import type { Models } from 'node-appwrite';
	import { addMemberToSportStorage, removeMemberFromSportStorage } from '$lib/utils';

	const { data }: { data: PageData } = $props();

	const colorParam = data.color;
	const sportParam = data.sport;
	const sportData = data.sportData;
	const availableUsers = ((data as any).availableUsers || []) as Models.User<Models.Preferences>[];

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

	// ===== TYPES =====
	interface Member {
		$id?: string;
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

	// Get data from database via +page.ts
	let availableTypes = $state<string[]>(data.availableTypes || ['all']);
	let sportLimit = $state<Record<string, number>>(data.sportLimit || {});
	let typeThaiName = $state<Record<string, string>>(data.typeThaiName || {});
	let memberCount = $state<Record<string, number>>(data.memberCount || {});
	let totalMembers = $state<number>(data.totalMembers || 0);

	// Member state - Load existing members from database
	let members = $state<Member[]>(
		((data as any).existingMembers || []).map((m: any) => ({
			$id: m.$id,
			id: m.student_id,
			fullName: m.name,
			studentId: m.student_id,
			class: m.class,
			classNumber: '', // Not stored in new format
			type: m.type_id
		}))
	);

	// State
	let selectedType = $state<string>('all');

	// Search state
	let searchQuery = $state('');
	let searchResults = $state<SearchResult[]>([]);
	let isSearching = $state(false);
	let showAddForm = $state(false);
	let isAddingMember = $state(false);
	let isRemovingMember = $state(false);

	// Remove modal state
	let showRemoveConfirm = $state(false);
	let memberToRemove = $state<Member | null>(null);

	// ===== FUNCTIONS =====
	// Helper function to get Thai name for type
	const getTypeThaiName = (type: string): string => {
		if (type === 'all') return 'ทั้งหมด';
		return typeThaiName[type] || type;
	};

	// Computed
	const totalLimit = $derived(
		selectedType === 'all'
			? Object.values(sportLimit).reduce((sum, limit) => sum + limit, 0)
			: sportLimit[selectedType] || 0
	);

	// Get current member count based on selected type
	const currentMemberCount = $derived(
		selectedType === 'all' ? members.length : members.filter((m) => m.type === selectedType).length
	);

	const filteredMembers = $derived(
		members.filter((m) => {
			const matchesType = selectedType === 'all' || m.type === selectedType;
			return matchesType;
		})
	);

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
				type: availableTypes[0] || 'backup',
				email: user.email || '',
				isAlreadyMember: members.some((member) => member.id === user.$id)
			}));			searchResults = results;
			isSearching = false;
		}, 500);
	}

	function addMemberFromSearch(searchResult: SearchResult) {
		if (searchResult.isAlreadyMember || isAddingMember) return;

		isAddingMember = true;

		const newMember: Member = {
			id: searchResult.id,
			fullName: searchResult.fullName,
			studentId: searchResult.studentId,
			class: searchResult.class,
			classNumber: searchResult.classNumber,
			type: searchResult.type
		};

		// Save to database
		// Format: sport_id, type_id, name, student_id, class
		console.log('Adding member with params:', {
			colorParam,
			sportParam,
			type: searchResult.type,
			fullName: searchResult.fullName,
			studentId: searchResult.studentId,
			class: searchResult.class
		});

		addMemberToSportStorage(
			colorParam,
			sportParam,
			selectedType,
			searchResult.fullName,
			searchResult.studentId,
			searchResult.class,
			searchResult.classNumber
		)
			.then((row) => {
				console.log('Member added successfully, row:', row);
				// Add $id from database response
				newMember.$id = row.$id;
				members = [...members, newMember];

				searchResults = searchResults.map((result) =>
					result.id === searchResult.id ? { ...result, isAlreadyMember: true } : result
				);

				showAddForm = false;
				searchQuery = '';
				searchResults = [];
			})
			.catch((error) => {
				console.error('Failed to add member:', error);
				console.error('Error details:', JSON.stringify(error, null, 2));
				alert(`เกิดข้อผิดพลาดในการเพิ่มสมาชิก: ${error.message || 'กรุณาลองใหม่อีกครั้ง'}`);
			})
			.finally(() => {
				isAddingMember = false;
			});
	}

	function confirmRemoveMember(member: Member) {
		memberToRemove = member;
		showRemoveConfirm = true;
	}

	function removeMember() {
		if (!memberToRemove || isRemovingMember) return;

		isRemovingMember = true;

		const memberIdToRemove = memberToRemove.id;
		const dbRowId = memberToRemove.$id;

		if (!dbRowId) {
			console.error('No database row ID found for member');
			showRemoveConfirm = false;
			memberToRemove = null;
			isRemovingMember = false;
			return;
		}

		// Delete from database
		removeMemberFromSportStorage(colorParam, dbRowId)
			.then(() => {
				members = members.filter((m) => m.id !== memberIdToRemove);

				searchResults = searchResults.map((result) =>
					result.id === memberIdToRemove ? { ...result, isAlreadyMember: false } : result
				);

				showRemoveConfirm = false;
				memberToRemove = null;
			})
			.catch((error) => {
				console.error('Failed to remove member:', error);
				alert('เกิดข้อผิดพลาดในการลบสมาชิก กรุณาลองใหม่อีกครั้ง');
				showRemoveConfirm = false;
				memberToRemove = null;
			})
			.finally(() => {
				isRemovingMember = false;
			});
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
							{currentColor ? currentColor.name : 'แดชบอร์ดหัวหน้ากีฬา'} - {$t('headmaster.sports_management')}
						</h1>
					</div>
				</div>
			</div>

			<div class="mx-auto max-w-7xl">
				<!-- Main Content Card -->
				<div class="card bg-base-100 shadow-xl">
					<div class="card-body p-3 sm:p-6">

					<!-- Header Section -->
					<div class="mb-4">
						<h1 class="text-xl font-bold sm:text-2xl">
							{sportData?.thai_name || sportParam} - {getTypeThaiName(selectedType)}
							({currentMemberCount}/{totalLimit})
						</h1>
						{#if sportData?.english_name}
							<p class="text-base-content/60 text-sm mt-1">{sportData.english_name}</p>
						{/if}
					</div>

					<!-- Filters Section -->
					<div class="card bg-base-200 mb-4 shadow-sm">
						<div class="card-body p-3 sm:p-4">
							<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
								<!-- Type Filter -->
								<div class="form-control w-full sm:w-auto">
									<label class="label py-1" for="type-filter">
										<span class="label-text text-xs font-medium">ประเภท</span>
									</label>
									<select
										id="type-filter"
										class="select select-bordered select-sm w-full sm:w-48"
										bind:value={selectedType}
									>
										{#each availableTypes as type}
											<option value={type}>
												{getTypeThaiName(type)}
											</option>
										{/each}
									</select>
								</div>

								<!-- Add Member Button -->
								<div class="flex items-end">
									<button 
										class="btn btn-primary btn-sm" 
										class:btn-disabled={selectedType === 'all'}
										disabled={selectedType === 'all'}
										onclick={() => toggleAddForm()}
									>
										{showAddForm ? 'ยกเลิก' : 'เพิ่มสมาชิก'}
									</button>
								</div>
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
									<label class="label" for="member-search-input">
										<span class="label-text text-sm">ค้นหาสมาชิก</span>
									</label>
									<div class="relative">
										<input
											id="member-search-input"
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
														class:btn-disabled={result.isAlreadyMember || isAddingMember}
														onclick={() => addMemberFromSearch(result)}
													>
														{#if isAddingMember}
															<span class="loading loading-spinner loading-xs"></span>
														{:else}
															{result.isAlreadyMember ? 'เพิ่มแล้ว' : 'เพิ่มสมาชิก'}
														{/if}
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
						<div class="card-body p-3 sm:p-6">
							<div class="mb-3 flex items-center justify-between">
								<h3 class="text-base font-semibold sm:text-lg">
									{#if selectedType === 'all'}
										รายชื่อสมาชิกทั้งหมด ({filteredMembers.length})
									{:else}
										รายชื่อสมาชิก {getTypeThaiName(selectedType)} ({filteredMembers.length}/{sportLimit[selectedType] ||
											0})
									{/if}
								</h3>
							</div>

							{#if filteredMembers.length === 0}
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
										{#if selectedType === 'all'}
											ยังไม่มีสมาชิก
										{:else}
											ไม่มีสมาชิกในประเภทนี้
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
													<th class="w-24 text-xs font-semibold">การดำเนินการ</th>
												</tr>
											</thead>
											<tbody>
												{#each filteredMembers as member (member.id)}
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
																onclick={() => confirmRemoveMember(member)}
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

					<!-- Remove confirm modal -->
					{#if showRemoveConfirm}
						<div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
							<div class="bg-base-100 p-6 rounded shadow-lg w-full max-w-md">
								<h3 class="font-semibold mb-3">ยืนยันการลบ</h3>
								<p class="text-sm text-muted-foreground mb-4">คุณแน่ใจที่จะลบสมาชิกนี้?</p>
								<div class="flex justify-end gap-2">
									<button 
										class="btn btn-ghost" 
										disabled={isRemovingMember}
										onclick={() => (showRemoveConfirm = false)}
									>
										ยกเลิก
									</button>
									<button 
										class="btn btn-error" 
										disabled={isRemovingMember}
										onclick={() => removeMember()}
									>
										{#if isRemovingMember}
											<span class="loading loading-spinner loading-sm"></span>
											กำลังลบ...
										{:else}
											ลบ
										{/if}
									</button>
								</div>
							</div>
						</div>
					{/if}
				</div>
			</div>
		</div>
	</div>
</div>

<script lang="ts">
	import { slide } from 'svelte/transition';
	import { t } from '$lib/i18n';

	interface SearchResult {
		id: string;
		fullName: string;
		studentId: string;
		email: string;
		class: string;
		classNumber: string;
		currentRole: string;
	}

	// Available roles
	const availableRoles = [
		{ value: 'none', label: 'ไม่มี' },
		{ value: 'admin', label: 'ผู้ดูแลระบบ' },
		{ value: 'head_sports', label: 'หัวหน้ากีฬา' },
		{ value: 'head_parades', label: 'หัวหน้าพาเหรด' },
		{ value: 'head_standcheers', label: 'หัวหน้าสแตนเชียร์' },
		{ value: 'head_hospitality', label: 'หัวหน้าปฏิคม' },
		{ value: 'head_color', label: 'หัวหน้าสี' },
		{ value: 'teacher', label: 'อาจารย์' },
		{ value: 'staff', label: 'เจ้าหน้าที่' },
		{ value: 'treasurer', label: 'เหรัญญิก' }
	];

	// Mock database for search
	const mockDatabase = [
		{
			id: '1',
			fullName: 'สมชาย ใจดี',
			studentId: 'STD001',
			email: 'somchai.j@example.com',
			class: '10A',
			classNumber: '01',
			currentRole: 'admin'
		},
		{
			id: '2',
			fullName: 'สมหญิง รักเรียน',
			studentId: 'STD002',
			email: 'somying.r@example.com',
			class: '11B',
			classNumber: '15',
			currentRole: 'none'
		},
		{
			id: '3',
			fullName: 'ประยุทธ์ มานะดี',
			studentId: 'STD003',
			email: 'prayut.m@example.com',
			class: '12C',
			classNumber: '08',
			currentRole: 'teacher'
		},
		{
			id: '4',
			fullName: 'จันทร์เพ็ญ สว่างไสว',
			studentId: 'STD004',
			email: 'janpen.s@example.com',
			class: '9D',
			classNumber: '22',
			currentRole: 'none'
		},
		{
			id: '5',
			fullName: 'วิชัย ชนะเลิศ',
			studentId: 'STD005',
			email: 'wichai.c@example.com',
			class: '10B',
			classNumber: '12',
			currentRole: 'head_sports'
		}
	];

	// State
	let searchQuery = '';
	let searchResults: SearchResult[] = [];
	let isSearching = false;
	let selectedUser: SearchResult | null = null;
	let selectedRole = 'none';
	let showSuccessMessage = false;

	// Search function
	function searchUsers() {
		if (!searchQuery.trim()) {
			searchResults = [];
			selectedUser = null;
			return;
		}

		isSearching = true;
		setTimeout(() => {
			const query = searchQuery.toLowerCase();
			const results = mockDatabase.filter(
				(person) =>
					person.fullName.toLowerCase().includes(query) ||
					person.studentId.toLowerCase().includes(query) ||
					person.email.toLowerCase().includes(query) ||
					person.class.toLowerCase().includes(query) ||
					person.classNumber.includes(query)
			);

			searchResults = results;
			isSearching = false;
		}, 500);
	}

	// Auto-search when typing
	$: if (searchQuery) {
		searchUsers();
	} else {
		searchResults = [];
		selectedUser = null;
	}

	// Select user from results
	function selectUser(user: SearchResult) {
		selectedUser = user;
		selectedRole = user.currentRole;
		searchResults = [];
		searchQuery = user.email; // Show email in search box
	}

	// Assign role
	function assignRole() {
		if (!selectedUser) return;

		// Here you would make an API call to update the role
		console.log(`Assigning role "${selectedRole}" to user "${selectedUser.fullName}"`);

		// Show success message
		showSuccessMessage = true;
		setTimeout(() => {
			showSuccessMessage = false;
		}, 3000);

		// Update mock data
		const userIndex = mockDatabase.findIndex((u) => u.id === selectedUser!.id);
		if (userIndex !== -1) {
			mockDatabase[userIndex].currentRole = selectedRole;
			selectedUser.currentRole = selectedRole;
		}
	}

	// Clear selection
	function clearSelection() {
		selectedUser = null;
		searchQuery = '';
		searchResults = [];
		selectedRole = 'none';
	}

	// Get role label
	function getRoleLabel(roleValue: string): string {
		const role = availableRoles.find((r) => r.value === roleValue);
		return role ? role.label : roleValue;
	}
</script>

<div class="bg-base-200 min-h-screen p-2 sm:p-4">
	<div class="mx-auto max-w-full">
		<!-- Page Header -->
		<div class="bg-primary text-primary-content mb-4 rounded-lg p-4 shadow-lg sm:p-6">
			<div class="mx-auto max-w-6xl">
				<div class="text-center">
					<h1 class="mb-2 text-2xl font-bold sm:text-3xl">จัดการตำแหน่งหัวหน้าต่างๆ</h1>
					<p class="text-sm opacity-90">ค้นหาและมอบหมายบทบาทให้ผู้ใช้</p>
				</div>
			</div>
		</div>

		<div class="mx-auto max-w-6xl">
			<!-- Main Card -->
			<div class="card bg-base-100 border-primary/20 border-2 shadow-xl">
				<div class="card-body p-4 sm:p-6">
					<h2 class="card-title mb-6 text-2xl">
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
								d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
							/>
						</svg>
						จัดการตำแหน่งรายคน
					</h2>

					<!-- Search Section -->
					<div class="bg-primary/5 border-primary/20 rounded-xl border p-6">
						<h3 class="mb-4 flex items-center gap-2 text-lg font-semibold">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-6 w-6"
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
							ค้นหาผู้ใช้
						</h3>

						<div class="form-control">
							<label class="label" for="search-input">
								<span class="label-text"
									>ค้นหาด้วย ชื่อ, รหัสนักเรียน, อีเมล, ชั้นเรียน, หรือเลขที่</span
								>
							</label>
							<div class="relative">
								<input
									id="search-input"
									type="text"
									placeholder="กรอกข้อมูลเพื่อค้นหา... (เช่น somchai@example.com)"
									class="input input-bordered input-primary w-full pr-12"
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

						<!-- Search Results Dropdown -->
						{#if searchResults.length > 0 && !selectedUser}
							<div class="mt-4" transition:slide={{ duration: 300 }}>
								<p class="mb-2 text-sm opacity-70">ผลการค้นหา ({searchResults.length})</p>
								<div
									class="border-base-300 bg-base-100 max-h-60 space-y-2 overflow-y-auto rounded-lg border p-2"
								>
									{#each searchResults as result}
										<button
											class="hover:bg-base-200 hover:border-primary/30 w-full rounded-lg border border-transparent p-3 text-left transition-colors"
											on:click={() => selectUser(result)}
										>
											<div class="flex items-center justify-between">
												<div class="flex-1">
													<div class="font-semibold">{result.fullName}</div>
													<div class="mt-1 text-sm opacity-70">
														<span class="badge badge-ghost badge-sm mr-2">{result.email}</span>
														<span>ID: {result.studentId}</span>
														<span class="mx-2">•</span>
														<span>{result.class} #{result.classNumber}</span>
													</div>
													<div class="mt-2">
														<span class="badge badge-outline badge-sm">
															{getRoleLabel(result.currentRole)}
														</span>
													</div>
												</div>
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
														d="M9 5l7 7-7 7"
													/>
												</svg>
											</div>
										</button>
									{/each}
								</div>
							</div>
						{:else if searchQuery && !isSearching && searchResults.length === 0 && !selectedUser}
							<div class="mt-4 py-8 text-center">
								<div class="text-base-content/40 mb-2">
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="mx-auto h-12 w-12"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
										/>
									</svg>
								</div>
								<p class="text-sm opacity-60">ไม่พบผู้ใช้ที่ตรงกับการค้นหา</p>
							</div>
						{/if}
					</div>

					<!-- User Assignment Section -->
					{#if selectedUser}
						<div
							class="bg-success/5 border-success/20 mt-6 rounded-xl border p-6"
							transition:slide={{ duration: 300 }}
						>
							<div class="mb-4 flex items-center justify-between">
								<h3 class="flex items-center gap-2 text-lg font-semibold">
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="text-success h-6 w-6"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
										/>
									</svg>
									มอบหมายบทบาท
								</h3>
								<button class="btn btn-ghost btn-sm" on:click={clearSelection} aria-label="ปิด">
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="h-5 w-5"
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

							<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
								<!-- User Info -->
								<div class="space-y-3">
									<div class="flex items-center gap-3">
										<div class="avatar placeholder">
											<div class="bg-primary text-primary-content h-16 w-16 rounded-full">
												<span class="text-2xl">{selectedUser.fullName[0]}</span>
											</div>
										</div>
										<div>
											<div class="text-lg font-semibold">{selectedUser.fullName}</div>
											<div class="text-sm opacity-60">{selectedUser.email}</div>
											<div class="mt-1 text-xs opacity-50">
												{selectedUser.studentId} • {selectedUser.class} #{selectedUser.classNumber}
											</div>
										</div>
									</div>

									<div class="bg-base-200 border-base-300 rounded-lg border p-4">
										<div class="mb-2 text-sm opacity-70">บทบาทปัจจุบัน</div>
										<div class="badge badge-outline badge-lg">
											{getRoleLabel(selectedUser.currentRole)}
										</div>
									</div>
								</div>

								<!-- Role Assignment -->
								<div class="space-y-4">
									<div class="form-control">
										<label class="label" for="role-select">
											<span class="label-text font-semibold">มอบหมายบทบาทใหม่</span>
										</label>
										<select
											id="role-select"
											class="select select-bordered select-primary w-full"
											bind:value={selectedRole}
										>
											{#each availableRoles as role}
												<option value={role.value}>{role.label}</option>
											{/each}
										</select>
									</div>

									<button class="btn btn-success w-full" on:click={assignRole}>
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
												d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
											/>
										</svg>
										มอบหมายบทบาท
									</button>

									{#if showSuccessMessage}
										<div class="alert alert-success" transition:slide={{ duration: 300 }}>
											<svg
												xmlns="http://www.w3.org/2000/svg"
												class="h-6 w-6 shrink-0 stroke-current"
												fill="none"
												viewBox="0 0 24 24"
											>
												<path
													stroke-linecap="round"
													stroke-linejoin="round"
													stroke-width="2"
													d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
												/>
											</svg>
											<span>มอบหมายบทบาทสำเร็จ!</span>
										</div>
									{/if}
								</div>
							</div>
						</div>
					{/if}

					<!-- Info Note -->
					<div class="bg-info/10 border-info/20 mt-6 rounded-lg border p-4">
						<div class="flex gap-3">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="text-info h-6 w-6 flex-shrink-0"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
								/>
							</svg>
							<div class="text-sm">
								<p class="mb-1 font-semibold">วิธีการใช้งาน:</p>
								<ul class="list-inside list-disc space-y-1 opacity-80">
									<li>ค้นหาผู้ใช้ด้วยชื่อ, รหัสนักเรียน, อีเมล, ชั้นเรียน หรือเลขที่</li>
									<li>คลิกเลือกผู้ใช้จากผลการค้นหา</li>
									<li>เลือกบทบาทที่ต้องการมอบหมาย</li>
									<li>กดปุ่ม "มอบหมายบทบาท" เพื่อยืนยัน</li>
								</ul>
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- Back to Dashboard Button -->
			<div class="mt-6 flex justify-center">
				<a href="/dashboard/admin" class="btn btn-ghost btn-lg">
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
					กลับหน้าแดชบอร์ด
				</a>
			</div>
		</div>
	</div>
</div>

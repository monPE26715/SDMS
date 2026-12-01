<script lang="ts">
	import {
		insertSport,
		insertSportRequirement,
		insertSportType,
		randomId,
		removeSport,
		removeSportRequirement,
		removeSportType,
		toIdFormat,
		updateSport,
		updateSportRequirements
	} from '#lib/utils.ts';
	import type { PageProps } from '../$types';
	import type { PageData } from './$types'; // ✅ auto-generated from your load()
	import { sports, sports_requirement, sports_type } from '#lib/stores.ts';
	import { slide } from 'svelte/transition';

	// 🧩 UI States
	let showSportModal = $state(false);
	let showTypeModal = $state(false);
	let showSportRemoveConfirmationModal = $state(false);
	let showRemoveConfirmationModal = $state(false);
	let sportTypeOpen = $state(false);
	let showRemoveConfirmationSportRequirement = $state(false);

	// 🏷️ Input Fields
	let sportFormat = $state('');
	let sportEnglishName = $state('');
	let sportThaiName = $state('');
	let sportTypeName = $state('');
	let sportTypeThaiName = $state('');
	let currentAddedSportType = $state('');
	let currentRequirementData: Record<string, any> = $state({});
	let sportId = $derived.by(() => {
		return toIdFormat(sportEnglishName);
	});
	let sportTypeId = $derived.by(() => {
		return toIdFormat(sportTypeName);
	});

	// 🎯 Selected values
	let selectedSport = $state('');
	let selectedType = $state('');

	// 💾 Temporary remove target
	let currentRemoveType: SportType | null = $state(null);
	let currentRemoveSportRequirement = $state('');

	// 🧱 Interface
	interface SportType {
		type_id: string;
		name: string;
		thai_name: string;
		$id: string;
	}

	let editSportName = $state('');
	let editSportThaiName = $state('');
	let editSportFormat = $state('');
	let isEditSportData = $state(false);
	let isEditSportType = $state(false);

	const { data }: { data: PageData } = $props();

	// 🧩 Stores
	let currentSports: any[] = $state([]);
	let currentRequirement: Record<string, any[]> = $state({});
	let currentSportType: SportType[] = $state([]); // ✅ fixed: this should be an array, not a single object

	// 🧭 Debugging
	console.log(data);

	// 🧱 Set & Subscribe to Stores
	sports.set(data.sports);
	sports.subscribe((value) => {
		currentSports = value;
	});

	console.log(currentSports);

	sports_requirement.set(data.sport_requirement);
	sports_requirement.subscribe((value) => {
		currentRequirement = value;
	});

	sports_type.set(data.sport_type);
	sports_type.subscribe((value) => {
		currentSportType = value;
	});

	console.log(data.sport_type);

	// 🪟 Modal Controls
	function openSportModal() {
		closeTypeModal();
		showSportModal = true;
	}

	function closeSportModal() {
		showSportModal = false;
		sportEnglishName = '';
		sportThaiName = '';
	}

	function openTypeModal() {
		closeSportModal();
		showTypeModal = true;
	}

	function openRemoveConfirmationModal(type: SportType) {
		closeTypeModal();
		closeSportModal();
		currentRemoveType = type;
		showRemoveConfirmationModal = true;
	}

	function openRemoveConfirmationSportRequirement() {
		closeRemoveConfirmationModal();
		closeTypeModal();
		closeSportModal();
		showRemoveConfirmationSportRequirement = true;
	}

	function openSportRemoveConfirmationModal() {
		closeRemoveConfirmationModal();
		closeRemoveConfirmationSportRequirement();
		closeTypeModal();
		closeSportModal();
		showSportRemoveConfirmationModal = true;
	}

	function closeTypeModal() {
		showTypeModal = false;
		sportTypeName = '';
		sportTypeThaiName = '';
	}

	function closeRemoveConfirmationModal() {
		showRemoveConfirmationModal = false;
		currentRemoveType = null;
	}
	function closeRemoveConfirmationSportRequirement() {
		showRemoveConfirmationSportRequirement = false;
		currentRemoveSportRequirement = '';
	}

	function closeSportRemoveConfirmationModal() {
		showSportRemoveConfirmationModal = false;
	}

	// 💾 Database Operations
	async function saveSport() {
		const newSport = await insertSport(
			randomId(),
			sportId,
			sportEnglishName,
			sportThaiName,
			sportFormat
		);
		sports.update((current) => [...current, newSport]);
		closeSportModal();
	}

	async function saveSportType() {
		const newType = await insertSportType(
			randomId(),
			sportTypeId,
			sportTypeName,
			sportTypeThaiName
		);
		sports_type.update((current) => [...current, newType]);
		closeTypeModal();
	}

	async function removeType() {
		if (!currentRemoveType?.$id) return; // ✅ check ensures TypeScript safety

		await removeSportType(currentRemoveType.$id);

		sports_type.update((types) => types.filter((t) => t.$id !== currentRemoveType?.$id));

		currentRemoveType = null;
		closeRemoveConfirmationModal();
	}
	async function updateSportRequirmentFromData(
		selectedSportType: string,
		currentRequirementData: Record<string, any>
	) {
		const updated = currentRequirement; // safely copy current data

		if (!updated[selectedSportType]) {
			updated[selectedSportType] = [];
		}
		console.log('Updated');
		// If currentRequirementData looks like { "junior": 12, "senior": 14 }
		// update each requirement inside the selected sport
		for (const [type, player] of Object.entries(currentRequirementData)) {
			const playerNumber = Number(player); // convert to number

			const existing = updated[selectedSportType].find((r: any) => r.type === type);
			if (existing) {
				existing.player = playerNumber;
			} else {
				updated[selectedSportType].push({
					sport_name: selectedSportType,
					type,
					player: playerNumber,
					$updatedAt: new Date().toISOString()
				});
			}
		}

		sports_requirement.set(updated);
		currentRequirementData = {}; // reset
		for (const req of currentRequirement[selectedSport]) {
			currentRequirementData[req.type] = req.player; // use id as key or any field you like
		}
		console.log(updated[selectedSportType]);
		updateSportRequirements(selectedSportType, updated[selectedSportType]);
	}
	async function updateSportData() {
		const row_id = data.sports.find((s) => s.sport_id === selectedSport)?.$id ?? null;

		if (!row_id) {
			console.error('No sport selected or row ID not found');
			return;
		}

		await updateSport(row_id, editSportName, editSportThaiName, editSportFormat);

		sports.update((current) => {
			return current.map((s) => {
				if (s.$id === row_id) {
					return {
						...s,
						name: editSportName,
						thai_name: editSportThaiName,
						sport_format: editSportFormat
					};
				}
				return s;
			});
		});
	}
	async function insertSportRequire() {
		if (!selectedSport || !currentAddedSportType) return;

		// Insert to DB
		const newRow = await insertSportRequirement(
			randomId(),
			selectedSport,
			currentAddedSportType,
			1 // default player count
		);
		// Update store
		sports_requirement.update((current) => {
			const updated = { ...current };

			if (!updated[selectedSport]) {
				updated[selectedSport] = [];
			}

			updated[selectedSport].push(newRow);

			return updated;
		});
		currentRequirementData = {}; // reset
		for (const req of currentRequirement[selectedSport]) {
			currentRequirementData[req.type] = req.player; // use id as key or any field you like
		}
	}
	async function removeSportRequire(type: string) {
		// Find the target row in the current store
		const targetRow = currentRequirement[selectedSport].find((r: any) => r.type === type);

		if (!targetRow) return;

		// Remove from Appwrite
		await removeSportRequirement(targetRow.$id);

		// Update the store by filtering out the removed item
		sports_requirement.update((current: Record<string, any[]>) => {
			if (!current[selectedSport]) return current;

			return {
				...current,
				[selectedSport]: current[selectedSport].filter((r) => r.type !== type)
			};
		});
		currentRequirementData = {}; // reset
		for (const req of currentRequirement[selectedSport]) {
			currentRequirementData[req.type] = req.player; // use id as key or any field you like
		}
		closeRemoveConfirmationSportRequirement();
	}
	async function removeSportData(sport_id: string) {
		// Find the target row in the current store
		const targetRow = currentSports.find((r: any) => r.sport_id === sport_id);
		console.log(targetRow);
		if (!targetRow) return;

		// Remove from Appwrite
		await removeSport(targetRow.$id);

		// Remove from sports store
		sports.update((current: any[]) => current.filter((r) => r.sport_id !== sport_id));

		// Remove from sports_requirement store
		sports_requirement.update((current: Record<string, any[]>) => {
			// Create a new object without the removed sport
			const { [sport_id]: _, ...updated } = current;
			return updated;
		});
		selectedSport = '';

		closeSportRemoveConfirmationModal();
	}
</script>

<div class="bg-base-100 min-h-screen py-8">
	<div class="mx-auto max-w-7xl px-4">
		<div class="m-4 mb-4 rounded-3xl bg-[var(--dashboard-collapse-container-background)]">
			<button
				class="bg-base-300 flex w-full items-center justify-between rounded-4xl px-4 py-2 font-bold"
				onclick={() => {
					sportTypeOpen = !sportTypeOpen;
				}}
			>
				<span>จัดการประเภทย่อยของกีฬา</span>
				<span>{sportTypeOpen ? '▲' : '▼'}</span>
			</button>
			{#if sportTypeOpen}
				<div class="border-base-300 mb-8 rounded-2xl border p-6" transition:slide>
					<div class="sport-container flex w-full flex-wrap gap-5 p-3">
						{#each currentSportType as type}
							<div
								class="hover:none relative flex h-1/2 flex-col place-items-center justify-center
								gap-1 rounded-full border-[0.1rem] border-gray-500 bg-[var(--dashboard-btn-bg)]
								p-2 text-[clamp(0.25rem,5vw,1rem)] transition-colors duration-200"
							>
								<button
									type="button"
									class="textarea-xs absolute -top-2 -right-2 aspect-square w-[1.75cqh] cursor-pointer rounded-full bg-[var(--dashboard-delete-schedule-btn)] hover:text-red-700"
									aria-label="Delete"
									onclick={() => {
										openRemoveConfirmationModal(type);
									}}>X</button
								>
								{type.thai_name}
							</div>
						{/each}
						<button
							class="btn btn-dash btn-info relative flex h-full cursor-pointer flex-col place-items-center justify-center
								gap-1 rounded-full border-2 border-none p-2 text-[clamp(0.25rem,5vw,1.25rem)]"
							onclick={openTypeModal}
						>
							+ เพิ่ม
						</button>
					</div>
				</div>
			{/if}
		</div>
		<div class="border-base-300 m-4 mb-8 rounded-2xl border bg-[var(--menu-background)] p-6">
			<p class="mb-4 text-lg font-semibold">กีฬาทั้งหมด</p>

			<div class="sport-container flex w-full flex-wrap gap-5 p-3">
				{#each currentSports as sport}
					<button
						class="btn relative flex h-1/2 cursor-pointer flex-col place-items-center justify-center gap-1
								rounded-full border-[0.1rem] bg-[var(--dashboard-btn-bg)] p-2 text-[clamp(0.25rem,5vw,1rem)]
								transition-colors duration-200 hover:border-[var(--menu-background)] hover:bg-white hover:text-black"
						onclick={() => {
							if (sport.sport_id == selectedSport) selectedSport = '';
							else selectedSport = sport.sport_id;
							editSportFormat = sport.format;
							editSportName = sport.name;
							editSportThaiName = sport.thai_name;
							isEditSportData = false;
							isEditSportType = false;
							currentRequirementData = {}; // reset
							for (const req of currentRequirement[selectedSport]) {
								console.log(req.type);
								currentRequirementData[req.type] = req.player; // use id as key or any field you like
							}

							console.log(currentRequirementData);
						}}
					>
						{sport.thai_name}
					</button>
				{/each}

				<button
					class="btn btn-dash btn-info relative flex h-full cursor-pointer flex-col place-items-center justify-center
								gap-1 rounded-full border-2 border-none p-2 text-[clamp(0.25rem,5vw,1.25rem)]"
					onclick={openSportModal}
				>
					+ เพิ่ม
				</button>
			</div>
			<div class="w-full rounded-4xl bg-[var(--dashboard_admin_sport-bg)]">
				{#if selectedSport == ''}
					<div class="flex w-full items-center justify-center p-5 text-gray-600">
						เลือกกีฬาเพื่อทำการตั้งค่า...
					</div>
				{:else}
					{@const thai_name =
						data.sports.find((s) => s.sport_id === selectedSport)?.thai_name ?? null}
					{@const english_name =
						data.sports.find((s) => s.sport_id === selectedSport)?.name ?? null}
					<div class="container p-6">
						<div class="header flex items-center justify-between">
							<div class="flex-1 text-center">
								ตั้งค่า ({thai_name})
							</div>

							<button class="btn btn-soft btn-error" onclick={openSportRemoveConfirmationModal}
								>ลบ</button
							>

							<div class="w-12"></div>
						</div>
						<div class="mb-2 px-3">ข้อมูลเบื้องต้น</div>
						<div class="bg rounded-4xl bg-[var(--dashboard_admin_sport-bg-2)]">
							<div class="flex flex-wrap justify-evenly gap-5 p-5">
								<div class="flex flex-col justify-center">
									<div class="mb-2">ชื่อกีฬา (ภาษาอังกฤษ):</div>
									<div class="edit flex flex-row gap-2">
										<input
											type="text"
											class="input w-3/4"
											bind:value={editSportName}
											placeholder={english_name}
											disabled={!isEditSportData}
										/>
									</div>
								</div>
								<div class="flex flex-col justify-center">
									<div class="mb-2">ชื่อกีฬา (ภาษาไทย):</div>
									<div class="edit flex flex-row gap-2">
										<input
											type="text"
											class="input w-3/4"
											placeholder={thai_name}
											disabled={!isEditSportData}
											bind:value={editSportThaiName}
										/>
									</div>
								</div>
								<div class="flex flex-col justify-center">
									<div class="mb-2">รูปแบบ</div>
									<div class="edit flex flex-row gap-2">
										<select
											class="select select-bordered w-full"
											bind:value={editSportFormat}
											disabled={!isEditSportData}
										>
											<option value="direct">ทีมต่อทีม</option>
											<option value="parallel">แข่งพร้อมกัน</option>
										</select>
									</div>
								</div>
								<div class="flex flex-col">
									<div class="text-gray-500">รหัสกีฬา (ไม่สามารถแก้ไข):</div>
									<div class="m-auto text-gray-500">{selectedSport}</div>
								</div>
							</div>
							<div class="flex justify-center p-4">
								<button
									class="btn btn-soft {isEditSportData
										? 'btn-success'
										: 'btn-info'} w-3/4 rounded-4xl"
									onclick={() => {
										if (isEditSportData == true) {
											isEditSportData = false;
											updateSportData();
										} else {
											isEditSportData = true;
										}
									}}
									>{#if !isEditSportData}
										แก้ไข
									{:else}
										บันทึก
									{/if}</button
								>
							</div>
						</div>

						<div class="mb-6"></div>

						<div class="mb-2 px-3">รายการประเภทย่อย</div>
						<div class="bg rounded-4xl bg-[var(--dashboard_admin_sport-bg-2)] p-4">
							<!-- Mobile Cards View (hidden on tablet/desktop) -->
							<div class="block space-y-3 p-6 sm:hidden">
								<div
									class="to-base-50 border-base-300 rounded-lg border bg-[var(--member-card-bg)] bg-gradient-to-r p-3 shadow-sm transition-all duration-200 hover:shadow-md"
									transition:slide={{ duration: 300 }}
								>
									<div class="space-y-3">
										<!-- Header with name and badges -->
										<div class="flex items-start justify-between gap-2">
											<div class="flex-1">
												<h4 class="text-base-content text-base leading-tight font-bold">หกฟหก</h4>
												<p class="text-base-content/70 mt-0.5 text-sm font-medium">หฟกฟหก</p>
											</div>
										</div>

										<!-- Info section -->
										<div class="rounded-lg bg-[var(--member-card-bg)] p-3">
											<div class="flex items-center justify-between">
												<div class="flex-1">
													<p class="text-base-content/60 mb-0.5 text-xs font-medium">ชั้น</p>
													<p class="text-base-content text-lg font-bold">ฟหกฟหก</p>
												</div>
												<div class="px-3 text-center">
													<p class="text-base-content/60 mb-0.5 text-xs font-medium">เลขที่</p>
													<p class="text-base-content text-lg font-bold">#27</p>
												</div>
											</div>
										</div>

										<!-- Action button -->
										<div class="flex justify-end">
											<button
												class="btn btn-error btn-sm hover:btn-outline px-4 transition-all duration-200"
												onclick={() => {
													showRemoveConfirmationSportRequirement =
														!showRemoveConfirmationSportRequirement;
												}}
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
							</div>
							<!-- Table View (hidden on mobile, visible on tablet/desktop) -->
							<div class="hidden sm:block">
								<div class="overflow-x-auto">
									<table
										class="table-sm table w-full transition-all duration-200"
										transition:slide={{ duration: 300 }}
									>
										<thead>
											<tr class="border-base-300">
												<th class="text-xs font-semibold">ชื่อประเภทย่อย</th>
												<th class="text-xs font-semibold">จำนวนนักกีฬา</th>
											</tr>
										</thead>
										<tbody>
											{#each Object.entries(currentRequirementData) as [name, player]}
												<tr
													class="hover:bg-base-200/50 border-base-300 transition-all duration-200"
												>
													<td class="py-3 text-sm font-medium">
														{#if currentSportType.find((t) => t.type_id === name)?.thai_name}
															{currentSportType.find((t) => t.type_id === name)?.thai_name}
														{:else}
															[โดนลบไปแล้ว]
														{/if}
													</td>
													<td class="py-3 text-sm">
														{#if isEditSportType}
															<input
																type="text"
																class="input input-bordered w-1/4"
																bind:value={currentRequirementData[name]}
																placeholder={player}
															/>
														{:else}
															<div class="w-1/4">{player}</div>
														{/if}
													</td>
													<td class="py-3 text-sm">
														{#if isEditSportType}
															<button
																onclick={() => {
																	openRemoveConfirmationSportRequirement();
																	currentRemoveSportRequirement = name;
																}}
																class="btn btn-soft btn-error rounded-4xl">ลบ</button
															>
														{/if}
													</td>
												</tr>
											{/each}
										</tbody>
									</table>
								</div>
							</div>
							{#if isEditSportType}
								<div class="mb-5 flex justify-between gap-5">
									<select
										class="select w-full rounded-4xl"
										placeholder="กรุณาเลือกประเภทย่อย"
										disabled={!isEditSportType}
										bind:value={currentAddedSportType}
									>
										<option value="" disabled>เลือกประเภทย่อย</option>
										{#each currentSportType as type}
											<option value={type.type_id}>{type.thai_name}</option>
										{/each}
									</select>
									<button
										disabled={!isEditSportType}
										class="btn btn-soft btn-info w-3/6 rounded-4xl"
										onclick={() => {
											if (currentAddedSportType != '') {
												insertSportRequire();
											}
										}}>เพิ่ม</button
									>
								</div>
							{/if}
							<div class="flex justify-center">
								<button
									class="btn btn-soft {isEditSportType
										? 'btn-success'
										: 'btn-info'} w-3/4 rounded-4xl"
									onclick={() => {
										if (isEditSportType) {
											updateSportRequirmentFromData(selectedSport, currentRequirementData);
										}
										isEditSportType = !isEditSportType;
									}}
									>{#if !isEditSportType}
										แก้ไข
									{:else}
										บันทึก
									{/if}</button
								>
							</div>
						</div>
					</div>
				{/if}
			</div>
		</div>
	</div>
</div>

<!-- 🧩 Modal -->
{#if showSportModal}
	<div class="modal modal-open">
		<div class="modal-box rounded-2xl bg-[var(--menu-background)]">
			<h3 class="mb-4 text-center text-lg font-bold">เพิ่มกีฬา</h3>

			<label class="form-control mb-3 w-full">
				<div class="label">
					<span class="label-text">ชื่อกีฬา (ภาษาไทย)</span>
				</div>
				<input
					type="text"
					class="input input-bordered w-full"
					bind:value={sportThaiName}
					placeholder="เช่น บาสเกตบอล 3x3"
				/>
			</label>

			<div class="mb-5"></div>
			<!-- Sport name -->
			<label class="form-control mb-3 w-full">
				<div class="label">
					<span class="label-text">ชื่อกีฬา (ภาษาอังกฤษ)</span>
				</div>
				<input
					type="text"
					class="input input-bordered w-full"
					bind:value={sportEnglishName}
					placeholder="เช่น Basketball 3X3"
				/>
			</label>
			<div class="mb-5"></div>

			<label class="form-control mb-3 w-full">
				<div class="label">
					<span class="label-text">รูปแบบการแข่งขัน</span>
				</div>

				<select class="select select-bordered w-full" bind:value={sportFormat}>
					<option value="direct">ทีมต่อทีม</option>
					<option value="parallel">แข่งพร้อมกัน</option>
				</select>
				<div class="label">
					<p>-ทีมต่อทีม เช่น บาสเกตบอล ฟุตบอล<br />-แข่งพร้อมกัน เช่น วิ่ง</p>
				</div>
			</label>

			<div class="mb-2"></div>
			<label class="form-control mb-3 w-full">
				<div class="label">
					<p class="text-[0.7rem]">ID: {sportId}</p>
				</div>
			</label>

			<!-- Actions -->
			<div class="modal-action flex justify-end gap-3">
				<button class="btn btn-outline btn-error" onclick={closeSportModal}>ยกเลิก</button>
				<button
					class="btn btn-soft btn-info"
					onclick={saveSport}
					disabled={!sportEnglishName || !sportThaiName}
				>
					บันทึก
				</button>
			</div>
		</div>
		<div class="modal-backdrop" onclick={closeSportModal}></div>
	</div>
{/if}

{#if showTypeModal}
	<div class="modal modal-open">
		<div class="modal-box rounded-2xl bg-[var(--menu-background)]">
			<h3 class="mb-4 text-center text-lg font-bold">เพิ่มกีฬา</h3>

			<label class="form-control mb-3 w-full">
				<div class="label">
					<span class="label-text">ชื่อประเภทย่อยกีฬา (ภาษาไทย)</span>
				</div>
				<input
					type="text"
					class="input input-bordered w-full"
					bind:value={sportTypeThaiName}
					placeholder="เช่น ม.1 - ม.6"
				/>
			</label>

			<div class="mb-5"></div>
			<!-- Sport name -->
			<label class="form-control mb-3 w-full">
				<div class="label">
					<span class="label-text">ชื่อประเภทย่อยกีฬา (ภาษาอังกฤษ)</span>
				</div>
				<input
					type="text"
					class="input input-bordered w-full"
					bind:value={sportTypeName}
					placeholder="เช่น M.1 - M.6"
				/>
			</label>
			<div class="mb-2"></div>
			<label class="form-control mb-3 w-full">
				<div class="label">
					<p class="text-[0.7rem]">ID: {sportTypeId}</p>
				</div>
			</label>
			<!-- Actions -->
			<div class="modal-action flex justify-end gap-3">
				<button class="btn btn-outline btn-error" onclick={closeTypeModal}>ยกเลิก</button>
				<button
					class="btn btn-soft btn-info"
					onclick={saveSportType}
					disabled={!sportTypeName || !sportTypeThaiName}
				>
					บันทึก
				</button>
			</div>
		</div>

		<div class="modal-backdrop" onclick={closeTypeModal}></div>
	</div>
{/if}

{#if showRemoveConfirmationModal}
	<div class="modal modal-open">
		<div class="modal-box rounded-2xl bg-[var(--menu-background)]">
			<h3 class="mb-4 text-center text-lg font-bold">ยืนยันการลบ</h3>

			<div class="mb-5 text-center text-gray-400">
				คุณต้องการลบ "{currentRemoveType?.thai_name}" หรือไม่
			</div>

			<!-- Actions -->
			<div class=" flex w-full justify-between gap-1">
				<button class="btn btn-soft btn-info w-1/2" onclick={closeRemoveConfirmationModal}
					>ยกเลิก</button
				>
				<button
					class="btn btn-soft btn-error w-1/2"
					onclick={() => {
						removeType();
					}}
				>
					ลบ
				</button>
			</div>
		</div>
		<div class="modal-backdrop" onclick={closeRemoveConfirmationModal}></div>
	</div>
{/if}

{#if showRemoveConfirmationSportRequirement}
	<div class="modal modal-open">
		<div class="modal-box rounded-2xl bg-[var(--menu-background)]">
			<h3 class="mb-4 text-center text-lg font-bold">ยืนยันการลบ</h3>

			<div class="mb-5 text-center text-gray-400">
				<div class="mb-5 text-center text-gray-400">
					คุณต้องการลบ "
					{#if currentRequirement[selectedSport]}
						{@const req = currentRequirement[selectedSport].find(
							(r) => r.type === currentRemoveSportRequirement
						)}
						{#if req}
							{@const typeThai =
								currentSportType.find((t) => t.type_id === req.type)?.thai_name ?? '[deleted]'}
							{typeThai}
						{:else}
							[deleted]
						{/if}
					{:else}
						[deleted]
					{/if}
					" หรือไม่
				</div>
			</div>

			<!-- Actions -->
			<div class=" flex w-full justify-between gap-1">
				<button
					class="btn btn-soft btn-info w-1/2"
					onclick={closeRemoveConfirmationSportRequirement}>ยกเลิก</button
				>
				<button
					class="btn btn-soft btn-error w-1/2"
					onclick={() => {
						removeSportRequire(currentRemoveSportRequirement);
					}}
				>
					ลบ
				</button>
			</div>
		</div>
		<div class="modal-backdrop" onclick={closeRemoveConfirmationSportRequirement}></div>
	</div>
{/if}

{#if showSportRemoveConfirmationModal}
	<div class="modal modal-open">
		<div class="modal-box rounded-2xl bg-[var(--menu-background)]">
			<h3 class="mb-4 text-center text-lg font-bold">ยืนยันการลบ</h3>

			<div class="mb-5 text-center text-gray-400">
				<div class="mb-5 text-center text-gray-400">
					คุณต้องการลบ "{#if selectedSport}
						{@const req = currentSports.find((r) => r.sport_id === selectedSport)}
						{#if req}
							{@const typeThai = req.thai_name ?? selectedSport}
							{typeThai}
						{:else}
							{selectedSport}
						{/if}
					{/if}
					" หรือไม่ (การลบนี้จะไม่ล้างข้อมูลที่มีการใช้กีฬานี้ในตารางการแข่งขันหรือประวัติคะแนน)
				</div>
			</div>

			<!-- Actions -->
			<div class=" flex w-full justify-between gap-1">
				<button class="btn btn-soft btn-info w-1/2" onclick={closeSportRemoveConfirmationModal}
					>ยกเลิก</button
				>
				<button
					class="btn btn-soft btn-error w-1/2"
					onclick={() => {
						removeSportData(selectedSport);
					}}
				>
					ลบ
				</button>
			</div>
		</div>
		<div class="modal-backdrop" onclick={closeSportRemoveConfirmationModal}></div>
	</div>
{/if}

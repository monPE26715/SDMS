<script lang="ts">
	import { t } from '../../../../lib/i18n';
	import type { PageProps } from './$types';

	import { slide } from 'svelte/transition';
	import { insertMemberData, removeMemberData, searchForMemberData } from '$lib/utils';
	import { page } from '$app/state';
	import { searchMember } from '$lib/search';
	import { onMount } from 'svelte';
	import { ID } from 'node-appwrite';

	const { data }: PageProps = $props();

	console.log(data);

	interface Member {
		id: string;
		phone: string;
		line_id: string;
		instagram: string;
		facebook: string;
		class: string;
		name: string;
		role: string;
		number: string | null;
		$id: string;
		$sequence: number;
		$createdAt: string;
		$updatedAt: string;
		$permissions: string[];
		$databaseId: string;
		$tableId: string;
	}

	let selectedType = $state('all');
	let showAddForm = $state(false);
	let isLimitReached = $state(false);
	let searchQuery = $state('');
	let searchResult = $state<Member[]>([]);
	let isSearching = $state(false);
	let showRemoveConfirm = $state(false);
	let memberToRemove: Member | null = null;
	let memberTypeToRemove = $state('');

	let current_members = $state(data.members);
	onMount(() => {
		current_members = data.members;
	});
	console.log(current_members);

	async function handleSearch() {
		if (!searchQuery) return;
		try {
			const team = page.params.team ?? '';
			const result = await searchMember(team, searchQuery);
			searchResult = Object.values(result); // Assign the array result
		} catch (error) {
			console.error('Search failed:', error);
			searchResult = []; // Reset on error
		}
	}

	function isAlreadyMember(result: Member): boolean {
		if (!current_members[selectedType] || !Array.isArray(current_members[selectedType])) {
			return false;
		}
		console.log(result);
		return current_members[selectedType].some((m) => {
			console.log(m);
			console.log(result);
			return m.id === result.id;
		});
	}

	function toggleAddForm() {
		if (!isLimitReached) {
			showAddForm = !showAddForm;
			if (!showAddForm) {
				/* searchQuery = '';
				searchResults = []; */
			}
		}
	}
	function confirmRemoveMember(member: any, type: string) {
		memberToRemove = member;
		memberTypeToRemove = type;
		showRemoveConfirm = true;
	}
	function removeMember() {
		current_members[selectedType] = current_members[selectedType].filter(
			(m) => m.$id !== memberToRemove?.$id
		);
		removeMemberData(page.params.team ?? '', memberToRemove?.$id ?? '');
	}
</script>

<div class="mt-15">
	<div
		class="mx-auto my-4 flex max-w-[1280px] min-w-[320px] flex-col items-center justify-center gap-2"
	>
		{#if selectedType == 'all'}
			<div class="w-full rounded-3xl bg-[var(--member-card-bg)] p-4 shadow-lg">
				สมาชิกทั้งหมด
				<div class="grid md:grid-cols-2">
					{#each Object.keys(data.requirement) as type}
						{@const currentMemberInType = current_members[type].length}
						{@const maxMember = data.requirement[type]}
						{@const percentage = (currentMemberInType / maxMember) * 100}
						{@const isNearLimit = percentage >= 50}
						{@const isAtLimit = currentMemberInType >= maxMember}
						<div class="card-body p-4 sm:p-4">
							<div
								class="card from-base-100 to-base-200 border-2 bg-gradient-to-br"
								class:border-success={isAtLimit}
								class:border-warning={isNearLimit && !isAtLimit}
								class:border-error={!isAtLimit}
							>
								<div class="card-body p-6">
									<div class="mb-4 flex items-center justify-between">
										<h4 class="text-lg font-bold">{type}</h4>
										<div
											class="badge"
											class:badge-success={isAtLimit}
											class:badge-warning={isNearLimit && !isAtLimit}
											class:badge-error={!isAtLimit}
										>
											{currentMemberInType}/{maxMember}
										</div>
									</div>

									<div class="">
										<div class="mb-1 flex justify-between text-sm">
											<span>{$t('member.members')}</span>
											<span>{percentage.toFixed(0)}%</span>
										</div>
										<progress
											class="progress w-full"
											class:progress-success={isAtLimit}
											class:progress-warning={isNearLimit && !isAtLimit}
											class:progress-error={!isAtLimit}
											value={currentMemberInType}
											max={maxMember}
										></progress>
									</div>

									{#if currentMemberInType > 0}
										<div class="text-base-content/70 text-sm">
											<div class="flex justify-between">
												<span>{$t('member.available_slots')}:</span>
												<span class="font-medium">{maxMember - currentMemberInType}</span>
											</div>
										</div>
									{:else}
										<div class="text-base-content/60 text-center text-sm">
											{$t('member.no_members_yet')}
										</div>
									{/if}
									<div class="mb-4 flex justify-end">
										<button
											class="btn btn-soft btn-info btn-sm sm:btn-md"
											onclick={() => {
												selectedType = type;
											}}
										>
											จัดการสมาชิก
										</button>
									</div>
								</div>
							</div>
						</div>
					{/each}
				</div>
			</div>
		{:else}
			{@const type = selectedType}
			{@const currentMemberInType = current_members[type].length}
			{@const maxMember = data.requirement[type]}
			{@const percentage = (currentMemberInType / maxMember) * 100}
			{@const isNearLimit = percentage >= 50}
			{@const isAtLimit = currentMemberInType >= maxMember}
			<div class="return_button mb-7 flex w-11/12 justify-start">
				<button
					class=" btn btn-soft btn-warning w-full rounded-4xl"
					onclick={() => {
						selectedType = 'all';
					}}
				>
					ย้อนกลับ
				</button>
			</div>
			<div class="w-11/12 rounded-3xl bg-[var(--member-card-bg)] p-2">
				<div class="w-full rounded-3xl bg-[var(--member-card-bg)] bg-gradient-to-br">
					<div class="card-body p-6">
						<div class="mb-4 flex items-center justify-between">
							<h4 class="text-lg font-bold">{type}</h4>
							<div
								class="badge"
								class:badge-success={isAtLimit}
								class:badge-warning={isNearLimit && !isAtLimit}
								class:badge-error={!isAtLimit}
							>
								{currentMemberInType}/{maxMember}
							</div>
						</div>

						<div class="">
							<div class="mb-1 flex justify-between text-sm">
								<span>{$t('member.members')}</span>
								<span>{percentage.toFixed(0)}%</span>
							</div>
							<progress
								class="progress w-full"
								class:progress-success={isAtLimit}
								class:progress-warning={isNearLimit && !isAtLimit}
								class:progress-error={!isAtLimit}
								value={currentMemberInType}
								max={maxMember}
							></progress>
						</div>

						{#if currentMemberInType > 0}
							<div class="text-base-content/70 text-sm">
								<div class="flex justify-between">
									<span>{$t('member.available_slots')}:</span>
									<span class="font-medium">{maxMember - currentMemberInType}</span>
								</div>
							</div>
						{:else}
							<div class="text-base-content/60 py-2 text-center text-sm">
								{$t('member.no_members_yet')}
							</div>
						{/if}
					</div>
				</div>
			</div>
			<div class="flex w-11/12 flex-row justify-evenly p-2">
				<button
					class=" btn btn-soft btn-success w-full rounded-4xl"
					onclick={() => (showAddForm = !showAddForm)}
				>
					{showAddForm ? 'ยกเลิกการเพิ่มสมาชิก' : 'เพิ่มสมาชิก'}
				</button>
			</div>
			<!-- Search and Add Form -->
			{#if showAddForm}
				<div
					class="card mb-4 w-11/12 bg-[var(--member-card-bg)] shadow-lg"
					transition:slide={{ duration: 300 }}
				>
					<div class="card-body p-4 sm:p-6">
						<h3 class="mb-4 text-lg font-semibold">{$t('member.add_new_member')}</h3>

						<!-- Search Input -->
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
							</div>
						</div>
						<button
							class="btn btn-soft btn-info w-1/2 self-center rounded-4xl"
							onclick={handleSearch}
						>
							ค้นหา
						</button>

						{#if searchResult.length > 0 && !isSearching}
							<div class="mb-4">
								<h4 class="mb-2 text-sm font-medium opacity-70">
									{$t('member.search_results')} ({searchResult.length})
								</h4>
								<div class="border-info max-h-60 space-y-2 overflow-y-auto rounded-lg border p-2">
									{#each searchResult as result}
										<div
											class="bg-base-50 hover:bg-base-100 flex items-center justify-between rounded-lg p-3 transition-colors"
										>
											<div class="flex-1">
												<div class="text-sm font-medium">ชื่อ: {result.name}</div>
												<div class="mt-1 text-xs opacity-70">
													รหัสนักเรียน: {result.id} ชั้น: {result.class}
													เลขที่ {result.number || 'N/A'}
												</div>
											</div>
											<div class="flex items-center gap-2">
												<button
													class="btn btn-success btn-xs"
													class:btn-disabled={isAlreadyMember(result) ||
														currentMemberInType >= maxMember}
													onclick={async () => {
														const newMember = await insertMemberData(
															ID.unique(),
															page.params.team ?? '',
															result.name,
															page.params.type ?? '',
															selectedType,
															result.role,
															result.number || '',
															result.id,
															result.class
														);

														if (newMember) {
															current_members[selectedType] = [
																...(current_members[selectedType] ?? []),
																newMember
															];
														}
													}}
												>
													{isAlreadyMember(result) ? 'Added' : $t('member.add_member')}
												</button>
											</div>
										</div>
									{/each}
								</div>
							</div>
						{:else if searchQuery && searchResult.length <= 0}{/if}
					</div>
				</div>
			{/if}
			<div class="w-11/12 rounded-3xl bg-[var(--member-card-bg)] p-4">
				<div class="mb-4 w-full text-center">สมาชิกทั้งหมด ({currentMemberInType}/{maxMember})</div>
				<!-- Mobile Cards View (hidden on tablet/desktop) -->
				<div class="block space-y-3 p-6 sm:hidden">
					{#each current_members[selectedType] as member (member.$id)}
						<div
							class="to-base-50 border-base-300 rounded-lg border bg-[var(--member-card-bg)] bg-gradient-to-r p-3 shadow-sm transition-all duration-200 hover:shadow-md"
							transition:slide={{ duration: 300 }}
						>
							<div class="space-y-3">
								<!-- Header with name and badges -->
								<div class="flex items-start justify-between gap-2">
									<div class="flex-1">
										<h4 class="text-base-content text-base leading-tight font-bold">
											{member.name}
										</h4>
										<p class="text-base-content/70 mt-0.5 text-sm font-medium">
											ID: {member.id}
										</p>
									</div>
								</div>

								<!-- Info section -->
								<div class="rounded-lg bg-[var(--member-card-bg)] p-3">
									<div class="flex items-center justify-between">
										<div class="flex-1">
											<p class="text-base-content/60 mb-0.5 text-xs font-medium">
												{$t('member.class')}
											</p>
											<p class="text-base-content text-lg font-bold">
												{member.class}
											</p>
										</div>
										<div class="px-3 text-center">
											<p class="text-base-content/60 mb-0.5 text-xs font-medium">
												{$t('member.class_number')}
											</p>
											<p class="text-base-content text-lg font-bold">#{member.number}</p>
										</div>
									</div>
								</div>

								<!-- Action button -->
								<div class="flex justify-end">
									<button
										class="btn btn-error btn-sm hover:btn-outline px-4 transition-all duration-200"
										onclick={() => confirmRemoveMember(member, selectedType)}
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
										{$t('member.remove')}
									</button>
								</div>
							</div>
						</div>
					{/each}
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
									<th class="text-xs font-semibold">{$t('member.full_name')}</th>
									<th class="text-xs font-semibold">{$t('member.student_id')}</th>
									<th class="text-xs font-semibold">{$t('member.class')}</th>
									<th class="text-xs font-semibold">{$t('member.class_number')}</th>
									<th class="w-24 text-xs font-semibold">{$t('member.actions')}</th>
								</tr>
							</thead>
							<tbody>
								{#each current_members[selectedType] as member (member.id)}
									<tr
										class="hover:bg-base-200/50 border-base-300 transition-all duration-200"
										transition:slide={{ duration: 300 }}
									>
										<td class="py-3 text-sm font-medium">{member.name}</td>
										<td class="py-3 text-sm">{member.id}</td>
										<td class="py-3 text-sm">{member.class}</td>
										<td class="py-3 text-sm">#{member.number}</td>

										<td class="py-3">
											<button
												class="btn btn-error btn-xs"
												onclick={() => confirmRemoveMember(member, selectedType)}
											>
												{$t('member.remove')}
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

{#if showRemoveConfirm}
	<div class="modal modal-open">
		<div class="modal-box">
			<h3 class="text-lg font-bold">{$t('member.confirm_remove')}</h3>
			<p class="py-4 text-sm">
				{$t('member.confirm_remove_message')}
			</p>
			{#if memberToRemove}
				<div class="bg-base-200 mb-4 rounded-lg p-3">
					<div class="font-medium">{memberToRemove.name}</div>
					<div class="text-sm opacity-70">
						รหัสนักเรียน: {memberToRemove.id} ชั้น: {memberToRemove.class} เลขที่: {memberToRemove.number}
					</div>
				</div>
			{/if}
			<div class="modal-action">
				<button
					class="btn btn-ghost"
					onclick={() => {
						showRemoveConfirm = false;
						memberToRemove = null;
					}}
				>
					{$t('member.cancel')}
				</button>
				<button
					class="btn btn-error"
					onclick={() => {
						removeMember();
						showRemoveConfirm = false;
						console.log(current_members);
						current_members[memberTypeToRemove];
					}}
				>
					{$t('member.confirm')}
				</button>
			</div>
		</div>
	</div>
{/if}

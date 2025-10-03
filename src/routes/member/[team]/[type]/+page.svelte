<script lang="ts">
	import { t } from '$lib/i18n';
	import type { PageProps } from './$types';

	import { SportNames, type SportName } from '$lib/types/types';
	import { slide } from 'svelte/transition';

	const { data }: PageProps = $props();

	console.log(data);

	let selectedType = $state('all');
	let showAddForm = $state(false);
	let isLimitReached = $state(false);

	function toggleAddForm() {
		if (!isLimitReached) {
			showAddForm = !showAddForm;
			if (!showAddForm) {
				/* searchQuery = '';
				searchResults = []; */
			}
		}
	}
	function confirmRemoveMember() {}
</script>

<div class="mt-15">
	<div
		class="mx-auto my-4 flex max-w-[1280px] min-w-[320px] flex-col items-center justify-center gap-4"
	>
		<div class="card bg-base-100 mb-4 w-full shadow-lg">
			<div class="card-body p-4 sm:p-6">
				<div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
					<div class="flex flex-col gap-3 sm:flex-row sm:items-center">
						<!-- Type Filter -->
						<div class="form-control">
							<label class="label" for="type-select">
								<span class="label-text text-xs font-medium">{$t('member.type_label')}</span>
							</label>
							<select
								id="type-select"
								class="select select-bordered select-sm sm:select-md w-full sm:w-auto"
								bind:value={selectedType}
							>
								<option value="all">
									{$t('member.all_types')}
								</option>
								{#each Object.keys(data.requirement) as type}
									<option value={type}>
										{type === 'all' ? $t('member.all_types') : $t(`sport_types.${type}`)}
									</option>
								{/each}
							</select>
						</div>
					</div>

					<button class="btn btn-primary btn-sm sm:btn-md" onclick={toggleAddForm}>
						{showAddForm ? 'ยกเลิกการเพิ่มสมาชิก' : 'เพิ่มสมาชิกใหม่'}
					</button>
				</div>
				{#if isLimitReached}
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
						<!-- <span class="text-sm">{getTypeDisplayName(selectedType)} limit reached ({currentTypeLimit})</span> -->
					</div>
				{/if}
			</div>
		</div>
		{#if showAddForm && !isLimitReached}
			<div class="card bg-base-100 mb-4 w-full shadow-lg" transition:slide={{ duration: 300 }}>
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
							/>
							<div class="absolute inset-y-0 right-0 flex items-center pr-4">
								<!-- {#if isSearching}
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
									{/if} -->
							</div>
						</div>
					</div>

					<!-- Search Results -->
					<!-- {#if searchResults.length > 0}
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
													• {getTypeDisplayName(result.type)}
												</div>
											</div>
											<div class="flex items-center gap-2">
												<button
													class="btn btn-success btn-xs"
													class:btn-disabled={result.isAlreadyMember ||
														members.filter((m) => m.type === result.type).length >=
															memberLimits[result.type as keyof typeof memberLimits]}
													on:click={() => addMemberFromSearch(result)}
												>
													{result.isAlreadyMember ? 'Added' : $t('member.add_member')}
												</button>
											</div>
										</div>
									{/each}
								</div>
							</div>
						{:else if searchQuery && !isSearching}
							<div class="py-6 text-center text-sm opacity-60">
								{$t('member.no_search_results')}
							</div>
						{/if} -->
				</div>
			</div>
		{/if}
		{#if selectedType == 'all'}
			<div class="bg-base-100 w-full p-4 shadow-lg">
				สมาชิกทั้งหมด
				<div class="grid md:grid-cols-2">
					{#each Object.keys(data.requirement) as type}
						{@const currentMemberInType = data.members[type].length}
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
										<div class="text-base-content/60 py-2 text-center text-sm">
											{$t('member.no_members_yet')}
										</div>
									{/if}
									<div class="mb-4 flex justify-end">
										<button
											class="btn btn-primary btn-sm sm:btn-md"
											onclick={() => {
												selectedType = type;
											}}
										>
											{showAddForm ? 'ยกเลิกการเพิ่มสมาชิก' : 'จัดการสมาชิก'}
										</button>
									</div>
								</div>
							</div>
						</div>
					{/each}
				</div>
			</div>
		{:else}
			<div class="w-full">
				<!-- Mobile Cards View (hidden on tablet/desktop) -->
				<div class="block space-y-3 p-6 sm:hidden">
					{#each data.members[selectedType] as member (member.id)}
						<div
							class="from-base-100 to-base-50 border-base-300 rounded-lg border bg-gradient-to-r p-3 shadow-sm transition-all duration-200 hover:shadow-md"
							transition:slide={{ duration: 300 }}
						>
							<div class="space-y-3">
								<!-- Header with name and badges -->
								<div class="flex items-start justify-between gap-2">
									<div class="flex-1">
										<h4 class="text-base-content text-base leading-tight font-bold">
											{member.first_name}
											{member.last_name}
										</h4>
										<p class="text-base-content/70 mt-0.5 text-sm font-medium">
											ID: {member.id}
										</p>
									</div>
									<div class="flex flex-shrink-0 flex-col gap-1">
										<div class="badge badge-outline badge-sm font-medium"></div>
										<div class="badge badge-primary badge-sm font-medium">Badminton</div>
									</div>
								</div>

								<!-- Info section -->
								<div class="bg-base-200/50 rounded-lg p-3">
									<div class="flex items-center justify-between">
										<div class="flex-1">
											<p class="text-base-content/60 mb-0.5 text-xs font-medium">
												{$t('member.class')}
											</p>
											<p class="text-base-content text-lg font-bold">
												{member.grade}/{member.room}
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
										onclick={() => confirmRemoveMember()}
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
						<table class="table-sm table w-full">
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
								{#each data.members[selectedType] as member (member.id)}
									<tr
										class="hover:bg-base-200/50 border-base-300"
										transition:slide={{ duration: 300 }}
									>
										<td class="py-3 text-sm font-medium">{member.first_name} {member.last_name}</td>
										<td class="py-3 text-sm">{member.id}</td>
										<td class="py-3 text-sm">{member.grade}/{member.room}</td>
										<td class="py-3 text-sm">#{member.number}</td>
									
										<td class="py-3">
											<button class="btn btn-error btn-xs" onclick={() => confirmRemoveMember()}>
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

<script lang="ts">
	import { t } from "$lib/i18n";
	import type { PageProps } from "./$types";

    import { SportNames, type SportName } from "$lib/types/types";
	import { slide } from "svelte/transition";

    const { data }: PageProps = $props();

    console.log(data)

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
    
</script>

<div class="mt-15">
	<div
		class="mx-auto my-4 flex max-w-[1280px] min-w-[320px] flex-col items-center justify-center gap-4"
	>
    <div class="card bg-base-100 mb-4 shadow-lg w-full">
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
                                    <option value='all'>
                                        {$t('member.all_types')}
                                    </option>
									{#each Object.keys(data) as type}
                                        <option value={type}>
                                            {type === 'all' ? $t('member.all_types') : $t(`sport_types.${type}`)}
                                        </option>
                                    {/each}
								</select>
							</div>
						</div>

						<button
							class="btn btn-primary btn-sm sm:btn-md"
							onclick={toggleAddForm}
						>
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
				<div class="card bg-base-100 mb-4 shadow-lg w-full" transition:slide={{ duration: 300 }}>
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
    </div>
</div>
<script lang="ts">
	import { slide } from 'svelte/transition';
	import type { PageData } from './$types';
	import { goto } from '$app/navigation';

	const { data }: { data: PageData } = $props();

	const colorParam = data.color;
	const sportParam = data.sport;
	const sportData = data.sportData;

	// Types
	interface Member {
		id: string;
		fullName: string;
		studentId: string;
		class: string;
		classNumber: string;
		type: string;
		color: string;
		sport: string;
	}

	// Get data from database via +page.ts
	let availableTypes = $state<string[]>(data.availableTypes || ['all']);
	let sportLimit = $state<Record<string, number>>(data.sportLimit || {});
	let typeThaiName = $state<Record<string, string>>(data.typeThaiName || {});

	// TODO: Replace with actual member database fetch later
	// Using mockup data for now
	let members = $state<Member[]>([
		{
			id: '1',
			fullName: 'John Smith',
			studentId: 'STD001',
			class: '10A',
			classNumber: '15',
			type: availableTypes[1] || 'junior', // Use first available type from database
			color: colorParam,
			sport: sportParam
		}
	]);

	// State
	let selectedType = $state<string>('all');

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

	const filteredMembers = $derived(
		members.filter((m) => {
			const matchesType = selectedType === 'all' || m.type === selectedType;
			return matchesType;
		})
	);

	function goBack() {
		goto(`/dashboard/headsport/${colorParam}`);
	}
</script>

<div class="bg-base-200 min-h-screen p-2 sm:p-4">
	<div class="mx-auto max-w-7xl">
		<!-- Main Content Card -->
		<div class="card bg-base-100 shadow-xl">
			<div class="card-body p-3 sm:p-6">
				<!-- Back Button -->
				<button onclick={goBack} class="btn btn-ghost btn-sm mb-2 w-fit">
					<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
					</svg>
					กลับ
				</button>

				<!-- Header Section -->
				<div class="mb-4">
					<h1 class="text-xl font-bold sm:text-2xl">
						{sportData?.thai_name || sportParam} - {getTypeThaiName(selectedType)}
						({filteredMembers.length}/{totalLimit})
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
						</div>
					</div>
				</div>

				<!-- Members List -->
				<div class="card bg-base-100 shadow-lg">
					<div class="card-body p-3 sm:p-6">
						<div class="mb-3 flex items-center justify-between">
							<h3 class="text-base font-semibold sm:text-lg">
								{#if selectedType === 'all'}
									รายชื่อสมาชิกทั้งหมด ({filteredMembers.length})
								{:else}
									รายชื่อสมาชิก {getTypeThaiName(selectedType)} ({filteredMembers.length}/{sportLimit[selectedType] || 0})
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
								<!-- Mobile Cards View -->
								<div class="block space-y-3 sm:hidden">
									{#each filteredMembers as member (member.id)}
										<div
											class="from-base-100 to-base-50 border-base-300 rounded-lg border bg-gradient-to-r p-3 shadow-sm"
											transition:slide={{ duration: 300 }}
										>
											<div class="space-y-2">
												<div class="flex items-start justify-between gap-2">
													<div class="flex-1">
														<h4 class="text-base-content text-base font-bold leading-tight">
															{member.fullName}
														</h4>
														<p class="text-base-content/70 mt-0.5 text-sm font-medium">
															ID: {member.studentId}
														</p>
													</div>
													<div class="badge badge-outline badge-sm">
														{getTypeThaiName(member.type)}
													</div>
												</div>
												<div class="grid grid-cols-2 gap-2">
													<div class="rounded-lg bg-base-200 p-2">
														<p class="text-xs opacity-60">ชั้น</p>
														<p class="text-sm font-semibold">{member.class}</p>
													</div>
													<div class="rounded-lg bg-base-200 p-2">
														<p class="text-xs opacity-60">เลขที่</p>
														<p class="text-sm font-semibold">#{member.classNumber}</p>
													</div>
												</div>
											</div>
										</div>
									{/each}
								</div>

								<!-- Desktop Table View -->
								<div class="hidden sm:block">
									<div class="overflow-x-auto">
										<table class="table-sm table w-full">
											<thead>
												<tr class="border-base-300">
													<th class="text-xs font-semibold">ชื่อ-นามสกุล</th>
													<th class="text-xs font-semibold">รหัสนักเรียน</th>
													<th class="text-xs font-semibold">ชั้น</th>
													<th class="text-xs font-semibold">เลขที่</th>
													<th class="text-xs font-semibold">ประเภท</th>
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
															<div class="badge badge-outline badge-xs">
																{getTypeThaiName(member.type)}
															</div>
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
			</div>
		</div>
	</div>
</div>

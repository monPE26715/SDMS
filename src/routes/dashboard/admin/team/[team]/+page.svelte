<script lang="ts">
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
	
</script>

<div class=" min-h-screen p-2 sm:p-4">
	<div class="mx-auto max-w-7xl">
		<div class="bg-base-200 min-h-screen p-2 sm:p-4 rounded-4xl">
			<div class="mx-auto max-w-full">
				<div class="mb-4 rounded-lg bg-red-500 p-4 text-white shadow-lg sm:p-6 mb-5">
					<div class="mx-auto max-w-6xl">
						<div class="text-center">
							<h1 class="mb-2 text-2xl font-bold sm:text-3xl">
								สีแดง - การจัดการหัวหน้าทีมสี<!---->
							</h1>
						</div>
					</div>
				</div>
				<div class="bg-card-menu rounded-3xl p-8">
					<div class="space-y-4">
						<div class="mb-4">
							<button class="btn btn-ghost"
								><svg
									xmlns="http://www.w3.org/2000/svg"
									class="mr-2 h-5 w-5"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
									><path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M10 19l-7-7m0 0l7-7m-7 7h18"
									></path></svg
								> กลับไปเลือกสี</button
							>
						</div>
						<div class="mb-8">
							<h2 class="mb-4 text-center text-xl font-bold">ประธานสีและรองประธานสี</h2>
							<div class="mx-auto grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2">
								<div class="card bg-base-100 shadow-lg">
									<div class="card-body p-4 sm:p-6">
										<div class="mb-4 flex items-center justify-between">
											<h3 class="text-lg font-semibold">ประธานสี</h3>
											<button class="btn btn-primary btn-sm">เพิ่มสมาชิก</button><!---->
										</div>
										<div class="card bg-base-100 mb-4 shadow-lg" transition:slide={{ duration: 300 }}>
									<div class="card-body p-4 sm:p-6">
										<h3 class="mb-4 text-lg font-semibold">เพิ่มสมาชิกใหม่</h3>

										<!-- Search Input -->
										<div class="form-control mb-4">
											<label class="label" for="search-input-sports">
												<span class="label-text text-sm">ค้นหาสมาชิก</span>
											</label>
											<div class="relative">
												<input
													id="search-input-sports"
													type="text"
													placeholder="ค้นหาด้วยชื่อ, รหัส, ห้องเรียน, อีเมล"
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
															<div class="flex items-center gap-2">
																{#if result.isAlreadyMember}
																	<span class="badge badge-success badge-sm">เพิ่มแล้ว</span>
																{:else}
																	<button
																		class="btn btn-primary btn-xs"
																		on:click={() => {
																			const sportToAdd = selectedSportFilter === 'all' ? 'ฟุตบอล' : selectedSportFilter;
																			const typeToAdd = selectedTypeFilter === 'all' ? result.type : selectedTypeFilter;
																			addMemberToSport({ ...result, sport: sportToAdd, type: typeToAdd }, sportToAdd);
																		}}
																	>
																		เพิ่มสมาชิก
																	</button>
																{/if}
															</div>
														</div>
													{/each}
												</div>
											</div>
										{:else if searchQuery && !isSearching}
											<div class="py-6 text-center text-sm opacity-60">ไม่พบผลการค้นหา</div>
										{/if}
									</div>
								</div>
										<!---->
										<div class="py-8 text-center">
											<div
												class="bg-base-200 mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full"
											>
												<svg
													xmlns="http://www.w3.org/2000/svg"
													class="text-base-content/40 h-6 w-6"
													fill="none"
													viewBox="0 0 24 24"
													stroke="currentColor"
													><path
														stroke-linecap="round"
														stroke-linejoin="round"
														stroke-width="2"
														d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
													></path></svg
												>
											</div>
											<p class="text-base-content/60 text-sm">ไม่มีประธานสีที่ได้รับมอบหมาย</p>
										</div>
										<!---->
									</div>
								</div>
								<!---->
								<div class="card bg-base-100 shadow-lg">
									<div class="card-body p-4 sm:p-6">
										<div class="mb-4 flex items-center justify-between">
											<h3 class="text-lg font-semibold">รองประธานสี</h3>
											<button class="btn btn-primary btn-sm">เพิ่มสมาชิก</button><!---->
										</div>
										<!---->
										<div class="py-8 text-center">
											<div
												class="bg-base-200 mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full"
											>
												<svg
													xmlns="http://www.w3.org/2000/svg"
													class="text-base-content/40 h-6 w-6"
													fill="none"
													viewBox="0 0 24 24"
													stroke="currentColor"
													><path
														stroke-linecap="round"
														stroke-linejoin="round"
														stroke-width="2"
														d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
													></path></svg
												>
											</div>
											<p class="text-base-content/60 text-sm">ไม่มีรองประธานสีที่ได้รับมอบหมาย</p>
										</div>
										<!---->
									</div>
								</div>
								<!---->
							</div>
						</div>
						<h2 class="mb-4 text-center text-xl font-bold">อื่น ๆ</h2>

						<div class="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
							<button class="btn btn-primary btn-lg h-auto flex-col space-y-2 p-6"
								><svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-8 w-8"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
									><path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"
									></path></svg
								> <span class="text-center text-sm font-medium">เลือกวงหัวหน้า</span></button
							>
							<button class="btn btn-secondary btn-lg h-auto flex-col space-y-2 p-6"
								><svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-8 w-8"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
									><path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M13 10V3L4 14h7v7l9-11h-7z"
									></path></svg
								> <span class="text-center text-sm font-medium">การจัดการกีฬา</span></button
							>
							<button class="btn btn-accent btn-lg h-auto flex-col space-y-2 p-6"
								><svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-8 w-8"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
									><path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"
									></path></svg
								> <span class="text-center text-sm font-medium">การจัดการขบวนพาเหรด</span></button
							>
							<button class="btn btn-warning btn-lg h-auto flex-col space-y-2 p-6"
								><svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-8 w-8"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
									><path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m4 0H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2z"
									></path></svg
								> <span class="text-center text-sm font-medium">การจัดการสแตนด์เชียร์</span></button
							>
							<button class="btn btn-info btn-lg h-auto flex-col space-y-2 p-6"
								><svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-8 w-8"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
									><path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"
									></path></svg
								>
								<span class="text-center text-sm font-medium">การจัดการเชียร์ลีดเดอร์</span></button
							>
							<button class="btn btn-success btn-lg h-auto flex-col space-y-2 p-6"
								><svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-8 w-8"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
									><path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
									></path></svg
								> <span class="text-center text-sm font-medium">การเงิน</span></button
							>
						</div>
					</div>
					<!---->
				</div>
			</div>
		</div>
	</div>
</div>

<script lang="ts">
	import { page } from '$app/state';
	import { ColorNames } from '$lib/types/types';

	let colorThaiName: Record<string, string> = {
		Red: 'แดง',
		Blue: 'น้ำเงิน',
		Green: 'เขียว',
		Yellow: 'เหลือง',
		Purple: 'ม่วง',
		Pink: 'ชมพู',
		TBD: 'ไม่มี'
	};
	const gradientClasses: Record<string, string> = $state({
		Red: 'red-gradient',
		Blue: 'blue-gradient',
		Green: 'green-gradient',
		Yellow: 'yellow-gradient',
		Purple: 'purple-gradient',
		Pink: 'pink-gradient',
		TBD: 'tbd-gradient'
	});

	let groupA: Record<string, string> = $state({
		slot1: 'TBD',
		slot2: 'TBD',
		slot3: 'TBD'
	});

	let groupB: Record<string, string> = $state({
		slot1: 'TBD',
		slot2: 'TBD',
		slot3: 'TBD'
	});

	let isDuplicated = $state(false);

	function randomizeTeams(teams: string[]) {
		// Remove all "TBD" or empty strings first
		const filteredTeams = teams.filter((t) => t && t !== 'TBD');

		// Shuffle safely
		const shuffled = [...filteredTeams].sort(() => Math.random() - 0.5);

		// Split into two groups
		groupA = {
			slot1: shuffled[0],
			slot2: shuffled[1],
			slot3: shuffled[2]
		};

		groupB = {
			slot1: shuffled[3],
			slot2: shuffled[4],
			slot3: shuffled[5]
		};
		return;
	}
	function hasDuplicates() {
		// Combine all selected teams from both groups
		const allTeams = [...Object.values(groupA), ...Object.values(groupB)];

		if (allTeams.includes('TBD')) {
			return true;
		}

		// Ignore TBD values
		const filtered = allTeams.filter((t) => t !== 'TBD');

		// Check for duplicates
		const unique = new Set(filtered);
		return unique.size !== filtered.length;
	}

	function createGroups() {
		if (hasDuplicates()) {
			isDuplicated = true;
			return;
		}
		isDuplicated = false;

		// Example: save to database or store
		console.log('✅ Groups saved successfully!', { groupA, groupB });

		// You could call your Appwrite save function here
		// await saveGroupsToDatabase({ groupA, groupB });
	}
</script>

<div class="bg-base-100 min-h-screen py-8">
	<div class="mx-auto max-w-7xl px-4">
		<div class="w-full">
			<div
				class="border-base-300 rounded-xl border bg-[var(--menu-background)] p-3 sm:p-6 lg:col-span-3"
			>
				<h3 class="text-base-content mb-4 text-center text-lg font-bold sm:mb-8 sm:text-xl">
					BasketBall
				</h3>
				<div class="space-y-6 sm:space-y-10">
					<div class="text-center">
						<h4
							class="from-primary via-accent to-secondary mb-8 bg-gradient-to-r bg-clip-text text-2xl font-bold text-transparent"
						>
							⚔️ รอบที่ 1 Knockout ⚔️
						</h4>
						<div
							class="from-base-50 to-base-100 border-base-300 relative rounded-3xl border bg-gradient-to-br p-8 shadow-2xl"
						>
							<div class="mb-4 flex flex-col items-center justify-center gap-12 lg:flex-row">
								<div class="relative">
									<div class="mb-6 text-center">
										<div
											class="bg-primary/10 border-primary/30 inline-flex items-center gap-2 rounded-full border px-4 py-2"
										>
											<div class="bg-primary h-3 w-3 rounded-full"></div>
											<span class="text-primary text-lg font-bold">Group A</span>
											<div class="bg-primary h-3 w-3 rounded-full"></div>
										</div>
									</div>
									<div class="mb-6 space-y-3">
										<!--[-->
										{#each Object.entries(groupA) as [key, color]}
											<div class="group relative">
												<div
													class={`min-w-[200px] transform rounded-2xl border-2 border-gray-700 bg-gradient-to-r  p-4 transition-all duration-300 group-hover:scale-105`}
												>
													<div class="flex items-center justify-between">
														<div class="flex items-center gap-2">
															<span
																class={`badge aspect-square aspect-square w-1/4 rounded-4xl text-lg ${gradientClasses[color]} font-bold text-white`}
															>
															</span>
															<span class="w-3/4 text-[1rem] font-bold text-white"
																>{colorThaiName[color]}
															</span>
														</div>

														<div class="text-right">
															<select
																class="select select-bordered w-full rounded-4xl"
																bind:value={groupA[key]}
															>
																{#each ColorNames as option}
																	<option value={option}>{colorThaiName[option]}</option>
																{/each}
															</select>
														</div>
													</div>
												</div>
											</div>
										{/each}

										<!--]-->
									</div>
								</div>
								<div class="flex flex-col items-center gap-2">
									<div class="relative mb-6"></div>
									<div class="to-or rounded-xl bg-gradient-to-r p-3 text-center shadow-lg">
										<div class="text-accent mb-1 text-sm font-bold">KNOCKOUT QUALIFIERS</div>
										<div class="text-accent text-xs">
											จะมีแค่ 2 ทีมจากแต่ละ Group เท่านั้นที่จะได้เข้ารอบ
										</div>
									</div>
									<button class="btn btn-soft btn-info" onclick={() => randomizeTeams(ColorNames)}
										>สุ่มทีม</button
									>
								</div>
								<div class="relative">
									<div class="mb-6 text-center">
										<div
											class="bg-secondary/10 border-secondary/30 inline-flex items-center gap-2 rounded-full border px-4 py-2"
										>
											<div class="bg-secondary h-3 w-3 rounded-full"></div>
											<span class="text-secondary text-lg font-bold">Group B</span>
											<div class="bg-secondary h-3 w-3 rounded-full"></div>
										</div>
									</div>
									<div class="mb-6 space-y-3">
										<!--[-->
										{#each Object.entries(groupB) as [key, color]}
											<div class="group relative">
												<div
													class={`min-w-[200px] transform rounded-2xl border-2 border-gray-700 bg-gradient-to-r  p-4 transition-all duration-300 group-hover:scale-105`}
												>
													<div class="flex items-center justify-between">
														<div class="flex items-center gap-2">
															<span
																class={`badge aspect-square aspect-square w-1/4 rounded-4xl text-lg ${gradientClasses[color]} font-bold text-white`}
															>
															</span>
															<span class="w-3/4 text-[1rem] font-bold text-white"
																>{colorThaiName[color]}
															</span>
														</div>

														<div class="text-right">
															<select
																class="select select-bordered w-full rounded-4xl"
																bind:value={groupB[key]}
															>
																{#each ColorNames as option}
																	<option value={option}>{colorThaiName[option]}</option>
																{/each}
															</select>
														</div>
													</div>
												</div>
											</div>
										{/each}
										<!--]-->
									</div>
								</div>
							</div>
							<button
								class="btn btn-soft btn-success mb-5 w-1/2 rounded-4xl"
								onclick={() => {
									createGroups();
								}}>สร้างการแข่งขัน</button
							>
							{#if isDuplicated}
								<div class="text-error">
									พบทีมซ้ำหรือพบกลุ่มที่ใส่ทีมไม่ครบ กรุณาเลือกทีมใหม่อีกครั้ง
								</div>
							{/if}
							<div class="border-base-300 mt-8 border-t pt-6"></div>
							<div
								class="mb-6 grid grid-cols-1 gap-4 sm:mb-8 sm:gap-6 md:mb-12 md:gap-8 lg:grid-cols-2"
							>
								<div
									class="from-base-100 to-base-200 border-primary/30 overflow-hidden rounded-xl border-2 bg-gradient-to-br shadow-xl transition-all duration-300 hover:shadow-2xl sm:rounded-2xl"
								>
									<div
										class="border-primary/30 from-primary/20 to-primary/10 flex items-center justify-between border-b-2 bg-gradient-to-r px-3 py-2 sm:px-4 sm:py-3 md:px-6 md:py-4"
									>
										<h2
											class="text-base-content flex items-center gap-1.5 text-base font-black sm:gap-2 sm:text-lg md:text-xl"
										>
											<span class="bg-primary h-2 w-2 rounded-full sm:h-3 sm:w-3"></span> กลุ่ม A
										</h2>
										<div
											class="text-base-content/70 bg-base-100/50 rounded-full px-2 py-0.5 text-xs font-semibold sm:px-3 sm:py-1 sm:text-sm"
										>
											สองอันดับแรกผ่านเข้ารอบ
										</div>
									</div>
									<div class="overflow-x-auto">
										<table class="table-zebra table">
											<thead class="from-base-300 to-base-200 bg-gradient-to-r"
												><tr class="text-base-content/80 font-bold"
													><th class="text-base">ทีม</th><th class="text-center text-sm">รอบ</th><th
														class="text-center text-sm">ชนะ</th
													><th class="text-center text-sm">เสมอ</th><th class="text-center text-sm"
														>แพ้</th
													><th class="text-center text-sm">แต้ม</th></tr
												></thead
											><tbody
												><!--[--><tr
													class="hover:bg-base-200/50 bg-success/5 border-success border-l-4 transition-colors duration-200"
													><td class="py-4 font-bold"
														><div class="flex items-center gap-2">
															<!--[--><span class="bg-success h-2 w-2 rounded-full"></span><!--]-->
															<span class="badge bg-red-600 text-sm font-bold text-red-50 shadow-sm"
																>แดง</span
															>
														</div></td
													><td class="text-center text-xs font-semibold sm:text-sm">2</td><td
														class="text-success text-center text-xs font-semibold sm:text-sm">1</td
													><td class="text-warning text-center text-xs font-semibold sm:text-sm"
														>1</td
													><td class="text-error text-center text-xs font-semibold sm:text-sm">0</td
													><td class="text-primary text-center text-base font-black sm:text-lg"
														>4</td
													></tr
												><tr
													class="hover:bg-base-200/50  border-success border-l-4 transition-colors duration-200"
													><td class="py-4 font-bold"
														><div class="flex items-center gap-2">
															<!--[--><span class="bg-success h-2 w-2 rounded-full"></span><!--]-->
															<span
																class="badge bg-green-600 text-sm font-bold text-green-50 shadow-sm"
																>เขียว</span
															>
														</div></td
													><td class="text-center text-xs font-semibold sm:text-sm">1</td><td
														class="text-success text-center text-xs font-semibold sm:text-sm">0</td
													><td class="text-warning text-center text-xs font-semibold sm:text-sm"
														>1</td
													><td class="text-error text-center text-xs font-semibold sm:text-sm">0</td
													><td class="text-primary text-center text-base font-black sm:text-lg"
														>1</td
													></tr
												><tr
													class="hover:bg-base-200/50 bg-error/5 border-error border-l-4 transition-colors duration-200"
													><td class="py-4 font-bold"
														><div class="flex items-center gap-2">
															<!--[!--><span class="bg-error h-2 w-2 rounded-full"></span><!--]-->
															<span
																class="badge bg-blue-600 text-sm font-bold text-blue-50 shadow-sm"
																>น้ำเงิน</span
															>
														</div></td
													><td class="text-center text-xs font-semibold sm:text-sm">1</td><td
														class="text-success text-center text-xs font-semibold sm:text-sm">0</td
													><td class="text-warning text-center text-xs font-semibold sm:text-sm"
														>0</td
													><td class="text-error text-center text-xs font-semibold sm:text-sm">1</td
													><td class="text-primary text-center text-base font-black sm:text-lg"
														>0</td
													></tr
												><!--]--></tbody
											>
										</table>
									</div>
								</div>
								<div
									class="from-base-100 to-base-200 border-secondary/30 overflow-hidden rounded-xl border-2 bg-gradient-to-br shadow-xl transition-all duration-300 hover:shadow-2xl sm:rounded-2xl"
								>
									<div
										class="border-secondary/30 from-secondary/20 to-secondary/10 flex items-center justify-between border-b-2 bg-gradient-to-r px-3 py-2 sm:px-4 sm:py-3 md:px-6 md:py-4"
									>
										<h2
											class="text-base-content flex items-center gap-1.5 text-base font-black sm:gap-2 sm:text-lg md:text-xl"
										>
											<span class="bg-secondary h-2 w-2 rounded-full sm:h-3 sm:w-3"></span> กลุ่ม B
										</h2>
										<div
											class="text-base-content/70 bg-base-100/50 rounded-full px-2 py-0.5 text-xs font-semibold sm:px-3 sm:py-1 sm:text-sm"
										>
											สองอันดับแรกผ่านเข้ารอบ
										</div>
									</div>
									<div class="overflow-x-auto">
										<table class="table-zebra table">
											<thead class="from-base-300 to-base-200 bg-gradient-to-r"
												><tr class="text-base-content/80 font-bold"
													><th class="text-base">ทีม</th><th class="text-center text-sm">P</th><th
														class="text-center text-sm">W</th
													><th class="text-center text-sm">D</th><th class="text-center text-sm"
														>L</th
													><th class="text-center text-sm">PTS</th></tr
												></thead
											><tbody
												><!--[--><tr
													class="hover:bg-base-200/50 bg-success/5 border-success border-l-2 transition-colors duration-200 sm:border-l-4"
													><td class="py-2 font-bold sm:py-4"
														><div class="flex items-center gap-1.5 sm:gap-2">
															<!--[--><span
																class="bg-success h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2"
															></span><!--]-->
															<span
																class="badge bg-purple-600 text-xs font-bold text-purple-50 shadow-sm sm:text-sm"
																>ม่วง</span
															>
														</div></td
													><td class="text-center text-xs font-semibold sm:text-sm">1</td><td
														class="text-success text-center text-xs font-semibold sm:text-sm">1</td
													><td class="text-warning text-center text-xs font-semibold sm:text-sm"
														>0</td
													><td class="text-error text-center text-xs font-semibold sm:text-sm">0</td
													><td class="text-secondary text-center text-base font-black sm:text-lg"
														>3</td
													></tr
												><tr
													class="hover:bg-base-200/50 bg-success/5 border-success border-l-2 transition-colors duration-200 sm:border-l-4"
													><td class="py-2 font-bold sm:py-4"
														><div class="flex items-center gap-1.5 sm:gap-2">
															<!--[--><span
																class="bg-success h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2"
															></span><!--]-->
															<span
																class="badge bg-pink-500 text-xs font-bold text-pink-50 shadow-sm sm:text-sm"
																>ชมพู</span
															>
														</div></td
													><td class="text-center text-xs font-semibold sm:text-sm">1</td><td
														class="text-success text-center text-xs font-semibold sm:text-sm">0</td
													><td class="text-warning text-center text-xs font-semibold sm:text-sm"
														>1</td
													><td class="text-error text-center text-xs font-semibold sm:text-sm">0</td
													><td class="text-secondary text-center text-base font-black sm:text-lg"
														>1</td
													></tr
												><tr
													class="hover:bg-base-200/50 bg-error/5 border-error border-l-2 transition-colors duration-200 sm:border-l-4"
													><td class="py-2 font-bold sm:py-4"
														><div class="flex items-center gap-1.5 sm:gap-2">
															<!--[!--><span class="bg-error h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2"
															></span><!--]-->
															<span
																class="badge bg-yellow-500 text-xs font-bold text-black shadow-sm sm:text-sm"
																>เหลือง</span
															>
														</div></td
													><td class="text-center text-xs font-semibold sm:text-sm">2</td><td
														class="text-success text-center text-xs font-semibold sm:text-sm">0</td
													><td class="text-warning text-center text-xs font-semibold sm:text-sm"
														>1</td
													><td class="text-error text-center text-xs font-semibold sm:text-sm">1</td
													><td class="text-secondary text-center text-base font-black sm:text-lg"
														>1</td
													></tr
												><!--]--></tbody
											>
										</table>
									</div>
								</div>
							</div>
						</div>
					</div>
					<div class="text-center">
						<h4
							class="text-base-content mb-8 flex items-center justify-center gap-3 text-xl font-black sm:mb-10 sm:text-2xl"
						>
							<span class="bg-accent h-4 w-4 animate-pulse rounded-full"></span> Tournament Bracket
							<span class="bg-accent h-4 w-4 animate-pulse rounded-full"></span>
						</h4>
						<div class="hidden lg:block">
							<div class="relative">
								<svg
									class="pointer-events-none absolute inset-0 z-10"
									width="100%"
									height="600"
									viewBox="0 0 1000 600"
									xmlns="http://www.w3.org/2000/svg"
									><path
										d="M 150 150 L 250 150 L 250 200 L 450 200"
										stroke="hsl(var(--p))"
										stroke-width="3"
										fill="none"
										class="opacity-70"
									></path><path
										d="M 850 150 L 750 150 L 750 200 L 550 200"
										stroke="hsl(var(--s))"
										stroke-width="3"
										fill="none"
										class="opacity-70"
									></path><path
										d="M 150 400 L 250 400 L 250 450 L 450 450"
										stroke="hsl(var(--p))"
										stroke-width="3"
										fill="none"
										class="opacity-70"
									></path><path
										d="M 850 400 L 750 400 L 750 450 L 550 450"
										stroke="hsl(var(--s))"
										stroke-width="3"
										fill="none"
										class="opacity-70"
									></path></svg
								>
								<div
									class="from-base-50 to-base-100 border-accent/20 relative flex min-h-[600px] items-center justify-center rounded-3xl border-2 bg-gradient-to-br p-8"
								>
									<div class="absolute top-24 left-8">
										<div
											class="from-base-100 to-base-200 border-primary/30 relative z-20 w-56 rounded-2xl border-2 bg-gradient-to-br p-6 shadow-xl transition-all duration-300 hover:shadow-2xl"
										>
											<div
												class="text-primary mb-4 flex items-center justify-center gap-2 text-center text-lg font-black"
											>
												⚔️ Semi-Final 1
											</div>
											<div class="space-y-4">
												<div
													class="bg-base-200 border-base-300 hover:bg-base-300 rounded-xl border-2 p-4 text-center transition-colors duration-200"
												>
													<span class="badge bg-red-600 text-base font-bold text-red-50">Red</span>
												</div>
												<div class="text-primary text-center text-lg font-black">VS</div>
												<div
													class="bg-base-200 border-base-300 hover:bg-base-300 rounded-xl border-2 p-4 text-center transition-colors duration-200"
												>
													<span class="badge bg-pink-500 text-base font-bold text-pink-50"
														>Pink</span
													>
												</div>
											</div>
										</div>
									</div>
									<div class="absolute top-24 right-8">
										<div
											class="from-base-100 to-base-200 border-secondary/30 relative z-20 w-56 rounded-2xl border-2 bg-gradient-to-br p-6 shadow-xl transition-all duration-300 hover:shadow-2xl"
										>
											<div
												class="text-secondary mb-4 flex items-center justify-center gap-2 text-center text-lg font-black"
											>
												⚔️ Semi-Final 2
											</div>
											<div class="space-y-4">
												<div
													class="bg-base-200 border-base-300 hover:bg-base-300 rounded-xl border-2 p-4 text-center transition-colors duration-200"
												>
													<span class="badge bg-purple-600 text-base font-bold text-purple-50"
														>Purple</span
													>
												</div>
												<div class="text-secondary text-center text-lg font-black">VS</div>
												<div
													class="bg-base-200 border-base-300 hover:bg-base-300 rounded-xl border-2 p-4 text-center transition-colors duration-200"
												>
													<span class="badge bg-green-600 text-base font-bold text-green-50"
														>Green</span
													>
												</div>
											</div>
										</div>
									</div>
									<div class="relative z-20 flex flex-col items-center gap-20">
										<div
											class="from-warning/20 to-warning/10 border-warning hover:shadow-warning/25 relative mt-12 w-80 rounded-3xl border-4 bg-gradient-to-br p-8 shadow-2xl transition-all duration-300"
										>
											<div
												class="bg-warning absolute -top-3 left-1/2 -translate-x-1/2 transform rounded-full px-4 py-1 text-sm font-black text-black"
											>
												GRAND FINAL
											</div>
											<div class="mt-2 mb-6 text-center">
												<div
													class="text-base-content flex items-center justify-center gap-2 text-2xl font-black"
												>
													🏆 Championship
												</div>
											</div>
											<div class="space-y-4">
												<div
													class="bg-base-100 border-base-300 hover:bg-base-200 rounded-xl border-2 p-4 text-center shadow-lg transition-colors duration-200"
												>
													<span class="badge bg-blue-600 text-lg font-black text-blue-50">Blue</span
													>
												</div>
												<div class="text-warning text-center text-xl font-black">⚡ VS ⚡</div>
												<div
													class="bg-base-100 border-base-300 hover:bg-base-200 rounded-xl border-2 p-4 text-center shadow-lg transition-colors duration-200"
												>
													<span class="badge bg-purple-600 text-lg font-black text-purple-50"
														>Purple</span
													>
												</div>
											</div>
										</div>
										<div
											class="from-secondary/20 to-secondary/10 border-secondary hover:shadow-secondary/25 relative mb-12 w-80 rounded-3xl border-4 bg-gradient-to-br p-8 shadow-2xl transition-all duration-300"
										>
											<div
												class="bg-secondary absolute -top-3 left-1/2 -translate-x-1/2 transform rounded-full px-4 py-1 text-sm font-black text-white"
											>
												3RD PLACE
											</div>
											<div class="mt-2 mb-6 text-center">
												<div
													class="text-base-content flex items-center justify-center gap-2 text-2xl font-black"
												>
													🥉 Bronze Medal
												</div>
											</div>
											<div class="space-y-4">
												<div
													class="bg-base-100 border-base-300 hover:bg-base-200 rounded-xl border-2 p-4 text-center shadow-lg transition-colors duration-200"
												>
													<span class="badge bg-red-600 text-lg font-black text-red-50">Red</span>
												</div>
												<div class="text-secondary text-center text-xl font-black">⚡ VS ⚡</div>
												<div
													class="bg-base-100 border-base-300 hover:bg-base-200 rounded-xl border-2 p-4 text-center shadow-lg transition-colors duration-200"
												>
													<span class="badge bg-yellow-500 text-lg font-black text-black"
														>Yellow</span
													>
												</div>
											</div>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
				<div
					class="from-base-100 to-base-200 border-accent/30 mt-10 rounded-2xl border-2 bg-gradient-to-r p-6 text-center shadow-xl sm:mt-12"
				>
					<div class="text-base-content text-base font-semibold sm:text-lg">
						<span class="mr-2 text-2xl">📋</span>
						<strong class="text-accent">Tournament Format:</strong>
						<span class="text-primary font-bold">Group Stage</span>
						→ <span class="text-secondary font-bold">Cross Semi-Finals</span> →
						<span class="text-warning font-bold">Final</span>
						+ <span class="text-info font-bold">3rd Place</span>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>

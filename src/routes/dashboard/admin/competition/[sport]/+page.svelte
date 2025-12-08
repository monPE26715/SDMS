<script lang="ts">
	import { page } from '$app/state';
	import { sportGroupStage, sportKnockoutMatches } from '$lib/stores';
	import { randomId } from '$lib/stores/sport_schedules.svelte';
	import { ColorNames } from '$lib/types/types';
	import { insertGroupStageTeam, insertNewMatch, isoStringToThaiDateAndTime } from '$lib/utils';
	import { onMount } from 'svelte';
	import type { PageData } from './$types';
	const { data }: { data: PageData } = $props();

	let showScheduleLinkModal = $state(false);

	const sport_id: string = page.params.sport ?? '';
	let sport_type: string = $state('');
	let currentGroupStageData: Record<string, any> = $state({});
	sportGroupStage.set(data.AllGroupStageTeam);
	sportGroupStage.subscribe((value) => {
		currentGroupStageData = value;
	});

	let currentKnockoutMatches: Record<string, any> = $state({});
	sportKnockoutMatches.set(data.allSportMatches);
	sportKnockoutMatches.subscribe((value) => {
		currentKnockoutMatches = value;
	});

	let groupAMatches = $derived.by(() => currentKnockoutMatches[sport_type]?.['A'] ?? []);
	let groupBMatches = $derived.by(() => currentKnockoutMatches[sport_type]?.['B'] ?? []);

	$inspect(currentKnockoutMatches);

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

	async function generateKnockoutGroup(groupName: string, teams: string[]) {
		const group: any = [];

		for (const team of teams) {
			let newRow = await insertGroupStageTeam(
				randomId(),
				sport_id,
				sport_type,
				team,
				groupName,
				0,
				0,
				0,
				0,
				0
			);
			group.push(newRow);
		}

		return group;
	}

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

	async function generateMatches(
		sportId: string,
		sportType: string,
		GroupName: string,
		teams: string[]
	) {
		const matches: any = [];

		let matchIndex = 1;

		for (let i = 0; i < teams.length; i++) {
			for (let j = i + 1; j < teams.length; j++) {
				const matchId = `match_id_${matchIndex.toString().padStart(2, '0')}`;

				matches[matchId] = {
					team1: teams[i],
					team2: teams[j],
					team_win: '',
					team_lost: '',
					team1_score: 0,
					team2_score: 0,
					state: 'none'
				};
				let match = await insertNewMatch(
					`${randomId()}_${GroupName}`,
					sportId,
					sportType,
					'knockout',
					teams[i],
					teams[j],
					0,
					0,
					'',
					'',
					false,
					false,
					'none'
				);
				matches.push(match);
				matchIndex++;
			}
		}

		return matches;
	}

	async function createGroups(sport_type: string) {
		if (hasDuplicates()) {
			isDuplicated = true;
			return;
		}
		isDuplicated = false;
		let newGroupStageData = currentGroupStageData;
		newGroupStageData[sport_type]['A'] = await generateKnockoutGroup('A', Object.values(groupA));
		newGroupStageData[sport_type]['B'] = await generateKnockoutGroup('B', Object.values(groupB));
		let newKnockoutMatches = currentKnockoutMatches;

		if (newKnockoutMatches[sport_type] == undefined) newKnockoutMatches[sport_type] = {};

		newKnockoutMatches[sport_type]['A'] = await generateMatches(
			sport_id,
			sport_type,
			'A',
			Object.values(groupA)
		);
		newKnockoutMatches[sport_type]['B'] = await generateMatches(
			sport_id,
			sport_type,
			'B',
			Object.values(groupB)
		);

		sportGroupStage.set(newGroupStageData);
		sportKnockoutMatches.set(newKnockoutMatches);
		console.log(currentGroupStageData);
		console.log(currentKnockoutMatches);
	}
	$inspect(Object.keys(currentGroupStageData[sport_type] || {}));

	function openScheduleLinkModal(match_id: string, team1: string, team2: string) {}
</script>

<div class="bg-base-100 min-h-screen py-8">
	<div class="mx-auto max-w-7xl px-4">
		<div class="w-full">
			<div
				class="border-base-300 rounded-xl border bg-[var(--menu-background)] p-3 sm:p-6 lg:col-span-3"
			>
				<div class="sticky top-[7rem] z-40 flex justify-center">
					<div
						class="bg-base-100 flex flex-row items-center justify-center gap-5 rounded-xl px-4 py-2 shadow-sm"
					>
						{data.allSport[sport_id]}
						<select
							class="select select-bordered rounded-4xl"
							oninput={(e) => {
								const selected = e.currentTarget.value; // get the selected sport_type
								if (Object.keys(currentGroupStageData[selected]).length === 0) {
									groupA = {
										slot1: 'TBD',
										slot2: 'TBD',
										slot3: 'TBD'
									};
									groupB = {
										slot1: 'TBD',
										slot2: 'TBD',
										slot3: 'TBD'
									};
								} else {
									groupA = {
										slot1: currentGroupStageData[selected]?.['A'][0]?.team ?? 'TBD',
										slot2: currentGroupStageData[selected]?.['A'][1]?.team ?? 'TBD',
										slot3: currentGroupStageData[selected]?.['A'][2]?.team ?? 'TBD'
									};
									groupB = {
										slot1: currentGroupStageData[selected]?.['B'][0]?.team ?? 'TBD',
										slot2: currentGroupStageData[selected]?.['B'][1]?.team ?? 'TBD',
										slot3: currentGroupStageData[selected]?.['B'][2]?.team ?? 'TBD'
									};
								}
								if (Object.keys(currentGroupStageData[selected]).length === 0) {
									groupA = {
										slot1: 'TBD',
										slot2: 'TBD',
										slot3: 'TBD'
									};
									groupB = {
										slot1: 'TBD',
										slot2: 'TBD',
										slot3: 'TBD'
									};
								} else {
									groupA = {
										slot1: currentGroupStageData[selected]?.['A'][0]?.team ?? 'TBD',
										slot2: currentGroupStageData[selected]?.['A'][1]?.team ?? 'TBD',
										slot3: currentGroupStageData[selected]?.['A'][2]?.team ?? 'TBD'
									};
									groupB = {
										slot1: currentGroupStageData[selected]?.['B'][0]?.team ?? 'TBD',
										slot2: currentGroupStageData[selected]?.['B'][1]?.team ?? 'TBD',
										slot3: currentGroupStageData[selected]?.['B'][2]?.team ?? 'TBD'
									};
								}
								console.log(currentKnockoutMatches);
							}}
							bind:value={sport_type}
						>
							{#each data.sportType as type}
								<option value={type}>{data.allSportType[type]}</option>
							{/each}
						</select>
					</div>
				</div>

				<h3 class="text-base-content mb-4 text-center text-lg font-bold sm:mb-8 sm:text-xl">
					<!-- Rest of your content -->
				</h3>

				{#if sport_type}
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
																	disabled={Object.keys(currentGroupStageData[sport_type]).length !=
																		0}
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
																	disabled={Object.keys(currentGroupStageData[sport_type]).length !=
																		0}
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
								{#if Object.keys(currentGroupStageData[sport_type] || {}).length === 0}
									<button
										class="btn btn-soft btn-success mb-5 w-1/2 rounded-4xl"
										onclick={() => createGroups(sport_type)}
									>
										สร้างการแข่งขัน
									</button>

									{#if isDuplicated}
										<div class="text-error">
											พบทีมซ้ำหรือพบกลุ่มที่ใส่ทีมไม่ครบ กรุณาเลือกทีมใหม่อีกครั้ง
										</div>
									{/if}
								{/if}
								{#if Object.keys(currentGroupStageData[sport_type] || {}).length !== 0}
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
															><th class="text-base">ทีม</th><th class="text-center text-sm">รอบ</th
															><th class="text-center text-sm">ชนะ</th><th
																class="text-center text-sm">เสมอ</th
															><th class="text-center text-sm">แพ้</th><th
																class="text-center text-sm">แต้ม</th
															></tr
														></thead
													><tbody>
														{#each currentGroupStageData[sport_type]['A'] as team}
															<!--[--><tr
																class="hover:bg-base-200/50 border-l-success border-l-4 transition-colors duration-200"
																><td class="py-4 font-bold"
																	><div class="flex items-center gap-2">
																		<!--[--><span class="bg-success h-2 w-2 rounded-full"
																		></span><!--]-->
																		<span
																			class={`badge ${gradientClasses[team.team]} text-sm font-bold text-red-50 shadow-sm`}
																			>{colorThaiName[team.team]}</span
																		>
																	</div></td
																><td class="text-center text-xs font-semibold sm:text-sm"
																	>{team.played}</td
																><td
																	class="text-success text-center text-xs font-semibold sm:text-sm"
																	>{team.win}</td
																><td
																	class="text-warning text-center text-xs font-semibold sm:text-sm"
																	>{team.draw}</td
																><td class="text-error text-center text-xs font-semibold sm:text-sm"
																	>{team.lose}</td
																><td
																	class="text-primary text-center text-base font-black sm:text-lg"
																	>{team.point}</td
																></tr
															>
														{/each}
													</tbody>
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
													<span class="bg-secondary h-2 w-2 rounded-full sm:h-3 sm:w-3"></span> กลุ่ม
													B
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
															><th class="text-base">ทีม</th><th class="text-center text-sm">P</th
															><th class="text-center text-sm">W</th><th class="text-center text-sm"
																>D</th
															><th class="text-center text-sm">L</th><th class="text-center text-sm"
																>PTS</th
															></tr
														></thead
													><tbody
														>{#each currentGroupStageData[sport_type]['B'] as team}
															<!--[--><tr
																class="hover:bg-base-200/50 border-l-success border-l-4 transition-colors duration-200"
																><td class="py-4 font-bold"
																	><div class="flex items-center gap-2">
																		<!--[--><span class="bg-success h-2 w-2 rounded-full"
																		></span><!--]-->
																		<span
																			class={`badge ${gradientClasses[team.team]} text-sm font-bold text-red-50 shadow-sm`}
																			>{colorThaiName[team.team]}</span
																		>
																	</div></td
																><td class="text-center text-xs font-semibold sm:text-sm"
																	>{team.played}</td
																><td
																	class="text-success text-center text-xs font-semibold sm:text-sm"
																	>{team.win}</td
																><td
																	class="text-warning text-center text-xs font-semibold sm:text-sm"
																	>{team.draw}</td
																><td class="text-error text-center text-xs font-semibold sm:text-sm"
																	>{team.lose}</td
																><td
																	class="text-primary text-center text-base font-black sm:text-lg"
																	>{team.point}</td
																></tr
															>
														{/each}</tbody
													>
												</table>
											</div>
										</div>
									</div>
									<div class="text-accent mb-3 text-2xl font-bold">ตารางการแข่งขัน</div>
									<div
										class="mb-6 grid grid-cols-1 gap-4 sm:mb-8 sm:gap-6 md:mb-12 md:gap-8 lg:grid-cols-2"
									>
										<div
											class="from-base-100 to-base-200 border-accent/30 overflow-hidden rounded-xl border-2 bg-gradient-to-br shadow-xl transition-all duration-300 hover:shadow-2xl sm:rounded-2xl"
										>
											<div
												class="border-accent/30 from-accent/20 to-accent/10 flex items-center justify-between border-b-2 bg-gradient-to-r px-3 py-2 sm:px-4 sm:py-3 md:px-6 md:py-4"
											>
												<h2
													class="text-base-content flex items-center gap-1.5 text-base font-black sm:gap-2 sm:text-lg md:text-xl"
												>
													<span class=" h-2 w-2 rounded-full sm:h-3 sm:w-3"></span> กลุ่ม A
												</h2>
											</div>
											<div class="overflow-x-auto">
												<table class="table-zebra table">
													<thead class="from-base-300 to-base-200 bg-gradient-to-r"
														><tr class="text-base-content/80 font-bold"
															><th class="text-base">ทีมที่ 1</th><th class="text-base">ทีมที่ 2</th
															><th class="text-center text-sm">คะแนน</th><th
																class="text-center text-sm">วันที่</th
															>
															<th class="text-center text-sm">การแข่งขัน</th></tr
														></thead
													><tbody
														>{#if groupAMatches.length > 0}
															{#each groupAMatches as match}
																<!--[--><tr
																	class="hover:bg-base-200/50 border-l-success border-l-4 transition-colors duration-200"
																	><td class="py-4 font-bold"
																		><div class="flex items-center gap-2">
																			<span
																				class={`badge ${gradientClasses[match.team1]}  text-sm font-bold text-red-50 shadow-sm`}
																				>{colorThaiName[match.team1]}</span
																			>
																		</div></td
																	><td class="py-4 font-bold"
																		><div class="flex items-center gap-2">
																			<span
																				class={`badge ${gradientClasses[match.team2]}  text-sm font-bold text-red-50 shadow-sm`}
																				>{colorThaiName[match.team2]}</span
																			>
																		</div></td
																	><td class="text-center text-xs font-semibold sm:text-sm"
																		>{match.team1_score} - {match.team2_score}</td
																	><td
																		class="text-success text-center text-xs font-semibold sm:text-sm"
																	>
																		{#if match.schedules && match.schedules?.datetime}
																			<div
																				class="text-center text-xs font-semibold text-gray-700 sm:text-sm"
																			>
																				{isoStringToThaiDateAndTime(match.schedules?.datetime).date}
																			</div>
																		{:else}
																			<div
																				class="text-center text-xs font-semibold text-gray-600 sm:text-sm"
																			>
																				ยังไม่มีกำหนดการ
																			</div>
																		{/if}
																	</td><td
																		class="text-primary text-center text-base font-black sm:text-lg"
																	>
																		{#if match.is_ended == true}
																			<div class="text-success font-semibold">เสร็จสิ้น</div>
																		{:else}
																			<button class="btn btn-soft btn-warning"
																				>{#if match.schedules}
																					เชื่อมต่อแล้ว
																				{:else}
																					จัดการ
																				{/if}</button
																			>
																		{/if}
																	</td></tr
																>
															{/each}{/if}</tbody
													>
												</table>
											</div>
										</div>
										<div
											class="from-base-100 to-base-200 border-accent/30 overflow-hidden rounded-xl border-2 bg-gradient-to-br shadow-xl transition-all duration-300 hover:shadow-2xl sm:rounded-2xl"
										>
											<div
												class="border-accent/30 from-accent/20 to-accent/10 flex items-center justify-between border-b-2 bg-gradient-to-r px-3 py-2 sm:px-4 sm:py-3 md:px-6 md:py-4"
											>
												<h2
													class="text-base-content flex items-center gap-1.5 text-base font-black sm:gap-2 sm:text-lg md:text-xl"
												>
													<span class=" h-2 w-2 rounded-full sm:h-3 sm:w-3"></span> กลุ่ม B
												</h2>
											</div>
											<div class="overflow-x-auto">
												<table class="table-zebra table">
													<thead class="from-base-300 to-base-200 bg-gradient-to-r"
														><tr class="text-base-content/80 font-bold"
															><th class="text-base">ทีมที่ 1</th><th class="text-base">ทีมที่ 2</th
															><th class="text-center text-sm">คะแนน</th><th
																class="text-center text-sm">ทีมชนะ</th
															>
															<th class="text-center text-sm">ทีมแพ้</th><th
																class="text-center text-sm">การแข่งขัน</th
															></tr
														></thead
													><tbody
														>{#if groupBMatches.length > 0}
															{#each groupBMatches as match}
																<!--[--><tr
																	class="hover:bg-base-200/50 border-l-success border-l-4 transition-colors duration-200"
																	><td class="py-4 font-bold"
																		><div class="flex items-center gap-2">
																			<span
																				class={`badge ${gradientClasses[match.team1]}  text-sm font-bold text-red-50 shadow-sm`}
																				>{colorThaiName[match.team1]}</span
																			>
																		</div></td
																	><td class="py-4 font-bold"
																		><div class="flex items-center gap-2">
																			<span
																				class={`badge ${gradientClasses[match.team2]}  text-sm font-bold text-red-50 shadow-sm`}
																				>{colorThaiName[match.team2]}</span
																			>
																		</div></td
																	><td class="text-center text-xs font-semibold sm:text-sm"
																		>{match.team1_score} - {match.team2_score}</td
																	><td
																		class="text-success text-center text-xs font-semibold sm:text-sm"
																		>{match.team_win}</td
																	><td
																		class="text-warning text-center text-xs font-semibold sm:text-sm"
																		>{match.team_lost}</td
																	><td>
																		<button class="btn btn-soft btn-warning"
																			>{#if match.schedules}
																				เชื่อมต่อแล้ว
																			{:else}
																				จัดการ
																			{/if}</button
																		></td
																	></tr
																>
															{/each}{/if}</tbody
													>
												</table>
											</div>
										</div>
									</div>
								{/if}
							</div>
						</div>
						<div class="text-center">
							<h4
								class="text-base-content mb-8 flex items-center justify-center gap-3 text-xl font-black sm:mb-10 sm:text-2xl"
							>
								<span class="bg-accent h-4 w-4 animate-pulse rounded-full"></span> Tournament
								Bracket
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
														<span class="badge bg-red-600 text-base font-bold text-red-50">Red</span
														>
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
														<span class="badge bg-blue-600 text-lg font-black text-blue-50"
															>Blue</span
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
				{/if}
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

{#if showScheduleLinkModal}
	<!-- <div class="modal modal-open">
		<div class="modal-box rounded-2xl bg-[var(--menu-background)]">
			<h3 class="mb-4 text-center text-lg font-bold">ยืนยันการลบ</h3>

			<div class="mb-5 text-center text-gray-400">
				<!-- คุณต้องการลบ "{currentRemoveType?.thai_name}" หรือไม่
			</div>


			<div class=" flex w-full justify-between gap-1">
				<button class="btn btn-soft btn-info w-1/2" onclick={() => console.log()}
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
	</div> -->
{/if}

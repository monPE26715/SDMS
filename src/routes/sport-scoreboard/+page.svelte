<script lang="ts">
	// i18n (don't redeclare const $t = t; just use {$t('key')})
	import { t } from '$lib/i18n';
	import { page } from '$app/stores';

	import type { PageData } from './$types';
	const { data }: { data: PageData } = $props();

	// ---------- Types ----------
	type ColorName = 'Red' | 'Blue' | 'Green' | 'Yellow' | 'Purple' | 'Pink';
	type GroupName = 'A' | 'B';
	type MatchStatus = 'upcoming' | 'active' | 'finished';

	type SportType = string;
	type SportInfo = {
		name: string;
		types: SportType[];
	};

	type Match = {
		id: string;
		teamA: ColorName;
		teamB: ColorName;
		scoreA: number | null;
		scoreB: number | null;
		played: boolean;
		status: MatchStatus;
	};

	type Group = {
		name: GroupName;
		teams: ColorName[]; // 3 each
		matches: Match[]; // 3 matches (round-robin)
	};

	type Knockout = {
		semi1: Match; // A1 vs B2
		semi2: Match; // B1 vs A2
		third: Match; // Losers of semis
		final: Match; // Winners of semis
	};

	type Tournament = {
		sport: string;
		type: string;
		groups: { A: Group; B: Group };
		ko: Knockout;
	};

	type Row = {
		team: { id: ColorName; name: string; badge: string };
		P: number;
		W: number;
		D: number;
		L: number;
		F: number;
		A: number;
		GD: number;
		Pts: number;
	};

	// Sports configuration
	const SPORTS: SportInfo[] = [
		{ name: 'Football', types: ['Junior', 'Senior'] },
		{ name: 'Basketball', types: ['Junior', 'Senior'] },
		{ name: 'Basketball 3x3', types: ['Junior to Senior', 'Female'] },
		{ name: 'Volleyball', types: ['Junior', 'Senior', 'Female'] },
		{ name: 'Chairball', types: ['Female'] },
		{ name: 'Table Tennis', types: ['Junior Grade', 'Middle Grade', 'Senior Grade', 'Female'] },
		{
			name: 'Petanque',
			types: [
				'Duo Junior',
				'Triple Junior',
				'Duo Senior',
				'Triple Senior',
				'Duo Female',
				'Triple Female'
			]
		},
		{ name: 'E-Sport', types: ['Junior', 'Mix'] },
		{ name: 'Badminton', types: ['Junior', 'Senior', 'Female'] },
		{ name: 'Sepaktakraw', types: ['Junior', 'Senior'] },
		{ name: 'Running 100m', types: ['Junior Grade', 'Middle Grade', 'Senior Grade', 'Female'] },
		{ name: 'Running 200m', types: ['Junior Grade', 'Middle Grade', 'Senior Grade', 'Female'] },
		{ name: 'Running 400m', types: ['Junior Grade', 'Middle Grade', 'Senior Grade', 'Female'] },
		{ name: 'Running 800m', types: ['Junior Grade', 'Middle Grade', 'Senior Grade', 'Female'] },
		{ name: 'Running 1500m', types: ['Junior to Senior', 'Female'] },
		{ name: 'Running 4x100m', types: ['Junior Grade', 'Middle Grade', 'Senior Grade', 'Female'] }
	];

	// ---------- State ----------
	let selectedSport: string = $state('none');
	let selectedType: string = $state('none');

	// Get available types for selected sport
	let availableTypes = $derived(() => {
		const sport = SPORTS.find((s) => s.name === selectedSport);
		return sport ? sport.types : [];
	});

	// Update selectedType when sport changes
	$effect(() => {
		const sport = SPORTS.find((s) => s.name === selectedSport);
		if (sport && !sport.types.includes(selectedType)) {
			selectedType = sport.types[0];
		}
	});

	// ---------- UI helpers ----------
	const BADGE: Record<ColorName, string> = {
		Red: 'badge bg-red-600 text-red-50',
		Blue: 'badge bg-blue-600 text-blue-50',
		Green: 'badge bg-green-600 text-green-50',
		Yellow: 'badge bg-yellow-500 text-black',
		Purple: 'badge bg-purple-600 text-purple-50',
		Pink: 'badge bg-pink-500 text-pink-50'
	};
	const badge = (c: ColorName | null) => (c ? BADGE[c] : 'badge');

	function statusBadgeClass(s: MatchStatus): string {
		// per your swap: Finished=red, Active=green, Upcoming=neutral
		if (s === 'finished') return 'badge bg-red-600 text-red-50';
		if (s === 'active') return 'badge bg-green-600 text-green-50';
		return 'badge bg-base-300 text-base-content/70';
	}

	// ---------- Demo data (compute standings from matches, but don't render matches) ----------
	function initTournament(sport = 'Football'): Tournament {
		const A: Group = {
			name: 'A',
			teams: ['Red', 'Blue', 'Green'],
			matches: [
				{
					id: 'A1',
					teamA: 'Red',
					teamB: 'Blue',
					scoreA: 2,
					scoreB: 1,
					played: true,
					status: 'finished'
				},
				{
					id: 'A2',
					teamA: 'Red',
					teamB: 'Green',
					scoreA: 1,
					scoreB: 1,
					played: true,
					status: 'finished'
				},
				{
					id: 'A3',
					teamA: 'Blue',
					teamB: 'Green',
					scoreA: null,
					scoreB: null,
					played: false,
					status: 'upcoming'
				}
			]
		};
		const B: Group = {
			name: 'B',
			teams: ['Yellow', 'Purple', 'Pink'],
			matches: [
				{
					id: 'B1',
					teamA: 'Yellow',
					teamB: 'Purple',
					scoreA: 0,
					scoreB: 3,
					played: true,
					status: 'finished'
				},
				{
					id: 'B2',
					teamA: 'Yellow',
					teamB: 'Pink',
					scoreA: 2,
					scoreB: 2,
					played: true,
					status: 'finished'
				},
				{
					id: 'B3',
					teamA: 'Purple',
					teamB: 'Pink',
					scoreA: null,
					scoreB: null,
					played: false,
					status: 'upcoming'
				}
			]
		};
		const ko: Knockout = {
			semi1: {
				id: 'S1',
				teamA: 'Red',
				teamB: 'Purple',
				scoreA: null,
				scoreB: null,
				played: false,
				status: 'upcoming'
			},
			semi2: {
				id: 'S2',
				teamA: 'Blue',
				teamB: 'Yellow',
				scoreA: null,
				scoreB: null,
				played: false,
				status: 'upcoming'
			},
			third: {
				id: 'T3',
				teamA: 'Red',
				teamB: 'Yellow',
				scoreA: null,
				scoreB: null,
				played: false,
				status: 'upcoming'
			},
			final: {
				id: 'F',
				teamA: 'Blue',
				teamB: 'Purple',
				scoreA: null,
				scoreB: null,
				played: false,
				status: 'upcoming'
			}
		};
		return { sport, type: selectedType, groups: { A, B }, ko };
	}

	// Update selectedType when sport changes
	$effect(() => {
		const sport = SPORTS.find((s) => s.name === selectedSport);
		if (sport && !sport.types.includes(selectedType)) {
			selectedType = sport.types[0];
		}
	});

	let tournament = $derived(initTournament(selectedSport));

	// ---------- Standings from matches ----------
	function mkRow(id: ColorName): Row {
		return {
			team: { id, name: id, badge: BADGE[id] },
			P: 0,
			W: 0,
			D: 0,
			L: 0,
			F: 0,
			A: 0,
			GD: 0,
			Pts: 0
		};
	}

	function tableFor(g: Group): Row[] {
		const rows: Record<ColorName, Row> = {
			Red: mkRow('Red'),
			Blue: mkRow('Blue'),
			Green: mkRow('Green'),
			Yellow: mkRow('Yellow'),
			Purple: mkRow('Purple'),
			Pink: mkRow('Pink')
		};
		const inG = new Set<ColorName>(g.teams);

		for (const m of g.matches) {
			if (!m.played || m.scoreA == null || m.scoreB == null) continue;
			if (!inG.has(m.teamA) || !inG.has(m.teamB)) continue;

			const A = rows[m.teamA],
				B = rows[m.teamB];
			A.P++;
			B.P++;
			A.F += m.scoreA;
			A.A += m.scoreB;
			B.F += m.scoreB;
			B.A += m.scoreA;

			if (m.scoreA > m.scoreB) {
				A.W++;
				A.Pts += 3;
				B.L++;
			} else if (m.scoreB > m.scoreA) {
				B.W++;
				B.Pts += 3;
				A.L++;
			} else {
				A.D++;
				B.D++;
				A.Pts++;
				B.Pts++;
			}
		}
		for (const id of g.teams) rows[id].GD = rows[id].F - rows[id].A;

		return g.teams
			.map((id) => rows[id])
			.sort((a, b) => b.Pts - a.Pts || a.team.name.localeCompare(b.team.name));
	}

	let tableA = $derived((): Row[] => tableFor(tournament.groups.A));
	let tableB = $derived((): Row[] => tableFor(tournament.groups.B));

	let A1 = $derived((): ColorName | null => tableA()[0]?.team.id ?? null);
	let A2 = $derived((): ColorName | null => tableA()[1]?.team.id ?? null);
	let B1 = $derived((): ColorName | null => tableB()[0]?.team.id ?? null);
	let B2 = $derived((): ColorName | null => tableB()[1]?.team.id ?? null);

	// Knockout fixture built from top-2 of each group
	let ko = $derived((): Knockout => {
		const base = tournament.ko;
		const semi1: Match = {
			...base.semi1,
			teamA: A1() ?? base.semi1.teamA,
			teamB: B2() ?? base.semi1.teamB
		};
		const semi2: Match = {
			...base.semi2,
			teamA: B1() ?? base.semi2.teamA,
			teamB: A2() ?? base.semi2.teamB
		};
		return { ...base, semi1, semi2 };
	});

	// Placements (based on KO scores if you set them later)
	function winnerOf(m: Match): ColorName | null {
		if (!m.played || m.scoreA == null || m.scoreB == null) return null;
		if (m.scoreA > m.scoreB) return m.teamA;
		if (m.scoreB > m.scoreA) return m.teamB;
		return null;
	}
	let placements = $derived(() => {
		const k = ko();
		const champ = winnerOf(k.final);
		const second = champ ? (champ === k.final.teamA ? k.final.teamB : k.final.teamA) : null;
		const third = winnerOf(k.third);
		const fourth = third ? (third === k.third.teamA ? k.third.teamB : k.third.teamA) : null;
		return { champ, second, third, fourth };
	});
</script>

<div class="from-base-100 to-base-200 min-h-screen bg-gradient-to-br py-4 sm:py-6 md:py-8">
	<div class="mx-auto max-w-7xl px-2 sm:px-4">
		<!-- Navigation Buttons -->
		<div class="mb-4 flex justify-center gap-2 sm:mb-6 sm:gap-4">
			<a
				href="/scoreboard"
				class="btn btn-sm sm:btn-md {$page.url.pathname === '/scoreboard'
					? 'btn-primary'
					: 'btn-outline btn-primary'} rounded-lg px-3 py-1 sm:px-6 sm:py-2"
			>
				{$t('nav.overall_scoreboard')}
			</a>
			<a
				href="/sport-scoreboard"
				class="btn btn-sm sm:btn-md {$page.url.pathname === '/sport-scoreboard'
					? 'btn-primary'
					: 'btn-outline btn-primary'} rounded-lg px-3 py-1 sm:px-6 sm:py-2"
			>
				{$t('nav.sport_scoreboard')}
			</a>
		</div>

		<!-- Header -->
		<div
			class="card from-primary/10 to-secondary/10 border-primary/20 mb-4 rounded-2xl border-2 bg-gradient-to-r shadow-xl backdrop-blur-sm sm:mb-6 md:mb-8 md:rounded-3xl"
		>
			<div
				class="card-body flex flex-col gap-3 p-4 sm:gap-4 sm:p-6 md:flex-row md:items-center md:justify-between md:gap-6 md:p-8"
			>
				<div class="space-y-1 sm:space-y-2">
					<h1
						class="text-base-content text-xl font-black tracking-tight sm:text-2xl md:text-3xl lg:text-4xl"
					>
						🏆 {$t('scoreboard_page.title') ?? 'Sport Scoreboard'}
					</h1>
					<p class="text-base-content/70 text-sm font-medium sm:text-base md:text-lg">
						{$t('scoreboard_page.subtitle') ?? 'Group standings and tournament bracket'}
					</p>
				</div>
				<div
					class="bg-base-100/80 border-base-300/50 flex flex-col items-start gap-2 rounded-xl border p-3 backdrop-blur-sm sm:flex-row sm:items-center sm:gap-4 sm:rounded-2xl sm:p-4"
				>
					<div class="flex items-center gap-1.5 sm:gap-2">
						<label for="sport-select" class="text-base-content/80 text-xs font-semibold sm:text-sm"
							>{$t('scoreboard_page.select_sport') ?? 'Select sport'}</label
						>
						<select
							id="sport-select"
							class="select select-bordered select-primary select-sm bg-base-100 sm:select-md"
							bind:value={selectedSport}
						>
							<option value="none" disabled={true}>โปรดเลือกกีฬา</option>
							{#each data.sportname as sport}
								<option value={sport.sport_id}>{sport.thai_name}</option>
							{/each}
						</select>
					</div>
					<div class="flex items-center gap-1.5 sm:gap-2">
						<label for="type-select" class="text-base-content/80 text-xs font-semibold sm:text-sm"
							>{$t('scoreboard_page.select_type') ?? 'Type'}</label
						>
						<select
							id="type-select"
							class="select select-bordered select-secondary select-sm bg-base-100 sm:select-md"
							bind:value={selectedType}
						>
							<option value="none" disabled={true}>โปรดเลือกประเภท</option>
							{#each data.allSportType[selectedSport] as type}
								<option value={type}>{data.typeThaiName[type]}</option>
							{/each}
						</select>
					</div>
				</div>
			</div>
		</div>


		
		<!-- “6-team” Bracket overview (groups on the left, KO on the right) -->
		<div class="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
			<!-- Tournament Bracket Visualization -->
			<div class="bg-base-200 border-base-300 rounded-xl border p-3 sm:p-6 lg:col-span-3">
				<h3 class="text-base-content mb-4 text-center text-lg font-bold sm:mb-8 sm:text-xl">
					{$t('scoreboard_page.tournament_bracket') ?? 'Tournament Bracket'}
				</h3>

				<div class="space-y-4 sm:space-y-6 md:space-y-10">
					<!-- Group Stage (3→2 Elimination) -->
					<div class="text-center">
						<h4
							class="from-primary via-accent to-secondary mb-8 bg-gradient-to-r bg-clip-text text-2xl font-bold text-transparent"
						>
							⚔️ รอบที่ 1 แบ่งกลุ่ม (Group Stage) ⚔️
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
										<div class="group relative">
											<div
												class="min-w-[200px] transform rounded-2xl border-2 border-gray-700 bg-gradient-to-r p-4 transition-all duration-300 group-hover:scale-105"
											>
												<div class="flex items-center justify-between">
													<div class="flex items-center gap-2">
														<span
															class="badge pink-gradient aspect-square w-1/4 rounded-4xl text-lg font-bold text-white"
														></span>
														<span class="w-3/4 text-[1rem] font-bold text-white">ชมพู</span>
													</div>
												</div>
											</div>
										</div>
										<div class="group relative">
											<div
												class="min-w-[200px] transform rounded-2xl border-2 border-gray-700 bg-gradient-to-r p-4 transition-all duration-300 group-hover:scale-105"
											>
												<div class="flex items-center justify-between">
													<div class="flex items-center gap-2">
														<span
															class="badge yellow-gradient aspect-square w-1/4 rounded-4xl text-lg font-bold text-white"
														></span>
														<span class="w-3/4 text-[1rem] font-bold text-white">เหลือง</span>
													</div>
												</div>
											</div>
										</div>
										<div class="group relative">
											<div
												class="min-w-[200px] transform rounded-2xl border-2 border-gray-700 bg-gradient-to-r p-4 transition-all duration-300 group-hover:scale-105"
											>
												<div class="flex items-center justify-between">
													<div class="flex items-center gap-2">
														<span
															class="badge purple-gradient aspect-square w-1/4 rounded-4xl text-lg font-bold text-white"
														></span>
														<span class="w-3/4 text-[1rem] font-bold text-white">ม่วง</span>
													</div>
												</div>
											</div>
										</div>
									</div>
								</div>
								<div class="flex flex-col items-center gap-2">
									<div class="relative mb-6"></div>
									<div class="to-or rounded-xl bg-gradient-to-r p-3 text-center shadow-lg">
										<div class="text-accent mb-1 text-sm font-bold">GroupStage</div>
										<div class="text-accent text-xs whitespace-pre-wrap">
											มีเพียง 2 ทีมที่มีคะแนนสูงที่สุดของแต่ละกลุ่มที่ผ่านเข้ารอบต่อไป
										</div>
									</div>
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
										<div class="group relative">
											<div
												class="min-w-[200px] transform rounded-2xl border-2 border-gray-700 bg-gradient-to-r p-4 transition-all duration-300 group-hover:scale-105"
											>
												<div class="flex items-center justify-between">
													<div class="flex items-center gap-2">
														<span
															class="badge green-gradient aspect-square w-1/4 rounded-4xl text-lg font-bold text-white"
														></span>
														<span class="w-3/4 text-[1rem] font-bold text-white">เขียว</span>
													</div>
												</div>
											</div>
										</div>
										<div class="group relative">
											<div
												class="min-w-[200px] transform rounded-2xl border-2 border-gray-700 bg-gradient-to-r p-4 transition-all duration-300 group-hover:scale-105"
											>
												<div class="flex items-center justify-between">
													<div class="flex items-center gap-2">
														<span
															class="badge red-gradient aspect-square w-1/4 rounded-4xl text-lg font-bold text-white"
														></span> <span class="w-3/4 text-[1rem] font-bold text-white">แดง</span>
													</div>
												</div>
											</div>
										</div>
										<div class="group relative">
											<div
												class="min-w-[200px] transform rounded-2xl border-2 border-gray-700 bg-gradient-to-r p-4 transition-all duration-300 group-hover:scale-105"
											>
												<div class="flex items-center justify-between">
													<div class="flex items-center gap-2">
														<span
															class="badge blue-gradient aspect-square w-1/4 rounded-4xl text-lg font-bold text-white"
														></span>
														<span class="w-3/4 text-[1rem] font-bold text-white">น้ำเงิน</span>
													</div>
												</div>
											</div>
										</div>
									</div>
								</div>
							</div>
							<!---->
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
												><tr
													class="hover:bg-base-200/50 border-l-success border-l-4 transition-colors duration-200"
													><td class="py-4 font-bold"
														><div class="flex items-center gap-2">
															<span class="bg-success h-2 w-2 rounded-full"></span>
															<span
																class="badge pink-gradient text-sm font-bold text-red-50 shadow-sm"
																>ชมพู</span
															>
														</div></td
													><td class="text-center text-xs font-semibold sm:text-sm">0</td><td
														class="text-success text-center text-xs font-semibold sm:text-sm">0</td
													><td class="text-warning text-center text-xs font-semibold sm:text-sm"
														>0</td
													><td class="text-error text-center text-xs font-semibold sm:text-sm">0</td
													><td class="text-primary text-center text-base font-black sm:text-lg"
														>0</td
													></tr
												><tr
													class="hover:bg-base-200/50 border-l-success border-l-4 transition-colors duration-200"
													><td class="py-4 font-bold"
														><div class="flex items-center gap-2">
															<span class="bg-success h-2 w-2 rounded-full"></span>
															<span
																class="badge yellow-gradient text-sm font-bold text-red-50 shadow-sm"
																>เหลือง</span
															>
														</div></td
													><td class="text-center text-xs font-semibold sm:text-sm">0</td><td
														class="text-success text-center text-xs font-semibold sm:text-sm">0</td
													><td class="text-warning text-center text-xs font-semibold sm:text-sm"
														>0</td
													><td class="text-error text-center text-xs font-semibold sm:text-sm">0</td
													><td class="text-primary text-center text-base font-black sm:text-lg"
														>0</td
													></tr
												><tr
													class="hover:bg-base-200/50 border-l-success border-l-4 transition-colors duration-200"
													><td class="py-4 font-bold"
														><div class="flex items-center gap-2">
															<span class="bg-success h-2 w-2 rounded-full"></span>
															<span
																class="badge purple-gradient text-sm font-bold text-red-50 shadow-sm"
																>ม่วง</span
															>
														</div></td
													><td class="text-center text-xs font-semibold sm:text-sm">0</td><td
														class="text-success text-center text-xs font-semibold sm:text-sm">0</td
													><td class="text-warning text-center text-xs font-semibold sm:text-sm"
														>0</td
													><td class="text-error text-center text-xs font-semibold sm:text-sm">0</td
													><td class="text-primary text-center text-base font-black sm:text-lg"
														>0</td
													></tr
												></tbody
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
												><tr
													class="hover:bg-base-200/50 border-l-success border-l-4 transition-colors duration-200"
													><td class="py-4 font-bold"
														><div class="flex items-center gap-2">
															<span class="bg-success h-2 w-2 rounded-full"></span>
															<span
																class="badge green-gradient text-sm font-bold text-red-50 shadow-sm"
																>เขียว</span
															>
														</div></td
													><td class="text-center text-xs font-semibold sm:text-sm">0</td><td
														class="text-success text-center text-xs font-semibold sm:text-sm">0</td
													><td class="text-warning text-center text-xs font-semibold sm:text-sm"
														>0</td
													><td class="text-error text-center text-xs font-semibold sm:text-sm">0</td
													><td class="text-primary text-center text-base font-black sm:text-lg"
														>0</td
													></tr
												><tr
													class="hover:bg-base-200/50 border-l-success border-l-4 transition-colors duration-200"
													><td class="py-4 font-bold"
														><div class="flex items-center gap-2">
															<span class="bg-success h-2 w-2 rounded-full"></span>
															<span
																class="badge red-gradient text-sm font-bold text-red-50 shadow-sm"
																>แดง</span
															>
														</div></td
													><td class="text-center text-xs font-semibold sm:text-sm">0</td><td
														class="text-success text-center text-xs font-semibold sm:text-sm">0</td
													><td class="text-warning text-center text-xs font-semibold sm:text-sm"
														>0</td
													><td class="text-error text-center text-xs font-semibold sm:text-sm">0</td
													><td class="text-primary text-center text-base font-black sm:text-lg"
														>0</td
													></tr
												><tr
													class="hover:bg-base-200/50 border-l-success border-l-4 transition-colors duration-200"
													><td class="py-4 font-bold"
														><div class="flex items-center gap-2">
															<span class="bg-success h-2 w-2 rounded-full"></span>
															<span
																class="badge blue-gradient text-sm font-bold text-red-50 shadow-sm"
																>น้ำเงิน</span
															>
														</div></td
													><td class="text-center text-xs font-semibold sm:text-sm">0</td><td
														class="text-success text-center text-xs font-semibold sm:text-sm">0</td
													><td class="text-warning text-center text-xs font-semibold sm:text-sm"
														>0</td
													><td class="text-error text-center text-xs font-semibold sm:text-sm">0</td
													><td class="text-primary text-center text-base font-black sm:text-lg"
														>0</td
													></tr
												></tbody
											>
										</table>
									</div>
								</div>
							</div>

							<!---->
						</div>
					</div>

					<!-- Tournament Bracket (Like the Image) -->
					<div class="text-center">
						<h4
							class="from-primary via-accent to-secondary mb-8 bg-gradient-to-r bg-clip-text text-2xl font-bold text-transparent"
						>
							⚔️ รอบที่ 2 ทัวร์นาเมนต์ (Tournament) ⚔️
						</h4>
						<div
							class="from-base-50 to-base-100 border-base-300 relative items-center rounded-3xl border bg-gradient-to-br p-8 shadow-2xl"
						>
							<h4
								class="text-base-content mb-4 flex items-center justify-center gap-2 text-base font-black sm:mb-6 sm:gap-3 sm:text-lg md:mb-8 md:text-xl lg:mb-10 lg:text-2xl"
							>
								<span class="bg-accent h-3 w-3 animate-pulse rounded-full sm:h-4 sm:w-4"></span>
								{$t('scoreboard_page.tournament_bracket') ?? 'Tournament Bracket'}
								<span class="bg-accent h-3 w-3 animate-pulse rounded-full sm:h-4 sm:w-4"></span>
							</h4>
							<div class="flex flex-col items-center justify-center">
								<div
									class="grid max-w-5xl grid-cols-1 justify-items-center gap-8 lg:grid-cols-2 lg:gap-16"
								>
									<!-- Semi-Final 1 -->
									<div class="w-[80%] max-w-sm transform transition-all hover:scale-105">
										<div
											class="border-primary/50 from-base-100 to-base-200 relative z-20 rounded-2xl border-4 bg-gradient-to-br p-6 shadow-2xl backdrop-blur-sm"
										>
											<div class="text-primary mb-4 text-center text-xl font-black md:text-2xl">
												รอบรองชนะเลิศ 1 (รอบไขว้)
											</div>

											<div class="space-y-6">
												<!-- Team A1 -->
												<div
													class="bg-base-200/80 hover:bg-base-300 rounded-xl p-4 text-center shadow-inner transition-all"
												>
													<span class="text-lg font-bold md:text-xl lg:text-2xl {badge(A1())}">
														{A1() ? $t(`color_names.${A1()?.toLowerCase()}`) : 'A1'}
													</span>
												</div>

												<div class="text-primary text-2xl font-black md:text-3xl">VS</div>

												<!-- Team B2 -->
												<div
													class="bg-base-200/80 hover:bg-base-300 rounded-xl p-4 text-center shadow-inner transition-all"
												>
													<span class="text-lg font-bold md:text-xl lg:text-2xl {badge(B2())}">
														{B2() ? $t(`color_names.${B2()?.toLowerCase()}`) : 'B2'}
													</span>
												</div>
											</div>
										</div>
									</div>

									<!-- Semi-Final 2 -->
									<div class="w-[80%] max-w-sm transform transition-all hover:scale-105">
										<div
											class="border-secondary/50 from-base-100 to-base-200 relative z-20 rounded-2xl border-4 bg-gradient-to-br p-6 shadow-2xl backdrop-blur-sm"
										>
											<div class="text-secondary mb-4 text-center text-xl font-black md:text-2xl">
												รอบรองชนะเลิศ 2 (รอบไขว้)
											</div>

											<div class="space-y-6">
												<!-- Team B1 -->
												<div
													class="bg-base-200/80 hover:bg-base-300 rounded-xl p-4 text-center shadow-inner transition-all"
												>
													<span class="text-lg font-bold md:text-xl lg:text-2xl {badge(B1())}">
														{B1() ? $t(`color_names.${B1()?.toLowerCase()}`) : 'B1'}
													</span>
												</div>

												<div class="text-secondary text-2xl font-black md:text-3xl">VS</div>

												<!-- Team A2 -->
												<div
													class="bg-base-200/80 hover:bg-base-300 rounded-xl p-4 text-center shadow-inner transition-all"
												>
													<span class="text-lg font-bold md:text-xl lg:text-2xl {badge(A2())}">
														{A2() ? $t(`color_names.${A2()?.toLowerCase()}`) : 'A2'}
													</span>
												</div>
											</div>
										</div>
									</div>
								</div>
							</div>
							<div
								class="from-base-50 to-base-100 relative flex items-center justify-center rounded-xl bg-gradient-to-br p-2 sm:min-h-[400px] sm:rounded-2xl sm:p-4 md:min-h-[500px] md:p-6 lg:min-h-[700px] lg:rounded-3xl lg:p-8"
							>
								<!-- FULLY RESPONSIVE + BIG ON MOBILE – SAME DESIGN -->
								<div
									class="flex min-h-screen items-center justify-center bg-gradient-to-br  px-4 py-12"
								>
									<div
										class="relative z-20 flex w-full max-w-2xl flex-col items-center gap-16 sm:gap-24 md:gap-32 lg:gap-40"
									>
										<!-- 3RD PLACE – now scales up beautifully on phone -->
										<div
											class="from-secondary/20 to-secondary/10 border-secondary hover:shadow-secondary/25 relative w-[280px] rounded-xl border-2 bg-gradient-to-br p-4 shadow-2xl transition-all duration-300
                  sm:w-40 sm:border-3 sm:p-3
                  md:w-56 md:rounded-2xl md:border-4 md:p-4
                  lg:w-80 lg:rounded-3xl lg:p-8
                  xl:w-96"
										>
											<div
												class="bg-secondary absolute -top-8 left-1/2 -translate-x-1/2 transform rounded-full px-3 py-1 text-sm font-black text-white
                    sm:-top-8 sm:px-2.5 sm:text-xs
                    md:-top-9 md:px-3 md:py-1.5 md:text-base
                    lg:-top-10 lg:px-4 lg:text-lg"
											>
												{$t('scoreboard_page.third_place') ?? '3RD PLACE'}
											</div>

											<div class="mt-6 text-center">
												<div
													class="text-base-content flex items-center justify-center gap-1 text-lg font-black
                      sm:gap-1 sm:text-sm
                      md:gap-1.5 md:text-base
                      lg:gap-2 lg:text-2xl"
												>
													Bronze Medal
												</div>
											</div>

											<div
												class="mt-6 space-y-6 text-xl font-black sm:space-y-3 sm:text-sm md:space-y-4 md:text-base lg:space-y-6 lg:text-2xl"
											>
												<div
													class="bg-base-100 border-base-300 hover:bg-base-200 rounded-lg border-2 p-4 text-center shadow-lg transition-colors
                      sm:rounded-lg sm:p-3
                      md:p-4
                      lg:rounded-xl lg:p-6"
												>
													<span class={badge(ko().third.teamA)}>
														{$t(`color_names.${ko().third.teamA.toLowerCase()}`) ??
															ko().third.teamA}
													</span>
												</div>

												<div
													class="text-secondary text-center text-2xl sm:text-lg md:text-2xl lg:text-4xl"
												>
													VS
												</div>

												<div
													class="bg-base-100 border-base-300 hover:bg-base-200 rounded-lg border-2 p-4 text-center shadow-lg transition-colors
                      sm:rounded-lg sm:p-3
                      md:p-4
                      lg:rounded-xl lg:p-6"
												>
													<span class={badge(ko().third.teamB)}>
														{$t(`color_names.${ko().third.teamB.toLowerCase()}`) ??
															ko().third.teamB}
													</span>
												</div>
											</div>
										</div>

										<!-- GRAND FINAL – same fix, now big & bold on mobile -->
										<div
											class="from-warning/20 to-warning/10 border-warning hover:shadow-warning/25 relative w-[280px] rounded-xl border-2 bg-gradient-to-br p-4 shadow-2xl transition-all duration-300
                  sm:w-40 sm:border-3 sm:p-3
                  md:w-56 md:rounded-2xl md:border-4 md:p-4
                  lg:w-80 lg:rounded-3xl lg:p-8
                  xl:w-96"
										>
											<div
												class="bg-warning absolute -top-8 left-1/2 -translate-x-1/2 transform rounded-full px-3 py-1 text-sm font-black text-black
                    sm:-top-8 sm:px-2.5 sm:text-xs
                    md:-top-9 md:px-3 md:py-1.5 md:text-base
                    lg:-top-10 lg:px-4 lg:text-lg"
											>
												{$t('scoreboard_page.grand_final') ?? 'GRAND FINAL'}
											</div>

											<div class="mt-6 text-center">
												<div
													class="text-base-content flex items-center justify-center gap-1 text-lg font-black
                      sm:gap-1 sm:text-sm
                      md:gap-1.5 md:text-base
                      lg:gap-2 lg:text-2xl"
												>
													Championship
												</div>
											</div>

											<div
												class="mt-6 space-y-6 text-xl font-black sm:space-y-3 sm:text-sm md:space-y-4 md:text-base lg:space-y-6 lg:text-2xl"
											>
												<div
													class="bg-base-100 border-base-300 hover:bg-base-200 rounded-lg border-2 p-4 text-center shadow-lg transition-colors
                      sm:rounded-lg sm:p-3
                      md:p-4
                      lg:rounded-xl lg:p-6"
												>
													<span class={badge(ko().final.teamA)}>
														{$t(`color_names.${ko().final.teamA.toLowerCase()}`) ??
															ko().final.teamA}
													</span>
												</div>

												<div
													class="text-warning text-center text-2xl sm:text-lg md:text-2xl lg:text-4xl"
												>
													VS
												</div>

												<div
													class="bg-base-100 border-base-300 hover:bg-base-200 rounded-lg border-2 p-4 text-center shadow-lg transition-colors
                      sm:rounded-lg sm:p-3
                      md:p-4
                      lg:rounded-xl lg:p-6"
												>
													<span class={badge(ko().final.teamB)}>
														{$t(`color_names.${ko().final.teamB.toLowerCase()}`) ??
															ko().final.teamB}
													</span>
												</div>
											</div>
										</div>
									</div>
								</div>
							</div>

							<!-- Tournament Bracket Layout -->
							<div class="block">
								<div class="relative">
									<!-- Desktop Layout with Mobile Responsive Sizing -->
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- Placements -->
		<div class="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 md:mt-12 md:gap-6 lg:grid-cols-4">
			<div
				class="border-warning/50 from-warning/20 to-warning/10 relative overflow-hidden rounded-xl border-2 bg-gradient-to-br p-3 shadow-xl transition-all duration-300 hover:shadow-2xl sm:p-4 md:rounded-2xl md:p-6"
			>
				<div
					class="absolute top-0 left-0 h-0.5 w-full bg-gradient-to-r from-yellow-400 to-yellow-600 sm:h-1"
				></div>
				<div class="text-center">
					<div class="mb-1 text-2xl sm:mb-2 sm:text-3xl md:text-4xl">🏆</div>
					<div class="text-base-content/70 mb-1 text-sm font-black sm:mb-2 sm:text-base md:text-lg">
						{$t('scoreboard_page.place_1') ?? '1st Place'}
					</div>
					<div class="text-base font-black sm:text-lg md:text-2xl">
						<span class={badge(placements().champ) + ' shadow-lg'}>
							{$t(`color_names.${(placements().champ ?? '').toLowerCase()}`) ??
								placements().champ ??
								$t('scoreboard_page.tbd') ??
								'TBD'}
						</span>
					</div>
				</div>
			</div>
			<div
				class="border-base-300 from-base-200 to-base-100 relative overflow-hidden rounded-xl border-2 bg-gradient-to-br p-3 shadow-xl transition-all duration-300 hover:shadow-2xl sm:p-4 md:rounded-2xl md:p-6"
			>
				<div
					class="absolute top-0 left-0 h-0.5 w-full bg-gradient-to-r from-gray-400 to-gray-600 sm:h-1"
				></div>
				<div class="text-center">
					<div class="mb-1 text-2xl sm:mb-2 sm:text-3xl md:text-4xl">🥈</div>
					<div class="text-base-content/70 mb-1 text-sm font-black sm:mb-2 sm:text-base md:text-lg">
						{$t('scoreboard_page.place_2') ?? '2nd Place'}
					</div>
					<div class="text-base font-black sm:text-lg md:text-2xl">
						<span class={badge(placements().second) + ' shadow-lg'}>
							{$t(`color_names.${(placements().second ?? '').toLowerCase()}`) ??
								placements().second ??
								$t('scoreboard_page.tbd') ??
								'TBD'}
						</span>
					</div>
				</div>
			</div>
			<div
				class="border-secondary/50 from-secondary/20 to-secondary/10 relative overflow-hidden rounded-xl border-2 bg-gradient-to-br p-3 shadow-xl transition-all duration-300 hover:shadow-2xl sm:p-4 md:rounded-2xl md:p-6"
			>
				<div
					class="absolute top-0 left-0 h-0.5 w-full bg-gradient-to-r from-orange-400 to-orange-600 sm:h-1"
				></div>
				<div class="text-center">
					<div class="mb-1 text-2xl sm:mb-2 sm:text-3xl md:text-4xl">🥉</div>
					<div class="text-base-content/70 mb-1 text-sm font-black sm:mb-2 sm:text-base md:text-lg">
						{$t('scoreboard_page.place_3') ?? '3rd Place'}
					</div>
					<div class="text-base font-black sm:text-lg md:text-2xl">
						<span class={badge(placements().third) + ' shadow-lg'}>
							{$t(`color_names.${(placements().third ?? '').toLowerCase()}`) ??
								placements().third ??
								$t('scoreboard_page.tbd') ??
								'TBD'}
						</span>
					</div>
				</div>
			</div>
			<div
				class="border-base-300 from-base-200 to-base-100 relative overflow-hidden rounded-xl border-2 bg-gradient-to-br p-3 shadow-xl transition-all duration-300 hover:shadow-2xl sm:p-4 md:rounded-2xl md:p-6"
			>
				<div
					class="absolute top-0 left-0 h-0.5 w-full bg-gradient-to-r from-red-400 to-red-600 sm:h-1"
				></div>
				<div class="text-center">
					<div class="mb-1 text-2xl sm:mb-2 sm:text-3xl md:text-4xl">4️⃣</div>
					<div class="text-base-content/70 mb-1 text-sm font-black sm:mb-2 sm:text-base md:text-lg">
						{$t('scoreboard_page.place_4') ?? '4th Place'}
					</div>
					<div class="text-base font-black sm:text-lg md:text-2xl">
						<span class={badge(placements().fourth) + ' shadow-lg'}>
							{$t(`color_names.${(placements().fourth ?? '').toLowerCase()}`) ??
								placements().fourth ??
								$t('scoreboard_page.tbd') ??
								'TBD'}
						</span>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>

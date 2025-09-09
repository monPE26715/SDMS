<script lang="ts">
	// i18n (don't redeclare const $t = t; just use {$t('key')})
	import { t } from '$lib/i18n';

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
		{ name: 'Shareball', types: ['Female'] },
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
	let selectedSport: string = $state(SPORTS[0].name);
	let selectedType: string = $state(SPORTS[0].types[0]);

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

<div class="from-base-100 to-base-200 min-h-screen bg-gradient-to-br py-8">
	<div class="mx-auto max-w-7xl px-4">
		<!-- Header -->
		<div
			class="card from-primary/10 to-secondary/10 border-primary/20 mb-8 rounded-3xl border-2 bg-gradient-to-r shadow-xl backdrop-blur-sm"
		>
			<div class="card-body flex flex-col gap-6 p-8 md:flex-row md:items-center md:justify-between">
				<div class="space-y-2">
					<h1 class="text-base-content text-3xl font-black tracking-tight lg:text-4xl">
						🏆 {$t('scoreboard_page.title') ?? 'Sport Scoreboard'}
					</h1>
					<p class="text-base-content/70 text-lg font-medium">
						{$t('scoreboard_page.subtitle') ?? 'Group standings and tournament bracket'}
					</p>
				</div>
				<div
					class="bg-base-100/80 border-base-300/50 flex flex-col items-start gap-4 rounded-2xl border p-4 backdrop-blur-sm sm:flex-row sm:items-center"
				>
					<div class="flex items-center gap-2">
						<label for="sport-select" class="text-base-content/80 text-sm font-semibold"
							>{$t('scoreboard_page.select_sport') ?? 'Select sport'}</label
						>
						<select
							id="sport-select"
							class="select select-bordered select-primary bg-base-100"
							bind:value={selectedSport}
						>
							{#each SPORTS as sport}
								<option value={sport.name}
									>{$t(`sports.${sport.name.toLowerCase().replace(/\s+/g, '_')}`) ??
										sport.name}</option
								>
							{/each}
						</select>
					</div>
					<div class="flex items-center gap-2">
						<label for="type-select" class="text-base-content/80 text-sm font-semibold"
							>{$t('scoreboard_page.select_type') ?? 'Type'}</label
						>
						<select
							id="type-select"
							class="select select-bordered select-secondary bg-base-100"
							bind:value={selectedType}
						>
							{#each availableTypes() as type}
								<option value={type}
									>{$t(`sport_types.${type.toLowerCase().replace(/[\s-]/g, '_')}`) ?? type}</option
								>
							{/each}
						</select>
					</div>
				</div>
			</div>
		</div>

		<!-- Group Standings -->
		<div class="mb-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
			<!-- Group A -->
			<div
				class="from-base-100 to-base-200 border-primary/30 overflow-hidden rounded-2xl border-2 bg-gradient-to-br shadow-xl transition-all duration-300 hover:shadow-2xl"
			>
				<div
					class="border-primary/30 from-primary/20 to-primary/10 flex items-center justify-between border-b-2 bg-gradient-to-r px-6 py-4"
				>
					<h2 class="text-base-content flex items-center gap-2 text-xl font-black">
						<span class="bg-primary h-3 w-3 rounded-full"></span>
						{$t('scoreboard_page.group_a') ?? 'Group A'}
					</h2>
					<div
						class="text-base-content/70 bg-base-100/50 rounded-full px-3 py-1 text-sm font-semibold"
					>
						{$t('scoreboard_page.top_two_advance') ?? 'Top two advance'}
					</div>
				</div>
				<div class="overflow-x-auto">
					<table class="table-zebra table">
						<thead class="from-base-300 to-base-200 bg-gradient-to-r">
							<tr class="text-base-content/80 font-bold">
								<th class="text-base">{$t('scoreboard_page.team') ?? 'Team'}</th>
								<th class="text-center text-sm">P</th>
								<th class="text-center text-sm">W</th>
								<th class="text-center text-sm">D</th>
								<th class="text-center text-sm">L</th>
								<th class="text-center text-sm">PTS</th>
							</tr>
						</thead>
						<tbody>
							{#each tableA() as r, index (r.team.id)}
								<tr
									class="hover:bg-base-200/50 transition-colors duration-200 {index < 2
										? 'bg-success/5 border-success border-l-4'
										: 'bg-error/5 border-error border-l-4'}"
								>
									<td class="py-4 font-bold">
										<div class="flex items-center gap-2">
											{#if index < 2}
												<span class="bg-success h-2 w-2 rounded-full"></span>
											{:else}
												<span class="bg-error h-2 w-2 rounded-full"></span>
											{/if}
											<span class={r.team.badge + ' text-sm font-bold shadow-sm'}>
												{$t(`color_names.${r.team.name.toLowerCase()}`) ?? r.team.name}
											</span>
										</div>
									</td>
									<td class="text-center font-semibold">{r.P}</td>
									<td class="text-success text-center font-semibold">{r.W}</td>
									<td class="text-warning text-center font-semibold">{r.D}</td>
									<td class="text-error text-center font-semibold">{r.L}</td>
									<td class="text-primary text-center text-lg font-black">{r.Pts}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</div>

			<!-- Group B -->
			<div
				class="from-base-100 to-base-200 border-secondary/30 overflow-hidden rounded-2xl border-2 bg-gradient-to-br shadow-xl transition-all duration-300 hover:shadow-2xl"
			>
				<div
					class="border-secondary/30 from-secondary/20 to-secondary/10 flex items-center justify-between border-b-2 bg-gradient-to-r px-6 py-4"
				>
					<h2 class="text-base-content flex items-center gap-2 text-xl font-black">
						<span class="bg-secondary h-3 w-3 rounded-full"></span>
						{$t('scoreboard_page.group_b') ?? 'Group B'}
					</h2>
					<div
						class="text-base-content/70 bg-base-100/50 rounded-full px-3 py-1 text-sm font-semibold"
					>
						{$t('scoreboard_page.top_two_advance') ?? 'Top two advance'}
					</div>
				</div>
				<div class="overflow-x-auto">
					<table class="table-zebra table">
						<thead class="from-base-300 to-base-200 bg-gradient-to-r">
							<tr class="text-base-content/80 font-bold">
								<th class="text-base">{$t('scoreboard_page.team') ?? 'Team'}</th>
								<th class="text-center text-sm">P</th>
								<th class="text-center text-sm">W</th>
								<th class="text-center text-sm">D</th>
								<th class="text-center text-sm">L</th>
								<th class="text-center text-sm">PTS</th>
							</tr>
						</thead>
						<tbody>
							{#each tableB() as r, index (r.team.id)}
								<tr
									class="hover:bg-base-200/50 transition-colors duration-200 {index < 2
										? 'bg-success/5 border-success border-l-4'
										: 'bg-error/5 border-error border-l-4'}"
								>
									<td class="py-4 font-bold">
										<div class="flex items-center gap-2">
											{#if index < 2}
												<span class="bg-success h-2 w-2 rounded-full"></span>
											{:else}
												<span class="bg-error h-2 w-2 rounded-full"></span>
											{/if}
											<span class={r.team.badge + ' text-sm font-bold shadow-sm'}>
												{$t(`color_names.${r.team.name.toLowerCase()}`) ?? r.team.name}
											</span>
										</div>
									</td>
									<td class="text-center font-semibold">{r.P}</td>
									<td class="text-success text-center font-semibold">{r.W}</td>
									<td class="text-warning text-center font-semibold">{r.D}</td>
									<td class="text-error text-center font-semibold">{r.L}</td>
									<td class="text-secondary text-center text-lg font-black">{r.Pts}</td>
								</tr>
							{/each}
						</tbody>
					</table>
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

				<div class="space-y-6 sm:space-y-10">
					<!-- Group Stage (3→2 Elimination) -->
					<div class="text-center">
						<h4
							class="from-primary via-accent to-secondary mb-8 bg-gradient-to-r bg-clip-text text-2xl font-bold text-transparent"
						>
							⚔️ {$t('scoreboard_page.group_stage_battle')} ⚔️
						</h4>

						<div
							class="from-base-50 to-base-100 border-base-300 relative rounded-3xl border bg-gradient-to-br p-8 shadow-2xl"
						>
							<!-- Battle Arena Layout -->
							<div class="flex flex-col items-center justify-center gap-12 lg:flex-row">
								<!-- Group A Battle Zone -->
								<div class="relative">
									<!-- Group A Header -->
									<div class="mb-6 text-center">
										<div
											class="bg-primary/10 border-primary/30 inline-flex items-center gap-2 rounded-full border px-4 py-2"
										>
											<div class="bg-primary h-3 w-3 rounded-full"></div>
											<span class="text-primary text-lg font-bold"
												>{$t('scoreboard_page.group_a')}</span
											>
											<div class="bg-primary h-3 w-3 rounded-full"></div>
										</div>
									</div>

									<!-- Team Battle Cards -->
									<div class="mb-6 space-y-3">
										{#each tableA() as team, i (team.team.id)}
											<div class="group relative">
												<!-- Battle Position -->
												<div class="absolute top-1/2 -left-8 -translate-y-1/2 transform">
													<div
														class="h-8 w-8 rounded-full {i === 0
															? 'bg-yellow-400 shadow-lg'
															: i === 1
																? 'bg-gray-300'
																: 'bg-orange-400'} flex items-center justify-center border-2 border-white"
													>
														{#if i === 0}🥇{:else if i === 1}🥈{:else}🥉{/if}
													</div>
												</div>

												<!-- Team Card -->
												<div
													class="bg-gradient-to-r {i < 2
														? 'border-green-300 from-green-50 to-green-100 shadow-green-200'
														: 'border-red-300 from-red-50 to-red-100 shadow-red-200'} min-w-[200px] transform rounded-2xl border-2 p-4 shadow-lg transition-all duration-300 group-hover:scale-105"
												>
													<div class="flex items-center justify-between">
														<div class="flex items-center gap-3">
															<span class={team.team.badge + ' text-lg font-bold'}>
																{$t(`color_names.${team.team.name.toLowerCase()}`) ??
																	team.team.name}
															</span>
														</div>
														<div class="text-right">
															<div class="text-2xl font-black text-gray-700">{team.Pts}</div>
															<div class="text-xs text-gray-500">
																{$t('scoreboard_page.points')}
															</div>
														</div>
													</div>

													{#if i < 2}
														<div class="mt-2 text-center">
															<span
																class="inline-flex items-center gap-1 rounded-full bg-green-500 px-2 py-1 text-xs font-bold text-white"
															>
																✓ {$t('scoreboard_page.advance')}
															</span>
														</div>
													{:else}
														<div class="mt-2 text-center">
															<span
																class="inline-flex items-center gap-1 rounded-full bg-red-500 px-2 py-1 text-xs font-bold text-white"
															>
																✗ {$t('scoreboard_page.eliminated')}
															</span>
														</div>
													{/if}
												</div>

												<!-- Battle Lines for Qualified Teams -->
												{#if i < 2}
													<div class="absolute top-1/2 -right-6 -translate-y-1/2 transform">
														<div
															class="h-1 w-12 rounded-full bg-gradient-to-r from-green-400 to-transparent"
														></div>
													</div>
												{/if}
											</div>
										{/each}
									</div>
								</div>

								<!-- Center Battle Arena -->
								<div class="flex flex-col items-center">
									<!-- Qualification Gateway -->
									<div class="relative mb-6">
										<div
											class="flex h-24 w-24 animate-pulse items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-yellow-400 via-orange-400 to-red-400 shadow-2xl"
										>
											<span class="text-xl font-black text-white">⚔️</span>
										</div>
										<div
											class="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-green-400"
										>
											<span class="text-xs font-bold text-white">4</span>
										</div>
									</div>

									<div
										class="rounded-xl border border-yellow-300 bg-gradient-to-r from-yellow-50 to-orange-50 p-3 text-center shadow-lg"
									>
										<div class="mb-1 text-sm font-bold text-orange-700">
											{$t('scoreboard_page.knockout_qualifiers')}
										</div>
										<div class="text-xs text-orange-600">
											{$t('scoreboard_page.group_stage_subtitle')}
										</div>
									</div>
								</div>

								<!-- Group B Battle Zone -->
								<div class="relative">
									<!-- Group B Header -->
									<div class="mb-6 text-center">
										<div
											class="bg-secondary/10 border-secondary/30 inline-flex items-center gap-2 rounded-full border px-4 py-2"
										>
											<div class="bg-secondary h-3 w-3 rounded-full"></div>
											<span class="text-secondary text-lg font-bold"
												>{$t('scoreboard_page.group_b')}</span
											>
											<div class="bg-secondary h-3 w-3 rounded-full"></div>
										</div>
									</div>

									<!-- Team Battle Cards -->
									<div class="mb-6 space-y-3">
										{#each tableB() as team, i (team.team.id)}
											<div class="group relative">
												<!-- Battle Position -->
												<div class="absolute top-1/2 -right-8 -translate-y-1/2 transform">
													<div
														class="h-8 w-8 rounded-full {i === 0
															? 'bg-yellow-400 shadow-lg'
															: i === 1
																? 'bg-gray-300'
																: 'bg-orange-400'} flex items-center justify-center border-2 border-white"
													>
														{#if i === 0}🥇{:else if i === 1}🥈{:else}🥉{/if}
													</div>
												</div>

												<!-- Team Card -->
												<div
													class="bg-gradient-to-l {i < 2
														? 'border-green-300 from-green-50 to-green-100 shadow-green-200'
														: 'border-red-300 from-red-50 to-red-100 shadow-red-200'} min-w-[200px] transform rounded-2xl border-2 p-4 shadow-lg transition-all duration-300 group-hover:scale-105"
												>
													<div class="flex items-center justify-between">
														<div class="text-left">
															<div class="text-2xl font-black text-gray-700">{team.Pts}</div>
															<div class="text-xs text-gray-500">
																{$t('scoreboard_page.points')}
															</div>
														</div>
														<div class="flex items-center gap-3">
															<span class={team.team.badge + ' text-lg font-bold'}>
																{$t(`color_names.${team.team.name.toLowerCase()}`) ??
																	team.team.name}
															</span>
														</div>
													</div>

													{#if i < 2}
														<div class="mt-2 text-center">
															<span
																class="inline-flex items-center gap-1 rounded-full bg-green-500 px-2 py-1 text-xs font-bold text-white"
															>
																✓ {$t('scoreboard_page.advance')}
															</span>
														</div>
													{:else}
														<div class="mt-2 text-center">
															<span
																class="inline-flex items-center gap-1 rounded-full bg-red-500 px-2 py-1 text-xs font-bold text-white"
															>
																✗ {$t('scoreboard_page.eliminated')}
															</span>
														</div>
													{/if}
												</div>

												<!-- Battle Lines for Qualified Teams -->
												{#if i < 2}
													<div class="absolute top-1/2 -left-6 -translate-y-1/2 transform">
														<div
															class="h-1 w-12 rounded-full bg-gradient-to-l from-green-400 to-transparent"
														></div>
													</div>
												{/if}
											</div>
										{/each}
									</div>
								</div>
							</div>

							<!-- Battle Summary -->
							<div class="border-base-300 mt-8 border-t pt-6">
								<div class="flex flex-wrap justify-center gap-4">
									<div
										class="flex items-center gap-2 rounded-lg border border-green-300 bg-green-100 p-3"
									>
										<span class="text-xl text-green-600">🏆</span>
										<div>
											<div class="text-sm font-bold text-green-700">
												4 {$t('scoreboard_page.teams_advance')}
											</div>
											<div class="text-xs text-green-600">
												{$t('scoreboard_page.to_knockout_stage')}
											</div>
										</div>
									</div>
									<div
										class="flex items-center gap-2 rounded-lg border border-red-300 bg-red-100 p-3"
									>
										<span class="text-xl text-red-600">💔</span>
										<div>
											<div class="text-sm font-bold text-red-700">
												2 {$t('scoreboard_page.teams_eliminated')}
											</div>
											<div class="text-xs text-red-600">
												{$t('scoreboard_page.from_tournament')}
											</div>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>

					<!-- Tournament Bracket (Like the Image) -->
					<div class="text-center">
						<h4
							class="text-base-content mb-8 flex items-center justify-center gap-3 text-xl font-black sm:mb-10 sm:text-2xl"
						>
							<span class="bg-accent h-4 w-4 animate-pulse rounded-full"></span>
							{$t('scoreboard_page.tournament_bracket') ?? 'Tournament Bracket'}
							<span class="bg-accent h-4 w-4 animate-pulse rounded-full"></span>
						</h4>

						<!-- Desktop Bracket View -->
						<div class="hidden lg:block">
							<div
								class="from-base-50 to-base-100 border-accent/20 relative flex min-h-[500px] items-center justify-center rounded-3xl border-2 bg-gradient-to-br p-8"
							>
								<!-- Left Semi-Final -->
								<div class="absolute top-1/2 left-8 -translate-y-1/2 transform">
									<div
										class="from-base-100 to-base-200 border-primary/30 w-56 rounded-2xl border-2 bg-gradient-to-br p-6 shadow-xl transition-all duration-300 hover:shadow-2xl"
									>
										<div
											class="text-primary mb-4 flex items-center justify-center gap-2 text-center text-lg font-black"
										>
											⚔️ {$t('scoreboard_page.semi_final') ?? 'Semi-Final'}
										</div>
										<div class="space-y-4">
											<div
												class="bg-base-200 border-base-300 hover:bg-base-300 rounded-xl border-2 p-4 text-center transition-colors duration-200"
											>
												<span class={badge(A1()) + ' text-base font-bold'}>
													{A1() || 'A1'}
												</span>
											</div>
											<div class="text-primary text-center text-lg font-black">
												{$t('scoreboard_page.vs') ?? 'VS'}
											</div>
											<div
												class="bg-base-200 border-base-300 hover:bg-base-300 rounded-xl border-2 p-4 text-center transition-colors duration-200"
											>
												<span class={badge(B2()) + ' text-base font-bold'}>
													{B2() || 'B2'}
												</span>
											</div>
										</div>
									</div>
									<!-- Connecting lines with enhanced styling -->
									<div
										class="from-primary to-warning absolute top-16 left-full h-1 w-20 bg-gradient-to-r shadow-lg"
									></div>
									<div
										class="from-primary to-error absolute bottom-16 left-full h-1 w-20 bg-gradient-to-r shadow-lg"
									></div>
								</div>

								<!-- Right Semi-Final -->
								<div class="absolute top-1/2 right-8 -translate-y-1/2 transform">
									<div
										class="from-base-100 to-base-200 border-secondary/30 w-56 rounded-2xl border-2 bg-gradient-to-br p-6 shadow-xl transition-all duration-300 hover:shadow-2xl"
									>
										<div
											class="text-secondary mb-4 flex items-center justify-center gap-2 text-center text-lg font-black"
										>
											⚔️ {$t('scoreboard_page.semi_final') ?? 'Semi-Final'}
										</div>
										<div class="space-y-4">
											<div
												class="bg-base-200 border-base-300 hover:bg-base-300 rounded-xl border-2 p-4 text-center transition-colors duration-200"
											>
												<span class={badge(B1()) + ' text-base font-bold'}>
													{B1() || 'B1'}
												</span>
											</div>
											<div class="text-secondary text-center text-lg font-black">
												{$t('scoreboard_page.vs') ?? 'VS'}
											</div>
											<div
												class="bg-base-200 border-base-300 hover:bg-base-300 rounded-xl border-2 p-4 text-center transition-colors duration-200"
											>
												<span class={badge(A2()) + ' text-base font-bold'}>
													{A2() || 'A2'}
												</span>
											</div>
										</div>
									</div>
									<!-- Connecting lines with enhanced styling -->
									<div
										class="from-secondary to-warning absolute top-16 right-full h-1 w-20 bg-gradient-to-l shadow-lg"
									></div>
									<div
										class="from-secondary to-error absolute right-full bottom-16 h-1 w-20 bg-gradient-to-l shadow-lg"
									></div>
								</div>

								<!-- Center Finals -->
								<div class="flex flex-col items-center gap-20">
									<!-- Grand Final (Top) -->
									<div
										class="from-warning/20 to-warning/10 border-warning hover:shadow-warning/25 relative w-80 rounded-3xl border-4 bg-gradient-to-br p-8 shadow-2xl transition-all duration-300"
									>
										<div
											class="bg-warning absolute -top-3 left-1/2 -translate-x-1/2 transform rounded-full px-4 py-1 text-sm font-black text-black"
										>
											{$t('scoreboard_page.grand_final') ?? 'GRAND FINAL'}
										</div>
										<div class="mt-2 mb-6 text-center">
											<div
												class="text-base-content flex items-center justify-center gap-2 text-2xl font-black"
											>
												🏆 {$t('scoreboard_page.championship') ?? 'Championship'}
											</div>
										</div>
										<div class="space-y-4">
											<div
												class="bg-base-100 border-base-300 hover:bg-base-200 rounded-xl border-2 p-4 text-center shadow-lg transition-colors duration-200"
											>
												<span class={badge(ko().final.teamA) + ' text-lg font-black'}>
													{$t(`color_names.${ko().final.teamA.toLowerCase()}`) ?? ko().final.teamA}
												</span>
											</div>
											<div class="text-warning text-center text-xl font-black">
												⚡ {$t('scoreboard_page.vs') ?? 'VS'} ⚡
											</div>
											<div
												class="bg-base-100 border-base-300 hover:bg-base-200 rounded-xl border-2 p-4 text-center shadow-lg transition-colors duration-200"
											>
												<span class={badge(ko().final.teamB) + ' text-lg font-black'}>
													{$t(`color_names.${ko().final.teamB.toLowerCase()}`) ?? ko().final.teamB}
												</span>
											</div>
										</div>
									</div>

									<!-- 3rd Place (Bottom) -->
									<div
										class="from-secondary/20 to-secondary/10 border-secondary hover:shadow-secondary/25 relative w-80 rounded-3xl border-4 bg-gradient-to-br p-8 shadow-2xl transition-all duration-300"
									>
										<div
											class="bg-secondary absolute -top-3 left-1/2 -translate-x-1/2 transform rounded-full px-4 py-1 text-sm font-black text-white"
										>
											{$t('scoreboard_page.third_place') ?? '3RD PLACE'}
										</div>
										<div class="mt-2 mb-6 text-center">
											<div
												class="text-base-content flex items-center justify-center gap-2 text-2xl font-black"
											>
												🥉 {$t('scoreboard_page.bronze_medal') ?? 'Bronze Medal'}
											</div>
										</div>
										<div class="space-y-4">
											<div
												class="bg-base-100 border-base-300 hover:bg-base-200 rounded-xl border-2 p-4 text-center shadow-lg transition-colors duration-200"
											>
												<span class={badge(ko().third.teamA) + ' text-lg font-black'}>
													{$t(`color_names.${ko().third.teamA.toLowerCase()}`) ?? ko().third.teamA}
												</span>
											</div>
											<div class="text-secondary text-center text-xl font-black">
												⚡ {$t('scoreboard_page.vs') ?? 'VS'} ⚡
											</div>
											<div
												class="bg-base-100 border-base-300 hover:bg-base-200 rounded-xl border-2 p-4 text-center shadow-lg transition-colors duration-200"
											>
												<span class={badge(ko().third.teamB) + ' text-lg font-black'}>
													{$t(`color_names.${ko().third.teamB.toLowerCase()}`) ?? ko().third.teamB}
												</span>
											</div>
										</div>
									</div>
								</div>

								<!-- Enhanced Connecting Lines -->
								<div class="pointer-events-none absolute inset-0">
									<!-- Left Semi to Grand Final -->
									<div
										class="from-primary to-warning absolute top-1/2 left-56 h-0.5 w-24 -translate-y-20 transform bg-gradient-to-r"
									></div>
									<div
										class="bg-warning absolute top-1/2 left-80 h-20 w-0.5 -translate-y-20 transform"
									></div>
									<div
										class="bg-warning absolute top-1/2 left-80 h-0.5 w-56 -translate-y-0.5 transform"
									></div>

									<!-- Right Semi to Grand Final -->
									<div
										class="from-secondary to-warning absolute top-1/2 right-56 h-0.5 w-24 -translate-y-20 transform bg-gradient-to-l"
									></div>
									<div
										class="bg-warning absolute top-1/2 right-80 h-20 w-0.5 -translate-y-20 transform"
									></div>
									<div
										class="bg-warning absolute top-1/2 right-80 h-0.5 w-56 -translate-y-0.5 transform"
									></div>

									<!-- Left Semi to 3rd Place -->
									<div
										class="from-primary to-secondary absolute top-1/2 left-56 h-0.5 w-24 translate-y-20 transform bg-gradient-to-r"
									></div>
									<div
										class="bg-secondary absolute top-1/2 left-80 h-20 w-0.5 translate-y-0.5 transform"
									></div>
									<div
										class="bg-secondary absolute top-1/2 left-80 h-0.5 w-56 translate-y-20 transform"
									></div>

									<!-- Right Semi to 3rd Place -->
									<div
										class="from-secondary to-secondary absolute top-1/2 right-56 h-0.5 w-24 translate-y-20 transform bg-gradient-to-l"
									></div>
									<div
										class="bg-secondary absolute top-1/2 right-80 h-20 w-0.5 translate-y-0.5 transform"
									></div>
									<div
										class="bg-secondary absolute top-1/2 right-80 h-0.5 w-56 translate-y-20 transform"
									></div>
								</div>
							</div>
						</div>

						<!-- Mobile/Tablet View -->
						<div class="space-y-8 lg:hidden">
							<!-- Semi-Finals -->
							<div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
								<div
									class="from-primary/10 to-primary/5 border-primary/30 rounded-2xl border-2 bg-gradient-to-br p-6 shadow-xl"
								>
									<div
										class="text-primary mb-4 flex items-center justify-center gap-2 text-center text-lg font-black"
									>
										⚔️ {$t('scoreboard_page.semi_final_1') ?? 'Semi-Final 1'}
									</div>
									<div class="space-y-4">
										<div
											class="bg-base-100 border-base-300 rounded-xl border-2 p-4 text-center shadow-lg"
										>
											<span class={badge(A1()) + ' text-base font-bold'}>
												{A1() || ($t('scoreboard_page.group_a_1') ?? 'Group A #1')}
											</span>
										</div>
										<div class="text-primary text-center text-lg font-black">
											⚡ {$t('scoreboard_page.vs') ?? 'VS'} ⚡
										</div>
										<div
											class="bg-base-100 border-base-300 rounded-xl border-2 p-4 text-center shadow-lg"
										>
											<span class={badge(B2()) + ' text-base font-bold'}>
												{B2() || ($t('scoreboard_page.group_b_2') ?? 'Group B #2')}
											</span>
										</div>
									</div>
								</div>

								<div
									class="from-secondary/10 to-secondary/5 border-secondary/30 rounded-2xl border-2 bg-gradient-to-br p-6 shadow-xl"
								>
									<div
										class="text-secondary mb-4 flex items-center justify-center gap-2 text-center text-lg font-black"
									>
										⚔️ {$t('scoreboard_page.semi_final_2') ?? 'Semi-Final 2'}
									</div>
									<div class="space-y-4">
										<div
											class="bg-base-100 border-base-300 rounded-xl border-2 p-4 text-center shadow-lg"
										>
											<span class={badge(B1()) + ' text-base font-bold'}>
												{B1() || ($t('scoreboard_page.group_b_1') ?? 'Group B #1')}
											</span>
										</div>
										<div class="text-secondary text-center text-lg font-black">
											⚡ {$t('scoreboard_page.vs') ?? 'VS'} ⚡
										</div>
										<div
											class="bg-base-100 border-base-300 rounded-xl border-2 p-4 text-center shadow-lg"
										>
											<span class={badge(A2()) + ' text-base font-bold'}>
												{A2() || ($t('scoreboard_page.group_a_2') ?? 'Group A #2')}
											</span>
										</div>
									</div>
								</div>
							</div>

							<!-- Finals -->
							<div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
								<!-- Grand Final -->
								<div
									class="from-warning/20 to-warning/5 border-warning relative rounded-2xl border-4 bg-gradient-to-br p-6 shadow-2xl"
								>
									<div
										class="bg-warning absolute -top-3 left-1/2 -translate-x-1/2 transform rounded-full px-4 py-1 text-sm font-black text-black"
									>
										{$t('scoreboard_page.grand_final') ?? 'GRAND FINAL'}
									</div>
									<div class="mt-2 mb-4 text-center">
										<div
											class="text-base-content flex items-center justify-center gap-2 text-xl font-black"
										>
											🏆 {$t('scoreboard_page.championship') ?? 'Championship'}
										</div>
									</div>
									<div class="space-y-4">
										<div
											class="bg-base-100 border-base-300 rounded-xl border-2 p-4 text-center shadow-lg"
										>
											<span class={badge(ko().final.teamA) + ' text-base font-bold'}>
												{$t(`color_names.${ko().final.teamA.toLowerCase()}`) ?? ko().final.teamA}
											</span>
										</div>
										<div class="text-warning text-center text-lg font-black">
											⚡ {$t('scoreboard_page.vs') ?? 'VS'} ⚡
										</div>
										<div
											class="bg-base-100 border-base-300 rounded-xl border-2 p-4 text-center shadow-lg"
										>
											<span class={badge(ko().final.teamB) + ' text-base font-bold'}>
												{$t(`color_names.${ko().final.teamB.toLowerCase()}`) ?? ko().final.teamB}
											</span>
										</div>
									</div>
								</div>

								<!-- Third Place -->
								<div
									class="from-secondary/20 to-secondary/5 border-secondary relative rounded-2xl border-4 bg-gradient-to-br p-6 shadow-2xl"
								>
									<div
										class="bg-secondary absolute -top-3 left-1/2 -translate-x-1/2 transform rounded-full px-4 py-1 text-sm font-black text-white"
									>
										{$t('scoreboard_page.third_place') ?? '3RD PLACE'}
									</div>
									<div class="mt-2 mb-4 text-center">
										<div
											class="text-base-content flex items-center justify-center gap-2 text-xl font-black"
										>
											🥉 {$t('scoreboard_page.bronze_medal') ?? 'Bronze Medal'}
										</div>
									</div>
									<div class="space-y-4">
										<div
											class="bg-base-100 border-base-300 rounded-xl border-2 p-4 text-center shadow-lg"
										>
											<span class={badge(ko().third.teamA) + ' text-base font-bold'}>
												{$t(`color_names.${ko().third.teamA.toLowerCase()}`) ?? ko().third.teamA}
											</span>
										</div>
										<div class="text-secondary text-center text-lg font-black">
											⚡ {$t('scoreboard_page.vs') ?? 'VS'} ⚡
										</div>
										<div
											class="bg-base-100 border-base-300 rounded-xl border-2 p-4 text-center shadow-lg"
										>
											<span class={badge(ko().third.teamB) + ' text-base font-bold'}>
												{$t(`color_names.${ko().third.teamB.toLowerCase()}`) ?? ko().third.teamB}
											</span>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>

				<!-- Tournament Format -->
				<div
					class="from-base-100 to-base-200 border-accent/30 mt-10 rounded-2xl border-2 bg-gradient-to-r p-6 text-center shadow-xl sm:mt-12"
				>
					<div class="text-base-content text-base font-semibold sm:text-lg">
						<span class="mr-2 text-2xl">📋</span>
						<strong class="text-accent"
							>{$t('scoreboard_page.tournament_format') ?? 'Tournament Format:'}</strong
						>
						<span class="text-primary font-bold"
							>{$t('scoreboard_page.group_stage') ?? 'Group Stage'}</span
						>
						→
						<span class="text-secondary font-bold"
							>{$t('scoreboard_page.cross_semi_finals') ?? 'Cross Semi-Finals'}</span
						>
						→
						<span class="text-warning font-bold">{$t('scoreboard_page.final') ?? 'Final'}</span> +
						<span class="text-info font-bold"
							>{$t('scoreboard_page.third_place_match') ?? '3rd Place'}</span
						>
					</div>
				</div>
			</div>
		</div>

		<!-- Placements -->
		<div class="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
			<div
				class="border-warning/50 from-warning/20 to-warning/10 relative overflow-hidden rounded-2xl border-2 bg-gradient-to-br p-6 shadow-xl transition-all duration-300 hover:shadow-2xl"
			>
				<div
					class="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-yellow-400 to-yellow-600"
				></div>
				<div class="text-center">
					<div class="mb-2 text-4xl">🏆</div>
					<div class="text-base-content/70 mb-2 text-lg font-black">
						{$t('scoreboard_page.place_1') ?? '1st Place'}
					</div>
					<div class="text-2xl font-black">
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
				class="border-base-300 from-base-200 to-base-100 relative overflow-hidden rounded-2xl border-2 bg-gradient-to-br p-6 shadow-xl transition-all duration-300 hover:shadow-2xl"
			>
				<div
					class="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-gray-400 to-gray-600"
				></div>
				<div class="text-center">
					<div class="mb-2 text-4xl">🥈</div>
					<div class="text-base-content/70 mb-2 text-lg font-black">
						{$t('scoreboard_page.place_2') ?? '2nd Place'}
					</div>
					<div class="text-2xl font-black">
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
				class="border-secondary/50 from-secondary/20 to-secondary/10 relative overflow-hidden rounded-2xl border-2 bg-gradient-to-br p-6 shadow-xl transition-all duration-300 hover:shadow-2xl"
			>
				<div
					class="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-orange-400 to-orange-600"
				></div>
				<div class="text-center">
					<div class="mb-2 text-4xl">🥉</div>
					<div class="text-base-content/70 mb-2 text-lg font-black">
						{$t('scoreboard_page.place_3') ?? '3rd Place'}
					</div>
					<div class="text-2xl font-black">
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
				class="border-base-300 from-base-200 to-base-100 relative overflow-hidden rounded-2xl border-2 bg-gradient-to-br p-6 shadow-xl transition-all duration-300 hover:shadow-2xl"
			>
				<div
					class="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-red-400 to-red-600"
				></div>
				<div class="text-center">
					<div class="mb-2 text-4xl">4️⃣</div>
					<div class="text-base-content/70 mb-2 text-lg font-black">
						{$t('scoreboard_page.place_4') ?? '4th Place'}
					</div>
					<div class="text-2xl font-black">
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

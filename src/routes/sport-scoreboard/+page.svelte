<script lang="ts">
	// i18n (don't redeclare const $t = t; just use {$t('key')})
	import { t } from '$lib/i18n';
	import { page } from '$app/stores';

	import type { PageData } from './$types';
	const { data }: { data: PageData } = $props();

	// Debug: Check what data we receive

	
	// Debug: Show unique sport values in matchmaking data
	if (data.matchmakingData && data.matchmakingData.length > 0) {
		const uniqueSports = [...new Set(data.matchmakingData.map((m: any) => m.sport))];
		const uniqueTypes = [...new Set(data.matchmakingData.map((m: any) => m.type))];

	}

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
		teamA: ColorName | null;
		teamB: ColorName | null;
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

	// ---------- State ----------
	let selectedSport: string = $state('none');
	let selectedType: string = $state('none');

	// Check if sport and type are selected
	let isSelectionComplete = $derived(selectedSport !== 'none' && selectedType !== 'none');
	
	// Check if both semi-finals are complete
	let semisComplete = $derived(() => {
		if (!isSelectionComplete) return false;
		const tournament = ko();
		const semi1Complete = tournament.semi1.played && tournament.semi1.scoreA !== null && tournament.semi1.scoreB !== null;
		const semi2Complete = tournament.semi2.played && tournament.semi2.scoreA !== null && tournament.semi2.scoreB !== null;
		return semi1Complete && semi2Complete;
	});

	// Get available types for selected sport
	let availableTypes = $derived(() => {
		return data.allSportType[selectedSport] || [];
	});

	// Update selectedType when sport changes
	$effect(() => {
		const types = data.allSportType[selectedSport];
		if (types && types.length > 0) {
			if (!types.includes(selectedType)) {
				selectedType = 'none';
			}
		} else if (selectedSport !== 'none') {
			selectedType = 'none';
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
					played: false,
					status: 'upcoming'
				},
				{
					id: 'A2',
					teamA: 'Red',
					teamB: 'Green',
					scoreA: 1,
					scoreB: 1,
					played: false,
					status: 'upcoming'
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
					played: false,
					status: 'upcoming'
				},
				{
					id: 'B2',
					teamA: 'Yellow',
					teamB: 'Pink',
					scoreA: 2,
					scoreB: 2,
					played: false,
					status: 'upcoming'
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
				teamA: 'Purple',
				teamB: 'Yellow',
				scoreA: null,
				scoreB: null,
				played: false,
				status: 'upcoming'
			},
			final: {
				id: 'F',
				teamA: 'Red',
				teamB: 'Blue',
				scoreA: null,
				scoreB: null,
				played: false,
				status: 'upcoming'
			}
		};
		return { sport, type: selectedType, groups: { A, B }, ko };
	}

	// ---------- Load tournament from matchmaking database ----------
	function buildTournamentFromData(sport: string, type: string): Tournament {
		// Safety check - return empty tournament if no data
		if (!data.matchmakingData || data.matchmakingData.length === 0) {

			return {
				sport,
				type,
				groups: {
					A: { name: 'A', teams: [], matches: [] },
					B: { name: 'B', teams: [], matches: [] }
				},
				ko: {
					semi1: { id: 'S1', teamA: 'Red', teamB: 'Blue', scoreA: null, scoreB: null, played: false, status: 'upcoming' },
					semi2: { id: 'S2', teamA: 'Red', teamB: 'Blue', scoreA: null, scoreB: null, played: false, status: 'upcoming' },
					third: { id: 'T3', teamA: 'Red', teamB: 'Blue', scoreA: null, scoreB: null, played: false, status: 'upcoming' },
					final: { id: 'F', teamA: 'Red', teamB: 'Blue', scoreA: null, scoreB: null, played: false, status: 'upcoming' }
				}
			};
		}

		// Get the Thai name for the type (because database stores Thai names, not IDs)
		const typeThaiName = data.typeThaiName[type] || type;
		
		// Normalize type names by removing spaces for comparison
		const normalizeType = (str: string) => str.replace(/\s+/g, '');
		const normalizedTypeThaiName = normalizeType(typeThaiName);

		console.log('🔍 Filtering matchmaking data:', {
			sport,
			type,
			typeThaiName,
			normalizedTypeThaiName,
			totalMatches: data.matchmakingData.length,
			allSportMatches: data.matchmakingData.filter((m: any) => m.sport === sport).length,
			allTypeMatches: data.matchmakingData.filter((m: any) => normalizeType(m.type) === normalizedTypeThaiName).length,
			sampleMatches: data.matchmakingData.slice(0, 3).map((m: any) => ({
				sport: m.sport,
				type: m.type,
				online: m.online
			}))
		});

		// Filter matchmaking data for current sport and type (normalize types for comparison)
		const sportMatches = data.matchmakingData.filter((m: any) => 
			m.sport === sport && normalizeType(m.type) === normalizedTypeThaiName && m.online === true
		);

		console.log('✅ Filtered sportMatches:', {
			count: sportMatches.length,
			matches: sportMatches.map((m: any) => ({
				sport: m.sport,
				type: m.type,
				round: m.round,
				group: m.group,
				team1: m.team1,
				team2: m.team2
			}))
		});

		// If no matches for this sport/type, return empty tournament
		if (sportMatches.length === 0) {

			return {
				sport,
				type,
				groups: {
					A: { name: 'A', teams: [], matches: [] },
					B: { name: 'B', teams: [], matches: [] }
				},
				ko: {
					semi1: { id: 'S1', teamA: 'Red', teamB: 'Blue', scoreA: null, scoreB: null, played: false, status: 'upcoming' },
					semi2: { id: 'S2', teamA: 'Red', teamB: 'Blue', scoreA: null, scoreB: null, played: false, status: 'upcoming' },
					third: { id: 'T3', teamA: 'Red', teamB: 'Blue', scoreA: null, scoreB: null, played: false, status: 'upcoming' },
					final: { id: 'F', teamA: 'Red', teamB: 'Blue', scoreA: null, scoreB: null, played: false, status: 'upcoming' }
				}
			};
		}

		// Helper to map team color string to ColorName type
		const mapColor = (colorStr: string): ColorName => {
			const colorMap: Record<string, ColorName> = {
				// English names
				'red': 'Red', 'Red': 'Red',
				'blue': 'Blue', 'Blue': 'Blue',
				'green': 'Green', 'Green': 'Green',
				'yellow': 'Yellow', 'Yellow': 'Yellow',
				'purple': 'Purple', 'Purple': 'Purple',
				'pink': 'Pink', 'Pink': 'Pink',
				// Thai names (from database)
				'แดง': 'Red',
				'น้ำเงิน': 'Blue',
				'เขียว': 'Green',
				'เหลือง': 'Yellow',
				'ม่วง': 'Purple',
				'ชมพู': 'Pink'
			};
			return colorMap[colorStr] || 'Red';
		};

		// Helper to determine match status
		const getMatchStatus = (score1: any, score2: any): MatchStatus => {
			if (score1 !== null && score2 !== null) return 'finished';
			return 'upcoming';
		};

		// Build Group A matches
		const groupAMatches = sportMatches
			.filter((m: any) => m.round.includes('แรก') && m.group === 'A')
			.map((m: any) => ({
				id: `A${m.number || m.$id}`,
				teamA: mapColor(m.team1),
				teamB: mapColor(m.team2),
				scoreA: m.score1,
				scoreB: m.score2,
				played: m.score1 !== null && m.score2 !== null,
				status: getMatchStatus(m.score1, m.score2)
			}));



		// Build Group B matches
		const groupBMatches = sportMatches
			.filter((m: any) => m.round.includes('แรก') && m.group === 'B')
			.map((m: any) => ({
				id: `B${m.number || m.$id}`,
				teamA: mapColor(m.team1),
				teamB: mapColor(m.team2),
				scoreA: m.score1,
				scoreB: m.score2,
				played: m.score1 !== null && m.score2 !== null,
				status: getMatchStatus(m.score1, m.score2)
			}));



		// Extract unique teams from group matches
		const groupATeams = new Set<ColorName>();
		const groupBTeams = new Set<ColorName>();
		
		groupAMatches.forEach(m => {
			groupATeams.add(m.teamA);
			groupATeams.add(m.teamB);
		});
		groupBMatches.forEach(m => {
			groupBTeams.add(m.teamA);
			groupBTeams.add(m.teamB);
		});

		const A: Group = {
			name: 'A',
			teams: Array.from(groupATeams).slice(0, 3) as ColorName[],
			matches: groupAMatches
		};

		const B: Group = {
			name: 'B',
			teams: Array.from(groupBTeams).slice(0, 3) as ColorName[],
			matches: groupBMatches
		};

		// Build knockout matches
		const semiMatches = sportMatches.filter((m: any) => m.round.includes('รอง'));
		const thirdPlaceMatches = sportMatches.filter((m: any) => 
			m.round.includes('ชิงที่3') || m.round.includes('อันดับ 3') || m.round.includes('สาม')
		);
		const finalMatches = sportMatches.filter((m: any) => 
			m.round.includes('ชิงที่1') || (m.round.includes('ชนะเลิศ') && !m.round.includes('รอง'))
		);

		// Create default empty match with placeholder teams that don't represent real teams
		const emptyMatch = (id: string): Match => ({
			id,
			teamA: null,
			teamB: null,
			scoreA: null,
			scoreB: null,
			played: false,
			status: 'upcoming'
		});

		// Check if both semis are complete
		const semi1Complete = semiMatches[0] && semiMatches[0].score1 !== null && semiMatches[0].score2 !== null;
		const semi2Complete = semiMatches[1] && semiMatches[1].score1 !== null && semiMatches[1].score2 !== null;
		const semisComplete = semi1Complete && semi2Complete;
		
		console.log('🏁 Knockout stage check:', {
			semi1Exists: !!semiMatches[0],
			semi2Exists: !!semiMatches[1],
			semi1Complete,
			semi2Complete,
			semisComplete,
			thirdPlaceExists: !!thirdPlaceMatches[0],
			finalExists: !!finalMatches[0],
			thirdPlaceData: thirdPlaceMatches[0],
			finalData: finalMatches[0]
		});



		const ko: Knockout = {
			semi1: semiMatches[0] ? {
				id: `S1`,
				teamA: mapColor(semiMatches[0].team1),
				teamB: mapColor(semiMatches[0].team2),
				scoreA: semiMatches[0].score1,
				scoreB: semiMatches[0].score2,
				played: semiMatches[0].score1 !== null && semiMatches[0].score2 !== null,
				status: getMatchStatus(semiMatches[0].score1, semiMatches[0].score2)
			} : emptyMatch('S1'),
			
			semi2: semiMatches[1] ? {
				id: `S2`,
				teamA: mapColor(semiMatches[1].team1),
				teamB: mapColor(semiMatches[1].team2),
				scoreA: semiMatches[1].score1,
				scoreB: semiMatches[1].score2,
				played: semiMatches[1].score1 !== null && semiMatches[1].score2 !== null,
				status: getMatchStatus(semiMatches[1].score1, semiMatches[1].score2)
		} : emptyMatch('S2'),
		
		// 3rd place match
		third: thirdPlaceMatches[0] ? {
			id: `T3`,
			teamA: thirdPlaceMatches[0].team1 && thirdPlaceMatches[0].team1.trim() ? mapColor(thirdPlaceMatches[0].team1) : null,
			teamB: thirdPlaceMatches[0].team2 && thirdPlaceMatches[0].team2.trim() ? mapColor(thirdPlaceMatches[0].team2) : null,
			scoreA: thirdPlaceMatches[0].score1,
			scoreB: thirdPlaceMatches[0].score2,
			played: thirdPlaceMatches[0].score1 !== null && thirdPlaceMatches[0].score2 !== null,
			status: getMatchStatus(thirdPlaceMatches[0].score1, thirdPlaceMatches[0].score2)
		} : emptyMatch('T3'),
		
		// Final match
		final: finalMatches[0] ? {
			id: `F`,
			teamA: finalMatches[0].team1 && finalMatches[0].team1.trim() ? mapColor(finalMatches[0].team1) : null,
			teamB: finalMatches[0].team2 && finalMatches[0].team2.trim() ? mapColor(finalMatches[0].team2) : null,
			scoreA: finalMatches[0].score1,
			scoreB: finalMatches[0].score2,
			played: finalMatches[0].score1 !== null && finalMatches[0].score2 !== null,
			status: getMatchStatus(finalMatches[0].score1, finalMatches[0].score2)
		} : emptyMatch('F')
	};

		return { sport, type, groups: { A, B }, ko };
	}

	let tournament = $derived(
		isSelectionComplete 
			? buildTournamentFromData(selectedSport, selectedType)
			: initTournament(selectedSport)
	);
	
	// Debug logging
	$effect(() => {
		console.log('🎯 Tournament state:', {
			isSelectionComplete,
			selectedSport,
			selectedType,
			tournament: tournament,
			hasMatches: tournament.groups.A.matches.length + tournament.groups.B.matches.length
		});
	});

	// Check if we have real matches from database
	let hasRealMatches = $derived(() => {
		if (!isSelectionComplete) return false;
		if (!data.matchmakingData || data.matchmakingData.length === 0) return false;
		const typeThaiName = data.typeThaiName[selectedType] || selectedType;
		const sportMatches = data.matchmakingData.filter((m: any) => 
			m.sport === selectedSport && m.type === typeThaiName && m.online === true
		);
		console.log('🔍 hasRealMatches check:', {
			isSelectionComplete,
			selectedSport,
			selectedType,
			typeThaiName,
			matchCount: sportMatches.length,
			result: sportMatches.length > 0
		});
		return sportMatches.length > 0;
	});

	// Determine current tournament stage
	let currentStage = $derived((): 'group' | 'semi' | 'final' | 'completed' => {
		const t = tournament;
		const allGroupMatches = [...t.groups.A.matches, ...t.groups.B.matches];
		
		// If no matches exist, we're still in group stage
		if (allGroupMatches.length === 0) return 'group';
		
		const groupComplete = allGroupMatches.every((m) => m.played);
		
		if (!groupComplete) return 'group';
		
		const semisComplete = t.ko.semi1.played && t.ko.semi2.played;
		if (!semisComplete) return 'semi';
		
		const finalsComplete = t.ko.third.played && t.ko.final.played;
		if (!finalsComplete) return 'final';
		
		return 'completed';
	});

	// Initialize view based on current stage
	let currentView: 'home' | 'group' | 'tournament' = $state('group');
	
	// Update view when stage changes
	$effect(() => {
		const stage = currentStage();
		if (stage === 'group') {
			currentView = 'group';
		} else if (stage === 'semi' || stage === 'final') {
			currentView = 'tournament';
		} else {
			currentView = 'home';
		}
	});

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

		// Determine if this is football (3 points for win, draws possible) or other sports (1 point for win, no draws)
		const isFootball = selectedSport.toLowerCase().includes('football') || selectedSport.toLowerCase().includes('ฟุตบอล');
		const winPoints = isFootball ? 3 : 1;

		for (const m of g.matches) {
			if (!m.played || m.scoreA == null || m.scoreB == null) continue;
			if (!m.teamA || !m.teamB || !inG.has(m.teamA) || !inG.has(m.teamB)) continue;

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
				A.Pts += winPoints;
				B.L++;
			} else if (m.scoreB > m.scoreA) {
				B.W++;
				B.Pts += winPoints;
				A.L++;
			} else {
				// Only football can have draws
				if (isFootball) {
					A.D++;
					B.D++;
					A.Pts++;
					B.Pts++;
				}
			}
		}
		for (const id of g.teams) rows[id].GD = rows[id].F - rows[id].A;

		return g.teams
			.map((id) => rows[id])
			.sort((a, b) => {
				// 1. Points (highest first)
				if (b.Pts !== a.Pts) return b.Pts - a.Pts;
				
				// 2. Goal Difference (highest first)
				if (b.GD !== a.GD) return b.GD - a.GD;
				
				// 3. Goals For (highest first)
				if (b.F !== a.F) return b.F - a.F;
				
				// 4. Wins (highest first)
				if (b.W !== a.W) return b.W - a.W;
				
				// 5. Goals Against (lowest first)
				if (a.A !== b.A) return a.A - b.A;
				
				// 6. Alphabetical (fallback)
				return a.team.name.localeCompare(b.team.name);
			});
	}

	let tableA = $derived((): Row[] => tableFor(tournament.groups.A));
	let tableB = $derived((): Row[] => tableFor(tournament.groups.B));

	// Check if current sport is football (to show/hide Draw column)
	let isFootball = $derived(() => {
		return selectedSport.toLowerCase().includes('football') || selectedSport.toLowerCase().includes('ฟุตบอล');
	});

	// Check if group stage is complete (all teams played 2 matches)
	let isGroupAComplete = $derived((): boolean => {
		const matches = tournament.groups.A.matches;
		return matches.every(m => m.played);
	});
	
	let isGroupBComplete = $derived((): boolean => {
		const matches = tournament.groups.B.matches;
		return matches.every(m => m.played);
	});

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
		
		// Use database data directly for 3rd place and finals (no override logic)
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
					class="bg-base-100/80 border-base-300/50 flex flex-col items-start gap-2 rounded-xl border p-3 backdrop-blur-sm sm:flex-row sm:items-center sm:gap-4 sm:rounded-2xl sm:p-4 {!isSelectionComplete ? 'ring-4 ring-warning ring-offset-2 animate-pulse' : ''}"
				>
					<div class="flex items-center gap-1.5 sm:gap-2">
						<label for="sport-select" class="text-base-content/80 text-xs font-semibold sm:text-sm {selectedSport === 'none' ? 'text-warning' : ''}"
							>{$t('scoreboard_page.select_sport') ?? 'Select sport'}</label
						>
						<select
							id="sport-select"
							class="select select-bordered select-sm bg-base-100 sm:select-md {selectedSport === 'none' ? 'select-warning border-2' : 'select-primary'}"
							bind:value={selectedSport}
						>
							<option value="none" disabled={true}>โปรดเลือกกีฬา</option>
							{#each data.sportname as sport}
								<option value={sport.sport_id}>{sport.thai_name}</option>
							{/each}
						</select>
					</div>
					<div class="flex items-center gap-1.5 sm:gap-2">
						<label for="type-select" class="text-base-content/80 text-xs font-semibold sm:text-sm {selectedType === 'none' ? 'text-warning' : ''}"
							>{$t('scoreboard_page.select_type') ?? 'Type'}</label
						>
						<select
							id="type-select"
							class="select select-bordered select-sm bg-base-100 sm:select-md {selectedType === 'none' ? 'select-warning border-2' : 'select-secondary'}"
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

		{#if !isSelectionComplete}
			<!-- Empty State: No Sport/Type Selected -->
			<div class="flex flex-col items-center justify-center gap-8 py-16 px-4">
				<!-- Icon and Message -->
				<div class="flex flex-col items-center gap-4 text-center">
					<div class="bg-warning/10 relative flex h-24 w-24 items-center justify-center rounded-full">
						<!-- Animated border that runs around -->
						<svg class="absolute inset-0 h-24 w-24" viewBox="0 0 100 100">
							<circle
								cx="50"
								cy="50"
								r="46"
								fill="none"
								stroke="currentColor"
								stroke-width="4"
								stroke-dasharray="40 250"
								stroke-linecap="round"
								class="text-warning/30"
							>
								<animateTransform
									attributeName="transform"
									attributeType="XML"
									type="rotate"
									from="0 50 50"
									to="360 50 50"
									dur="2s"
									repeatCount="indefinite"
								/>
							</circle>
						</svg>
						<!-- Icon -->
						<svg class="text-warning relative z-10 h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
								d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
						</svg>
					</div>
					<div class="space-y-2">
						<h3 class="text-2xl font-bold text-base-content">โปรดเลือกกีฬาและประเภทเพื่อดูข้อมูล</h3>
						<p class="text-base-content/60 text-sm">กรุณาเลือกกีฬาและประเภทจากด้านบนเพื่อดูตารางคะแนน</p>
					</div>
				</div>

				<!-- Skeleton Placeholders -->
				<div class="w-full max-w-6xl space-y-6">
					<!-- Skeleton Navigation Cards -->
					<div class="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
						{#each [1, 2, 3] as _}
							<div class="bg-base-200/50 border-base-300/50 animate-pulse rounded-2xl border-2 p-4">
								<div class="flex items-start gap-3">
									<div class="bg-base-300 h-14 w-14 flex-shrink-0 rounded-xl"></div>
									<div class="flex-1 space-y-2">
										<div class="bg-base-300 h-5 w-24 rounded"></div>
										<div class="bg-base-300 h-4 w-full rounded"></div>
									</div>
								</div>
							</div>
						{/each}
					</div>

					<!-- Skeleton Table -->
					<div class="bg-base-200/50 border-base-300/50 animate-pulse rounded-2xl border-2 p-6">
						<div class="space-y-4">
							<div class="bg-base-300 h-8 w-48 rounded"></div>
							<div class="space-y-2">
								{#each [1, 2, 3, 4] as _}
									<div class="bg-base-300 h-12 rounded"></div>
								{/each}
							</div>
						</div>
					</div>
				</div>
			</div>
		{:else}
			<!-- Main Content: Tournament Data -->

		<!-- Tournament Stage Navigation Cards -->
		<div class="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
			<!-- Card 1: รอบแบ่งกลุ่ม -->
			<button onclick={() => currentView = 'group'} class="rounded-2xl border-2 p-4 shadow-lg transition-all hover:shadow-xl hover:scale-105 cursor-pointer
				{currentView === 'group' 
					? 'bg-primary/20 border-primary shadow-primary/50 ring-4 ring-primary/30' 
					: currentStage() === 'group' 
						? 'bg-primary/10 border-primary/50' 
						: 'bg-base-200 border-base-300'}">
				<div class="flex items-start gap-3">
					<div class="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl border-2 
						{currentView === 'group' || currentStage() === 'group' 
							? 'bg-primary border-primary/50 animate-pulse' 
							: 'bg-success/30 border-success'}">
						<span class="text-2xl font-bold {currentView === 'group' || currentStage() === 'group' ? 'text-primary-content' : 'text-success'}">
							{currentStage() === 'group' ? '⚡' : '✅'}
						</span>
					</div>
					<div class="flex-1">
						<div class="mb-2 flex items-center gap-2">
							<h3 class="text-lg font-bold {currentView === 'group' || currentStage() === 'group' ? 'text-primary' : 'text-base-content'}">
								🏃 รอบแบ่งกลุ่ม
							</h3>
							{#if currentStage() === 'group'}
								<span class="badge badge-primary badge-sm animate-pulse font-bold">กำลังแข่ง</span>
							{:else}
								<span class="badge badge-success badge-sm font-bold">เสร็จสิ้น</span>
							{/if}
						</div>
						<p class="text-sm leading-relaxed {currentView === 'group' || currentStage() === 'group' ? 'text-base-content' : 'text-base-content/70'}">
							📊 คัด 2 ทีมจาก 3 ทีมในแต่ละกลุ่ม
						</p>
					</div>
				</div>
			</button>

			<!-- Card 2: รอบทัวร์นาเมนต์ (Semi Final + Final) -->
			<button 
				onclick={() => { if (currentStage() !== 'group') currentView = 'tournament' }} 
				disabled={currentStage() === 'group'}
				class="rounded-2xl border-2 p-4 shadow-lg transition-all hover:shadow-xl hover:scale-105 {currentStage() === 'group' ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
				{currentView === 'tournament'
					? 'bg-secondary/20 border-secondary shadow-secondary/50 ring-4 ring-secondary/30' 
					: (currentStage() === 'semi' || currentStage() === 'final')
						? 'bg-secondary/10 border-secondary/50' 
						: currentStage() === 'completed' ? 'bg-base-200 border-base-300' : 'bg-base-200 border-base-300'}">
				<div class="flex items-start gap-3">
					<div class="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl border-2 
						{currentView === 'tournament' || currentStage() === 'semi' || currentStage() === 'final'
							? 'bg-secondary border-secondary/50 animate-pulse' 
							: currentStage() === 'completed' ? 'bg-success/30 border-success' : 'bg-base-300 border-base-300'}">
						<span class="text-2xl font-bold {currentView === 'tournament' || currentStage() === 'semi' || currentStage() === 'final' ? 'text-secondary-content' : currentStage() === 'completed' ? 'text-success' : 'text-base-content/50'}">
							{currentStage() === 'semi' || currentStage() === 'final' ? '⚡' : currentStage() === 'completed' ? '✅' : '⏳'}
						</span>
					</div>
					<div class="flex-1">
						<div class="mb-2 flex items-center gap-2">
							<h3 class="text-lg font-bold {currentView === 'tournament' || currentStage() === 'semi' || currentStage() === 'final' ? 'text-secondary' : 'text-base-content'}">
								⚔️ รอบทัวร์นาเมนต์
							</h3>
							{#if currentStage() === 'semi' || currentStage() === 'final'}
								<span class="badge badge-secondary badge-sm animate-pulse font-bold">กำลังแข่ง</span>
							{:else if currentStage() === 'completed'}
								<span class="badge badge-success badge-sm font-bold">เสร็จสิ้น</span>
							{:else}
								<span class="badge badge-ghost badge-sm font-bold">รอดำเนินการ</span>
							{/if}
						</div>
						<p class="text-sm leading-relaxed {currentView === 'tournament' || currentStage() === 'semi' || currentStage() === 'final' ? 'text-base-content' : 'text-base-content/70'}">
							🥊 รอบรองชนะเลิศและรอบชิงชนะเลิศ
						</p>
					</div>
				</div>
			</button>

			<!-- Card 3: ผลการแข่งขัน -->
			<button 
				onclick={() => { if (currentStage() === 'completed') currentView = 'home' }} 
				disabled={currentStage() !== 'completed'}
				class="rounded-2xl border-2 p-4 shadow-lg transition-all hover:shadow-xl {currentStage() !== 'completed' ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
				{currentView === 'home'
					? 'bg-warning/20 border-warning shadow-warning/50 ring-4 ring-warning/30' 
					: currentStage() === 'completed'
						? 'bg-warning/10 border-warning/50' 
						: 'bg-base-200 border-base-300'}">
				<div class="flex items-start gap-3">
					<div class="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl border-2 
						{currentView === 'home' || currentStage() === 'completed'
							? 'bg-warning border-warning/50 animate-pulse' 
							: 'bg-base-300 border-base-300'}">
						<span class="text-2xl font-bold {currentView === 'home' || currentStage() === 'completed' ? 'text-warning-content' : 'text-base-content/50'}">
							{currentStage() === 'completed' ? '✅' : '⏳'}
						</span>
					</div>
					<div class="flex-1">
						<div class="mb-2 flex items-center gap-2">
							<h3 class="text-lg font-bold {currentView === 'home' || currentStage() === 'completed' ? 'text-warning' : 'text-base-content'}">
								🏆 ผลการแข่งขัน
							</h3>
							{#if currentStage() === 'completed'}
								<span class="badge badge-warning badge-sm animate-pulse font-bold">ดูผลลัพธ์</span>
							{:else}
								<span class="badge badge-ghost badge-sm font-bold">รอดำเนินการ</span>
							{/if}
						</div>
						<p class="text-sm leading-relaxed {currentView === 'home' || currentStage() === 'completed' ? 'text-base-content' : 'text-base-content/70'}">
							👑 ผลการแข่งขันและอันดับสุดท้าย
						</p>
					</div>
				</div>
			</button>
		</div>

		<!-- Group Stage View -->
		{#if currentView === 'group'}
		<!-- “6-team” Bracket overview (groups on the left, KO on the right) -->
		<div class="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
			<!-- Tournament Bracket Visualization -->
			<div class="bg-base-200 border-base-300 rounded-xl border p-3 sm:p-6 lg:col-span-3">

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
							<!-- Group Tables -->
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
													><th class="text-base text-center">ทีม</th><th class="text-center text-sm">รอบ</th><th
														class="text-center text-sm">ชนะ</th
													>{#if isFootball()}<th class="text-center text-sm">เสมอ</th>{/if}<th class="text-center text-sm"
														>แพ้</th
													><th class="text-center text-sm">แต้ม</th></tr
												></thead
											><tbody>
												{#each tableA() as row, idx}
													{@const isQualified = isGroupAComplete() && idx < 2}
													{@const isEliminated = isGroupAComplete() && idx === 2}
													<tr
														class="hover:bg-base-200/50 transition-all duration-300 {isQualified ? 'border-2 border-success bg-success/5 shadow-lg shadow-success/20' : ''} {isEliminated ? 'border-2 border-error bg-error/5 shadow-lg shadow-error/20 relative opacity-60' : ''} {!isGroupAComplete() ? 'border border-base-300' : ''}"
														><td class="py-4 font-bold relative overflow-hidden">
															<div class="flex items-center gap-3">
																{#if isQualified}
																	<div class="flex items-center justify-center w-8 h-8 rounded-lg bg-success/20 border-2 border-success">
																		<span class="text-success text-lg">✓</span>
																	</div>
																{:else if isEliminated}
																	<div class="flex items-center justify-center w-8 h-8 rounded-lg bg-error/20 border-2 border-error">
																		<span class="text-error text-lg font-bold">✕</span>
																	</div>
																{:else}
																	<div class="w-8 h-8"></div>
																{/if}
																<span class="{row.team.badge} text-sm font-bold text-red-50 shadow-sm">
																	{row.team.name}
																</span>
															</div>
															{#if isEliminated}
																<div class="absolute inset-0 pointer-events-none" style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"></div>
															{/if}
														</td
													><td class="text-center text-xs font-semibold sm:text-sm relative overflow-hidden">
														{row.P}
														{#if isEliminated}
															<div class="absolute inset-0 pointer-events-none" style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"></div>
														{/if}
													</td><td
														class="text-success text-center text-xs font-semibold sm:text-sm relative overflow-hidden">
														{row.W}
														{#if isEliminated}
															<div class="absolute inset-0 pointer-events-none" style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"></div>
														{/if}
													</td
													>{#if isFootball()}<td class="text-warning text-center text-xs font-semibold sm:text-sm relative overflow-hidden">
														{row.D}
														{#if isEliminated}
															<div class="absolute inset-0 pointer-events-none" style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"></div>
														{/if}
													</td>{/if
													}<td class="text-error text-center text-xs font-semibold sm:text-sm relative overflow-hidden">
														{row.L}
														{#if isEliminated}
															<div class="absolute inset-0 pointer-events-none" style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"></div>
														{/if}
													</td
													><td class="text-primary text-center text-base font-black sm:text-lg relative overflow-hidden">
														{row.Pts}
														{#if isEliminated}
															<div class="absolute inset-0 pointer-events-none" style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"></div>
														{/if}
													</td
													></tr>
												{/each}
											</tbody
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
													><th class="text-base text-center">ทีม</th><th class="text-center text-sm">รอบ</th><th
														class="text-center text-sm">ชนะ</th
													>{#if isFootball()}<th class="text-center text-sm">เสมอ</th>{/if}<th class="text-center text-sm"
														>แพ้</th
													><th class="text-center text-sm">แต้ม</th></tr
												></thead
											><tbody>
												{#each tableB() as row, idx}
													{@const isQualified = isGroupBComplete() && idx < 2}
													{@const isEliminated = isGroupBComplete() && idx === 2}
													<tr
														class="hover:bg-base-200/50 transition-all duration-300 {isQualified ? 'border-2 border-success bg-success/5 shadow-lg shadow-success/20' : ''} {isEliminated ? 'border-2 border-error bg-error/5 shadow-lg shadow-error/20 relative opacity-60' : ''} {!isGroupBComplete() ? 'border border-base-300' : ''}"
														><td class="py-4 font-bold relative overflow-hidden">
															<div class="flex items-center gap-3">
																{#if isQualified}
																	<div class="flex items-center justify-center w-8 h-8 rounded-lg bg-success/20 border-2 border-success">
																		<span class="text-success text-lg">✓</span>
																	</div>
																{:else if isEliminated}
																	<div class="flex items-center justify-center w-8 h-8 rounded-lg bg-error/20 border-2 border-error">
																		<span class="text-error text-lg font-bold">✕</span>
																	</div>
																{:else}
																	<div class="w-8 h-8"></div>
																{/if}
																<span class="{row.team.badge} text-sm font-bold text-red-50 shadow-sm">
																	{row.team.name}
																</span>
															</div>
															{#if isEliminated}
																<div class="absolute inset-0 pointer-events-none" style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"></div>
															{/if}
														</td
													><td class="text-center text-xs font-semibold sm:text-sm relative overflow-hidden">
														{row.P}
														{#if isEliminated}
															<div class="absolute inset-0 pointer-events-none" style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"></div>
														{/if}
													</td><td
														class="text-success text-center text-xs font-semibold sm:text-sm relative overflow-hidden">
														{row.W}
														{#if isEliminated}
															<div class="absolute inset-0 pointer-events-none" style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"></div>
														{/if}
													</td
													>{#if isFootball()}<td class="text-warning text-center text-xs font-semibold sm:text-sm relative overflow-hidden">
														{row.D}
														{#if isEliminated}
															<div class="absolute inset-0 pointer-events-none" style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"></div>
														{/if}
													</td>{/if
													}<td class="text-error text-center text-xs font-semibold sm:text-sm relative overflow-hidden">
														{row.L}
														{#if isEliminated}
															<div class="absolute inset-0 pointer-events-none" style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"></div>
														{/if}
													</td
													><td class="text-primary text-center text-base font-black sm:text-lg relative overflow-hidden">
														{row.Pts}
														{#if isEliminated}
															<div class="absolute inset-0 pointer-events-none" style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"></div>
														{/if}
													</td
													></tr>
												{/each}
											</tbody
											>
										</table>
									</div>
								</div>
							</div>

							<!---->
						</div>
					</div>
				</div>
			</div>
		</div>
		{/if}

		<!-- Tournament View -->
		{#if currentView === 'tournament'}
		<div class="mt-8">
			<div class="bg-base-200 border-base-300 rounded-xl border p-4 sm:p-6 md:p-8">
				<h4
					class="from-primary via-accent to-secondary mb-8 bg-gradient-to-r bg-clip-text text-center text-2xl font-bold text-transparent md:text-3xl"
				>
					⚔️ รอบทัวร์นาเมนต์ (Tournament Bracket) ⚔️
				</h4>

				<!-- Tournament Bracket Grid Layout matching the image -->
				<div class="mx-auto max-w-5xl">
					<div class="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
						<!-- Left Column: รอบรองชนะเลิศ 1 -->
						<div class="flex items-center justify-center">
							<div class="w-full max-w-sm">
								<div
									class="relative rounded-2xl border-4 p-6 shadow-2xl transition-all duration-300 {currentStage() === 'semi' 
										? 'border-warning bg-warning/10 ring-4 ring-warning/50' 
										: 'border-base-300 bg-base-100'}"
								>
									<div class="mb-6 text-center">
										<div class="text-lg font-black text-base-content md:text-xl">
											รอบรองชนะเลิศ
										</div>
										{#if currentStage() === 'semi'}
											<span class="badge badge-warning badge-sm mt-2 font-bold">กำลังแข่ง</span>
										{/if}
									</div>

									<div class="space-y-4">
										{#each [0] as _}
											{@const isWinner1 = ko().semi1.played && ko().semi1.scoreA !== null && ko().semi1.scoreB !== null && ko().semi1.scoreA! > ko().semi1.scoreB!}
											{@const isLoser1 = ko().semi1.played && ko().semi1.scoreA !== null && ko().semi1.scoreB !== null && ko().semi1.scoreA! <= ko().semi1.scoreB!}
											{@const isWinner2 = ko().semi1.played && ko().semi1.scoreA !== null && ko().semi1.scoreB !== null && ko().semi1.scoreB! > ko().semi1.scoreA!}
											{@const isLoser2 = ko().semi1.played && ko().semi1.scoreA !== null && ko().semi1.scoreB !== null && ko().semi1.scoreB! <= ko().semi1.scoreA!}
											<!-- Team A1 -->
											<div
												class="bg-base-200 hover:bg-base-300 rounded-xl border-2 p-4 text-center transition-all relative {isWinner1 ? 'border-success bg-success/10' : isLoser1 ? 'border-error bg-error/10' : 'border-base-300'}"
											>
												{#if isWinner1}
													<div class="absolute -top-2 -right-2 bg-success text-success-content rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold shadow-lg">✓</div>
												{:else if isLoser1}
													<div class="absolute -top-2 -right-2 bg-error text-error-content rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold shadow-lg">✕</div>
												{/if}
												<span class="text-lg font-bold {badge(A1())}">
													{A1() ? $t(`color_names.${A1()?.toLowerCase()}`) : 'A1'}
												</span>
												{#if ko().semi1.played && ko().semi1.scoreA !== null}
													<div class="text-2xl font-black text-base-content mt-2">{ko().semi1.scoreA}</div>
												{/if}
											</div>

											<div class="text-center text-xl font-black text-base-content">VS</div>

											<!-- Team B2 -->
											<div
												class="bg-base-200 hover:bg-base-300 rounded-xl border-2 p-4 text-center transition-all relative {isWinner2 ? 'border-success bg-success/10' : isLoser2 ? 'border-error bg-error/10' : 'border-base-300'}"
											>
												{#if isWinner2}
													<div class="absolute -top-2 -right-2 bg-success text-success-content rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold shadow-lg">✓</div>
												{:else if isLoser2}
													<div class="absolute -top-2 -right-2 bg-error text-error-content rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold shadow-lg">✕</div>
												{/if}
												<span class="text-lg font-bold {badge(B2())}">
													{B2() ? $t(`color_names.${B2()?.toLowerCase()}`) : 'B2'}
												</span>
												{#if ko().semi1.played && ko().semi1.scoreB !== null}
													<div class="text-2xl font-black text-base-content mt-2">{ko().semi1.scoreB}</div>
												{/if}
											</div>
										{/each}
									</div>
								</div>
							</div>
						</div>

						<!-- Center Column: รอบชิงชนะเลิศ (Finals) -->
						<div class="flex flex-col items-center justify-center gap-8 md:gap-12">
							<!-- รอบชิงชนะเลิศ (Grand Final) - Now at top and larger -->
							<div class="w-full max-w-md">
							<div
								class="relative rounded-2xl border-4 p-8 shadow-2xl transition-all duration-300 {semisComplete() && !ko().third.played && !ko().final.played
									? 'border-warning bg-warning/10 ring-4 ring-warning/50' 
									: 'border-base-300 bg-base-100'}"
							>
								<div class="mb-6 text-center">
									<div class="text-xl font-black text-base-content md:text-2xl">
										🥇 รอบชิงชนะเลิศ
									</div>
									{#if semisComplete() && !ko().third.played && !ko().final.played}
										<span class="badge badge-warning badge-md mt-2 font-bold">กำลังแข่ง</span>
									{/if}
								</div>									<div class="space-y-4">
										{#each [0] as _}
										{@const isFinalWinner1 = ko().final.played && ko().final.scoreA !== null && ko().final.scoreB !== null && ko().final.scoreA! > ko().final.scoreB!}
										{@const isFinalLoser1 = ko().final.played && ko().final.scoreA !== null && ko().final.scoreB !== null && ko().final.scoreA! <= ko().final.scoreB!}
										{@const isFinalWinner2 = ko().final.played && ko().final.scoreA !== null && ko().final.scoreB !== null && ko().final.scoreB! > ko().final.scoreA!}
										{@const isFinalLoser2 = ko().final.played && ko().final.scoreA !== null && ko().final.scoreB !== null && ko().final.scoreB! <= ko().final.scoreA!}
										{@const __logFinal = console.log('🏆 Finals data:', {
											teamA: ko().final.teamA,
											teamB: ko().final.teamB,
											scoreA: ko().final.scoreA,
											scoreB: ko().final.scoreB,
											played: ko().final.played,
											isFinalWinner1,
											isFinalLoser1,
											isFinalWinner2,
											isFinalLoser2
										})}
											<!-- Final Team A -->
											<div
												class="bg-base-200 hover:bg-base-300 rounded-xl border-2 p-5 text-center transition-all relative {isFinalWinner1 ? 'border-warning bg-warning/20 ring-2 ring-warning' : isFinalLoser1 ? 'border-gray-400 bg-gray-400/10 ring-2 ring-gray-400' : 'border-base-300'}"
											>
												{#if isFinalWinner1}
													<div class="absolute -top-3 -right-3 bg-warning text-warning-content rounded-full w-10 h-10 flex items-center justify-center text-2xl font-bold shadow-lg">👑</div>
												{:else if isFinalLoser1}
													<div class="absolute -top-2 -right-2 bg-gray-400 text-white rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold shadow-lg">🥈</div>
												{/if}
												{#if ko().final.teamA}
													<span class="text-xl font-bold {badge(ko().final.teamA)}">
														{$t(`color_names.${ko().final.teamA?.toLowerCase() ?? ''}`) ?? ko().final.teamA}
													</span>
												{/if}
												{#if ko().final.played && ko().final.scoreA !== null}
													<div class="text-3xl font-black text-base-content mt-2">{ko().final.scoreA}</div>
												{/if}
											</div>

											<div class="text-center text-2xl font-black text-base-content">VS</div>

											<!-- Final Team B -->
											<div
												class="bg-base-200 hover:bg-base-300 rounded-xl border-2 p-5 text-center transition-all relative {isFinalWinner2 ? 'border-warning bg-warning/20 ring-2 ring-warning' : isFinalLoser2 ? 'border-gray-400 bg-gray-400/10 ring-2 ring-gray-400' : 'border-base-300'}"
											>
												{#if isFinalWinner2}
													<div class="absolute -top-3 -right-3 bg-warning text-warning-content rounded-full w-10 h-10 flex items-center justify-center text-2xl font-bold shadow-lg">👑</div>
												{:else if isFinalLoser2}
													<div class="absolute -top-2 -right-2 bg-gray-400 text-white rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold shadow-lg">🥈</div>
												{/if}
												{#if ko().final.teamB}
													<span class="text-xl font-bold {badge(ko().final.teamB)}">
														{$t(`color_names.${ko().final.teamB?.toLowerCase() ?? ''}`) ?? ko().final.teamB}
													</span>
												{/if}
												{#if ko().final.played && ko().final.scoreB !== null}
													<div class="text-3xl font-black text-base-content mt-2">{ko().final.scoreB}</div>
												{/if}
											</div>
										{/each}
									</div>
								</div>
							</div>

							<!-- รอบชิงอันดับ 3 (3rd Place) - Now at bottom -->
							<div class="w-full max-w-sm">
							<div
								class="relative rounded-2xl border-4 p-6 shadow-2xl transition-all duration-300 {semisComplete() && !ko().third.played && !ko().final.played
									? 'border-orange-500 bg-orange-500/10 ring-4 ring-orange-500/50' 
									: 'border-base-300 bg-base-100'}"
							>
								<div class="mb-6 text-center">
									<div class="text-lg font-black text-base-content md:text-xl">
										🥉 รอบชิงอันดับ 3
									</div>
									{#if semisComplete() && !ko().third.played && !ko().final.played}
										<span class="badge badge-warning badge-sm mt-2 font-bold">กำลังแข่ง</span>
									{/if}
								</div>									<div class="space-y-4">
										{#each [0] as _}
										{@const isThirdWinner1 = ko().third.played && ko().third.scoreA !== null && ko().third.scoreB !== null && ko().third.scoreA! > ko().third.scoreB!}
										{@const isThirdLoser1 = ko().third.played && ko().third.scoreA !== null && ko().third.scoreB !== null && ko().third.scoreA! <= ko().third.scoreB!}
										{@const isThirdWinner2 = ko().third.played && ko().third.scoreA !== null && ko().third.scoreB !== null && ko().third.scoreB! > ko().third.scoreA!}
										{@const isThirdLoser2 = ko().third.played && ko().third.scoreA !== null && ko().third.scoreB !== null && ko().third.scoreB! <= ko().third.scoreA!}
										{@const __logThird = console.log('🥉 3rd Place data:', {
											teamA: ko().third.teamA,
											teamB: ko().third.teamB,
											scoreA: ko().third.scoreA,
											scoreB: ko().third.scoreB,
											played: ko().third.played,
											isThirdWinner1,
											isThirdLoser1,
											isThirdWinner2,
											isThirdLoser2
										})}
											<!-- Third Place Team A -->
											<div
												class="bg-base-200 hover:bg-base-300 rounded-xl border-2 p-4 text-center transition-all relative {isThirdWinner1 ? 'border-orange-500 bg-orange-500/20 ring-2 ring-orange-500' : isThirdLoser1 ? 'border-base-300 opacity-70' : 'border-base-300'}"
											>
												{#if isThirdWinner1}
													<div class="absolute -top-2 -right-2 bg-orange-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold shadow-lg">🥉</div>
												{/if}
												{#if ko().third.teamA}
													<span class="text-lg font-bold {badge(ko().third.teamA)}">
														{$t(`color_names.${ko().third.teamA?.toLowerCase() ?? ''}`) ?? ko().third.teamA}
													</span>
												{/if}
												{#if ko().third.played && ko().third.scoreA !== null}
													<div class="text-2xl font-black text-base-content mt-2">{ko().third.scoreA}</div>
												{/if}
											</div>

											<div class="text-center text-xl font-black text-base-content">VS</div>

											<!-- Third Place Team B -->
											<div
												class="bg-base-200 hover:bg-base-300 rounded-xl border-2 p-4 text-center transition-all relative {isThirdWinner2 ? 'border-orange-500 bg-orange-500/20 ring-2 ring-orange-500' : isThirdLoser2 ? 'border-base-300 opacity-70' : 'border-base-300'}"
											>
												{#if isThirdWinner2}
													<div class="absolute -top-2 -right-2 bg-orange-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold shadow-lg">🥉</div>
												{/if}
												{#if ko().third.teamB}
													<span class="text-lg font-bold {badge(ko().third.teamB)}">
														{$t(`color_names.${ko().third.teamB?.toLowerCase() ?? ''}`) ?? ko().third.teamB}
													</span>
												{/if}
												{#if ko().third.played && ko().third.scoreB !== null}
													<div class="text-2xl font-black text-base-content mt-2">{ko().third.scoreB}</div>
												{/if}
											</div>
										{/each}
									</div>
								</div>
							</div>
						</div>

						<!-- Right Column: รอบรองชนะเลิศ 2 -->
						<div class="flex items-center justify-center">
							<div class="w-full max-w-sm">
								<div
									class="relative rounded-2xl border-4 p-6 shadow-2xl transition-all duration-300 {currentStage() === 'semi' 
										? 'border-warning bg-warning/10 ring-4 ring-warning/50' 
										: 'border-base-300 bg-base-100'}"
								>
									<div class="mb-6 text-center">
										<div class="text-lg font-black text-base-content md:text-xl">
											รอบรองชนะเลิศ
										</div>
										{#if currentStage() === 'semi'}
											<span class="badge badge-warning badge-sm mt-2 font-bold">กำลังแข่ง</span>
										{/if}
									</div>

									<div class="space-y-4">
										{#each [0] as _}
										{@const isWinner3 = ko().semi2.played && ko().semi2.scoreA !== null && ko().semi2.scoreB !== null && ko().semi2.scoreA! > ko().semi2.scoreB!}
										{@const isLoser3 = ko().semi2.played && ko().semi2.scoreA !== null && ko().semi2.scoreB !== null && ko().semi2.scoreA! <= ko().semi2.scoreB!}
										{@const isWinner4 = ko().semi2.played && ko().semi2.scoreA !== null && ko().semi2.scoreB !== null && ko().semi2.scoreB! > ko().semi2.scoreA!}
										{@const isLoser4 = ko().semi2.played && ko().semi2.scoreA !== null && ko().semi2.scoreB !== null && ko().semi2.scoreB! <= ko().semi2.scoreA!}											<!-- Team B1 -->
											<div
												class="bg-base-200 hover:bg-base-300 rounded-xl border-2 p-4 text-center transition-all relative {isWinner3 ? 'border-success bg-success/10' : isLoser3 ? 'border-error bg-error/10' : 'border-base-300'}"
											>
												{#if isWinner3}
													<div class="absolute -top-2 -right-2 bg-success text-success-content rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold shadow-lg">✓</div>
												{:else if isLoser3}
													<div class="absolute -top-2 -right-2 bg-error text-error-content rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold shadow-lg">✕</div>
												{/if}
												<span class="text-lg font-bold {badge(B1())}">
													{B1() ? $t(`color_names.${B1()?.toLowerCase()}`) : 'B1'}
												</span>
												{#if ko().semi2.played && ko().semi2.scoreA !== null}
													<div class="text-2xl font-black text-base-content mt-2">{ko().semi2.scoreA}</div>
												{/if}
											</div>

											<div class="text-center text-xl font-black text-base-content">VS</div>

											<!-- Team A2 -->
											<div
												class="bg-base-200 hover:bg-base-300 rounded-xl border-2 p-4 text-center transition-all relative {isWinner4 ? 'border-success bg-success/10' : isLoser4 ? 'border-error bg-error/10' : 'border-base-300'}"
											>
												{#if isWinner4}
													<div class="absolute -top-2 -right-2 bg-success text-success-content rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold shadow-lg">✓</div>
												{:else if isLoser4}
													<div class="absolute -top-2 -right-2 bg-error text-error-content rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold shadow-lg">✕</div>
												{/if}
												<span class="text-lg font-bold {badge(A2())}">
													{A2() ? $t(`color_names.${A2()?.toLowerCase()}`) : 'A2'}
												</span>
												{#if ko().semi2.played && ko().semi2.scoreB !== null}
													<div class="text-2xl font-black text-base-content mt-2">{ko().semi2.scoreB}</div>
												{/if}
											</div>
										{/each}
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
		{/if}

		<!-- Home/Results View -->
		{#if currentView === 'home'}
		<!-- Placements Section -->
		<div class="mt-8">
			<h3 class="text-base-content mb-12 text-center text-2xl font-black sm:mb-16 sm:text-3xl md:mb-24 md:text-4xl">
				🏆 อันดับการแข่งขัน
			</h3>
			
			<!-- Podium Layout -->
			<div class="mt-6 flex items-end justify-center gap-4 sm:mt-8 sm:gap-6 md:mt-12 md:gap-8 max-w-5xl mx-auto">
				<!-- 2nd Place (Left) -->
				<div class="flex-1 max-w-xs">
					<div
						class="border-gray-400/50 from-gray-100/30 to-gray-200/30 relative overflow-hidden rounded-2xl border-4 bg-gradient-to-br p-6 shadow-2xl transition-all duration-300 hover:shadow-3xl hover:scale-105 md:rounded-3xl md:p-8"
					>
						<div
							class="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-gray-300 to-gray-500 sm:h-2"
						></div>
						<div class="text-center">
							<div class="mb-3 text-5xl sm:mb-4 sm:text-6xl md:text-7xl">🥈</div>
							<div class="text-base-content/70 mb-3 text-xl font-black sm:mb-4 sm:text-2xl md:text-3xl">
								อันดับ 2
							</div>
							<div class="text-xl font-black sm:text-2xl md:text-3xl">
								<span class={badge(placements().second) + ' shadow-lg px-6 py-3 text-xl sm:text-2xl md:text-3xl'}>
									{$t(`color_names.${(placements().second ?? '').toLowerCase()}`) ??
										placements().second ??
										$t('scoreboard_page.tbd') ??
										'TBD'}
								</span>
							</div>
						</div>
					</div>
				</div>

				<!-- 1st Place (Center - Elevated) -->
				<div class="flex-1 max-w-sm -mt-16 sm:-mt-20 md:-mt-24">
					<div
						class="border-warning/50 from-warning/20 to-warning/10 relative overflow-hidden rounded-2xl border-4 bg-gradient-to-br p-8 shadow-2xl transition-all duration-300 hover:shadow-3xl hover:scale-105 md:rounded-3xl md:p-10"
					>
						<div
							class="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-yellow-400 to-yellow-600 sm:h-2"
						></div>
						<div class="text-center">
							<div class="mb-4 text-6xl sm:mb-5 sm:text-7xl md:text-8xl animate-bounce">🏆</div>
							<div class="text-base-content/70 mb-4 text-2xl font-black sm:mb-5 sm:text-3xl md:text-4xl">
								อันดับ 1
							</div>
							<div class="text-2xl font-black sm:text-3xl md:text-4xl">
								<span class={badge(placements().champ) + ' shadow-lg px-8 py-4 text-2xl sm:text-3xl md:text-4xl'}>
									{$t(`color_names.${(placements().champ ?? '').toLowerCase()}`) ??
										placements().champ ??
										$t('scoreboard_page.tbd') ??
										'TBD'}
								</span>
							</div>
						</div>
					</div>
				</div>

				<!-- 3rd Place (Right) -->
				<div class="flex-1 max-w-xs">
					<div
						class="border-orange-500/50 from-orange-500/20 to-orange-500/10 relative overflow-hidden rounded-2xl border-4 bg-gradient-to-br p-6 shadow-2xl transition-all duration-300 hover:shadow-3xl hover:scale-105 md:rounded-3xl md:p-8"
					>
						<div
							class="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-orange-400 to-orange-600 sm:h-2"
						></div>
						<div class="text-center">
							<div class="mb-3 text-5xl sm:mb-4 sm:text-6xl md:text-7xl">🥉</div>
							<div class="text-base-content/70 mb-3 text-xl font-black sm:mb-4 sm:text-2xl md:text-3xl">
								อันดับ 3
							</div>
							<div class="text-xl font-black sm:text-2xl md:text-3xl">
								<span class={badge(placements().third) + ' shadow-lg px-6 py-3 text-xl sm:text-2xl md:text-3xl'}>
									{$t(`color_names.${(placements().third ?? '').toLowerCase()}`) ??
										placements().third ??
										$t('scoreboard_page.tbd') ??
										'TBD'}
								</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
		{/if}
		{/if}
		<!-- End of conditional content wrapper -->
	</div>
</div>

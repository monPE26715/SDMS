<script lang="ts">
	// i18n (don't redeclare const $t = t; just use {$t('key')})
	import { t } from '../../lib/i18n';
	import { page } from '$app/stores';
	import { onMount } from 'svelte';

	import type { PageData } from './$types';
	import sports_mapping from '$lib/databases/sports_mapping';
	import { getAllMedalWithSportID } from '$lib/utils';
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

	// Reset type when sport changes
	$effect(() => {
		selectedSport;
		selectedType = 'none';
	});

	// Check if specific sport and type are selected (not summary)
	let isSelectionComplete = $derived(
		selectedSport !== 'summary' && selectedSport !== 'none' && selectedType !== 'none'
	);

	// Check if both semi-finals are complete
	let semisComplete = $derived(() => {
		if (!isSelectionComplete) return false;
		const tournament = ko();
		const semi1Complete =
			tournament.semi1.played &&
			tournament.semi1.scoreA !== null &&
			tournament.semi1.scoreB !== null;
		const semi2Complete =
			tournament.semi2.played &&
			tournament.semi2.scoreA !== null &&
			tournament.semi2.scoreB !== null;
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
					semi1: {
						id: 'S1',
						teamA: 'Red',
						teamB: 'Blue',
						scoreA: null,
						scoreB: null,
						played: false,
						status: 'upcoming'
					},
					semi2: {
						id: 'S2',
						teamA: 'Red',
						teamB: 'Blue',
						scoreA: null,
						scoreB: null,
						played: false,
						status: 'upcoming'
					},
					third: {
						id: 'T3',
						teamA: 'Red',
						teamB: 'Blue',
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
			allTypeMatches: data.matchmakingData.filter(
				(m: any) => normalizeType(m.type) === normalizedTypeThaiName
			).length,
			sampleMatches: data.matchmakingData.slice(0, 3).map((m: any) => ({
				sport: m.sport,
				type: m.type,
				online: m.online
			}))
		});

		// Filter matchmaking data for current sport and type (normalize types for comparison)
		const sportMatches = data.matchmakingData.filter(
			(m: any) =>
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
					semi1: {
						id: 'S1',
						teamA: 'Red',
						teamB: 'Blue',
						scoreA: null,
						scoreB: null,
						played: false,
						status: 'upcoming'
					},
					semi2: {
						id: 'S2',
						teamA: 'Red',
						teamB: 'Blue',
						scoreA: null,
						scoreB: null,
						played: false,
						status: 'upcoming'
					},
					third: {
						id: 'T3',
						teamA: 'Red',
						teamB: 'Blue',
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
				}
			};
		}

		// Helper to map team color string to ColorName type
		const mapColor = (colorStr: string): ColorName => {
			const colorMap: Record<string, ColorName> = {
				// English names
				red: 'Red',
				Red: 'Red',
				blue: 'Blue',
				Blue: 'Blue',
				green: 'Green',
				Green: 'Green',
				yellow: 'Yellow',
				Yellow: 'Yellow',
				purple: 'Purple',
				Purple: 'Purple',
				pink: 'Pink',
				Pink: 'Pink',
				// Thai names (from database)
				แดง: 'Red',
				น้ำเงิน: 'Blue',
				เขียว: 'Green',
				เหลือง: 'Yellow',
				ม่วง: 'Purple',
				ชมพู: 'Pink'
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

		groupAMatches.forEach((m) => {
			groupATeams.add(m.teamA);
			groupATeams.add(m.teamB);
		});
		groupBMatches.forEach((m) => {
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
		const thirdPlaceMatches = sportMatches.filter(
			(m: any) =>
				m.round.includes('ชิงที่3') || m.round.includes('อันดับ 3') || m.round.includes('สาม')
		);
		const finalMatches = sportMatches.filter(
			(m: any) =>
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
		const semi1Complete =
			semiMatches[0] && semiMatches[0].score1 !== null && semiMatches[0].score2 !== null;
		const semi2Complete =
			semiMatches[1] && semiMatches[1].score1 !== null && semiMatches[1].score2 !== null;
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
			semi1: semiMatches[0]
				? {
						id: `S1`,
						teamA: mapColor(semiMatches[0].team1),
						teamB: mapColor(semiMatches[0].team2),
						scoreA: semiMatches[0].score1,
						scoreB: semiMatches[0].score2,
						played: semiMatches[0].score1 !== null && semiMatches[0].score2 !== null,
						status: getMatchStatus(semiMatches[0].score1, semiMatches[0].score2)
					}
				: emptyMatch('S1'),

			semi2: semiMatches[1]
				? {
						id: `S2`,
						teamA: mapColor(semiMatches[1].team1),
						teamB: mapColor(semiMatches[1].team2),
						scoreA: semiMatches[1].score1,
						scoreB: semiMatches[1].score2,
						played: semiMatches[1].score1 !== null && semiMatches[1].score2 !== null,
						status: getMatchStatus(semiMatches[1].score1, semiMatches[1].score2)
					}
				: emptyMatch('S2'),

			// 3rd place match
			third: thirdPlaceMatches[0]
				? {
						id: `T3`,
						teamA:
							thirdPlaceMatches[0].team1 && thirdPlaceMatches[0].team1.trim()
								? mapColor(thirdPlaceMatches[0].team1)
								: null,
						teamB:
							thirdPlaceMatches[0].team2 && thirdPlaceMatches[0].team2.trim()
								? mapColor(thirdPlaceMatches[0].team2)
								: null,
						scoreA: thirdPlaceMatches[0].score1,
						scoreB: thirdPlaceMatches[0].score2,
						played: thirdPlaceMatches[0].score1 !== null && thirdPlaceMatches[0].score2 !== null,
						status: getMatchStatus(thirdPlaceMatches[0].score1, thirdPlaceMatches[0].score2)
					}
				: emptyMatch('T3'),

			// Final match
			final: finalMatches[0]
				? {
						id: `F`,
						teamA:
							finalMatches[0].team1 && finalMatches[0].team1.trim()
								? mapColor(finalMatches[0].team1)
								: null,
						teamB:
							finalMatches[0].team2 && finalMatches[0].team2.trim()
								? mapColor(finalMatches[0].team2)
								: null,
						scoreA: finalMatches[0].score1,
						scoreB: finalMatches[0].score2,
						played: finalMatches[0].score1 !== null && finalMatches[0].score2 !== null,
						status: getMatchStatus(finalMatches[0].score1, finalMatches[0].score2)
					}
				: emptyMatch('F')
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
		const sportMatches = data.matchmakingData.filter(
			(m: any) => m.sport === selectedSport && m.type === typeThaiName && m.online === true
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
		const isFootball =
			selectedSport.toLowerCase().includes('football') ||
			selectedSport.toLowerCase().includes('ฟุตบอล');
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

		// Get advancing teams from รอบรอง to use in tie-breaking
		const advancingTeams =
			g.name === 'A' ? getAdvancingTeamsFromSemis().groupA : getAdvancingTeamsFromSemis().groupB;
		const advancingSet = new Set(advancingTeams);

		return g.teams
			.map((id) => rows[id])
			.sort((a, b) => {
				// 0. If advancing teams exist and points are tied, advancing teams come first
				if (advancingTeams.length >= 2 && a.Pts === b.Pts) {
					const aAdvances = advancingSet.has(a.team.id);
					const bAdvances = advancingSet.has(b.team.id);
					if (aAdvances && !bAdvances) return -1;
					if (!aAdvances && bAdvances) return 1;
				}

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
		return (
			selectedSport.toLowerCase().includes('football') ||
			selectedSport.toLowerCase().includes('ฟุตบอล')
		);
	});

	// Check if group stage is complete (all teams played 2 matches)
	let isGroupAComplete = $derived((): boolean => {
		const matches = tournament.groups.A.matches;
		return matches.every((m) => m.played);
	});

	let isGroupBComplete = $derived((): boolean => {
		const matches = tournament.groups.B.matches;
		return matches.every((m) => m.played);
	});

	// Helper: Extract advancing teams from รอบรอง matches (to resolve ties)
	function getAdvancingTeamsFromSemis(): { groupA: ColorName[]; groupB: ColorName[] } {
		const groupASet = new Set<ColorName>();
		const groupBSet = new Set<ColorName>();

		// Get current type Thai name
		const typeThaiName = data.typeThaiName[selectedType] || selectedType;
		const normalizeType = (str: string) => str.replace(/\s+/g, '');
		const normalizedTypeThaiName = normalizeType(typeThaiName);

		// Get semi-final matches from matchmaking data
		const semiMatches =
			data.matchmakingData?.filter(
				(m: any) =>
					m.sport === selectedSport &&
					normalizeType(m.type) === normalizedTypeThaiName &&
					m.round?.includes('รอง') &&
					m.online === true
			) || [];

		console.log('🔍 Semi-final detection:', {
			selectedSport,
			selectedType,
			typeThaiName,
			normalizedTypeThaiName,
			totalMatches: data.matchmakingData?.length || 0,
			semiMatches: semiMatches.map((m: any) => ({
				team1: m.team1,
				team2: m.team2,
				round: m.round,
				type: m.type
			}))
		});

		// Map Thai color names to ColorName
		const mapColor = (colorStr: string): ColorName | null => {
			const colorMap: Record<string, ColorName> = {
				แดง: 'Red',
				น้ำเงิน: 'Blue',
				เขียว: 'Green',
				เหลือง: 'Yellow',
				ม่วง: 'Purple',
				ชมพู: 'Pink'
			};
			return colorMap[colorStr] || null;
		};

		// Collect all teams in semi-finals
		const teamsInGroupA = new Set(tournament.groups.A.teams);
		const teamsInGroupB = new Set(tournament.groups.B.teams);

		console.log('🏆 Group teams:', {
			groupATeams: Array.from(teamsInGroupA),
			groupBTeams: Array.from(teamsInGroupB)
		});

		for (const match of semiMatches) {
			const team1 = mapColor(match.team1);
			const team2 = mapColor(match.team2);

			console.log('📊 Processing semi match:', {
				rawTeam1: match.team1,
				rawTeam2: match.team2,
				mappedTeam1: team1,
				mappedTeam2: team2,
				team1InGroupA: team1 ? teamsInGroupA.has(team1) : false,
				team1InGroupB: team1 ? teamsInGroupB.has(team1) : false,
				team2InGroupA: team2 ? teamsInGroupA.has(team2) : false,
				team2InGroupB: team2 ? teamsInGroupB.has(team2) : false
			});

			// Determine which group each team belongs to based on group stage participation
			if (team1) {
				if (teamsInGroupA.has(team1)) groupASet.add(team1);
				else if (teamsInGroupB.has(team1)) groupBSet.add(team1);
			}
			if (team2) {
				if (teamsInGroupA.has(team2)) groupASet.add(team2);
				else if (teamsInGroupB.has(team2)) groupBSet.add(team2);
			}
		}

		const result = {
			groupA: Array.from(groupASet),
			groupB: Array.from(groupBSet)
		};

		console.log('✅ Advancing teams result:', result);

		return result;
	}

	// Compute top 2 from each group, using รอบรอง to resolve ties
	let A1 = $derived((): ColorName | null => {
		const table = tableA();
		if (table.length === 0) return null;

		// Check if there's a tie situation - get teams from รอบรอง
		const advancingTeams = getAdvancingTeamsFromSemis().groupA;
		if (advancingTeams.length >= 2) {
			// Use รอบรอง data: first team from the list
			return advancingTeams[0] || table[0]?.team.id || null;
		}

		// No รอบรอง data, use standings
		return table[0]?.team.id ?? null;
	});

	let A2 = $derived((): ColorName | null => {
		const table = tableA();
		if (table.length < 2) return null;

		// Check if there's a tie situation - get teams from รอบรอง
		const advancingTeams = getAdvancingTeamsFromSemis().groupA;
		if (advancingTeams.length >= 2) {
			// Use รอบรอง data: second team from the list
			return advancingTeams[1] || table[1]?.team.id || null;
		}

		// No รอบรอง data, use standings
		return table[1]?.team.id ?? null;
	});

	let B1 = $derived((): ColorName | null => {
		const table = tableB();
		if (table.length === 0) return null;

		// Check if there's a tie situation - get teams from รอบรอง
		const advancingTeams = getAdvancingTeamsFromSemis().groupB;
		if (advancingTeams.length >= 2) {
			// Use รอบรอง data: first team from the list
			return advancingTeams[0] || table[0]?.team.id || null;
		}

		// No รอบรอง data, use standings
		return table[0]?.team.id ?? null;
	});

	let B2 = $derived((): ColorName | null => {
		const table = tableB();
		if (table.length < 2) return null;

		// Check if there's a tie situation - get teams from รอบรอง
		const advancingTeams = getAdvancingTeamsFromSemis().groupB;
		if (advancingTeams.length >= 2) {
			// Use รอบรอง data: second team from the list
			return advancingTeams[1] || table[1]?.team.id || null;
		}

		// No รอบรอง data, use standings
		return table[1]?.team.id ?? null;
	});

	// Knockout fixture - use database teams if they exist, otherwise compute from standings
	let ko = $derived((): Knockout => {
		// Return the knockout data from the tournament as-is from database
		return tournament.ko;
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

	// Helper function to format score display
	function formatScore(score1: number | null, score2: number | null): string {
		if (score1 === null || score2 === null) return '-';

		// Check for special cases
		if (score1 === 99 && score2 === 99) return 'เสมอ';
		if (score1 === 99 && score2 === 0) return 'ชนะ';
		if (score1 === 0 && score2 === 99) return 'แพ้';

		// Normal score display
		return score1.toString();
	}

	// Mock data function for testing
	function loadMockData() {
		if (!tournament) return;

		// Fill in group stage with mock scores
		tournament.groups.A.matches = tournament.groups.A.matches.map((m, i) => ({
			...m,
			scoreA: [3, 2, 1][i] || 0,
			scoreB: [1, 2, 3][i] || 0,
			played: true,
			status: 'finished'
		}));

		tournament.groups.B.matches = tournament.groups.B.matches.map((m, i) => ({
			...m,
			scoreA: [2, 3, 1][i] || 0,
			scoreB: [1, 1, 2][i] || 0,
			played: true,
			status: 'finished'
		}));

		// Fill in knockout stage with mock scores
		tournament.ko.semi1 = {
			...tournament.ko.semi1,
			scoreA: 3,
			scoreB: 1,
			played: true,
			status: 'finished'
		};

		tournament.ko.semi2 = {
			...tournament.ko.semi2,
			scoreA: 2,
			scoreB: 3,
			played: true,
			status: 'finished'
		};

		tournament.ko.third = {
			...tournament.ko.third,
			scoreA: 2,
			scoreB: 1,
			played: true,
			status: 'finished'
		};

		tournament.ko.final = {
			...tournament.ko.final,
			scoreA: 4,
			scoreB: 2,
			played: true,
			status: 'finished'
		};

		// Force reactivity
		tournament = tournament;
	}

	onMount(() => {
		const logScaleInfo = () => {
			const viewportWidth = window.innerWidth;
			const scaleValue = viewportWidth / 1280;
			const scaleContent = document.querySelector('.scale-content');
			const computedTransform = scaleContent
				? window.getComputedStyle(scaleContent).transform
				: 'none';

			console.log('=== Scale Debug Info ===');
			console.log('Viewport Width:', viewportWidth);
			console.log('Calculated Scale:', scaleValue);
			console.log('Applied Transform:', computedTransform);
			console.log('Current View:', currentView);
			console.log('Scale Content Element:', scaleContent);

			if (scaleContent) {
				const bbox = scaleContent.getBoundingClientRect();
				console.log('Scale Content BoundingBox:', {
					width: bbox.width,
					height: bbox.height,
					top: bbox.top,
					left: bbox.left
				});
			}
		};

		logScaleInfo();
		window.addEventListener('resize', logScaleInfo);

		return () => {
			window.removeEventListener('resize', logScaleInfo);
		};
	});

	$effect(() => {
		console.log('View changed to:', currentView);
		setTimeout(() => {
			const scaleContent = document.querySelector('.scale-content');
			if (scaleContent) {
				const computedTransform = window.getComputedStyle(scaleContent).transform;
				console.log('Transform after view change:', computedTransform);
			}
		}, 100);
	});

	let medalData: any = $state(null); // cache
	let medalLoaded = $state(false);

	const sports = [
		'football',
		'basketball',
		'female_basketball',
		'volleyball',
		'basketball_3x3',
		'table_tennis',
		'badminton',
		'sepaktakraw',
		'esport',
		'frisbee',
		'petanque'
	];
	const thaiToEng : any = {
        "แดง": "red",
        "น้ำเงิน": "blue",
        "เขียว": "green",
        "เหลือง": "yellow",
        "ม่วง": "purple",
        "ชมพู": "pink"
    };
	// 🧠 Lazy load medals ONLY when summary is selected
	async function loadingAllMedal() {
		if (medalLoaded) return; // cache
		let rows: any = await getAllMedalWithSportID(sports); // cache forever
		const teamMeta: any = {
			red: { color: 'Red', thai: 'แดง', bgClass: 'bg-red-600' },
			blue: { color: 'Blue', thai: 'น้ำเงิน', bgClass: 'bg-blue-600' },
			green: { color: 'Green', thai: 'เขียว', bgClass: 'bg-green-600' },
			yellow: { color: 'Yellow', thai: 'เหลือง', bgClass: 'bg-yellow-500' },
			purple: { color: 'Purple', thai: 'ม่วง', bgClass: 'bg-purple-600' },
			pink: { color: 'Pink', thai: 'ชมพู', bgClass: 'bg-pink-500' }
		};

		const result = [];

		for (const thaiTeam in rows) {
			const engTeam = thaiToEng[thaiTeam]; // convert THAI → ENGLISH key

			if (engTeam && teamMeta[engTeam]) {
				const medal = rows[thaiTeam];

				result.push({
					color: teamMeta[engTeam].color,
					thai: teamMeta[engTeam].thai,
					bgClass: teamMeta[engTeam].bgClass,
					gold: medal.gold || 0,
					silver: medal.silver || 0,
					bronze: medal.bronze || 0
				});
			}
		}

		console.log(result);
		medalData = result;
		medalLoaded = true;
	}
	$effect(() => {
		if (selectedSport === 'summary' && !medalLoaded) {
			loadingAllMedal();
		}
	});
</script>

<div class="from-base-100 to-base-200 bg-linear-to-br">
	<div class="responsive-container">
		<div class="scale-content">
			<!-- Navigation Buttons -->
			<!-- <div class="mb-4 flex justify-center gap-2 sm:mb-6 sm:gap-4">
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
		</div> -->

			<!-- Header -->
			<div
				class="card from-primary/10 to-secondary/10 border-primary/20 m-4 mb-4 rounded-2xl border-2 bg-linear-to-r shadow-xl backdrop-blur-sm sm:mb-6 md:mb-8 md:rounded-3xl"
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
						class="bg-base-100/80 border-base-300/50 flex flex-col items-start gap-2 rounded-xl border p-3 backdrop-blur-sm sm:flex-row sm:items-center sm:gap-4 sm:rounded-2xl sm:p-4 {!isSelectionComplete
							? 'ring-warning animate-pulse ring-4 ring-offset-2'
							: ''}"
					>
						<div class="flex items-center gap-1.5 sm:gap-2">
							<label
								for="sport-select"
								class="text-base-content/80 text-xs font-semibold sm:text-sm {selectedSport ===
								'none'
									? 'text-warning'
									: ''}">{$t('scoreboard_page.select_sport') ?? 'Select sport'}</label
							>
							<select
								id="sport-select"
								class="select select-bordered select-sm bg-base-100 sm:select-md {selectedSport ===
								'none'
									? 'select-warning border-2'
									: 'select-primary'}"
								bind:value={selectedSport}
							>
								<option value="none" disabled>โปรดเลือกกีฬา</option>
								<option value="summary">สรุป</option>
								{#each data.sportname as sport}
									<option value={sport}>{sports_mapping[sport].thai_name}</option>
								{/each}
							</select>
						</div>
						<div class="flex items-center gap-1.5 sm:gap-2">
							<label
								for="type-select"
								class="text-base-content/80 text-xs font-semibold sm:text-sm {selectedType ===
								'none'
									? 'text-warning'
									: ''}">{$t('scoreboard_page.select_type') ?? 'Type'}</label
							>
							<select
								id="type-select"
								class="select select-bordered select-sm bg-base-100 sm:select-md {selectedType ===
								'none'
									? 'select-warning border-2'
									: 'select-secondary'}"
								bind:value={selectedType}
								disabled={selectedSport === 'summary' || selectedSport === 'none'}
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

			{#if selectedSport === 'summary'}
				{#if !medalLoaded}
					<div class="flex justify-center items-center w-full py-8">
						<div class="flex w-full max-w-[260px] flex-col gap-4 px-4">
							<div class="skeleton h-32 w-full"></div>
							<div class="skeleton h-4 w-28"></div>
							<div class="skeleton h-4 w-full"></div>
							<div class="skeleton h-4 w-full"></div>
						</div>
					</div>

				{:else}
					{@const sortedMedals = medalData
						.map((m: any) => ({
							...m,
							score: m.gold * 3 + m.silver * 2 + m.bronze * 1
						}))
						.sort((a: any, b: any) => {
							if (b.score !== a.score) return b.score - a.score;
							if (b.gold !== a.gold) return b.gold - a.gold;
							if (b.silver !== a.silver) return b.silver - a.silver;
							return b.bronze - a.bronze;
						})}

					<div class="mx-auto max-w-6xl px-2 py-4 sm:px-4 sm:py-6 md:py-8">
						<!-- Title -->
						<div class="mb-6 text-center sm:mb-8">
							<h2
								class="mb-2 bg-gradient-to-r from-yellow-400 via-orange-400 to-yellow-500 bg-clip-text text-2xl font-black text-transparent sm:text-3xl md:text-4xl"
							>
								🏆 สรุปเหรียญรางวัล
							</h2>
							<p class="text-base-content/70 text-sm sm:text-base">ผลการแข่งขันทั้งหมด</p>
						</div>

						<!-- Leaderboard -->
						<div class="space-y-3 sm:space-y-4">
							{#each sortedMedals as team, idx}
								{@const isFirst = idx === 0}
								{@const isSecond = idx === 1}
								{@const isThird = idx === 2}
								<div
									class="group relative overflow-visible rounded-2xl border-2 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl
								{isFirst
										? 'border-yellow-500/50 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 shadow-lg shadow-yellow-500/20'
										: isSecond
											? 'border-gray-400/50 bg-gradient-to-r from-gray-300/10 to-gray-400/10 shadow-lg shadow-gray-400/20'
											: isThird
												? 'border-orange-600/50 bg-gradient-to-r from-orange-600/10 to-orange-700/10 shadow-lg shadow-orange-600/20'
												: 'bg-base-200 border-base-300'}"
								>
									<!-- Rank Badge -->
									<div
										class="absolute top-2 left-2 flex h-8 w-8 items-center justify-center rounded-full text-sm font-black sm:top-4 sm:left-4 sm:h-12 sm:w-12 sm:text-xl
					{isFirst
											? 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-yellow-900 shadow-lg'
											: isSecond
												? 'bg-gradient-to-br from-gray-300 to-gray-500 text-gray-900 shadow-lg'
												: isThird
													? 'bg-gradient-to-br from-orange-500 to-orange-700 text-orange-100 shadow-lg'
													: 'bg-base-300 text-base-content'}"
									>
										#{idx + 1}
									</div>

									<!-- Content -->
									<div class="flex items-center gap-3 p-3 pl-10 sm:gap-6 sm:p-6 sm:pl-20">
										<!-- Team Color Badge -->
										<div class="flex flex-col items-center gap-1 sm:gap-2">
											<div
												class="h-12 w-12 rounded-full border-2 sm:h-16 sm:w-16 sm:border-4 {team.bgClass} {isFirst ||
												isSecond ||
												isThird
													? 'border-base-content/20 shadow-xl'
													: 'border-base-300'}"
											></div>
											<span class="text-xs font-bold sm:text-sm">{team.thai}</span>
										</div>

										<!-- Medals -->
										<div class="flex flex-1 items-center justify-around gap-2 sm:gap-4">
											<!-- Gold -->
											<div class="flex flex-col items-center gap-1">
												<div class="flex items-center gap-1 sm:gap-2">
													<div
														class="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-yellow-300 to-yellow-600 text-base shadow-lg sm:h-10 sm:w-10 sm:text-lg"
													>
														🥇
													</div>
													<span class="text-xl font-black sm:text-3xl">{team.gold}</span>
												</div>
												<span class="text-base-content/60 text-xs">ทอง</span>
											</div>

											<!-- Silver -->
											<div class="flex flex-col items-center gap-1">
												<div class="flex items-center gap-1 sm:gap-2">
													<div
														class="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-gray-200 to-gray-500 text-base shadow-lg sm:h-10 sm:w-10 sm:text-lg"
													>
														🥈
													</div>
													<span class="text-xl font-black sm:text-3xl">{team.silver}</span>
												</div>
												<span class="text-base-content/60 text-xs">เงิน</span>
											</div>

											<!-- Bronze -->
											<div class="flex flex-col items-center gap-1">
												<div class="flex items-center gap-1 sm:gap-2">
													<div
														class="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-orange-700 text-base shadow-lg sm:h-10 sm:w-10 sm:text-lg"
													>
														🥉
													</div>
													<span class="text-xl font-black sm:text-3xl">{team.bronze}</span>
												</div>
												<span class="text-base-content/60 text-xs">ทองแดง</span>
											</div>
										</div>

										<!-- Total Score -->
										<div
											class="bg-base-100/50 flex flex-col items-center gap-1 rounded-xl px-4 py-3 sm:px-6 sm:py-4"
										>
											<span class="text-base-content/60 text-xs font-semibold">คะแนนรวม</span>
											<span class="text-primary text-2xl font-black sm:text-4xl">{team.score}</span>
											<span class="text-base-content/50 text-xs">แต้ม</span>
										</div>
									</div>

									<!-- Crown for 1st place -->
									{#if isFirst}
										<div
											class="absolute -top-1 -right-1 z-50 animate-bounce text-2xl sm:-top-2 sm:-right-2 sm:text-4xl"
										>
											👑
										</div>
									{/if}
								</div>
							{/each}
						</div>

						<!-- Legend -->
						<div class="mt-6 text-center sm:mt-8">
							<p class="text-base-content/60 text-xs sm:text-sm">
								การคำนวณคะแนน: ทอง = 3 แต้ม | เงิน = 2 แต้ม | ทองแดง = 1 แต้ม
							</p>
						</div>
					</div>
				{/if}
			{:else if selectedSport === 'none'}
				<!-- No Sport Selected Message -->
				<div class="flex h-[60vh] items-center justify-center">
					<div class="text-center">
						<div class="mb-4 text-6xl">🏆</div>
						<h3 class="text-base-content mb-2 text-2xl font-bold">โปรดเลือกกีฬาและประเภท</h3>
						<p class="text-base-content/60">กรุณาเลือกกีฬาและประเภทการแข่งขันเพื่อดูข้อมูล</p>
					</div>
				</div>
			{:else if selectedType === 'none'}
				<!-- No Type Selected Message -->
				<div class="flex h-[60vh] items-center justify-center">
					<div class="text-center">
						<div class="mb-4 text-6xl">⚠️</div>
						<h3 class="text-base-content mb-2 text-2xl font-bold">โปรดเลือกประเภท</h3>
						<p class="text-base-content/60">กรุณาเลือกประเภทการแข่งขันเพื่อดูข้อมูล</p>
					</div>
				</div>
			{:else}
				<!-- Main Content: Tournament Data -->
				<!-- Tournament Stage Navigation Cards -->
				<div class="stage-navigation-grid mb-2">
					<!-- Card 1: รอบแบ่งกลุ่ม -->
					<button
						onclick={() => (currentView = 'group')}
						class="stage-card cursor-pointer rounded-2xl border-2 p-4 shadow-lg transition-all hover:scale-105 hover:shadow-xl
{currentView === 'group'
							? 'bg-primary/20 border-primary shadow-primary/50 ring-primary/30 ring-4'
							: currentStage() === 'group'
								? 'bg-primary/10 border-primary/50'
								: 'bg-base-200 border-base-300'}"
					>
						<div class="stage-card-content">
							<div
								class="stage-icon-wrapper
{currentView === 'group' || currentStage() === 'group'
									? 'bg-primary border-primary/50 animate-pulse'
									: 'bg-success/30 border-success'}"
							>
								<span
									class="stage-icon {currentView === 'group' || currentStage() === 'group'
										? 'text-primary-content'
										: 'text-success'}"
								>
									{currentStage() === 'group' ? '⚡' : '✅'}
								</span>
							</div>
							<div class="stage-text-content">
								<div class="stage-title-row">
									<h3
										class="stage-title {currentView === 'group' || currentStage() === 'group'
											? 'text-primary'
											: 'text-base-content'}"
									>
										🏃 รอบแบ่งกลุ่ม
									</h3>
									{#if currentStage() === 'group'}
										<span class="stage-badge badge badge-primary badge-sm animate-pulse font-bold"
											>กำลังแข่ง</span
										>
									{:else}
										<span class="stage-badge badge badge-success badge-sm font-bold">เสร็จสิ้น</span
										>
									{/if}
								</div>
								<p
									class="stage-description {currentView === 'group' || currentStage() === 'group'
										? 'text-base-content'
										: 'text-base-content/70'}"
								>
									📊 คัด 2 ทีมจาก 3 ทีมในแต่ละกลุ่ม
								</p>
							</div>
						</div>
					</button>

					<!-- Card 2: รอบทัวร์นาเมนต์ (Semi Final + Final) -->
					<button
						onclick={() => {
							if (currentStage() !== 'group') currentView = 'tournament';
						}}
						disabled={currentStage() === 'group'}
						class="stage-card rounded-2xl border-2 p-4 shadow-lg transition-all hover:scale-105 hover:shadow-xl {currentStage() ===
						'group'
							? 'cursor-not-allowed opacity-50'
							: 'cursor-pointer'}
{currentView === 'tournament'
							? 'bg-secondary/20 border-secondary shadow-secondary/50 ring-secondary/30 ring-4'
							: currentStage() === 'semi' || currentStage() === 'final'
								? 'bg-secondary/10 border-secondary/50'
								: currentStage() === 'completed'
									? 'bg-base-200 border-base-300'
									: 'bg-base-200 border-base-300'}"
					>
						<div class="stage-card-content">
							<div
								class="stage-icon-wrapper
{currentView === 'tournament' || currentStage() === 'semi' || currentStage() === 'final'
									? 'bg-secondary border-secondary/50 animate-pulse'
									: currentStage() === 'completed'
										? 'bg-success/30 border-success'
										: 'bg-base-300 border-base-300'}"
							>
								<span
									class="stage-icon {currentView === 'tournament' ||
									currentStage() === 'semi' ||
									currentStage() === 'final'
										? 'text-secondary-content'
										: currentStage() === 'completed'
											? 'text-success'
											: 'text-base-content/50'}"
								>
									{currentStage() === 'semi' || currentStage() === 'final'
										? '⚡'
										: currentStage() === 'completed'
											? '✅'
											: '⏳'}
								</span>
							</div>
							<div class="stage-text-content">
								<div class="stage-title-row">
									<h3
										class="stage-title {currentView === 'tournament' ||
										currentStage() === 'semi' ||
										currentStage() === 'final'
											? 'text-secondary'
											: 'text-base-content'}"
									>
										⚔️ รอบทัวร์นาเมนต์
									</h3>
									{#if currentStage() === 'semi' || currentStage() === 'final'}
										<span class="stage-badge badge badge-secondary badge-sm animate-pulse font-bold"
											>กำลังแข่ง</span
										>
									{:else if currentStage() === 'completed'}
										<span class="stage-badge badge badge-success badge-sm font-bold">เสร็จสิ้น</span
										>
									{:else}
										<span class="stage-badge badge badge-ghost badge-sm font-bold">รอดำเนินการ</span
										>
									{/if}
								</div>
								<p
									class="stage-description {currentView === 'tournament' ||
									currentStage() === 'semi' ||
									currentStage() === 'final'
										? 'text-base-content'
										: 'text-base-content/70'}"
								>
									🥊 รอบรองชนะเลิศและรอบชิงชนะเลิศ
								</p>
							</div>
						</div>
					</button>

					<!-- Card 3: ผลการแข่งขัน -->
					<button
						onclick={() => {
							if (currentStage() === 'completed') currentView = 'home';
						}}
						disabled={currentStage() !== 'completed'}
						class="stage-card rounded-2xl border-2 p-4 shadow-lg transition-all hover:shadow-xl {currentStage() !==
						'completed'
							? 'cursor-not-allowed opacity-50'
							: 'cursor-pointer'}
				{currentView === 'home'
							? 'bg-warning/20 border-warning shadow-warning/50 ring-warning/30 ring-4'
							: currentStage() === 'completed'
								? 'bg-warning/10 border-warning/50'
								: 'bg-base-200 border-base-300'}"
					>
						<div class="stage-card-content">
							<div
								class="stage-icon-wrapper
						{currentView === 'home' || currentStage() === 'completed'
									? 'bg-warning border-warning/50 animate-pulse'
									: 'bg-base-300 border-base-300'}"
							>
								<span
									class="stage-icon {currentView === 'home' || currentStage() === 'completed'
										? 'text-warning-content'
										: 'text-base-content/50'}"
								>
									{currentStage() === 'completed' ? '✅' : '⏳'}
								</span>
							</div>
							<div class="stage-text-content">
								<div class="stage-title-row">
									<h3
										class="stage-title {currentView === 'home' || currentStage() === 'completed'
											? 'text-warning'
											: 'text-base-content'}"
									>
										🏆 ผลการแข่งขัน
									</h3>
									{#if currentStage() === 'completed'}
										<span class="stage-badge badge badge-warning badge-sm animate-pulse font-bold"
											>ดูผลลัพธ์</span
										>
									{:else}
										<span class="stage-badge badge badge-ghost badge-sm font-bold">รอดำเนินการ</span
										>
									{/if}
								</div>
								<p
									class="stage-description {currentView === 'home' || currentStage() === 'completed'
										? 'text-base-content'
										: 'text-base-content/70'}"
								>
									👑 ผลการแข่งขันและอันดับสุดท้าย
								</p>
							</div>
						</div>
					</button>
				</div>

				<!-- Group Stage View -->
				{#if currentView === 'group'}
					<!-- “6-team” Bracket overview (groups on the left, KO on the right) -->
					<div class="mt-8 grid grid-cols-3 gap-6">
						<!-- Tournament Bracket Visualization -->
						<div class="bg-base-200 border-base-300 col-span-3 rounded-xl border p-6">
							<div class="space-y-10">
								<!-- Group Stage (3→2 Elimination) -->
								<div class="text-center">
									<h4
										class="from-primary via-accent to-secondary mb-8 bg-linear-to-r bg-clip-text text-2xl font-bold text-transparent"
									>
										⚔️รอบแบ่งกลุ่ม (Group Stage)⚔️
									</h4>
									<div
										class="from-base-50 to-base-100 border-base-300 relative rounded-3xl border bg-linear-to-br p-8 shadow-2xl"
									>
										<!-- Group Tables -->
										<div class="group-tables-grid mb-12">
											<div
												class="from-base-100 to-base-200 border-primary/30 overflow-hidden rounded-2xl border-2 bg-linear-to-br shadow-xl transition-all duration-300 hover:shadow-2xl"
											>
												<div
													class="border-primary/30 from-primary/20 to-primary/10 flex items-center justify-between border-b-2 bg-linear-to-r px-6 py-4"
												>
													<h2
														class="text-base-content flex items-center gap-1.5 text-base font-black sm:gap-2 sm:text-lg md:text-xl"
													>
														<span class="bg-primary h-3 w-3 rounded-full"></span> กลุ่ม A
													</h2>
													<div
														class="text-base-content/70 bg-base-100/50 rounded-full px-2 py-0.5 text-xs font-semibold sm:px-3 sm:py-1 sm:text-sm"
													>
														สองอันดับแรกผ่านเข้ารอบ
													</div>
												</div>
												<div class="table-container">
													<table class="table-zebra group-table table">
														<thead class="from-base-300 to-base-200 bg-linear-to-r"
															><tr class="text-base-content/80 font-bold"
																><th class="table-team-col text-center">ทีม</th><th
																	class="table-stat-col text-center">รอบ</th
																><th class="table-stat-col text-center">ชนะ</th
																>{#if isFootball()}<th class="table-stat-col text-center">เสมอ</th
																	>{/if}<th class="table-stat-col text-center">แพ้</th><th
																	class="table-pts-col text-center">แต้ม</th
																></tr
															></thead
														><tbody>
															{#each tableA() as row, idx}
																{@const advancingTeamsA = getAdvancingTeamsFromSemis().groupA}
																{@const isQualified =
																	isGroupAComplete() && advancingTeamsA.length >= 2
																		? advancingTeamsA.includes(row.team.id)
																		: idx < 2}
																{@const isEliminated =
																	isGroupAComplete() && advancingTeamsA.length >= 2
																		? !advancingTeamsA.includes(row.team.id)
																		: idx === 2}
																<tr
																	class="hover:bg-base-200/50 transition-all duration-300 {isQualified
																		? 'border-success bg-success/5 shadow-success/20 border-2 shadow-lg'
																		: ''} {isEliminated
																		? 'border-error bg-error/5 shadow-error/20 relative border-2 opacity-60 shadow-lg'
																		: ''} {!isGroupAComplete() ? 'border-base-300 border' : ''}"
																	><td class="table-team-cell relative overflow-hidden">
																		<div class="team-name-wrapper">
																			{#if isQualified}
																				<div class="team-status-icon success-icon">
																					<span class="text-success">✓</span>
																				</div>
																			{:else if isEliminated}
																				<div class="team-status-icon error-icon">
																					<span class="text-error font-bold">✕</span>
																				</div>
																			{:else}
																				<div class="team-status-icon"></div>
																			{/if}
																			<span class="{row.team.badge} team-badge">
																				{row.team.name}
																			</span>
																		</div>
																		{#if isEliminated}
																			<div
																				class="pointer-events-none absolute inset-0"
																				style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"
																			></div>
																		{/if}
																	</td><td
																		class="table-stat-cell relative overflow-hidden text-center"
																	>
																		{row.P}
																		{#if isEliminated}
																			<div
																				class="pointer-events-none absolute inset-0"
																				style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"
																			></div>
																		{/if}
																	</td><td
																		class="table-stat-cell text-success relative overflow-hidden text-center"
																	>
																		{row.W}
																		{#if isEliminated}
																			<div
																				class="pointer-events-none absolute inset-0"
																				style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"
																			></div>
																		{/if}
																	</td>{#if isFootball()}<td
																			class="table-stat-cell text-warning relative overflow-hidden text-center"
																		>
																			{row.D}
																			{#if isEliminated}
																				<div
																					class="pointer-events-none absolute inset-0"
																					style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"
																				></div>
																			{/if}
																		</td>{/if}<td
																		class="table-stat-cell text-error relative overflow-hidden text-center"
																	>
																		{row.L}
																		{#if isEliminated}
																			<div
																				class="pointer-events-none absolute inset-0"
																				style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"
																			></div>
																		{/if}
																	</td><td
																		class="table-pts-cell text-primary relative overflow-hidden text-center"
																	>
																		{row.Pts}
																		{#if isEliminated}
																			<div
																				class="pointer-events-none absolute inset-0"
																				style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"
																			></div>
																		{/if}
																	</td></tr
																>
															{/each}
														</tbody>
													</table>
												</div>
											</div>
											<div
												class="from-base-100 to-base-200 border-secondary/30 overflow-hidden rounded-2xl border-2 bg-linear-to-br shadow-xl transition-all duration-300 hover:shadow-2xl"
											>
												<div
													class="border-secondary/30 from-secondary/20 to-secondary/10 flex items-center justify-between border-b-2 bg-linear-to-r px-6 py-4"
												>
													<h2
														class="text-base-content flex items-center gap-1.5 text-base font-black sm:gap-2 sm:text-lg md:text-xl"
													>
														<span class="bg-secondary h-3 w-3 rounded-full"></span> กลุ่ม B
													</h2>
													<div
														class="text-base-content/70 bg-base-100/50 rounded-full px-2 py-0.5 text-xs font-semibold sm:px-3 sm:py-1 sm:text-sm"
													>
														สองอันดับแรกผ่านเข้ารอบ
													</div>
												</div>
												<div class="table-container">
													<table class="table-zebra group-table table">
														<thead class="from-base-300 to-base-200 bg-linear-to-r"
															><tr class="text-base-content/80 font-bold"
																><th class="table-team-col text-center">ทีม</th><th
																	class="table-stat-col text-center">รอบ</th
																><th class="table-stat-col text-center">ชนะ</th
																>{#if isFootball()}<th class="table-stat-col text-center">เสมอ</th
																	>{/if}<th class="table-stat-col text-center">แพ้</th><th
																	class="table-pts-col text-center">แต้ม</th
																></tr
															></thead
														><tbody>
															{#each tableB() as row, idx}
																{@const advancingTeamsB = getAdvancingTeamsFromSemis().groupB}
																{@const isQualified =
																	isGroupBComplete() && advancingTeamsB.length >= 2
																		? advancingTeamsB.includes(row.team.id)
																		: idx < 2}
																{@const isEliminated =
																	isGroupBComplete() && advancingTeamsB.length >= 2
																		? !advancingTeamsB.includes(row.team.id)
																		: idx === 2}
																<tr
																	class="hover:bg-base-200/50 transition-all duration-300 {isQualified
																		? 'border-success bg-success/5 shadow-success/20 border-2 shadow-lg'
																		: ''} {isEliminated
																		? 'border-error bg-error/5 shadow-error/20 relative border-2 opacity-60 shadow-lg'
																		: ''} {!isGroupBComplete() ? 'border-base-300 border' : ''}"
																	><td class="table-team-cell relative overflow-hidden">
																		<div class="team-name-wrapper">
																			{#if isQualified}
																				<div class="team-status-icon success-icon">
																					<span class="text-success">✓</span>
																				</div>
																			{:else if isEliminated}
																				<div class="team-status-icon error-icon">
																					<span class="text-error font-bold">✕</span>
																				</div>
																			{:else}
																				<div class="team-status-icon"></div>
																			{/if}
																			<span class="{row.team.badge} team-badge">
																				{row.team.name}
																			</span>
																		</div>
																		{#if isEliminated}
																			<div
																				class="pointer-events-none absolute inset-0"
																				style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"
																			></div>
																		{/if}
																	</td><td
																		class="table-stat-cell relative overflow-hidden text-center"
																	>
																		{row.P}
																		{#if isEliminated}
																			<div
																				class="pointer-events-none absolute inset-0"
																				style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"
																			></div>
																		{/if}
																	</td><td
																		class="table-stat-cell text-success relative overflow-hidden text-center"
																	>
																		{row.W}
																		{#if isEliminated}
																			<div
																				class="pointer-events-none absolute inset-0"
																				style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"
																			></div>
																		{/if}
																	</td>{#if isFootball()}<td
																			class="table-stat-cell text-warning relative overflow-hidden text-center"
																		>
																			{row.D}
																			{#if isEliminated}
																				<div
																					class="pointer-events-none absolute inset-0"
																					style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"
																				></div>
																			{/if}
																		</td>{/if}<td
																		class="table-stat-cell text-error relative overflow-hidden text-center"
																	>
																		{row.L}
																		{#if isEliminated}
																			<div
																				class="pointer-events-none absolute inset-0"
																				style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"
																			></div>
																		{/if}
																	</td><td
																		class="table-pts-cell text-primary relative overflow-hidden text-center"
																	>
																		{row.Pts}
																		{#if isEliminated}
																			<div
																				class="pointer-events-none absolute inset-0"
																				style="background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(220, 38, 38, 0.15) 8px, rgba(220, 38, 38, 0.15) 16px);"
																			></div>
																		{/if}
																	</td></tr
																>
															{/each}
														</tbody>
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
					<div class="mt-1">
						<div class="tournament-bracket-container">
							<h4 class="tournament-title">⚔️ รอบทัวร์นาเมนต์ (Tournament Bracket) ⚔️</h4>

							<!-- Tournament Bracket Grid Layout matching the image -->
							<div class="tournament-bracket-grid">
								<div class="bracket-columns-grid">
									<!-- Left Column: รอบรองชนะเลิศ 1 -->
									<div class="flex items-center justify-center">
										<div class="w-full max-w-sm">
											<div
												class="relative rounded-2xl border-4 p-6 shadow-2xl transition-all duration-300 {currentStage() ===
												'semi'
													? 'border-warning bg-warning/10 ring-warning/50 ring-4'
													: 'border-base-300 bg-base-100'}"
											>
												<div class="mb-6 text-center">
													<div class="text-base-content text-lg font-black md:text-xl">
														รอบรองชนะเลิศ
													</div>
													{#if currentStage() === 'semi'}
														<span class="badge badge-warning badge-sm mt-2 font-bold"
															>กำลังแข่ง</span
														>
													{/if}
												</div>

												<div class="space-y-4">
													{#each [0] as _}
														{@const isWinner1 =
															ko().semi1.played &&
															ko().semi1.scoreA !== null &&
															ko().semi1.scoreB !== null &&
															ko().semi1.scoreA! > ko().semi1.scoreB!}
														{@const isLoser1 =
															ko().semi1.played &&
															ko().semi1.scoreA !== null &&
															ko().semi1.scoreB !== null &&
															ko().semi1.scoreA! <= ko().semi1.scoreB!}
														{@const isWinner2 =
															ko().semi1.played &&
															ko().semi1.scoreA !== null &&
															ko().semi1.scoreB !== null &&
															ko().semi1.scoreB! > ko().semi1.scoreA!}
														{@const isLoser2 =
															ko().semi1.played &&
															ko().semi1.scoreA !== null &&
															ko().semi1.scoreB !== null &&
															ko().semi1.scoreB! <= ko().semi1.scoreA!}
														<!-- Team A1 -->
														<div
															class="bg-base-200 hover:bg-base-300 relative rounded-xl border-2 p-4 text-center transition-all {isWinner1
																? 'border-success bg-success/10'
																: isLoser1
																	? 'border-error bg-error/10'
																	: 'border-base-300'}"
														>
															{#if isWinner1}
																<div
																	class="bg-success text-success-content absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold shadow-lg"
																>
																	✓
																</div>
															{:else if isLoser1}
																<div
																	class="bg-error text-error-content absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold shadow-lg"
																>
																	✕
																</div>
															{/if}
															{#if ko().semi1.teamA}
																<span class="text-lg font-bold {badge(ko().semi1.teamA)}">
																	{$t(`color_names.${ko().semi1.teamA?.toLowerCase() ?? ''}`) ??
																		ko().semi1.teamA}
																</span>
															{:else}
																<span class="text-lg font-bold">A1</span>
															{/if}
															{#if ko().semi1.played && ko().semi1.scoreA !== null}
																<div class="text-base-content mt-2 text-2xl font-black">
																	{formatScore(ko().semi1.scoreA, ko().semi1.scoreB)}
																</div>
															{/if}
														</div>
														<div class="text-base-content text-center text-xl font-black">VS</div>

														<!-- Team B2 -->
														<div
															class="bg-base-200 hover:bg-base-300 relative rounded-xl border-2 p-4 text-center transition-all {isWinner2
																? 'border-success bg-success/10'
																: isLoser2
																	? 'border-error bg-error/10'
																	: 'border-base-300'}"
														>
															{#if isWinner2}
																<div
																	class="bg-success text-success-content absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold shadow-lg"
																>
																	✓
																</div>
															{:else if isLoser2}
																<div
																	class="bg-error text-error-content absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold shadow-lg"
																>
																	✕
																</div>
															{/if}
															{#if ko().semi1.teamB}
																<span class="text-lg font-bold {badge(ko().semi1.teamB)}">
																	{$t(`color_names.${ko().semi1.teamB?.toLowerCase() ?? ''}`) ??
																		ko().semi1.teamB}
																</span>
															{:else}
																<span class="text-lg font-bold">B2</span>
															{/if}
															{#if ko().semi1.played && ko().semi1.scoreB !== null}
																<div class="text-base-content mt-2 text-2xl font-black">
																	{formatScore(ko().semi1.scoreB, ko().semi1.scoreA)}
																</div>
															{/if}
														</div>
													{/each}
												</div>
											</div>
										</div>
									</div>

									<!-- Center Column: รอบชิงชนะเลิศ (Finals) -->
									<div class="flex flex-col items-center justify-center gap-12">
										<!-- รอบชิงชนะเลิศ (Grand Final) - Now at top and larger -->
										<div class="w-full max-w-md">
											<div
												class="relative rounded-2xl border-4 p-8 shadow-2xl transition-all duration-300 {semisComplete() &&
												!ko().third.played &&
												!ko().final.played
													? 'border-warning bg-warning/10 ring-warning/50 ring-4'
													: 'border-base-300 bg-base-100'}"
											>
												<div class="mb-6 text-center">
													<div class="text-base-content text-lg font-black md:text-xl">
														🥇 รอบชิงชนะเลิศ
													</div>
													{#if semisComplete() && !ko().third.played && !ko().final.played}
														<span class="badge badge-warning badge-md mt-2 font-bold"
															>กำลังแข่ง</span
														>
													{/if}
												</div>
												<div class="space-y-4">
													{#each [0] as _}
														{@const isFinalWinner1 =
															ko().final.played &&
															ko().final.scoreA !== null &&
															ko().final.scoreB !== null &&
															ko().final.scoreA! > ko().final.scoreB!}
														{@const isFinalLoser1 =
															ko().final.played &&
															ko().final.scoreA !== null &&
															ko().final.scoreB !== null &&
															ko().final.scoreA! <= ko().final.scoreB!}
														{@const isFinalWinner2 =
															ko().final.played &&
															ko().final.scoreA !== null &&
															ko().final.scoreB !== null &&
															ko().final.scoreB! > ko().final.scoreA!}
														{@const isFinalLoser2 =
															ko().final.played &&
															ko().final.scoreA !== null &&
															ko().final.scoreB !== null &&
															ko().final.scoreB! <= ko().final.scoreA!}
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
															class="bg-base-200 hover:bg-base-300 relative rounded-xl border-2 p-5 text-center transition-all {isFinalWinner1
																? 'border-warning bg-warning/20 ring-warning ring-2'
																: isFinalLoser1
																	? 'border-gray-400 bg-gray-400/10 ring-2 ring-gray-400'
																	: 'border-base-300'}"
														>
															{#if isFinalWinner1}
																<div
																	class="bg-warning text-warning-content absolute -top-3 -right-3 flex h-10 w-10 items-center justify-center rounded-full text-2xl font-bold shadow-lg"
																>
																	👑
																</div>
															{:else if isFinalLoser1}
																<div
																	class="absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-gray-400 text-lg font-bold text-white shadow-lg"
																>
																	🥈
																</div>
															{/if}
															{#if ko().final.teamA}
																<span class="text-xl font-bold {badge(ko().final.teamA)}">
																	{$t(`color_names.${ko().final.teamA?.toLowerCase() ?? ''}`) ??
																		ko().final.teamA}
																</span>
															{/if}
															{#if ko().final.played && ko().final.scoreA !== null}
																<div class="text-base-content mt-2 text-3xl font-black">
																	{formatScore(ko().final.scoreA, ko().final.scoreB)}
																</div>
															{/if}
														</div>
														<div class="text-base-content text-center text-2xl font-black">VS</div>

														<!-- Final Team B -->
														<div
															class="bg-base-200 hover:bg-base-300 relative rounded-xl border-2 p-5 text-center transition-all {isFinalWinner2
																? 'border-warning bg-warning/20 ring-warning ring-2'
																: isFinalLoser2
																	? 'border-gray-400 bg-gray-400/10 ring-2 ring-gray-400'
																	: 'border-base-300'}"
														>
															{#if isFinalWinner2}
																<div
																	class="bg-warning text-warning-content absolute -top-3 -right-3 flex h-10 w-10 items-center justify-center rounded-full text-2xl font-bold shadow-lg"
																>
																	👑
																</div>
															{:else if isFinalLoser2}
																<div
																	class="absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-gray-400 text-lg font-bold text-white shadow-lg"
																>
																	🥈
																</div>
															{/if}
															{#if ko().final.teamB}
																<span class="text-xl font-bold {badge(ko().final.teamB)}">
																	{$t(`color_names.${ko().final.teamB?.toLowerCase() ?? ''}`) ??
																		ko().final.teamB}
																</span>
															{/if}
															{#if ko().final.played && ko().final.scoreB !== null}
																<div class="text-base-content mt-2 text-3xl font-black">
																	{formatScore(ko().final.scoreB, ko().final.scoreA)}
																</div>
															{/if}
														</div>
													{/each}
												</div>
											</div>
										</div>

										<!-- รอบชิงอันดับ 3 (3rd Place) - Now at bottom -->
										<div class="w-full max-w-sm">
											<div
												class="relative rounded-2xl border-4 p-6 shadow-2xl transition-all duration-300 {semisComplete() &&
												!ko().third.played &&
												!ko().final.played
													? 'border-orange-500 bg-orange-500/10 ring-4 ring-orange-500/50'
													: 'border-base-300 bg-base-100'}"
											>
												<div class="mb-6 text-center">
													<div class="text-base-content text-lg font-black md:text-xl">
														🥉 รอบชิงอันดับ 3
													</div>
													{#if semisComplete() && !ko().third.played && !ko().final.played}
														<span class="badge badge-warning badge-sm mt-2 font-bold"
															>กำลังแข่ง</span
														>
													{/if}
												</div>
												<div class="space-y-4">
													{#each [0] as _}
														{@const isThirdWinner1 =
															ko().third.played &&
															ko().third.scoreA !== null &&
															ko().third.scoreB !== null &&
															ko().third.scoreA! > ko().third.scoreB!}
														{@const isThirdLoser1 =
															ko().third.played &&
															ko().third.scoreA !== null &&
															ko().third.scoreB !== null &&
															ko().third.scoreA! <= ko().third.scoreB!}
														{@const isThirdWinner2 =
															ko().third.played &&
															ko().third.scoreA !== null &&
															ko().third.scoreB !== null &&
															ko().third.scoreB! > ko().third.scoreA!}
														{@const isThirdLoser2 =
															ko().third.played &&
															ko().third.scoreA !== null &&
															ko().third.scoreB !== null &&
															ko().third.scoreB! <= ko().third.scoreA!}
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
															class="bg-base-200 hover:bg-base-300 relative rounded-xl border-2 p-4 text-center transition-all {isThirdWinner1
																? 'border-orange-500 bg-orange-500/20 ring-2 ring-orange-500'
																: isThirdLoser1
																	? 'border-base-300 opacity-70'
																	: 'border-base-300'}"
														>
															{#if isThirdWinner1}
																<div
																	class="absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-orange-500 text-lg font-bold text-white shadow-lg"
																>
																	🥉
																</div>
															{/if}
															{#if ko().third.teamA}
																<span class="text-lg font-bold {badge(ko().third.teamA)}">
																	{$t(`color_names.${ko().third.teamA?.toLowerCase() ?? ''}`) ??
																		ko().third.teamA}
																</span>
															{/if}
															{#if ko().third.played && ko().third.scoreA !== null}
																<div class="text-base-content mt-2 text-2xl font-black">
																	{formatScore(ko().third.scoreA, ko().third.scoreB)}
																</div>
															{/if}
														</div>

														<div class="text-base-content text-center text-xl font-black">VS</div>
														<!-- Third Place Team B -->
														<div
															class="bg-base-200 hover:bg-base-300 relative rounded-xl border-2 p-4 text-center transition-all {isThirdWinner2
																? 'border-orange-500 bg-orange-500/20 ring-2 ring-orange-500'
																: isThirdLoser2
																	? 'border-base-300 opacity-70'
																	: 'border-base-300'}"
														>
															{#if isThirdWinner2}
																<div
																	class="absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-orange-500 text-lg font-bold text-white shadow-lg"
																>
																	🥉
																</div>
															{/if}
															{#if ko().third.teamB}
																<span class="text-lg font-bold {badge(ko().third.teamB)}">
																	{$t(`color_names.${ko().third.teamB?.toLowerCase() ?? ''}`) ??
																		ko().third.teamB}
																</span>
															{/if}
															{#if ko().third.played && ko().third.scoreB !== null}
																<div class="text-base-content mt-2 text-2xl font-black">
																	{formatScore(ko().third.scoreB, ko().third.scoreA)}
																</div>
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
												class="relative rounded-2xl border-4 p-6 shadow-2xl transition-all duration-300 {currentStage() ===
												'semi'
													? 'border-warning bg-warning/10 ring-warning/50 ring-4'
													: 'border-base-300 bg-base-100'}"
											>
												<div class="mb-6 text-center">
													<div class="text-base-content text-lg font-black md:text-xl">
														รอบรองชนะเลิศ
													</div>
													{#if currentStage() === 'semi'}
														<span class="badge badge-warning badge-sm mt-2 font-bold"
															>กำลังแข่ง</span
														>
													{/if}
												</div>

												<div class="space-y-4">
													{#each [0] as _}
														{@const isWinner3 =
															ko().semi2.played &&
															ko().semi2.scoreA !== null &&
															ko().semi2.scoreB !== null &&
															ko().semi2.scoreA! > ko().semi2.scoreB!}
														{@const isLoser3 =
															ko().semi2.played &&
															ko().semi2.scoreA !== null &&
															ko().semi2.scoreB !== null &&
															ko().semi2.scoreA! <= ko().semi2.scoreB!}
														{@const isWinner4 =
															ko().semi2.played &&
															ko().semi2.scoreA !== null &&
															ko().semi2.scoreB !== null &&
															ko().semi2.scoreB! > ko().semi2.scoreA!}
														{@const isLoser4 =
															ko().semi2.played &&
															ko().semi2.scoreA !== null &&
															ko().semi2.scoreB !== null &&
															ko().semi2.scoreB! <= ko().semi2.scoreA!}
														<!-- Team B1 -->
														<div
															class="bg-base-200 hover:bg-base-300 relative rounded-xl border-2 p-4 text-center transition-all {isWinner3
																? 'border-success bg-success/10'
																: isLoser3
																	? 'border-error bg-error/10'
																	: 'border-base-300'}"
														>
															{#if isWinner3}
																<div
																	class="bg-success text-success-content absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold shadow-lg"
																>
																	✓
																</div>
															{:else if isLoser3}
																<div
																	class="bg-error text-error-content absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold shadow-lg"
																>
																	✕
																</div>
															{/if}
															{#if ko().semi2.teamA}
																<span class="text-lg font-bold {badge(ko().semi2.teamA)}">
																	{$t(`color_names.${ko().semi2.teamA?.toLowerCase() ?? ''}`) ??
																		ko().semi2.teamA}
																</span>
															{:else}
																<span class="text-lg font-bold">B1</span>
															{/if}
															{#if ko().semi2.played && ko().semi2.scoreA !== null}
																<div class="text-base-content mt-2 text-2xl font-black">
																	{formatScore(ko().semi2.scoreA, ko().semi2.scoreB)}
																</div>
															{/if}
														</div>

														<div class="text-base-content text-center text-xl font-black">VS</div>
														<!-- Team A2 -->
														<div
															class="bg-base-200 hover:bg-base-300 relative rounded-xl border-2 p-4 text-center transition-all {isWinner4
																? 'border-success bg-success/10'
																: isLoser4
																	? 'border-error bg-error/10'
																	: 'border-base-300'}"
														>
															{#if isWinner4}
																<div
																	class="bg-success text-success-content absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold shadow-lg"
																>
																	✓
																</div>
															{:else if isLoser4}
																<div
																	class="bg-error text-error-content absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold shadow-lg"
																>
																	✕
																</div>
															{/if}
															{#if ko().semi2.teamB}
																<span class="text-lg font-bold {badge(ko().semi2.teamB)}">
																	{$t(`color_names.${ko().semi2.teamB?.toLowerCase() ?? ''}`) ??
																		ko().semi2.teamB}
																</span>
															{:else}
																<span class="text-lg font-bold">A2</span>
															{/if}
															{#if ko().semi2.played && ko().semi2.scoreB !== null}
																<div class="text-base-content mt-2 text-2xl font-black">
																	{formatScore(ko().semi2.scoreB, ko().semi2.scoreA)}
																</div>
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
					<div class="mt-8">
						<h3 class="text-base-content mb-18 text-center text-4xl font-black">
							🏆 อันดับการแข่งขัน
						</h3>

						<!-- Podium Wrapper -->
						<div class="mt-8 flex items-end justify-center gap-2 px-2 sm:gap-6 md:gap-10">
							<!-- 2nd Place -->
							<div class="w-[30%] sm:w-[26%] md:w-[280px]">
								<div
									class="relative overflow-hidden rounded-2xl border-4 border-gray-400/50 bg-linear-to-br from-gray-100/30 to-gray-200/30 p-3 shadow-xl transition-all duration-300 hover:shadow-2xl sm:p-6 md:p-8"
								>
									<div
										class="absolute top-0 left-0 h-2 w-full bg-linear-to-r from-gray-300 to-gray-500"
									></div>

									<div class="text-center">
										<div class="mb-2 text-4xl sm:text-5xl md:text-7xl">🥈</div>

										<div
											class="text-base-content/70 mb-2 text-lg font-black sm:text-xl md:text-3xl"
										>
											อันดับ 2
										</div>

										<div
											class="flex flex-col items-center justify-center text-center text-lg font-black sm:text-xl md:text-3xl"
										>
											<span
												class={`${badge(placements().second)}
                block flex max-w-[90%] items-center justify-center px-2 py-1
                text-center leading-tight wrap-break-word shadow-lg
                sm:px-3 sm:py-1.5 md:px-4 md:py-2`}
											>
												{$t(`color_names.${(placements().second ?? '').toLowerCase()}`) ??
													placements().second ??
													'TBD'}
											</span>
										</div>
									</div>
								</div>
							</div>

							<!-- 1st Place -->
							<div class="-mt-6 w-[40%] sm:-mt-16 sm:w-[32%] md:-mt-24 md:w-[320px]">
								<div
									class="from-warning/20 to-warning/10 border-warning/50 relative overflow-hidden rounded-2xl border-4 bg-linear-to-br p-4 shadow-xl transition-all duration-300 hover:shadow-2xl sm:p-8 md:p-10"
								>
									<div
										class="absolute top-0 left-0 h-2 w-full bg-linear-to-r from-yellow-400 to-yellow-600"
									></div>

									<div class="text-center">
										<div class="mb-3 animate-bounce text-5xl sm:text-7xl md:text-8xl">🏆</div>

										<div
											class="text-base-content/70 mb-3 text-xl font-black sm:text-3xl md:text-4xl"
										>
											อันดับ 1
										</div>

										<div
											class="flex flex-col items-center justify-center text-center text-lg font-black sm:text-xl md:text-3xl"
										>
											<span
												class={`${badge(placements().champ)}
                block flex max-w-[90%] items-center justify-center px-2 py-1
                text-center leading-tight wrap-break-word shadow-lg
                sm:px-3 sm:py-1.5 md:px-4 md:py-2`}
											>
												{$t(`color_names.${(placements().champ ?? '').toLowerCase()}`) ??
													placements().champ ??
													'TBD'}
											</span>
										</div>
									</div>
								</div>
							</div>

							<!-- 3rd Place -->
							<div class="w-[30%] sm:w-[26%] md:w-[280px]">
								<div
									class="relative overflow-hidden rounded-2xl border-4 border-orange-500/50 bg-linear-to-br from-orange-500/20 to-orange-500/10 p-3 shadow-xl transition-all duration-300 hover:shadow-2xl sm:p-6 md:p-8"
								>
									<div
										class="absolute top-0 left-0 h-2 w-full bg-linear-to-r from-orange-400 to-orange-600"
									></div>

									<div class="text-center">
										<div class="mb-2 text-4xl sm:text-5xl md:text-7xl">🥉</div>

										<div
											class="text-base-content/70 mb-2 text-lg font-black sm:text-xl md:text-3xl"
										>
											อันดับ 3
										</div>

										<div
											class="flex flex-col items-center justify-center text-center text-lg font-black sm:text-xl md:text-3xl"
										>
											<span
												class={`${badge(placements().third)}
                block flex max-w-[90%] items-center justify-center px-2 py-1
                text-center leading-tight wrap-break-word shadow-lg
                sm:px-3 sm:py-1.5 md:px-4 md:py-2`}
											>
												{$t(`color_names.${(placements().third ?? '').toLowerCase()}`) ??
													placements().third ??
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
</div>

<style>
	:global(body) {
		overflow-x: hidden;
		overflow-y: auto;
	}

	.responsive-container {
		width: 100vw;
		min-height: 100vh;
		overflow: hidden;
		display: flex;
		justify-content: center;
		padding: 1rem 0;
	}

	.scale-content {
		width: 1280px;
		transform-origin: top center;
		transform: scale(1);
		will-change: transform;
	}

	/* Responsive scaling based on viewport width */
	@media (max-width: 1280px) {
		.scale-content {
			transform: scale(calc(100vw / 1280)) !important;
		}
	}

	/* Stage Navigation Cards - Always 3 columns */
	.stage-navigation-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 1.5rem;
	}

	.stage-card-content {
		display: flex;
		align-items: flex-start;
		gap: 0.75rem;
	}

	.stage-icon-wrapper {
		display: flex;
		height: 3.5rem;
		width: 3.5rem;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
		border-radius: 0.75rem;
		border-width: 2px;
	}

	.stage-icon {
		font-size: 1.5rem;
		font-weight: 700;
	}

	.stage-text-content {
		flex: 1;
		min-width: 0;
	}

	.stage-title-row {
		margin-bottom: 0.5rem;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.stage-title {
		font-size: 1.125rem;
		font-weight: 700;
	}

	.stage-badge {
		flex-shrink: 0;
	}

	.stage-description {
		font-size: 0.875rem;
		line-height: 1.625;
	}

	/* Responsive adjustments for stage cards */
	@media (max-width: 1280px) {
		.stage-navigation-grid {
			gap: 1rem;
		}

		.stage-card {
			padding: 0.75rem;
		}

		.stage-icon-wrapper {
			height: 3rem;
			width: 3rem;
		}

		.stage-icon {
			font-size: 1.25rem;
		}

		.stage-title {
			font-size: 1rem;
		}

		.stage-badge {
			font-size: 0.75rem;
			padding: 0.125rem 0.5rem;
		}

		.stage-description {
			font-size: 0.75rem;
		}
	}

	/* Hide descriptions on smaller scales */
	@media (max-width: 900px) {
		.stage-description {
			display: none;
		}

		.stage-card-content {
			gap: 0.5rem;
		}

		.stage-icon-wrapper {
			height: 2.5rem;
			width: 2.5rem;
		}

		.stage-icon {
			font-size: 1rem;
		}

		.stage-title {
			font-size: 0.875rem;
		}

		.stage-badge {
			font-size: 0.625rem;
			padding: 0.0625rem 0.375rem;
		}
	}

	/* Further compact for very small screens */
	@media (max-width: 600px) {
		.stage-navigation-grid {
			gap: 0.5rem;
		}

		.stage-card {
			padding: 0.5rem;
		}

		.stage-icon-wrapper {
			height: 2rem;
			width: 2rem;
		}

		.stage-icon {
			font-size: 0.875rem;
		}

		.stage-title {
			font-size: 0.75rem;
		}

		.stage-title-row {
			gap: 0.25rem;
			margin-bottom: 0;
		}
	}

	/* Group Tables Grid Layout */
	.group-tables-grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: 1rem;
	}

	@media (min-width: 700px) {
		.group-tables-grid {
			grid-template-columns: repeat(2, 1fr);
			gap: 1.5rem;
		}
	}

	/* Tournament Bracket Styles */
	.tournament-bracket-container {
		max-width: 1200px;
		width: 100%;
		margin: 0 auto;
		padding: 0.5rem 0.75rem;
		background: rgb(var(--b2) / var(--tw-bg-opacity));
		--tw-bg-opacity: 1;
		border: 1px solid rgb(var(--bc) / 0.2);
		border-radius: 0.75rem;
	}

	.tournament-title {
		background: linear-gradient(to right, hsl(var(--p)), hsl(var(--a)), hsl(var(--s)));
		background-clip: text;
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		text-align: center;
		font-size: 1.25rem;
		font-weight: 700;
		margin-bottom: 0.5rem;
	}

	.tournament-bracket-grid {
		max-width: 100%;
		width: 100%;
		margin: 0 auto;
	}

	.bracket-columns-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 1rem;
		max-width: 1100px;
		margin: 0 auto;
	}

	/* Adjust spacing for smaller screens */
	@media (max-width: 1024px) {
		.bracket-columns-grid {
			gap: 0.5rem;
		}
	}

	/* Tournament match cards - scale everything down */
	.tournament-bracket-container .rounded-2xl {
		padding: 0.75rem;
		border-radius: 1rem;
		border-width: 3px;
	}

	.tournament-bracket-container .max-w-sm {
		max-width: 280px;
	}

	.tournament-bracket-container .max-w-md {
		max-width: 320px;
	}

	/* Smaller cards on mobile */
	@media (max-width: 1024px) {
		.tournament-bracket-container .rounded-2xl {
			padding: 0.3rem;
			border-radius: 0.5rem;
			border-width: 2px;
		}

		.tournament-bracket-container .max-w-sm {
			max-width: 85%;
		}

		.tournament-bracket-container .max-w-md {
			max-width: 90%;
		}
	}

	.tournament-bracket-container .w-full {
		width: 100%;
	}

	/* Header text - responsive sizing */
	.tournament-bracket-container .text-lg,
	.tournament-bracket-container .md\\:text-xl {
		font-size: 1rem;
		line-height: 1.5rem;
	}

	.tournament-bracket-container .text-xl,
	.tournament-bracket-container .md\\:text-2xl {
		font-size: 1.125rem;
		line-height: 1.75rem;
	}

	/* Score text */
	.tournament-bracket-container .text-2xl {
		font-size: 1.5rem;
		line-height: 2rem;
	}

	/* Title text */
	.tournament-bracket-container .text-3xl {
		font-size: 1.25rem;
		line-height: 1.75rem;
	}

	/* Smaller text on mobile/tablet */
	@media (max-width: 1024px) {
		.tournament-bracket-container .text-lg,
		.tournament-bracket-container .md\\:text-xl {
			font-size: 0.55rem;
			line-height: 0.8rem;
		}

		.tournament-bracket-container .text-xl,
		.tournament-bracket-container .md\\:text-2xl {
			font-size: 0.6rem;
			line-height: 0.85rem;
		}

		.tournament-bracket-container .text-2xl {
			font-size: 0.75rem;
			line-height: 1rem;
		}

		.tournament-bracket-container .text-3xl {
			font-size: 0.7rem;
			line-height: 1rem;
		}
	}

	.tournament-bracket-container .p-4 {
		padding: 1rem;
	}

	.tournament-bracket-container .p-5 {
		padding: 1.25rem;
	}

	.tournament-bracket-container .p-6 {
		padding: 1.5rem;
	}

	.tournament-bracket-container .p-8 {
		padding: 2rem;
	}

	.tournament-bracket-container .mb-6 {
		margin-bottom: 1.5rem;
	}

	.tournament-bracket-container .mt-2 {
		margin-top: 0.5rem;
	}

	/* Smaller padding on mobile */
	@media (max-width: 1024px) {
		.tournament-bracket-container .p-4 {
			padding: 0.3rem;
		}

		.tournament-bracket-container .p-5 {
			padding: 0.35rem;
		}

		.tournament-bracket-container .p-6 {
			padding: 0.35rem;
		}

		.tournament-bracket-container .p-8 {
			padding: 0.4rem;
		}

		.tournament-bracket-container .mb-6 {
			margin-bottom: 0.35rem;
		}

		.tournament-bracket-container .mt-2 {
			margin-top: 0.15rem;
		}
	}

	/* Spacing between elements */
	.tournament-bracket-container .space-y-4 > * + * {
		margin-top: 1rem;
	}

	.tournament-bracket-container .gap-8,
	.tournament-bracket-container .md\\:gap-12 {
		gap: 2rem;
	}

	/* Override team name font size to be larger and balanced with scores */
	.tournament-bracket-container .rounded-xl span.font-bold {
		font-size: 1rem !important;
	}

	.tournament-bracket-container .badge {
		font-size: 0.75rem;
		padding: 0.25rem 0.5rem;
		height: auto;
		line-height: 1.25;
	}

	.tournament-bracket-container .badge-sm {
		font-size: 0.7rem;
		padding: 0.2rem 0.4rem;
	}

	.tournament-bracket-container .badge-md {
		font-size: 0.8rem;
		padding: 0.25rem 0.5rem;
	}

	/* Tighter spacing on mobile */
	@media (max-width: 1024px) {
		.tournament-bracket-container .space-y-4 > * + * {
			margin-top: 0.1rem;
		}

		.tournament-bracket-container .gap-8,
		.tournament-bracket-container .md\\:gap-12 {
			gap: 0.1rem;
		}

		.tournament-bracket-container .rounded-xl span.font-bold {
			font-size: 0.75rem !important;
		}

		.tournament-bracket-container .badge {
			font-size: 0.55rem;
			padding: 0.1rem 0.3rem;
			line-height: 1.1;
		}

		.tournament-bracket-container .badge-sm {
			font-size: 0.5rem;
			padding: 0.08rem 0.25rem;
		}

		.tournament-bracket-container .badge-md {
			font-size: 0.6rem;
			padding: 0.1rem 0.3rem;
		}
	}

	/* Icon sizes */
	.tournament-bracket-container .w-8.h-8 {
		width: 2rem;
		height: 2rem;
		font-size: 1rem;
	}

	.tournament-bracket-container .w-10.h-10 {
		width: 2.5rem;
		height: 2.5rem;
		font-size: 1.25rem;
	}

	@media (max-width: 1024px) {
		.tournament-bracket-container .w-8.h-8 {
			width: 1rem;
			height: 1rem;
			font-size: 0.6rem;
		}

		.tournament-bracket-container .w-10.h-10 {
			width: 1.25rem;
			height: 1.25rem;
			font-size: 0.7rem;
		}
	}

	.tournament-bracket-container .-top-2 {
		top: -0.25rem;
	}

	.tournament-bracket-container .-right-2 {
		right: -0.25rem;
	}

	.tournament-bracket-container .-top-3 {
		top: -0.3rem;
	}

	.tournament-bracket-container .-right-3 {
		right: -0.3rem;
	}

	/* Table Styles - No Horizontal Scroll */
	.table-container {
		width: 100%;
		max-width: 600px;
		margin: 0 auto;
		overflow: visible;
	}

	@media (min-width: 700px) {
		.table-container {
			max-width: 100%;
		}
	}

	.group-table {
		width: 100%;
		table-layout: fixed;
	}

	.table-team-col {
		width: 45%;
		font-size: 1rem;
		font-weight: 700;
		padding: 0.75rem 0.5rem;
	}

	.table-stat-col {
		width: 11%;
		font-size: 0.875rem;
		font-weight: 700;
		padding: 0.75rem 0.25rem;
	}

	.table-pts-col {
		width: 11%;
		font-size: 0.875rem;
		font-weight: 700;
		padding: 0.75rem 0.25rem;
	}

	.table-team-cell {
		padding: 1rem 0.5rem;
		font-weight: 700;
	}

	.table-stat-cell {
		padding: 1rem 0.25rem;
		font-size: 0.875rem;
		font-weight: 600;
	}

	.table-pts-cell {
		padding: 1rem 0.25rem;
		font-size: 1.125rem;
		font-weight: 900;
	}

	.team-name-wrapper {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.team-status-icon {
		width: 2rem;
		height: 2rem;
		flex-shrink: 0;
	}

	.success-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 0.5rem;
		background-color: rgba(34, 197, 94, 0.2);
		border: 2px solid rgb(34, 197, 94);
	}

	.success-icon span {
		font-size: 1.125rem;
	}

	.error-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 0.5rem;
		background-color: rgba(239, 68, 68, 0.2);
		border: 2px solid rgb(239, 68, 68);
	}

	.error-icon span {
		font-size: 1.125rem;
	}

	.team-badge {
		font-size: 0.875rem;
		font-weight: 700;
		text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	/* Responsive table adjustments */
	@media (min-width: 1024px) {
		.table-container {
			max-width: 100%;
		}
	}

	@media (min-width: 801px) and (max-width: 1023px) {
		.table-container {
			max-width: 100%;
		}

		.table-team-col,
		.table-stat-col,
		.table-pts-col {
			font-size: 0.875rem;
			padding: 0.6rem 0.3rem;
		}

		.table-team-cell {
			padding: 0.85rem 0.5rem;
		}

		.table-stat-cell {
			padding: 0.85rem 0.3rem;
			font-size: 0.875rem;
		}

		.table-pts-cell {
			padding: 0.85rem 0.3rem;
			font-size: 1.05rem;
		}

		.team-status-icon {
			width: 1.85rem;
			height: 1.85rem;
		}

		.success-icon span,
		.error-icon span {
			font-size: 1.05rem;
		}

		.team-badge {
			font-size: 0.875rem;
		}
	}

	@media (min-width: 700px) and (max-width: 800px) {
		.table-container {
			max-width: 100%;
		}

		.table-team-col,
		.table-stat-col,
		.table-pts-col {
			font-size: 0.75rem;
			padding: 0.5rem 0.25rem;
		}

		.table-team-cell {
			padding: 0.7rem 0.4rem;
		}

		.table-stat-cell {
			padding: 0.7rem 0.2rem;
			font-size: 0.75rem;
		}

		.table-pts-cell {
			padding: 0.7rem 0.2rem;
			font-size: 0.95rem;
		}

		.team-status-icon {
			width: 1.6rem;
			height: 1.6rem;
		}

		.success-icon span,
		.error-icon span {
			font-size: 0.95rem;
		}

		.team-badge {
			font-size: 0.75rem;
		}
	}

	@media (max-width: 699px) {
		.table-container {
			max-width: 500px;
		}

		.table-team-col,
		.table-stat-col,
		.table-pts-col {
			font-size: 0.8rem;
			padding: 0.5rem 0.25rem;
		}

		.table-team-cell {
			padding: 0.75rem 0.5rem;
		}

		.table-stat-cell {
			padding: 0.75rem 0.25rem;
			font-size: 0.8rem;
		}

		.table-pts-cell {
			padding: 0.75rem 0.25rem;
			font-size: 1rem;
		}

		.team-status-icon {
			width: 1.75rem;
			height: 1.75rem;
		}

		.success-icon span,
		.error-icon span {
			font-size: 1rem;
		}

		.team-badge {
			font-size: 0.8rem;
		}
	}

	@media (max-width: 650px) {
		.table-container {
			max-width: 450px;
		}

		.table-team-col {
			font-size: 0.7rem;
			padding: 0.4rem 0.25rem;
		}

		.table-stat-col,
		.table-pts-col {
			font-size: 0.7rem;
			padding: 0.4rem 0.15rem;
		}

		.table-team-cell {
			padding: 0.6rem 0.3rem;
		}

		.table-stat-cell {
			padding: 0.6rem 0.15rem;
			font-size: 0.7rem;
		}

		.table-pts-cell {
			padding: 0.6rem 0.15rem;
			font-size: 0.9rem;
		}

		.team-status-icon {
			width: 1.6rem;
			height: 1.6rem;
		}

		.team-name-wrapper {
			gap: 0.3rem;
		}

		.success-icon span,
		.error-icon span {
			font-size: 0.9rem;
		}

		.team-badge {
			font-size: 0.7rem;
		}
	}

	@media (max-width: 500px) {
		.table-container {
			max-width: 380px;
		}

		.table-team-col {
			font-size: 0.6rem;
			padding: 0.35rem 0.2rem;
		}

		.table-stat-col,
		.table-pts-col {
			font-size: 0.6rem;
			padding: 0.35rem 0.1rem;
		}

		.table-team-cell {
			padding: 0.5rem 0.2rem;
		}

		.table-stat-cell {
			padding: 0.5rem 0.1rem;
			font-size: 0.6rem;
		}

		.table-pts-cell {
			padding: 0.5rem 0.1rem;
			font-size: 0.8rem;
		}

		.team-status-icon {
			width: 1.4rem;
			height: 1.4rem;
		}

		.team-name-wrapper {
			gap: 0.25rem;
		}

		.success-icon span,
		.error-icon span {
			font-size: 0.8rem;
		}

		.team-badge {
			font-size: 0.6rem;
		}
	}

	@media (max-width: 400px) {
		.table-container {
			max-width: 320px;
		}

		.table-team-col {
			width: 40%;
			font-size: 0.55rem;
			padding: 0.3rem 0.15rem;
		}

		.table-stat-col,
		.table-pts-col {
			width: 12%;
			font-size: 0.55rem;
			padding: 0.3rem 0.08rem;
		}

		.table-team-cell {
			padding: 0.4rem 0.15rem;
		}

		.table-stat-cell {
			padding: 0.4rem 0.08rem;
			font-size: 0.55rem;
		}

		.table-pts-cell {
			padding: 0.4rem 0.08rem;
			font-size: 0.75rem;
		}

		.team-status-icon {
			width: 1.25rem;
			height: 1.25rem;
		}

		.success-icon span,
		.error-icon span {
			font-size: 0.75rem;
		}

		.team-badge {
			font-size: 0.55rem;
		}
	}
</style>

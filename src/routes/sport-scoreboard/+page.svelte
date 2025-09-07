<script lang="ts">
  // i18n (don’t redeclare const $t = t; just use {$t('key')})
  import { t } from '../../i18n';

  // ---------- Types ----------
  type ColorName = 'Red' | 'Blue' | 'Green' | 'Yellow' | 'Purple' | 'Pink';
  type GroupName = 'A' | 'B';
  type MatchStatus = 'upcoming' | 'active' | 'finished';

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
    teams: ColorName[];  // 3 each
    matches: Match[];    // 3 matches (round-robin)
  };

  type Knockout = {
    semi1: Match;  // A1 vs B2
    semi2: Match;  // B1 vs A2
    third: Match;  // Losers of semis
    final: Match;  // Winners of semis
  };

  type Tournament = {
    sport: string;
    groups: { A: Group; B: Group };
    ko: Knockout;
  };

  type Row = {
    team: { id: ColorName; name: string; badge: string };
    P: number; W: number; D: number; L: number;
    F: number; A: number; GD: number; Pts: number;
  };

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
        { id: 'A1', teamA: 'Red',  teamB: 'Blue',  scoreA: 2, scoreB: 1, played: true,  status: 'finished' },
        { id: 'A2', teamA: 'Red',  teamB: 'Green', scoreA: 1, scoreB: 1, played: true,  status: 'finished' },
        { id: 'A3', teamA: 'Blue', teamB: 'Green', scoreA: null, scoreB: null, played: false, status: 'upcoming' }
      ]
    };
    const B: Group = {
      name: 'B',
      teams: ['Yellow', 'Purple', 'Pink'],
      matches: [
        { id: 'B1', teamA: 'Yellow', teamB: 'Purple', scoreA: 0, scoreB: 3, played: true,  status: 'finished' },
        { id: 'B2', teamA: 'Yellow', teamB: 'Pink',   scoreA: 2, scoreB: 2, played: true,  status: 'finished' },
        { id: 'B3', teamA: 'Purple', teamB: 'Pink',   scoreA: null, scoreB: null, played: false, status: 'upcoming' }
      ]
    };
    const ko: Knockout = {
      semi1: { id: 'S1', teamA: 'Red',  teamB: 'Purple', scoreA: null, scoreB: null, played: false, status: 'upcoming' },
      semi2: { id: 'S2', teamA: 'Blue', teamB: 'Yellow', scoreA: null, scoreB: null, played: false, status: 'upcoming' },
      third: { id: 'T3', teamA: 'Red',  teamB: 'Yellow', scoreA: null, scoreB: null, played: false, status: 'upcoming' },
      final: { id: 'F',  teamA: 'Blue', teamB: 'Purple', scoreA: null, scoreB: null, played: false, status: 'upcoming' }
    };
    return { sport, groups: { A, B }, ko };
  }

  const SPORTS = ['Football', 'Basketball', 'Volleyball', 'Badminton', 'Table Tennis', 'Sepak Takraw'] as const;
  type SportName = typeof SPORTS[number];

  let selectedSport = $state<SportName>('Football');
  let tournament = $state<Tournament>(initTournament(selectedSport));

  $effect(() => {
    tournament = initTournament(selectedSport);
  });

  // ---------- Standings from matches ----------
  function mkRow(id: ColorName): Row {
    return { team: { id, name: id, badge: BADGE[id] }, P: 0, W: 0, D: 0, L: 0, F: 0, A: 0, GD: 0, Pts: 0 };
  }

  function tableFor(g: Group): Row[] {
    const rows: Record<ColorName, Row> = {
      Red: mkRow('Red'), Blue: mkRow('Blue'), Green: mkRow('Green'),
      Yellow: mkRow('Yellow'), Purple: mkRow('Purple'), Pink: mkRow('Pink')
    };
    const inG = new Set<ColorName>(g.teams);

    for (const m of g.matches) {
      if (!m.played || m.scoreA == null || m.scoreB == null) continue;
      if (!inG.has(m.teamA) || !inG.has(m.teamB)) continue;

      const A = rows[m.teamA], B = rows[m.teamB];
      A.P++; B.P++; A.F += m.scoreA; A.A += m.scoreB; B.F += m.scoreB; B.A += m.scoreA;

      if (m.scoreA > m.scoreB) { A.W++; A.Pts += 3; B.L++; }
      else if (m.scoreB > m.scoreA) { B.W++; B.Pts += 3; A.L++; }
      else { A.D++; B.D++; A.Pts++; B.Pts++; }
    }
    for (const id of g.teams) rows[id].GD = rows[id].F - rows[id].A;

    return g.teams
      .map((id) => rows[id])
      .sort((a, b) => b.Pts - a.Pts || b.GD - a.GD || b.F - a.F || a.team.name.localeCompare(b.team.name));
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
    const semi1: Match = { ...base.semi1, teamA: A1() ?? base.semi1.teamA, teamB: B2() ?? base.semi1.teamB };
    const semi2: Match = { ...base.semi2, teamA: B1() ?? base.semi2.teamA, teamB: A2() ?? base.semi2.teamB };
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

<div class="min-h-screen bg-base-100 py-8">
  <div class="mx-auto max-w-6xl px-4">
    <!-- Header -->
    <div class="card bg-base-200 border border-base-300 mb-6 rounded-2xl">
      <div class="card-body flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 class="text-2xl font-bold text-base-content">
            {$t('scoreboard_page.title') ?? 'Sport Scoreboard'}
          </h1>
          <p class="text-base-content/60">
            {$t('scoreboard_page.subtitle') ?? 'Group standings and tournament bracket'}
          </p>
        </div>
        <div class="flex items-center gap-3">
          <label class="text-sm text-base-content/70">{$t('scoreboard_page.select_sport') ?? 'Select sport'}</label>
          <select class="select select-bordered" bind:value={selectedSport}>
            {#each SPORTS as s}
              <option value={s}>{s}</option>
            {/each}
          </select>
        </div>
      </div>
    </div>

    <!-- Group Standings -->
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <!-- Group A -->
      <div class="bg-base-200 border border-base-300 rounded-xl overflow-hidden">
        <div class="px-4 py-3 border-b border-base-300 flex items-center justify-between">
          <h2 class="font-bold text-base-content">{$t('scoreboard_page.group_a') ?? 'Group A'}</h2>
          <div class="text-xs text-base-content/60">{$t('scoreboard_page.top_two_advance') ?? 'Top two advance'}</div>
        </div>
        <div class="overflow-x-auto">
          <table class="table">
            <thead class="bg-base-300">
              <tr>
                <th>{$t('scoreboard_page.team') ?? 'Team'}</th>
                <th class="text-center">P</th>
                <th class="text-center">W</th>
                <th class="text-center">D</th>
                <th class="text-center">L</th>
                <th class="text-center">GF</th>
                <th class="text-center">GA</th>
                <th class="text-center">GD</th>
                <th class="text-center">Pts</th>
              </tr>
            </thead>
            <tbody>
              {#each tableA() as r (r.team.id)}
                <tr class="hover">
                  <td class="font-semibold">
                    <span class={r.team.badge}>
                      {$t(`color_names.${r.team.name.toLowerCase()}`) ?? r.team.name}
                    </span>
                  </td>
                  <td class="text-center">{r.P}</td>
                  <td class="text-center">{r.W}</td>
                  <td class="text-center">{r.D}</td>
                  <td class="text-center">{r.L}</td>
                  <td class="text-center">{r.F}</td>
                  <td class="text-center">{r.A}</td>
                  <td class="text-center">{r.GD}</td>
                  <td class="text-center font-bold">{r.Pts}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Group B -->
      <div class="bg-base-200 border border-base-300 rounded-xl overflow-hidden">
        <div class="px-4 py-3 border-b border-base-300 flex items-center justify-between">
          <h2 class="font-bold text-base-content">{$t('scoreboard_page.group_b') ?? 'Group B'}</h2>
          <div class="text-xs text-base-content/60">{$t('scoreboard_page.top_two_advance') ?? 'Top two advance'}</div>
        </div>
        <div class="overflow-x-auto">
          <table class="table">
            <thead class="bg-base-300">
              <tr>
                <th>{$t('scoreboard_page.team') ?? 'Team'}</th>
                <th class="text-center">P</th>
                <th class="text-center">W</th>
                <th class="text-center">D</th>
                <th class="text-center">L</th>
                <th class="text-center">GF</th>
                <th class="text-center">GA</th>
                <th class="text-center">GD</th>
                <th class="text-center">Pts</th>
              </tr>
            </thead>
            <tbody>
              {#each tableB() as r (r.team.id)}
                <tr class="hover">
                  <td class="font-semibold">
                    <span class={r.team.badge}>
                      {$t(`color_names.${r.team.name.toLowerCase()}`) ?? r.team.name}
                    </span>
                  </td>
                  <td class="text-center">{r.P}</td>
                  <td class="text-center">{r.W}</td>
                  <td class="text-center">{r.D}</td>
                  <td class="text-center">{r.L}</td>
                  <td class="text-center">{r.F}</td>
                  <td class="text-center">{r.A}</td>
                  <td class="text-center">{r.GD}</td>
                  <td class="text-center font-bold">{r.Pts}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- “6-team” Bracket overview (groups on the left, KO on the right) -->
    <div class="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
      <!-- Group A seeds (3 teams, top-2 highlighted) -->
      <div class="bg-base-200 border border-base-300 rounded-xl p-4">
        <h3 class="mb-3 text-sm font-semibold text-base-content/70">
          {$t('scoreboard_page.group_a_seeds') ?? 'Group A — seeds'}
        </h3>
        <div class="space-y-2">
          {#each tableA() as r, i (r.team.id)}
            <div class="flex items-center justify-between rounded-lg border border-base-300 bg-base-100 px-3 py-2">
              <span class={r.team.badge}>
                {$t(`color_names.${r.team.name.toLowerCase()}`) ?? r.team.name}
              </span>
              <div class="flex items-center gap-2">
                {#if i === 0}
                  <span class="badge badge-primary">A1</span>
                {:else if i === 1}
                  <span class="badge badge-primary">A2</span>
                {/if}
                <span class="text-xs text-base-content/60">Pts {r.Pts}</span>
              </div>
            </div>
          {/each}
        </div>
      </div>

      <!-- Group B seeds (3 teams, top-2 highlighted) -->
      <div class="bg-base-200 border border-base-300 rounded-xl p-4">
        <h3 class="mb-3 text-sm font-semibold text-base-content/70">
          {$t('scoreboard_page.group_b_seeds') ?? 'Group B — seeds'}
        </h3>
        <div class="space-y-2">
          {#each tableB() as r, i (r.team.id)}
            <div class="flex items-center justify-between rounded-lg border border-base-300 bg-base-100 px-3 py-2">
              <span class={r.team.badge}>
                {$t(`color_names.${r.team.name.toLowerCase()}`) ?? r.team.name}
              </span>
              <div class="flex items-center gap-2">
                {#if i === 0}
                  <span class="badge badge-secondary">B1</span>
                {:else if i === 1}
                  <span class="badge badge-secondary">B2</span>
                {/if}
                <span class="text-xs text-base-content/60">Pts {r.Pts}</span>
              </div>
            </div>
          {/each}
        </div>
      </div>

      <!-- KO bracket (A1 vs B2, B1 vs A2; Final & Third) -->
      <div class="bg-base-200 border border-base-300 rounded-xl p-4">
        <h3 class="mb-3 text-sm font-semibold text-base-content/70">
          {$t('scoreboard_page.bracket') ?? 'Knockout Bracket'}
        </h3>

        <!-- Semis -->
        <div class="space-y-3">
          <div class="text-xs font-semibold text-base-content/60">
            {$t('scoreboard_page.semis') ?? 'Semi-finals'}
          </div>
          <div class="rounded-lg border border-base-300 bg-base-100 p-3">
            <div class="mb-2 flex items-center justify-between">
              <span class="text-xs text-base-content/60">A1 vs B2</span>
              <span class={statusBadgeClass(ko().semi1.status)}>
                {$t(`status.${ko().semi1.status}`) ?? ko().semi1.status}
              </span>
            </div>
            <div class="flex items-center justify-between">
              <span class={badge(ko().semi1.teamA)}>{$t(`color_names.${ko().semi1.teamA.toLowerCase()}`) ?? ko().semi1.teamA}</span>
              <span class="text-base-content/60">—</span>
              <span class={badge(ko().semi1.teamB)}>{$t(`color_names.${ko().semi1.teamB.toLowerCase()}`) ?? ko().semi1.teamB}</span>
            </div>
          </div>

          <div class="rounded-lg border border-base-300 bg-base-100 p-3">
            <div class="mb-2 flex items-center justify-between">
              <span class="text-xs text-base-content/60">B1 vs A2</span>
              <span class={statusBadgeClass(ko().semi2.status)}>
                {$t(`status.${ko().semi2.status}`) ?? ko().semi2.status}
              </span>
            </div>
            <div class="flex items-center justify-between">
              <span class={badge(ko().semi2.teamA)}>{$t(`color_names.${ko().semi2.teamA.toLowerCase()}`) ?? ko().semi2.teamA}</span>
              <span class="text-base-content/60">—</span>
              <span class={badge(ko().semi2.teamB)}>{$t(`color_names.${ko().semi2.teamB.toLowerCase()}`) ?? ko().semi2.teamB}</span>
            </div>
          </div>
        </div>

        <!-- Final & Third -->
        <div class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div class="rounded-lg border-2 border-primary/50 bg-base-100 p-3">
            <div class="mb-2 flex items-center justify-between">
              <span class="text-xs text-base-content/60">{$t('scoreboard_page.final') ?? 'Final'}</span>
              <span class={statusBadgeClass(tournament.ko.final.status)}>
                {$t(`status.${tournament.ko.final.status}`) ?? tournament.ko.final.status}
              </span>
            </div>
            <div class="flex items-center justify-between">
              <span class={badge(ko().final.teamA)}>{$t(`color_names.${ko().final.teamA.toLowerCase()}`) ?? ko().final.teamA}</span>
              <span class="text-base-content/60">—</span>
              <span class={badge(ko().final.teamB)}>{$t(`color_names.${ko().final.teamB.toLowerCase()}`) ?? ko().final.teamB}</span>
            </div>
          </div>

          <div class="rounded-lg border border-base-300 bg-base-100 p-3">
            <div class="mb-2 flex items-center justify-between">
              <span class="text-xs text-base-content/60">{$t('scoreboard_page.third') ?? 'Third-Place Match'}</span>
              <span class={statusBadgeClass(tournament.ko.third.status)}>
                {$t(`status.${tournament.ko.third.status}`) ?? tournament.ko.third.status}
              </span>
            </div>
            <div class="flex items-center justify-between">
              <span class={badge(ko().third.teamA)}>{$t(`color_names.${ko().third.teamA.toLowerCase()}`) ?? ko().third.teamA}</span>
              <span class="text-base-content/60">—</span>
              <span class={badge(ko().third.teamB)}>{$t(`color_names.${ko().third.teamB.toLowerCase()}`) ?? ko().third.teamB}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Placements -->
    <div class="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      <div class="rounded-xl border border-base-300 bg-base-200 p-4">
        <div class="text-sm text-base-content/60 font-semibold">{$t('scoreboard_page.place_1') ?? '1st'}</div>
        <div class="mt-2 text-lg font-bold">
          <span class={badge(placements().champ)}>{$t(`color_names.${(placements().champ ?? '').toLowerCase()}`) ?? (placements().champ ?? '-')}</span>
        </div>
      </div>
      <div class="rounded-xl border border-base-300 bg-base-200 p-4">
        <div class="text-sm text-base-content/60 font-semibold">{$t('scoreboard_page.place_2') ?? '2nd'}</div>
        <div class="mt-2 text-lg font-bold">
          <span class={badge(placements().second)}>{$t(`color_names.${(placements().second ?? '').toLowerCase()}`) ?? (placements().second ?? '-')}</span>
        </div>
      </div>
      <div class="rounded-xl border border-base-300 bg-base-200 p-4">
        <div class="text-sm text-base-content/60 font-semibold">{$t('scoreboard_page.place_3') ?? '3rd'}</div>
        <div class="mt-2 text-lg font-bold">
          <span class={badge(placements().third)}>{$t(`color_names.${(placements().third ?? '').toLowerCase()}`) ?? (placements().third ?? '-')}</span>
        </div>
      </div>
      <div class="rounded-xl border border-base-300 bg-base-200 p-4">
        <div class="text-sm text-base-content/60 font-semibold">{$t('scoreboard_page.place_4') ?? '4th'}</div>
        <div class="mt-2 text-lg font-bold">
          <span class={badge(placements().fourth)}>{$t(`color_names.${(placements().fourth ?? '').toLowerCase()}`) ?? (placements().fourth ?? '-')}</span>
        </div>
      </div>
    </div>
  </div>
</div>

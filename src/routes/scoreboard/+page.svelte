<script lang="ts">
  import { t } from '../../i18n';
	import type { PageProps } from './$types';
  const { data }: PageProps = $props()

  console.log(data.scores)

  type ColorName = 'Red' | 'Blue' | 'Green' | 'Yellow' | 'Purple' | 'Pink';
  type Color = { name: ColorName; bg: string; border: string; text: string; };
  type Scores = { parades: number; sports: number; cheering: number; };

  const colors: Color[] = [
    { name: 'Red',    bg: 'bg-red-500',    border: 'border-red-500',    text: 'text-red-500' },
    { name: 'Blue',   bg: 'bg-blue-500',   border: 'border-blue-500',   text: 'text-blue-500' },
    { name: 'Green',  bg: 'bg-green-500',  border: 'border-green-500',  text: 'text-green-500' },
    { name: 'Yellow', bg: 'bg-yellow-500', border: 'border-yellow-500', text: 'text-yellow-500' },
    { name: 'Purple', bg: 'bg-purple-500', border: 'border-purple-500', text: 'text-purple-500' },
    { name: 'Pink',   bg: 'bg-pink-500',   border: 'border-pink-500',   text: 'text-pink-500' }
  ];

  let scores = $state<Record<ColorName, Scores>>(data.scores);

  const getColor = (name: ColorName) => colors.find((c) => c.name === name)!;
  const colorLabel = (name: ColorName) => $t(`color_names.${name.toLowerCase()}`);

  let rankings = $derived(() =>
    colors
      .map((c) => ({
        ...c,
        parades: scores[c.name].parades,
        sports: scores[c.name].sports,
        cheering: scores[c.name].cheering,
        total: scores[c.name].parades + scores[c.name].sports + scores[c.name].cheering
      }))
      .sort((a, b) => b.total - a.total)
  );

  let top = $derived(() => rankings()[0]);

  let winners = $derived(() => {
    const paradesName = colors.reduce((p, c) =>
      scores[c.name].parades > scores[p.name].parades ? c : p
    ).name as ColorName;

    const sportsName = colors.reduce((p, c) =>
      scores[c.name].sports > scores[p.name].sports ? c : p
    ).name as ColorName;

    const cheeringName = colors.reduce((p, c) =>
      scores[c.name].cheering > scores[p.name].cheering ? c : p
    ).name as ColorName;

    return {
      parades: { color: getColor(paradesName), score: scores[paradesName].parades },
      sports:  { color: getColor(sportsName),  score: scores[sportsName].sports },
      cheering:{ color: getColor(cheeringName),score: scores[cheeringName].cheering }
    };
  });
</script>

<div class="min-h-screen bg-base-100 text-base-content py-8">
  <div class="max-w-7xl mx-auto px-4">

    <!-- Overall Winner Card -->
    <div class="card bg-[var(--menu-background)] border border-base-300 shadow-2xl rounded-2xl mb-8">
      <div class="card-body items-center text-center">
        <div class="flex items-center justify-center gap-3 mb-2">
          <svg class="w-8 h-8 text-warning" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
          <h2 class="text-3xl font-bold">🏆 {$t('scoreboard.overall_champion')} 🏆</h2>
          <svg class="w-8 h-8 text-warning" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
        </div>

        <div class="flex items-center justify-center gap-4 mb-4">
          <div class={`w-16 h-16 rounded-full ${top().bg} ring-4 ring-warning/30 shadow-lg`}></div>
          <div>
            <h3 class="text-5xl font-bold mb-2">{colorLabel(top().name)}</h3>
            <p class="text-2xl text-base-content/70 font-semibold">
              {top().total} {$t('scoreboard.total_points')}
            </p>
          </div>
          <div class={`w-16 h-16 rounded-full ${top().bg} ring-4 ring-warning/30 shadow-lg`}></div>
        </div>

        <div class="grid grid-cols-3 gap-6 max-w-md mx-auto">
          <div class="bg-base-300 rounded-lg p-4 border border-base-300">
            <p class="text-sm font-semibold text-base-content/70">{$t('scoreboard.parades')}</p>
            <p class="text-xl font-bold">{top().parades}</p>
          </div>
          <div class="bg-base-300 rounded-lg p-4 border border-base-300">
            <p class="text-sm font-semibold text-base-content/70">{$t('scoreboard.sports')}</p>
            <p class="text-xl font-bold">{top().sports}</p>
          </div>
          <div class="bg-base-300 rounded-lg p-4 border border-base-300">
            <p class="text-sm font-semibold text-base-content/70">{$t('scoreboard.cheering')}</p>
            <p class="text-xl font-bold">{top().cheering}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Category Winners Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div class="bg-[var(--menu-background)] rounded-xl p-6 border border-base-300">
        <div class="text-center">
          <div class="flex items-center justify-center gap-2 mb-3">
            <svg class="w-6 h-6 text-warning" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            <h3 class="text-lg font-bold">{$t('scoreboard.parades_leader')}</h3>
          </div>
          <div class={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${winners().parades.color.bg} bg-opacity-20 ${winners().parades.color.border} border`}>
            <div class={`w-4 h-4 rounded-full ${winners().parades.color.bg} ring-2 ring-base-100`}></div>
            <span class="font-semibold">{colorLabel(winners().parades.color.name)}</span>
          </div>
          <p class={`text-2xl font-bold mt-2 ${winners().parades.color.text}`}>{winners().parades.score} {$t('scoreboard.pts')}</p>
        </div>
      </div>

      <div class="bg-[var(--menu-background)] rounded-xl p-6 border border-base-300">
        <div class="text-center">
          <div class="flex items-center justify-center gap-2 mb-3">
            <svg class="w-6 h-6 text-warning" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            <h3 class="text-lg font-bold">{$t('scoreboard.sports_leader')}</h3>
          </div>
          <div class={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${winners().sports.color.bg} bg-opacity-20 ${winners().sports.color.border} border`}>
            <div class={`w-4 h-4 rounded-full ${winners().sports.color.bg} ring-2 ring-base-100`}></div>
            <span class="font-semibold">{colorLabel(winners().sports.color.name)}</span>
          </div>
          <p class={`text-2xl font-bold mt-2 ${winners().sports.color.text}`}>{winners().sports.score} {$t('scoreboard.pts')}</p>
        </div>
      </div>

      <div class="bg-[var(--menu-background)] rounded-xl p-6 border border-base-300">
        <div class="text-center">
          <div class="flex items-center justify-center gap-2 mb-3">
            <svg class="w-6 h-6 text-warning" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            <h3 class="text-lg font-bold">{$t('scoreboard.cheering_leader')}</h3>
          </div>
          <div class={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${winners().cheering.color.bg} bg-opacity-20 ${winners().cheering.color.border} border`}>
            <div class={`w-4 h-4 rounded-full ${winners().cheering.color.bg} ring-2 ring-base-100`}></div>
            <span class="font-semibold">{colorLabel(winners().cheering.color.name)}</span>
          </div>
          <p class={`text-2xl font-bold mt-2 ${winners().cheering.color.text}`}>{winners().cheering.score} {$t('scoreboard.pts')}</p>
        </div>
      </div>
    </div>

    <!-- Overall Rankings Table -->
    <div class="bg-[var(--menu-background)] rounded-xl shadow-xl overflow-hidden border border-base-300 mb-8">
      <div class="p-6 border-b border-base-300">
        <div class="flex items-center gap-3">
          <svg class="w-6 h-6 text-base-content/70" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
          </svg>
          <h2 class="text-2xl font-bold">{$t('scoreboard.overall_rankings')}</h2>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="table">
          <thead class="bg-base-300">
            <tr>
              <th class="text-xs font-medium uppercase tracking-wider">{$t('scoreboard.table.rank')}</th>
              <th class="text-xs font-medium uppercase tracking-wider">{$t('scoreboard.table.color')}</th>
              <th class="text-center text-xs font-medium uppercase tracking-wider">{$t('scoreboard.table.parades')}</th>
              <th class="text-center text-xs font-medium uppercase tracking-wider">{$t('scoreboard.table.sports')}</th>
              <th class="text-center text-xs font-medium uppercase tracking-wider">{$t('scoreboard.table.cheering')}</th>
              <th class="text-center text-xs font-medium uppercase tracking-wider">{$t('scoreboard.table.total')}</th>
            </tr>
          </thead>
          <tbody>
            {#each rankings() as color, index}
              <tr class="hover">
                <td>
                  <div class="flex items-center gap-2">
                    {#if index === 0}
                      <svg class="w-5 h-5 text-warning" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                    {:else if index === 1}
                      <svg class="w-5 h-5 text-base-content/50" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                    {:else if index === 2}
                      <svg class="w-5 h-5 text-warning/70" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                    {/if}
                    <span class="text-sm font-medium">#{index + 1}</span>
                  </div>
                </td>
                <td>
                  <div class="flex items-center gap-3">
                    <div class={`w-6 h-6 rounded-full ${color.bg}`}></div>
                    <span class="font-semibold">{colorLabel(color.name)}</span>
                  </div>
                </td>
                <td class="text-center"><span class="font-medium">{color.parades}</span></td>
                <td class="text-center"><span class="font-medium">{color.sports}</span></td>
                <td class="text-center"><span class="font-medium">{color.cheering}</span></td>
                <td class="text-center"><span class={`text-lg font-bold ${color.text}`}>{color.total}</span></td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Category Breakdown Charts -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="bg-[var(--menu-background)] rounded-xl p-6 border border-base-300">
        <h3 class="text-xl font-bold mb-6 text-center">{$t('scoreboard.parades_scores')}</h3>
        <div class="space-y-3">
          {#each colors.sort((a, b) => scores[b.name].parades - scores[a.name].parades) as color}
            <div class="flex items-center gap-3">
              <div class={`w-4 h-4 rounded-full ${color.bg}`}></div>
              <span class="font-medium flex-1">{colorLabel(color.name)}</span>
              <div class="flex items-center gap-2">
                <div class="w-24 bg-base-300 rounded-full h-2">
                  <div class={`h-2 rounded-full ${color.bg}`} style={`width: ${scores[color.name].parades}%`}></div>
                </div>
                <span class={`text-sm font-bold ${color.text} w-8 text-right`}>{scores[color.name].parades}</span>
              </div>
            </div>
          {/each}
        </div>
      </div>

      <div class="bg-[var(--menu-background)] rounded-xl p-6 border border-base-300">
        <h3 class="text-xl font-bold mb-6 text-center">{$t('scoreboard.sports_scores')}</h3>
        <div class="space-y-3">
          {#each colors.sort((a, b) => scores[b.name].sports - scores[a.name].sports) as color}
            <div class="flex items-center gap-3">
              <div class={`w-4 h-4 rounded-full ${color.bg}`}></div>
              <span class="font-medium flex-1">{colorLabel(color.name)}</span>
              <div class="flex items-center gap-2">
                <div class="w-24 bg-base-300 rounded-full h-2">
                  <div class={`h-2 rounded-full ${color.bg}`} style={`width: ${scores[color.name].sports}%`}></div>
                </div>
                <span class={`text-sm font-bold ${color.text} w-8 text-right`}>{scores[color.name].sports}</span>
              </div>
            </div>
          {/each}
        </div>
      </div>

      <div class="bg-[var(--menu-background)] rounded-xl p-6 border border-base-300">
        <h3 class="text-xl font-bold mb-6 text-center">{$t('scoreboard.cheering_scores')}</h3>
        <div class="space-y-3">
          {#each colors.sort((a, b) => scores[b.name].cheering - scores[a.name].cheering) as color}
            <div class="flex items-center gap-3">
              <div class={`w-4 h-4 rounded-full ${color.bg}`}></div>
              <span class="font-medium flex-1">{colorLabel(color.name)}</span>
              <div class="flex items-center gap-2">
                <div class="w-24 bg-base-300 rounded-full h-2">
                  <div class={`h-2 rounded-full ${color.bg}`} style={`width: ${scores[color.name].cheering}%`}></div>
                </div>
                <span class={`text-sm font-bold ${color.text} w-8 text-right`}>{scores[color.name].cheering}</span>
              </div>
            </div>
          {/each}
        </div>
      </div>
    </div>
  </div>
</div>

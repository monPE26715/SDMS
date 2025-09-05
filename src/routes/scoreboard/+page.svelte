<script lang="ts">
  // Define types
  type ColorName = 'Red' | 'Blue' | 'Green' | 'Yellow' | 'Purple' | 'Pink';

  type Color = {
    name: ColorName;
    bg: string;
    border: string;
    text: string;
  };

  type Scores = {
    parades: number;
    sports: number;
    cheering: number;
  };

  const colors: Color[] = [
    { name: 'Red',    bg: 'bg-red-500',    border: 'border-red-500',    text: 'text-red-500' },
    { name: 'Blue',   bg: 'bg-blue-500',   border: 'border-blue-500',   text: 'text-blue-500' },
    { name: 'Green',  bg: 'bg-green-500',  border: 'border-green-500',  text: 'text-green-500' },
    { name: 'Yellow', bg: 'bg-yellow-500', border: 'border-yellow-500', text: 'text-yellow-500' },
    { name: 'Purple', bg: 'bg-purple-500', border: 'border-purple-500', text: 'text-purple-500' },
    { name: 'Pink',   bg: 'bg-pink-500',   border: 'border-pink-500',   text: 'text-pink-500' }
  ];

  // Scoreboard data
  let scores = $state<Record<ColorName, Scores>>({
    'Red':    { parades: 85, sports: 92, cheering: 88 },
    'Blue':   { parades: 78, sports: 89, cheering: 94 },
    'Green':  { parades: 91, sports: 76, cheering: 82 },
    'Yellow': { parades: 83, sports: 95, cheering: 79 },
    'Purple': { parades: 89, sports: 81, cheering: 91 },
    'Pink':   { parades: 76, sports: 87, cheering: 85 }
  });

  // Calculate total scores and rankings
  let rankings = $derived(() => {
    return colors
      .map((color) => ({
        ...color,
        parades: scores[color.name].parades,
        sports: scores[color.name].sports,
        cheering: scores[color.name].cheering,
        total:
          scores[color.name].parades +
          scores[color.name].sports +
          scores[color.name].cheering
      }))
      .sort((a, b) => b.total - a.total);
  });

  // Get category winners
  let categoryWinners = $derived(() => {
    const parades = colors.reduce((prev, curr) =>
      scores[curr.name].parades > scores[prev.name].parades ? curr : prev
    );
    const sports = colors.reduce((prev, curr) =>
      scores[curr.name].sports > scores[prev.name].sports ? curr : prev
    );
    const cheering = colors.reduce((prev, curr) =>
      scores[curr.name].cheering > scores[prev.name].cheering ? curr : prev
    );
    return { parades, sports, cheering };
  });
</script>

<div class="min-h-screen bg-base-100 text-base-content py-8">
  <div class="max-w-7xl mx-auto px-4">

    <!-- Overall Winner Card -->
    <div class="card bg-base-200 border border-base-300 shadow-2xl rounded-2xl mb-8">
      <div class="card-body items-center text-center">
        <div class="flex items-center justify-center gap-3 mb-2">
          <svg class="w-8 h-8 text-warning" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
          <h2 class="text-3xl font-bold">🏆 OVERALL CHAMPION 🏆</h2>
          <svg class="w-8 h-8 text-warning" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
        </div>

        <div class="flex items-center justify-center gap-4 mb-4">
          <div class={`w-16 h-16 rounded-full ${rankings()[0].bg} ring-4 ring-warning/30 shadow-lg`}></div>
          <div>
            <h3 class="text-5xl font-bold mb-2">{rankings()[0].name}</h3>
            <p class="text-2xl text-base-content/70 font-semibold">{rankings()[0].total} Total Points</p>
          </div>
          <div class={`w-16 h-16 rounded-full ${rankings()[0].bg} ring-4 ring-warning/30 shadow-lg`}></div>
        </div>

        <div class="grid grid-cols-3 gap-6 max-w-md mx-auto">
          <div class="bg-base-300 rounded-lg p-4 border border-base-300">
            <p class="text-sm font-semibold text-base-content/70">Parades</p>
            <p class="text-xl font-bold">{rankings()[0].parades}</p>
          </div>
          <div class="bg-base-300 rounded-lg p-4 border border-base-300">
            <p class="text-sm font-semibold text-base-content/70">Sports</p>
            <p class="text-xl font-bold">{rankings()[0].sports}</p>
          </div>
          <div class="bg-base-300 rounded-lg p-4 border border-base-300">
            <p class="text-sm font-semibold text-base-content/70">Cheering</p>
            <p class="text-xl font-bold">{rankings()[0].cheering}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Category Winners Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <!-- Parades Winner -->
      <div class="bg-base-200 rounded-xl p-6 border border-base-300">
        <div class="text-center">
          <div class="flex items-center justify-center gap-2 mb-3">
            <svg class="w-6 h-6 text-warning" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
            <h3 class="text-lg font-bold">Parades Leader</h3>
          </div>
          <div class={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${categoryWinners().parades.bg} bg-opacity-20 ${categoryWinners().parades.border} border`}>
            <div class={`w-4 h-4 rounded-full ${categoryWinners().parades.bg} ring-2 ring-base-100`}></div>
            <span class="font-semibold">{categoryWinners().parades.name}</span>
          </div>
          <p class={`text-2xl font-bold mt-2 ${categoryWinners().parades.text}`}>{scores[categoryWinners().parades.name].parades} pts</p>
        </div>
      </div>

      <!-- Sports Winner -->
      <div class="bg-base-200 rounded-xl p-6 border border-base-300">
        <div class="text-center">
          <div class="flex items-center justify-center gap-2 mb-3">
            <svg class="w-6 h-6 text-warning" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
            <h3 class="text-lg font-bold">Sports Leader</h3>
          </div>
          <div class={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${categoryWinners().sports.bg} bg-opacity-20 ${categoryWinners().sports.border} border`}>
            <div class={`w-4 h-4 rounded-full ${categoryWinners().sports.bg} ring-2 ring-base-100`}></div>
            <span class="font-semibold">{categoryWinners().sports.name}</span>
          </div>
          <p class={`text-2xl font-bold mt-2 ${categoryWinners().sports.text}`}>{scores[categoryWinners().sports.name].sports} pts</p>
        </div>
      </div>

      <!-- Cheering Winner -->
      <div class="bg-base-200 rounded-xl p-6 border border-base-300">
        <div class="text-center">
          <div class="flex items-center justify-center gap-2 mb-3">
            <svg class="w-6 h-6 text-warning" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
            <h3 class="text-lg font-bold">Cheering Leader</h3>
          </div>
          <div class={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${categoryWinners().cheering.bg} bg-opacity-20 ${categoryWinners().cheering.border} border`}>
            <div class={`w-4 h-4 rounded-full ${categoryWinners().cheering.bg} ring-2 ring-base-100`}></div>
            <span class="font-semibold">{categoryWinners().cheering.name}</span>
          </div>
          <p class={`text-2xl font-bold mt-2 ${categoryWinners().cheering.text}`}>{scores[categoryWinners().cheering.name].cheering} pts</p>
        </div>
      </div>
    </div>

    <!-- Overall Rankings Table -->
    <div class="bg-base-200 rounded-xl shadow-xl overflow-hidden border border-base-300 mb-8">
      <div class="p-6 border-b border-base-300">
        <div class="flex items-center gap-3">
          <svg class="w-6 h-6 text-base-content/70" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
          </svg>
          <h2 class="text-2xl font-bold">Overall Rankings</h2>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="table">
          <thead class="bg-base-300">
            <tr>
              <th class="text-xs font-medium uppercase tracking-wider">Rank</th>
              <th class="text-xs font-medium uppercase tracking-wider">Color</th>
              <th class="text-center text-xs font-medium uppercase tracking-wider">Parades</th>
              <th class="text-center text-xs font-medium uppercase tracking-wider">Sports</th>
              <th class="text-center text-xs font-medium uppercase tracking-wider">Cheering</th>
              <th class="text-center text-xs font-medium uppercase tracking-wider">Total</th>
            </tr>
          </thead>
          <tbody>
            {#each rankings() as color, index}
              <tr class="hover">
                <td>
                  <div class="flex items-center gap-2">
                    {#if index === 0}
                      <svg class="w-5 h-5 text-warning" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                      </svg>
                    {:else if index === 1}
                      <svg class="w-5 h-5 text-base-content/50" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                      </svg>
                    {:else if index === 2}
                      <svg class="w-5 h-5 text-warning/70" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                      </svg>
                    {/if}
                    <span class="text-sm font-medium">#{index + 1}</span>
                  </div>
                </td>
                <td>
                  <div class="flex items-center gap-3">
                    <div class={`w-6 h-6 rounded-full ${color.bg}`}></div>
                    <span class="font-semibold">{color.name}</span>
                  </div>
                </td>
                <td class="text-center"><span class="font-medium">{color.parades}</span></td>
                <td class="text-center"><span class="font-medium">{color.sports}</span></td>
                <td class="text-center"><span class="font-medium">{color.cheering}</span></td>
                <td class="text-center">
                  <span class={`text-lg font-bold ${color.text}`}>{color.total}</span>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Category Breakdown Charts -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Parades Chart -->
      <div class="bg-base-200 rounded-xl p-6 border border-base-300">
        <h3 class="text-xl font-bold mb-6 text-center">Parades Scores</h3>
        <div class="space-y-3">
          {#each colors.sort((a, b) => scores[b.name].parades - scores[a.name].parades) as color}
            <div class="flex items-center gap-3">
              <div class={`w-4 h-4 rounded-full ${color.bg}`}></div>
              <span class="font-medium flex-1">{color.name}</span>
              <div class="flex items-center gap-2">
                <div class="w-24 bg-base-300 rounded-full h-2">
                  <div
                    class={`h-2 rounded-full ${color.bg}`}
                    style={`width: ${(scores[color.name].parades)}%`}
                  ></div>
                </div>
                <span class={`text-sm font-bold ${color.text} w-8 text-right`}>{scores[color.name].parades}</span>
              </div>
            </div>
          {/each}
        </div>
      </div>

      <!-- Sports Chart -->
      <div class="bg-base-200 rounded-xl p-6 border border-base-300">
        <h3 class="text-xl font-bold mb-6 text-center">Sports Scores</h3>
        <div class="space-y-3">
          {#each colors.sort((a, b) => scores[b.name].sports - scores[a.name].sports) as color}
            <div class="flex items-center gap-3">
              <div class={`w-4 h-4 rounded-full ${color.bg}`}></div>
              <span class="font-medium flex-1">{color.name}</span>
              <div class="flex items-center gap-2">
                <div class="w-24 bg-base-300 rounded-full h-2">
                  <div
                    class={`h-2 rounded-full ${color.bg}`}
                    style={`width: ${(scores[color.name].sports)}%`}
                  ></div>
                </div>
                <span class={`text-sm font-bold ${color.text} w-8 text-right`}>{scores[color.name].sports}</span>
              </div>
            </div>
          {/each}
        </div>
      </div>

      <!-- Cheering Chart -->
      <div class="bg-base-200 rounded-xl p-6 border border-base-300">
        <h3 class="text-xl font-bold mb-6 text-center">Cheering Scores</h3>
        <div class="space-y-3">
          {#each colors.sort((a, b) => scores[b.name].cheering - scores[a.name].cheering) as color}
            <div class="flex items-center gap-3">
              <div class={`w-4 h-4 rounded-full ${color.bg}`}></div>
              <span class="font-medium flex-1">{color.name}</span>
              <div class="flex items-center gap-2">
                <div class="w-24 bg-base-300 rounded-full h-2">
                  <div
                    class={`h-2 rounded-full ${color.bg}`}
                    style={`width: ${(scores[color.name].cheering)}%`}
                  ></div>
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

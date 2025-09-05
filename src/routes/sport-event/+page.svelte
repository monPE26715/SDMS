<script>
  let activeTab = 'OV';
</script>

<div class="min-h-screen py-8 bg-main bg-base-100 text-base-content">
  <div class="max-w-6xl mx-auto px-4">
    <div class="rounded-2xl shadow-xl overflow-hidden border border-base-300 bg-base-200">
      <div class="px-6 py-4 border-b border-base-300 bg-tab bg-base-300">
        <div class="overflow-x-auto">
          <div class="flex gap-1 min-w-max">
            <button
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'OV'
                       ? 'bg-primary text-primary-content shadow-md transform scale-105'
                       : 'text-base-content/70 hover:text-base-content hover:bg-base-200 hover:shadow-sm'}"
              on:click={() => activeTab = 'OV'}
            >
              Overview
            </button>

            <button
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'FB'
                       ? 'bg-primary text-primary-content shadow-md transform scale-105'
                       : 'text-base-content/70 hover:text-base-content hover:bg-base-200 hover:shadow-sm'}"
              on:click={() => activeTab = 'FB'}
            >
              Football
            </button>

            <button
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'BB'
                       ? 'bg-primary text-primary-content shadow-md transform scale-105'
                       : 'text-base-content/70 hover:text-base-content hover:bg-base-200 hover:shadow-sm'}"
              on:click={() => activeTab = 'BB'}
            >
              Basketball
            </button>

            <button
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'BB3'
                       ? 'bg-primary text-primary-content shadow-md transform scale-105'
                       : 'text-base-content/70 hover:text-base-content hover:bg-base-200 hover:shadow-sm'}"
              on:click={() => activeTab = 'BB3'}
            >
              Basketball 3x3
            </button>

            <button
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'VB'
                       ? 'bg-primary text-primary-content shadow-md transform scale-105'
                       : 'text-base-content/70 hover:text-base-content hover:bg-base-200 hover:shadow-sm'}"
              on:click={() => activeTab = 'VB'}
            >
              Volleyball
            </button>

            <button
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'SB'
                       ? 'bg-primary text-primary-content shadow-md transform scale-105'
                       : 'text-base-content/70 hover:text-base-content hover:bg-base-200 hover:shadow-sm'}"
              on:click={() => activeTab = 'SB'}
            >
              Chairball
            </button>

            <button
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'TT'
                       ? 'bg-primary text-primary-content shadow-md transform scale-105'
                       : 'text-base-content/70 hover:text-base-content hover:bg-base-200 hover:shadow-sm'}"
              on:click={() => activeTab = 'TT'}
            >
              Table Tennis
            </button>

            <button
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'PQ'
                       ? 'bg-primary text-primary-content shadow-md transform scale-105'
                       : 'text-base-content/70 hover:text-base-content hover:bg-base-200 hover:shadow-sm'}"
              on:click={() => activeTab = 'PQ'}
            >
              Petanque
            </button>

            <button
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'RN'
                       ? 'bg-primary text-primary-content shadow-md transform scale-105'
                       : 'text-base-content/70 hover:text-base-content hover:bg-base-200 hover:shadow-sm'}"
              on:click={() => activeTab = 'RN'}
            >
              Running
            </button>

            <button
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'ES'
                       ? 'bg-primary text-primary-content shadow-md transform scale-105'
                       : 'text-base-content/70 hover:text-base-content hover:bg-base-200 hover:shadow-sm'}"
              on:click={() => activeTab = 'ES'}
            >
              E-Sport
            </button>

            <button
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'BM'
                       ? 'bg-primary text-primary-content shadow-md transform scale-105'
                       : 'text-base-content/70 hover:text-base-content hover:bg-base-200 hover:shadow-sm'}"
              on:click={() => activeTab = 'BM'}
            >
              Badminton
            </button>

            <button
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'SPTK'
                       ? 'bg-primary text-primary-content shadow-md transform scale-105'
                       : 'text-base-content/70 hover:text-base-content hover:bg-base-200 hover:shadow-sm'}"
              on:click={() => activeTab = 'SPTK'}
            >
              Sepak Takraw
            </button>
          </div>
        </div>
      </div>

      <div class="p-8 bg-base-200">
        {#if activeTab === 'OV'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold mb-2">Overall Sports Schedule</h2>
          </div>
          <div class="rounded-xl border border-base-300 overflow-hidden bg-base-200">
            <div class="overflow-x-auto">
              <table class="w-full bg-main table">
                <thead class="bg-tab bg-base-300">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Date</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">Football</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">Basketball</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">Basketball 3x3</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">Volleyball</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">Chairball</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">Table Tennis</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">Petanque</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">Running</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">E-Sport</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">Badminton</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">Sepak Takraw</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-base-300">
                  <tr class="transition-colors hover:bg-base-300">
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">Monday</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">26 June 2025</td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-success">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-base-content/40">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-success">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-base-content/40">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-success">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-base-content/40">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-success">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-base-content/40">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-success">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-base-content/40">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-success">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                  </tr>

                  <tr class="transition-colors hover:bg-base-300">
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">Tuesday</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">27 June 2025</td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-base-content/40">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-success">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-base-content/40">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-success">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-base-content/40">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-success">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-success">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-base-content/40">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-base-content/40">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-success">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-base-content/40">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'FB'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold mb-2">Football Schedule</h2>
          </div>
          <div class="rounded-xl border border-base-300 overflow-hidden bg-base-200">
            <div class="overflow-x-auto">
              <table class="w-full table">
                <thead class="bg-base-300">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Match</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Field</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Score</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-base-300">
                  <tr class="hover:bg-base-300">
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">Monday</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">09:00</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">Team A vs Team B</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">Field 1</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">2 - 1</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-success">Finished</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'BB'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold mb-2">Basketball Schedule</h2>
          </div>
          <div class="rounded-xl border border-base-300 overflow-hidden bg-base-200">
            <div class="overflow-x-auto">
              <table class="w-full table">
                <thead class="bg-base-300">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Match</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Court</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Score</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-base-300"></tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'BB3'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold mb-2">Basketball 3x3 Schedule</h2>
          </div>
          <div class="rounded-xl border border-base-300 overflow-hidden bg-base-200">
            <div class="overflow-x-auto">
              <table class="w-full table">
                <thead class="bg-base-300">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Match</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Court</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Score</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-base-300"></tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'VB'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold mb-2">Volleyball Schedule</h2>
          </div>
          <div class="rounded-xl border border-base-300 overflow-hidden bg-base-200">
            <div class="overflow-x-auto">
              <table class="w-full table">
                <thead class="bg-base-300">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Match</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Court</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Score</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-base-300"></tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'SB'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold mb-2">Chairball Schedule</h2>
          </div>
          <div class="rounded-xl border border-base-300 overflow-hidden bg-base-200">
            <div class="overflow-x-auto">
              <table class="w-full table">
                <thead class="bg-base-300">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Match</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Location</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Score</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-base-300"></tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'TT'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold mb-2">Table Tennis Schedule</h2>
          </div>
          <div class="rounded-xl border border-base-300 overflow-hidden bg-base-200">
            <div class="overflow-x-auto">
              <table class="w-full table">
                <thead class="bg-base-300">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Match</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Table</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Score</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-base-300"></tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'PQ'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold mb-2">Petanque Schedule</h2>
          </div>
          <div class="rounded-xl border border-base-300 overflow-hidden bg-base-200">
            <div class="overflow-x-auto">
              <table class="w-full table">
                <thead class="bg-base-300">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Match</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Area</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Score</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-base-300"></tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'RN'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold mb-2">Running Schedule</h2>
          </div>
          <div class="rounded-xl border border-base-300 overflow-hidden bg-base-200">
            <div class="overflow-x-auto">
              <table class="w-full table">
                <thead class="bg-base-300">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Event</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Distance</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Track</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-base-300"></tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'ES'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold mb-2">E-Sport Schedule</h2>
          </div>
          <div class="rounded-xl border border-base-300 overflow-hidden bg-base-200">
            <div class="overflow-x-auto">
              <table class="w-full table">
                <thead class="bg-base-300">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Game</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Match</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Platform</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-base-300"></tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'BM'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold mb-2">Badminton Schedule</h2>
          </div>
          <div class="rounded-xl border border-base-300 overflow-hidden bg-base-200">
            <div class="overflow-x-auto">
              <table class="w-full table">
                <thead class="bg-base-300">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Match</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Court</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Score</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-base-300"></tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'SPTK'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold mb-2">Sepak Takraw Schedule</h2>
          </div>
          <div class="rounded-xl border border-base-300 overflow-hidden bg-base-200">
            <div class="overflow-x-auto">
              <table class="w-full table">
                <thead class="bg-base-300">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Match</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Court</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Score</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-base-300"></tbody>
              </table>
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>
</div>

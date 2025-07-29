<script>
  let activeTab = 'OV';
</script>

<!-- Event Schedule -->
<div class="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 py-8">
  <div class="max-w-6xl mx-auto px-4">
    <!-- Header -->
    <div class="text-center mb-8">
      <h1 class="text-4xl font-bold text-white mb-2">Event Schedule</h1>
      <p class="text-gray-300">Manage and view your event information</p>
    </div>

    <!-- Modal Container -->
    <div class="bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-700">
      <!-- Tab Navigation -->
      <div class="bg-gray-900 px-6 py-4 border-b border-gray-700">
        <div class="overflow-x-auto">
          <div class="flex gap-1 min-w-max">
            <!-- Overview -->
            <button 
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'OV' 
                       ? 'bg-blue-600 text-white shadow-md transform scale-105' 
                       : 'text-gray-300 hover:text-white hover:bg-gray-700 hover:shadow-sm'}"
              on:click={() => activeTab = 'OV'}
            >
              Overview
            </button>
            
            <!-- Football -->
            <button 
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'FB' 
                       ? 'bg-blue-600 text-white shadow-md transform scale-105' 
                       : 'text-gray-300 hover:text-white hover:bg-gray-700 hover:shadow-sm'}"
              on:click={() => activeTab = 'FB'}
            >
              Football
            </button>

            <!-- Basketball -->
            <button 
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'BB' 
                       ? 'bg-blue-600 text-white shadow-md transform scale-105' 
                       : 'text-gray-300 hover:text-white hover:bg-gray-700 hover:shadow-sm'}"
              on:click={() => activeTab = 'BB'}
            >
              Basketball
            </button>

            <!-- Volleyball -->
            <button 
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'VB' 
                       ? 'bg-blue-600 text-white shadow-md transform scale-105' 
                       : 'text-gray-300 hover:text-white hover:bg-gray-700 hover:shadow-sm'}"
              on:click={() => activeTab = 'VB'}
            >
              Volleyball
            </button>

            <!-- Shareball -->
            <button 
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'SB' 
                       ? 'bg-blue-600 text-white shadow-md transform scale-105' 
                       : 'text-gray-300 hover:text-white hover:bg-gray-700 hover:shadow-sm'}"
              on:click={() => activeTab = 'SB'}
            >
              Shareball
            </button>

            <!-- Table Tennis -->
            <button 
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'TT' 
                       ? 'bg-blue-600 text-white shadow-md transform scale-105' 
                       : 'text-gray-300 hover:text-white hover:bg-gray-700 hover:shadow-sm'}"
              on:click={() => activeTab = 'TT'}
            >
              Table Tennis
            </button>

            <!-- Petanque -->
            <button 
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'PQ' 
                       ? 'bg-blue-600 text-white shadow-md transform scale-105' 
                       : 'text-gray-300 hover:text-white hover:bg-gray-700 hover:shadow-sm'}"
              on:click={() => activeTab = 'PQ'}
            >
              Petanque
            </button>

            <!-- Running -->
            <button 
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'RN' 
                       ? 'bg-blue-600 text-white shadow-md transform scale-105' 
                       : 'text-gray-300 hover:text-white hover:bg-gray-700 hover:shadow-sm'}"
              on:click={() => activeTab = 'RN'}
            >
              Running
            </button>

            <!-- E-Sport -->
            <button 
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'ES' 
                       ? 'bg-blue-600 text-white shadow-md transform scale-105' 
                       : 'text-gray-300 hover:text-white hover:bg-gray-700 hover:shadow-sm'}"
              on:click={() => activeTab = 'ES'}
            >
              E-Sport
            </button>

            <!-- Badminton -->
            <button 
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'BM' 
                       ? 'bg-blue-600 text-white shadow-md transform scale-105' 
                       : 'text-gray-300 hover:text-white hover:bg-gray-700 hover:shadow-sm'}"
              on:click={() => activeTab = 'BM'}
            >
              Badminton
            </button>

            <!-- Sepak Takraw -->
            <button 
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'SPTK' 
                       ? 'bg-blue-600 text-white shadow-md transform scale-105' 
                       : 'text-gray-300 hover:text-white hover:bg-gray-700 hover:shadow-sm'}"
              on:click={() => activeTab = 'SPTK'}
            >
              Sepak Takraw
            </button>
          </div>
        </div>
      </div>

      <!-- Tab Content -->
      <div class="p-8">
        {#if activeTab === 'OV'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold text-white mb-2">Sports Availability by Date</h2>
            <p class="text-gray-300">Check which sports have matches on specific dates</p>
          </div>
          <div class="bg-gray-700 rounded-xl border border-gray-600 overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-gray-800">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Date</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">Football</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">Basketball</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">Volleyball</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">Shareball</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">Table Tennis</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">Petanque</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">Running</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">E-Sport</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">Badminton</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">Sepak Takraw</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-600">
                  <!-- Sample data -->
                  <tr class="hover:bg-gray-600 transition-colors">
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-300">Monday</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-300">26 June 2025</td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-green-400">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-gray-500">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-green-400">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-gray-500">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-green-400">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-gray-500">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-green-400">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-gray-500">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-green-400">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-gray-500">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                  </tr>
                  
                  <tr class="hover:bg-gray-600 transition-colors">
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-300">Tuesday</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-300">27 June 2025</td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-gray-500">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-green-400">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-gray-500">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-green-400">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-gray-500">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-green-400">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-green-400">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-gray-500">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-gray-500">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-green-400">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                  </tr>

                  <tr class="hover:bg-gray-600 transition-colors">
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-300">Wednesday</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-300">28 June 2025</td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-green-400">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-green-400">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-green-400">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-green-400">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-green-400">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-green-400">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-gray-500">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-green-400">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-gray-500">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span class="inline-flex items-center justify-center w-6 h-6 text-green-400">
                        <svg fill="currentColor" viewBox="0 0 20 20" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                        </svg>
                      </span>
                    </td>
                  </tr>
                  <!-- Add more dates as needed -->
                </tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'FB'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold text-white mb-2">Football Schedule</h2>
            <p class="text-gray-300">Football matches and tournaments</p>
          </div>
          <div class="bg-gray-700 rounded-xl border border-gray-600 overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-gray-800">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Match</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Field</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Score</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-600">
                  <!-- Empty table for now - add your football events here -->
                </tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'BB'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold text-white mb-2">Basketball Schedule</h2>
            <p class="text-gray-300">Basketball games and championships</p>
          </div>
          <div class="bg-gray-700 rounded-xl border border-gray-600 overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-gray-800">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Match</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Court</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Score</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-600">
                  <!-- Empty table for now - add your basketball events here -->
                </tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'VB'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold text-white mb-2">Volleyball Schedule</h2>
            <p class="text-gray-300">Volleyball matches and tournaments</p>
          </div>
          <div class="bg-gray-700 rounded-xl border border-gray-600 overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-gray-800">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Match</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Court</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Score</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-600">
                  <!-- Empty table for now - add your volleyball events here -->
                </tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'SB'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold text-white mb-2">Shareball Schedule</h2>
            <p class="text-gray-300">Shareball competitions and matches</p>
          </div>
          <div class="bg-gray-700 rounded-xl border border-gray-600 overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-gray-800">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Match</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Location</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Score</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-600">
                  <!-- Empty table for now - add your shareball events here -->
                </tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'TT'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold text-white mb-2">Table Tennis Schedule</h2>
            <p class="text-gray-300">Table tennis matches and tournaments</p>
          </div>
          <div class="bg-gray-700 rounded-xl border border-gray-600 overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-gray-800">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Match</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Table</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Score</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-600">
                  <!-- Empty table for now - add your table tennis events here -->
                </tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'PQ'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold text-white mb-2">Petanque Schedule</h2>
            <p class="text-gray-300">Petanque competitions and matches</p>
          </div>
          <div class="bg-gray-700 rounded-xl border border-gray-600 overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-gray-800">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Match</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Area</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Score</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-600">
                  <!-- Empty table for now - add your petanque events here -->
                </tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'RN'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold text-white mb-2">Running Schedule</h2>
            <p class="text-gray-300">Track and field running events</p>
          </div>
          <div class="bg-gray-700 rounded-xl border border-gray-600 overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-gray-800">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Event</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Distance</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Track</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-600">
                  <!-- Empty table for now - add your running events here -->
                </tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'ES'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold text-white mb-2">E-Sport Schedule</h2>
            <p class="text-gray-300">Gaming tournaments and competitions</p>
          </div>
          <div class="bg-gray-700 rounded-xl border border-gray-600 overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-gray-800">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Game</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Match</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Platform</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-600">
                  <!-- Empty table for now - add your e-sport events here -->
                </tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'BM'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold text-white mb-2">Badminton Schedule</h2>
            <p class="text-gray-300">Badminton matches and tournaments</p>
          </div>
          <div class="bg-gray-700 rounded-xl border border-gray-600 overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-gray-800">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Match</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Court</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Score</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-600">
                  <!-- Empty table for now - add your badminton events here -->
                </tbody>
              </table>
            </div>
          </div>
        {/if}

        {#if activeTab === 'SPTK'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold text-white mb-2">Sepak Takraw Schedule</h2>
            <p class="text-gray-300">Sepak Takraw matches and competitions</p>
          </div>
          <div class="bg-gray-700 rounded-xl border border-gray-600 overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-gray-800">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Match</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Court</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Score</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-600">
                  <!-- Empty table for now - add your sepak takraw events here -->
                </tbody>
              </table>
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>
</div>
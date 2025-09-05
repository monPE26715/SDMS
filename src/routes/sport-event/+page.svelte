<script>
	let activeTab = 'OV';
</script>

<!-- Event Schedule -->
<div class="bg-main min-h-screen py-8">
	<div class="mx-auto max-w-6xl px-4">
		<!-- Modal Container -->
		<div class="overflow-hidden rounded-2xl border border-gray-700 bg-gray-800 shadow-xl">
			<!-- Tab Navigation -->
			<div class="bg-tab border-b border-gray-700 bg-gray-900 px-6 py-4">
				<div class="overflow-x-auto">
					<div class="flex min-w-max gap-1">
						<!-- Overview -->
						<button
							class="rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-all duration-200 ease-in-out
                     {activeTab === 'OV'
								? 'scale-105 transform bg-blue-600 text-white shadow-md'
								: 'text-gray-300 hover:bg-gray-700 hover:text-white hover:shadow-sm'}"
							on:click={() => (activeTab = 'OV')}
						>
							Overview
						</button>

						<!-- Football -->
						<button
							class="rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-all duration-200 ease-in-out
                     {activeTab === 'FB'
								? 'scale-105 transform bg-blue-600 text-white shadow-md'
								: 'text-gray-300 hover:bg-gray-700 hover:text-white hover:shadow-sm'}"
							on:click={() => (activeTab = 'FB')}
						>
							Football
						</button>

						<!-- Basketball -->
						<button
							class="rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-all duration-200 ease-in-out
                     {activeTab === 'BB'
								? 'scale-105 transform bg-blue-600 text-white shadow-md'
								: 'text-gray-300 hover:bg-gray-700 hover:text-white hover:shadow-sm'}"
							on:click={() => (activeTab = 'BB')}
						>
							Basketball
						</button>

						<!-- Volleyball -->
						<button
							class="rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-all duration-200 ease-in-out
                     {activeTab === 'VB'
								? 'scale-105 transform bg-blue-600 text-white shadow-md'
								: 'text-gray-300 hover:bg-gray-700 hover:text-white hover:shadow-sm'}"
							on:click={() => (activeTab = 'VB')}
						>
							Volleyball
						</button>

<<<<<<< HEAD
            <!-- Chairball -->
            <button 
              class="px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap
                     {activeTab === 'SB' 
                       ? 'bg-blue-600 text-white shadow-md transform scale-105' 
                       : 'text-gray-300 hover:text-white hover:bg-gray-700 hover:shadow-sm'}"
              on:click={() => activeTab = 'SB'}
            >
              Chairball
            </button>
=======
						<!-- Shareball -->
						<button
							class="rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-all duration-200 ease-in-out
                     {activeTab === 'SB'
								? 'scale-105 transform bg-blue-600 text-white shadow-md'
								: 'text-gray-300 hover:bg-gray-700 hover:text-white hover:shadow-sm'}"
							on:click={() => (activeTab = 'SB')}
						>
							Shareball
						</button>
>>>>>>> f0efdbf50a0280f7efaa288d76c73642e8f96900

						<!-- Table Tennis -->
						<button
							class="rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-all duration-200 ease-in-out
                     {activeTab === 'TT'
								? 'scale-105 transform bg-blue-600 text-white shadow-md'
								: 'text-gray-300 hover:bg-gray-700 hover:text-white hover:shadow-sm'}"
							on:click={() => (activeTab = 'TT')}
						>
							Table Tennis
						</button>

						<!-- Petanque -->
						<button
							class="rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-all duration-200 ease-in-out
                     {activeTab === 'PQ'
								? 'scale-105 transform bg-blue-600 text-white shadow-md'
								: 'text-gray-300 hover:bg-gray-700 hover:text-white hover:shadow-sm'}"
							on:click={() => (activeTab = 'PQ')}
						>
							Petanque
						</button>

						<!-- Running -->
						<button
							class="rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-all duration-200 ease-in-out
                     {activeTab === 'RN'
								? 'scale-105 transform bg-blue-600 text-white shadow-md'
								: 'text-gray-300 hover:bg-gray-700 hover:text-white hover:shadow-sm'}"
							on:click={() => (activeTab = 'RN')}
						>
							Running
						</button>

						<!-- E-Sport -->
						<button
							class="rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-all duration-200 ease-in-out
                     {activeTab === 'ES'
								? 'scale-105 transform bg-blue-600 text-white shadow-md'
								: 'text-gray-300 hover:bg-gray-700 hover:text-white hover:shadow-sm'}"
							on:click={() => (activeTab = 'ES')}
						>
							E-Sport
						</button>

						<!-- Badminton -->
						<button
							class="rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-all duration-200 ease-in-out
                     {activeTab === 'BM'
								? 'scale-105 transform bg-blue-600 text-white shadow-md'
								: 'text-gray-300 hover:bg-gray-700 hover:text-white hover:shadow-sm'}"
							on:click={() => (activeTab = 'BM')}
						>
							Badminton
						</button>

						<!-- Sepak Takraw -->
						<button
							class="rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-all duration-200 ease-in-out
                     {activeTab === 'SPTK'
								? 'scale-105 transform bg-blue-600 text-white shadow-md'
								: 'text-gray-300 hover:bg-gray-700 hover:text-white hover:shadow-sm'}"
							on:click={() => (activeTab = 'SPTK')}
						>
							Sepak Takraw
						</button>
					</div>
				</div>
			</div>

<<<<<<< HEAD
      <!-- Tab Content -->
      <div class="p-8 bg-gray-800">
        {#if activeTab === 'OV'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold text-white mb-2">Overall Sports Schedule</h2>
          </div>
          <div class="bg-gray-700 rounded-xl border border-gray-600 overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full bg-main">
                <thead class="bg-tab">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Day</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Date</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">Football</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">Basketball</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">Volleyball</th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">Chairball</th>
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
=======
			<!-- Tab Content -->
			<div class="bg-gray-800 p-8">
				{#if activeTab === 'OV'}
					<div class="mb-6 text-center">
						<h2 class="mb-2 text-3xl font-bold text-white">Overall Sports Schedule</h2>
					</div>
					<div class="overflow-hidden rounded-xl border border-gray-600 bg-gray-700">
						<div class="overflow-x-auto">
							<table class="bg-main w-full">
								<thead class="bg-tab">
									<tr>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Day</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Date</th
										>
										<th
											class="px-6 py-4 text-center text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Football</th
										>
										<th
											class="px-6 py-4 text-center text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Basketball</th
										>
										<th
											class="px-6 py-4 text-center text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Volleyball</th
										>
										<th
											class="px-6 py-4 text-center text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Shareball</th
										>
										<th
											class="px-6 py-4 text-center text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Table Tennis</th
										>
										<th
											class="px-6 py-4 text-center text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Petanque</th
										>
										<th
											class="px-6 py-4 text-center text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Running</th
										>
										<th
											class="px-6 py-4 text-center text-xs font-medium tracking-wider text-gray-300 uppercase"
											>E-Sport</th
										>
										<th
											class="px-6 py-4 text-center text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Badminton</th
										>
										<th
											class="px-6 py-4 text-center text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Sepak Takraw</th
										>
									</tr>
								</thead>
								<tbody class="divide-y divide-gray-600">
									<!-- Sample data -->
									<tr class="transition-colors hover:bg-gray-600">
										<td class="px-6 py-4 text-sm font-medium whitespace-nowrap text-gray-300"
											>Monday</td
										>
										<td class="px-6 py-4 text-sm font-medium whitespace-nowrap text-gray-300"
											>26 June 2025</td
										>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-green-400">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-gray-500">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-green-400">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-gray-500">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-green-400">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-gray-500">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-green-400">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-gray-500">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-green-400">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-gray-500">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
									</tr>
>>>>>>> f0efdbf50a0280f7efaa288d76c73642e8f96900

									<tr class="transition-colors hover:bg-gray-600">
										<td class="px-6 py-4 text-sm font-medium whitespace-nowrap text-gray-300"
											>Tuesday</td
										>
										<td class="px-6 py-4 text-sm font-medium whitespace-nowrap text-gray-300"
											>27 June 2025</td
										>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-gray-500">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-green-400">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-gray-500">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-green-400">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-gray-500">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-green-400">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-green-400">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-gray-500">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-gray-500">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-green-400">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
									</tr>

									<tr class="transition-colors hover:bg-gray-600">
										<td class="px-6 py-4 text-sm font-medium whitespace-nowrap text-gray-300"
											>Wednesday</td
										>
										<td class="px-6 py-4 text-sm font-medium whitespace-nowrap text-gray-300"
											>28 June 2025</td
										>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-green-400">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-green-400">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-green-400">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-green-400">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-green-400">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-green-400">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-gray-500">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-green-400">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-gray-500">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
														clip-rule="evenodd"
													></path>
												</svg>
											</span>
										</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="inline-flex h-6 w-6 items-center justify-center text-green-400">
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
														clip-rule="evenodd"
													></path>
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
					<div class="mb-6 text-center">
						<h2 class="mb-2 text-3xl font-bold text-white">Football Schedule</h2>
					</div>
					<div class="overflow-hidden rounded-xl border border-gray-600 bg-gray-700">
						<div class="overflow-x-auto">
							<table class="w-full">
								<thead class="bg-gray-800">
									<tr>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Day</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Time</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Match</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Field</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Score</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Status</th
										>
									</tr>
								</thead>
								<tbody class="divide-y divide-gray-600">
									<tr>
										<td class="px-6 py-4 text-sm font-medium whitespace-nowrap text-gray-300"
											>Monday</td
										>
										<td class="px-6 py-4 text-sm font-medium whitespace-nowrap text-gray-300"
											>09:00</td
										>
										<td class="px-6 py-4 text-sm font-medium whitespace-nowrap text-gray-300"
											>Team A vs Team B</td
										>
										<td class="px-6 py-4 text-sm font-medium whitespace-nowrap text-gray-300"
											>Field 1</td
										>
										<td class="px-6 py-4 text-sm font-medium whitespace-nowrap text-gray-300"
											>2 - 1</td
										>
										<td class="px-6 py-4 text-sm font-medium whitespace-nowrap text-green-400"
											>Finished</td
										>
									</tr>
								</tbody>
							</table>
						</div>
					</div>
				{/if}

				{#if activeTab === 'BB'}
					<div class="mb-6 text-center">
						<h2 class="mb-2 text-3xl font-bold text-white">Basketball Schedule</h2>
					</div>
					<div class="overflow-hidden rounded-xl border border-gray-600 bg-gray-700">
						<div class="overflow-x-auto">
							<table class="w-full">
								<thead class="bg-gray-800">
									<tr>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Day</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Time</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Match</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Court</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Score</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Status</th
										>
									</tr>
								</thead>
								<tbody class="divide-y divide-gray-600">
									<!-- Empty table for now - add your basketball events here -->
								</tbody>
							</table>
						</div>
					</div>
				{/if}

<<<<<<< HEAD
        {#if activeTab === 'SB'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold text-white mb-2">Chairball Schedule</h2>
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
                  <!-- Empty table for now - add your chairball events here -->
                </tbody>
              </table>
            </div>
          </div>
        {/if}
=======
				{#if activeTab === 'VB'}
					<div class="mb-6 text-center">
						<h2 class="mb-2 text-3xl font-bold text-white">Volleyball Schedule</h2>
					</div>
					<div class="overflow-hidden rounded-xl border border-gray-600 bg-gray-700">
						<div class="overflow-x-auto">
							<table class="w-full">
								<thead class="bg-gray-800">
									<tr>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Day</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Time</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Match</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Court</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Score</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Status</th
										>
									</tr>
								</thead>
								<tbody class="divide-y divide-gray-600">
									<!-- Empty table for now - add your volleyball events here -->
								</tbody>
							</table>
						</div>
					</div>
				{/if}
>>>>>>> f0efdbf50a0280f7efaa288d76c73642e8f96900

				{#if activeTab === 'SB'}
					<div class="mb-6 text-center">
						<h2 class="mb-2 text-3xl font-bold text-white">Shareball Schedule</h2>
					</div>
					<div class="overflow-hidden rounded-xl border border-gray-600 bg-gray-700">
						<div class="overflow-x-auto">
							<table class="w-full">
								<thead class="bg-gray-800">
									<tr>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Day</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Time</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Match</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Location</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Score</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Status</th
										>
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
					<div class="mb-6 text-center">
						<h2 class="mb-2 text-3xl font-bold text-white">Table Tennis Schedule</h2>
					</div>
					<div class="overflow-hidden rounded-xl border border-gray-600 bg-gray-700">
						<div class="overflow-x-auto">
							<table class="w-full">
								<thead class="bg-gray-800">
									<tr>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Day</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Time</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Match</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Table</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Score</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Status</th
										>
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
					<div class="mb-6 text-center">
						<h2 class="mb-2 text-3xl font-bold text-white">Petanque Schedule</h2>
					</div>
					<div class="overflow-hidden rounded-xl border border-gray-600 bg-gray-700">
						<div class="overflow-x-auto">
							<table class="w-full">
								<thead class="bg-gray-800">
									<tr>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Day</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Time</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Match</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Area</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Score</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Status</th
										>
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
					<div class="mb-6 text-center">
						<h2 class="mb-2 text-3xl font-bold text-white">Running Schedule</h2>
					</div>
					<div class="overflow-hidden rounded-xl border border-gray-600 bg-gray-700">
						<div class="overflow-x-auto">
							<table class="w-full">
								<thead class="bg-gray-800">
									<tr>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Day</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Time</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Event</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Distance</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Track</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Status</th
										>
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
					<div class="mb-6 text-center">
						<h2 class="mb-2 text-3xl font-bold text-white">E-Sport Schedule</h2>
					</div>
					<div class="overflow-hidden rounded-xl border border-gray-600 bg-gray-700">
						<div class="overflow-x-auto">
							<table class="w-full">
								<thead class="bg-gray-800">
									<tr>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Day</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Time</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Game</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Match</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Platform</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Status</th
										>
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
					<div class="mb-6 text-center">
						<h2 class="mb-2 text-3xl font-bold text-white">Badminton Schedule</h2>
					</div>
					<div class="overflow-hidden rounded-xl border border-gray-600 bg-gray-700">
						<div class="overflow-x-auto">
							<table class="w-full">
								<thead class="bg-gray-800">
									<tr>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Day</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Time</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Match</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Court</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Score</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Status</th
										>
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
					<div class="mb-6 text-center">
						<h2 class="mb-2 text-3xl font-bold text-white">Sepak Takraw Schedule</h2>
					</div>
					<div class="overflow-hidden rounded-xl border border-gray-600 bg-gray-700">
						<div class="overflow-x-auto">
							<table class="w-full">
								<thead class="bg-gray-800">
									<tr>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Day</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Time</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Match</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Court</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Score</th
										>
										<th
											class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
											>Status</th
										>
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

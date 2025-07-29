<script>
  let activeTab = 'pageOV';
</script>

<!-- Event Schedule -->
<div class="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 py-8">
  <div class="max-w-4xl mx-auto px-4">
    <!-- Header -->
    <div class="text-center mb-8">
      <h1 class="text-4xl font-bold text-white mb-2">Event Schedule</h1>
      <p class="text-gray-300">Manage and view your event information</p>
    </div>

    <!-- Modal Container -->
    <div class="bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-700">
      <!-- Tab Navigation -->
      <div class="bg-gray-900 px-6 py-4 border-b border-gray-700">
        <div class="flex space-x-1">
          <button 
            class="px-6 py-3 font-medium text-sm rounded-lg transition-all duration-200 ease-in-out
                   {activeTab === 'pageOV' 
                     ? 'bg-blue-600 text-white shadow-md transform scale-105' 
                     : 'text-gray-300 hover:text-white hover:bg-gray-700 hover:shadow-sm'}"
            on:click={() => activeTab = 'pageOV'}
          >
            <span class="flex items-center space-x-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
              </svg>
              <span>Overview</span>
            </span>
          </button>
          <button 
            class="px-6 py-3 font-medium text-sm rounded-lg transition-all duration-200 ease-in-out
                   {activeTab === 'pageFB' 
                     ? 'bg-blue-600 text-white shadow-md transform scale-105' 
                     : 'text-gray-300 hover:text-white hover:bg-gray-700 hover:shadow-sm'}"
            on:click={() => activeTab = 'pageFB'}
          >
            <span class="flex items-center space-x-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              <span>Football</span>
            </span>
          </button>
        </div>
      </div>

      <!-- Tab Content -->
      <div class="p-8">
        {#if activeTab === 'pageOV'}
          <div class="text-center">
            <div class="inline-flex items-center justify-center w-16 h-16 bg-gray-700 rounded-full mb-4">
              <svg class="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10m0 0V6a2 2 0 00-2-2H9a2 2 0 00-2 2v2m10 0v10a2 2 0 01-2 2H9a2 2 0 01-2-2V8m10 0H7"></path>
              </svg>
            </div>
            <h2 class="text-3xl font-bold text-white mb-2">Hello</h2>
            <p class="text-gray-300 max-w-md mx-auto">Welcome to the event overview. Here you can see all the important information about your events.</p>
            <div class="mt-6 p-4 bg-gray-700 rounded-lg border border-gray-600">
              <p class="text-gray-300 font-medium">📅 Event Overview Content</p>
            </div>
          </div>
        {/if}

        {#if activeTab === 'pageFB'}
          <div class="text-center">
            <div class="inline-flex items-center justify-center w-16 h-16 bg-gray-700 rounded-full mb-4">
              <svg class="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9"></path>
              </svg>
            </div>
            <h2 class="text-3xl font-bold text-white mb-2">World</h2>
            <p class="text-gray-300 max-w-md mx-auto">Explore the world of football events, matches, and tournaments organized in your schedule.</p>
            <div class="mt-6 p-4 bg-gray-700 rounded-lg border border-gray-600">
              <p class="text-gray-300 font-medium">⚽ Football Events Content</p>
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>
</div>
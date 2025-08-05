<script lang="ts">
    let depositModal: HTMLDialogElement;
    let expenseModal: HTMLDialogElement;

    let depositAmount = $state(20);
    let depositSource = $state();
    let depositDescription = $state('');

    let expenseAmount = $state(10);
    let expenseCategory = $state();
    let expenseItem = $state('');
    let expenseDescription = $state('');

    let depositPercent = $state(0);
    let expensePercent = $state(0);

  let currentBalance = $derived(depositAmount - expenseAmount);
  
    $effect(() => {
        const total = depositAmount + expenseAmount;
        depositPercent = total ? (depositAmount / total) * 100 : 0;
        expensePercent = total ? (expenseAmount / total) * 100 : 0;
    });
</script>

<!-- Finance Tracker -->
<div class="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 py-8">
  <div class="max-w-6xl mx-auto px-4">
    <!-- Header -->
    <div class="text-center mb-8">
      <h1 class="text-4xl font-bold text-white mb-2">Finance Tracker</h1>
      <p class="text-gray-300">Manage your income, expenses, and track your financial health</p>
    </div>

    <!-- Main Content Container -->
    <div class="bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-700 mb-8">
      <!-- Balance Section -->
      <div class="p-8 border-b border-gray-700">
        <div class="flex flex-col gap-8 md:flex-row md:items-center md:gap-6">
          <!-- Current Balance Card -->
          <div class="bg-gray-700 rounded-xl p-6 border border-gray-600 flex-1">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-gray-300 text-sm font-medium">Current Balance</p>
                <p class="text-3xl font-bold text-white mt-1">{currentBalance} Robux</p>
              </div>
              <div class="bg-blue-600 p-3 rounded-full">
                <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
                </svg>
              </div>
            </div>
          </div>

          <!-- Income/Expense Summary -->
          <div class="flex flex-col gap-4 md:min-w-[200px]">
            <div class="flex items-center gap-3">
              <div class="w-4 h-4 bg-green-500 rounded-full"></div>
              <span class="text-gray-300 font-medium">Income: {depositAmount} Robux</span>
            </div>
            <div class="flex items-center gap-3">
              <div class="w-4 h-4 bg-red-500 rounded-full"></div>
              <span class="text-gray-300 font-medium">Expense: {expenseAmount} Robux</span>
            </div>
          </div>

          <!-- Enhanced Donut Chart -->
          <div class="bg-gray-700 p-6 rounded-xl border border-gray-600 flex-shrink-0 flex flex-col justify-center items-center w-full md:w-auto">
            <div class="relative">
              <svg width="180" height="180" viewBox="0 0 42 42" class="rotate-[-90deg]">
                <!-- Background circle -->
                <circle cx="21" cy="21" r="15.915" fill="none" stroke="#374151" stroke-width="4" opacity="0.3" />
                <!-- Income circle -->
                <circle
                  cx="21"
                  cy="21"
                  r="15.915"
                  fill="none"
                  stroke="#10b981"
                  stroke-width="4"
                  stroke-dasharray={depositPercent + ' ' + (100 - depositPercent)}
                  stroke-dashoffset="0"
                  style="transition:stroke-dasharray 0.5s;"
                />
                <!-- Expense circle -->
                <circle
                  cx="21"
                  cy="21"
                  r="15.915"
                  fill="none"
                  stroke="#ef4444"
                  stroke-width="4"
                  stroke-dasharray={expensePercent + ' ' + (100 - expensePercent)}
                  stroke-dashoffset={-depositPercent}
                  style="transition:stroke-dasharray 0.5s;"
                />
              </svg>
              <!-- Center text -->
              <div class="absolute inset-0 flex items-center justify-center">
                <div class="text-center">
                  <p class="text-white text-lg font-bold">{Math.round(depositPercent)}%</p>
                  <p class="text-gray-400 text-xs">Income</p>
                </div>
              </div>
            </div>
            <!-- Legend -->
            <div class="flex justify-center gap-4 mt-4">
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 bg-green-500 rounded-full"></div>
                <span class="text-gray-300 text-sm">Income</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 bg-red-500 rounded-full"></div>
                <span class="text-gray-300 text-sm">Expense</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="p-8 border-b border-gray-700">
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <button 
            class="px-8 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-md flex items-center justify-center gap-2"
            onclick={() => depositModal.showModal()}
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
            </svg>
            Add Deposit
          </button>
          <button 
            class="px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-md flex items-center justify-center gap-2"
            onclick={() => expenseModal.showModal()}
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"></path>
            </svg>
            Add Expense
          </button>
        </div>
      </div>

      <!-- Transactions Section -->
      <div class="p-8">
        <div class="flex items-center gap-3 mb-6">
          <svg class="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
          </svg>
          <h2 class="text-2xl font-bold text-white">Recent Transactions</h2>
        </div>
        
        <div class="bg-gray-700 rounded-xl border border-gray-600 overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead class="bg-gray-800">
                <tr>
                  <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">#</th>
                  <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Date</th>
                  <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Category</th>
                  <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Item</th>
                  <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Description</th>
                  <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Income</th>
                  <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Expense</th>
                  <th class="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Balance</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-600">
                <tr class="hover:bg-gray-600 transition-colors">
                  <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-300">1</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">99 Dec 2025</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">Sports</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">Perskindol</td>
                  <td class="px-6 py-4 text-sm text-gray-300">For muscle pain</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">-</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-red-400 font-semibold">1000</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-red-400 font-semibold">-1000</td>
                </tr>
                <tr class="hover:bg-gray-600 transition-colors">
                  <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-300">2</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">69 Jun 2025</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">Parades</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">Pom Pom</td>
                  <td class="px-6 py-4 text-sm text-gray-300">For cheering props</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">-</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-red-400 font-semibold">500</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-red-400 font-semibold">-1500</td>
                </tr>
                <tr class="hover:bg-gray-600 transition-colors">
                  <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-300">3</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">01 Jan 2025</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">School</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">-</td>
                  <td class="px-6 py-4 text-sm text-gray-300">Color's budget from school</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-green-400 font-semibold">25000</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">-</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-green-400 font-semibold">23500</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Deposit Modal -->
<dialog class="modal backdrop-blur-sm" bind:this={depositModal}>
  <div class="modal-box bg-gray-800 border border-gray-700 rounded-2xl p-8 max-w-md">
    <h3 class="text-2xl font-bold text-white mb-6 text-center">Add Deposit</h3>

    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Deposit Amount</label>
        <input
          class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          type="number"
          placeholder="Enter deposit amount"
          bind:value={depositAmount}
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Income Source</label>
        <select class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" bind:value={depositSource}>
          <option disabled value="">Select Source</option>
          <option>School</option>
          <option>Class Budget</option>
          <option>Sponsor</option>
        </select>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Date</label>
        <input type="date" class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Description</label>
        <input class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Enter description" bind:value={depositDescription} />
      </div>
    </div>

    <div class="flex gap-3 mt-8">
      <button class="flex-1 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors">Save</button>
      <button class="flex-1 px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg transition-colors" onclick={() => depositModal.close()}>Cancel</button>
    </div>
  </div>
</dialog>

<!-- Expense Modal -->
<dialog class="modal backdrop-blur-sm" bind:this={expenseModal}>
  <div class="modal-box bg-gray-800 border border-gray-700 rounded-2xl p-8 max-w-md">
    <h3 class="text-2xl font-bold text-white mb-6 text-center">Add Expense</h3>

    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Expense Amount</label>
        <input
          class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          type="number"
          placeholder="Enter expense amount"
          bind:value={expenseAmount}
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Expense Category</label>
        <select class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" bind:value={expenseCategory}>
          <option disabled value="">Select category</option>
          <option>Sports</option>
          <option>Cheerings</option>
          <option>Parades</option>
          <option>Foods & Drinks</option>
        </select>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Date</label>
        <input type="date" class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Item</label>
        <input class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Enter item name" bind:value={expenseItem} />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Description</label>
        <input class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Enter description" bind:value={expenseDescription} />
      </div>
    </div>

    <div class="flex gap-3 mt-8">
      <button class="flex-1 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors">Save</button>
      <button class="flex-1 px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg transition-colors" onclick={() => expenseModal.close()}>Cancel</button>
    </div>
  </div>
</dialog>
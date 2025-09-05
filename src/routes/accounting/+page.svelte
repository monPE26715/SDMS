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
<div class="bg-base-100 min-h-screen py-8">
	<div class="mx-auto max-w-6xl px-4">
		<!-- Main Content Container -->
		<div class="bg-base-200 border-base-300 mb-8 overflow-hidden rounded-2xl border shadow-xl">
			<!-- Balance Section -->
			<div class="border-base-300 border-b p-8">
				<div class="flex flex-col gap-8 md:flex-row md:items-center md:gap-6">
					<!-- Current Balance Card -->
					<div class="bg-base-100 border-base-300 flex-1 rounded-xl border p-6">
						<div class="flex items-center justify-between">
							<div>
								<p class="text-base-content/70 text-sm font-medium">Current Balance</p>
								<p class="text-base-content mt-1 text-3xl font-bold">{currentBalance} Robux</p>
							</div>
							<div class="bg-primary rounded-full p-3">
								<svg
									class="text-primary-content h-6 w-6"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
									></path>
								</svg>
							</div>
						</div>
					</div>

<<<<<<< HEAD
    <!-- Main Content Container -->
    <div class="bg-base-200 rounded-2xl shadow-xl overflow-hidden border border-base-300 mb-8">
      <!-- Balance Section -->
      <div class="p-8 border-b border-base-300">
        <div class="flex flex-col gap-8 md:flex-row md:items-center md:gap-6">
          <!-- Current Balance Card -->
          <div class="bg-base-300 rounded-xl p-6 border border-base-300 flex-1">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-base-content/70 text-sm font-medium">Current Balance</p>
                <p class="text-3xl font-bold text-base-content mt-1">{currentBalance} Robux</p>
              </div>
              <div class="bg-primary p-3 rounded-full">
                <svg class="w-6 h-6 text-primary-content" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
                </svg>
              </div>
            </div>
          </div>
=======
					<!-- Income/Expense Summary -->
					<div class="flex flex-col gap-4 md:min-w-[200px]">
						<div class="flex items-center gap-3">
							<div class="bg-success h-4 w-4 rounded-full"></div>
							<span class="text-base-content font-medium">Income: {depositAmount} Robux</span>
						</div>
						<div class="flex items-center gap-3">
							<div class="bg-error h-4 w-4 rounded-full"></div>
							<span class="text-base-content font-medium">Expense: {expenseAmount} Robux</span>
						</div>
					</div>
>>>>>>> f0efdbf50a0280f7efaa288d76c73642e8f96900

					<!-- Enhanced Donut Chart -->
					<div
						class="card bg-base-200 border-base-300 flex w-full flex-shrink-0 flex-col items-center justify-center rounded-xl border p-6 md:w-auto"
					>
						<div class="relative">
							<svg width="180" height="180" viewBox="0 0 42 42" class="rotate-[-90deg]">
								<!-- Background circle -->
								<circle
									cx="21"
									cy="21"
									r="15.915"
									fill="none"
									stroke="oklch(var(--b3) / 0.2)"
									stroke-width="4"
								/>
								<!-- Income circle -->
								<circle
									cx="21"
									cy="21"
									r="15.915"
									fill="none"
									stroke="oklch(var(--su))"
									stroke-width="4"
									stroke-dasharray={depositPercent + ' ' + (100 - depositPercent)}
									stroke-dashoffset="0"
									style="transition:stroke-dasharray 0.5s;"
									class="stroke-success"
								/>
								<!-- Expense circle -->
								<circle
									cx="21"
									cy="21"
									r="15.915"
									fill="none"
									stroke="oklch(var(--er))"
									stroke-width="4"
									stroke-dasharray={expensePercent + ' ' + (100 - expensePercent)}
									stroke-dashoffset={-depositPercent}
									style="transition:stroke-dasharray 0.5s;"
									class="stroke-error"
								/>
							</svg>
							<!-- Center text -->
							<div class="absolute inset-0 flex items-center justify-center">
								<div class="text-center">
									<p class="text-base-content text-lg font-bold">{Math.round(depositPercent)}%</p>
									<p class="text-base-content/60 text-xs">Income</p>
								</div>
							</div>
						</div>
						<!-- Legend -->
						<div class="mt-4 flex justify-center gap-4">
							<div class="flex items-center gap-2">
								<div class="bg-success h-3 w-3 rounded-full"></div>
								<span class="text-base-content text-sm">Income</span>
							</div>
							<div class="flex items-center gap-2">
								<div class="bg-error h-3 w-3 rounded-full"></div>
								<span class="text-base-content text-sm">Expense</span>
							</div>
						</div>
					</div>
				</div>
			</div>

<<<<<<< HEAD
          <!-- Enhanced Donut Chart -->
          <div class="card bg-base-300 p-6 rounded-xl border border-base-300 flex-shrink-0 flex flex-col justify-center items-center w-full md:w-auto">
            <div class="relative">
              <svg width="180" height="180" viewBox="0 0 42 42" class="rotate-[-90deg]">
                <!-- Background circle -->
                <circle cx="21" cy="21" r="15.915" fill="none" stroke="oklch(var(--b3) / 0.2)" stroke-width="4" />
                <!-- Income circle -->
                <circle
                  cx="21"
                  cy="21"
                  r="15.915"
                  fill="none"
                  stroke="oklch(var(--su))"
                  stroke-width="4"
                  stroke-dasharray={depositPercent + ' ' + (100 - depositPercent)}
                  stroke-dashoffset="0"
                  style="transition:stroke-dasharray 0.5s;"
                  class="stroke-success"
                />
                <!-- Expense circle -->
                <circle
                  cx="21"
                  cy="21"
                  r="15.915"
                  fill="none"
                  stroke="oklch(var(--er))"
                  stroke-width="4"
                  stroke-dasharray={expensePercent + ' ' + (100 - expensePercent)}
                  stroke-dashoffset={-depositPercent}
                  style="transition:stroke-dasharray 0.5s;"
                  class="stroke-error"
                />
              </svg>
              <!-- Center text -->
              <div class="absolute inset-0 flex items-center justify-center">
                <div class="text-center">
                  <p class="text-base-content text-lg font-bold">{Math.round(depositPercent)}%</p>
                  <p class="text-base-content/60 text-xs">Income</p>
                </div>
              </div>
            </div>
            <!-- Legend -->
            <div class="flex justify-center gap-4 mt-4">
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 bg-success rounded-full"></div>
                <span class="text-base-content text-sm">Income</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 bg-error rounded-full"></div>
                <span class="text-base-content text-sm">Expense</span>
              </div>
            </div>
          </div>
        </div>
      </div>
=======
			<!-- Action Buttons -->
			<div class="border-base-300 border-b p-8">
				<div class="flex flex-col justify-center gap-4 sm:flex-row">
					<button class="btn btn-success btn-lg gap-2" onclick={() => depositModal.showModal()}>
						<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M12 6v6m0 0v6m0-6h6m-6 0H6"
							></path>
						</svg>
						Add Deposit
					</button>
					<button class="btn btn-error btn-lg gap-2" onclick={() => expenseModal.showModal()}>
						<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"
							></path>
						</svg>
						Add Expense
					</button>
				</div>
			</div>
>>>>>>> f0efdbf50a0280f7efaa288d76c73642e8f96900

			<!-- Transactions Section -->
			<div class="p-8">
				<div class="mb-6 flex items-center gap-3">
					<svg
						class="text-base-content h-6 w-6"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
						></path>
					</svg>
					<h2 class="text-base-content text-2xl font-bold">Recent Transactions</h2>
				</div>

				<div class="bg-base-200 border-base-300 overflow-hidden rounded-xl border">
					<div class="overflow-x-auto">
						<table class="table-zebra table">
							<thead>
								<tr>
									<th>#</th>
									<th>Date</th>
									<th>Category</th>
									<th>Item</th>
									<th>Description</th>
									<th>Income</th>
									<th>Expense</th>
									<th>Balance</th>
								</tr>
							</thead>
							<tbody>
								<tr>
									<td>1</td>
									<td>99 Dec 2025</td>
									<td>Sports</td>
									<td>Perskindol</td>
									<td>For muscle pain</td>
									<td>-</td>
									<td class="text-error font-semibold">1000</td>
									<td class="text-error font-semibold">-1000</td>
								</tr>
								<tr>
									<td>2</td>
									<td>69 Jun 2025</td>
									<td>Parades</td>
									<td>Pom Pom</td>
									<td>For cheering props</td>
									<td>-</td>
									<td class="text-error font-semibold">500</td>
									<td class="text-error font-semibold">-1500</td>
								</tr>
								<tr>
									<td>3</td>
									<td>01 Jan 2025</td>
									<td>School</td>
									<td>-</td>
									<td>Color's budget from school</td>
									<td class="text-success font-semibold">25000</td>
									<td>-</td>
									<td class="text-success font-semibold">23500</td>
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
	<div class="modal-box bg-base-200 border-base-300 max-w-md rounded-2xl border p-8">
		<h3 class="text-primary mb-6 text-center text-2xl font-bold">Add Deposit</h3>

		<div class="space-y-4">
			<div>
				<label class="text-base-content mb-2 block text-sm font-medium">Deposit Amount</label>
				<input
					class="input input-bordered w-full"
					type="number"
					placeholder="Enter deposit amount"
					bind:value={depositAmount}
				/>
			</div>

			<div>
				<label class="text-base-content mb-2 block text-sm font-medium">Income Source</label>
				<select class="select select-bordered w-full" bind:value={depositSource}>
					<option disabled value="">Select Source</option>
					<option>School</option>
					<option>Class Budget</option>
					<option>Sponsor</option>
				</select>
			</div>

			<div>
				<label class="text-base-content mb-2 block text-sm font-medium">Date</label>
				<input type="date" class="input input-bordered w-full" />
			</div>

			<div>
				<label class="text-base-content mb-2 block text-sm font-medium">Description</label>
				<input
					class="input input-bordered w-full"
					placeholder="Enter description"
					bind:value={depositDescription}
				/>
			</div>
		</div>

		<div class="mt-8 flex gap-3">
			<button class="btn btn-success flex-1">Save</button>
			<button class="btn btn-ghost flex-1" onclick={() => depositModal.close()}>Cancel</button>
		</div>
	</div>
</dialog>

<!-- Expense Modal -->
<dialog class="modal backdrop-blur-sm" bind:this={expenseModal}>
	<div class="modal-box bg-base-200 border-base-300 max-w-md rounded-2xl border p-8">
		<h3 class="text-primary mb-6 text-center text-2xl font-bold">Add Expense</h3>

		<div class="space-y-4">
			<div>
				<label class="text-base-content mb-2 block text-sm font-medium">Expense Amount</label>
				<input
					class="input input-bordered w-full"
					type="number"
					placeholder="Enter expense amount"
					bind:value={expenseAmount}
				/>
			</div>

			<div>
				<label class="text-base-content mb-2 block text-sm font-medium">Expense Category</label>
				<select class="select select-bordered w-full" bind:value={expenseCategory}>
					<option disabled value="">Select category</option>
					<option>Sports</option>
					<option>Cheerings</option>
					<option>Parades</option>
					<option>Foods & Drinks</option>
				</select>
			</div>

			<div>
				<label class="text-base-content mb-2 block text-sm font-medium">Date</label>
				<input type="date" class="input input-bordered w-full" />
			</div>

			<div>
				<label class="text-base-content mb-2 block text-sm font-medium">Item</label>
				<input
					class="input input-bordered w-full"
					placeholder="Enter item name"
					bind:value={expenseItem}
				/>
			</div>

			<div>
				<label class="text-base-content mb-2 block text-sm font-medium">Description</label>
				<input
					class="input input-bordered w-full"
					placeholder="Enter description"
					bind:value={expenseDescription}
				/>
			</div>
		</div>

		<div class="mt-8 flex gap-3">
			<button class="btn btn-error flex-1">Save</button>
			<button class="btn btn-ghost flex-1" onclick={() => expenseModal.close()}>Cancel</button>
		</div>
	</div>
</dialog>

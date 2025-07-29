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
<h1 class="mx-4 justify-center text-center text-2xl font-bold">Finance Tracker</h1>

<div class="mx-auto my-4 flex w-full max-w-md flex-row items-center justify-center">
	<div class="flex flex-row items-center rounded-lg border-2 border-white bg-transparent px-6 py-3">
		<div class="flex flex-col">
			<span class="text-base font-bold text-white">Current</span>
			<span class="text-base font-bold text-white">Balance</span>
		</div>
		<span class="ml-4 text-xl font-bold text-white">:</span>
		<div class="stat-value ml-4 text-xl font-bold text-white">{currentBalance} Robux</div>
	</div>
</div>

<div class="my-4 flex flex-row items-center justify-center gap-8">
	<!-- Income & Expense -->
	<div class="flex flex-col gap-2">
		<div class="flex flex-row items-center">
			<span class="mr-2 inline-block h-4 w-4 rounded bg-green-600"></span>
			<span class="font-bold text-white">Income: {depositAmount} Robux</span>
		</div>
		<div class="flex flex-row items-center">
			<span class="mr-2 inline-block h-4 w-4 rounded bg-red-600"></span>
			<span class="font-bold text-white">Expense: {expenseAmount} Robux</span>
		</div>
	</div>
	<!-- Donut Chart -->
	<div>
		<svg width="120" height="120" viewBox="0 0 42 42" class="rotate-[-90deg]">
			<circle cx="21" cy="21" r="15.915" fill="none" stroke="#222" stroke-width="6" opacity="0.2" />
			<circle
				cx="21"
				cy="21"
				r="15.915"
				fill="none"
				stroke="#16a34a"
				stroke-width="6"
				stroke-dasharray={depositPercent + ' ' + (100 - depositPercent)}
				stroke-dashoffset="0"
				style="transition:stroke-dasharray 0.5s;"
			/>
			<circle
				cx="21"
				cy="21"
				r="15.915"
				fill="none"
				stroke="#dc2626"
				stroke-width="6"
				stroke-dasharray={expensePercent + ' ' + (100 - expensePercent)}
				stroke-dashoffset={-depositPercent}
				style="transition:stroke-dasharray 0.5s;"
			/>
		</svg>
	</div>
</div>

<!-- Accounting Header -->
<h1 class="mx-4 justify-center text-center text-2xl font-bold">Accounting</h1>

<!-- Button Group -->
<div class="my-2 flex flex-col items-center justify-center gap-4 lg:flex-row lg:gap-8">
	<button class="btn btn-wide btn-primary" onclick={() => depositModal.showModal()}
		>Deposit</button
	>
	<button class="btn btn-wide btn-primary" onclick={() => expenseModal.showModal()}
		>Expense</button
	>
</div>

<!-- Deposit Modal -->
<dialog class="modal" bind:this={depositModal}>
	<div class="modal-box flex flex-col items-center justify-center">
		<h3 class="mb-2 text-lg font-bold">Deposit</h3>

		<fieldset class="fieldset flex w-full flex-col items-center">
			<legend class="fieldset-legend text-center">Deposit Amount</legend>
			<input
				class="input"
				type="number"
				placeholder="Enter Deposit Amount"
				bind:value={depositAmount}
			/>
		</fieldset>

		<fieldset class="fieldset flex w-full flex-col items-center">
			<legend class="fieldset-legend text-center">Income Source</legend>
			<select class="select" bind:value={expenseCategory}>
				<option disabled value="">Select Source</option>
				<option>School</option>
				<option>Class Budget</option>
				<option>Sponsor</option>
			</select>
		</fieldset>

		<fieldset class="fieldset flex w-full flex-col items-center" style="position:relative;">
			<legend class="fieldset-legend text-center">Date</legend>
			<input type="date" class="input" />
		</fieldset>

		<fieldset class="fieldset flex w-full flex-col items-center">
			<legend class="fieldset-legend text-center">Description</legend>
			<input class="input" placeholder="Enter Description" bind:value={expenseDescription} />
		</fieldset>

		<button class="btn mt-4">Save</button>
	</div>

	<form method="dialog" class="modal-backdrop">
		<button>close</button>
	</form>
</dialog>

<!-- Expense Modal -->
<dialog class="modal" bind:this={expenseModal}>
	<div class="modal-box flex flex-col items-center justify-center">
		<h3 class="mb-2 text-lg font-bold">Expense</h3>

		<fieldset class="fieldset flex w-full flex-col items-center">
			<legend class="fieldset-legend text-center">Expense Amount</legend>
			<input
				class="input"
				type="number"
				placeholder="Enter Deposit Amount"
				bind:value={expenseAmount}
			/>
		</fieldset>

		<fieldset class="fieldset flex w-full flex-col items-center">
			<legend class="fieldset-legend text-center">Expense Category</legend>
			<select class="select" bind:value={expenseCategory}>
				<option disabled value="">Category</option>
				<option>Sports</option>
				<option>Cheerings</option>
				<option>Parades</option>
				<option>Foods & Drinks</option>
			</select>
		</fieldset>

		<fieldset class="fieldset flex w-full flex-col items-center" style="position:relative;">
			<legend class="fieldset-legend text-center">Date</legend>
			<input type="date" class="input" />
		</fieldset>

		<fieldset class="fieldset flex w-full flex-col items-center">
			<legend class="fieldset-legend text-center">Item</legend>
			<input class="input" placeholder="Enter Description" bind:value={expenseItem} />
		</fieldset>

		<fieldset class="fieldset flex w-full flex-col items-center">
			<legend class="fieldset-legend text-center">Description</legend>
			<input class="input" placeholder="Enter Description" bind:value={expenseDescription} />
		</fieldset>

		<button class="btn mt-4">Save</button>
	</div>

	<form method="dialog" class="modal-backdrop">
		<button>close</button>
	</form>
</dialog>

<!-- Transactions -->
<div class="my-2 flex flex-row items-center justify-center gap-8">
  <h1 class="mx-4 justify-center text-center text-2xl font-bold">Transactions</h1>
</div>
<div class="overflow-x-auto rounded-box border border-base-content/5 bg-base-100 m-4">
  <table class="table">
    <!-- head -->
    <thead>
      <tr>
        <th></th>
        <th>Date</th>
        <th>Category</th>
        <th>Item</th>
        <th>Description</th>
        <th>Income</th>
        <th>Expense</th>
		<th>Total</th>
      </tr>
    </thead>
    <tbody>
      <!-- row 1 -->
      <tr>
        <th>1</th>
        <td>99 Dec 2025</td>
        <td>Sports</td>
        <td>Perskindol</td>
		<td>For mucle pain</td>
		<td></td>
		<td>1000</td>
		<td>-1000</td>
      </tr>
      <!-- row 2 -->
      <tr>
        <th>2</th>
        <td>69 Jun 2025</td>
        <td>Parades</td>
        <td>Pom Pom</td>
		<td>For cheering props</td>
		<td></td>
		<td>500</td>
		<td>-1500</td>
      </tr>
      <!-- row 3 -->
      <tr>
        <th>3</th>
        <td>01 Jan 2025</td>
        <td>School</td>
        <td></td>
		<td>Color's budget from school</td>
		<td>25000</td>
		<td></td>
		<td>23500</td>
      </tr>
    </tbody>
  </table>
</div>
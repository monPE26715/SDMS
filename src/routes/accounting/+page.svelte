<script lang="ts">
	import { tablesDB } from '$lib/appwrite';
	import { t } from '$lib/i18n';
	import { user, color, session, roles } from '$lib/user';
	import { ID, Query, type Models } from 'appwrite';

	type PageState = 'loading' | 'unauthorized' | 'loaded' | 'error';
	let pageState = $state<PageState>('loading');
	let errorMessage = $state();

	let transactions = $state<Models.DefaultRow[]>([]);

	function init() {
		pageState = 'loading';

		if ($user && $session && $color) {
			tablesDB
				.listRows({
					databaseId: $color,
					tableId: 'accounting',
					queries: [Query.orderAsc('date')]
				})
				.then((i) => i.rows)
				.then((r) => {
					transactions = r;
					console.log(transactions);
				})
				.then((_) => (pageState = 'loaded'))
				.catch((e) => {
					if (new String(e).includes('not authorized')) {
						pageState = 'unauthorized';
					} else {
						pageState = 'error';
					}
				});
		} else {
			pageState = 'unauthorized';
		}
	}

	init();

	// Modal references
	let depositModal: HTMLDialogElement;
	let expenseModal: HTMLDialogElement;

	// Form data
	let depositAmount = $state(0);
	let depositSource = $state('');
	let depositDate = $state('');
	let depositDescription = $state('');

	let expenseAmount = $state(0);
	let expenseCategory = $state('');
	let expenseItem = $state('');
	let expenseDate = $state('');
	let expenseDescription = $state('');

	// Chart data
	let depositTx = $derived(
		transactions
			.filter((t) => (t.money as number) > 0)
			.reduce((sum, t) => sum + (t.money as number), 0)
	);
	let expenseTx = $derived(
		transactions
			.filter((t) => (t.money as number) < 0)
			.reduce((sum, t) => sum + Math.abs(t.money as number), 0)
	);
	let totalTx = $derived(transactions.reduce((sum, t) => sum + (Math.abs(t.money) as number), 0));
	let balance = $derived(transactions.reduce((sum, t) => sum + (t.money as number), 0));

	let depositPercent = $derived(totalTx ? (depositTx / totalTx) * 100 : 0);
	let expensePercent = $derived(totalTx ? (expenseTx / totalTx) * 100 : 0);

	function deposit() {
		if ($user && $session && $color) {
			tablesDB
				.createRow({
					databaseId: $color,
					tableId: 'accounting',
					rowId: ID.unique(),
					data: {
						date: depositDate,
						category: depositSource,
						item: 'Income',
						description: depositDescription,
						money: depositAmount
					}
				})
				.then(() => {
					depositModal.close();
					init();
				})
				.catch((e) => {
					errorMessage = e.message;
					pageState = 'error';
				});
		}
	}

	function expense() {
		if ($user && $session && $color) {
			tablesDB
				.createRow({
					databaseId: $color,
					tableId: 'accounting',
					rowId: ID.unique(),
					data: {
						date: expenseDate,
						category: expenseCategory,
						item: expenseItem,
						description: expenseDescription,
						money: -Math.abs(expenseAmount)
					}
				})
				.then(() => {
					expenseModal.close();
					init();
				})
				.catch((e) => {
					errorMessage = e.message;
					pageState = 'error';
				});
		}
	}
</script>

<!-- Loading State -->
{#if pageState === 'loading'}
	<div class="bg-base-100 flex min-h-screen items-center justify-center">
		<div class="text-center">
			<div class="loading loading-spinner loading-lg text-primary mb-4"></div>
			<h2 class="text-base-content mb-2 text-2xl font-semibold">{$t('finance.loading_title')}</h2>
			<p class="text-base-content/70">{$t('finance.loading_message')}</p>
		</div>
	</div>

	<!-- Unauthorized State -->
{:else if pageState === 'unauthorized'}
	<div class="bg-base-100 flex min-h-screen items-center justify-center">
		<div class="mx-auto max-w-md p-8 text-center">
			<div class="mb-6">
				<svg
					class="text-error mx-auto h-24 w-24"
					fill="none"
					stroke="currentColor"
					viewBox="0 0 24 24"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="1.5"
						d="M12 9v3.75m0-10.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.75c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.75h-.152c-3.196 0-6.1-1.249-8.25-3.286zm0 13.036h.008v.008H12v-.008z"
					/>
				</svg>
			</div>
			<h2 class="text-base-content mb-4 text-3xl font-bold">{$t('finance.unauthorized_title')}</h2>
			<p class="text-base-content/70 mb-6">{$t('finance.unauthorized_message')}</p>
			<div class="flex flex-col justify-center gap-3 sm:flex-row">
				<button class="btn btn-primary" onclick={() => window.history.back()}>
					{$t('actions.go_back')}
				</button>
				<button class="btn btn-ghost" onclick={init}>
					{$t('actions.retry')}
				</button>
			</div>
		</div>
	</div>

	<!-- Error State -->
{:else if pageState === 'error'}
	<div class="bg-base-100 flex min-h-screen items-center justify-center">
		<div class="mx-auto max-w-md p-8 text-center">
			<div class="mb-6">
				<svg
					class="text-warning mx-auto h-24 w-24"
					fill="none"
					stroke="currentColor"
					viewBox="0 0 24 24"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="1.5"
						d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
					/>
				</svg>
			</div>
			<h2 class="text-base-content mb-4 text-3xl font-bold">{$t('finance.error_title')}</h2>
			<p class="text-base-content/70 mb-2">{$t('finance.error_message')}</p>
			{#if errorMessage}
				<p class="text-error bg-error/10 mb-6 rounded p-3 font-mono text-sm">{errorMessage}</p>
			{:else}
				<div class="mb-6"></div>
			{/if}
			<div class="flex flex-col justify-center gap-3 sm:flex-row">
				<button class="btn btn-primary" onclick={init}>
					{$t('actions.retry')}
				</button>
				<button class="btn btn-ghost" onclick={() => window.history.back()}>
					{$t('actions.go_back')}
				</button>
			</div>
		</div>
	</div>

	<!-- Main Content - Only shown when loaded -->
{:else if pageState === 'loaded'}
	<!-- Finance Tracker -->
	<div class="bg-base-100 min-h-screen py-8">
		<div class="mx-auto max-w-6xl px-4">
			<!-- Main Content Container -->
			<div
				class="border-base-300 mb-8 overflow-hidden rounded-2xl border bg-[var(--accounting-bg)] shadow-xl"
			>
				<div class="pt-15 text-center">
					<h1 class="text-base-content mb-2 text-4xl font-bold">การเงิน "สีแดง"</h1>
				</div>
				<!-- Balance Section -->
				<div class="border-base-300 border-b p-8">
					<div class="flex flex-col gap-8 md:flex-row md:items-center md:gap-6">
						<!-- Current Balance Card -->
						<div class="border-base-300 flex-1 rounded-xl border bg-[var(--accounting-bg)] p-6">
							<div class="flex items-center justify-between">
								<div>
									<p class="text-base-content/70 text-sm font-medium">
										{$t('finance.current_balance')}
									</p>
									<p class="text-base-content mt-1 text-3xl font-bold">
										{balance}
										{$t('finance.baht')}
									</p>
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
										/>
									</svg>
								</div>
							</div>
						</div>

						<!-- Income/Expense Summary -->
						<div class="flex flex-col gap-4 md:min-w-[200px]">
							<div class="flex items-center gap-3">
								<div class="bg-success h-4 w-4 rounded-full"></div>
								<span class="text-base-content font-medium">
									{$t('finance.income')}: {depositTx}
									{$t('finance.baht')}
								</span>
							</div>
							<div class="flex items-center gap-3">
								<div class="bg-error h-4 w-4 rounded-full"></div>
								<span class="text-base-content font-medium">
									{$t('finance.expense')}: {expenseTx}
									{$t('finance.baht')}
								</span>
							</div>
						</div>

						<!-- Donut Chart -->
						<div
							class="card bg-base-300 border-base-300 flex w-full flex-shrink-0 flex-col items-center justify-center rounded-xl border p-6 md:w-auto"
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
										<p class="text-base-content/60 text-xs">{$t('finance.income')}</p>
									</div>
								</div>
							</div>
							<!-- Legend -->
							<div class="mt-4 flex justify-center gap-4">
								<div class="flex items-center gap-2">
									<div class="bg-success h-3 w-3 rounded-full"></div>
									<span class="text-base-content text-sm">{$t('finance.income')}</span>
								</div>
								<div class="flex items-center gap-2">
									<div class="bg-error h-3 w-3 rounded-full"></div>
									<span class="text-base-content text-sm">{$t('finance.expense')}</span>
								</div>
							</div>
						</div>
					</div>
				</div>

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
								/>
							</svg>
							{$t('finance.add_deposit')}
						</button>
						<button class="btn btn-error btn-lg gap-2" onclick={() => expenseModal.showModal()}>
							<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M20 12H4"
								/>
							</svg>
							{$t('finance.add_expense')}
						</button>
					</div>
				</div>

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
							/>
						</svg>
						<h2 class="text-base-content text-2xl font-bold">{$t('finance.transactions')}</h2>
					</div>

					<div class="border-base-300 overflow-hidden rounded-xl border bg-[var(--accounting-bg)]">
						<div class="overflow-x-auto">
							<table class="table-zebra table">
								<thead>
									<tr>
										<th>#</th>
										<th>{$t('table.date')}</th>
										<th>{$t('finance.category')}</th>
										<th>{$t('finance.item')}</th>
										<th>{$t('profile.description')}</th>
										<th>{$t('finance.income')}</th>
										<th>{$t('finance.expense')}</th>
										<th>{$t('finance.balance')}</th>
									</tr>
								</thead>
								<tbody>
									<!-- Keep your example rows as-is -->
									{#each transactions as { date, category, item, description, money }, i}
										<tr>
											<td>{i + 1}</td>
											<td
												>{new Date(date).toLocaleDateString('en-GB', {
													day: '2-digit',
													month: 'short',
													year: 'numeric',
													timeZone: 'UTC'
												})}</td
											>
											<td>{category}</td>
											<td>{item}</td>
											<td>{description}</td>
											<td class="text-success font-semibold">{money >= 0 ? money : ''}</td>
											<td class="text-error font-semibold">{money < 0 ? money : '-'}</td>
											<td class="font-semibold">{money}</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
					</div>
				</div>
				<!-- /Transactions -->
			</div>
		</div>
	</div>
{/if}

<!-- Deposit Modal -->
<dialog class="modal backdrop-blur-sm" bind:this={depositModal}>
	<div class="modal-box bg-base-200 border-base-300 max-w-md rounded-2xl border p-8">
		<h3 class="text-primary mb-6 text-center text-2xl font-bold">{$t('finance.add_deposit')}</h3>

		<div class="space-y-4">
			<div>
				<label class="text-base-content mb-2 block text-sm font-medium" for="deposit-amount"
					>{$t('finance.deposit_amount')}</label
				>
				<input
					id="deposit-amount"
					class="input input-bordered w-full"
					type="number"
					min="0"
					placeholder={$t('finance.enter_deposit_amount')}
					bind:value={depositAmount}
				/>
			</div>

			<div>
				<label class="text-base-content mb-2 block text-sm font-medium" for="deposit-source"
					>{$t('finance.income_source')}</label
				>
				<select
					id="deposit-source"
					class="select select-bordered w-full"
					bind:value={depositSource}
				>
					<option disabled value="">{$t('finance.select_source')}</option>
					<option>{$t('finance.school')}</option>
					<option>{$t('finance.class_budget')}</option>
					<option>{$t('finance.sponsor')}</option>
				</select>
			</div>

			<div>
				<label class="text-base-content mb-2 block text-sm font-medium" for="deposit-date"
					>{$t('table.date')}</label
				>
				<input
					id="deposit-date"
					type="date"
					class="input input-bordered w-full"
					bind:value={depositDate}
				/>
			</div>

			<div>
				<label class="text-base-content mb-2 block text-sm font-medium" for="deposit-description"
					>{$t('profile.description')}</label
				>
				<input
					id="deposit-description"
					class="input input-bordered w-full"
					placeholder={$t('finance.enter_description')}
					bind:value={depositDescription}
				/>
			</div>
		</div>

		<div class="mt-8 flex gap-3">
			<button class="btn btn-success flex-1" onclick={deposit}>{$t('actions.save')}</button>
			<button class="btn btn-ghost flex-1" onclick={() => depositModal.close()}
				>{$t('actions.cancel')}</button
			>
		</div>
	</div>
</dialog>

<!-- Expense Modal -->
<dialog class="modal backdrop-blur-sm" bind:this={expenseModal}>
	<div class="modal-box bg-base-200 border-base-300 max-w-md rounded-2xl border p-8">
		<h3 class="text-primary mb-6 text-center text-2xl font-bold">{$t('finance.add_expense')}</h3>

		<div class="space-y-4">
			<div>
				<label class="text-base-content mb-2 block text-sm font-medium" for="expense-amount"
					>{$t('finance.expense_amount')}</label
				>
				<input
					id="expense-amount"
					class="input input-bordered w-full"
					type="number"
					min="0"
					placeholder={$t('finance.enter_expense_amount')}
					bind:value={expenseAmount}
				/>
			</div>

			<div>
				<label class="text-base-content mb-2 block text-sm font-medium" for="expense-category"
					>{$t('finance.expense_category')}</label
				>
				<select
					id="expense-category"
					class="select select-bordered w-full"
					bind:value={expenseCategory}
				>
					<option disabled value="">{$t('finance.select_category')}</option>
					<option>{$t('categories.sports')}</option>
					<option>{$t('categories.cheering')}</option>
					<option>{$t('categories.parades')}</option>
					<option>{$t('finance.foods_drinks')}</option>
				</select>
			</div>

			<div>
				<label class="text-base-content mb-2 block text-sm font-medium" for="expense-date"
					>{$t('table.date')}</label
				>
				<input
					id="expense-date"
					type="date"
					bind:value={expenseDate}
					class="input input-bordered w-full"
				/>
			</div>

			<div>
				<label class="text-base-content mb-2 block text-sm font-medium" for="expense-item"
					>{$t('finance.item')}</label
				>
				<input
					id="expense-item"
					class="input input-bordered w-full"
					placeholder={$t('finance.enter_item')}
					bind:value={expenseItem}
				/>
			</div>

			<div>
				<label class="text-base-content mb-2 block text-sm font-medium" for="expense-description"
					>{$t('profile.description')}</label
				>
				<input
					id="expense-description"
					class="input input-bordered w-full"
					placeholder={$t('finance.enter_description')}
					bind:value={expenseDescription}
				/>
			</div>
		</div>

		<div class="mt-8 flex gap-3">
			<button class="btn btn-error flex-1" onclick={expense}>{$t('actions.save')}</button>
			<button class="btn btn-ghost flex-1" onclick={() => expenseModal.close()}
				>{$t('actions.cancel')}</button
			>
		</div>
	</div>
</dialog>

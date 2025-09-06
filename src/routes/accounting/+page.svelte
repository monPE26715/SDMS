<script lang="ts">
  import { t } from '../../i18n';

  let depositModal: HTMLDialogElement;
  let expenseModal: HTMLDialogElement;

  let depositAmount = $state(20);
  let depositSource = $state('');
  let depositDescription = $state('');

  let expenseAmount = $state(10);
  let expenseCategory = $state('');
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
<div class="min-h-screen bg-base-100 py-8">
  <div class="max-w-6xl mx-auto px-4">
    <!-- Main Content Container -->
    <div class="bg-base-200 rounded-2xl shadow-xl overflow-hidden border border-base-300 mb-8">
      <!-- Balance Section -->
      <div class="p-8 border-b border-base-300">
        <div class="flex flex-col gap-8 md:flex-row md:items-center md:gap-6">
          <!-- Current Balance Card -->
          <div class="bg-base-300 rounded-xl p-6 border border-base-300 flex-1">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-base-content/70 text-sm font-medium">{$t('finance.current_balance')}</p>
                <p class="text-3xl font-bold text-base-content mt-1">
                  {currentBalance} {$t('finance.baht')}
                </p>
              </div>
              <div class="bg-primary p-3 rounded-full">
                <svg class="w-6 h-6 text-primary-content" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
            </div>
          </div>

          <!-- Income/Expense Summary -->
          <div class="flex flex-col gap-4 md:min-w-[200px]">
            <div class="flex items-center gap-3">
              <div class="w-4 h-4 bg-success rounded-full"></div>
              <span class="text-base-content font-medium">
                {$t('finance.income')}: {depositAmount} {$t('finance.baht')}
              </span>
            </div>
            <div class="flex items-center gap-3">
              <div class="w-4 h-4 bg-error rounded-full"></div>
              <span class="text-base-content font-medium">
                {$t('finance.expense')}: {expenseAmount} {$t('finance.baht')}
              </span>
            </div>
          </div>

          <!-- Donut Chart -->
          <div
            class="card bg-base-300 p-6 rounded-xl border border-base-300 flex-shrink-0 flex flex-col justify-center items-center w-full md:w-auto">
            <div class="relative">
              <svg width="180" height="180" viewBox="0 0 42 42" class="rotate-[-90deg]">
                <!-- Background circle -->
                <circle cx="21" cy="21" r="15.915" fill="none" stroke="oklch(var(--b3) / 0.2)" stroke-width="4" />
                <!-- Income circle -->
                <circle cx="21" cy="21" r="15.915" fill="none" stroke="oklch(var(--su))" stroke-width="4"
                  stroke-dasharray={depositPercent + ' ' + (100 - depositPercent)} stroke-dashoffset="0"
                  style="transition:stroke-dasharray 0.5s;" class="stroke-success" />
                <!-- Expense circle -->
                <circle cx="21" cy="21" r="15.915" fill="none" stroke="oklch(var(--er))" stroke-width="4"
                  stroke-dasharray={expensePercent + ' ' + (100 - expensePercent)} stroke-dashoffset={-depositPercent}
                  style="transition:stroke-dasharray 0.5s;" class="stroke-error" />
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
            <div class="flex justify-center gap-4 mt-4">
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 bg-success rounded-full"></div>
                <span class="text-base-content text-sm">{$t('finance.income')}</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 bg-error rounded-full"></div>
                <span class="text-base-content text-sm">{$t('finance.expense')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="p-8 border-b border-base-300">
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <button class="btn btn-success btn-lg gap-2" onclick={() => depositModal.showModal()}>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            {$t('finance.add_deposit')}
          </button>
          <button class="btn btn-error btn-lg gap-2" onclick={() => expenseModal.showModal()}>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />
            </svg>
            {$t('finance.add_expense')}
          </button>
        </div>
      </div>

      <!-- Transactions Section -->
      <div class="p-8">
        <div class="flex items-center gap-3 mb-6">
          <svg class="w-6 h-6 text-base-content" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <h2 class="text-2xl font-bold text-base-content">{$t('finance.transactions')}</h2>
        </div>

        <div class="bg-base-200 rounded-xl border border-base-300 overflow-hidden">
          <div class="overflow-x-auto">
            <table class="table table-zebra">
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
      <!-- /Transactions -->
    </div>
  </div>
</div>

<!-- Deposit Modal -->
<dialog class="modal backdrop-blur-sm" bind:this={depositModal}>
  <div class="modal-box bg-base-200 border border-base-300 rounded-2xl p-8 max-w-md">
    <h3 class="text-2xl font-bold text-primary mb-6 text-center">{$t('finance.add_deposit')}</h3>

    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-base-content mb-2">{$t('finance.deposit_amount')}</label>
        <input
          class="input input-bordered w-full"
          type="number"
          placeholder={$t('finance.enter_deposit_amount')}
          bind:value={depositAmount}
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-base-content mb-2">{$t('finance.income_source')}</label>
        <select class="select select-bordered w-full" bind:value={depositSource}>
          <option disabled value="">{ $t('finance.select_source') }</option>
          <option>{$t('finance.school')}</option>
          <option>{$t('finance.class_budget')}</option>
          <option>{$t('finance.sponsor')}</option>
        </select>
      </div>

      <div>
        <label class="block text-sm font-medium text-base-content mb-2">{$t('table.date')}</label>
        <input type="date" class="input input-bordered w-full" />
      </div>

      <div>
        <label class="block text-sm font-medium text-base-content mb-2">{$t('profile.description')}</label>
        <input class="input input-bordered w-full" placeholder={$t('finance.enter_description')} bind:value={depositDescription} />
      </div>
    </div>

    <div class="flex gap-3 mt-8">
      <button class="btn btn-success flex-1">{$t('actions.save')}</button>
      <button class="btn btn-ghost flex-1" onclick={() => depositModal.close()}>{$t('actions.cancel')}</button>
    </div>
  </div>
</dialog>

<!-- Expense Modal -->
<dialog class="modal backdrop-blur-sm" bind:this={expenseModal}>
  <div class="modal-box bg-base-200 border border-base-300 rounded-2xl p-8 max-w-md">
    <h3 class="text-2xl font-bold text-primary mb-6 text-center">{$t('finance.add_expense')}</h3>

    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-base-content mb-2">{$t('finance.expense_amount')}</label>
        <input
          class="input input-bordered w-full"
          type="number"
          placeholder={$t('finance.enter_expense_amount')}
          bind:value={expenseAmount}
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-base-content mb-2">{$t('finance.expense_category')}</label>
        <select class="select select-bordered w-full" bind:value={expenseCategory}>
          <option disabled value="">{ $t('finance.select_category') }</option>
          <option>{$t('categories.sports')}</option>
          <option>{$t('categories.cheering')}</option>
          <option>{$t('categories.parades')}</option>
          <option>{$t('finance.foods_drinks')}</option>
        </select>
      </div>

      <div>
        <label class="block text-sm font-medium text-base-content mb-2">{$t('table.date')}</label>
        <input type="date" class="input input-bordered w-full" />
      </div>

      <div>
        <label class="block text-sm font-medium text-base-content mb-2">{$t('finance.item')}</label>
        <input class="input input-bordered w-full" placeholder={$t('finance.enter_item')} bind:value={expenseItem} />
      </div>

      <div>
        <label class="block text-sm font-medium text-base-content mb-2">{$t('profile.description')}</label>
        <input class="input input-bordered w-full" placeholder={$t('finance.enter_description')} bind:value={expenseDescription} />
      </div>
    </div>

    <div class="flex gap-3 mt-8">
      <button class="btn btn-error flex-1">{$t('actions.save')}</button>
      <button class="btn btn-ghost flex-1" onclick={() => expenseModal.close()}>{$t('actions.cancel')}</button>
    </div>
  </div>
</dialog>

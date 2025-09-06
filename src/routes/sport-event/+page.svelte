<script lang="ts">
  import { t } from '../../i18n'; // t is a Svelte store whose value is a (key)=>string fn

  type Tab = 'OV' | 'FB' | 'BB' | 'BB3' | 'VB' | 'SB' | 'TT' | 'PQ' | 'RN' | 'ES' | 'BM' | 'SPTK';
  let activeTab: Tab = 'OV';

  function tabBtnClass(tab: Tab) {
    const base =
      'px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap';
    const on =
      'bg-primary text-primary-content shadow-md transform scale-105';
    const off =
      'text-base-content/70 hover:text-base-content hover:bg-base-200 hover:shadow-sm';
    return `${base} ${activeTab === tab ? on : off}`;
  }
</script>

<div class="min-h-screen py-8 bg-main bg-base-100 text-base-content">
  <div class="max-w-6xl mx-auto px-4">
    <div class="rounded-2xl shadow-xl overflow-hidden border border-base-300 bg-base-200">
      <!-- Tabs -->
      <div class="px-6 py-4 border-b border-base-300 bg-tab bg-base-300">
        <div class="overflow-x-auto">
          <div class="flex gap-1 min-w-max">
            <button class={tabBtnClass('OV')} onclick={() => (activeTab = 'OV')}>
              {$t('schedule.overall_title')}
            </button>
            <button class={tabBtnClass('FB')} onclick={() => (activeTab = 'FB')}>
              {$t('schedule.football')}
            </button>
            <button class={tabBtnClass('BB')} onclick={() => (activeTab = 'BB')}>
              {$t('schedule.basketball')}
            </button>
            <button class={tabBtnClass('BB3')} onclick={() => (activeTab = 'BB3')}>
              {$t('schedule.basketball_3x3')}
            </button>
            <button class={tabBtnClass('VB')} onclick={() => (activeTab = 'VB')}>
              {$t('schedule.volleyball')}
            </button>
            <button class={tabBtnClass('SB')} onclick={() => (activeTab = 'SB')}>
              {$t('schedule.chairball')}
            </button>
            <button class={tabBtnClass('TT')} onclick={() => (activeTab = 'TT')}>
              {$t('schedule.table_tennis')}
            </button>
            <button class={tabBtnClass('PQ')} onclick={() => (activeTab = 'PQ')}>
              {$t('schedule.petanque')}
            </button>
            <button class={tabBtnClass('RN')} onclick={() => (activeTab = 'RN')}>
              {$t('schedule.running')}
            </button>
            <button class={tabBtnClass('ES')} onclick={() => (activeTab = 'ES')}>
              {$t('schedule.e_sport')}
            </button>
            <button class={tabBtnClass('BM')} onclick={() => (activeTab = 'BM')}>
              {$t('schedule.badminton')}
            </button>
            <button class={tabBtnClass('SPTK')} onclick={() => (activeTab = 'SPTK')}>
              {$t('schedule.sepak_takraw')}
            </button>
          </div>
        </div>
      </div>

      <div class="p-8 bg-base-200">
        {#if activeTab === 'OV'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold mb-2">{$t('schedule.overall_title')}</h2>
          </div>
          <div class="rounded-xl border border-base-300 overflow-hidden bg-base-200">
            <div class="overflow-x-auto">
              <table class="w-full bg-main table">
                <thead class="bg-tab bg-base-300">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">
                      {$t('schedule.day')}
                    </th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">
                      {$t('schedule.date')}
                    </th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">
                      {$t('schedule.football')}
                    </th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">
                      {$t('schedule.basketball')}
                    </th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">
                      {$t('schedule.basketball_3x3')}
                    </th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">
                      {$t('schedule.volleyball')}
                    </th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">
                      {$t('schedule.chairball')}
                    </th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">
                      {$t('schedule.table_tennis')}
                    </th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">
                      {$t('schedule.petanque')}
                    </th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">
                      {$t('schedule.running')}
                    </th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">
                      {$t('schedule.e_sport')}
                    </th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">
                      {$t('schedule.badminton')}
                    </th>
                    <th class="px-6 py-4 text-center text-xs font-medium text-base-content/70 uppercase tracking-wider">
                      {$t('schedule.sepak_takraw')}
                    </th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-base-300">
                  <tr class="transition-colors hover:bg-base-300">
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">{$t('days.monday')}</td>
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
                    <!-- … keep the rest of your cells as needed … -->
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        {/if}

        <!-- Example of other tabs (headings literal or add keys later) -->
        {#if activeTab === 'FB'}
          <div class="text-center mb-6">
            <h2 class="text-3xl font-bold mb-2">{$t('schedule.football')} — Schedule</h2>
          </div>
          <div class="rounded-xl border border-base-300 overflow-hidden bg-base-200">
            <div class="overflow-x-auto">
              <table class="w-full table">
                <thead class="bg-base-300">
                  <tr>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">{$t('schedule.day')}</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Time</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Match</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Field</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Score</th>
                    <th class="px-6 py-4 text-left text-xs font-medium text-base-content/70 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-base-300">
                  <tr class="hover:bg-base-300">
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">{$t('days.monday')}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">09:00</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">Team A vs Team B</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">Field 1</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">2 - 1</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-success">{$t('status.finished')}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        {/if}

        <!-- Repeat the same structure for BB, BB3, VB, SB, TT, PQ, RN, ES, BM, SPTK -->
      </div>
    </div>
  </div>
</div>

<script lang="ts">
	import { t } from '$lib/i18n'; // t is a Svelte store whose value is a (key)=>string fn
	import { page } from '$app/stores';

	type Tab = 'OV' | 'FB' | 'BB' | 'BB3' | 'VB' | 'SB' | 'TT' | 'PQ' | 'RN' | 'ES' | 'BM' | 'SPTK';
	let activeTab: Tab = 'OV';

	function tabBtnClass(tab: Tab) {
		const base =
			'px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap';
		const on = 'bg-primary text-primary-content shadow-md transform scale-105';
		const off = 'text-base-content/70 hover:text-base-content hover:bg-base-200 hover:shadow-sm';
		return `${base} ${activeTab === tab ? on : off}`;
	}
</script>

<div class="bg-main bg-base-100 text-base-content min-h-screen py-8">
	<div class="mx-auto max-w-6xl px-4">
		<!-- Navigation Buttons -->
		<div class="mb-6 flex justify-center gap-4">
			<a
				href="/event"
				class="btn {$page.url.pathname === '/event'
					? 'btn-primary'
					: 'btn-outline btn-primary'} rounded-lg px-6 py-2"
			>
				{$t('nav.event_calendar')}
			</a>
			<a
				href="/sport-event"
				class="btn {$page.url.pathname === '/sport-event'
					? 'btn-primary'
					: 'btn-outline btn-primary'} rounded-lg px-6 py-2"
			>
				{$t('nav.sport_schedule')}
			</a>
		</div>

		<div class="border-base-300 bg-base-200 overflow-hidden rounded-2xl border shadow-xl">
			<!-- Tabs -->
			<div class="border-base-300 bg-tab bg-base-300 border-b px-6 py-4">
				<div class="overflow-x-auto">
					<div class="flex min-w-max gap-1">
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

			<div class="bg-base-200 p-8">
				{#if activeTab === 'OV'}
					<div class="mb-6 text-center">
						<h2 class="mb-2 text-3xl font-bold">{$t('schedule.overall_title')}</h2>
					</div>
					<div class="border-base-300 bg-base-200 overflow-hidden rounded-xl border">
						<div class="overflow-x-auto">
							<table class="bg-main table w-full">
								<thead class="bg-tab bg-base-300">
									<tr>
										<th
											class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
										>
											{$t('schedule.day')}
										</th>
										<th
											class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
										>
											{$t('schedule.date')}
										</th>
										<th
											class="text-base-content/70 px-6 py-4 text-center text-xs font-medium tracking-wider uppercase"
										>
											{$t('schedule.football')}
										</th>
										<th
											class="text-base-content/70 px-6 py-4 text-center text-xs font-medium tracking-wider uppercase"
										>
											{$t('schedule.basketball')}
										</th>
										<th
											class="text-base-content/70 px-6 py-4 text-center text-xs font-medium tracking-wider uppercase"
										>
											{$t('schedule.basketball_3x3')}
										</th>
										<th
											class="text-base-content/70 px-6 py-4 text-center text-xs font-medium tracking-wider uppercase"
										>
											{$t('schedule.volleyball')}
										</th>
										<th
											class="text-base-content/70 px-6 py-4 text-center text-xs font-medium tracking-wider uppercase"
										>
											{$t('schedule.chairball')}
										</th>
										<th
											class="text-base-content/70 px-6 py-4 text-center text-xs font-medium tracking-wider uppercase"
										>
											{$t('schedule.table_tennis')}
										</th>
										<th
											class="text-base-content/70 px-6 py-4 text-center text-xs font-medium tracking-wider uppercase"
										>
											{$t('schedule.petanque')}
										</th>
										<th
											class="text-base-content/70 px-6 py-4 text-center text-xs font-medium tracking-wider uppercase"
										>
											{$t('schedule.running')}
										</th>
										<th
											class="text-base-content/70 px-6 py-4 text-center text-xs font-medium tracking-wider uppercase"
										>
											{$t('schedule.e_sport')}
										</th>
										<th
											class="text-base-content/70 px-6 py-4 text-center text-xs font-medium tracking-wider uppercase"
										>
											{$t('schedule.badminton')}
										</th>
										<th
											class="text-base-content/70 px-6 py-4 text-center text-xs font-medium tracking-wider uppercase"
										>
											{$t('schedule.sepak_takraw')}
										</th>
									</tr>
								</thead>
								<tbody class="divide-base-300 divide-y">
									<tr class="hover:bg-base-300 transition-colors">
										<td class="px-6 py-4 text-sm font-medium whitespace-nowrap"
											>{$t('days.monday')}</td
										>
										<td class="px-6 py-4 text-sm font-medium whitespace-nowrap">26 June 2025</td>
										<td class="px-6 py-4 text-center whitespace-nowrap">
											<span class="text-success inline-flex h-6 w-6 items-center justify-center">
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
											<span
												class="text-base-content/40 inline-flex h-6 w-6 items-center justify-center"
											>
												<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
													<path
														fill-rule="evenodd"
														d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
														clip-rule="evenodd"
													></path>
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
					<div class="mb-6 text-center">
						<h2 class="mb-2 text-3xl font-bold">{$t('schedule.football')} — Schedule</h2>
					</div>
					<div class="border-base-300 bg-base-200 overflow-hidden rounded-xl border">
						<div class="overflow-x-auto">
							<table class="table w-full">
								<thead class="bg-base-300">
									<tr>
										<th
											class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
											>{$t('schedule.day')}</th
										>
										<th
											class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
											>Time</th
										>
										<th
											class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
											>Match</th
										>
										<th
											class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
											>Field</th
										>
										<th
											class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
											>Score</th
										>
										<th
											class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
											>Status</th
										>
									</tr>
								</thead>
								<tbody class="divide-base-300 divide-y">
									<tr class="hover:bg-base-300">
										<td class="px-6 py-4 text-sm font-medium whitespace-nowrap"
											>{$t('days.monday')}</td
										>
										<td class="px-6 py-4 text-sm font-medium whitespace-nowrap">09:00</td>
										<td class="px-6 py-4 text-sm font-medium whitespace-nowrap">Team A vs Team B</td
										>
										<td class="px-6 py-4 text-sm font-medium whitespace-nowrap">Field 1</td>
										<td class="px-6 py-4 text-sm font-medium whitespace-nowrap">2 - 1</td>
										<td class="text-success px-6 py-4 text-sm font-medium whitespace-nowrap"
											>{$t('status.finished')}</td
										>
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

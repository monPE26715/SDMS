<script lang="ts">
	import { t } from '$lib/i18n'; // t is a Svelte store whose value is a (key)=>string fn
	import { page } from '$app/stores';
	import type { PageData } from './$types';

	const { data }: { data: PageData } = $props();
	
	// Get sports from database
	const sports = data.sports || [];
	
	// Create dynamic tab type based on sports from database
	let activeTab = $state<string>('OV');

	function tabBtnClass(tab: string) {
		const base =
			'px-3 py-2 font-medium text-xs rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap';
		const on = 'bg-primary text-primary-content shadow-md transform scale-105';
		const off = 'text-base-content/70 hover:text-base-content hover:bg-base-200 hover:shadow-sm';
		return `${base} ${activeTab === tab ? on : off}`;
	}
	
	// Helper function to get sport by ID
	function getSportName(sportId: string) {
		return sports.find((s: any) => s.sport_id === sportId);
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
						<!-- Overall Tab -->
						<button class={tabBtnClass('OV')} onclick={() => (activeTab = 'OV')}>
							วันนี้มีกีฬาอะไรแข่งบ้าง
						</button>
						<!-- Dynamic Sport Tabs -->
						{#each sports as sport}
							<button class={tabBtnClass(sport.sport_id)} onclick={() => (activeTab = sport.sport_id)}>
								{sport.thai_name}
							</button>
						{/each}
					</div>
				</div>
			</div>

			<div class="bg-base-200 p-8">
				{#if activeTab === 'OV'}
					<div class="mb-6 text-center">
						<h2 class="mb-2 text-3xl font-bold">วันนี้มีกีฬาอะไรแข่งบ้าง</h2>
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
										<!-- Dynamic sport columns -->
										{#each sports as sport}
											<th
												class="text-base-content/70 px-6 py-4 text-center text-xs font-medium tracking-wider uppercase"
											>
												{sport.thai_name}
											</th>
										{/each}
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

				<!-- Dynamic sport tabs -->
				{#each sports as sport}
					{#if activeTab === sport.sport_id}
						<div class="mb-6 text-center">
							<h2 class="mb-2 text-3xl font-bold">{sport.thai_name} — Schedule</h2>
						</div>
						<div class="border-base-300 bg-base-200 overflow-hidden rounded-xl border">
							<div class="overflow-x-auto">
								<table class="table w-full">
									<thead class="bg-base-300">
										<tr>
											<th
												class="text-base-content/70 px-4 py-4 text-center text-xs font-medium tracking-wider uppercase"
												>วันที่</th
											>
											<th
												class="text-base-content/70 px-4 py-4 text-center text-xs font-medium tracking-wider uppercase"
												>คู่ที่</th
											>
											<th
												class="text-base-content/70 px-4 py-4 text-center text-xs font-medium tracking-wider uppercase"
												>เวลา</th
											>
											<th
												class="text-base-content/70 px-4 py-4 text-center text-xs font-medium tracking-wider uppercase"
												>ประเภท</th
											>
											<th
												class="text-base-content/70 px-4 py-4 text-center text-xs font-medium tracking-wider uppercase"
												>รอบ</th
											>
											<th
												class="text-base-content/70 px-4 py-4 text-center text-xs font-medium tracking-wider uppercase"
												>สาย</th
											>
											<th
												class="text-base-content/70 px-4 py-4 text-center text-xs font-medium tracking-wider uppercase"
												>การแข่งขัน</th
											>
											<th
												class="text-base-content/70 px-4 py-4 text-center text-xs font-medium tracking-wider uppercase"
												>คะแนน</th
											>
										</tr>
									</thead>
									<tbody class="divide-base-300 divide-y">
										<tr class="hover:bg-base-300">
											<td class="px-4 py-4 text-sm font-medium text-center">จันทร์ 26 มิถุนายน 2568</td>
											<td class="px-4 py-4 text-sm font-medium text-center">1</td>
											<td class="px-4 py-4 text-sm font-medium text-center">09:00</td>
											<td class="px-4 py-4 text-sm font-medium text-center">ชาย</td>
											<td class="px-4 py-4 text-sm font-medium text-center">รอบแรก</td>
											<td class="px-4 py-4 text-sm font-medium text-center">A</td>
											<td class="px-4 py-4 text-sm font-medium">
												<div class="flex items-center gap-2 justify-center">
													<div class="flex items-center gap-1">
														<div class="w-6 h-6 rounded-full bg-purple-500 border-2 border-purple-700"></div>
														<span>ม่วง</span>
													</div>
													<span class="font-bold">VS</span>
													<div class="flex items-center gap-1">
														<span>แดง</span>
														<div class="w-6 h-6 rounded-full bg-red-500 border-2 border-red-700"></div>
													</div>
												</div>
											</td>
											<td class="px-4 py-4 text-sm font-medium text-center">- : -</td>
										</tr>
									</tbody>
								</table>
							</div>
						</div>
					{/if}
				{/each}
			</div>
		</div>
	</div>
</div>

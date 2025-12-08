<script lang="ts">
	import { t } from '../../../lib/i18n'; // t is a Svelte store whose value is a (key)=>string fn
	import { page } from '$app/stores';
	import type { PageData } from './$types';

	const { data }: { data: PageData } = $props();

	// Get sports from database
	const sports = data.sports || [];

	// Get matchmaking schedules
	const allMatchmaking = data.matchmaking || [];

	// Create dynamic tab type based on sports from database
	let activeTab = $state<string>('OV');

	// Highlight filter state
	let highlightColor = $state<string>('');

	function tabBtnClass(tab: string) {
		const base =
			'px-6 py-3 font-medium text-base rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap';
		const on = 'bg-primary text-primary-content shadow-md transform scale-105';
		const off = 'text-base-content/70 hover:text-base-content hover:bg-base-200 hover:shadow-sm';
		return `${base} ${activeTab === tab ? on : off}`;
	}

	// Helper function to get sport by ID
	function getSportName(sportId: string) {
		return sports.find((s: any) => s.sport_id === sportId);
	}

	// Get all unique dates from matchmaking data (only online schedules)
	function getAllUniqueDates() {
		const onlineSchedules = allMatchmaking.filter((m: any) => m.online === true);
		const dates = new Set(onlineSchedules.map((m: any) => m.date));
		return Array.from(dates).sort((a, b) => {
			const dateA = parseDateFromThai(a);
			const dateB = parseDateFromThai(b);
			return dateA.getTime() - dateB.getTime();
		});
	}

	// Check if a sport has a match on a specific date
	function hasSportOnDate(sportId: string, date: string): boolean {
		return allMatchmaking.some(
			(m: any) => m.sport === sportId && m.date === date && m.online === true
		);
	}

	// Parse Thai date string to Date object for proper sorting
	function parseDateFromThai(dateStr: string): Date {
		if (!dateStr) return new Date(0);

		const thaiMonths: Record<string, number> = {
			มกราคม: 0,
			กุมภาพันธ์: 1,
			มีนาคม: 2,
			เมษายน: 3,
			พฤษภาคม: 4,
			มิถุนายน: 5,
			กรกฎาคม: 6,
			สิงหาคม: 7,
			กันยายน: 8,
			ตุลาคม: 9,
			พฤศจิกายน: 10,
			ธันวาคม: 11
		};

		const parts = dateStr.trim().split(' ');
		if (parts.length !== 3) return new Date(0);

		const day = parseInt(parts[0]);
		const month = thaiMonths[parts[1]];
		const buddhistYear = parseInt(parts[2]);
		const christianYear = buddhistYear - 543;

		if (isNaN(day) || month === undefined || isNaN(christianYear)) {
			return new Date(0);
		}

		return new Date(christianYear, month, day);
	}

	// Filter matchmaking schedules by sport and online status
	function getMatchmakingForSport(sportId: string) {
		return allMatchmaking
			.filter((m: any) => m.sport === sportId && m.online === true)
			.sort((a: any, b: any) => {
				// Sort by date, then by time
				const dateA = parseDateFromThai(a.date);
				const dateB = parseDateFromThai(b.date);
				const dateCompare = dateA.getTime() - dateB.getTime();
				if (dateCompare !== 0) return dateCompare;
				return a.time.localeCompare(b.time);
			});
	}

	// Check if a row should be highlighted based on selected color
	function shouldHighlightRow(schedule: any): boolean {
		if (!highlightColor) return false;
		return schedule.team1 === highlightColor || schedule.team2 === highlightColor;
	}

	// Get highlight class for a row
	function getHighlightClass(schedule: any): string {
		if (!shouldHighlightRow(schedule)) return '';

		const colorMap: Record<string, string> = {
			แดง: 'bg-red-100 dark:bg-red-900/30',
			เหลือง: 'bg-yellow-100 dark:bg-yellow-900/30',
			เขียว: 'bg-green-100 dark:bg-green-900/30',
			น้ำเงิน: 'bg-blue-100 dark:bg-blue-900/30',
			ชมพู: 'bg-pink-100 dark:bg-pink-900/30',
			ม่วง: 'bg-purple-100 dark:bg-purple-900/30'
		};

		return colorMap[highlightColor] || '';
	}

	// Color options for team display
	const colorOptions: Record<string, { bgClass: string; borderClass: string }> = {
		แดง: { bgClass: 'bg-red-500', borderClass: 'border-red-700' },
		เหลือง: { bgClass: 'bg-yellow-500', borderClass: 'border-yellow-700' },
		เขียว: { bgClass: 'bg-green-500', borderClass: 'border-green-700' },
		น้ำเงิน: { bgClass: 'bg-blue-500', borderClass: 'border-blue-700' },
		ชมพู: { bgClass: 'bg-pink-500', borderClass: 'border-pink-700' },
		ม่วง: { bgClass: 'bg-purple-500', borderClass: 'border-purple-700' }
	};

	// Helper to get color classes
	function getColorClass(colorName: string) {
		return colorOptions[colorName] || { bgClass: 'bg-gray-500', borderClass: 'border-gray-700' };
	}

	// Helper function to check if date should be displayed (first occurrence or different from previous)
	function shouldDisplayDate(schedules: any[], index: number): boolean {
		if (index === 0) return true;
		return schedules[index].date !== schedules[index - 1].date;
	}

	// Helper function to count consecutive rows with same date
	function countSameDate(schedules: any[], index: number): number {
		if (!schedules[index].date) return 1;

		let count = 1;
		const currentDate = schedules[index].date;

		// Count forward
		for (let i = index + 1; i < schedules.length; i++) {
			if (schedules[i].date === currentDate) {
				count++;
			} else {
				break;
			}
		}

		return count;
	}

	// Helper function to get date group index for alternating backgrounds
	function getDateGroupIndexForDisplay(schedules: any[], index: number): number {
		let groupIndex = 0;
		let currentDate = '';

		for (let i = 0; i < index; i++) {
			if (schedules[i].date !== currentDate) {
				currentDate = schedules[i].date;
				groupIndex++;
			}
		}

		return groupIndex;
	}

	// Helper function to get alternating background class
	function getDateGroupClassForDisplay(schedules: any[], index: number): string {
		const groupIndex = getDateGroupIndexForDisplay(schedules, index);
		return groupIndex % 2 === 0 ? '' : 'bg-base-200/50';
	}

	// Get color indicator for dropdown
	function getColorIndicator(colorName: string): string {
		const colorMap: Record<string, string> = {
			แดง: '#ef4444',
			เหลือง: '#eab308',
			เขียว: '#22c55e',
			น้ำเงิน: '#3b82f6',
			ชมพู: '#ec4899',
			ม่วง: '#a855f7'
		};
		return colorMap[colorName] || '';
	}

	// Get Thai day name from date string (extract from the beginning if it exists)
	function getThaiDayName(dateStr: string): string {
		const dayNames = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];

		// Check if date string starts with a day name
		for (const dayName of dayNames) {
			if (dateStr.trim().startsWith(dayName)) {
				return dayName;
			}
		}

		// If no day name found at the beginning, calculate it from the date
		const date = parseDateFromThai(dateStr);
		return dayNames[date.getDay()];
	}

	// Extract date without day name (only day, month, year)
	function getDateWithoutDayName(dateStr: string): string {
		// Remove day name prefix if it exists (e.g., "พฤหัสบดี 4 พฤศจิกายน 68" -> "4 พฤศจิกายน 68")
		const dayNames = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
		let result = dateStr.trim();

		for (const dayName of dayNames) {
			if (result.startsWith(dayName)) {
				result = result.substring(dayName.length).trim();
				break;
			}
		}

		return result;
	}
</script>

<div class="bg-main bg-base-100 text-base-content min-h-screen py-8">
	<div class="mx-auto max-w-6xl px-4">
		<!-- Navigation Buttons -->
		<div class="mb-6 flex justify-center gap-4">
			<!-- <a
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
			</a> -->
		</div>

		<div class="border-base-300 bg-base-200 overflow-hidden rounded-2xl border shadow-xl">
			<!-- Tabs -->
			<div class="border-base-300 bg-tab bg-base-300 border-b px-6 py-4">
				<div class="overflow-x-auto">
					<div class="flex min-w-max gap-1">
						<!-- Overall Tab -->
						<button class={tabBtnClass('OV')} onclick={() => (activeTab = 'OV')}>
							✨ วันนี้มีกีฬาอะไรแข่งบ้าง
						</button>
						<!-- Dynamic Sport Tabs -->
						{#each sports as sport}
							<button
								class={tabBtnClass(sport.sport_id)}
								onclick={() => (activeTab = sport.sport_id)}
							>
								{sport.thai_name}
							</button>
						{/each}
					</div>
				</div>
			</div>

			<div class="bg-base-200 p-8">
				{#if activeTab === 'OV'}
					{@const uniqueDates = getAllUniqueDates()}
					<div class="mb-6 text-center">
						<h2 class="mb-2 text-3xl font-bold">✨ วันนี้มีกีฬาอะไรแข่งบ้าง ✨</h2>
					</div>
					<div
						class="overview-table-container border-base-300 bg-base-200 overflow-hidden rounded-xl border"
					>
						<div class="overflow-x-auto">
							<table class="bg-main table w-full">
								<thead class="bg-tab bg-base-300">
									<tr>
										<th
											class="text-base-content/70 px-6 py-4 text-left text-xs font-medium tracking-wider uppercase"
										>
											วันที่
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
									{#if uniqueDates.length === 0}
										<tr>
											<td
												colspan={1 + sports.length}
												class="text-base-content/60 px-6 py-8 text-center"
											>
												ยังไม่มีตารางการแข่งขัน
											</td>
										</tr>
									{:else}
										{#each uniqueDates as date}
											<tr class="hover:bg-base-300 transition-colors">
												<td class="date-cell px-6 py-4 text-sm font-medium whitespace-nowrap">
													<span class="full-date">{date}</span>
													<div class="mobile-date-format flex flex-col leading-tight">
														<span class="text-[0.55rem] font-semibold">{getThaiDayName(date)}</span>
														<span class="text-[0.6rem]">{getDateWithoutDayName(date)}</span>
													</div>
												</td>
												{#each sports as sport}
													<td class="px-6 py-4 text-center whitespace-nowrap">
														{#if hasSportOnDate(sport.sport_id, date)}
															<span
																class="text-success inline-flex h-6 w-6 items-center justify-center"
															>
																<svg fill="currentColor" viewBox="0 0 20 20" class="h-5 w-5">
																	<path
																		fill-rule="evenodd"
																		d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
																		clip-rule="evenodd"
																	></path>
																</svg>
															</span>
														{:else}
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
														{/if}
													</td>
												{/each}
											</tr>
										{/each}
									{/if}
								</tbody>
							</table>
						</div>
					</div>
				{/if}

				<!-- Dynamic sport tabs -->
				{#each sports as sport}
					{#if activeTab === sport.sport_id}
						{@const sportSchedules = getMatchmakingForSport(sport.sport_id)}
						<div class="mb-6 text-center">
							<h2 class="mb-2 text-3xl font-bold">{sport.thai_name}</h2>
						</div>

						<!-- Color Filter Dropdown -->
						<div class="mb-4 flex justify-end">
							<div class="form-control w-full max-w-xs">
								<label class="label" for="color-filter">
									<span class="label-text font-medium">กรองตามสีทีม</span>
								</label>
								<div class="relative">
									<!-- Hidden circle indicator that overlays the select when closed -->
									{#if highlightColor}
										<div class="pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2">
											<div
												class="h-5 w-5 rounded-full border-2 border-white shadow-sm"
												style="background-color: {getColorIndicator(highlightColor)};"
											></div>
										</div>
									{/if}
									<select
										id="color-filter"
										bind:value={highlightColor}
										class="select select-bordered relative w-full"
										style={highlightColor ? `padding-left: 2.5rem;` : ''}
									>
										<option value="">ทั้งหมด</option>
										<option value="แดง">แดง</option>
										<option value="เหลือง">เหลือง</option>
										<option value="เขียว">เขียว</option>
										<option value="น้ำเงิน">น้ำเงิน</option>
										<option value="ชมพู">ชมพู</option>
										<option value="ม่วง">ม่วง</option>
									</select>
								</div>
							</div>
						</div>

						<div
							class="sport-table-container border-base-300 bg-base-200 overflow-hidden rounded-xl border"
						>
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
										{#if sportSchedules.length === 0}
											<tr>
												<td colspan="8" class="text-base-content/60 px-4 py-8 text-center">
													ยังไม่มีตารางการแข่งขัน
												</td>
											</tr>
										{:else}
											{#each sportSchedules as schedule, index}
												<tr
													class={getHighlightClass(schedule) ||
														getDateGroupClassForDisplay(sportSchedules, index)}
												>
													<!-- Date Column - Only show if first occurrence or different from previous -->
													{#if shouldDisplayDate(sportSchedules, index)}
														<td
															class="px-4 py-4 text-center align-middle text-sm font-medium {getHighlightClass(
																schedule
															) || getDateGroupClassForDisplay(sportSchedules, index)}"
															rowspan={countSameDate(sportSchedules, index)}
														>
															{schedule.date}
														</td>
													{/if}
													<td class="px-4 py-4 text-center text-sm font-medium"
														>{schedule.number}</td
													>
													<td class="px-4 py-4 text-center text-sm font-medium">{schedule.time}</td>
													<td class="px-4 py-4 text-center text-sm font-medium">{schedule.type}</td>
													<td class="px-4 py-4 text-center text-sm font-medium">{schedule.round}</td
													>
													<td class="px-4 py-4 text-center text-sm font-medium">{schedule.group}</td
													>
													<td class="px-4 py-4 text-sm font-medium">
														<div class="flex items-center justify-center gap-2">
															<div class="flex items-center gap-1">
																<div
																	class="h-6 w-6 rounded-full {getColorClass(schedule.team1)
																		.bgClass} border-2 {getColorClass(schedule.team1).borderClass}"
																></div>
																<span>{schedule.team1}</span>
															</div>
															<span class="font-bold">VS</span>
															<div class="flex items-center gap-1">
																<span>{schedule.team2}</span>
																<div
																	class="h-6 w-6 rounded-full {getColorClass(schedule.team2)
																		.bgClass} border-2 {getColorClass(schedule.team2).borderClass}"
																></div>
															</div>
														</div>
													</td>
													<td class="px-4 py-4 text-center text-sm font-medium">
														{schedule.score1 !== null && schedule.score2 !== null
															? `${schedule.score1} : ${schedule.score2}`
															: '- : -'}
													</td>
												</tr>
											{/each}
										{/if}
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

<style>
	/* Styled color circles in dropdown options */
	select#color-filter option[value='แดง'] {
		padding-left: 2rem;
		background: radial-gradient(circle at 0.75rem center, #ef4444 0.4rem, transparent 0.4rem);
	}
	select#color-filter option[value='เหลือง'] {
		padding-left: 2rem;
		background: radial-gradient(circle at 0.75rem center, #eab308 0.4rem, transparent 0.4rem);
	}
	select#color-filter option[value='เขียว'] {
		padding-left: 2rem;
		background: radial-gradient(circle at 0.75rem center, #22c55e 0.4rem, transparent 0.4rem);
	}
	select#color-filter option[value='น้ำเงิน'] {
		padding-left: 2rem;
		background: radial-gradient(circle at 0.75rem center, #3b82f6 0.4rem, transparent 0.4rem);
	}
	select#color-filter option[value='ชมพู'] {
		padding-left: 2rem;
		background: radial-gradient(circle at 0.75rem center, #ec4899 0.4rem, transparent 0.4rem);
	}
	select#color-filter option[value='ม่วง'] {
		padding-left: 2rem;
		background: radial-gradient(circle at 0.75rem center, #a855f7 0.4rem, transparent 0.4rem);
	}

	/* Mobile responsive styles */
	@media (max-width: 768px) {
		/* Overview page - keep scrollable with padding (mobile only) */
		.overview-table-container .overflow-x-auto {
			overflow-x: auto !important;
		}

		.overview-table-container {
			padding-left: 0.5rem !important;
			padding-right: 0.5rem !important;
		}

		/* Overview table - ensure columns have enough space (mobile only) */
		.overview-table-container table {
			min-width: max-content !important;
		}

		.overview-table-container table th,
		.overview-table-container table td {
			white-space: nowrap !important;
			padding: 0.5rem 1rem !important;
		}

		/* Date column in overview - two lines display (mobile only) */
		.overview-table-container table td:first-child {
			min-width: 80px !important;
			max-width: 90px !important;
		}

		.mobile-date-format {
			line-height: 1.2 !important;
		}

		/* Hide full date on mobile, show formatted version */
		.date-cell .full-date {
			display: none !important;
		}

		.date-cell .mobile-date-format {
			display: flex !important;
		}

		/* Sport tabs - remove horizontal scroll */
		.sport-table-container .overflow-x-auto {
			overflow-x: visible !important;
		}

		/* Make table fit without scrolling */
		table {
			font-size: 0.5rem !important;
			width: 100% !important;
		}

		/* Reduce padding on mobile */
		table th,
		table td {
			padding: 0.25rem 0.15rem !important;
			white-space: normal !important;
			word-wrap: break-word !important;
			font-size: 0.5rem !important;
			line-height: 1.2 !important;
		}

		/* Smaller text for headers */
		table thead th {
			font-size: 0.55rem !important;
			line-height: 1.1 !important;
		}

		/* Adjust color circles to be smaller on mobile */
		table td .w-6 {
			width: 0.875rem !important;
			height: 0.875rem !important;
		}

		/* Reduce gaps between elements */
		table td .gap-2 {
			gap: 0.25rem !important;
		}

		table td .gap-1 {
			gap: 0.15rem !important;
		}

		/* Make container fit better - remove all margins and padding */
		.mx-auto.max-w-6xl {
			max-width: 100% !important;
			margin-left: 0 !important;
			margin-right: 0 !important;
		}

		.px-4 {
			padding-left: 0 !important;
			padding-right: 0 !important;
		}

		/* Use full width on mobile */
		.bg-main.bg-base-100 {
			padding-left: 0 !important;
			padding-right: 0 !important;
		}

		.py-8 {
			padding-top: 0.5rem !important;
			padding-bottom: 0.5rem !important;
		}

		/* Remove border radius and padding from main container */
		.rounded-2xl {
			border-radius: 0 !important;
		}

		.p-8 {
			padding: 0.5rem 0 !important;
		}

		/* Remove padding from table containers */
		.rounded-xl {
			border-radius: 0 !important;
			margin: 0 !important;
		}

		.border-base-300 {
			border-left: none !important;
			border-right: none !important;
		}

		/* Adjust navigation buttons */
		.mb-6.flex.gap-4 {
			gap: 0.5rem !important;
		}

		.mb-6.flex.gap-4 .btn {
			padding: 0.5rem 0.75rem !important;
			font-size: 0.75rem !important;
		}

		/* Adjust tabs */
		.flex.min-w-max.gap-1 button {
			padding: 0.375rem 0.5rem !important;
			font-size: 0.625rem !important;
		}

		/* Adjust title */
		h2.text-3xl {
			font-size: 1.25rem !important;
		}

		/* Adjust color filter dropdown */
		.form-control.max-w-xs {
			max-width: 10rem !important;
		}

		.form-control select {
			font-size: 0.75rem !important;
		}

		.form-control .label-text {
			font-size: 0.65rem !important;
		}
	}

	/* iPad responsive styles (768px - 1024px) */
	@media (min-width: 769px) and (max-width: 1024px) {
		/* Sport tables - make slightly smaller on iPad */
		.sport-table-container table {
			font-size: 0.8rem !important;
		}

		.sport-table-container table th,
		.sport-table-container table td {
			padding: 0.5rem 0.75rem !important;
			font-size: 0.8rem !important;
		}

		.sport-table-container table thead th {
			font-size: 0.75rem !important;
		}

		/* Adjust color circles to be slightly smaller on iPad */
		.sport-table-container table td .w-6 {
			width: 1.25rem !important;
			height: 1.25rem !important;
		}

		/* Reduce gaps slightly */
		.sport-table-container table td .gap-2 {
			gap: 0.375rem !important;
		}

		.sport-table-container table td .gap-1 {
			gap: 0.25rem !important;
		}

		/* Adjust title */
		.sport-table-container ~ div h2.text-3xl,
		h2.text-3xl {
			font-size: 1.75rem !important;
		}

		/* Adjust color filter dropdown */
		.sport-table-container ~ .mb-4 .form-control select {
			font-size: 0.85rem !important;
		}
	}

	/* Desktop - show full date on single line */
	@media (min-width: 769px) {
		/* Show full date string on desktop */
		.date-cell .full-date {
			display: inline !important;
		}

		/* Hide mobile formatted date on desktop */
		.date-cell .mobile-date-format {
			display: none !important;
		}
	}
</style>

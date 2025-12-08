<script lang="ts">
	import { goto } from '$app/navigation';
	import sports_mapping from '$lib/databases/sports_mapping';
	import type { PageData } from './$types';

	const { data }: { data: PageData } = $props();

	// Get sport and schedules from loader
	const sport = data.sport;
	const allSchedules = data.schedules || [];

	// Highlight filter state
	let highlightColor = $state<string>('');

	// Parse Thai date string to Date object for proper sorting
	function parseDateFromThai(dateStr: string): Date {
		if (!dateStr) return new Date(0);

		const thaiMonths: Record<string, number> = {
			'ม.ค.': 0,
			'ก.พ.': 1,
			'มี.ค.': 2,
			'เม.ย.': 3,
			'พ.ค.': 4,
			'มิ.ย.': 5,
			'ก.ค.': 6,
			'ส.ค.': 7,
			'ก.ย.': 8,
			'ต.ค.': 9,
			'พ.ย.': 10,
			'ธ.ค.': 11,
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

		// Remove common prefixes and day-of-week names
		let cleanDateStr = dateStr
			.replace('วันที่', '')
			.replace('จันทร์', '')
			.replace('อังคาร', '')
			.replace('พุธ', '')
			.replace('พฤหัสบดี', '')
			.replace('ศุกร์', '')
			.replace('เสาร์', '')
			.replace('อาทิตย์', '')
			.trim();

		// Split by spaces
		const parts = cleanDateStr.split(' ').filter((p) => p);
		if (parts.length < 3) return new Date(0);

		const day = parseInt(parts[0]);
		const monthStr = parts[1];
		const buddhistYear = parseInt(parts[2]);

		const month = thaiMonths[monthStr];
		// Handle 2-digit Buddhist years (68 = 2568 = 2025)
		let christianYear;
		if (buddhistYear > 2400) {
			christianYear = buddhistYear - 543;
		} else if (buddhistYear < 100) {
			christianYear = 2500 + buddhistYear - 543;
		} else {
			christianYear = buddhistYear + 543;
		}

		if (isNaN(day) || month === undefined || isNaN(christianYear)) {
			return new Date(0);
		}

		return new Date(christianYear, month, day);
	}

	// Sort schedules by date, then match number, then time
	const sortedSchedules = allSchedules.sort((a: any, b: any) => {
		const dateA = parseDateFromThai(a.date);
		const dateB = parseDateFromThai(b.date);
		const dateDiff = dateA.getTime() - dateB.getTime();

		// If dates are different, sort by date
		if (dateDiff !== 0) return dateDiff;

		// If dates are the same, sort by match number
		const matchA = a.number || 0;
		const matchB = b.number || 0;
		const matchDiff = matchA - matchB;

		// If match numbers are different, sort by match number
		if (matchDiff !== 0) return matchDiff;

		// If match numbers are also the same, sort by time
		return a.time.localeCompare(b.time);
	});

	// Check if a row should be highlighted based on selected color
	function shouldHighlightRow(schedule: any): boolean {
		if (!highlightColor) return false;
		return schedule.team1 === highlightColor || schedule.team2 === highlightColor;
	}

	// Get highlight class for a row
	function getHighlightClass(schedule: any): string {
		if (!shouldHighlightRow(schedule)) return '';

		const colorMap: Record<string, string> = {
			แดง: '!bg-red-900/30 border-t-2 border-t-red-500 border-b-2 border-b-red-500 dark:!bg-red-900/40',
			เหลือง:
				'!bg-yellow-900/20 border-t-2 border-t-yellow-500 border-b-2 border-b-yellow-500 dark:!bg-yellow-900/40',
			เขียว:
				'!bg-green-900/20 border-t-2 border-t-green-800 border-b-2 border-b-green-800 dark:!bg-green-900/40',
			น้ำเงิน:
				'!bg-blue-900/20 border-t-2 border-t-blue-500 border-b-2 border-b-blue-500 dark:!bg-blue-900/40',
			ชมพู: '!bg-pink-900/20 border-t-2 border-t-pink-500 border-b-2 border-b-pink-500 dark:!bg-pink-900/40',
			ม่วง: '!bg-purple-900/20 border-t-2 border-t-purple-500 border-b-2 border-b-purple-500 dark:!bg-purple-900/40'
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

	// Helper function to check if any row in the same date group should be highlighted
	function shouldHighlightDateGroup(schedules: any[], index: number): boolean {
		if (!highlightColor) return false;

		const currentDate = schedules[index].date;

		// Check all rows with the same date
		for (let i = index; i < schedules.length; i++) {
			if (schedules[i].date === currentDate) {
				if (schedules[i].team1 === highlightColor || schedules[i].team2 === highlightColor) {
					return true;
				}
			} else {
				break;
			}
		}

		return false;
	}

	// Get highlight class for date group
	function getDateGroupHighlightClass(schedules: any[], index: number): string {
		if (!shouldHighlightDateGroup(schedules, index)) return '';

		const colorMap: Record<string, string> = {
			แดง: '!bg-red-900/30 border-t-2 border-t-red-500 border-b-2 border-b-red-500 dark:!bg-red-900/40',
			เหลือง:
				'!bg-yellow-900/20 border-t-2 border-t-yellow-500 border-b-2 border-b-yellow-500 dark:!bg-yellow-900/40',
			เขียว:
				'!bg-green-900/20 border-t-2 border-t-green-800 border-b-2 border-b-green-800 dark:!bg-green-900/40',
			น้ำเงิน:
				'!bg-blue-900/20 border-t-2 border-t-blue-500 border-b-2 border-b-blue-500 dark:!bg-blue-900/40',
			ชมพู: '!bg-pink-900/20 border-t-2 border-t-pink-500 border-b-2 border-b-pink-500 dark:!bg-pink-900/40',
			ม่วง: '!bg-purple-900/20 border-t-2 border-t-purple-500 border-b-2 border-b-purple-500 dark:!bg-purple-900/40'
		};

		return colorMap[highlightColor] || '';
	}

	// Helper function to get date group index for alternating backgrounds
	function getDateGroupIndexForDisplay(schedules: any[], index: number): number {
		let groupIndex = 0;
		let currentDate = '';

		for (let i = 0; i <= index; i++) {
			if (schedules[i].date !== currentDate) {
				currentDate = schedules[i].date;
				if (i > 0) groupIndex++;
			}
		}

		return groupIndex;
	}

	// Helper function to get alternating background class based on date changes
	function getDateGroupClassForDisplay(schedules: any[], index: number): string {
		const groupIndex = getDateGroupIndexForDisplay(schedules, index);
		return groupIndex % 2 === 0 ? 'bg-base-100' : 'bg-base-300';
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

	// Helper function to format score display
	function formatScore(score1: number | null, score2: number | null): string {
		if (score1 === null || score2 === null) return '- : -';

		// Check for special cases
		if (score1 === 99 && score2 === 99) return 'เสมอ';
		if (score1 === 99 && score2 === 0) return 'ชนะ : แพ้';
		if (score1 === 0 && score2 === 99) return 'แพ้ : ชนะ';

		// Normal score display
		return `${score1} : ${score2}`;
	}

	// Navigate back to overview
	function navigateToOverview() {
		goto('/sportevent');
	}
</script>

<div class="bg-main bg-base-100 text-base-content min-h-screen py-8">
	<div class="bg-base-200 mx-auto max-w-7xl px-4">
		<!-- Back Button -->
		<div class="mb-6 flex justify-start">
			<button onclick={navigateToOverview} class="btn btn-outline btn-primary rounded-lg px-6 py-2">
				← กลับไปหน้าหลัก
			</button>
		</div>

		<div
			class="border-base-300 overflow-hidden rounded-2xl border bg-(--menu-background) shadow-xl"
		>
			<div class="bg-(--menu-background) p-8">
				<div class="mb-6 text-center">
					<h2 class="mb-2 text-3xl font-bold">{sports_mapping[sport].thai_name || sport}</h2>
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
					class="sport-table-container border-base-300 overflow-hidden rounded-xl border bg-(--menu-background)"
				>
					<div class="overflow-x-auto">
						<table class="table w-full table-fixed">
							<colgroup>
								<col class="w-[20%]" />
								<!-- วันที่ -->
								<col class="w-[7%]" />
								<!-- คู่ที่ -->
								<col class="w-[8%]" />
								<!-- เวลา -->
								<col class="w-[11%]" />
								<!-- ประเภท -->
								<col class="w-[8%]" />
								<!-- รอบ -->
								<col class="w-[8%]" />
								<!-- สาย -->
								<col class="w-[22%]" />
								<!-- การแข่งขัน -->
								<col class="w-[16%]" />
								<!-- คะแนน -->
							</colgroup>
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
								{#if sortedSchedules.length === 0}
									<tr>
										<td colspan="8" class="text-base-content/60 px-4 py-8 text-center">
											ยังไม่มีตารางการแข่งขัน
										</td>
									</tr>
								{:else}
									{#each sortedSchedules as schedule, index}
										<tr
											class={!getHighlightClass(schedule)
												? getDateGroupClassForDisplay(sortedSchedules, index)
												: ''}
										>
											<!-- Date Column - Only show if first occurrence or different from previous -->
											{#if shouldDisplayDate(sortedSchedules, index)}
												<td
													class="px-4 py-4 text-center align-middle text-sm font-medium {getDateGroupHighlightClass(
														sortedSchedules,
														index
													) || getDateGroupClassForDisplay(sortedSchedules, index)}"
													rowspan={countSameDate(sortedSchedules, index)}
												>
													{schedule.date}
												</td>
											{/if}
											<td
												class="px-4 py-4 text-center text-sm font-medium {getHighlightClass(
													schedule
												)}">{schedule.number}</td
											>
											<td
												class="px-4 py-4 text-center text-sm font-medium {getHighlightClass(
													schedule
												)}">{schedule.time}</td
											>
											<td
												class="px-4 py-4 text-center text-sm font-medium {getHighlightClass(
													schedule
												)}">{schedule.type}</td
											>
											<td
												class="px-4 py-4 text-center text-sm font-medium {getHighlightClass(
													schedule
												)}">{schedule.round}</td
											>
											<td
												class="px-4 py-4 text-center text-sm font-medium {getHighlightClass(
													schedule
												)}">{schedule.group}</td
											>
											<td class="px-4 py-4 text-sm font-medium {getHighlightClass(schedule)}">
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
											<td
												class="px-4 py-4 text-center text-sm font-medium {getHighlightClass(
													schedule
												)}"
											>
												{formatScore(schedule.score1, schedule.score2)}
											</td>
										</tr>
									{/each}
								{/if}
							</tbody>
						</table>
					</div>
				</div>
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
		/* Sport tables - make table fit without scrolling */
		.sport-table-container .overflow-x-auto {
			overflow-x: visible !important;
		}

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
		.mb-6 button {
			padding: 0.5rem 0.75rem !important;
			font-size: 0.75rem !important;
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
		h2.text-3xl {
			font-size: 1.75rem !important;
		}

		/* Adjust color filter dropdown */
		.form-control select {
			font-size: 0.85rem !important;
		}
	}
</style>

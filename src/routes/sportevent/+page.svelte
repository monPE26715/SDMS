<script lang="ts">
	import { goto } from '$app/navigation';
	import sports_mapping from '$lib/databases/sports_mapping';
	import sports_id from '$lib/databases/sports_id';
	import type { PageProps } from './$types';

	const { data }: PageProps = $props();

	// Get sports from LOCAL database - use fixed order to match database columns
	const sports = [
		'football',
		'basketball',
		'female_basketball',
		'volleyball',
		'basketball_3x3',
		'table_tennis',
		'badminton',
		'sepaktakraw',
		'esport',
		'frisbee',
		'petanque'
	];
	// Get overall schedule from REMOTE database
	const overallSchedule = data.overallSchedule || [];

	// Modal state for sport selector
	let showSportModal = $state<boolean>(false);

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

		// Remove "วันที่" and day names
		let cleanStr = dateStr.replace('วันที่', '').trim();
		const dayNames = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
		for (const dayName of dayNames) {
			if (cleanStr.startsWith(dayName)) {
				cleanStr = cleanStr.substring(dayName.length).trim();
				break;
			}
		}

		// Handle "4 พ.ย. 68" or similar format
		const parts = cleanStr.split(' ');
		if (parts.length < 3) return new Date(0);

		const day = parseInt(parts[0]);
		const monthStr = parts[1];
		let buddhistYear = parseInt(parts[2]);

		// Convert 2-digit year to 4-digit Buddhist year
		if (buddhistYear < 100) {
			buddhistYear = buddhistYear + 2500; // e.g., 68 -> 2568
		}

		const month = thaiMonths[monthStr];
		const christianYear = buddhistYear - 543; // Convert Buddhist to Christian year

		if (isNaN(day) || month === undefined || isNaN(christianYear)) {
			return new Date(0);
		}

		return new Date(christianYear, month, day);
	}

	// Sort overall schedule by date
	const sortedSchedule = overallSchedule.sort((a: any, b: any) => {
		const dateA = parseDateFromThai(a.date);
		const dateB = parseDateFromThai(b.date);
		return dateA.getTime() - dateB.getTime();
	});

	// Filter out past dates (keep today and future dates only)
	const today = new Date();
	today.setHours(0, 0, 0, 0); // Reset time to start of day for comparison

	const filteredSchedule = sortedSchedule.filter((schedule: any) => {
		const scheduleDate = parseDateFromThai(schedule.date);
		scheduleDate.setHours(0, 0, 0, 0);
		return scheduleDate.getTime() >= today.getTime();
	});

	// Get Thai day name from date string
	function getThaiDayName(dateStr: string): string {
		const date = parseDateFromThai(dateStr);
		const dayNames = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
		return dayNames[date.getDay()];
	}

	// Extract day name and date parts separately for mobile display
	function extractDayAndDate(dateStr: string): { dayName: string; datePart: string } {
		let cleanStr = dateStr.replace('วันที่', '').trim();

		const dayNames = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
		let foundDayName = '';

		for (const dayName of dayNames) {
			if (cleanStr.startsWith(dayName)) {
				foundDayName = dayName;
				cleanStr = cleanStr.substring(dayName.length).trim();
				break;
			}
		}

		return {
			dayName: foundDayName,
			datePart: cleanStr
		};
	}

	// Navigate to sport-specific page
	function navigateToSport(sportId: string) {
		goto(`/sportevent/${sportId}`);
	}

	// Toggle sport selector modal
	function toggleSportModal() {
		showSportModal = !showSportModal;
	}
</script>

<div class="absolute inset-0 -z-1 overflow-hidden">
	<!-- Floating orbs -->
	<div class="floating-orb orb-1 bg-primary/30 absolute h-32 w-32 rounded-full blur-xl"></div>
	<div class="floating-orb orb-2 bg-secondary/40 absolute h-24 w-24 rounded-full blur-xl"></div>
	<div class="floating-orb orb-3 bg-accent/20 absolute h-40 w-40 rounded-full blur-2xl"></div>
	<div class="floating-orb orb-4 bg-info/30 absolute h-20 w-20 rounded-full blur-xl"></div>
	<div class="floating-orb orb-5 bg-primary/25 absolute h-28 w-28 rounded-full blur-xl"></div>

	<!-- Animated grid lines -->
	<div class="grid-lines absolute inset-0 opacity-10">
		<div class="grid-line line-1"></div>
		<div class="grid-line line-2"></div>
		<div class="grid-line line-3"></div>
	</div>

	<!-- Pulsing dots -->
	<div class="pulse-dot dot-1 bg-primary absolute h-2 w-2 rounded-full"></div>
	<div class="pulse-dot dot-2 bg-secondary absolute h-2 w-2 rounded-full"></div>
	<div class="pulse-dot dot-3 bg-accent absolute h-2 w-2 rounded-full"></div>
	<div class="pulse-dot dot-4 bg-info absolute h-2 w-2 rounded-full"></div>
</div>
<div class=" text-base-content m-2 min-h-screen py-8">
	<div class="mx-auto max-w-6xl px-4">
		<div
			class="border-base-300 overflow-hidden rounded-4xl border bg-(--menu-background) p-2 shadow-xl"
		>
			<div class="bg-(--menu-background) p-8">
				<!-- Title with Simple Box -->
				<div class="title-container mb-6">
					<div class="text-center">
						<h2 class="mb-0 text-3xl font-bold md:mb-2">✨ วันนี้มีกีฬาอะไรแข่งบ้าง ✨</h2>
					</div>
				</div>

				<!-- Sport Selector Button -->
				<div class="mb-3 flex justify-center md:mb-6">
					<button
						onclick={toggleSportModal}
						class="btn-soft btn btn-info rounded-4xl px-8 py-3 text-lg font-semibold"
					>
						🏆 เลือกกีฬาที่ต้องการดู
					</button>
				</div>
				<div class="text-gray-700">
					***สามารถกดที่เครื่องหมายติ๊กถูก เพื่อเข้าไปดูกีฬาชนิดนั้น ๆ ได้ทันที
				</div>
				<div
					class="overview-table-container border-base-300 bg-base-200 overflow-hidden rounded-xl border"
				>
					<div class="overflow-x-auto">
						<table class="bg-main table w-full">
							<thead class="bg-tab bg-base-300">
								<tr>
									<th
										class="text-base-content/70 px-4 py-2 text-left text-xs font-medium tracking-wider uppercase"
									>
										วันที่
									</th>
									<!-- Dynamic sport columns -->
									{#each sports as sport}
										<th
											class="text-base-content/70 px-4 py-2 text-center text-xs font-medium tracking-wider uppercase"
										>
											{sports_mapping[sport].thai_name}
										</th>
									{/each}
								</tr>
							</thead>
							<tbody class="divide-base-300 divide-y">
								{#if filteredSchedule.length === 0}
									<tr>
										<td
											colspan={1 + sports.length}
											class="text-base-content/60 px-4 py-4 text-center"
										>
											ยังไม่มีตารางการแข่งขัน
										</td>
									</tr>
								{:else}
									{#each filteredSchedule as schedule}
										{@const { dayName, datePart } = extractDayAndDate(schedule.date)}
										<tr class="hover:bg-base-300 transition-colors">
											<td class="date-cell px-4 py-2 text-sm font-medium whitespace-nowrap">
												<span class="full-date">{schedule.date}</span>
												<div class="mobile-date-format flex flex-col leading-tight">
													{#if dayName}
														<span class="text-[0.55rem] font-semibold">{dayName}</span>
													{/if}
													<span class="text-[0.6rem]">{datePart}</span>
												</div>
											</td>
											{#each sports as sport}
												<td class="px-4 py-2 text-center whitespace-nowrap">
													{#if schedule[sport] === true}
														<button
															type="button"
															onclick={() => navigateToSport(sport)}
															class="text-success hover:bg-success/20 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full transition-all hover:scale-125"
															title="คลิกเพื่อดูตารางแข่งขัน {sports_mapping[sport].thai_name}"
														>
															<svg
																fill="currentColor"
																viewBox="0 0 20 20"
																class="pointer-events-none h-5 w-5"
															>
																<path
																	fill-rule="evenodd"
																	d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
																	clip-rule="evenodd"
																></path>
															</svg>
														</button>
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
			</div>
		</div>
	</div>
</div>

<!-- Sport Selection Modal -->
{#if showSportModal}
	<div class="fixed inset-0 z-50 flex items-center justify-center p-4">
		<!-- Backdrop -->
		<button
			class="modal-backdrop absolute inset-0"
			onclick={toggleSportModal}
			aria-label="ปิดหน้าต่าง"
			tabindex="-1"
		></button>

		<!-- Modal Content -->
		<div
			class="bg-base-100 relative max-h-[80vh] w-full max-w-4xl overflow-hidden rounded-2xl shadow-2xl"
		>
			<!-- Header -->
			<div
				class="bg-info text-primary-content flex items-center justify-between rounded-3xl px-6 py-4"
			>
				<h3 class="text-2xl font-bold text-gray-950">เลือกกีฬาที่ต้องการดู</h3>
				<button
					onclick={toggleSportModal}
					class="btn btn-ghost btn-sm btn-circle text-primary-content hover:bg-amber-50"
					aria-label="ปิด"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-6 w-6 fill-current text-black"
						fill="black"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M6 18L18 6M6 6l12 12"
						/>
					</svg>
				</button>
			</div>

			<!-- Sports Grid -->
			<div class="max-h-[calc(80vh-80px)] overflow-y-auto p-6">
				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{#each sports as sport}
						<button
							onclick={() => navigateToSport(sport)}
							class="btn btn-ghost rounded-4xl p-6 text-center text-lg font-semibold"
						>
							{sports_mapping[sport].thai_name}
						</button>
					{/each}
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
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
			padding: 0.25rem 0.5rem !important;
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

		/* Adjust title */
		:global(h2.text-3xl) {
			font-size: 1.5rem !important;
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

		.py-8 {
			padding-top: 0.5rem !important;
			padding-bottom: 0.5rem !important;
		}

		.rounded-2xl {
			border-radius: 0 !important;
		}

		.p-8 {
			padding: 0.5rem 0 !important;
		}

		.rounded-xl {
			border-radius: 0 !important;
			margin: 0 !important;
		}

		.border-base-300 {
			border-left: none !important;
			border-right: none !important;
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

	/* Sport selector button styling */
	/* .sport-selector-btn {
		background: linear-gradient(135deg, rgba(var(--p), 1) 0%, rgba(var(--p), 0.85) 100%);
		transition: all 0.3s ease;
		box-shadow: 0 4px 12px rgba(var(--p), 0.3);
	}
	
	.sport-selector-btn:hover {
		transform: translateY(-2px);
		box-shadow: 0 6px 20px rgba(var(--p), 0.5);
	} */

	/* Title styling */
	:global(.title-container) {
		border: 2px solid rgba(var(--bc), 0.1);
		border-radius: 1rem;
		padding: 1rem 1.5rem;
	}

	/* Mobile title container - reduce padding */
	@media (max-width: 768px) {
		:global(.title-container) {
			padding: 0.5rem 1rem !important;
			margin-bottom: 1rem !important;
		}
	}

	/* Modal backdrop */
	:global(.modal-backdrop) {
		background-color: rgba(0, 0, 0, 0.5);
		backdrop-filter: blur(4px);
	}

	/* Sport button in modal */
	:global(.sport-btn) {
		background: linear-gradient(135deg, rgb(var(--p)) 0%, rgb(var(--p)) 100%) !important;
		color: rgb(var(--pc)) !important;
		border: none !important;
		border-radius: 0.75rem !important;
		transition: all 0.3s ease !important;
		box-shadow: 0 4px 12px rgba(var(--p), 0.3) !important;
	}

	:global(.sport-btn:hover) {
		transform: translateY(-2px) !important;
		box-shadow: 0 6px 20px rgba(var(--p), 0.5) !important;
	}

	:global(.sport-btn:active) {
		transform: translateY(0px) !important;
		box-shadow: 0 3px 10px rgba(var(--p), 0.4) !important;
	}
</style>

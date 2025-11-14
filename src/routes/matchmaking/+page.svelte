<script lang="ts">
	import { t } from '$lib/i18n';
	import { sportTypes, getAllSports, createMatchmakingSchedule, matchmaking, deleteMatchmakingSchedule } from '$lib/utils';
	import type { PageData } from './$types';

	const { data }: { data: PageData } = $props();
	
	// Get filtered and sorted sports from page data
	const sports = data.sports || [];

	// State for modal
	let showDateModal = $state(false);
	let showMatchModal = $state(false);
	let showTimeModal = $state(false);
	let showTypeModal = $state(false);
	let showRoundModal = $state(false);
	let showGroupModal = $state(false);
	let showTeamModal = $state(false);
	
	let showDatePicker = $state(false);
	let showTimePicker = $state(false);
	
	// Custom alert/confirm modals
	let showAlertModal = $state(false);
	let alertMessage = $state('');
	let showConfirmModal = $state(false);
	let confirmMessage = $state('');
	let confirmCallback = $state<(() => void) | null>(null);
	
	// Form data
	let formData = $state({
		date: '',
		match: '',
		time: '',
		type: '',
		round: '',
		group: '',
		team1Color: '',
		team2Color: ''
	});

	// Sport types from database
	let types = $state<any[]>([]);
	
	// Selected sport
	let selectedSport = $state('');

	// Load sport types
	$effect(() => {
		sportTypes().then((data) => {
			types = data;
		});
	});

	// Load saved schedules on mount
	$effect(() => {
		loadSavedSchedules();
	});

	async function loadSavedSchedules() {
		try {
			const allSchedules = await matchmaking();
			
			// Group schedules by sport
			const grouped: Record<string, any> = {};
			
			allSchedules.forEach((schedule: any) => {
				if (!grouped[schedule.sport]) {
					// Find sport name
					const sport = sports.find(s => s.$id === schedule.sport);
					grouped[schedule.sport] = {
						sportId: schedule.sport,
						sportName: sport?.thai_name || schedule.sport,
						schedules: []
					};
				}
				grouped[schedule.sport].schedules.push(schedule);
			});
			
			// Convert to array
			savedSchedules = Object.values(grouped);
		} catch (error) {
			console.error('Error loading saved schedules:', error);
		}
	}

	// Time picker state
	let selectedHour = $state(9);
	let selectedMinute = $state(0);

	// Schedules array (draft)
	let schedules = $state<any[]>([]);
	
	// Current editing index
	let editingIndex = $state<number | null>(null);
	
	// Saved schedules from database
	let savedSchedules = $state<any[]>([]);
	
	// Active section
	let activeSection = $state<'draft' | 'saved'>('draft');

	// Add new row
	function addNewRow() {
		schedules.push({
			date: '',
			match: '-',
			time: '-',
			type: '-',
			round: '-',
			group: '',
			team1: { name: '-', color: 'bg-gray-500', border: 'border-gray-700' },
			team2: { name: '-', color: 'bg-gray-500', border: 'border-gray-700' },
			score: '- : -'
		});
		
		// Reset form data for the new row
		formData = {
			date: '',
			match: '',
			time: '',
			type: '',
			round: '',
			group: '',
			team1Color: '',
			team2Color: ''
		};
	}

	// Delete row
	function deleteRow(index: number) {
		schedules.splice(index, 1);
	}

	// Color options
	const colorOptions = [
		{ name: 'แดง', value: 'red', bgClass: 'bg-red-500', borderClass: 'border-red-700' },
		{ name: 'เหลือง', value: 'yellow', bgClass: 'bg-yellow-500', borderClass: 'border-yellow-700' },
		{ name: 'เขียว', value: 'green', bgClass: 'bg-green-500', borderClass: 'border-green-700' },
		{ name: 'น้ำเงิน', value: 'blue', bgClass: 'bg-blue-500', borderClass: 'border-blue-700' },
		{ name: 'ชมพู', value: 'pink', bgClass: 'bg-pink-500', borderClass: 'border-pink-700' },
		{ name: 'ม่วง', value: 'purple', bgClass: 'bg-purple-500', borderClass: 'border-purple-700' }
	];

	// Thai day names
	const thaiDays = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
	const thaiDaysShort = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
	
	// Thai month abbreviations
	const thaiMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
	const thaiMonthsFull = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];

	// Calendar state
	let currentMonth = $state(new Date().getMonth());
	let currentYear = $state(new Date().getFullYear());
	let selectedDate = $state<Date | null>(null);

	function formatDateThai(dateString: string) {
		if (!dateString) return '';
		
		const date = new Date(dateString);
		const dayName = thaiDays[date.getDay()];
		const day = date.getDate();
		const month = thaiMonths[date.getMonth()];
		const year = (date.getFullYear() + 543).toString().slice(-2);
		
		return `${dayName} ${day} ${month} ${year}`;
	}

	function getDaysInMonth(month: number, year: number) {
		return new Date(year, month + 1, 0).getDate();
	}

	function getFirstDayOfMonth(month: number, year: number) {
		return new Date(year, month, 1).getDay();
	}

	function generateCalendar() {
		const daysInMonth = getDaysInMonth(currentMonth, currentYear);
		const firstDay = getFirstDayOfMonth(currentMonth, currentYear);
		const calendar = [];
		
		// Add empty cells for days before the first day of the month
		for (let i = 0; i < firstDay; i++) {
			calendar.push(null);
		}
		
		// Add days of the month
		for (let day = 1; day <= daysInMonth; day++) {
			calendar.push(day);
		}
		
		return calendar;
	}

	function selectDate(day: number | null) {
		if (day === null) return;
		
		const date = new Date(currentYear, currentMonth, day);
		selectedDate = date;
		
		// Format date as YYYY-MM-DD without timezone issues
		const year = date.getFullYear();
		const month = String(date.getMonth() + 1).padStart(2, '0');
		const dayStr = String(date.getDate()).padStart(2, '0');
		formData.date = `${year}-${month}-${dayStr}`;
		
		showDatePicker = false;
	}

	function previousMonth() {
		if (currentMonth === 0) {
			currentMonth = 11;
			currentYear--;
		} else {
			currentMonth--;
		}
	}

	function nextMonth() {
		if (currentMonth === 11) {
			currentMonth = 0;
			currentYear++;
		} else {
			currentMonth++;
		}
	}

	function openDateModal(index: number) {
		editingIndex = index;
		showDateModal = true;
		const today = new Date();
		currentMonth = today.getMonth();
		currentYear = today.getFullYear();
		// Keep existing date if already set
		// formData.date is already bound, so it will show current value
	}

	function openMatchModal(index: number) {
		editingIndex = index;
		const schedule = schedules[index];
		formData.match = schedule.match !== '-' ? schedule.match : '';
		showMatchModal = true;
	}

	function openTimeModal(index: number) {
		editingIndex = index;
		const schedule = schedules[index];
		if (schedule.time !== '-') {
			formData.time = schedule.time;
			// Parse existing time if set
			const [hours, minutes] = schedule.time.split(':').map(Number);
			selectedHour = hours || 9;
			selectedMinute = minutes || 0;
		} else {
			formData.time = '';
			selectedHour = 9;
			selectedMinute = 0;
		}
		showTimeModal = true;
	}

	function openTypeModal(index: number) {
		editingIndex = index;
		const schedule = schedules[index];
		formData.type = schedule.type !== '-' ? schedule.type : '';
		showTypeModal = true;
	}

	function openRoundModal(index: number) {
		editingIndex = index;
		const schedule = schedules[index];
		formData.round = schedule.round !== '-' ? schedule.round : '';
		showRoundModal = true;
	}

	function openGroupModal(index: number) {
		editingIndex = index;
		const schedule = schedules[index];
		formData.group = schedule.group || '';
		showGroupModal = true;
	}

	function openTeamModal(index: number) {
		editingIndex = index;
		const schedule = schedules[index];
		// Load existing team colors if set
		if (schedule.team1.name !== '-') {
			const color1 = colorOptions.find(c => c.name === schedule.team1.name);
			formData.team1Color = color1?.value || '';
		} else {
			formData.team1Color = '';
		}
		if (schedule.team2.name !== '-') {
			const color2 = colorOptions.find(c => c.name === schedule.team2.name);
			formData.team2Color = color2?.value || '';
		} else {
			formData.team2Color = '';
		}
		showTeamModal = true;
	}

	function closeAllModals() {
		showDateModal = false;
		showMatchModal = false;
		showTimeModal = false;
		showTypeModal = false;
		showRoundModal = false;
		showGroupModal = false;
		showTeamModal = false;
		showDatePicker = false;
		showTimePicker = false;
	}

	function saveDate() {
		if (formData.date && editingIndex !== null) {
			schedules[editingIndex].date = formatDateThai(formData.date);
			closeAllModals();
		}
	}

	function saveMatch() {
		if (formData.match && editingIndex !== null) {
			schedules[editingIndex].match = formData.match;
			closeAllModals();
		}
	}

	function saveTime() {
		if (formData.time && editingIndex !== null) {
			schedules[editingIndex].time = formData.time;
			closeAllModals();
		}
	}

	function saveType() {
		if (formData.type && editingIndex !== null) {
			schedules[editingIndex].type = formData.type;
			closeAllModals();
		}
	}

	function saveRound() {
		if (formData.round && editingIndex !== null) {
			schedules[editingIndex].round = formData.round;
			closeAllModals();
		}
	}

	function saveGroup() {
		if (editingIndex !== null) {
			schedules[editingIndex].group = formData.group;
			closeAllModals();
		}
	}

	function saveTeams() {
		if (formData.team1Color && formData.team2Color && editingIndex !== null) {
			const color1 = getColorByValue(formData.team1Color);
			const color2 = getColorByValue(formData.team2Color);
			
			if (color1) {
				schedules[editingIndex].team1 = { name: color1.name, color: color1.bgClass, border: color1.borderClass };
			}
			if (color2) {
				schedules[editingIndex].team2 = { name: color2.name, color: color2.bgClass, border: color2.borderClass };
			}
			closeAllModals();
		}
	}

	function formatTime(hour: number, minute: number) {
		return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
	}

	function selectTime() {
		formData.time = formatTime(selectedHour, selectedMinute);
		showTimePicker = false;
	}

	function getColorByValue(value: string) {
		return colorOptions.find(c => c.value === value);
	}

	function getAvailableColors(excludeColor: string) {
		return colorOptions.filter(c => c.value !== excludeColor);
	}

	function getDisplayDate() {
		if (formData.date) {
			return formatDateThai(formData.date);
		}
		return 'วว/ดด/ปปปป';
	}
	
	// Custom alert function
	function showAlert(message: string) {
		alertMessage = message;
		showAlertModal = true;
	}
	
	// Custom confirm function
	function showConfirm(message: string, callback: () => void) {
		confirmMessage = message;
		confirmCallback = () => callback;
		showConfirmModal = true;
	}
	
	function handleConfirm() {
		showConfirmModal = false;
		if (confirmCallback) {
			confirmCallback();
			confirmCallback = null;
		}
	}
	
	function handleCancelConfirm() {
		showConfirmModal = false;
		confirmCallback = null;
	}
	
	// Save draft to database
	async function saveDraft() {
		if (!selectedSport) {
			showAlert('กรุณาเลือกกีฬาก่อนบันทึก');
			return;
		}
		
		if (schedules.length === 0) {
			showAlert('กรุณาเพิ่มตารางการแข่งขันก่อนบันทึก');
			return;
		}
		
		// Check if all schedules are filled
		const incompleteShedules = schedules.filter(s => 
			!s.date || s.match === '-' || s.time === '-' || 
			s.type === '-' || s.round === '-' || !s.group ||
			s.team1.name === '-' || s.team2.name === '-'
		);
		
		if (incompleteShedules.length > 0) {
			showAlert('กรุณากรอกข้อมูลให้ครบทุกแถวก่อนบันทึก');
			return;
		}
		
		try {
			// Save each schedule to database
			for (const schedule of schedules) {
				await createMatchmakingSchedule(
					selectedSport,
					schedule.date,
					schedule.number, // Convert to string
					schedule.time,
					schedule.type,
					schedule.round,
					schedule.group,
					schedule.team1.name,
					schedule.team2.name,
					'0', // score1 - default initial score as string
					'0'  // score2 - default initial score as string
				);
			}
			
			showAlert('บันทึกตารางการแข่งขันสำเร็จ!');
			
			// Clear draft after saving
			schedules = [];
			selectedSport = '';
			
			// Reload saved schedules
			await loadSavedSchedules();
			
			// Switch to saved section
			activeSection = 'saved';
		} catch (error) {
			console.error('Error saving schedule:', error);
			console.error('Error details:', JSON.stringify(error, null, 2));
			showAlert('เกิดข้อผิดพลาดในการบันทึก: ' + (error as any).message);
		}
	}
	
	// Delete saved schedule (all schedules for a sport)
	async function deleteSavedSchedule(savedSchedule: any) {
		showConfirm(`ต้องการลบตารางการแข่งขัน ${savedSchedule.sportName} หรือไม่?`, async () => {
			try {
				// Delete all schedules for this sport
				for (const schedule of savedSchedule.schedules) {
					await deleteMatchmakingSchedule(schedule.$id);
				}
				
				showAlert('ลบตารางการแข่งขันสำเร็จ!');
				
				// Reload saved schedules
				await loadSavedSchedules();
			} catch (error) {
				console.error('Error deleting schedule:', error);
				showAlert('เกิดข้อผิดพลาดในการลบ');
			}
		});
	}
	
	// Edit saved schedule (load back to draft)
	function editSavedSchedule(savedSchedule: any) {
		// Set the sport
		selectedSport = savedSchedule.sportId;
		
		// Convert saved schedules to draft format
		schedules = savedSchedule.schedules.map((schedule: any) => ({
			date: schedule.date,
			match: schedule.number,
			time: schedule.time,
			type: schedule.type,
			round: schedule.round,
			group: schedule.group,
			team1: { 
				name: schedule.team1, 
				color: getColorClassByName(schedule.team1).bgClass,
				border: getColorClassByName(schedule.team1).borderClass
			},
			team2: { 
				name: schedule.team2, 
				color: getColorClassByName(schedule.team2).bgClass,
				border: getColorClassByName(schedule.team2).borderClass
			},
			score: `${schedule.score1} : ${schedule.score2}`
		}));
		
		// Switch to draft section
		activeSection = 'draft';
	}
	
	// Helper function to get color class by Thai name
	function getColorClassByName(thaiName: string) {
		const color = colorOptions.find(c => c.name === thaiName);
		return color || { bgClass: 'bg-gray-500', borderClass: 'border-gray-700' };
	}
</script>

<div class="bg-main bg-base-100 text-base-content min-h-screen py-8">
	<div class="mx-auto max-w-6xl px-4">
		<!-- Section Tabs -->
		<div class="mb-6 flex justify-center gap-4">
			<button
				onclick={() => activeSection = 'draft'}
				class="btn {activeSection === 'draft' ? 'btn-primary' : 'btn-outline btn-primary'} rounded-lg px-6 py-2"
			>
				สร้างตารางการแข่งขัน
			</button>
			<button
				onclick={() => activeSection = 'saved'}
				class="btn {activeSection === 'saved' ? 'btn-primary' : 'btn-outline btn-primary'} rounded-lg px-6 py-2"
			>
				ตารางที่บันทึกแล้ว
			</button>
		</div>

		{#if activeSection === 'draft'}
		<!-- Draft Section -->
		<div class="border-base-300 bg-base-200 overflow-hidden rounded-2xl border shadow-xl">
			<div class="bg-base-200 p-8">
				<div class="mb-6 text-center">
					<h2 class="mb-2 text-3xl font-bold">สร้างตารางการแข่งขัน</h2>
				</div>
				
				<!-- Sport Selection -->
				<div class="mb-6">
					<div class="form-control max-w-md mx-auto">
						<label class="label" for="sport-select">
							<span class="label-text font-medium text-lg">เลือกกีฬา</span>
						</label>
						<select
							id="sport-select"
							bind:value={selectedSport}
							class="select select-bordered w-full"
						>
							<option value="">เลือกกีฬา</option>
							{#each sports as sport}
								<option value={sport.$id}>{sport.thai_name}</option>
							{/each}
						</select>
					</div>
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
									<th
										class="text-base-content/70 px-4 py-4 text-center text-xs font-medium tracking-wider uppercase"
										>จัดการ</th
									>
								</tr>
							</thead>
							<tbody class="divide-base-300 divide-y">
								{#each schedules as schedule, index}
									<tr class="hover:bg-base-300">
										<!-- Date Column -->
										<td class="px-4 py-4 text-sm font-medium text-center">
											<button 
												onclick={() => openDateModal(index)}
												class="btn btn-sm {schedule.date ? 'btn-ghost' : 'btn-primary'} w-full"
											>
												{schedule.date || 'แก้ไข'}
											</button>
										</td>
										<!-- Match Column -->
										<td class="px-4 py-4 text-sm font-medium text-center">
											<button 
												onclick={() => openMatchModal(index)}
												class="btn btn-sm {schedule.match !== '-' ? 'btn-ghost' : 'btn-primary'} w-full"
											>
												{schedule.match !== '-' ? schedule.match : 'แก้ไข'}
											</button>
										</td>
										<!-- Time Column -->
										<td class="px-4 py-4 text-sm font-medium text-center">
											<button 
												onclick={() => openTimeModal(index)}
												class="btn btn-sm {schedule.time !== '-' ? 'btn-ghost' : 'btn-primary'} w-full"
											>
												{schedule.time !== '-' ? schedule.time : 'แก้ไข'}
											</button>
										</td>
										<!-- Type Column -->
										<td class="px-4 py-4 text-sm font-medium text-center">
											<button 
												onclick={() => openTypeModal(index)}
												class="btn btn-sm {schedule.type !== '-' ? 'btn-ghost' : 'btn-primary'} w-full"
											>
												{schedule.type !== '-' ? schedule.type : 'แก้ไข'}
											</button>
										</td>
										<!-- Round Column -->
										<td class="px-4 py-4 text-sm font-medium text-center">
											<button 
												onclick={() => openRoundModal(index)}
												class="btn btn-sm {schedule.round !== '-' ? 'btn-ghost' : 'btn-primary'} w-full"
											>
												{schedule.round !== '-' ? schedule.round : 'แก้ไข'}
											</button>
										</td>
										<!-- Group Column -->
										<td class="px-4 py-4 text-sm font-medium text-center">
											<button 
												onclick={() => openGroupModal(index)}
												class="btn btn-sm {schedule.group ? 'btn-ghost' : 'btn-primary'} w-full"
											>
												{schedule.group || 'แก้ไข'}
											</button>
										</td>
										<!-- Teams Column -->
										<td class="px-4 py-4 text-sm font-medium">
											<button 
												onclick={() => openTeamModal(index)}
												class="btn btn-sm {schedule.team1.name !== '-' && schedule.team2.name !== '-' ? 'btn-ghost' : 'btn-primary'} w-full"
											>
												{#if schedule.team1.name !== '-' && schedule.team2.name !== '-'}
													<div class="flex items-center gap-2 justify-center">
														<div class="flex items-center gap-1">
															<div
																class="w-6 h-6 rounded-full {schedule.team1
																	.color} border-2 {schedule.team1.border || 'border-gray-700'}"
															></div>
															<span>{schedule.team1.name}</span>
														</div>
														<span class="font-bold">VS</span>
														<div class="flex items-center gap-1">
															<span>{schedule.team2.name}</span>
															<div
																class="w-6 h-6 rounded-full {schedule.team2
																	.color} border-2 {schedule.team2.border || 'border-gray-700'}"
															></div>
														</div>
													</div>
												{:else}
													แก้ไข
												{/if}
											</button>
										</td>
										<!-- Score Column -->
										<td class="px-4 py-4 text-sm font-medium text-center">{schedule.score}</td>
										<!-- Actions Column -->
										<td class="px-4 py-4 text-sm font-medium text-center">
											<button 
												onclick={() => deleteRow(index)}
												class="btn btn-error btn-sm"
												aria-label="ลบแถว"
											>
												<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
													<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
												</svg>
											</button>
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				</div>
				
				<!-- Action Buttons -->
				<div class="mt-6 flex justify-center gap-4">
					<button 
						onclick={addNewRow}
						class="btn btn-primary"
						disabled={!selectedSport}
					>
						<svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
						</svg>
						เพิ่มแถว
					</button>
					<button 
						onclick={saveDraft}
						class="btn btn-success"
						disabled={schedules.length === 0 || !selectedSport}
					>
						<svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"></path>
						</svg>
						บันทึก
					</button>
				</div>
			</div>
		</div>
		{:else}
		<!-- Saved Schedules Section -->
		<div class="border-base-300 bg-base-200 overflow-hidden rounded-2xl border shadow-xl">
			<div class="bg-base-200 p-8">
				<div class="mb-6 text-center">
					<h2 class="mb-2 text-3xl font-bold">ตารางที่บันทึกแล้ว</h2>
				</div>
				
				{#if savedSchedules.length === 0}
					<div class="text-center py-12">
						<svg class="w-16 h-16 mx-auto mb-4 text-base-content/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
						</svg>
						<p class="text-lg text-base-content/70">ยังไม่มีตารางที่บันทึกไว้</p>
					</div>
				{:else}
					<!-- Display saved schedules grouped by sport -->
					{#each savedSchedules as savedSchedule}
						<div class="mb-8">
							<div class="mb-4 flex items-center justify-between">
								<h3 class="text-xl font-bold">{savedSchedule.sportName}</h3>
								<div class="flex gap-2">
									<button 
										onclick={() => editSavedSchedule(savedSchedule)}
										class="btn btn-sm btn-info"
										aria-label="แก้ไขตารางการแข่งขัน"
									>
										<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
										</svg>
									</button>
									<button 
										onclick={() => deleteSavedSchedule(savedSchedule)}
										class="btn btn-sm btn-error"
										aria-label="ลบตารางการแข่งขัน"
									>
										<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
										</svg>
									</button>
								</div>
							</div>
							
							<div class="border-base-300 bg-base-200 overflow-hidden rounded-xl border">
								<div class="overflow-x-auto">
									<table class="table w-full">
										<thead class="bg-base-300">
											<tr>
												<th class="text-base-content/70 px-4 py-4 text-center text-xs font-medium tracking-wider uppercase">วันที่</th>
												<th class="text-base-content/70 px-4 py-4 text-center text-xs font-medium tracking-wider uppercase">คู่ที่</th>
												<th class="text-base-content/70 px-4 py-4 text-center text-xs font-medium tracking-wider uppercase">เวลา</th>
												<th class="text-base-content/70 px-4 py-4 text-center text-xs font-medium tracking-wider uppercase">ประเภท</th>
												<th class="text-base-content/70 px-4 py-4 text-center text-xs font-medium tracking-wider uppercase">รอบ</th>
												<th class="text-base-content/70 px-4 py-4 text-center text-xs font-medium tracking-wider uppercase">สาย</th>
												<th class="text-base-content/70 px-4 py-4 text-center text-xs font-medium tracking-wider uppercase">การแข่งขัน</th>
												<th class="text-base-content/70 px-4 py-4 text-center text-xs font-medium tracking-wider uppercase">คะแนน</th>
											</tr>
										</thead>
										<tbody class="divide-base-300 divide-y">
											{#each savedSchedule.schedules as schedule}
												<tr class="hover:bg-base-300">
													<td class="px-4 py-4 text-sm font-medium text-center">{schedule.date}</td>
													<td class="px-4 py-4 text-sm font-medium text-center">{schedule.number}</td>
													<td class="px-4 py-4 text-sm font-medium text-center">{schedule.time}</td>
													<td class="px-4 py-4 text-sm font-medium text-center">{schedule.type}</td>
													<td class="px-4 py-4 text-sm font-medium text-center">{schedule.round}</td>
													<td class="px-4 py-4 text-sm font-medium text-center">{schedule.group}</td>
													<td class="px-4 py-4 text-sm font-medium">
														<div class="flex items-center gap-2 justify-center">
															<div class="flex items-center gap-1">
																<div class="w-6 h-6 rounded-full {getColorClassByName(schedule.team1).bgClass} border-2 {getColorClassByName(schedule.team1).borderClass}"></div>
																<span>{schedule.team1}</span>
															</div>
															<span class="font-bold">VS</span>
															<div class="flex items-center gap-1">
																<span>{schedule.team2}</span>
																<div class="w-6 h-6 rounded-full {getColorClassByName(schedule.team2).bgClass} border-2 {getColorClassByName(schedule.team2).borderClass}"></div>
															</div>
														</div>
													</td>
													<td class="px-4 py-4 text-sm font-medium text-center">{schedule.score1} : {schedule.score2}</td>
												</tr>
											{/each}
										</tbody>
									</table>
								</div>
							</div>
						</div>
					{/each}
				{/if}
			</div>
		</div>
		{/if}
	</div>
</div>

<!-- Date Modal -->
{#if showDateModal}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
		<div class="bg-base-100 rounded-2xl shadow-xl p-8 max-w-md w-full mx-4">
			<h3 class="text-2xl font-bold mb-6">เลือกวันที่</h3>
			
			<div class="space-y-4">
				<!-- Date Input -->
				<div class="form-control relative">
					<label class="label" for="date-input">
						<span class="label-text font-medium">วันที่</span>
					</label>
					<button
						type="button"
						onclick={() => showDatePicker = !showDatePicker}
						class="input input-bordered w-full text-left cursor-pointer flex items-center justify-between"
					>
						<span class={formData.date ? '' : 'text-base-content/50'}>
							{getDisplayDate()}
						</span>
						<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
						</svg>
					</button>

					<!--     Thai Calendar -->
					{#if showDatePicker}
						<!-- Backdrop to close on click outside -->
						<div 
							class="fixed inset-0 z-10" 
							onclick={() => showDatePicker = false}
						></div>
						<div class="absolute top-full left-0 mt-2 bg-base-100 border border-base-300 rounded-lg shadow-xl p-4 z-20 w-80"
							onclick={(e) => e.stopPropagation()}
						>
							<!-- Month/Year Header -->
							<div class="flex items-center justify-between mb-4">
								<button type="button" onclick={previousMonth} class="btn btn-sm btn-ghost" aria-label="เดือนก่อนหน้า">
									<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
									</svg>
								</button>
								<span class="font-semibold">
									{thaiMonthsFull[currentMonth]} {currentYear + 543}
								</span>
								<button type="button" onclick={nextMonth} class="btn btn-sm btn-ghost" aria-label="เดือนถัดไป">
									<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
									</svg>
								</button>
							</div>

							<!-- Day Headers -->
							<div class="grid grid-cols-7 gap-1 mb-2">
								{#each thaiDaysShort as day}
									<div class="text-center text-xs font-medium text-base-content/70 py-1">
										{day}
									</div>
								{/each}
							</div>

							<!-- Calendar Days -->
							<div class="grid grid-cols-7 gap-1">
								{#each generateCalendar() as day}
									{#if day === null}
										<div class="aspect-square"></div>
									{:else}
										<button
											type="button"
											onclick={() => selectDate(day)}
											class="aspect-square flex items-center justify-center rounded-lg text-sm hover:bg-base-300 transition-colors
												{selectedDate && selectedDate.getDate() === day && selectedDate.getMonth() === currentMonth && selectedDate.getFullYear() === currentYear
													? 'bg-primary text-primary-content font-bold'
													: ''}"
										>
											{day}
										</button>
									{/if}
								{/each}
							</div>
						</div>
					{/if}
				</div>
			</div>

			<!-- Action Buttons -->
			<div class="flex gap-3 mt-8">
				<button 
					onclick={closeAllModals}
					class="btn btn-outline flex-1"
				>
					ยกเลิก
				</button>
				<button 
					onclick={saveDate}
					class="btn btn-primary flex-1"
					disabled={!formData.date}
				>
					บันทึก
				</button>
			</div>
		</div>
	</div>
{/if}

<!-- Match Modal -->
{#if showMatchModal}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
		<div class="bg-base-100 rounded-2xl shadow-xl p-8 max-w-md w-full mx-4">
			<h3 class="text-2xl font-bold mb-6">คู่ที่</h3>
			
			<div class="space-y-4">
				<div class="form-control">
					<label class="label" for="match-input">
						<span class="label-text font-medium">คู่ที่</span>
					</label>
					<input
						id="match-input"
						type="number"
						min="1"
						max="99"
						bind:value={formData.match}
						class="input input-bordered w-full"
						placeholder="1-99"
					/>
				</div>
			</div>

			<div class="flex gap-3 mt-8">
				<button 
					onclick={closeAllModals}
					class="btn btn-outline flex-1"
				>
					ยกเลิก
				</button>
				<button 
					onclick={saveMatch}
					class="btn btn-primary flex-1"
					disabled={!formData.match}
				>
					บันทึก
				</button>
			</div>
		</div>
	</div>
{/if}

<!-- Time Modal -->
{#if showTimeModal}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
		<div class="bg-base-100 rounded-2xl shadow-xl p-8 max-w-md w-full mx-4">
			<h3 class="text-2xl font-bold mb-6">เลือกเวลา</h3>
			
			<div class="space-y-4">
				<div class="form-control relative">
					<label class="label" for="time-input">
						<span class="label-text font-medium">เวลา</span>
					</label>
					<button
						type="button"
						onclick={() => showTimePicker = !showTimePicker}
						class="input input-bordered w-full text-left cursor-pointer flex items-center justify-between"
					>
						<span class={formData.time ? '' : 'text-base-content/50'}>
							{formData.time || 'เลือกเวลา'}
						</span>
						<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
						</svg>
					</button>

					{#if showTimePicker}
						<!-- Backdrop to close on click outside -->
						<div 
							class="fixed inset-0 z-10" 
							onclick={() => showTimePicker = false}
						></div>
						<div class="absolute top-full left-0 mt-2 bg-base-100 border border-base-300 rounded-lg shadow-xl p-4 z-20 w-64"
							onclick={(e) => e.stopPropagation()}
						>
							<div class="text-center font-semibold mb-4">เลือกเวลา</div>
							<div class="flex gap-4 items-center justify-center mb-4">
								<div class="flex flex-col items-center">
									<button type="button" onclick={() => selectedHour = (selectedHour + 1) % 24} class="btn btn-sm btn-ghost" aria-label="เพิ่มชั่วโมง">
										<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7"></path>
										</svg>
									</button>
									<div class="text-3xl font-bold my-2 w-16 text-center">
										{String(selectedHour).padStart(2, '0')}
									</div>
									<button type="button" onclick={() => selectedHour = (selectedHour - 1 + 24) % 24} class="btn btn-sm btn-ghost" aria-label="ลดชั่วโมง">
										<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
										</svg>
									</button>
									<span class="text-xs mt-1">ชั่วโมง</span>
								</div>
								
								<span class="text-3xl font-bold">:</span>
								
								<div class="flex flex-col items-center">
									<button type="button" onclick={() => selectedMinute = (selectedMinute + 1) % 60} class="btn btn-sm btn-ghost" aria-label="เพิ่มนาที">
										<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7"></path>
										</svg>
									</button>
									<div class="text-3xl font-bold my-2 w-16 text-center">
										{String(selectedMinute).padStart(2, '0')}
									</div>
									<button type="button" onclick={() => selectedMinute = (selectedMinute - 1 + 60) % 60} class="btn btn-sm btn-ghost" aria-label="ลดนาที">
										<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
										</svg>
									</button>
									<span class="text-xs mt-1">นาที</span>
								</div>
							</div>
							<button type="button" onclick={selectTime} class="btn btn-primary w-full">
								ตกลง
							</button>
						</div>
					{/if}
				</div>
			</div>

			<div class="flex gap-3 mt-8">
				<button 
					onclick={closeAllModals}
					class="btn btn-outline flex-1"
				>
					ยกเลิก
				</button>
				<button 
					onclick={saveTime}
					class="btn btn-primary flex-1"
					disabled={!formData.time}
				>
					บันทึก
				</button>
			</div>
		</div>
	</div>
{/if}

<!-- Type Modal -->
{#if showTypeModal}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
		<div class="bg-base-100 rounded-2xl shadow-xl p-8 max-w-md w-full mx-4">
			<h3 class="text-2xl font-bold mb-6">ประเภท</h3>
			
			<div class="space-y-4">
				<div class="form-control">
					<label class="label" for="type-select">
						<span class="label-text font-medium">ประเภท</span>
					</label>
					<select
						id="type-select"
						bind:value={formData.type}
						class="select select-bordered w-full"
					>
						<option value="">เลือกประเภท</option>
						{#each types as type}
							<option value={type.thai_name}>{type.thai_name}</option>
						{/each}
					</select>
				</div>
			</div>

			<div class="flex gap-3 mt-8">
				<button 
					onclick={closeAllModals}
					class="btn btn-outline flex-1"
				>
					ยกเลิก
				</button>
				<button 
					onclick={saveType}
					class="btn btn-primary flex-1"
					disabled={!formData.type}
				>
					บันทึก
				</button>
			</div>
		</div>
	</div>
{/if}

<!-- Round Modal -->
{#if showRoundModal}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
		<div class="bg-base-100 rounded-2xl shadow-xl p-8 max-w-md w-full mx-4">
			<h3 class="text-2xl font-bold mb-6">รอบ</h3>
			
			<div class="space-y-4">
				<div class="form-control">
					<label class="label" for="round-select">
						<span class="label-text font-medium">รอบ</span>
					</label>
					<select
						id="round-select"
						bind:value={formData.round}
						class="select select-bordered w-full"
					>
						<option value="">เลือกรอบ</option>
						<option value="แรก">แรก</option>
						<option value="รอง">รอง</option>
						<option value="ชิงที่3">ชิงที่3</option>
						<option value="ชิงที่1">ชิงที่1</option>
					</select>
				</div>
			</div>

			<div class="flex gap-3 mt-8">
				<button 
					onclick={closeAllModals}
					class="btn btn-outline flex-1"
				>
					ยกเลิก
				</button>
				<button 
					onclick={saveRound}
					class="btn btn-primary flex-1"
					disabled={!formData.round}
				>
					บันทึก
				</button>
			</div>
		</div>
	</div>
{/if}

<!-- Group Modal -->
{#if showGroupModal}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
		<div class="bg-base-100 rounded-2xl shadow-xl p-8 max-w-md w-full mx-4">
			<h3 class="text-2xl font-bold mb-6">สาย</h3>
			
			<div class="space-y-4">
				<div class="form-control">
					<label class="label" for="group-select">
						<span class="label-text font-medium">สาย</span>
					</label>
					<select
						id="group-select"
						bind:value={formData.group}
						class="select select-bordered w-full"
					>
						<option value="">เลือกสาย</option>
						<option value="A">A</option>
						<option value="B">B</option>
                        <option value="-">-</option>
					</select>
				</div>
			</div>

			<div class="flex gap-3 mt-8">
				<button 
					onclick={closeAllModals}
					class="btn btn-outline flex-1"
				>
					ยกเลิก
				</button>
				<button 
					onclick={saveGroup}
					class="btn btn-primary flex-1"
				>
					บันทึก
				</button>
			</div>
		</div>
	</div>
{/if}

<!-- Team Colors Modal -->
{#if showTeamModal}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
		<div class="bg-base-100 rounded-2xl shadow-xl p-8 max-w-md w-full mx-4">
			<h3 class="text-2xl font-bold mb-6">เลือกสีทีม</h3>
			
			<div class="space-y-4">
				<!-- Team 1 Color -->
				<div class="form-control">
					<label class="label" for="team1-color">
						<span class="label-text font-medium">สีทีม 1</span>
					</label>
					<select
						id="team1-color"
						bind:value={formData.team1Color}
						class="select select-bordered w-full"
					>
						<option value="">เลือกสี</option>
						{#each colorOptions as color}
							<option value={color.value}>{color.name}</option>
						{/each}
					</select>
					{#if formData.team1Color}
						<div class="mt-2 flex items-center gap-2">
							<div class="w-8 h-8 rounded-full {getColorByValue(formData.team1Color)?.bgClass} border-2 {getColorByValue(formData.team1Color)?.borderClass}"></div>
							<span>{getColorByValue(formData.team1Color)?.name}</span>
						</div>
					{/if}
				</div>

				<!-- Team 2 Color -->
				<div class="form-control">
					<label class="label" for="team2-color">
						<span class="label-text font-medium">สีทีม 2</span>
					</label>
					<select
						id="team2-color"
						bind:value={formData.team2Color}
						class="select select-bordered w-full"
					>
						<option value="">เลือกสี</option>
						{#each getAvailableColors(formData.team1Color) as color}
							<option value={color.value}>{color.name}</option>
						{/each}
					</select>
					{#if formData.team2Color}
						<div class="mt-2 flex items-center gap-2">
							<div class="w-8 h-8 rounded-full {getColorByValue(formData.team2Color)?.bgClass} border-2 {getColorByValue(formData.team2Color)?.borderClass}"></div>
							<span>{getColorByValue(formData.team2Color)?.name}</span>
						</div>
					{/if}
				</div>
			</div>

			<div class="flex gap-3 mt-8">
				<button 
					onclick={closeAllModals}
					class="btn btn-outline flex-1"
				>
					ยกเลิก
				</button>
				<button 
					onclick={saveTeams}
					class="btn btn-primary flex-1"
					disabled={!formData.team1Color || !formData.team2Color}
				>
					บันทึก
				</button>
			</div>
		</div>
	</div>
{/if}

<!-- Alert Modal -->
{#if showAlertModal}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
		<div class="bg-base-100 rounded-2xl shadow-xl p-8 max-w-md w-full mx-4">
			<div class="flex items-center gap-3 mb-6">
				<div class="flex-shrink-0">
					<svg class="w-8 h-8 text-info" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
					</svg>
				</div>
				<h3 class="text-xl font-bold">แจ้งเตือน</h3>
			</div>
			
			<p class="text-base mb-8">{alertMessage}</p>

			<div class="flex justify-end">
				<button 
					onclick={() => showAlertModal = false}
					class="btn btn-primary px-8"
				>
					ตกลง
				</button>
			</div>
		</div>
	</div>
{/if}

<!-- Confirm Modal -->
{#if showConfirmModal}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
		<div class="bg-base-100 rounded-2xl shadow-xl p-8 max-w-md w-full mx-4">
			<div class="flex items-center gap-3 mb-6">
				<div class="flex-shrink-0">
					<svg class="w-8 h-8 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
					</svg>
				</div>
				<h3 class="text-xl font-bold">ยืนยันการดำเนินการ</h3>
			</div>
			
			<p class="text-base mb-8">{confirmMessage}</p>

			<div class="flex gap-3 justify-end">
				<button 
					onclick={handleCancelConfirm}
					class="btn btn-outline px-6"
				>
					ยกเลิก
				</button>
				<button 
					onclick={handleConfirm}
					class="btn btn-error px-6"
				>
					ยืนยัน
				</button>
			</div>
		</div>
	</div>
{/if}

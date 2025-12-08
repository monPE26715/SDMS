<script lang="ts">
	import { onMount } from 'svelte';
	import { t } from '$lib/i18n';
	import {
		sportTypes,
		getAllSports,
		createMatchmakingSchedule,
		matchmaking,
		deleteMatchmakingSchedule,
		updateMatchmakingScore,
		updateMatchmakingOnline,
		updateMatchmakingSchedule,
		syncOverallTable
	} from '$lib/utils';
	import type { PageData } from './$types';

	const { data }: { data: PageData } = $props();

	// Get filtered and sorted sports from page data
	const sports = (data as any).sports || [];

	// Orientation detection
	let isPortrait = $state(false);

	onMount(() => {
		const portraitQuery = window.matchMedia('(orientation: portrait)');

		// Set initial value
		isPortrait = portraitQuery.matches;

		// Listen for changes
		const handler = (e: MediaQueryListEvent) => {
			isPortrait = e.matches;
		};

		portraitQuery.addEventListener('change', handler);

		return () => portraitQuery.removeEventListener('change', handler);
	});

	// Tie-break resolution: extract advancing teams from รอบรอง (semi-final) matches
	// This resolves ties automatically by seeing which teams are scheduled in รอบรอง
	function getAdvancingTeamsFromSemiFinals(group: string): string[] {
		const advancingTeams = new Set<string>();
		for (const s of schedules) {
			// Look for รอบรอง matches
			if (s.round !== 'รอง') continue;
			// Collect teams participating in semi-finals
			if (s.team1?.name && s.team1.name !== '-') advancingTeams.add(s.team1.name);
			if (s.team2?.name && s.team2.name !== '-') advancingTeams.add(s.team2.name);
		}
		return Array.from(advancingTeams);
	}

	function computePointsForGroup(group: string) {
		// Aggregate points for teams within a group from saved schedules
		const table = new Map<string, number>();
		for (const s of schedules) {
			if (s.group !== group) continue;
			// Only consider group-stage matches (แรก round)
			if (s.round && (s.round.includes('ชิง') || s.round === 'รอง')) continue;
			// Parse score
			const [rawA, rawB] = String(s.score)
				.split(':')
				.map((x: string) => x.trim());
			if (!rawA || !rawB || rawA === '-' || rawB === '-') continue;
			const a = parseInt(rawA);
			const b = parseInt(rawB);
			// Initialize teams
			if (s.team1?.name && s.team1.name !== '-')
				table.set(s.team1.name, table.get(s.team1.name) || 0);
			if (s.team2?.name && s.team2.name !== '-')
				table.set(s.team2.name, table.get(s.team2.name) || 0);
			// Determine match result using sentinel rules
			let result: 'A' | 'B' | 'D' | null = null;
			if (a === 99 && b === 0) result = 'A';
			else if (a === 0 && b === 99) result = 'B';
			else if (a === 99 && b === 99) result = 'D';
			else if (!Number.isNaN(a) && !Number.isNaN(b)) {
				if (a > b) result = 'A';
				else if (b > a) result = 'B';
				else result = 'D';
			}
			// Points: win=3, draw=1, loss=0
			if (result === 'A') table.set(s.team1.name, (table.get(s.team1.name) || 0) + 3);
			if (result === 'B') table.set(s.team2.name, (table.get(s.team2.name) || 0) + 3);
			if (result === 'D') {
				if (s.team1?.name && s.team1.name !== '-')
					table.set(s.team1.name, (table.get(s.team1.name) || 0) + 1);
				if (s.team2?.name && s.team2.name !== '-')
					table.set(s.team2.name, (table.get(s.team2.name) || 0) + 1);
			}
		}
		return Array.from(table.entries()).map(([name, points]) => ({ name, points }));
	}

	// State for modal
	let showDateModal = $state(false);
	let showMatchModal = $state(false);
	let showTimeModal = $state(false);
	let showTypeModal = $state(false);
	let showRoundModal = $state(false);
	let showGroupModal = $state(false);
	let showTeamModal = $state(false);
	let showScoreModal = $state(false);

	let showDatePicker = $state(false);
	let showTimePicker = $state(false);

	// Nested modal states for mobile
	let showCalendarModal = $state(false);
	let showTimePickerModal = $state(false);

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

	// Custom alert/confirm modals
	let showAlertModal = $state(false);
	let alertMessage = $state('');
	let showConfirmModal = $state(false);
	let confirmMessage = $state('');
	let confirmCallback = $state<(() => void) | null>(null);

	// Loading modal (for fetching data)
	let showLoadingModal = $state(false);
	let loadingMessage = $state('');

	// Progress modal (for save/online/offline operations)
	let showProgressModal = $state(false);
	let progressMessage = $state('');
	let progressPercent = $state(0);
	let progressCurrent = $state(0);
	let progressTotal = $state(0);

	let currentData = $state('');

	// Form data
	let formData = $state({
		date: '',
		match: '',
		time: '',
		type: '',
		round: '',
		group: '',
		team1Color: '',
		team2Color: '',
		score1: '',
		score2: ''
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

	// Load saved schedules when sport changes
	$effect(() => {
		if (selectedSport) {
			// Show loading modal when sport selection changes
			showLoadingModal = true;
			loadingMessage = 'กำลังโหลดข้อมูล...';

			loadSavedSchedules();
		} else {
			schedules = [];
		}
	});

	async function loadSavedSchedules() {
		try {
			if (!selectedSport) return;

			const allSchedules = await matchmaking();

			// Filter schedules for current sport
			const sportSchedules = allSchedules.filter((s: any) => s.sport === selectedSport);
			// Convert saved schedules to draft format and add to schedules array
			const loadedSchedules = sportSchedules.map((schedule: any) => ({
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
				score: `${schedule.score1 !== null && schedule.score1 !== undefined ? schedule.score1 : '-'} : ${schedule.score2 !== null && schedule.score2 !== undefined ? schedule.score2 : '-'}`,
				saved: true,
				online: schedule.online || false,
				$id: schedule.$id
			}));

			schedules = loadedSchedules;
			sortSchedules();
			console.log(schedules);

			// Close loading modal
			showLoadingModal = false;
			// After load, check for tie-break in football
			detectAndPromptTieBreak();
		} catch (error) {
			showLoadingModal = false;
			console.error('Error loading saved schedules:', error);
		}
	}

	// Time picker state
	let selectedHour = $state(0);
	let selectedMinute = $state(0);
	let isHourInputFocused = $state(false);
	let isMinuteInputFocused = $state(false);

	// Schedules array (draft)
	let schedules = $state<any[]>([]);

	// Current editing index
	let editingIndex = $state<number | null>(null);

	// Saved schedules from database
	let savedSchedules = $state<any[]>([]);

	// Helper function to parse Thai date back to Date object for sorting
	function parseDateFromThai(thaiDateString: string): Date | null {
		if (!thaiDateString) return null;

		// Thai date format: "วันอังคาร 19 พ.ย. 67" or similar
		const parts = thaiDateString.split(' ');
		if (parts.length < 4) return null;

		const day = parseInt(parts[1]);
		const monthStr = parts[2];
		const year = parseInt(parts[3]) + 2500; // Convert BE short year to full BE year

		// Find month index
		const monthIndex = thaiMonths.indexOf(monthStr);
		if (monthIndex === -1) return null;

		// Convert BE to AD
		const adYear = year - 543;

		return new Date(adYear, monthIndex, day);
	}

	// Sort schedules by date and time
	function sortSchedules() {
		schedules.sort((a, b) => {
			// Parse dates
			const dateA = parseDateFromThai(a.date);
			const dateB = parseDateFromThai(b.date);

			// If both dates exist, compare them
			if (dateA && dateB) {
				const dateDiff = dateA.getTime() - dateB.getTime();

				// If dates are the same, sort by match number, then time
				if (dateDiff === 0) {
					const matchA = a.match !== '-' ? parseInt(a.match) : 999;
					const matchB = b.match !== '-' ? parseInt(b.match) : 999;
					const matchDiff = matchA - matchB;

					// If match numbers are the same, sort by time
					if (matchDiff === 0) {
						const timeA = a.time !== '-' ? a.time : '99:99';
						const timeB = b.time !== '-' ? b.time : '99:99';
						return timeA.localeCompare(timeB);
					}

					return matchDiff;
				}

				return dateDiff;
			}

			// Put items without dates at the end
			if (!dateA && dateB) return 1;
			if (dateA && !dateB) return -1;

			return 0;
		});
	}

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
			score: '- : -',
			saved: false,
			online: false,
			$id: null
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
			team2Color: '',
			score1: '',
			score2: ''
		};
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
	const thaiMonths = [
		'ม.ค.',
		'ก.พ.',
		'มี.ค.',
		'เม.ย.',
		'พ.ค.',
		'มิ.ย.',
		'ก.ค.',
		'ส.ค.',
		'ก.ย.',
		'ต.ค.',
		'พ.ย.',
		'ธ.ค.'
	];
	const thaiMonthsFull = [
		'มกราคม',
		'กุมภาพันธ์',
		'มีนาคม',
		'เมษายน',
		'พฤษภาคม',
		'มิถุนายน',
		'กรกฎาคม',
		'สิงหาคม',
		'กันยายน',
		'ตุลาคม',
		'พฤศจิกายน',
		'ธันวาคม'
	];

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
		showCalendarModal = false;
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
		const schedule = schedules[index];

		// Prevent editing if schedule is online
		if (schedule.online) {
			showAlert('ไม่สามารถแก้ไขตารางที่เผยแพร่ออนไลน์แล้ว กรุณาปิดการเผยแพร่ก่อน');
			return;
		}

		editingIndex = index;
		showDateModal = true;
		const today = new Date();
		currentMonth = today.getMonth();
		currentYear = today.getFullYear();
		// Keep existing date if already set
		// formData.date is already bound, so it will show current value
	}

	function openMatchModal(index: number) {
		const schedule = schedules[index];

		// Prevent editing if schedule is online
		if (schedule.online) {
			showAlert('ไม่สามารถแก้ไขตารางที่เผยแพร่ออนไลน์แล้ว กรุณาปิดการเผยแพร่ก่อน');
			return;
		}

		editingIndex = index;
		formData.match = schedule.match !== '-' ? schedule.match : '';
		showMatchModal = true;
	}

	function openTimeModal(index: number) {
		const schedule = schedules[index];

		// Prevent editing if schedule is online
		if (schedule.online) {
			showAlert('ไม่สามารถแก้ไขตารางที่เผยแพร่ออนไลน์แล้ว กรุณาปิดการเผยแพร่ก่อน');
			return;
		}

		editingIndex = index;
		if (schedule.time !== '-') {
			formData.time = schedule.time;
			// Parse existing time if set
			const [hours, minutes] = schedule.time.split(':').map(Number);
			selectedHour = hours || 0;
			selectedMinute = minutes || 0;
		} else {
			formData.time = '';
			selectedHour = 0;
			selectedMinute = 0;
		}
		showTimeModal = true;

		// Initialize scroll positions after modal is shown
		setTimeout(() => {
			const hourContainer = document.getElementById('hour-scroll');
			const minuteContainer = document.getElementById('minute-scroll');
			if (hourContainer) hourContainer.scrollTop = selectedHour * 48;
			if (minuteContainer) minuteContainer.scrollTop = selectedMinute * 48;
		}, 0);
	}

	function openTypeModal(index: number) {
		const schedule = schedules[index];

		// Prevent editing if schedule is online
		if (schedule.online) {
			showAlert('ไม่สามารถแก้ไขตารางที่เผยแพร่ออนไลน์แล้ว กรุณาปิดการเผยแพร่ก่อน');
			return;
		}

		editingIndex = index;
		formData.type = schedule.type !== '-' ? schedule.type : '';
		showTypeModal = true;
	}

	function openRoundModal(index: number) {
		const schedule = schedules[index];

		// Prevent editing if schedule is online
		if (schedule.online) {
			showAlert('ไม่สามารถแก้ไขตารางที่เผยแพร่ออนไลน์แล้ว กรุณาปิดการเผยแพร่ก่อน');
			return;
		}

		editingIndex = index;
		formData.round = schedule.round !== '-' ? schedule.round : '';
		showRoundModal = true;
	}

	function openGroupModal(index: number) {
		const schedule = schedules[index];

		// Prevent editing if schedule is online
		if (schedule.online) {
			showAlert('ไม่สามารถแก้ไขตารางที่เผยแพร่ออนไลน์แล้ว กรุณาปิดการเผยแพร่ก่อน');
			return;
		}

		editingIndex = index;
		formData.group = schedule.group || '';
		showGroupModal = true;
	}

	function openTeamModal(index: number) {
		const schedule = schedules[index];

		// Prevent editing if schedule is online
		if (schedule.online) {
			showAlert('ไม่สามารถแก้ไขตารางที่เผยแพร่ออนไลน์แล้ว กรุณาปิดการเผยแพร่ก่อน');
			return;
		}

		editingIndex = index;
		// Load existing team colors if set
		if (schedule.team1.name !== '-') {
			const color1 = colorOptions.find((c) => c.name === schedule.team1.name);
			formData.team1Color = color1?.value || '';
		} else {
			formData.team1Color = '';
		}
		if (schedule.team2.name !== '-') {
			const color2 = colorOptions.find((c) => c.name === schedule.team2.name);
			formData.team2Color = color2?.value || '';
		} else {
			formData.team2Color = '';
		}
		showTeamModal = true;
	}

	function openScoreModal(index: number) {
		editingIndex = index;
		const schedule = schedules[index];
		// Parse existing scores if available
		const scoreParts = schedule.score.split(':').map((s: string) => s.trim());
		formData.score1 = scoreParts[0] !== '-' ? scoreParts[0] : '';
		formData.score2 = scoreParts[1] !== '-' ? scoreParts[1] : '';
		showScoreModal = true;
	}

	function closeAllModals() {
		showDateModal = false;
		showMatchModal = false;
		showTimeModal = false;
		showTypeModal = false;
		showRoundModal = false;
		showGroupModal = false;
		showTeamModal = false;
		showScoreModal = false;
		showDatePicker = false;
		showTimePicker = false;
		showCalendarModal = false;
		showTimePickerModal = false;
	}

	function saveDate() {
		if (formData.date && editingIndex !== null) {
			schedules[editingIndex].date = formatDateThai(formData.date);
			// Mark as unsaved if it was previously saved
			if (schedules[editingIndex].saved) {
				schedules[editingIndex].saved = false;
			}
			sortSchedules();
			closeAllModals();
		}
	}

	function saveMatch() {
		if (formData.match && editingIndex !== null) {
			schedules[editingIndex].match = formData.match;
			// Mark as unsaved if it was previously saved
			if (schedules[editingIndex].saved) {
				schedules[editingIndex].saved = false;
			}
			closeAllModals();
		}
	}

	function saveTime() {
		if (formData.time && editingIndex !== null) {
			schedules[editingIndex].time = formData.time;
			// Mark as unsaved if it was previously saved
			if (schedules[editingIndex].saved) {
				schedules[editingIndex].saved = false;
			}
			sortSchedules();
			closeAllModals();
		}
	}

	function saveType() {
		if (formData.type && editingIndex !== null) {
			schedules[editingIndex].type = formData.type;
			// Mark as unsaved if it was previously saved
			if (schedules[editingIndex].saved) {
				schedules[editingIndex].saved = false;
			}
			closeAllModals();
		}
	}

	function saveRound() {
		if (formData.round && editingIndex !== null) {
			schedules[editingIndex].round = formData.round;
			// Mark as unsaved if it was previously saved
			if (schedules[editingIndex].saved) {
				schedules[editingIndex].saved = false;
			}
			closeAllModals();
		}
	}

	function saveGroup() {
		if (editingIndex !== null) {
			schedules[editingIndex].group = formData.group;
			// Mark as unsaved if it was previously saved
			if (schedules[editingIndex].saved) {
				schedules[editingIndex].saved = false;
			}
			closeAllModals();
		}
	}

	function saveTeams() {
		if (editingIndex !== null) {
			if (formData.team1Color) {
				const color1 = getColorByValue(formData.team1Color);
				if (color1) {
					schedules[editingIndex].team1 = {
						name: color1.name,
						color: color1.bgClass,
						border: color1.borderClass
					};
				}
			} else {
				// Set to default/empty if no color selected
				schedules[editingIndex].team1 = {
					name: '-',
					color: 'bg-gray-500',
					border: 'border-gray-700'
				};
			}

			if (formData.team2Color) {
				const color2 = getColorByValue(formData.team2Color);
				if (color2) {
					schedules[editingIndex].team2 = {
						name: color2.name,
						color: color2.bgClass,
						border: color2.borderClass
					};
				}
			} else {
				// Set to default/empty if no color selected
				schedules[editingIndex].team2 = {
					name: '-',
					color: 'bg-gray-500',
					border: 'border-gray-700'
				};
			}

			// Mark as unsaved if it was previously saved
			if (schedules[editingIndex].saved) {
				schedules[editingIndex].saved = false;
			}
			closeAllModals();
		}
	}

	async function saveScore() {
		if (editingIndex === null) return;

		const schedule = schedules[editingIndex];

		// Only allow score editing for saved schedules
		if (!schedule.saved || !schedule.$id) {
			showAlert('กรุณาบันทึกตารางก่อนแก้ไขคะแนน');
			return;
		}

		try {
			const score1Val =
				formData.score1 !== '' && formData.score1 !== null && formData.score1 !== undefined
					? parseInt(formData.score1)
					: null;
			const score2Val =
				formData.score2 !== '' && formData.score2 !== null && formData.score2 !== undefined
					? parseInt(formData.score2)
					: null;

			await updateMatchmakingScore(selectedSport, schedule.$id, score1Val, score2Val);

			// Update local state
			schedules[editingIndex].score =
				`${formData.score1 !== '' && formData.score1 !== null && formData.score1 !== undefined ? formData.score1 : '-'} : ${formData.score2 !== '' && formData.score2 !== null && formData.score2 !== undefined ? formData.score2 : '-'}`;

			showAlert('บันทึกคะแนนสำเร็จ!');
			closeAllModals();
		} catch (error) {
			console.error('Error saving score:', error);
			showAlert('เกิดข้อผิดพลาดในการบันทึกคะแนน');
		}
	}

	// Toggle online status for all schedules
	async function toggleOnline() {
		if (!selectedSport) {
			showAlert('กรุณาเลือกกีฬาก่อน');
			return;
		}

		// Check if all schedules are saved
		const allSaved = schedules.every((schedule) => schedule.saved && schedule.$id);

		if (!allSaved) {
			showAlert('กรุณาบันทึกตารางทั้งหมดก่อนเปลี่ยนสถานะออนไลน์');
			return;
		}

		if (schedules.length === 0) {
			showAlert('ไม่มีตารางที่จะเผยแพร่');
			return;
		}

		// Check if ALL schedules are online - only if all are online, toggle to offline
		// Otherwise, set all to online
		const allOnline = schedules.every((schedule) => schedule.online);
		const newOnlineStatus = !allOnline;

		// Show progress modal
		showProgressModal = true;
		progressMessage = newOnlineStatus ? 'กำลังเผยแพร่ออนไลน์...' : 'กำลังปิดการเผยแพร่...';
		progressTotal = schedules.length;
		progressCurrent = 0;
		progressPercent = 0;

		try {
			// Update all schedules
			for (let i = 0; i < schedules.length; i++) {
				const schedule = schedules[i];
				if (schedule.$id) {
					await updateMatchmakingOnline(selectedSport, schedule.$id, newOnlineStatus);
					schedules[i].online = newOnlineStatus;

					// Update progress
					progressCurrent = i + 1;
					progressPercent = Math.round((progressCurrent / progressTotal) * 100);
				}
			}

			setTimeout(() => {
				showProgressModal = false;
				showAlert(newOnlineStatus ? 'เผยแพร่ออนไลน์สำเร็จ' : 'ยกเลิกการเผยแพร่สำเร็จ');
			}, 300);
		} catch (error) {
			showProgressModal = false;
			console.error('Error toggling online status:', error);
			showAlert(
				`เกิดข้อผิดพลาดในการเปลี่ยนสถานะออนไลน์: ${(error as any).message || 'Unknown error'}`
			);
		}
	}

	function formatTime(hour: number, minute: number) {
		return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
	}

	function selectTime() {
		formData.time = formatTime(selectedHour, selectedMinute);
		showTimePicker = false;
		showTimePickerModal = false;
	}

	function getColorByValue(value: string) {
		return colorOptions.find((c) => c.value === value);
	}

	function getAvailableColors(excludeColor: string) {
		return colorOptions.filter((c) => c.value !== excludeColor);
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
		confirmCallback = callback;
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

	// Save individual row to database
	async function saveRow(index: number) {
		if (!selectedSport) {
			showAlert('กรุณาเลือกกีฬาก่อนบันทึก');
			return;
		}

		const schedule = schedules[index];

		// Check if schedule is complete (type, group, and teams can be blank)
		if (
			!schedule.date ||
			schedule.match === '-' ||
			schedule.time === '-' ||
			schedule.round === '-'
		) {
			showAlert('กรุณากรอกข้อมูล: วันที่, คู่ที่, เวลา, รอบ');
			return;
		}

		// Show progress
		showProgressModal = true;
		progressMessage = 'กำลังบันทึก...';
		progressPercent = 50;
		progressCurrent = 1;
		progressTotal = 1;

		try {
			// Get sport English name (sport_id) for storage
			const sport = sports.find((s: any) => s.sport_id === selectedSport);
			const sportName = sport?.sport_id || selectedSport;

			const matchNumber = schedule.match && schedule.match !== '-' ? parseInt(schedule.match) : 0;

			// Check if this is an update (has $id) or a new record
			if (schedule.$id) {
				// Update existing record
				await updateMatchmakingSchedule(
					schedule.$id,
					sportName,
					schedule.date || '',
					matchNumber,
					schedule.time === '-' ? '' : schedule.time || '',
					schedule.type === '-' ? '' : schedule.type || '',
					schedule.round === '-' ? '' : schedule.round || '',
					schedule.group || '',
					schedule.team1.name === '-' ? '' : schedule.team1.name || '',
					schedule.team2.name === '-' ? '' : schedule.team2.name || '',
					null,
					null
				);
			} else {
				// Create new record
				const result = await createMatchmakingSchedule(
					sportName,
					schedule.date || '',
					matchNumber,
					schedule.time === '-' ? '' : schedule.time || '',
					schedule.type === '-' ? '' : schedule.type || '',
					schedule.round === '-' ? '' : schedule.round || '',
					schedule.group || '',
					schedule.team1.name === '-' ? '' : schedule.team1.name || '',
					schedule.team2.name === '-' ? '' : schedule.team2.name || '',
					null,
					null
				);

				// Store the ID for future updates
				schedules[index].$id = result.$id;
			}

			// Mark as saved
			schedules[index].saved = true;
			schedules[index].online = false;

			progressPercent = 100;
			setTimeout(() => {
				showProgressModal = false;
				showAlert('บันทึกสำเร็จ!');
			}, 300);
		} catch (error) {
			showProgressModal = false;
			console.error('Error saving schedule:', error);
			console.error('Error details:', JSON.stringify(error, null, 2));
			showAlert('เกิดข้อผิดพลาดในการบันทึก: ' + (error as any).message);
		}
	}

	// Save all unsaved rows to database
	async function saveAllRows() {
		if (!selectedSport) {
			showAlert('กรุณาเลือกกีฬาก่อนบันทึก');
			return;
		}

		const unsavedSchedules = schedules.filter((s) => !s.saved);

		if (unsavedSchedules.length === 0) {
			showAlert('ไม่มีตารางที่ต้องบันทึก');
			return;
		}

		try {
			const sport = sports.find((s: any) => s.sport_id === selectedSport);
			const sportName = sport?.sport_id || selectedSport;

			let savedCount = 0;
			let errorCount = 0;

			// Show progress modal
			showProgressModal = true;
			progressMessage = 'กำลังบันทึกตาราง...';
			progressTotal = unsavedSchedules.length;
			progressCurrent = 0;
			progressPercent = 0;

			for (let i = 0; i < schedules.length; i++) {
				const schedule = schedules[i];

				if (schedule.saved) continue;

				// Check if schedule is complete (type and group can be blank)
				console.log('Validating schedule:', {
					index: i,
					date: schedule.date,
					match: schedule.match,
					time: schedule.time,
					type: schedule.type,
					round: schedule.round,
					group: schedule.group,
					team1: schedule.team1.name,
					team2: schedule.team2.name
				});

				if (
					!schedule.date ||
					schedule.match === '-' ||
					schedule.time === '-' ||
					schedule.round === '-'
				) {
					console.log('Schedule validation failed, skipping');
					errorCount++;
					continue;
				}

				console.log('Schedule validation passed, saving...');

				try {
					const matchNumber =
						schedule.match && schedule.match !== '-' ? parseInt(schedule.match) : 0;

					// Check if this is an update (has $id) or a new record
					if (schedule.$id) {
						// Update existing record
						await updateMatchmakingSchedule(
							schedule.$id,
							sportName,
							schedule.date || '',
							matchNumber,
							schedule.time === '-' ? '' : schedule.time || '',
							schedule.type === '-' ? '' : schedule.type || '',
							schedule.round === '-' ? '' : schedule.round || '',
							schedule.group || '',
							schedule.team1.name === '-' ? '' : schedule.team1.name || '',
							schedule.team2.name === '-' ? '' : schedule.team2.name || '',
							null,
							null
						);
					} else {
						// Create new record
						const result = await createMatchmakingSchedule(
							sportName,
							schedule.date || '',
							matchNumber,
							schedule.time === '-' ? '' : schedule.time || '',
							schedule.type === '-' ? '' : schedule.type || '',
							schedule.round === '-' ? '' : schedule.round || '',
							schedule.group || '',
							schedule.team1.name === '-' ? '' : schedule.team1.name || '',
							schedule.team2.name === '-' ? '' : schedule.team2.name || '',
							null,
							null
						);

						// Store the ID for future updates
						schedules[i].$id = result.$id;
					}

					schedules[i].saved = true;
					schedules[i].online = false;
					savedCount++;

					// Update progress
					progressCurrent = savedCount + errorCount;
					progressPercent = Math.round((progressCurrent / progressTotal) * 100);
				} catch (error) {
					console.error('Error saving schedule:', error);
					errorCount++;
					progressCurrent = savedCount + errorCount;
					progressPercent = Math.round((progressCurrent / progressTotal) * 100);
				}
			}

			setTimeout(() => {
				showProgressModal = false;
				if (savedCount > 0) {
					showAlert(
						`บันทึกสำเร็จ ${savedCount} แถว${errorCount > 0 ? ` (ข้าม ${errorCount} แถว)` : ''}`
					);
				} else {
					showAlert('ไม่สามารถบันทึกได้ กรุณาตรวจสอบข้อมูลให้ครบถ้วน');
				}
			}, 300);
		} catch (error) {
			showProgressModal = false;
			console.error('Error in saveAllRows:', error);
			showAlert('เกิดข้อผิดพลาดในการบันทึก');
		}
	}

	// Delete individual row
	async function deleteRow(index: number) {
		const schedule = schedules[index];

		// Prevent deleting if schedule is online
		if (schedule.online) {
			showAlert('ไม่สามารถลบตารางที่เผยแพร่ออนไลน์แล้ว กรุณาปิดการเผยแพร่ก่อน');
			return;
		}

		console.log('Attempting to delete schedule:', { index, schedule, hasId: !!schedule.$id });

		// If has database ID, delete from database first
		if (schedule.$id) {
			console.log('Schedule has $id, showing confirm dialog');
			showConfirm('ต้องการลบแถวนี้หรือไม่?', async () => {
				try {
					console.log('Deleting from database with ID:', schedule.$id);
					await deleteMatchmakingSchedule(selectedSport, schedule.$id);
					schedules.splice(index, 1);
					console.log('Delete successful');
					showAlert('ลบสำเร็จ!');
				} catch (error) {
					console.error('Error deleting schedule:', error);
					showAlert('เกิดข้อผิดพลาดในการลบ');
				}
			});
		} else {
			// Just remove from array if not saved
			console.log('No $id found, removing from array only');
			schedules.splice(index, 1);
		}
	}

	// Publish individual schedule online
	async function publishSchedule(index: number) {
		const schedule = schedules[index];

		// Only allow publishing for saved schedules
		if (!schedule.saved || !schedule.$id) {
			showAlert('กรุณาบันทึกตารางก่อนเผยแพร่');
			return;
		}

		try {
			await updateMatchmakingOnline(selectedSport, schedule.$id, true);

			// Update local state
			schedules[index].online = true;

			showAlert('เผยแพร่ออนไลน์สำเร็จ!');
		} catch (error) {
			console.error('Error publishing schedule:', error);
			showAlert('เกิดข้อผิดพลาดในการเผยแพร่');
		}
	}

	// Refresh schedules from database
	async function refreshSchedules() {
		if (!selectedSport) {
			showAlert('กรุณาเลือกกีฬาก่อน');
			return;
		}

		// Show loading modal
		showLoadingModal = true;
		loadingMessage = 'กำลังโหลดข้อมูล...';

		try {
			await loadSavedSchedules();

			showLoadingModal = false;
			showAlert('โหลดข้อมูลสำเร็จ!');
		} catch (error) {
			showLoadingModal = false;
			console.error('Error refreshing schedules:', error);
			showAlert('เกิดข้อผิดพลาดในการโหลดข้อมูล');
		}
	}

	// Sync overall table with sport tables (Developer tool)
	let syncConfirmStep = $state(0);

	async function syncOverall() {
		console.log('🔴 syncOverall function called!');
		syncConfirmStep = 1;

		// First confirmation - explain what this does
		showConfirm(
			'**การกระทำนี้เป็นการแก้ไขข้อมูลผิดพลาดในหน้า "วันนี้มีกีฬาอะไรแข่งบ้าง" เนื่องมาจากการแก้ไขข้อมูลโดยตรงจาก Database เท่านั้นซึ่งใช้ทรัพยากรจำนวนมาก**',
			() => {
				console.log('🟡 First confirmation accepted, showing second confirm');
				syncConfirmStep = 2;

				// Small delay to allow modal to close
				setTimeout(() => {
					// Second confirmation - warning not to proceed if they didn't modify database directly
					showConfirm(
						'**หากท่านไม่ได้แก้ไขข้อมูลจาก Database โดยตรง กรุณาอย่ากดยืนยัน**',
						async () => {
							console.log('🟢 Second confirmation accepted, starting sync');
							syncConfirmStep = 0;

							// Show loading spinner
							showLoadingModal = true;
							loadingMessage = 'กำลังซิงค์ข้อมูล...';

							try {
								console.log('Starting sync...');

								const report = await syncOverallTable();

								console.log('Sync completed:', report);

								showLoadingModal = false;

								let message = `✅ ตรวจสอบแล้ว: ${report.checked} วัน\n`;
								message += `🔧 แก้ไข: ${report.fixed} รายการ\n`;
								message += `🗑️ ลบ: ${report.removed} วัน\n\n`;

								if (report.details.length > 0) {
									message += 'รายละเอียด:\n' + report.details.slice(0, 10).join('\n');
									if (report.details.length > 10) {
										message += `\n... และอีก ${report.details.length - 10} รายการ`;
									}
								} else {
									message += 'ไม่พบข้อมูลที่ต้องแก้ไข';
								}

								showAlert(message);
							} catch (error) {
								console.error('Error syncing:', error);
								console.error('Full error:', JSON.stringify(error, null, 2));
								showLoadingModal = false;
								showAlert(
									'เกิดข้อผิดพลาดในการซิงค์: ' + ((error as any)?.message || 'Unknown error')
								);
							}
						}
					);
				}, 100);
			}
		);
	}

	// Helper function to get color class by Thai name
	function getColorClassByName(thaiName: string) {
		const color = colorOptions.find((c) => c.name === thaiName);
		return color || { bgClass: 'bg-gray-500', borderClass: 'border-gray-700' };
	}

	// Helper function to get date group index (which group of dates this row belongs to)
	function getDateGroupIndex(index: number): number {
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
	function getDateGroupClass(index: number): string {
		const groupIndex = getDateGroupIndex(index);
		return groupIndex % 2 === 0 ? 'bg-base-100' : 'bg-base-300';
	}
</script>

<div class="bg-main bg-base-100 text-base-content min-h-screen py-8">
	<div class="mx-auto max-w-6xl px-4">
		<!-- Draft Section -->
		<div class="border-base-300 bg-base-200 overflow-hidden rounded-4xl border shadow-xl">
			<div class="round bg-[var(--menu-background)] p-8">
				<div class="mb-6 text-center">
					<h2 class="mb-2 text-3xl font-bold">สร้างตารางการแข่งขัน</h2>
				</div>

				<!-- Sport Selection -->
				<div class="mb-6">
					<div class="form-control mx-auto max-w-md">
						<label class="label" for="sport-select">
							<span class="label-text text-lg font-medium">เลือกกีฬา</span>
						</label>
						<select
							id="sport-select"
							bind:value={selectedSport}
							class="select select-bordered w-full rounded-4xl"
						>
							<option value="">เลือกกีฬา</option>
							{#each sports as sport}
								<option value={sport.sport_id}>{sport.thai_name}</option>
							{/each}
						</select>
					</div>
				</div>

				<div class="border-base-300 bg-base-200 overflow-hidden rounded-xl border">
					<div class="overflow-x-auto">
						<table class="table w-full table-fixed">
							<colgroup>
								<col class="w-[10%]" />
								<!-- วันที่ -->
								<col class="w-[6%]" />
								<!-- คู่ที่ -->
								<col class="w-[8%]" />
								<!-- เวลา -->
								<col class="w-[12%]" />
								<!-- ประเภท -->
								<col class="w-[7%]" />
								<!-- รอบ -->
								<col class="w-[6%]" />
								<!-- สาย -->
								<col class="w-[25%]" />
								<!-- การแข่งขัน -->
								<col class="w-[10%]" />
								<!-- คะแนน -->
								<col class="w-[8%]" />
								<!-- สถานะ -->
								<col class="w-[8%]" />
								<!-- จัดการ -->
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
									<th
										class="text-base-content/70 px-4 py-4 text-center text-xs font-medium tracking-wider uppercase"
										>สถานะ</th
									>
									<th
										class="text-base-content/70 px-4 py-4 text-center text-xs font-medium tracking-wider uppercase"
										>จัดการ</th
									>
								</tr>
							</thead>
							<tbody class="divide-base-300 divide-y">
								{#each schedules as schedule, index}
									<tr class=" {getDateGroupClass(index)}">
										<!-- Date Column -->
										<td class="px-4 py-4 text-center text-sm font-medium">
											<button
												onclick={() => openDateModal(index)}
												class="btn btn-sm {schedule.date
													? 'btn-ghost'
													: 'btn-warning btn-soft '} w-full"
											>
												{schedule.date || 'แก้ไข'}
											</button>
										</td>
										<!-- Match Column -->
										<td class="px-4 py-4 text-center text-sm font-medium">
											<button
												onclick={() => openMatchModal(index)}
												class="btn btn-sm {schedule.match !== '-'
													? 'btn-ghost btn-'
													: 'btn-warning btn-soft'} w-full"
											>
												{schedule.match !== '-' ? schedule.match : 'แก้ไข'}
											</button>
										</td>
										<!-- Time Column -->
										<td class="px-4 py-4 text-center text-sm font-medium">
											<button
												onclick={() => openTimeModal(index)}
												class="btn btn-sm {schedule.time !== '-'
													? 'btn-ghost'
													: 'btn-warning btn-soft'} w-full"
											>
												{schedule.time !== '-' ? schedule.time : 'แก้ไข'}
											</button>
										</td>
										<!-- Type Column -->
										<td class="px-4 py-4 text-center text-sm font-medium">
											<button
												onclick={() => openTypeModal(index)}
												class="btn btn-sm {schedule.type !== '-'
													? 'btn-ghost'
													: 'btn-warning btn-soft '} w-full"
											>
												{schedule.type !== '-' ? schedule.type : 'แก้ไข'}
											</button>
										</td>
										<!-- Round Column -->
										<td class="px-4 py-4 text-center text-sm font-medium">
											<button
												onclick={() => openRoundModal(index)}
												class="btn btn-sm {schedule.round !== '-'
													? 'btn-ghost'
													: 'btn-warning btn-soft '} w-full"
											>
												{schedule.round !== '-' ? schedule.round : 'แก้ไข'}
											</button>
										</td>
										<!-- Group Column -->
										<td class="px-4 py-4 text-center text-sm font-medium">
											<button
												onclick={() => openGroupModal(index)}
												class="btn btn-sm {schedule.group
													? 'btn-ghost'
													: 'btn-warning btn-soft'} w-full"
											>
												{schedule.group || 'แก้ไข'}
											</button>
										</td>
										<!-- Teams Column -->
										<td class="px-4 py-4 text-sm font-medium">
											<button
												onclick={() => openTeamModal(index)}
												class="btn btn-sm {schedule.team1.name !== '-' &&
												schedule.team2.name !== '-'
													? 'btn-ghost'
													: 'btn-warning btn-soft'} w-full"
											>
												{#if schedule.team1.name !== '-' && schedule.team2.name !== '-'}
													<div class="flex items-center justify-center gap-2">
														<div class="flex items-center gap-1">
															<div
																class="h-6 w-6 rounded-full {schedule.team1
																	.color} border-2 {schedule.team1.border || 'border-gray-700'}"
															></div>
															<span>{schedule.team1.name}</span>
														</div>
														<span class="font-bold">VS</span>
														<div class="flex items-center gap-1">
															<span>{schedule.team2.name}</span>
															<div
																class="h-6 w-6 rounded-full {schedule.team2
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
										<td class="px-4 py-4 text-center text-sm font-medium">
											{#if schedule.saved}
												<button
													onclick={() => openScoreModal(index)}
													class="btn btn-sm btn-ghost w-full"
												>
													{schedule.score}
												</button>
											{:else}
												{schedule.score}
											{/if}
										</td>
										<!-- Status Column -->
										<td class="px-4 py-4 text-center text-sm font-medium">
											{#if schedule.online}
												<svg
													class="text-info mx-auto h-6 w-6"
													fill="none"
													stroke="currentColor"
													viewBox="0 0 24 24"
												>
													<path
														stroke-linecap="round"
														stroke-linejoin="round"
														stroke-width="2"
														d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
													></path>
												</svg>
											{:else if schedule.saved}
												<svg
													class="text-success mx-auto h-6 w-6"
													fill="none"
													stroke="currentColor"
													viewBox="0 0 24 24"
												>
													<path
														stroke-linecap="round"
														stroke-linejoin="round"
														stroke-width="2"
														d="M5 13l4 4L19 7"
													></path>
												</svg>
											{:else}
												<svg
													class="text-error mx-auto h-6 w-6"
													fill="none"
													stroke="currentColor"
													viewBox="0 0 24 24"
												>
													<path
														stroke-linecap="round"
														stroke-linejoin="round"
														stroke-width="2"
														d="M6 18L18 6M6 6l12 12"
													></path>
												</svg>
											{/if}
										</td>
										<!-- Actions Column -->
										<td class="px-4 py-4 text-center text-sm font-medium">
											<div class="flex justify-center gap-2">
												<button
													onclick={() => deleteRow(index)}
													class="btn btn-error btn-sm"
													aria-label="ลบแถว"
												>
													<svg
														class="h-4 w-4"
														fill="none"
														stroke="currentColor"
														viewBox="0 0 24 24"
													>
														<path
															stroke-linecap="round"
															stroke-linejoin="round"
															stroke-width="2"
															d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
														></path>
													</svg>
												</button>
											</div>
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				</div>

				<!-- Action Buttons -->
				<div class="mt-6 flex justify-center gap-4">
					<button onclick={addNewRow} class="btn btn-success btn-soft" disabled={!selectedSport}>
						<svg class="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M12 4v16m8-8H4"
							></path>
						</svg>
						เพิ่มแถว
					</button>
					<button
						onclick={saveAllRows}
						class="btn btn-info btn-soft"
						disabled={!selectedSport || schedules.length === 0 || schedules.every((s) => s.saved)}
					>
						<svg class="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
							></path>
						</svg>
						บันทึกทั้งหมด
					</button>
					<button
						onclick={toggleOnline}
						class="btn {schedules.length > 0 && schedules.every((s) => s.online)
							? 'btn-warning'
							: 'btn-info'}"
						disabled={!selectedSport ||
							schedules.length === 0 ||
							!schedules.every((s) => s.saved && s.$id)}
					>
						<svg class="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							{#if schedules.length > 0 && schedules.every((s) => s.online)}
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.167a1 1 0 111.414 1.414m-1.414-1.414L3 3"
								></path>
							{:else}
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
								></path>
							{/if}
						</svg>
						{schedules.length > 0 && schedules.every((s) => s.online)
							? 'ออฟไลน์ทั้งหมด'
							: 'ออนไลน์ทั้งหมด'}
					</button>
					<button onclick={refreshSchedules} class="btn btn-neutral" disabled={!selectedSport}>
						<svg class="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
							></path>
						</svg>
						โหลดข้อมูล
					</button>
					{#if !selectedSport}
						<button
							onclick={syncOverall}
							class="btn btn-error"
							title="⚠️ Developer Tool - ใช้เฉพาะกรณีแก้ไขข้อมูลจาก Database โดยตรงเท่านั้น"
						>
							<svg class="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
								></path>
							</svg>
							⚠️ Sync Overall (Dev)
						</button>
					{/if}
				</div>
			</div>
		</div>
	</div>
</div>

<!-- Date Modal -->
{#if showDateModal}
	<div class="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
		<div class="bg-base-100 mx-4 w-full max-w-md rounded-2xl p-8 shadow-xl">
			<h3 class="mb-6 text-2xl font-bold">เลือกวันที่</h3>

			<div class="space-y-4">
				<!-- Date Input -->
				<div class="form-control relative">
					<label class="label" for="date-input">
						<span class="label-text font-medium">วันที่</span>
					</label>
					<button
						type="button"
						onclick={() => (showCalendarModal = true)}
						class="input input-bordered flex w-full cursor-pointer items-center justify-between text-left"
					>
						<span class={formData.date ? '' : 'text-base-content/50'}>
							{getDisplayDate()}
						</span>
						<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
							></path>
						</svg>
					</button>
				</div>
			</div>

			<!-- Action Buttons -->
			<div class="mt-8 flex gap-3">
				<button onclick={closeAllModals} class="btn btn-outline flex-1"> ยกเลิก </button>
				<button onclick={saveDate} class="btn btn-primary flex-1" disabled={!formData.date}>
					บันทึก
				</button>
			</div>
		</div>
	</div>
{/if}

<!-- Match Modal -->
{#if showMatchModal}
	<div class="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
		<div class="bg-base-100 mx-4 w-full max-w-md rounded-2xl p-8 shadow-xl">
			<h3 class="mb-6 text-2xl font-bold">คู่ที่</h3>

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

			<div class="mt-8 flex gap-3">
				<button onclick={closeAllModals} class="btn btn-outline flex-1"> ยกเลิก </button>
				<button onclick={saveMatch} class="btn btn-primary flex-1" disabled={!formData.match}>
					บันทึก
				</button>
			</div>
		</div>
	</div>
{/if}

<!-- Time Modal -->
{#if showTimeModal}
	<div class="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
		<div class="bg-base-200 mx-4 w-full max-w-xs rounded-xl p-6 shadow-xl">
			<h3 class="mb-6 text-center text-xl font-bold">เลือกเวลา</h3>

			<!-- Time Picker with Scroll Wheels -->
			<div class="mb-6 flex items-center justify-center gap-4">
				<!-- Hours Scroll Wheel -->
				<div class="flex flex-col items-center">
					<button
						type="button"
						onclick={() => {
							selectedHour = (selectedHour - 1 + 24) % 24;
							const container = document.getElementById('hour-scroll');
							if (container) container.scrollTop = selectedHour * 48;
						}}
						class="btn btn-ghost btn-xs p-1"
						aria-label="ลดชั่วโมง"
					>
						<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M5 15l7-7 7 7"
							></path>
						</svg>
					</button>
					<div class="relative my-2 h-32 w-20 overflow-hidden">
						<!-- Selection highlight (behind numbers) -->
						<div
							class="bg-base-300 border-base-content/20 absolute top-1/2 right-0 left-0 z-0 h-12 -translate-y-1/2 rounded-lg border-2"
						></div>

						<!-- Editable input overlay -->
						<div
							class="absolute top-1/2 right-0 left-0 z-30 flex h-12 -translate-y-1/2 items-center justify-center"
						>
							<input
								type="text"
								inputmode="numeric"
								value={String(selectedHour).padStart(2, '0')}
								onfocus={() => (isHourInputFocused = true)}
								onblur={(e) => {
									isHourInputFocused = false;
									const val = (e.target as HTMLInputElement).value;
									const num = parseInt(val);
									if (!isNaN(num) && num >= 0 && num < 24) {
										selectedHour = num;
										const container = document.getElementById('hour-scroll');
										if (container) container.scrollTop = num * 48;
									} else {
										// Reset to current value if invalid
										(e.target as HTMLInputElement).value = String(selectedHour).padStart(2, '0');
									}
								}}
								class="bg-base-200 border-base-content/20 text-base-content h-10 w-16 rounded border-2 text-center text-2xl font-bold outline-none"
								maxlength="2"
							/>
						</div>

						<!-- Gradient overlays -->
						<div
							class="from-base-200 pointer-events-none absolute top-0 right-0 left-0 z-20 h-10 bg-gradient-to-b to-transparent"
						></div>
						<div
							class="from-base-200 pointer-events-none absolute right-0 bottom-0 left-0 z-20 h-10 bg-gradient-to-t to-transparent"
						></div>

						<!-- Scrollable numbers -->
						<div
							id="hour-scroll"
							class="scrollbar-hide relative z-10 flex h-full snap-y snap-mandatory flex-col items-center justify-start overflow-y-auto"
							class:opacity-0={isHourInputFocused}
							style="scroll-snap-type: y mandatory; padding: 40px 0;"
							onscroll={(e) => {
								const container = e.target as HTMLElement;
								if (container) {
									const scrollTop = container.scrollTop;
									const itemHeight = 48;
									const newHour = Math.round(scrollTop / itemHeight);
									if (newHour !== selectedHour && newHour >= 0 && newHour < 24) {
										selectedHour = newHour;
									}
								}
							}}
						>
							{#each Array(24) as _, i}
								<button
									type="button"
									onclick={() => {
										selectedHour = i;
										const container = document.getElementById('hour-scroll');
										if (container) container.scrollTop = i * 48;
									}}
									class="flex h-12 w-full shrink-0 snap-center items-center justify-center text-2xl font-bold transition-all
										{selectedHour === i ? 'text-base-content' : 'text-base-content/30'}"
								>
									{String(i).padStart(2, '0')}
								</button>
							{/each}
						</div>
					</div>

					<button
						type="button"
						onclick={() => {
							selectedHour = (selectedHour + 1) % 24;
							const container = document.getElementById('hour-scroll');
							if (container) container.scrollTop = selectedHour * 48;
						}}
						class="btn btn-ghost btn-xs p-1"
						aria-label="เพิ่มชั่วโมง"
					>
						<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M19 9l-7 7-7-7"
							></path>
						</svg>
					</button>
					<span class="mt-1 text-xs">ชั่วโมง</span>
				</div>

				<span class="mb-8 text-4xl font-bold">:</span>

				<!-- Minutes Scroll Wheel -->
				<div class="flex flex-col items-center">
					<button
						type="button"
						onclick={() => {
							selectedMinute = (selectedMinute - 1 + 60) % 60;
							const container = document.getElementById('minute-scroll');
							if (container) container.scrollTop = selectedMinute * 48;
						}}
						class="btn btn-ghost btn-xs p-1"
						aria-label="ลดนาที"
					>
						<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M5 15l7-7 7 7"
							></path>
						</svg>
					</button>
					<div class="relative my-2 h-32 w-20 overflow-hidden">
						<!-- Selection highlight (behind numbers) -->
						<div
							class="bg-base-300 border-base-content/20 absolute top-1/2 right-0 left-0 z-0 h-12 -translate-y-1/2 rounded-lg border-2"
						></div>

						<!-- Editable input overlay -->
						<div
							class="absolute top-1/2 right-0 left-0 z-30 flex h-12 -translate-y-1/2 items-center justify-center"
						>
							<input
								type="text"
								inputmode="numeric"
								value={String(selectedMinute).padStart(2, '0')}
								onfocus={() => (isMinuteInputFocused = true)}
								onblur={(e) => {
									isMinuteInputFocused = false;
									const val = (e.target as HTMLInputElement).value;
									const num = parseInt(val);
									if (!isNaN(num) && num >= 0 && num < 60) {
										selectedMinute = num;
										const container = document.getElementById('minute-scroll');
										if (container) container.scrollTop = num * 48;
									} else {
										// Reset to current value if invalid
										(e.target as HTMLInputElement).value = String(selectedMinute).padStart(2, '0');
									}
								}}
								class="bg-base-200 border-base-content/20 text-base-content h-10 w-16 rounded border-2 text-center text-2xl font-bold outline-none"
								maxlength="2"
							/>
						</div>

						<!-- Gradient overlays -->
						<div
							class="from-base-200 pointer-events-none absolute top-0 right-0 left-0 z-20 h-10 bg-gradient-to-b to-transparent"
						></div>
						<div
							class="from-base-200 pointer-events-none absolute right-0 bottom-0 left-0 z-20 h-10 bg-gradient-to-t to-transparent"
						></div>

						<!-- Scrollable numbers -->
						<div
							id="minute-scroll"
							class="scrollbar-hide relative z-10 flex h-full snap-y snap-mandatory flex-col items-center justify-start overflow-y-auto"
							class:opacity-0={isMinuteInputFocused}
							style="scroll-snap-type: y mandatory; padding: 40px 0;"
							onscroll={(e) => {
								const container = e.target as HTMLElement;
								if (container) {
									const scrollTop = container.scrollTop;
									const itemHeight = 48;
									const newMinute = Math.round(scrollTop / itemHeight);
									if (newMinute !== selectedMinute && newMinute >= 0 && newMinute < 60) {
										selectedMinute = newMinute;
									}
								}
							}}
						>
							{#each Array(60) as _, i}
								<button
									type="button"
									onclick={() => {
										selectedMinute = i;
										const container = document.getElementById('minute-scroll');
										if (container) container.scrollTop = i * 48;
									}}
									class="flex h-12 w-full shrink-0 snap-center items-center justify-center text-2xl font-bold transition-all
										{selectedMinute === i ? 'text-base-content' : 'text-base-content/30'}"
								>
									{String(i).padStart(2, '0')}
								</button>
							{/each}
						</div>
					</div>

					<button
						type="button"
						onclick={() => {
							selectedMinute = (selectedMinute + 1) % 60;
							const container = document.getElementById('minute-scroll');
							if (container) container.scrollTop = selectedMinute * 48;
						}}
						class="btn btn-ghost btn-xs p-1"
						aria-label="เพิ่มนาที"
					>
						<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M19 9l-7 7-7-7"
							></path>
						</svg>
					</button>
					<span class="mt-1 text-xs">นาที</span>
				</div>
			</div>

			<!-- Action Buttons -->
			<div class="flex gap-2">
				<button onclick={closeAllModals} class="btn btn-outline flex-1"> ยกเลิก </button>
				<button
					onclick={() => {
						formData.time = formatTime(selectedHour, selectedMinute);
						saveTime();
					}}
					class="btn btn-primary flex-1"
				>
					ตกลง
				</button>
			</div>
		</div>
	</div>
{/if}

<!-- Type Modal -->
{#if showTypeModal}
	<div class="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
		<div class="bg-base-100 mx-4 w-full max-w-md rounded-2xl p-8 shadow-xl">
			<h3 class="mb-6 text-2xl font-bold">ประเภท</h3>

			<div class="space-y-4">
				<div class="form-control">
					<label class="label" for="type-select">
						<span class="label-text font-medium">ประเภท</span>
					</label>
					<select id="type-select" bind:value={formData.type} class="select select-bordered w-full">
						<option value="">เลือกประเภท</option>
						{#each types as type}
							<option value={type.thai_name}>{type.thai_name}</option>
						{/each}
					</select>
				</div>
			</div>

			<div class="mt-8 flex gap-3">
				<button onclick={closeAllModals} class="btn btn-outline flex-1"> ยกเลิก </button>
				<button onclick={saveType} class="btn btn-primary flex-1" disabled={!formData.type}>
					บันทึก
				</button>
			</div>
		</div>
	</div>
{/if}

<!-- Round Modal -->
{#if showRoundModal}
	<div class="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
		<div class="bg-base-100 mx-4 w-full max-w-md rounded-2xl p-8 shadow-xl">
			<h3 class="mb-6 text-2xl font-bold">รอบ</h3>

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

			<div class="mt-8 flex gap-3">
				<button onclick={closeAllModals} class="btn btn-outline flex-1"> ยกเลิก </button>
				<button onclick={saveRound} class="btn btn-primary flex-1" disabled={!formData.round}>
					บันทึก
				</button>
			</div>
		</div>
	</div>
{/if}

<!-- Group Modal -->
{#if showGroupModal}
	<div class="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
		<div class="bg-base-100 mx-4 w-full max-w-md rounded-2xl p-8 shadow-xl">
			<h3 class="mb-6 text-2xl font-bold">สาย</h3>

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

			<div class="mt-8 flex gap-3">
				<button onclick={closeAllModals} class="btn btn-outline flex-1"> ยกเลิก </button>
				<button onclick={saveGroup} class="btn btn-primary flex-1"> บันทึก </button>
			</div>
		</div>
	</div>
{/if}

<!-- Team Colors Modal -->
{#if showTeamModal}
	<div class="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
		<div class="bg-base-100 mx-4 w-full max-w-md rounded-2xl p-8 shadow-xl">
			<h3 class="mb-6 text-2xl font-bold">เลือกสีทีม</h3>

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
							<div
								class="h-8 w-8 rounded-full {getColorByValue(formData.team1Color)
									?.bgClass} border-2 {getColorByValue(formData.team1Color)?.borderClass}"
							></div>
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
							<div
								class="h-8 w-8 rounded-full {getColorByValue(formData.team2Color)
									?.bgClass} border-2 {getColorByValue(formData.team2Color)?.borderClass}"
							></div>
							<span>{getColorByValue(formData.team2Color)?.name}</span>
						</div>
					{/if}
				</div>
			</div>

			<div class="mt-8 flex gap-3">
				<button onclick={closeAllModals} class="btn btn-outline flex-1"> ยกเลิก </button>
				<button onclick={saveTeams} class="btn btn-primary flex-1"> บันทึก </button>
			</div>
		</div>
	</div>
{/if}

<!-- Portrait/Vertical Orientation Warning -->
{#if isPortrait}
	<div class="bg-opacity-90 fixed inset-0 z-[100] flex items-center justify-center bg-black">
		<div class="bg-base-100 mx-4 w-full max-w-md rounded-2xl p-8 text-center shadow-xl">
			<div class="mb-4 flex justify-center">
				<svg class="text-warning h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
					></path>
				</svg>
			</div>
			<h3 class="mb-4 text-2xl font-bold">กรุณาเปลี่ยนเป็นแนวนอน</h3>
			<p class="text-base opacity-70">หน้านี้รองรับเฉพาะการใช้งานในแนวนอนเท่านั้น</p>
		</div>
	</div>
{/if}

<!-- Alert Modal -->
{#if showAlertModal}
	<div class="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
		<div class="bg-base-100 mx-4 w-full max-w-md rounded-2xl p-8 shadow-xl">
			<div class="mb-6 flex items-center gap-3">
				<div class="shrink-0">
					<svg class="text-info h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
						></path>
					</svg>
				</div>
				<h3 class="text-xl font-bold">แจ้งเตือน</h3>
			</div>

			<p class="mb-8 text-base">{alertMessage}</p>

			<div class="flex justify-end">
				<button onclick={() => (showAlertModal = false)} class="btn btn-primary px-8">
					ตกลง
				</button>
			</div>
		</div>
	</div>
{/if}

<!-- Confirm Modal -->
{#if showConfirmModal}
	<div class="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
		<div class="bg-base-100 mx-4 w-full max-w-md rounded-2xl p-8 shadow-xl">
			<div class="mb-6 flex items-center gap-3">
				<div class="shrink-0">
					<svg class="text-warning h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
						></path>
					</svg>
				</div>
				<h3 class="text-xl font-bold">ยืนยันการดำเนินการ</h3>
			</div>

			<p class="mb-8 text-base">{confirmMessage}</p>

			<div class="flex justify-end gap-3">
				<button onclick={handleCancelConfirm} class="btn btn-outline px-6"> ยกเลิก </button>
				<button onclick={handleConfirm} class="btn btn-error px-6"> ยืนยัน </button>
			</div>
		</div>
	</div>
{/if}

<!-- Score Modal -->
{#if showScoreModal}
	<div class="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
		<div class="bg-base-100 mx-4 w-full max-w-md rounded-2xl p-8 shadow-xl">
			<h3 class="mb-6 text-2xl font-bold">แก้ไขคะแนน</h3>

			<div class="space-y-4">
				<div class="grid grid-cols-2 gap-4">
					<div class="form-control">
						<label class="label" for="score1-input">
							<span class="label-text font-medium">คะแนนทีม 1</span>
						</label>
						<input
							id="score1-input"
							type="number"
							min="0"
							bind:value={formData.score1}
							class="input input-bordered w-full"
							placeholder="0"
						/>
					</div>
					<div class="form-control">
						<label class="label" for="score2-input">
							<span class="label-text font-medium">คะแนนทีม 2</span>
						</label>
						<input
							id="score2-input"
							type="number"
							min="0"
							bind:value={formData.score2}
							class="input input-bordered w-full"
							placeholder="0"
						/>
					</div>
				</div>
			</div>

			<div class="mt-8 flex gap-3">
				<button onclick={closeAllModals} class="btn btn-outline flex-1"> ยกเลิก </button>
				<button onclick={saveScore} class="btn btn-primary flex-1"> บันทึก </button>
			</div>
		</div>
	</div>
{/if}

<!-- Nested Calendar Modal (Mobile Only) -->
{#if showCalendarModal}
	<div class="bg-opacity-50 fixed inset-0 z-[60] flex items-center justify-center bg-black">
		<div
			class="bg-base-100 mx-4 w-[220px] rounded-xl p-2 shadow-xl sm:w-[340px] sm:p-3 lg:w-[384px] lg:p-4"
		>
			<h3 class="mb-1 text-xs font-bold sm:mb-1.5 sm:text-sm lg:mb-2 lg:text-base">เลือกวันที่</h3>

			<!-- Calendar Header -->
			<div class="mb-1 flex items-center justify-between sm:mb-2">
				<button
					type="button"
					onclick={previousMonth}
					class="btn btn-ghost btn-xs p-1"
					aria-label="เดือนก่อนหน้า"
				>
					<svg class="h-3 w-3 sm:h-4 sm:w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M15 19l-7-7 7-7"
						></path>
					</svg>
				</button>
				<span class="text-sm font-semibold sm:text-base">
					{thaiMonths[currentMonth]}
					{currentYear + 543}
				</span>
				<button
					type="button"
					onclick={nextMonth}
					class="btn btn-ghost btn-xs p-1"
					aria-label="เดือนถัดไป"
				>
					<svg class="h-3 w-3 sm:h-4 sm:w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"
						></path>
					</svg>
				</button>
			</div>

			<!-- Day Headers -->
			<div class="mb-0.5 grid grid-cols-7 gap-0.5">
				{#each thaiDaysShort as day}
					<div class="text-base-content/70 text-center text-[10px] font-medium sm:text-xs">
						{day}
					</div>
				{/each}
			</div>

			<!-- Calendar Days -->
			<div class="mb-1 grid grid-cols-7 gap-0.5 sm:mb-2">
				{#each generateCalendar() as day}
					{#if day === null}
						<div class="aspect-square"></div>
					{:else}
						<button
							type="button"
							onclick={() => selectDate(day)}
							class="hover:bg-base-300 flex aspect-square items-center justify-center rounded-lg text-sm transition-colors
								{selectedDate &&
							selectedDate.getDate() === day &&
							selectedDate.getMonth() === currentMonth &&
							selectedDate.getFullYear() === currentYear
								? 'bg-primary text-primary-content font-bold'
								: ''}"
						>
							{day}
						</button>
					{/if}
				{/each}
			</div>

			<!-- Close Button -->
			<button onclick={() => (showCalendarModal = false)} class="btn btn-outline btn-sm w-full">
				ยกเลิก
			</button>
		</div>
	</div>
{/if}

<!-- Loading Modal -->
{#if showLoadingModal}
	<div class="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-sm">
		<div class="card bg-base-100 w-80 shadow-2xl">
			<div class="card-body items-center text-center">
				<div class="loading loading-spinner loading-lg text-primary"></div>
				<h3 class="mt-4 text-lg font-bold">{loadingMessage}</h3>
				<p class="text-base-content/70 text-sm">กรุณารอสักครู่</p>
			</div>
		</div>
	</div>
{/if}

<!-- Progress Modal -->
{#if showProgressModal}
	<div class="bg-opacity-50 fixed inset-0 z-[70] flex items-center justify-center bg-black">
		<div class="bg-base-100 mx-4 w-full max-w-md rounded-2xl p-8 shadow-xl">
			<h3 class="mb-6 text-center text-2xl font-bold">{progressMessage}</h3>

			<div class="space-y-4">
				<!-- Progress Bar -->
				<div class="bg-base-300 h-4 w-full overflow-hidden rounded-full">
					<div
						class="bg-primary h-full rounded-full transition-all duration-300 ease-out"
						style="width: {progressPercent}%"
					></div>
				</div>

				<!-- Progress Text -->
				<div class="text-base-content/70 text-center text-sm">
					{progressCurrent} / {progressTotal} ({progressPercent}%)
				</div>
			</div>
		</div>
	</div>
{/if}

<!-- Alert Modal -->
{#if showAlertModal}
	<div class="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-sm">
		<div class="card bg-base-100 mx-4 w-full max-w-md shadow-2xl">
			<div class="card-body">
				<h3 class="text-lg font-bold">แจ้งเตือน</h3>
				<p class="whitespace-pre-line">{alertMessage}</p>
				<div class="card-actions mt-4 justify-end">
					<button onclick={() => (showAlertModal = false)} class="btn btn-primary">ตกลง</button>
				</div>
			</div>
		</div>
	</div>
{/if}

<!-- Confirm Modal -->
{#if showConfirmModal}
	<div class="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-sm">
		<div class="card bg-base-100 mx-4 w-full max-w-md shadow-2xl">
			<div class="card-body">
				<h3 class="text-lg font-bold">ยืนยันการดำเนินการ</h3>
				<p class="font-bold whitespace-pre-line">{confirmMessage}</p>
				<div class="card-actions mt-4 justify-end gap-2">
					<button onclick={handleCancelConfirm} class="btn btn-ghost">ยกเลิก</button>
					<button onclick={handleConfirm} class="btn btn-primary">ยืนยัน</button>
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
	/* Mobile horizontal (landscape) optimizations */
	@media (max-width: 926px) and (orientation: landscape) {
		/* Make table text smaller */
		:global(.table th),
		:global(.table td) {
			font-size: 0.7rem !important;
			padding: 0.35rem 0.5rem !important;
		}

		:global(.table .btn-sm) {
			font-size: 0.65rem !important;
			padding: 0.25rem 0.5rem !important;
			min-height: 1.75rem !important;
			height: auto !important;
		}

		/* Position modals to fit in viewport */
		:global(.modal) {
			position: fixed !important;
			top: 0 !important;
			left: 0 !important;
			right: 0 !important;
			bottom: 0 !important;
			width: 100vw !important;
			height: 100vh !important;
			display: flex !important;
			align-items: center !important;
			justify-content: center !important;
			padding: 0.5rem !important;
			overflow: hidden !important;
			z-index: 50 !important;
		}

		:global(.modal-box) {
			position: relative !important;
			max-height: 90vh !important;
			max-width: 90vw !important;
			width: auto !important;
			height: auto !important;
			overflow-y: auto !important;
			margin: 0 !important;
			transform: none !important;
		}

		/* Position calendar/time picker inside modal properly */
		:global(.modal-box .absolute) {
			position: fixed !important;
			top: 50% !important;
			left: 50% !important;
			transform: translate(-50%, -50%) !important;
			max-height: 80vh !important;
			max-width: 85vw !important;
			overflow-y: auto !important;
			z-index: 60 !important;
		}

		/* Reduce padding in modals */
		:global(.modal-box) > :global(div) {
			padding: 0.75rem !important;
		}

		:global(.modal-box .p-8) {
			padding: 0.75rem !important;
		}

		:global(.modal-box .p-6) {
			padding: 0.5rem !important;
		}

		:global(.modal-box h3) {
			font-size: 1rem !important;
			margin-bottom: 0.5rem !important;
		}

		/* Make form elements more compact */
		:global(.form-control) {
			margin-bottom: 0.35rem !important;
		}

		:global(.label) {
			padding: 0.15rem 0 !important;
		}

		:global(.label-text) {
			font-size: 0.7rem !important;
		}

		:global(input),
		:global(select),
		:global(textarea) {
			font-size: 0.75rem !important;
			padding: 0.4rem 0.6rem !important;
			min-height: 2rem !important;
		}

		/* Reduce button sizes in modals */
		:global(.modal-box .btn) {
			min-height: 1.8rem !important;
			padding: 0.4rem 0.8rem !important;
			font-size: 0.75rem !important;
		}

		/* Make scrollable areas more compact */
		:global(.overflow-y-auto) {
			max-height: 50vh !important;
		}

		/* Calendar/picker specific */
		:global(.grid) {
			gap: 0.25rem !important;
		}

		:global(.grid > button) {
			font-size: 0.7rem !important;
			padding: 0.25rem !important;
		}
	}
</style>

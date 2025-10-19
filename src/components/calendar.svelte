<script lang="ts">
	import dayjs from 'dayjs';
	import isToday from 'dayjs/plugin/isToday';
	import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
	import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
	import localeData from 'dayjs/plugin/localeData';
	import weekOfYear from 'dayjs/plugin/weekOfYear';
	import { fly } from 'svelte/transition';

	// ✅ Extend dayjs plugins once
	dayjs.extend(isToday);
	dayjs.extend(isSameOrBefore);
	dayjs.extend(isSameOrAfter);
	dayjs.extend(localeData);
	dayjs.extend(weekOfYear);

	// ✅ Props (Svelte 5)
	let {
		isLoading = false,
		minDate, // YYYY-MM-DD
		maxDate,
		mode = 'single', // 'single' | 'range' | 'multiple'
		allowedDates = $bindable(),
		excludedDates = $bindable(),
		allowPreviousMonth = $bindable(true),
		allowNextMonth = $bindable(true),
		selectedDates = $bindable<string[]>([]),
		selectedRange = $bindable<string[]>([]),
		warningDates = $bindable<string[]>([]),
		allowSelect = false,
		allowRangeOverUnavailable = $bindable(false),
		allowRangeOverExcluded = $bindable(false),
		allowRangeSingleDay = $bindable(false),
		weekView = false,
		onDateChange = () => {},
		onMonthChange = () => {},
        event: any
	} = $props();

	// ✅ State
	let transitionDirection = $state(0);
	let touchStartX = 0,
		touchEndX = 0;
	let hoverDate = $state<string | null>(null);
	let showDatePicker = $state(false);

	let currentDate = $state(selectedDates[0] ?? dayjs().format('YYYY-MM-DD'));

	// ✅ Derived values
	const currentDateObj = $derived(dayjs(currentDate));
	const currentMonth = $derived(dayjs(currentDate).format('YYYY-MM'));
	const currentYear = $derived(dayjs(currentDate).format('YYYY'));
	const currentWeek = $derived(dayjs(currentDate).week());
	const currentWeekStart = $derived(dayjs(currentDate).startOf('week'));
	const firstDayOfWeek = $derived(dayjs.localeData().firstDayOfWeek());
	const weekdays = $derived(dayjs.weekdaysShort(true));

	const minDay = $derived(minDate ? dayjs(minDate) : null);
	const maxDay = $derived(maxDate ? dayjs(maxDate) : null);
	const prevMonth = $derived(dayjs(currentDate).subtract(1, 'month'));
	const nextMonth = $derived(dayjs(currentDate).add(1, 'month'));
	const prevWeek = $derived(currentWeekStart.subtract(1, 'week'));
	const nextWeek = $derived(currentWeekStart.add(1, 'week'));

	const isPrevMonthValid = $derived(
		allowPreviousMonth &&
			(!minDay || prevMonth.isSameOrAfter(minDay.startOf('month'), 'month')) &&
			!isLoading &&
			!showDatePicker
	);

	const isNextMonthValid = $derived(
		allowNextMonth &&
			(!maxDay || nextMonth.isSameOrBefore(maxDay.startOf('month'), 'month')) &&
			!isLoading &&
			!showDatePicker
	);

	const isPrevWeekValid = $derived(
		allowPreviousMonth &&
			(!minDay || prevWeek.isSameOrAfter(minDay, 'day')) &&
			!isLoading &&
			!showDatePicker
	);

	const isNextWeekValid = $derived(
		allowNextMonth &&
			(!maxDay || nextWeek.isSameOrBefore(maxDay, 'day')) &&
			!isLoading &&
			!showDatePicker
	);

	const noAvailableDates = $derived(
		() => Array.isArray(allowedDates) && allowedDates.length === 0 && !isLoading
	);

	// ✅ Helpers
	const formatDate = (date: dayjs.Dayjs) => date.format('YYYY-MM-DD');

	function isDateDisabled(date: dayjs.Dayjs) {
		const str = date.format('YYYY-MM-DD');
		if (minDay && date.isBefore(minDay, 'day') && !allowedDates) return true;
		if (maxDay && date.isAfter(maxDay, 'day') && !allowedDates) return true;
		if (!weekView && !date.isSame(currentDate, 'month')) return true;
		if (excludedDates?.includes(str)) return true;
		if (mode === 'range' && selectedDates.length === 1 && date.isBefore(dayjs(selectedDates[0])))
			return true;
		if (Array.isArray(allowedDates) && !allowedDates.includes(str)) return true;
		return false;
	}

	function getLastValidInRange(start: string, end: string) {
		let cur = dayjs(start);
		let last = dayjs(end);
		let lastValid = cur;

		while (cur.isSameOrBefore(last, 'day')) {
			const str = formatDate(cur);
			if (excludedDates?.includes(str) && !allowRangeOverExcluded) break;
			if (allowedDates && !allowedDates.includes(str) && !allowRangeOverUnavailable) break;
			lastValid = cur;
			cur = cur.add(1, 'day');
		}
		return formatDate(lastValid);
	}

	function generateDateRange(start: string, end: string) {
		if (start === end) return [start];
		const lastValid = getLastValidInRange(start, end);
		const range: string[] = [];
		let cur = dayjs(start);
		const last = dayjs(lastValid);
		while (cur.isSameOrBefore(last, 'day')) {
			range.push(formatDate(cur));
			cur = cur.add(1, 'day');
		}
		return range;
	}

	function selectDate(str: string) {
		const date = dayjs(str);
		if (isDateDisabled(date)) return;

		if (mode === 'single') {
			selectedDates = selectedDates.includes(str) ? [] : [str];
		} else if (mode === 'multiple') {
			selectedDates = selectedDates.includes(str)
				? (selectedDates = selectedDates.filter((d: string) => d !== str))
				: [...selectedDates, str];
		} else if (mode === 'range') {
			if ((selectedDates.includes(str) && !allowRangeSingleDay) || selectedRange.length >= 2) {
				selectedDates = [];
				selectedRange = [];
			} else {
				selectedDates = [...selectedDates, str];
				selectedRange = selectedDates;
			}

			if (selectedRange.length >= 2) {
				if (dayjs(getLastValidInRange(selectedDates[0], str)).isBefore(dayjs(str))) {
					selectedDates = [];
					selectedRange = [];
				} else {
					selectedRange = [selectedDates[0], str];
					selectedDates = generateDateRange(selectedRange[0], selectedRange[1]);
				}
			}
		}

		currentDate = str;
		onDateChange({
			dates: selectedDates,
			range: selectedRange.length === 2 && mode === 'range' ? selectedRange : null
		});
	}

	function checkInRange(str: string) {
		if (mode === 'range' && selectedDates.length > 0) {
			const start = dayjs(selectedDates[0]);
			const end = dayjs(selectedRange[1] || hoverDate);
			const lastValid = getLastValidInRange(selectedDates[0], end.format('YYYY-MM-DD'));
			return dayjs(str).isAfter(start) && dayjs(str).isSameOrBefore(dayjs(lastValid));
		}
		return false;
	}

	function changeMonth(delta: number) {
		if (weekView) return changeWeek(delta);
		if ((delta < 0 && isPrevMonthValid) || (delta > 0 && isNextMonthValid)) {
			transitionDirection = delta;
			const newMonth = dayjs(currentDate).startOf('month').add(delta, 'month');
			currentDate = newMonth.format('YYYY-MM-DD');
			onMonthChange({ date: currentMonth });
		}
	}

	function changeWeek(delta: number) {
		if ((delta < 0 && isPrevWeekValid) || (delta > 0 && isNextWeekValid)) {
			transitionDirection = delta;
			const newWeek = currentWeekStart.add(delta, 'week');
			currentDate = newWeek.format('YYYY-MM-DD');
			onMonthChange({ date: currentMonth });
		}
	}

	function handleSwipe() {
		const diff = touchStartX - touchEndX;
		if (Math.abs(diff) > 50) {
			if (weekView) {
				diff > 0 ? changeWeek(1) : changeWeek(-1);
			} else {
				diff > 0 ? changeMonth(1) : changeMonth(-1);
			}
		}
	}

	function getDays() {
		if (weekView) {
			return Array.from({ length: 7 }, (_, i) => currentWeekStart.add(i, 'day'));
		}

		const firstOfMonth = dayjs(currentDate).startOf('month');
		const diff = (firstOfMonth.day() - firstDayOfWeek + 7) % 7;
		const start = firstOfMonth.subtract(diff, 'day');
		return Array.from({ length: 42 }, (_, i) => start.add(i, 'day')); // 6 weeks * 7 days
	}

	// Date picker popup logic
	let tempDay = $state('');
	let tempMonth = $state('');
	let tempYear = $state('');

	function toggleDatePicker() {
		if (!showDatePicker) {
			tempDay = currentDateObj.format('D');
			tempMonth = currentDateObj.format('M');
			tempYear = currentDateObj.format('YYYY');
		}
		showDatePicker = !showDatePicker;
	}

	function confirmDatePicker() {
		const newDate = dayjs(`${tempYear}-${tempMonth.padStart(2, '0')}-${tempDay.padStart(2, '0')}`);
		currentDate = newDate.format('YYYY-MM-DD');
		showDatePicker = false;
		onMonthChange({ date: currentMonth });
	}

	function selectorNext(type: 'day' | 'month' | 'year') {
		if (type === 'day')
			tempDay = Math.min(
				dayjs(`${tempYear}-${tempMonth}-01`).daysInMonth(),
				parseInt(tempDay) + 1
			).toString();
		if (type === 'month') tempMonth = ((parseInt(tempMonth) % 12) + 1).toString();
		if (type === 'year') tempYear = (parseInt(tempYear) + 1).toString();
	}

	function selectorPrevious(type: 'day' | 'month' | 'year') {
		if (type === 'day') tempDay = Math.max(1, parseInt(tempDay) - 1).toString();
		if (type === 'month')
			tempMonth = (parseInt(tempMonth) === 1 ? 12 : parseInt(tempMonth) - 1).toString();
		if (type === 'year') tempYear = (parseInt(tempYear) - 1).toString();
	}
	$inspect(currentDate);
</script>

<div
	class="mx-auto flex w-full max-w-sm flex-col max-h-[25rem] rounded-3xl bg-[var(--menu-background)] p-5 text-sm font-normal"
	ontouchstart={(e) => (touchStartX = e.touches[0].clientX)}
	ontouchend={(e) => {
		touchEndX = e.changedTouches[0].clientX;
		handleSwipe();
	}}
>
	<div class="mb-2 flex w-full flex-row items-center justify-between">
		<button
			aria-label={weekView ? 'Previous Week' : 'Previous Month'}
			onclick={() => changeMonth(-1)}
			class="button p-2 disabled:pointer-events-none disabled:opacity-20"
			disabled={weekView ? !isPrevWeekValid : !isPrevMonthValid}
		>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				width="20"
				height="20"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				class="lucide lucide-chevron-left-icon lucide-chevron-left"><path d="m15 18-6-6 6-6" /></svg
			>
		</button>
		<button
			type="button"
			onclick={toggleDatePicker}
			class="{allowSelect
				? 'cursor-pointer'
				: 'cursor-default'} flex flex-row items-center gap-2 text-lg font-semibold capitalize"
		>
			{currentDateObj.format('MMMM YYYY')}
		</button>
		<button
			aria-label={weekView ? 'Next Week' : 'Next Month'}
			onclick={() => changeMonth(1)}
			class="button p-2 disabled:pointer-events-none disabled:opacity-20"
			disabled={weekView ? !isNextWeekValid : !isNextMonthValid}
		>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				width="20"
				height="20"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				class="lucide lucide-chevron-right-icon lucide-chevron-right"
				><path d="m9 18 6-6-6-6" /></svg
			>
		</button>
	</div>

	{#if showDatePicker && allowSelect}
		<div class="flex min-h-48 flex-col items-center justify-center gap-6 p-6">
			<div class="flex flex-row items-center gap-8">
				<!-- Day Selector -->
				<div class="flex flex-col items-center gap-2">
					<div class="flex flex-col items-center">
						<button
							aria-label="Next Day"
							onclick={() => selectorNext('day')}
							class="hover:bg-primary-1 rounded p-1"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"><path d="m18 15-6-6-6 6" /></svg
							>
						</button>
						<div class="w-12 py-2 text-center text-2xl font-bold">{tempDay}</div>
						<button
							aria-label="Previous Day"
							onclick={() => selectorPrevious('day')}
							class="hover:bg-primary-1 rounded p-1"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"><path d="m6 9 6 6 6-6" /></svg
							>
						</button>
					</div>
				</div>

				<!-- Month Selector -->
				<div class="flex flex-col items-center gap-2">
					<div class="flex flex-col items-center">
						<button
							aria-label="Next Month"
							onclick={() => selectorNext('month')}
							class="hover:bg-primary-1 rounded p-1"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"><path d="m18 15-6-6-6 6" /></svg
							>
						</button>
						<div class="w-16 py-2 text-center text-2xl font-bold">
							{dayjs()
								.month(parseInt(tempMonth) - 1)
								.format('MMM')}
						</div>
						<button
							aria-label="Previous Month"
							onclick={() => selectorPrevious('month')}
							class="hover:bg-primary-1 rounded p-1"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"><path d="m6 9 6 6 6-6" /></svg
							>
						</button>
					</div>
				</div>

				<!-- Year Selector -->
				<div class="flex flex-col items-center gap-2">
					<div class="flex flex-col items-center">
						<button
							aria-label="Next Year"
							onclick={() => selectorNext('year')}
							class="hover:bg-primary-1 rounded p-1"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"><path d="m18 15-6-6-6 6" /></svg
							>
						</button>
						<div class="w-16 py-2 text-center text-2xl font-bold">{tempYear}</div>
						<button
							aria-label="Previous Year"
							onclick={() => selectorPrevious('year')}
							class="hover:bg-primary-1 rounded p-1"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"><path d="m6 9 6 6 6-6" /></svg
							>
						</button>
					</div>
				</div>
			</div>

			<!-- Buttons -->
			<div class="flex flex-row gap-3">
				<button aria-label="Cancel" onclick={toggleDatePicker} class="button p-2 outline">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="20"
						height="20"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						class="lucide lucide-x-icon lucide-x"
						><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg
					>
				</button>
				<button aria-label="Confirm Date" onclick={confirmDatePicker} class="button action p-2">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="20"
						height="20"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						class="lucide lucide-check-icon lucide-check"><path d="M20 6 9 17l-5-5" /></svg
					>
				</button>
			</div>
		</div>
	{:else}
		<div class="text-secondary-4 grid grid-cols-7 gap-2 font-medium">
			{#each weekdays as d, index}
				{@const isSundayHeader = (7 - firstDayOfWeek) % 7 === index || 6 === index}
				<div
					class="text-center {isSundayHeader
						? 'text-[var(--dashboard_admin_schedule-calendar-weekendDateTextColor)]'
						: ''}"
				>
					{d}
				</div>
			{/each}
		</div>

		<div class="mt-1 grid w-full grid-cols-1 grid-rows-1 overflow-hidden">
			{#key weekView ? currentWeek : currentMonth}
				<div
					class="relative col-start-1 row-start-1 w-full"
					in:fly={{ x: transitionDirection * 200, duration: 400 }}
					out:fly={{ x: transitionDirection * -200, duration: 200 }}
				>
					<div
						class="grid grid-cols-7 place-items-center gap-2 text-center {weekView
							? 'grid-rows-1'
							: 'grid-rows-6'}"
					>
						{#each getDays() as date (date.format('YYYY-MM-DD'))}
							{@const dateStyle =
								'p-2 aspect-square max-w-11 rounded-md text-sm font-semibold flex items-center justify-center cursor-pointer'}
							{@const str = date.format('YYYY-MM-DD')}
							{@const isCurrent = date.isToday()}
							{@const isDisabled = isDateDisabled(date)}
							{@const isSelected = selectedDates.includes(str)}
							{@const isInRange = checkInRange(str)}
							{@const isSunday = date.day() === 0 || date.day() === 6}
                            <div class="wrapper relative w-full ">
                                <div class=" textarea-xs absolute -top-0.1 -right-[0.05rem] aspect-square w-[40%] rounded-full bg-[var(--dashboard_admin_schedule-calendar-count-bg)] z-10">99</div>
                                <button
                                    disabled={isDisabled}
                                    onclick={() => selectDate(str)}
                                    onmouseover={() => (hoverDate = str)}
                                    onfocus={() => (hoverDate = str)}
                                    class="{dateStyle} hover:border-secondary relative w-full border border-transparent transition-all duration-100
                        {isLoading && 'animate-pulse'}
                        {isDisabled && !isLoading
                                        ? 'text-primary-4 pointer-events-none text-[var(--dashboard_admin_schedule-calendar-disabledDateTextColor)]'
                                        : ''}
                        {(isSelected && !isInRange) || selectedRange.includes(str)
                                        ? 'bg-[var(--dashboard_admin_schedule-calendar-bg-selected)] text-[var(--dashboard_admin_schedule-calendar-bg-text)]'
                                        : ''}
                        {isInRange && !selectedRange.includes(str)
                                        ? 'bg-primary-3 text-secondary-4'
                                        : ''}
                        {isSunday && !isSelected && !isInRange && !isDisabled
                                        ? 'text-[var(--dashboard_admin_schedule-calendar-weekendDateTextColor)]'
                                        : ''}"
                                >
                                    {date.date()}
                                    {#if isCurrent}
                                        <span
                                            class="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full {isSelected
                                                ? 'bg-primary'
                                                : 'bg-secondary'}"
                                        ></span>
                                    {/if}
                                    {#if warningDates.includes(str)}
                                        <span
                                            class="bg-warning absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full"
                                        ></span>
                                    {/if}
                                </button>
                            </div>
						{/each}
					</div>
				</div>
			{/key}
		</div>
	{/if}
</div>

<!-- @component Calendar
### Usage
```svelte
<script>
  import Calendar from '$lib/components/ui/Calendar.svelte';

  // EVERYTHING BELOW IS OPTIONAL
  // import dayjs from 'dayjs';
  // import 'dayjs/locale/de'; // Import the locale
  // dayjs.locale('de'); // Set the locale
  let mode = 'range'; // Selection mode: 'single', 'range' or 'multiple'
  let minDate = '2025-01-01'; // Minimum allowed date
  let maxDate = '2025-12-31'; // Maximum allowed date
  let allowedDates = ['2025-05-23']; // Dates that are available - undefined/null means all dates are available
  let excludedDates = ['2025-05-26']; // Dates that are excluded
  let warningDates = ['2025-05-27']; // Dates that are warning
  let allowRangeOverUnavailable = true; // Allow range over unavailable dates (like weekends)
  let allowRangeOverExcluded = false; // Allow range over excluded dates (from excludedDates)
  let allowRangeSingleDay = false; // Allow range to be a single day (Allow range to start and end on the same day)
  let weekView = false; // Show only one week instead of full month
  function onDateChange(e) { // Callback when a date is selected
    console.log(e); // returns { dates: [date1, date2], range: [date1, date2] } - range is only returned if at least 2 dates are selected
  }
  function onMonthChange(e) { // Callback when a month is selected
    console.log(e);
  }
</script>

<Calendar 
{mode}
{minDate}
{maxDate}
{allowedDates}
{excludedDates}
{warningDates}
{allowRangeOverUnavailable}
{allowRangeOverExcluded}
{allowRangeSingleDay}
{weekView}
onDateChange={onDateChange}
onMonthChange={onMonthChange} />
```
### Dependencies
```terminal
npm install dayjs
```
 -->

<script lang="ts">
	import Calendar from '$cmp/calendar.svelte';
	import { slide } from 'svelte/transition';

	// EVERYTHING BELOW IS OPTIONAL
	// import dayjs from 'dayjs';
	// import 'dayjs/locale/de'; // Import the locale
	// dayjs.locale('de'); // Set the locale
	let mode = 'single'; // Selection mode: 'single', 'range' or 'multiple'
	let minDate = '2025-01-01'; // Minimum allowed date
	let maxDate = '2050-12-31'; // Maximum allowed date
	let allowedDates = null; // Dates that are available - undefined/null means all dates are available
	let excludedDates = ['2025-05-26']; // Dates that are excluded
	let warningDates = ['2025-05-27']; // Dates that are warning
	let allowRangeOverUnavailable = true; // Allow range over unavailable dates (like weekends)
	let allowRangeOverExcluded = false; // Allow range over excluded dates (from excludedDates)
	let allowRangeSingleDay = false; // Allow range to be a single day (Allow range to start and end on the same day)
	let weekView = false; // Show only one week instead of full month
	function onDateChange(e: any) {
		// Callback when a date is selected
		console.log(e); // returns { dates: [date1, date2], range: [date1, date2] } - range is only returned if at least 2 dates are selected
	}
	function onMonthChange(e: any) {
		// Callback when a month is selected
		console.log(e);
	}
</script>

<div class="bg-base-100 min-h-screen py-8">
	<div class="mx-auto max-w-7xl px-4">
		<div class=" mb-4 grid grid-cols-1 gap-8 lg:flex">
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
				{onDateChange}
				event=""
				{onMonthChange}
			/>
			<!-- <SportSchedule />
			<EventSchedule /> -->
			<div class="border-base-300 mb-8 rounded-2xl border bg-[var(--menu-background)] p-3 m-2">
				<div class="mb-4 rounded-3xl bg-[var(--dashboard-collapse-container-background)]">
					<div class="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 lg:grid-cols-2" transition:slide>
						<div class=" w-full ">
							<div class="border-base-300 bg-card-menu relative rounded-4xl border p-4">
								<button
									type="button"
									class="bg-amber- textarea-xs absolute -top-2 -right-2 aspect-square w-[8%] rounded-full bg-[var(--dashboard-delete-schedule-btn)] hover:text-red-700"
									aria-label="Delete">X</button
								>
								<!---->
								<div>
									<div class="mb-2 flex items-center justify-evenly gap-8">
										<div class="sportContainer flex">
											<svg
												xmlns="http://www.w3.org/2000/svg"
												class="size-[clamp(0.2rem,5cqw,1.3rem)]"
												fill="var(--card-sport-icon-color)"
												viewBox="-5 -10 110 135"
												><path
													d="m73 54-2-2H26a2 2 0 1 0 0 5h45c1 0 2-1 2-3zM29 62l-2-3h-3c6 11 9 20 9 30l1 1h1l6-5 6 5h2l6-5 6 5h2v-1c0-10 3-19 9-30h-3l-1 3-4 3-6-4 3-2h-9l3 2-7 4-6-4 2-2h-9l3 2-5 4-4-3zm2 5-1-1h1v1zm8 17-4 3v-7l4 4zm2-2-6-5 5-3 6 4-5 4zm7 5-5-3 5-4 5 4-5 3zm7-5-5-4 6-4 5 3-6 5zm7-2-1 7-4-3 5-4zm4-14v1l-1-1h1zm-1 3-2 7-5-4 6-4zm-8-7 5 4-6 5-6-4zm-9 6 6 4-6 5-6-5zm-8-6 6 5-6 4-5-5zm-2 10-4 4-3-7 2-1zM53 19l5-9c-4 0-7 2-10 4l5 5zM60 10l-5 11 5 4 11-11c-3-2-7-4-11-4zM43 25c3 0 6-2 8-5l-4-4c-3 3-4 6-4 9zM72 16 61 27l5 5c3-3 7-5 11-6-1-3-2-7-5-10zM48 40c3 3 7 4 11 4l5-10-5-5-11 11zM66 35l-5 9c4 0 7-2 10-4l-5-5zM68 34l4 4c3-3 4-6 4-9-3 0-6 2-8 5zM42 28c1 3 2 7 5 10l11-11-5-5c-3 3-7 5-11 6z"
												></path><path d="M28 28v22h41v-6a19 19 0 0 1-23-3c-4-4-6-10-6-15H30l-2 2z"
												></path></svg
											><!---->
											<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium"
												>Football (Senior)</span
											>
										</div>
										<p
											class="text-base-content text-center text-[clamp(0.7rem,2vw,1rem)] font-medium"
										>
											20:02 น.
										</p>
									</div>
									<div class="mb-2 flex items-center justify-evenly gap-3">
										<div class="team1-container flex-column items-center justify-center">
											<div
												class="team1-color yellow-gradient aspect-square w-[5cqh] rounded-full"
											></div>
											<div class="mt-2 text-center">Yellow</div>
										</div>
										<div class="dash">/</div>
										<div class="team1-container flex-column items-center justify-center">
											<div
												class="team1-color green-gradient aspect-square w-[5cqh] rounded-full"
											></div>
											<div class="mt-2 text-center">Green</div>
										</div>
									</div>
									<div class="mb-1 flex items-center gap-3 pl-3">
										<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium"
											>สถานที่:</span
										>
										<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium"
											>B Building</span
										>
									</div>
								</div>
								<!---->
								<div class="flex items-center gap-1">
									<button
										class="mt-4 h-7 w-2/6 rounded-full bg-[var(--dashboard-edit-schedule-btn)]"
										>แก้ไข</button
									>
									<!----><button
										class="btn text-base-content mt-4 h-7 w-4/6 rounded-full bg-[var(--dashboard-start-schedule-btn)] text-[clamp(0.7rem,2vw,1rem)]"
										>เริ่มการแข่งขัน</button
									><!----><!---->
								</div>
							</div>
						</div>
						<div class=" w-full ">
							<div class="border-base-300 bg-card-menu relative rounded-4xl border p-4">
								<button
									type="button"
									class="bg-amber- textarea-xs absolute -top-2 -right-2 aspect-square w-[8%] rounded-full bg-[var(--dashboard-delete-schedule-btn)] hover:text-red-700"
									aria-label="Delete">X</button
								>
								<!---->
								<div>
									<div class="mb-2 flex items-center justify-evenly gap-8">
										<div class="sportContainer flex">
											<svg
												xmlns="http://www.w3.org/2000/svg"
												class="size-[clamp(0.2rem,5cqw,1.3rem)]"
												fill="var(--card-sport-icon-color)"
												viewBox="-5 -10 110 135"
												><path
													d="m73 54-2-2H26a2 2 0 1 0 0 5h45c1 0 2-1 2-3zM29 62l-2-3h-3c6 11 9 20 9 30l1 1h1l6-5 6 5h2l6-5 6 5h2v-1c0-10 3-19 9-30h-3l-1 3-4 3-6-4 3-2h-9l3 2-7 4-6-4 2-2h-9l3 2-5 4-4-3zm2 5-1-1h1v1zm8 17-4 3v-7l4 4zm2-2-6-5 5-3 6 4-5 4zm7 5-5-3 5-4 5 4-5 3zm7-5-5-4 6-4 5 3-6 5zm7-2-1 7-4-3 5-4zm4-14v1l-1-1h1zm-1 3-2 7-5-4 6-4zm-8-7 5 4-6 5-6-4zm-9 6 6 4-6 5-6-5zm-8-6 6 5-6 4-5-5zm-2 10-4 4-3-7 2-1zM53 19l5-9c-4 0-7 2-10 4l5 5zM60 10l-5 11 5 4 11-11c-3-2-7-4-11-4zM43 25c3 0 6-2 8-5l-4-4c-3 3-4 6-4 9zM72 16 61 27l5 5c3-3 7-5 11-6-1-3-2-7-5-10zM48 40c3 3 7 4 11 4l5-10-5-5-11 11zM66 35l-5 9c4 0 7-2 10-4l-5-5zM68 34l4 4c3-3 4-6 4-9-3 0-6 2-8 5zM42 28c1 3 2 7 5 10l11-11-5-5c-3 3-7 5-11 6z"
												></path><path d="M28 28v22h41v-6a19 19 0 0 1-23-3c-4-4-6-10-6-15H30l-2 2z"
												></path></svg
											><!---->
											<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium"
												>Football (Senior)</span
											>
										</div>
										<p
											class="text-base-content text-center text-[clamp(0.7rem,2vw,1rem)] font-medium"
										>
											18/10/2568<br />20:02 น.
										</p>
									</div>
									<div class="mb-2 flex items-center justify-evenly gap-3">
										<div class="team1-container flex-column items-center justify-center">
											<div
												class="team1-color yellow-gradient aspect-square w-[5cqh] rounded-full"
											></div>
											<div class="mt-2 text-center">Yellow</div>
										</div>
										<div class="dash">/</div>
										<div class="team1-container flex-column items-center justify-center">
											<div
												class="team1-color green-gradient aspect-square w-[5cqh] rounded-full"
											></div>
											<div class="mt-2 text-center">Green</div>
										</div>
									</div>
									<div class="mb-1 flex items-center gap-3 pl-3">
										<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium"
											>สถานที่:</span
										>
										<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium"
											>B Building</span
										>
									</div>
								</div>
								<!---->
								<div class="flex items-center gap-1">
									<button
										class="mt-4 h-7 w-2/6 rounded-full bg-[var(--dashboard-edit-schedule-btn)]"
										>แก้ไข</button
									>
									<!----><button
										class="btn text-base-content mt-4 h-7 w-4/6 rounded-full bg-[var(--dashboard-start-schedule-btn)] text-[clamp(0.7rem,2vw,1rem)]"
										>เริ่มการแข่งขัน</button
									><!----><!---->
								</div>
							</div>
						</div>
						<div class=" w-full ">
							<div class="border-base-300 bg-card-menu relative rounded-4xl border p-4">
								<button
									type="button"
									class="bg-amber- textarea-xs absolute -top-2 -right-2 aspect-square w-[8%] rounded-full bg-[var(--dashboard-delete-schedule-btn)] hover:text-red-700"
									aria-label="Delete">X</button
								>
								<!---->
								<div>
									<div class="mb-2 flex items-center justify-evenly gap-8">
										<div class="sportContainer flex">
											<svg
												xmlns="http://www.w3.org/2000/svg"
												class="size-[clamp(0.2rem,5cqw,1.3rem)]"
												fill="var(--card-sport-icon-color)"
												viewBox="-5 -10 110 135"
												><path
													d="m73 54-2-2H26a2 2 0 1 0 0 5h45c1 0 2-1 2-3zM29 62l-2-3h-3c6 11 9 20 9 30l1 1h1l6-5 6 5h2l6-5 6 5h2v-1c0-10 3-19 9-30h-3l-1 3-4 3-6-4 3-2h-9l3 2-7 4-6-4 2-2h-9l3 2-5 4-4-3zm2 5-1-1h1v1zm8 17-4 3v-7l4 4zm2-2-6-5 5-3 6 4-5 4zm7 5-5-3 5-4 5 4-5 3zm7-5-5-4 6-4 5 3-6 5zm7-2-1 7-4-3 5-4zm4-14v1l-1-1h1zm-1 3-2 7-5-4 6-4zm-8-7 5 4-6 5-6-4zm-9 6 6 4-6 5-6-5zm-8-6 6 5-6 4-5-5zm-2 10-4 4-3-7 2-1zM53 19l5-9c-4 0-7 2-10 4l5 5zM60 10l-5 11 5 4 11-11c-3-2-7-4-11-4zM43 25c3 0 6-2 8-5l-4-4c-3 3-4 6-4 9zM72 16 61 27l5 5c3-3 7-5 11-6-1-3-2-7-5-10zM48 40c3 3 7 4 11 4l5-10-5-5-11 11zM66 35l-5 9c4 0 7-2 10-4l-5-5zM68 34l4 4c3-3 4-6 4-9-3 0-6 2-8 5zM42 28c1 3 2 7 5 10l11-11-5-5c-3 3-7 5-11 6z"
												></path><path d="M28 28v22h41v-6a19 19 0 0 1-23-3c-4-4-6-10-6-15H30l-2 2z"
												></path></svg
											><!---->
											<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium"
												>Football (Senior)</span
											>
										</div>
										<p
											class="text-base-content text-center text-[clamp(0.7rem,2vw,1rem)] font-medium"
										>
											18/10/2568<br />20:02 น.
										</p>
									</div>
									<div class="mb-2 flex items-center justify-evenly gap-3">
										<div class="team1-container flex-column items-center justify-center">
											<div
												class="team1-color yellow-gradient aspect-square w-[5cqh] rounded-full"
											></div>
											<div class="mt-2 text-center">Yellow</div>
										</div>
										<div class="dash">/</div>
										<div class="team1-container flex-column items-center justify-center">
											<div
												class="team1-color green-gradient aspect-square w-[5cqh] rounded-full"
											></div>
											<div class="mt-2 text-center">Green</div>
										</div>
									</div>
									<div class="mb-1 flex items-center gap-3 pl-3">
										<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium"
											>สถานที่:</span
										>
										<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium"
											>B Building</span
										>
									</div>
								</div>
								<!---->
								<div class="flex items-center gap-1">
									<button
										class="mt-4 h-7 w-2/6 rounded-full bg-[var(--dashboard-edit-schedule-btn)]"
										>แก้ไข</button
									>
									<!----><button
										class="btn text-base-content mt-4 h-7 w-4/6 rounded-full bg-[var(--dashboard-start-schedule-btn)] text-[clamp(0.7rem,2vw,1rem)]"
										>เริ่มการแข่งขัน</button
									><!----><!---->
								</div>
							</div>
						</div>
						<div class=" w-full ">
							<div class="border-base-300 bg-card-menu relative rounded-4xl border p-4">
								<button
									type="button"
									class="bg-amber- textarea-xs absolute -top-2 -right-2 aspect-square w-[8%] rounded-full bg-[var(--dashboard-delete-schedule-btn)] hover:text-red-700"
									aria-label="Delete">X</button
								>
								<!---->
								<div>
									<div class="mb-2 flex items-center justify-evenly gap-8">
										<div class="sportContainer flex">
											<svg
												xmlns="http://www.w3.org/2000/svg"
												class="size-[clamp(0.2rem,5cqw,1.3rem)]"
												fill="var(--card-sport-icon-color)"
												viewBox="-5 -10 110 135"
												><path
													d="m73 54-2-2H26a2 2 0 1 0 0 5h45c1 0 2-1 2-3zM29 62l-2-3h-3c6 11 9 20 9 30l1 1h1l6-5 6 5h2l6-5 6 5h2v-1c0-10 3-19 9-30h-3l-1 3-4 3-6-4 3-2h-9l3 2-7 4-6-4 2-2h-9l3 2-5 4-4-3zm2 5-1-1h1v1zm8 17-4 3v-7l4 4zm2-2-6-5 5-3 6 4-5 4zm7 5-5-3 5-4 5 4-5 3zm7-5-5-4 6-4 5 3-6 5zm7-2-1 7-4-3 5-4zm4-14v1l-1-1h1zm-1 3-2 7-5-4 6-4zm-8-7 5 4-6 5-6-4zm-9 6 6 4-6 5-6-5zm-8-6 6 5-6 4-5-5zm-2 10-4 4-3-7 2-1zM53 19l5-9c-4 0-7 2-10 4l5 5zM60 10l-5 11 5 4 11-11c-3-2-7-4-11-4zM43 25c3 0 6-2 8-5l-4-4c-3 3-4 6-4 9zM72 16 61 27l5 5c3-3 7-5 11-6-1-3-2-7-5-10zM48 40c3 3 7 4 11 4l5-10-5-5-11 11zM66 35l-5 9c4 0 7-2 10-4l-5-5zM68 34l4 4c3-3 4-6 4-9-3 0-6 2-8 5zM42 28c1 3 2 7 5 10l11-11-5-5c-3 3-7 5-11 6z"
												></path><path d="M28 28v22h41v-6a19 19 0 0 1-23-3c-4-4-6-10-6-15H30l-2 2z"
												></path></svg
											><!---->
											<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium"
												>Football (Senior)</span
											>
										</div>
										<p
											class="text-base-content text-center text-[clamp(0.7rem,2vw,1rem)] font-medium"
										>
											18/10/2568<br />20:02 น.
										</p>
									</div>
									<div class="mb-2 flex items-center justify-evenly gap-3">
										<div class="team1-container flex-column items-center justify-center">
											<div
												class="team1-color yellow-gradient aspect-square w-[5cqh] rounded-full"
											></div>
											<div class="mt-2 text-center">Yellow</div>
										</div>
										<div class="dash">/</div>
										<div class="team1-container flex-column items-center justify-center">
											<div
												class="team1-color green-gradient aspect-square w-[5cqh] rounded-full"
											></div>
											<div class="mt-2 text-center">Green</div>
										</div>
									</div>
									<div class="mb-1 flex items-center gap-3 pl-3">
										<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium"
											>สถานที่:</span
										>
										<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium"
											>B Building</span
										>
									</div>
								</div>
								<!---->
								<div class="flex items-center gap-1">
									<button
										class="mt-4 h-7 w-2/6 rounded-full bg-[var(--dashboard-edit-schedule-btn)]"
										>แก้ไข</button
									>
									<!----><button
										class="btn text-base-content mt-4 h-7 w-4/6 rounded-full bg-[var(--dashboard-start-schedule-btn)] text-[clamp(0.7rem,2vw,1rem)]"
										>เริ่มการแข่งขัน</button
									><!----><!---->
								</div>
							</div>
						</div>
						<div class=" w-full ">
							<div class="border-base-300 bg-card-menu relative rounded-4xl border p-4">
								<button
									type="button"
									class="bg-amber- textarea-xs absolute -top-2 -right-2 aspect-square w-[8%] rounded-full bg-[var(--dashboard-delete-schedule-btn)] hover:text-red-700"
									aria-label="Delete">X</button
								>
								<!---->
								<div>
									<div class="mb-2 flex items-center justify-evenly gap-8">
										<div class="sportContainer flex">
											<svg
												xmlns="http://www.w3.org/2000/svg"
												class="size-[clamp(0.2rem,5cqw,1.3rem)]"
												fill="var(--card-sport-icon-color)"
												viewBox="-5 -10 110 135"
												><path
													d="m73 54-2-2H26a2 2 0 1 0 0 5h45c1 0 2-1 2-3zM29 62l-2-3h-3c6 11 9 20 9 30l1 1h1l6-5 6 5h2l6-5 6 5h2v-1c0-10 3-19 9-30h-3l-1 3-4 3-6-4 3-2h-9l3 2-7 4-6-4 2-2h-9l3 2-5 4-4-3zm2 5-1-1h1v1zm8 17-4 3v-7l4 4zm2-2-6-5 5-3 6 4-5 4zm7 5-5-3 5-4 5 4-5 3zm7-5-5-4 6-4 5 3-6 5zm7-2-1 7-4-3 5-4zm4-14v1l-1-1h1zm-1 3-2 7-5-4 6-4zm-8-7 5 4-6 5-6-4zm-9 6 6 4-6 5-6-5zm-8-6 6 5-6 4-5-5zm-2 10-4 4-3-7 2-1zM53 19l5-9c-4 0-7 2-10 4l5 5zM60 10l-5 11 5 4 11-11c-3-2-7-4-11-4zM43 25c3 0 6-2 8-5l-4-4c-3 3-4 6-4 9zM72 16 61 27l5 5c3-3 7-5 11-6-1-3-2-7-5-10zM48 40c3 3 7 4 11 4l5-10-5-5-11 11zM66 35l-5 9c4 0 7-2 10-4l-5-5zM68 34l4 4c3-3 4-6 4-9-3 0-6 2-8 5zM42 28c1 3 2 7 5 10l11-11-5-5c-3 3-7 5-11 6z"
												></path><path d="M28 28v22h41v-6a19 19 0 0 1-23-3c-4-4-6-10-6-15H30l-2 2z"
												></path></svg
											><!---->
											<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium"
												>Football (Senior)</span
											>
										</div>
										<p
											class="text-base-content text-center text-[clamp(0.7rem,2vw,1rem)] font-medium"
										>
											18/10/2568<br />20:02 น.
										</p>
									</div>
									<div class="mb-2 flex items-center justify-evenly gap-3">
										<div class="team1-container flex-column items-center justify-center">
											<div
												class="team1-color yellow-gradient aspect-square w-[5cqh] rounded-full"
											></div>
											<div class="mt-2 text-center">Yellow</div>
										</div>
										<div class="dash">/</div>
										<div class="team1-container flex-column items-center justify-center">
											<div
												class="team1-color green-gradient aspect-square w-[5cqh] rounded-full"
											></div>
											<div class="mt-2 text-center">Green</div>
										</div>
									</div>
									<div class="mb-1 flex items-center gap-3 pl-3">
										<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium"
											>สถานที่:</span
										>
										<span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium"
											>B Building</span
										>
									</div>
								</div>
								<!---->
								<div class="flex items-center gap-1">
									<button
										class="mt-4 h-7 w-2/6 rounded-full bg-[var(--dashboard-edit-schedule-btn)]"
										>แก้ไข</button
									>
									<!----><button
										class="btn text-base-content mt-4 h-7 w-4/6 rounded-full bg-[var(--dashboard-start-schedule-btn)] text-[clamp(0.7rem,2vw,1rem)]"
										>เริ่มการแข่งขัน</button
									><!----><!---->
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>

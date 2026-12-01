<script lang="ts">
	import { type ColorName, type SportName } from '#lib/types/types.ts';
	import { sportIconData } from '#lib/icon/sport_icon.ts';

	export type Status = 'not_started' | 'starting' | 'started' | 'end';

	const teamData: Record<ColorName, { name: string; gradient: string }> = {
		Purple: {
			name: 'Purple',
			gradient: 'purple-gradient'
		},
		Red: {
			name: 'Red',
			gradient: 'red-gradient'
		},
		Green: {
			name: 'Green',
			gradient: 'green-gradient'
		},
		Yellow: {
			name: 'Yellow',
			gradient: 'yellow-gradient'
		},
		Pink: {
			name: 'Pink',
			gradient: 'pink-gradient'
		},
		Blue: {
			name: 'Blue',
			gradient: 'blue-gradient'
		},
		TBD: {
			name: 'TBD',
			gradient: 'tbd-gradient'
		}
	};
	interface Props {
		name: SportName;
		sport_type: string;
		team1: ColorName;
		team2: ColorName;
		time: string;
		start_time: string;
		is_ended: boolean;
	}
	let { name, sport_type, team1, team2, time, start_time, is_ended }: Props = $props();

	let timerDisplay = $state('');

	function startTimer(startTime: string) {
		const startTimeMs = new Date(startTime).getTime();

		const interval = setInterval(() => {
			const now = Date.now();
			const diffMs = now - startTimeMs;

			const totalSeconds = Math.floor(diffMs / 1000);
			const minutes = Math.floor(totalSeconds / 60);
			const seconds = totalSeconds % 60;

			timerDisplay = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
		}, 1000);

		return () => clearInterval(interval); // return cleanup function
	}
	function hhmmToTimestamp(timeStr: string): number {
		const [hours, minutes] = timeStr.split(':').map(Number);
		const now = new Date();

		// Create a Date object for today at that HH:mm
		const date = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes, 0, 0);

		return date.getTime(); // timestamp in milliseconds
	}
	let isStarted = (startTime: string) => {
		if (start_time && !is_ended) {
			startTimer(startTime);
			return 'started';
		}
	};
	let card_status = (startTime: string, isEnded: boolean): Status => {
		if (isEnded) {
			return 'end';
		}
		const start = new Date(startTime).getTime();
		const now = Date.now();

		console.log(start, now);

		console.log(hhmmToTimestamp(time));
		if (now - hhmmToTimestamp(time) >= 0) {
			return 'starting';
		}

		return 'not_started';
	};
</script>

<div
	class="card-background mx-auto aspect-square h-full
         max-h-[250px] w-full rounded-[2rem]
         p-2 md:max-h-[300px]"
>
	<div class="bg-card-menu w-ful h-full rounded-[var(--card-container-bg-rounded)] p-2">
		<div class="card-container flex h-full w-full flex-col">
			<div class="header-container flex h-1/4 w-full flex-col">
				<div
					class="time-container flex h-1/2 flex-row items-center justify-center text-center text-[clamp(0.75rem,3vw,1.125rem)]"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						fill="none"
						viewBox="0 0 24 24"
						stroke-width="1.5"
						stroke="var(--card-time-display-icon-color)"
						class="mr-1 size-[clamp(0.2rem,5cqw,1.25rem)]"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
						/>
					</svg>
					<div
						class="card-time-text text-[clamp(0.875rem,3vw,0.8rem)] text-[var(--card-time-display-text-color)]"
					>
						{time}
					</div>
				</div>
				<div
					class="sport_name-container w-fulll flex h-1/2 flex-row items-center justify-center gap-3 text-center text-[clamp(0.875rem,3.5vw,1.25rem)]"
				>
					<span
						class="size-[clamp(0.2rem,5cqw,1.3rem)] rounded-full bg-[var(--card-sport-icon-color)]"
						aria-hidden="true"
					></span>
					<div
						class="card-time-text overflow-hidden text-[clamp(0.1rem,5cqw,0.8rem)] whitespace-nowrap text-[var(--card-sport-text-color)]"
					>
						{sportIconData[name].name}
					</div>
					<div
						class="card-time-text text-[clamp(0.875rem,5vw,0.8rem)] text-[var(--card-sport-text-color)]"
					>
						({sport_type})
					</div>
				</div>
			</div>
			<div class="team-container flex h-2/4 w-full flex-row items-center justify-evenly">
				<div class="team1-container flex h-full w-2/5 flex-col items-center justify-center">
					<div
						class={`team1-color aspect-square w-[40%] rounded-full ${teamData[team1].gradient}`}
					></div>
					<div class="team1-text m-2 text-[clamp(0.65rem,2vw,0.8rem)]">
						{teamData[team1].name}
					</div>
				</div>
				<div class="dash flex h-10 w-10 items-center justify-center text-center text-gray-400">
					/
				</div>
				<div class="team2-container flex h-full w-2/5 flex-col items-center justify-center">
					<div
						class={`team2-color aspect-square w-[40%] rounded-full ${teamData[team2].gradient}`}
					></div>
					<div class="team2-text m-2 text-[clamp(0.65rem,2vw,0.8rem)]">
						{teamData[team2].name}
					</div>
				</div>
			</div>
			<div class="footer-container flex h-1/4 w-full items-center justify-center">
				{#if isStarted(start_time) == 'started'}
					<div class="time-container center h-3/5 w-3/4 rounded-full">
						<div
							class="not_started flex h-full w-full flex-row items-center justify-center gap-2 rounded-full bg-[var(--card-status-starting)]"
						>
							<div
								class="text text-[clamp(0.4rem,80%,3rem)] font-extrabold text-[var(--card-status-starting-text)]"
							>
								เริ่มแล้ว
							</div>
							<div
								class="minute relative text-[clamp(0.1rem,70%,3.5rem)] font-extrabold text-[var(--card-status-starting-text)]"
							>
								{timerDisplay} นาที
							</div>
						</div>
					</div>
				{:else}
					{@const status = card_status(start_time, is_ended)}
					<div
						class="time-container center h-3/5 w-3/4 rounded-full"
						class:bg-[var(--card-status-not_start)]={status === 'not_started'}
						class:bg-[var(--card-status-starting)]={status === 'starting'}
						class:bg-[var(--card-status-end)]={status === 'end'}
					>
						<div class="flex h-full w-full items-center justify-center">
							<span
								class="font-extrabold"
								class:text-[var(--card-status-not_start-text)]={status === 'not_started'}
								class:text-[var(--card-status-starting-text)]={status === 'starting' ||
									status === 'started'}
								class:text-[var(--card-status-end-text)]={status === 'end'}
							>
								{status === 'not_started'
									? 'ยังไม่เริ่ม'
									: status === 'starting'
										? 'กำลังเริ่ม...'
										: status === 'end'
											? 'จบแล้ว'
											: 'เริ่มแล้ว'}
							</span>
						</div>
					</div>
				{/if}
			</div>
		</div>
	</div>
</div>
